// Ejecutar desde APP-AHRE con node --experimental-vm-modules scripts/performanceBaseline.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { preparar } from '../tests/helpers/localDatabase.ts';
import { crearCargadorComponentes } from '../tests/helpers/componentInterface.ts';
import { medirSincronizacionPrivada } from './privateSyncBaseline.mjs';
import { medirIntegraciones } from './integrationBaseline.mjs';

const referencia = 'a6a8cd052c59eecd02d1c9561c68c042f42b1e08';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const actual = archivo => readFile(archivo, 'utf8');
// Reutilizar fuentes idénticas. Consultar Git sin cambiar el checkout.
const cambios = new Set(git('diff', '--no-renames', '--name-only', '-z', referencia, '--', 'src').split('\0'));
const originales = new Set(git('ls-tree', '-r', '--name-only', '-z', referencia, 'src').split('\0'));
async function anterior(archivo) {
  const ruta = path.relative(process.cwd(), archivo).split(path.sep).join('/');
  assert.ok(originales.has(ruta), 'Fuente ausente en la referencia: ' + ruta);
  return cambios.has(ruta) ? git('show', referencia + ':' + ruta) : actual(archivo);
}

const inicio = new Date(2026, 11, 15, 12).getTime();
let instante = inicio;
class Reloj extends Date {
  constructor(...args) { super(...(args.length ? args : [instante])); }
  static now() { return instante; }
}

