import assert from 'node:assert/strict';
import path from 'node:path';
import { crearCargadorComponentes } from '../tests/helpers/componentInterface.ts';
import { preparar } from '../tests/helpers/localDatabase.ts';
import { ajustesPredeterminados } from '../src/notifications/types.ts';

export async function medirIntegraciones(leer) {
  const cierres = [], intervalos = new Map(), cambios = new Set();
  const originales = { setInterval, clearInterval, Date };
  let ahora = new Date(2026, 11, 15, 12).getTime();
  class Reloj extends Date {
    constructor(...args) { super(...(args.length ? args : [ahora])); }
    static now() { return ahora; }
  }
  let sql = 0, lecturas = {}, rutas = {}, ciclos = 0, recordatorios = 0, trabajando = 0;
  const contar = (mapa, clave) => { mapa[clave] = (mapa[clave] || 0) + 1; };
  const corte = () => {
    const bloque = { ciclos, lecturas, rutas, sql, recordatorios };
    ciclos = sql = recordatorios = 0;
    lecturas = {}; rutas = {};
    return bloque;
  };
  const esperar = async () => {
    for (let i = 0; i < 100; i++) {
      await new Promise(resolver => setImmediate(resolver));
      if (!trabajando) return;
    }
    assert.fail('Integraciones no llegó al reposo');
  };
  try {
    const almacenamiento = new Map();
    let ajustesRemotos = ajustesPredeterminados();
    const servicios = await preparar({ after: f => cierres.push(f) }, true, {
      url: 'https://ahre.test/api/v1', reloj: Reloj, almacenamiento,
      registrarSql: () => sql++,
      fetch: async (url, opciones) => {
        const ruta = new URL(url).pathname.replace('/api/v1', '');
        contar(rutas, opciones.method + ' ' + ruta);
        if (ruta === '/notificaciones') return Response.json({ avisos: [], siguiente: null, noVistas: 0 });
        if (ruta === '/notificaciones/preferencias') {
          if (opciones.method === 'POST') {
            const { idOperacion, ...ajustes } = JSON.parse(opciones.body);
            ajustesRemotos = ajustes;
          }
          return Response.json(ajustesRemotos);
        }
        return Response.json({ vinculacion: null, revision: 1, generacion: 1, lotes: [], mas: false });
      },
    }, leer);
    const usuario = await servicios.usuariosRepositorio.crear({
      id: '33333333-3333-4333-8333-333333333333', nombre: 'Avisos', correo_electronico: 'avisos@example.test', activo: 1,
    });
    await servicios.guardarSesionRemota(usuario.id, {
      token: 'a'.repeat(64), vence: ahora + 86400000, usuario,
      dispositivoId: await servicios.obtenerInstalacion(), generacion: 1, revision: 0,
    }, false);
    await servicios.crearSesion(usuario.id, false);
    await servicios.sincronizarCuenta(usuario.id);
    assert.equal(servicios.obtenerVistaSincronizacion().estado, 'online');

    const vacio = () => {};
    const navegacion = { isReady: () => true, getCurrentRoute: () => ({ name: 'Panel' }), addListener: () => vacio };
    const app = { currentState: 'active', addEventListener: (_, f) => {
      cambios.add(f); return { remove: () => cambios.delete(f) };
    } };
    const adaptadores = {
      react: { useEffect: f => cierres.push(f()) },
      'react-native': { AppState: app, Linking: { getInitialURL: async () => null, addEventListener: () => ({ remove: vacio }) } },
      '@react-navigation/native': { createNavigationContainerRef: () => navegacion },
      'expo-secure-store': { getItemAsync: async clave => { contar(lecturas, clave); return almacenamiento.get(clave) || null; } },
      '../authentication/sessionService': servicios, '../sync/remote': servicios, '../sync/syncService': servicios,
      '../sync/journal': servicios, '../social/online/onlineService': servicios, '../social/online/onlineStore': servicios,
      '../notifications/notificationService': servicios, './integrationStore': servicios, './integrationSync': servicios,
      '../notifications/nativeAdapter': { observarPermisoConcedido: () => vacio, prepararCanales: async () => {}, notificacionesNativas: async () => null, obtenerTokenPush: async () => null },
      '../notifications/reminderService': { reconciliarRecordatorios: async forzar => {
        recordatorios++;
        await servicios.reconciliarRecordatorios(forzar);
      } },
      '../development/testResetState': { iniciarActividadReinicio: () => { trabajando++; return () => trabajando--; } },
    };
    const { evaluar } = crearCargadorComponentes(process.cwd(), adaptadores);
    globalThis.Date = Reloj;
    globalThis.setInterval = (fn, ms) => {
      assert.ok(ms > 0);
      const id = Symbol();
      intervalos.set(id, { fn, ms, siguiente: ahora + ms });
      return id;
    };
    globalThis.clearInterval = id => intervalos.delete(id);
    const invitaciones = path.resolve('src/navigation/invitationNavigation.tsx');
    const integraciones = path.resolve('src/integrations/IntegrationController.tsx');
    const invitacion = evaluar(await leer(invitaciones), invitaciones);
    adaptadores['../navigation/invitationNavigation'] = invitacion;
    invitacion.default();
    evaluar(await leer(integraciones), integraciones).default();
    await esperar();
    const apertura = corte();
    assert.ok(apertura.rutas['GET /notificaciones']);
    async function avanzar(ms) {
      const fin = ahora + ms;
      while (intervalos.size) {
        const tarea = [...intervalos.values()].sort((a, b) => a.siguiente - b.siguiente)[0];
        if (tarea.siguiente > fin) break;
        ahora = tarea.siguiente;
        tarea.siguiente += tarea.ms;
        ciclos++; tarea.fn();
        await esperar();
      }
      ahora = fin;
    }
    await avanzar(600000);
    const reposo = corte();
    await servicios.guardarAjustesAvisos(ajustesPredeterminados());
    await esperar();
    await avanzar(21000);
    const preferencias = corte();
    assert.equal(preferencias.rutas['POST /notificaciones/preferencias'], 1);
    for (const estado of ['background', 'active']) {
      app.currentState = estado;
      for (const cambio of cambios) cambio(estado);
      await esperar();
    }
    const reanudacion = corte();
    assert.ok(reanudacion.rutas['GET /notificaciones']);
    // El botón de la pantalla también programa las alarmas locales.
    const ajustes = ajustesPredeterminados();
    ajustes.tipos.registro.hora = '21:00';
    await servicios.guardarYProgramarAvisos(ajustes);
    await esperar();
    await avanzar(21000);
    const guardadoEnPantalla = corte();
    assert.equal(guardadoEnPantalla.rutas['POST /notificaciones/preferencias'], 1);
    assert.equal(ajustesRemotos.tipos.registro.hora, '21:00');
    assert.equal((await servicios.cargarAjustesAvisos()).tipos.registro.hora, '21:00');
    return { apertura, reposo, preferencias, reanudacion, guardadoEnPantalla };
  } finally {
    try { for (const cerrar of cierres.reverse()) cerrar(); }
    finally { Object.assign(globalThis, originales); }
  }
}
