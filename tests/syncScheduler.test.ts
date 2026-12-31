import test from 'node:test';
import assert from 'node:assert/strict';
import {crearProgramadorSincronizacion} from '../src/sync/syncScheduler.ts';
import {crearCargadorComponentes} from './helpers/componentInterface.ts';
const vuelta=()=>new Promise<void>(resolver=>setTimeout(resolver,20));

test('diez minutos al día no generan sincronizaciones y volver al primer plano sí recupera cambios',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let envios=0;
  const programador=crearProgramadorSincronizacion({
    estaActiva:()=>true,obtenerVista:()=>({estado:'online',pendientes:0}),
    sincronizar:async()=>{envios++;},
  });
  t.after(()=>programador.cerrar());
  programador.activar();
  const avanzar=async (ms:number)=>{t.mock.timers.tick(ms);await Promise.resolve();t.mock.timers.tick(0);await Promise.resolve();};
  await avanzar(0);
  assert.equal(envios,1);
  for(let i=0;i<10;i++)await avanzar(60000);
  assert.equal(envios,1);
  programador.suspender();programador.activar();await avanzar(0);
  assert.equal(envios,2);
});

test('un fallo temporal mantiene su reintento y deja de programar al recuperarse',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let envios=0;
  const programador=crearProgramadorSincronizacion({
    estaActiva:()=>true,obtenerVista:()=>({estado:envios?'online':'offline',pendientes:0}),
    sincronizar:async()=>{envios++;},
  });
  t.after(()=>programador.cerrar());
  programador.actualizar();
  t.mock.timers.tick(1999);assert.equal(envios,0);
  t.mock.timers.tick(1);t.mock.timers.tick(0);await Promise.resolve();
  assert.equal(envios,1);
  t.mock.timers.tick(600000);t.mock.timers.tick(0);
  assert.equal(envios,1);
});

test('un cambio recibido durante una comprobación se envía al terminar sin abrir pantallas',async t=>{
  let terminar=()=>{};
  const bloqueo=new Promise<void>(resolver=>{terminar=resolver;});
  const llamadas:boolean[]=[];
  const programador=crearProgramadorSincronizacion({estaActiva:()=>true,obtenerVista:()=>({estado:'local',pendientes:0}),sincronizar:async silenciosa=>{
    llamadas.push(silenciosa);if(llamadas.length===1)await bloqueo;
  }});
  t.after(()=>programador.cerrar());
  programador.activar();await vuelta();assert.equal(llamadas.length,1);
  programador.solicitar(false,0);programador.solicitar(false,0);await vuelta();
  assert.equal(llamadas.length,1);
  terminar();await vuelta();
  assert.deepEqual(llamadas,[true,false]);
});

test('los cambios guardados en segundo plano siguen pendientes hasta volver a la app',async t=>{
  let activa=false;const llamadas:boolean[]=[];
  const programador=crearProgramadorSincronizacion({estaActiva:()=>activa,obtenerVista:()=>({estado:'local',pendientes:0}),sincronizar:async s=>{llamadas.push(s);}});
  t.after(()=>programador.cerrar());
  programador.solicitar(false,0);await vuelta();assert.equal(llamadas.length,0);
  activa=true;programador.activar();await vuelta();
  assert.deepEqual(llamadas,[false]);
});

test('una nueva escritura después de terminar también inicia el envío automáticamente',async t=>{
  let llamadas=0;
  const programador=crearProgramadorSincronizacion({estaActiva:()=>true,obtenerVista:()=>({estado:'online',pendientes:0}),sincronizar:async()=>{llamadas++;}});
  t.after(()=>programador.cerrar());
  programador.activar();await vuelta();assert.equal(llamadas,1);
  programador.solicitar(false,0);await vuelta();assert.equal(llamadas,2);
  programador.cerrar();programador.solicitar(false,0);await vuelta();assert.equal(llamadas,2);
});

test('el controlador retira la tarea antigua, escucha la red y evita sondeos durante diez minutos', async t => {
  t.mock.timers.enable({apis:['setInterval']});
  let limpiezas = 0, revisiones = 0, activaciones = 0, suspensiones = 0;
  let recibirRed = (_evento:{disponible:boolean;cambioDeRed?:boolean})=>{};
  let pendientes = 0;
  const cambios:(boolean|null)[]=[];
  const tareasRetiradas: string[] = [];
  const sinSuscripcion = () => () => {};
  const {cargar} = crearCargadorComponentes(process.cwd(), {
    react: {
      useContext: () => ({mostrarAviso: () => {}}),
      useEffect: (efecto: () => () => void) => t.after(efecto()),
    },
    'react-native': {
      AppState: {currentState: 'active', addEventListener: () => ({remove: () => {}})},
      StyleSheet: {create: (estilos: unknown) => estilos},
    },
    '@react-navigation/native': {},
    '../styles/globalStyles': {BORDES: {radios: {}}, TIPOGRAFIA: {tamanos: {}, pesos: {}}},
    '../hooks/useActionInProgress': {},
    '../social/online/onlineStore': {},
    '../contexts/AppearanceContext': {},
    '../contexts/ToastContext': {},
    expo:{requireOptionalNativeModule:()=>({addListener:(_nombre:string,recibir:typeof recibirRed)=>{
      recibirRed=recibir;
      return {remove:()=>{}};
    }})},
    '../sync/syncService': {
      observarSincronizacion: sinSuscripcion,
      obtenerVistaSincronizacion:()=>({estado:'online',pendientes}),
      actualizarConexion: (estado:boolean|null)=>cambios.push(estado),
    },
    '../sync/pendingService': {},
    '../sync/journal': {observarCambiosLocales: sinSuscripcion},
    '../sync/syncScheduler': {crearProgramadorSincronizacion: () => ({activar: () => {activaciones++;}, suspender:()=>{suspensiones++;}, cerrar: () => {}})},
    '../social/online/onlineController': {__esModule: true, default: 'ControladorSocialOnline'},
    '../recurrences/recurrenceService': {procesarRecurrencias: async () => { revisiones++; }},
    './recurrenceService': {},
    'expo-task-manager': {
      defineTask: () => {},
      isAvailableAsync: async () => true,
      isTaskRegisteredAsync: async (nombre: string) => { limpiezas++; return nombre === 'ahre-recurrences'; },
      unregisterTaskAsync: async (nombre: string) => { tareasRetiradas.push(nombre); },
    },
  });
  const {ControladorSincronizacion} = cargar<typeof import('../src/components/SyncStatus.tsx')>('src/components/SyncStatus.tsx');
  ControladorSincronizacion({alRevocar: () => {}});
  await Promise.resolve();
  await Promise.resolve();

  assert.equal(limpiezas, 1);
  assert.deepEqual(tareasRetiradas, ['ahre-recurrences']);
  assert.equal(revisiones, 1);
  recibirRed({disponible:true});
  t.mock.timers.tick(600000);
  assert.equal(activaciones,1);
  recibirRed({disponible:false});
  recibirRed({disponible:false});
  assert.equal(suspensiones,1);
  recibirRed({disponible:true});
  recibirRed({disponible:true});
  assert.equal(activaciones,2);
  recibirRed({disponible:true,cambioDeRed:true});
  assert.equal(activaciones,2);
  pendientes=1;
  recibirRed({disponible:true,cambioDeRed:true});
  assert.equal(activaciones,3);
  assert.deepEqual(cambios,[true,false,true]);
  assert.equal(revisiones, 1);
});
