import assert from 'node:assert/strict';
import path from 'node:path';
import { preparar } from '../tests/helpers/localDatabase.ts';
import { crearCargadorComponentes } from '../tests/helpers/componentInterface.ts';

const completar = () => new Promise(resolver => setImmediate(resolver));
const vacio = () => {};

// Ejecutar los efectos de los indicadores sin montar la vista nativa ni el controlador Social.
async function medirIndicadores(leer, servicios, usuario, cantidad, registrar) {
  const cierres = [];
  const valores = new Map();
  let indice = 0;
  const cargador = crearCargadorComponentes(process.cwd(), {
    react: {
      useContext: () => ({ tema: {} }), useRef: current => ({ current }),
      useEffect: efecto => { const cerrar = efecto(); if (cerrar) cierres.push(cerrar); },
      useState: valor => {
        const nube = indice;
        const actualizar = nuevo => { if (typeof nuevo === 'number') valores.set(nube, nuevo); };
        return [typeof valor === 'function' ? valor() : valor, actualizar];
      },
    },
    'react-native': {
      StyleSheet: { create: estilos => estilos },
      AccessibilityInfo: { isReduceMotionEnabled: async () => true, addEventListener: () => ({ remove: vacio }) },
      Animated: { Value: class { stopAnimation() {} setValue() {} } },
    },
    '@react-navigation/native': { useNavigation: vacio },
    '../styles/globalStyles': { BORDES: { radios: {} }, TIPOGRAFIA: { tamanos: {}, pesos: {} }, conEstiloDePulsacion: vacio },
    '../utils/pressFeedback': { conRespuestaVisual: vacio }, '../hooks/useActionInProgress': { useAccionEnCurso: vacio },
    '../social/online/onlineStore': servicios, '../sync/pendingService': servicios, '../sync/syncService': servicios,
    '../sync/journal': servicios, '../sync/syncScheduler': {}, '../sync/connectivity': {},
    '../contexts/AppearanceContext': {}, '../contexts/ToastContext': {}, '../constants/routes': {},
    '../development/testResetState': {}, '../social/online/onlineController': {},
    '../recurrences/recurrenceService': {}, '../recurrences/recurrenceTask': {},
  });
  const archivo = path.resolve('src/components/SyncStatus.tsx');
  const indicador = cargador.evaluar(await leer(archivo), archivo).default;
  try {
    registrar();
    for (indice = 0; indice < cantidad; indice++) indicador();
    await completar();
    const montaje = registrar();
    const privados = servicios.obtenerVistaSincronizacion().pendientes;
    assert.equal(valores.size, cantidad);
    for (const valor of valores.values()) assert.equal(valor, privados);
    await servicios.guardarDatosOnline(usuario.id, 'solicitud-pendiente:' + cantidad, { datos: { texto: 'Prueba' } });
    await completar();
    const solicitudSocial = registrar();
    for (const valor of valores.values()) assert.equal(valor, privados + 1);
    await servicios.guardarDatosOnline(usuario.id, 'vinculos', []);
    await completar();
    const cacheSocial = registrar();
    await servicios.actualizarCantidadPendientes();
    await completar();
    const recuentoPrivado = registrar();
    return { montaje, solicitudSocial, cacheSocial, recuentoPrivado };
  } finally {
    for (const cerrar of cierres.reverse()) cerrar();
    servicios.base.prepare("DELETE FROM datos_sociales_online WHERE usuario_id=?").run(usuario.id);
  }
}

async function medirReposo(leer, servicios, registrar) {
  const archivo = path.resolve('src/sync/syncScheduler.ts');
  const { crearProgramadorSincronizacion } = crearCargadorComponentes(process.cwd()).evaluar(await leer(archivo), archivo);
  const originales = { setTimeout, clearTimeout };
  const pendientes = new Map();
  let ahora = 0, rondas = 0;
  // Solo el programador usa este reloj. La VM de SQLite conserva sus temporizadores.
  globalThis.setTimeout = (fn, demora) => {
    const id = Symbol();
    pendientes.set(id, { fn, fecha: ahora + demora });
    return id;
  };
  globalThis.clearTimeout = id => pendientes.delete(id);
  const programador = crearProgramadorSincronizacion({
    estaActiva: () => true, obtenerVista: servicios.obtenerVistaSincronizacion,
    sincronizar: async silenciosa => { rondas++; await servicios.sincronizarSesion(silenciosa); },
  });
  try {
    registrar();
    programador.actualizar();
    while (pendientes.size) {
      const [id, tarea] = [...pendientes].sort((a, b) => a[1].fecha - b[1].fecha)[0];
      if (tarea.fecha > 600000) break;
      assert.ok(rondas < 100, 'El programador no alcanzó el reposo');
      pendientes.delete(id);
      ahora = tarea.fecha;
      tarea.fn();
      await completar();
      assert.equal(servicios.obtenerVistaSincronizacion().estado, 'online');
    }
    return { rondas, ...registrar() };
  } finally {
    programador.cerrar();
    Object.assign(globalThis, originales);
  }
}

export async function medirSincronizacionPrivada(leer) {
  const cierres = [];
  let sql = 0, detalles = 0, revision = 0, rutas = {};
  function registrar() {
    const resultado = { sql, detalles, rutas };
    sql = 0; detalles = 0; rutas = {};
    return resultado;
  }
  try {
    const servicios = await preparar({ after: f => cierres.push(f) }, true, {
      url: 'https://ahre.test/api/v1',
      registrarSql: sentencia => {
        sql++;
        if (/SELECT g.tabla|SELECT id,datos,error,fecha_creacion|SELECT clave,datos FROM datos_sociales_online/.test(sentencia)) detalles++;
      },
      fetch: async (url, opciones) => {
        const ruta = new URL(url).pathname;
        rutas[ruta] = (rutas[ruta] || 0) + 1;
        if (ruta.endsWith('/sync') && opciones.method === 'POST') revision++;
        return Response.json({ revision, generacion: 1, lotes: [], mas: false });
      },
    }, leer);
    const usuario = await servicios.usuariosRepositorio.crear({
      id: '22222222-2222-4222-8222-222222222222', nombre: 'Cuenta', correo_electronico: 'privada@example.test', activo: 1,
    });
    await servicios.guardarSesionRemota(usuario.id, {
      token: 'a'.repeat(64), vence: Date.now() + 86400000, usuario,
      dispositivoId: await servicios.obtenerInstalacion(), generacion: 1, revision: 0,
    }, false);
    await servicios.crearSesion(usuario.id, false);
    await servicios.sincronizarCuenta(usuario.id);
    assert.equal(servicios.obtenerVistaSincronizacion().estado, 'online');
    const reposo = await medirReposo(leer, servicios, registrar);
    await servicios.sincronizarSesion(true);
    assert.equal(servicios.obtenerVistaSincronizacion().estado, 'online');
    const reanudacionSinCambios = registrar();
    await servicios.depositosRepositorio.crear({
      usuario_id: usuario.id, nombre: 'Caja', tipo: 'efectivo', saldo_inicial: 1000, icono: 'cash-outline', fecha_creacion: '2026-12-01T00:00:00.000Z',
    });
    await servicios.actualizarCantidadPendientes();
    assert.ok(servicios.obtenerVistaSincronizacion().pendientes > 0);
    const una = await medirIndicadores(leer, servicios, usuario, 1, registrar);
    const cuatro = await medirIndicadores(leer, servicios, usuario, 4, registrar);
    return { reposo, reanudacionSinCambios, una, cuatro };
  } finally { for (const cerrar of cierres.reverse()) await cerrar(); }
}