async function medirRed(leer, cantidadSalas, cantidadDeudas) {
  instante = inicio;
  const cierres = [];
  const salas = Array.from({ length: cantidadSalas }, (_, i) => ({ id: 's' + i }));
  const deudas = Array.from({ length: cantidadDeudas }, (_, i) => ({ id: 'd' + i }));
  let revision = 0, novedad = false, entregas = 0, disponible = true;
  let cantidadMp = 0, transferidas = 0;
  let rutas = [], sql = 0, ciclos = 0, aperturas = 0;
  const registrar = () => {
    const resultado = {
      ciclos, http: rutas.length, salud: rutas.filter(r => r === '/health').length,
      eventos: rutas.filter(r => r === '/social/eventos').length,
      detallesSala: rutas.filter(r => r.startsWith('/social/salas/')).length, sql,
    };
    rutas = []; sql = 0; ciclos = 0;
    return resultado;
  };
  async function simular(url, opciones) {
    const u = new URL(url);
    const ruta = u.pathname.replace('/api/v1', '');
    rutas.push(ruta);
    if (!disponible) throw new Error('Corte simulado');
    if (cantidadMp && ruta === '/mercado-pago') return Response.json({ vinculacion: { version: 'v1' }, revisionMp: cantidadMp === 20000 ? 1 : 2 });
    if (cantidadMp && ruta === '/notificaciones') return Response.json({ avisos: [], siguiente: null });
    if (cantidadMp && ruta === '/mercado-pago/operaciones') {
      const cambios = u.searchParams.get('cambiosDesde');
      if (cambios !== null) assert.equal(cambios, '1');
      const desde = Number(u.searchParams.get('desde')) || (cambios === '1' ? 20000 : 0);
      const fin = Math.min(desde + 200, cantidadMp);
      const operaciones = Array.from({ length: fin - desde }, (_, i) => ({ id: String(desde + i) }));
      transferidas += operaciones.length;
      return Response.json({ operaciones, siguiente: fin < cantidadMp ? String(fin) : null, version: 'v1', hasta: cantidadMp === 20000 ? 1 : 2, retiradas: [] });
    }
    if (ruta === '/sync' && opciones?.method === 'POST') return Response.json({ revision: ++revision });
    if (ruta === '/social/eventos') {
      const enviar = novedad && u.searchParams.get('canal') === 'sala:s0' && u.searchParams.get('desde') === '0';
      if (enviar) entregas++;
      return Response.json({ eventos: enviar ? [{ id: 1, tipo: 'sala_actualizada', revision: 1 }] : [], mas: false });
    }
    if (ruta === '/social/salas') return Response.json({ salas });
    if (ruta.startsWith('/social/salas/')) return Response.json({
      sala: { id: ruta.split('/').at(-1), revision: 1, gastos: [], participantes: [] },
      personaPropiaId: 'propia', administrador: false,
    });
    if (ruta === '/social/deudas') return Response.json({ deudas });
    return Response.json({ lotes: [], mas: false, revision, generacion: 1,
      operaciones: [], vinculos: [], ingresos: [], ticket: 'prueba', protocolo: 3 });
  }

  const originalesGlobales = { WebSocket, setInterval, clearInterval, setTimeout, clearTimeout, Date };
  try {
    const servicios = await preparar({ after: f => cierres.push(f) }, true, {
      url: 'https://ahre.test/api/v1', fetch: simular, registrarSql: () => sql++, reloj: Reloj,
    }, leer);
    const usuario = await servicios.usuariosRepositorio.crear({
      id: '11111111-1111-4111-8111-111111111111', nombre: 'Prueba', correo_electronico: 'social@example.test', activo: 1,
    });
    await servicios.guardarSesionRemota(usuario.id, {
      token: 'a'.repeat(64), vence: instante + 86400000, usuario,
      dispositivoId: await servicios.obtenerInstalacion(), generacion: 1, revision: 0,
    }, false);
    await servicios.crearSesion(usuario.id, false);
    await servicios.sincronizarCuenta(usuario.id);
    assert.equal(servicios.obtenerVistaSincronizacion().estado, 'online');
    registrar();
    const datos = {};
    // Aislar la sonda del tráfico de Social que también confirma disponibilidad.
    if (!cantidadSalas) {
      // Ejecutar el controlador real y aislar el programador privado y las recurrencias.
      let intervalo, recibirRed, desmontar;
      const vacio = () => {};
      const controlador = crearCargadorComponentes(process.cwd(), {
        react: { useContext: () => ({ mostrarAviso: vacio }), useEffect: f => { desmontar = f(); } },
        'react-native': { AppState: { currentState: 'active', addEventListener: () => ({ remove: vacio }) },
          StyleSheet: { create: estilos => estilos } },
        '@react-navigation/native': {}, '../styles/globalStyles': { BORDES: { radios: {} }, TIPOGRAFIA: { tamanos: {}, pesos: {} } },
        '../utils/pressFeedback': {}, '../hooks/useActionInProgress': {}, '../social/online/onlineStore': {},
        '../contexts/AppearanceContext': {}, '../contexts/ToastContext': {}, '../sync/pendingService': {},
        '../sync/syncService': servicios, '../sync/journal': servicios, '../constants/routes': {},
        '../sync/syncScheduler': { crearProgramadorSincronizacion: () => ({
          activar: vacio, actualizar: vacio, solicitar: vacio, suspender: vacio, cerrar: vacio,
        }) },
        '../sync/connectivity': { observarRed: f => { recibirRed = f; return vacio; } },
        '../development/testResetState': {}, '../social/online/onlineController': {},
        '../recurrences/recurrenceService': { procesarRecurrencias: async () => {} },
        '../recurrences/recurrenceTask': { registrarTareaRecurrencias: async () => {} },
      });
      globalThis.setInterval = (fn, ms) => {
        assert.ok(!intervalo && ms > 0);
        return intervalo = { fn, ms };
      };
      globalThis.clearInterval = () => { intervalo = null; };
      const fuente = path.resolve('src/components/SyncStatus.tsx');
      controlador.evaluar(await leer(fuente), fuente).ControladorSincronizacion({ alRevocar: vacio });
      recibirRed?.(true);
      const paso = async () => {
        instante += intervalo.ms;
        ciclos++;
        intervalo.fn();
        await new Promise(resolver => setImmediate(resolver));
      };
      const limite = instante + 600000;
      while (intervalo && instante + intervalo.ms <= limite) await paso();
      instante = limite;
      datos.sondaAislada = registrar();
      await servicios.solicitarRemoto('/auth/status');
      disponible = false;
      const corte = instante;
      recibirRed?.(false);
      while (intervalo && servicios.obtenerVistaSincronizacion().estado === 'online' && instante - corte < 60000) await paso();
      assert.equal(servicios.obtenerVistaSincronizacion().estado, 'offline');
      datos.deteccionCorte = recibirRed ? 'evento simulado de Android' : instante - corte + ' ms simulados';
      disponible = true;
      recibirRed?.(true);
      desmontar();
      await servicios.sincronizarCuenta(usuario.id);
      assert.equal(servicios.obtenerVistaSincronizacion().estado, 'online');
    }

    let conexion, temporizador, tareas = 0;
    const sockets=[];
    const demoras = new Map();
    globalThis.setTimeout = (fn, ms) => {
      const id=Symbol();
      demoras.set(id,{fn,cuando:instante+ms});
      return id;
    };
    globalThis.clearTimeout = id => demoras.delete(id);
    let pantalla = cantidadSalas ? 'Social' : 'Panel';
    const navegar=new Set();
    const confirmaciones=[];
    const navegacion={
      getCurrentRoute:()=>({name:pantalla}),
      addListener:(tipo,fn)=>{if(tipo==='state')navegar.add(fn);return ()=>navegar.delete(fn);},
    };
    globalThis.Date = Reloj;
    globalThis.WebSocket = class {
      static OPEN = 1;
      readyState = 0;
      canales = [];
      constructor() { conexion = this; sockets.push(this); aperturas++; }
      send(mensaje) {
        const datos=JSON.parse(mensaje);
        if('confirmado' in datos)confirmaciones.push(datos);
        else this.canales.push(datos.canal);
      }
      close() { this.readyState = 3; }
      avisar(canal, tipo) { this.onmessage({ data: JSON.stringify({ tipo, canal, ...(tipo==='recuperar'?{hasta:0}:{id:1}) }) }); }
    };
    globalThis.setInterval = (ejecutar, periodo) => {
      assert.ok(!temporizador && periodo > 0);
      return temporizador = { ejecutar, periodo };
    };
    globalThis.clearInterval = () => { temporizador = null; };
    const { evaluar } = crearCargadorComponentes(process.cwd(), {
      react: { useEffect: f => cierres.push(f()) },
      'react-native': { AppState: { currentState: 'active', addEventListener: () => ({ remove() {} }) } },
      '../../development/testResetState': { iniciarActividadReinicio: () => { tareas++; return () => tareas--; } },
      '../../authentication/sessionService': servicios, '../../sync/remote': servicios,
      '../authentication/sessionService': servicios, '../sync/remote': servicios,
      './onlineService': servicios, './onlineStore': {...servicios,observarAvisoRemoto:()=>()=>{}},
      '../../navigation/invitationNavigation': {referenciaNavegacion:navegacion,accesoHabilitado:()=>true},
      '../../sync/syncService': servicios, './remote':servicios,
    });
    async function esperar() {
      for (let i = 0; i < 100; i++) {
        await new Promise(resolver => setImmediate(resolver));
        if (!tareas) return;
      }
      throw Error('El controlador no terminó la ronda');
    }
    const archivo = path.resolve('src/social/online/onlineController.tsx');
    evaluar(await leer(archivo), archivo).default();
    await esperar();
    if(conexion){
      conexion.readyState=1;
      conexion.onopen();
      assert.equal(conexion.canales.length, 1 + cantidadSalas + cantidadDeudas);
      for (const canal of conexion.canales) conexion.avisar(canal, 'recuperar');
    }else assert.equal(cantidadSalas,0);
    await esperar();
    datos.socialApertura=registrar();
    const fin = instante + 600000;
    let proximo=temporizador?instante+temporizador.periodo:Infinity;
    while(true){
      const siguiente=Math.min(proximo,...[...demoras.values()].map(d=>d.cuando));
      if(siguiente>fin)break;
      instante=siguiente;
      if(proximo===instante){proximo+=temporizador.periodo;ciclos++;temporizador.ejecutar();}
      for(const [id,d] of demoras)if(d.cuando===instante){demoras.delete(id);ciclos++;d.fn();}
      await esperar();
    }
    instante=fin;
    if(conexion)assert.equal(conexion.readyState, 1);
    datos.aperturas = aperturas;
    datos.socialReposo = registrar();
    if (cantidadSalas) {
      novedad = true;
      instante += 1000;
      conexion.avisar('sala:s0', 'cambio');
      await esperar();
      datos.unAviso = registrar();
      assert.equal(entregas, 1);
      conexion.avisar('sala:s0', 'cambio');
      await esperar();
      assert.equal(entregas, 1, 'Se volvió a pedir el evento ya recibido');
      datos.avisoRepetido = registrar();
      datos.confirmado=confirmaciones.find(c=>c.canal==='sala:s0'&&c.confirmado===1)?.confirmado??null;
      // Solapar dos consumidores del transporte. Se cuentan llamadas al
      // actualizador de progreso, independientemente de las páginas de MP.
      const archivoMp=path.resolve('src/mercadoPago/mercadoPagoRealtime.ts');
      const {seguirConsultaMp}=evaluar(await leer(archivoMp),archivoMp);
      const repeticiones=new Map();
      globalThis.setInterval=(fn,periodo)=>{
        const id=Symbol();
        repeticiones.set(id,{fn,periodo});
        return id;
      };
      globalThis.clearInterval=id=>repeticiones.delete(id);
      let comprobaciones=0;
      const detener=seguirConsultaMp('trabajo','version',async()=>{comprobaciones++;return true;},()=>{});
      await esperar();
      if(!conexion.readyState){conexion.readyState=1;conexion.onopen();}
      const canalMp='mp:'+usuario.id;
      assert.ok(conexion.canales.includes(canalMp));
      conexion.avisar(canalMp,'recuperar');
      await esperar();
      assert.ok(comprobaciones>0);
      comprobaciones=0;
      datos.socketsSimultaneos=sockets.filter(ws=>ws.readyState===1).length;
      for(const {fn,periodo} of repeticiones.values()){
        for(let ms=periodo;ms<=600000;ms+=periodo){fn();await esperar();}
      }
      assert.equal(demoras.size,0);
      datos.comprobacionesMp=comprobaciones;
      detener();
      pantalla='Estadisticas';
      for(const fn of navegar)fn();
      await esperar();
      datos.socketsAlSalir=sockets.filter(ws=>ws.readyState===1).length;
    } else {
      datos.mercadoPago = [];
      for (cantidadMp of [20000, 20000, 20003]) {
        transferidas = 0;
        await servicios.sincronizarIntegraciones(false, false);
        const paginas = rutas.filter(r => r === '/mercado-pago/operaciones').length;
        const locales = await servicios.leerDato(usuario.id, 'mp:operaciones', []);
        assert.equal(locales.length, cantidadMp);
        assert.equal(new Set(locales.map(op => op.id)).size, cantidadMp);
        datos.mercadoPago.push({ cantidadMp, transferidas, paginas, ...registrar() });
      }
    }
    return datos;
  } finally {
    try { for (const cerrar of cierres.reverse()) await cerrar(); }
    finally { Object.assign(globalThis, originalesGlobales); }
  }
}

