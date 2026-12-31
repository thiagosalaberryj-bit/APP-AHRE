import test, {type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import { crearCargadorComponentes } from './helpers/componentInterface.ts';
import { preparar } from './helpers/localDatabase.ts';
import { ajustesPredeterminados } from '../src/notifications/types.ts';

const esperar=()=>new Promise<void>(resolver=>setImmediate(resolver));
const vacio=()=>{};
type Datos=Record<string,unknown>;
type Mensaje={request:{content:{data:Datos}}};

function entorno(t:TestContext){
  const estado=new Set<()=>void>(),app=new Set<(estado:string)=>void>();
  const sesion=new Set<(id:string|null)=>void>(),red=new Set<(vista:{estado:string})=>void>();
  const almacen=new Map<string,string>(),destinos:string[]=[],canjes:string[]=[],vistas:string[]=[];
  const datos={ruta:'Inicio',id:'ana',inicial:null as string|null,fallar:false,
    completas:0,avisos:0,recordatorios:0,limpiezas:0,alertas:0,token:'',registros:0};
  let respuesta=(_: {notification:Mensaje})=>{},recibir=(_:Mensaje)=>{},url=(_: {url:string})=>{};
  let descarga=async()=>{};
  const navegacion={
    isReady:()=>true,getCurrentRoute:()=>({name:datos.ruta}),
    navigate:(nombre:string)=>destinos.push(nombre),
    addListener:(_:string,f:()=>void)=>{estado.add(f);return ()=>estado.delete(f);},
  };
  const usuario=()=>datos.id?{id:datos.id}:null;
  const nativo={
    addNotificationResponseReceivedListener:(f:typeof respuesta)=>{respuesta=f;return {remove:()=>{respuesta=vacio;}};},
    addNotificationReceivedListener:(f:typeof recibir)=>{recibir=f;return {remove:()=>{recibir=vacio;}};},
    addPushTokenListener:()=>({remove:vacio}),getLastNotificationResponse:()=>null,clearLastNotificationResponse:vacio,
    cancelAllScheduledNotificationsAsync:async()=>{datos.limpiezas++;},dismissAllNotificationsAsync:async()=>{},
  };
  const aplicacion={currentState:'active',addEventListener:(_:string,f:(estado:string)=>void)=>{
    app.add(f);return {remove:()=>app.delete(f)};
  }};
  const cierres:(()=>void)[]=[];
  const {cargar}=crearCargadorComponentes(process.cwd(),{
    react:{useEffect:(f:()=>()=>void)=>cierres.push(f())},
    'react-native':{AppState:aplicacion,Alert:{alert:()=>datos.alertas++},Linking:{
      getInitialURL:async()=>datos.inicial,addEventListener:(_:string,f:typeof url)=>{url=f;return {remove:()=>{url=vacio;}};},
    }},
    '@react-navigation/native':{createNavigationContainerRef:()=>navegacion},
    'expo-secure-store':{getItemAsync:async(k:string)=>almacen.get(k)||null,
      setItemAsync:async(k:string,v:string)=>{almacen.set(k,v);},deleteItemAsync:async(k:string)=>{almacen.delete(k);}},
    '../authentication/sessionService':{obtenerSesionActual:async()=>({usuario:usuario()}),
      observarCambioSesion:(f:(id:string|null)=>void)=>{sesion.add(f);return ()=>sesion.delete(f);}},
    '../sync/syncService':{observarSincronizacion:(f:(v:{estado:string})=>void)=>{red.add(f);return ()=>red.delete(f);}},
    '../sync/remote':{URL_SERVIDOR:'https://ahre.test/api/v1',sinInternet:()=>false,ErrorRemoto:Error,
      obtenerSesionRemota:async()=>({token:'autorizado'}),solicitarRemoto:async()=>{datos.registros++;}},
    '../sync/journal':{observarCambiosLocales:()=>vacio},
    '../social/online/onlineStore':{observarSocialOnline:()=>vacio,avisarCambioRemoto:vacio},
    '../social/online/onlineService':{aceptarInvitacionOnline:async(token:string)=>{
      canjes.push(token);if(datos.fallar)throw Error('Sin red');return {salaId:'sala'};
    }},
    '../notifications/nativeAdapter':{observarPermisoConcedido:()=>vacio,prepararCanales:async()=>{},notificacionesNativas:async()=>nativo,obtenerTokenPush:async()=>datos.token||null},
    '../notifications/notificationService':{marcarAvisoVisto:async(id:string)=>vistas.push(id),cargarPaginaAvisos:async()=>{datos.avisos++;}},
    '../notifications/reminderService':{reconciliarRecordatorios:async()=>{datos.recordatorios++;}},
    '../development/testResetState':{iniciarActividadReinicio:()=>vacio},
    './integrationStore':{observarIntegraciones:()=>vacio,avisarIntegraciones:vacio},
    './integrationSync':{sincronizarIntegraciones:async()=>{datos.completas++;await descarga();},hayDecisionesDiferidas:()=>false},
  });
  const montar=()=>{
    cargar<{default:()=>void}>('src/navigation/invitationNavigation.tsx').default();
    cargar<{default:()=>void}>('src/integrations/IntegrationController.tsx').default();
  };
  const cerrar=()=>{for(const dejar of cierres.splice(0))dejar();};
  t.after(cerrar);
  const mensaje=(id:string,tipo='sala',local=false)=>({request:{content:{data:{
    usuarioId:id,avisoId:'aviso',destino:{tipo,id:'sala'},...(local?{aplicacion:'ahre'}:{}),
  }}}});
  return {datos,almacen,destinos,canjes,vistas,montar,cerrar,
    ruta:(nombre:string)=>{datos.ruta=nombre;for(const f of estado)f();},
    cambiar:(id:string)=>{datos.id=id;for(const f of sesion)f(id||null);},
    internet:(valor:string)=>{for(const f of red)f({estado:valor});},
    foco:(valor:string)=>{aplicacion.currentState=valor;for(const f of app)f(valor);},
    abrir:(enlace:string)=>url({url:enlace}),
    tocar:(id:string)=>respuesta({notification:mensaje(id)}),
    push:(id:string,tipo?:string,local?:boolean)=>recibir(mensaje(id,tipo,local)),
    bloquear:(espera:Promise<void>)=>{descarga=()=>espera;},
  };
}

test('un enlace inicial y un toque esperan al acceso y no se repiten al navegar',async t=>{
  const e=entorno(t);
  e.datos.inicial='https://ahre.test/invitacion/#'+'a'.repeat(64);
  e.montar();await esperar();e.tocar('ana');await esperar();
  assert.equal(e.destinos.length,0);assert.equal(e.almacen.size,2);
  e.ruta('Panel');await esperar();
  assert.equal(e.canjes.length,1);assert.equal(e.almacen.size,0);
  assert.deepEqual(e.vistas,['aviso']);assert.equal(e.destinos.length,2);
  e.ruta('Movimientos');e.ruta('Panel');await esperar();
  assert.equal(e.datos.completas,1);assert.equal(e.destinos.length,2);
});

test('el enlace permanece tras un fallo y se reintenta al recuperar conexión',async t=>{
  const e=entorno(t);e.datos.ruta='Panel';e.montar();await esperar();
  e.abrir('https://otra.test/invitacion/#'+'a'.repeat(64));await esperar();
  assert.equal(e.canjes.length,0);
  e.datos.fallar=true;e.abrir('ahre://invitation?token='+'b'.repeat(64));await esperar();
  assert.equal(e.datos.alertas,1);assert.equal(e.almacen.size,1);
  e.datos.fallar=false;e.internet('offline');e.internet('online');e.internet('online');await esperar();
  assert.equal(e.canjes.length,2);assert.equal(e.almacen.size,0);
  assert.deepEqual(e.destinos,['SalaSocial']);
});

test('un enlace público abre Social sin canjear una solicitud directa guardada antes',async t=>{
  const e=entorno(t);e.datos.ruta='Panel';
  e.almacen.set('ahre.invitacion.pendiente',JSON.stringify({token:'a'.repeat(64)}));
  e.datos.inicial='https://ahre.test/invitacion/#sala='+'b'.repeat(64);
  e.montar();await esperar();
  assert.equal(e.canjes.length,0);
  assert.deepEqual(e.destinos,['Principal']);
  assert.equal(JSON.parse(e.almacen.get('ahre.invitacion.pendiente')!).global,true);
});

test('los push de la cuenta actualizan solo lo necesario y un toque durante una descarga no se pierde',async t=>{
  const e=entorno(t);e.datos.ruta='Panel';
  let liberar=()=>{};
  e.bloquear(new Promise<void>(r=>{liberar=r;}));
  e.montar();await esperar();
  e.tocar('ana');e.push('ana');e.push('ana');await esperar();
  liberar();await esperar();
  assert.deepEqual(e.vistas,['aviso']);assert.equal(e.datos.avisos,1);
  assert.equal(e.datos.completas,1);
  e.push('otra');e.push('ana','registro',true);await esperar();
  assert.equal(e.datos.avisos,1);assert.equal(e.datos.completas,1);
  e.push('ana','mercado_pago');await esperar();assert.equal(e.datos.completas,2);
  e.cerrar();e.push('ana');e.tocar('ana');await esperar();
  assert.equal(e.datos.avisos,1);assert.equal(e.almacen.size,0);
});

test('sin permiso ni entrega push se recupera al volver y el destino solo se abre para su cuenta',async t=>{
  const e=entorno(t);e.datos.ruta='Panel';e.montar();await esperar();
  assert.equal(e.datos.registros,0);
  e.foco('background');e.tocar('bruno');await esperar();
  e.foco('active');await esperar();
  assert.equal(e.datos.completas,2);assert.equal(e.destinos.length,0);
  e.ruta('InicioSesion');e.cambiar('');await esperar();
  assert.equal(e.datos.limpiezas,1);
  e.datos.token='nuevo';e.cambiar('bruno');e.ruta('Panel');await esperar();
  assert.equal(e.datos.registros,1);assert.deepEqual(e.vistas,['aviso']);
});

test('la cola de preferencias envía cambios sin descargar Mercado Pago y conserva escrituras durante un envío',async t=>{
  let liberar=()=>{},notificar=()=>{};
  const bloqueo=new Promise<void>(r=>{liberar=r;}),inicio=new Promise<void>(r=>{notificar=r;});
  const rutas:string[]=[];
  const e=await preparar(t,true,{url:'https://ahre.test/api/v1',fetch:async(url,opciones)=>{
    rutas.push(opciones?.method+' '+new URL(String(url)).pathname);
    if(rutas.length===1){notificar();await bloqueo;}
    return Response.json({});
  }});
  const usuario=await e.usuariosRepositorio.crear({id:'123',nombre:'Prueba',correo_electronico:'prueba@example.test',activo:1});
  await e.guardarSesionRemota(usuario.id,{token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);
  await e.crearSesion(usuario.id,false);
  await e.guardarAjustesAvisos(ajustesPredeterminados());
  const primero=e.enviarPendientesIntegraciones();await inicio;
  await e.guardarAjustesAvisos(ajustesPredeterminados());
  const segundo=e.enviarPendientesIntegraciones();liberar();await Promise.all([primero,segundo]);
  assert.deepEqual(rutas,Array(2).fill('POST /api/v1/notificaciones/preferencias'));
  assert.equal(e.base.prepare('SELECT COUNT(*) n FROM integraciones_outbox').get()!.n,0);
  await e.ejecutarTransaccion(c=>e.encolarIntegracion(c,usuario.id,'/mercado-pago/decisiones',{pagoId:'pago'}));
  await e.enviarPendientesIntegraciones();
  assert.equal(e.hayDecisionesDiferidas(),true);
  assert.equal(rutas.length,2);
  e.base.exec('DELETE FROM sync_outbox');
  await e.enviarPendientesIntegraciones();
  assert.equal(e.hayDecisionesDiferidas(),false);
  assert.equal(rutas.at(-1),'POST /api/v1/mercado-pago/decisiones');
});
