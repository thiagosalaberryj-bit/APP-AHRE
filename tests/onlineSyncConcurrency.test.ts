import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {preparar} from './helpers/localDatabase.ts';
import {crearCargadorComponentes} from './helpers/componentInterface.ts';
import type {DeudaOnline} from '../src/social/online/types.ts';

async function prepararSolicitudes(t: import('node:test').TestContext) {
  const rutas: string[] = [], ids: string[] = [];
  let revision = 0;
  let fallarLectura = false;
  const fetchPrueba: typeof fetch = async (url, opciones) => {
    const ruta = new URL(String(url)).pathname.slice('/api/v1'.length);
    rutas.push(ruta);
    if (ruta === '/sync' && opciones?.method === 'POST') return Response.json({revision: ++revision});
    if (ruta === '/social/salas/a/solicitudes') {
      const datos = JSON.parse(String(opciones?.body));
      ids.push(datos.idOperacion);
      return Response.json({id: datos.solicitudId, estado: 'pendiente'});
    }
    if (ruta === '/social/salas/a') {
      if (fallarLectura) throw new Error('Sin red después del envío');
      return Response.json({
        sala: {id:'a', revision:1, participantes:[], gastos:[]}, administrador:false, personaPropiaId:'p',
        solicitudes: [...new Set(ids)].map(id => ({id})),
      });
    }
    return Response.json({revision, generacion:1, lotes:[], mas:false, operaciones:[],
      salas:[{id:'a'}], deudas:[], vinculos:[], ingresos:[]});
  };
  const e = await preparar(t, true, {url:'https://ahre.test/api/v1',fetch:fetchPrueba});
  const usuario = await e.usuariosRepositorio.crear({id:randomUUID(),nombre:'Social',correo_electronico:'sala@example.test',activo:1});
  await e.guardarSesionRemota(usuario.id,{token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);
  await e.crearSesion(usuario.id,false);
  await e.sincronizarCuenta(usuario.id);
  assert.equal(e.base.prepare('SELECT COUNT(*) n FROM sync_outbox').get()?.n, 0);
  await e.recuperarSalaOnline('a');
  rutas.length = 0;
  return {e, rutas, ids, interrumpir: (fallar: boolean) => { fallarLectura = fallar; }};
}

test('una solicitud de texto solo confirma la cola privada, escribe y actualiza su sala', async t => {
  const {e, rutas} = await prepararSolicitudes(t);
  const solicitud = await e.guardarSolicitudOnline('a','Nueva observación');
  await solicitud.confirmacion;
  assert.deepEqual(rutas, ['/sync', '/social/salas/a/solicitudes', '/social/salas/a']);
  assert.equal((await e.consultarSolicitudesPendientes('a')).length, 0);
  assert.equal((await e.obtenerSalaOnline('a')).solicitudes[0].id, solicitud.id);
});

test('la lectura interrumpida conserva el ID y la recuperación completa no duplica la solicitud', async t => {
  const {e, ids, rutas, interrumpir} = await prepararSolicitudes(t);
  interrumpir(true);
  const solicitud = await e.guardarSolicitudOnline('a','Reintento');
  await assert.rejects(solicitud.confirmacion);
  assert.equal((await e.consultarSolicitudesPendientes('a')).length, 1);
  interrumpir(false);
  await e.sincronizarSocialOnline();
  assert.deepEqual(ids, [solicitud.id, solicitud.id]);
  assert.ok(rutas.includes('/social/deudas'));
  assert.equal((await e.obtenerSalaOnline('a')).solicitudes.length, 1);
  assert.equal((await e.consultarSolicitudesPendientes('a')).length, 0);
});

test('un 404 de infraestructura conserva la solicitud social y un 404 de sala la marca para revisión',async t=>{
  let mensaje='Ruta no disponible.';
  const e=await preparar(t,true,{url:'https://ahre.test/api/v1',fetch:async url=>{
    if(String(url).endsWith('/salas/s1/solicitudes'))return Response.json({error:mensaje},{status:404});
    return Response.json({revision:0,generacion:1,lotes:[],mas:false,operaciones:[],salas:[],deudas:[],vinculos:[]});
  }});
  const usuario=await e.usuariosRepositorio.crear({id:randomUUID(),nombre:'Social',correo_electronico:'sala@example.test',activo:1});
  await e.guardarSesionRemota(usuario.id,{token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);
  await e.crearSesion(usuario.id,false);
  const clave='solicitud-pendiente:prueba',datos=JSON.stringify({salaId:'s1',datos:{id:'prueba'}});
  e.base.prepare('INSERT INTO datos_sociales_online(usuario_id,clave,datos) VALUES(?,?,?)').run(usuario.id,clave,datos);
  await assert.rejects(e.sincronizarSocialOnline(),{estado:404,codigo:'ruta_ausente'});
  assert.equal(JSON.stringify(await e.leerDatosOnline(usuario.id,clave,null)),datos);
  mensaje='Sala no disponible.';
  await e.sincronizarSocialOnline();
  assert.equal((await e.leerDatosOnline(usuario.id,clave,{error:''})).error,mensaje);
});

test('social: una actualización solicitada durante otra descarga recupera las novedades posteriores antes de terminar',async t=>{
  let pendiente=120,descargas=0,concurrentes=0,maximoConcurrentes=0;
  let liberar!:()=>void,avisarDescarga!:()=>void;
  const bloqueo=new Promise<void>(resolve=>{liberar=resolve;}),descargada=new Promise<void>(resolve=>{avisarDescarga=resolve;});
  const transporte:typeof fetch=async(url)=>{
    const ruta=String(url);
    if(ruta.endsWith('/social/salas'))return Response.json({salas:[]});
    if(ruta.endsWith('/social/deudas')){
      descargas++;concurrentes++;maximoConcurrentes=Math.max(maximoConcurrentes,concurrentes);
      return Response.json({deudas:[{id:'deuda',pendiente}]});
    }
    if(ruta.endsWith('/social/vinculos'))return Response.json({vinculos:[]});
    if(ruta.endsWith('/social/registros-pendientes'))return Response.json({operaciones:[]});
    if(ruta.endsWith('/social/operaciones-personales')){
      if(descargas===1){avisarDescarga();await bloqueo;}
      concurrentes--;return Response.json({operaciones:[]});
    }
    return Response.json({revision:0,generacion:1,lotes:[],mas:false});
  };
  const e=await preparar(t,true,{url:'https://ahre.test/api/v1',fetch:transporte});
  const usuario=await e.usuariosRepositorio.crear({id:randomUUID(),nombre:'Social',correo_electronico:'social@example.test',activo:1});
  await e.guardarSesionRemota(usuario.id,{token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);
  await e.crearSesion(usuario.id,false);
  const primera=e.sincronizarSocialOnline();await descargada;
  pendiente=105;
  const segunda=e.sincronizarSocialOnline(),tercera=e.sincronizarSocialOnline();
  await new Promise<void>(resolve=>setImmediate(resolve));liberar();
  await Promise.all([primera,segunda,tercera]);
  assert.equal((await e.leerDatosOnline<DeudaOnline[]>(usuario.id,'deudas',[]))[0].pendiente,105);
  assert.equal(descargas,2);assert.equal(maximoConcurrentes,1);
});

test('social: sin novedades no descarga todo ni reescribe el caché; un evento y volver a primer plano sí recuperan',async t=>{
  let descargas=0,evento=0,escrituras=0;
  let instante=Date.now();class Reloj extends Date{static override now(){return instante;}}
  const transporte:typeof fetch=async(url)=>{
    const ruta=String(url);
    if(ruta.includes('/social/eventos?'))return Response.json({eventos:evento?[{id:evento}]:[],mas:false});
    if(ruta.endsWith('/social/salas')){descargas++;return Response.json({salas:[]});}
    if(ruta.endsWith('/social/deudas'))return Response.json({deudas:[]});
    if(ruta.endsWith('/social/vinculos'))return Response.json({vinculos:[]});
    if(ruta.endsWith('/social/registros-pendientes'))return Response.json({operaciones:[]});
    if(ruta.endsWith('/social/operaciones-personales'))return Response.json({operaciones:[]});
    return Response.json({revision:0,generacion:1,lotes:[],mas:false});
  };
  const e=await preparar(t,true,{url:'https://ahre.test/api/v1',fetch:transporte,reloj:Reloj,registrarSql:sql=>{if(/INSERT|UPDATE|DELETE/i.test(sql))escrituras++;}});
  const usuario=await e.usuariosRepositorio.crear({id:randomUUID(),nombre:'Social',correo_electronico:'eventos@example.test',activo:1});
  await e.guardarSesionRemota(usuario.id,{token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);await e.crearSesion(usuario.id,false);
  await e.recuperarEventosSociales();assert.equal(descargas,1);const anteriores=escrituras;
  await e.recuperarEventosSociales();await e.recuperarEventosSociales();
  assert.equal(descargas,1);assert.equal(escrituras,anteriores);
  evento=1;await e.recuperarEventosSociales();assert.equal(descargas,2);
  await e.recuperarEventosSociales();assert.equal(descargas,2);
  await e.recuperarEventosSociales(true);assert.equal(descargas,3);
  instante+=60001;await e.recuperarEventosSociales();assert.equal(descargas,3);
  instante-=120000;await e.recuperarEventosSociales();assert.equal(descargas,3);
});

test('social: un aviso consulta solo su canal y conserva los cursores al recuperar el resto',async t=>{
  const consultas:string[]=[];
  const transporte:typeof fetch=async url=>{
    const ruta=new URL(String(url));
    if(ruta.pathname.endsWith('/eventos')){
      consultas.push(ruta.searchParams.get('canal')+'@'+ruta.searchParams.get('desde'));
      const id=ruta.searchParams.get('canal')==='deuda:a'?6:ruta.searchParams.get('canal')==='deuda:b'?7:4;
      return Response.json({eventos:ruta.searchParams.get('desde')==='0'?[{id}]:[],mas:false});
    }
    return Response.json({salas:[],deudas:[{id:'a'},{id:'b'}],vinculos:[],operaciones:[],ingresos:[],lotes:[],mas:false});
  };
  const e=await preparar(t,true,{url:'https://ahre.test/api/v1',fetch:transporte});
  const usuario=await e.usuariosRepositorio.crear({id:randomUUID(),nombre:'Social',correo_electronico:'canales@example.test',activo:1});
  await e.guardarSesionRemota(usuario.id,{token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);
  await e.crearSesion(usuario.id,false);
  const canales=await e.recuperarEventosSociales(true);
  await e.recuperarEventosSociales();
  consultas.length=0;
  const cubiertos=new Set([canales[0],'deuda:b']);
  await e.recuperarEventosSociales(false,cubiertos);
  assert.deepEqual(consultas,['deuda:a@6']);
  consultas.length=0;
  await e.recuperarEventosSociales(true,cubiertos);
  assert.deepEqual(consultas,[canales[0]+'@4','deuda:a@6','deuda:b@7']);
});

test('sin actividad social no hay socket, la sala en foco y la recuperación de red usan los canales visibles',async t=>{
  t.mock.timers.enable({apis:['Date','setTimeout'],now:1000});
  t.mock.method(Math,'random',()=>0.5);
  const conexiones:Socket[]=[];
  class Socket{
    readyState=0;onopen=()=>{};onclose=()=>{};
    canales:string[]=[];
    constructor(){conexiones.push(this);}
    abrir(){this.readyState=1;this.onopen();}
    send(d:string){this.canales.push(JSON.parse(d).canal);}
    close(){this.readyState=3;this.onclose();}
  }
  const original=globalThis.WebSocket;
  globalThis.WebSocket=Socket as unknown as typeof WebSocket;
  t.after(()=>{globalThis.WebSocket=original;});
  let ruta:{name:string;params?:object}={name:'Panel'};
  let navegar!:()=>void,red!:(v:{estado:string})=>void,estado!:(s:string)=>void,sesion!:(id:string|null)=>void;
  const app={currentState:'active',addEventListener:(_:string,f:typeof estado)=>{estado=f;return {remove(){}};}};
  const nada=()=>{};
  const remoto={obtenerSesionRemota:async()=>({token:'t'}),solicitarRemoto:async()=>({ticket:'t'}),URL_SERVIDOR:'https://ahre.test',sinInternet:()=>false};
  const {cargar}=crearCargadorComponentes(process.cwd(),{
    react:{useEffect:(f:()=>()=>void)=>t.after(f())},'react-native':{AppState:app},
    '../../navigation/invitationNavigation':{accesoHabilitado:()=>true,referenciaNavegacion:{
      getCurrentRoute:()=>ruta,addListener:(evento:string,f:()=>void)=>{if(evento==='state')navegar=f;return nada;},
    }},
    '../../authentication/sessionService':{obtenerSesionActual:async()=>({usuario:{id:'uno'}}),observarCambioSesion:(f:typeof sesion)=>{sesion=f;return nada;}},
    '../../development/testResetState':{iniciarActividadReinicio:()=>nada},
    './remote':remoto,'../../sync/remote':remoto,
    '../../sync/syncService':{observarSincronizacion:(f:typeof red)=>{red=f;return nada;}},
    './onlineService':{recuperarEventosSociales:async()=>{},canalesSociales:async()=>['usuario:uno','sala:a','sala:b','deuda:d']},
    './onlineStore':{observarAvisoRemoto:()=>nada,observarSocialOnline:()=>nada,leerDatosOnline:async(_:string,k:string,d:unknown)=>k==='deudas'?[{id:'d'}]:d},
  });
  const esperar=()=>new Promise<void>(r=>setImmediate(r));
  cargar<typeof import('../src/social/online/onlineController.tsx')>('src/social/online/onlineController.tsx').default();
  await esperar();
  for(const name of ['Estadisticas','PersonasSocial','Panel']){
    ruta={name};navegar();await esperar();assert.equal(conexiones.length,0);
  }
  ruta={name:'SalaSocial',params:{salaId:'local'}};navegar();await esperar();assert.equal(conexiones.length,0);
  ruta={name:'SalaSocial',params:{salaId:'a'}};navegar();await esperar();
  conexiones[0].abrir();assert.deepEqual(conexiones[0].canales,['usuario:uno','sala:a']);
  red({estado:'offline'});assert.equal(conexiones[0].readyState,3);
  red({estado:'online'});await esperar();
  t.mock.timers.tick(1499);await esperar();assert.equal(conexiones.length,1);
  t.mock.timers.tick(1);await esperar();conexiones[1].abrir();
  app.currentState='background';estado('background');assert.equal(conexiones[1].readyState,3);
  app.currentState='active';estado('active');await esperar();conexiones[2].abrir();
  ruta={name:'Panel'};navegar();assert.equal(conexiones[2].readyState,3);
  ruta={name:'RegistroSocial',params:{deudaId:'d'}};navegar();await esperar();conexiones[3].abrir();
  assert.deepEqual(conexiones[3].canales,['usuario:uno','deuda:d']);
  sesion(null);assert.equal(conexiones[3].readyState,3);
});

test('del 150 al 153 solo confirma tras persistir SQLite, tolera páginas y recupera el cursor perdido',async t=>{
  const canal='sala:a',solicitudes:number[]=[];
  let fallar=false,reconstruir=false,revision=153;
  const transporte:typeof fetch=async url=>{
    const ruta=new URL(String(url));
    if(ruta.pathname.endsWith('/eventos')){
      assert.equal(ruta.searchParams.get('verificar'),'1');
      const desde=Number(ruta.searchParams.get('desde'));
      solicitudes.push(desde);
      if(reconstruir&&desde===153)return Response.json({reiniciar:true,hasta:160,mas:false,eventos:[]});
      const ids=desde===150?[151,152]:desde===152?[153]:desde===160?[161]:[];
      return Response.json({eventos:ids.map(id=>({id,tipo:'sala_actualizada',revision:id})),mas:desde===150});
    }
    if(ruta.pathname.endsWith('/salas/a'))return Response.json({sala:{id:'a',revision,participantes:[],gastos:[]},personaPropiaId:'p'});
    return Response.json({salas:[{id:'a'}],deudas:[],vinculos:[],operaciones:[],ingresos:[],lotes:[],mas:false,generacion:1,revision:0});
  };
  const e=await preparar(t,true,{url:'https://ahre.test/api/v1',fetch:transporte,registrarSql:sql=>{
    if(fallar&&sql.startsWith('INSERT INTO datos_sociales_online'))throw Error('SQLite interrumpido');
  }});
  const usuario=await e.usuariosRepositorio.crear({id:randomUUID(),nombre:'Social',correo_electronico:'ack@example.test',activo:1});
  await e.guardarSesionRemota(usuario.id,{token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);
  await e.crearSesion(usuario.id,false);
  const id=usuario.id;
  await e.guardarDatosOnline(id,'cursores-eventos',{[canal]:150});
  const cursor=async()=>(await e.leerDatosOnline<Record<string,number>>(id,'cursores-eventos',{}))[canal];
  const {cargar}=crearCargadorComponentes(process.cwd(),{'./remote':e});
  const {crearTransporte}=cargar<typeof import('../src/sync/realtime.ts')>('src/sync/realtime.ts');
  const enviados:{confirmado?:number;desde?:number}[]=[];
  const ws={readyState:1,onopen:()=>{},onmessage:(_m:{data:string})=>{},send:(m:string)=>enviados.push(JSON.parse(m)),close:()=>{}};
  const gestor=crearTransporte(async()=>'t',()=>ws as unknown as WebSocket);
  gestor.activar(id);
  const detener=gestor.seguir({usuarioId:id,canal,cursor:150,aplicar:()=>e.recuperarCanalSocial(id,canal)});
  t.after(detener);
  const esperar=()=>new Promise<void>(r=>setImmediate(r));
  const recibir=(datos:object)=>ws.onmessage({data:JSON.stringify({canal,...datos})});
  await esperar();ws.onopen();
  assert.equal(enviados[0].desde,150);
  fallar=true;recibir({tipo:'recuperar',hasta:153});await esperar();
  assert.equal(await cursor(),150);assert.equal(enviados.length,1);
  fallar=false;recibir({tipo:'recuperar'});await esperar();
  assert.deepEqual(solicitudes,[150,152,150,152]);
  assert.equal(await cursor(),153);assert.equal(enviados.at(-1)?.confirmado,153);
  recibir({tipo:'sala_actualizada',id:153});await esperar();assert.equal(solicitudes.length,4);
  reconstruir=true;revision=161;recibir({tipo:'recuperar'});await esperar();
  assert.equal(await cursor(),161);assert.equal(enviados.at(-1)?.confirmado,161);
  assert.deepEqual(solicitudes.slice(-2),[153,160]);
});

test('el transporte respeta Retry-After en el ticket y cancela el siguiente intento al salir',async t=>{
  t.mock.timers.enable({apis:['Date','setTimeout'],now:1000});
  const {cargar}=crearCargadorComponentes(process.cwd(),{'./remote':{}});
  const {crearTransporte}=cargar<typeof import('../src/sync/realtime.ts')>('src/sync/realtime.ts');
  let intentos=0;
  const gestor=crearTransporte(async()=>{
    intentos++;
    throw Object.assign(new Error('Sin cupo'),{estado:503,reintentarDesde:Date.now()+15000});
  });
  gestor.activar('uno');
  const detener=gestor.seguir({usuarioId:'uno',canal:'usuario:uno',cursor:0,aplicar:async()=>0});
  await new Promise<void>(r=>setImmediate(r));
  t.mock.timers.tick(14999);
  assert.equal(intentos,1);
  t.mock.timers.tick(1001);
  await new Promise<void>(r=>setImmediate(r));
  assert.equal(intentos,2);
  detener();
  t.mock.timers.tick(60000);
  assert.equal(intentos,2);
});

test('una pérdida de socket reparte reintentos y la última baja cancela la espera de red',async t=>{
  t.mock.timers.enable({apis:['Date','setTimeout'],now:1000});
  let azar=0;
  t.mock.method(Math,'random',()=>azar);
  const {cargar}=crearCargadorComponentes(process.cwd(),{'./remote':{}});
  const {crearTransporte}=cargar<typeof import('../src/sync/realtime.ts')>('src/sync/realtime.ts');
  const esperar=()=>new Promise<void>(r=>setImmediate(r));
  const pedidos:number[]=[];
  let corte=()=>{};
  const gestor=crearTransporte(async()=>{pedidos.push(Date.now());return 't';},()=>{
    const ws={readyState:1,close(){},onerror(){}};
    corte=()=>ws.onerror();
    return ws as unknown as WebSocket;
  });
  gestor.activar('u');
  const parar=gestor.seguir({usuarioId:'u',canal:'usuario:u',cursor:0,aplicar:async()=>0});
  await esperar();
  corte();
  t.mock.timers.tick(499);await esperar();assert.deepEqual(pedidos,[1000]);
  t.mock.timers.tick(1);await esperar();assert.deepEqual(pedidos,[1000,1500]);
  azar=0.5;
  corte();
  t.mock.timers.tick(3999);await esperar();assert.equal(pedidos.length,2);
  t.mock.timers.tick(1);await esperar();assert.deepEqual(pedidos,[1000,1500,5500]);
  gestor.activar(null);
  gestor.activar('u',true);
  parar();
  t.mock.timers.tick(60000);await esperar();assert.equal(pedidos.length,3);
});