async function medirCategoria(leer) {
  instante = inicio;
  const cierres = [];
  try {
    const servicios = await preparar({ after: f => cierres.push(f) }, true, {
      url: '', reloj: Reloj, fetch: async () => assert.fail('Se intentó usar la red'),
    }, leer);
    await servicios.prepararDatosPrueba({ volumenMovimientos: true });
    const consulta = { tipo: 'ingreso', categoria: 'sueldo', anio: 2026, mes: 11 };
    const { movimientos, resumenMes } = await servicios.cargarDetalleCategoriaEstadistica(consulta);
    const filas = [...movimientos], paginas = [filas.length];
    assert.ok(filas.length);
    while (filas.length < resumenMes.cantidad) {
      const pagina = await servicios.cargarPaginaCategoriaEstadistica(consulta, filas.at(-1));
      assert.ok(pagina.movimientos.length);
      paginas.push(pagina.movimientos.length);
      filas.push(...pagina.movimientos);
    }
    assert.equal(filas.length, resumenMes.cantidad);
    assert.equal(new Set(filas.map(f => f.id)).size, filas.length);
    assert.equal(Math.round(filas.reduce((s, f) => s + f.monto, 0) * 100) / 100, resumenMes.total);
    return { paginas, cantidad: filas.length, total: resumenMes.total };
  } finally { for (const cerrar of cierres.reverse()) await cerrar(); }
}

const resultados = {};
for (const [version, leer] of [[referencia, anterior], ['local', actual]]) {
  resultados[version] = {
    integraciones: await medirIntegraciones(leer),
    privada: await medirSincronizacionPrivada(leer),
    personal: await medirRed(leer, 0, 0),
    colaborativa: await medirRed(leer, 10, 5),
    sueldo: await medirCategoria(leer),
  };
}
for (const campo of ['cantidad', 'total']) assert.equal(resultados.local.sueldo[campo], resultados[referencia].sueldo[campo]);
console.log(JSON.stringify(resultados, null, 2));
