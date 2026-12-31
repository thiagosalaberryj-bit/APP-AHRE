// 14.4.3. Solo loopback, cuentas sintéticas, copia temporal de los archivos públicos.
import assert from 'node:assert/strict';
import {createHash,randomBytes,randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {get} from 'node:https';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {connect} from 'node:tls';
import {crearProxies} from './proxyLoad.mjs';
import {depositos,sincronizar,verificar} from './proxyMixed.mjs';

const env=process.env;
const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
const {iniciarWorker}=cargar('./dist/integrations/worker.js');
const {transaccion}=cargar('./dist/database.js');
const {guardarEvento}=cargar('./dist/social/events.js');
const leer=nombre=>readFileSync(join(env.AHRE_SERVER_SOURCE,'frontend/public',nombre));
const salto=ms=>AbortSignal.timeout(ms);
const solicitud=(url,datos={})=>fetch(url,{redirect:'error',signal:salto(12000),...datos});
const autorizacion=c=>c?{Authorization:'Bearer '+c.token}:{};
const html=leer('index.html');
const actualizado=Buffer.concat([html,Buffer.from('\n<!-- actualización temporal de AHRE -->')]);

export async function comprobarWeb(web){
  const conexion=connect({host:'127.0.0.1',port:Number(new URL(web).port),rejectUnauthorized:true});
  try{
    await once(conexion,'secureConnect',{signal:salto(5000)});
    assert.ok(conexion.authorized);
    const cert=conexion.getPeerX509Certificate();
    assert.equal(cert.checkIP('127.0.0.1'),'127.0.0.1');
    assert.ok(Date.parse(cert.validFrom)<=Date.now()&&Date.parse(cert.validTo)>Date.now());
  }finally{conexion.destroy();}
  for(const archivo of ['invitacion/index.html','js/guest.js','descargas/index.html']){
    const res=await solicitud(web+'/'+archivo.replace('index.html',''));
    assert.equal(res.status,200);
    assert.equal(res.headers.get('x-frame-options'),'DENY');
    assert.ok(res.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"));
    assert.deepEqual(Buffer.from(await res.arrayBuffer()),leer(archivo));
  }
  const android=await solicitud(web+'/.well-known/assetlinks.json');
  assert.equal(android.status,200);
  assert.match(android.headers.get('content-type'),/^application\/json/);
  const huella=env.AHRE_HUELLA_APK;
  assert.match(huella,/^[a-f0-9]{64}$/i);
  const enlaces=await android.json();
  assert.deepEqual(enlaces,JSON.parse(leer('.well-known/assetlinks.json')));
  assert.ok(enlaces.some(enlace=>enlace.relation.includes('delegate_permission/common.handle_all_urls')&&
    enlace.target.namespace==='android_app'&&enlace.target.package_name===env.AHRE_PAQUETE_APK&&
    enlace.target.sha256_cert_fingerprints.some(x=>x.replaceAll(':','').toLowerCase()===huella.toLowerCase())));
  const manifest=await solicitud(web+'/downloads/latest.json');
  assert.equal(manifest.status,200);
  assert.equal(manifest.headers.get('cache-control'),'no-store');
  const apk=await manifest.json();
  assert.deepEqual(apk,JSON.parse(leer('downloads/latest.json')));
  assert.match(apk.archivo,/^\/downloads\/[a-z0-9.-]+\.apk$/i);
  const r=await solicitud(web+apk.archivo,{signal:salto(30000)});
  assert.equal(r.status,200);
  assert.equal(r.headers.get('content-type'),'application/vnd.android.package-archive');
  assert.equal(r.headers.get('cache-control'),'no-store');
  const hash=createHash('sha256');
  let bytes=0;
  for await(const bloque of r.body){bytes+=bloque.length;hash.update(bloque);}
  assert.equal(bytes,apk.bytes);assert.equal(hash.digest('hex'),apk.sha256);
  return bytes;
}

async function sala(pedir,dueño,otro){
  const propia=randomUUID(),invitada=randomUUID(),id=randomUUID();
  const datos={id,nombre:'Sala de continuidad',descripcion:'Local',icono:'people-outline',color:'#BED5C8',
    fecha:'2026-12-25',participantes:[{id:propia,nombre:'Uno',activa:true},{id:invitada,nombre:'Dos',activa:true}],gastos:[]};
  await pedir('/social/salas/publicar',dueño,{idOperacion:randomUUID(),personaPropiaId:propia,sala:datos});
  await pedir('/social/salas/'+id,otro,undefined,403);
  const token=randomBytes(32).toString('hex');
  const invitacion=await pedir('/social/salas/'+id+'/invitaciones',dueño,{idOperacion:randomUUID(),token,personaId:invitada});
  assert.ok(invitacion.enlace==='https://ahre.com.ar/invitacion/#'+token);
  const canje=await pedir('/social/invitaciones/aceptar',otro,{idOperacion:randomUUID(),token});
  assert.equal(canje.salaId,id);
  assert.equal((await pedir('/social/salas/'+id,otro)).sala.id,id);
  await pedir('/social/invitaciones/aceptar',otro,{idOperacion:randomUUID(),token},409);
}

async function mercadoPago(db,api,pedir,c,otra,contador){
  const id=randomUUID(),fecha=new Date().toISOString();
  await db.run("INSERT INTO depositos(id,usuario_id,nombre,tipo,saldo_inicial,saldo_actual,icono,activo,fecha_creacion,fecha_actualizacion) VALUES(?,?,'MP','efectivo',0,0,'cash-outline',1,?,?)",[id,c.id,fecha,fecha]);
  const oauth=await pedir('/mercado-pago/oauth/iniciar',c,{depositoId:id,meses:1});
  const url=new URL(oauth.url);
  assert.equal(url.searchParams.get('code_challenge_method'),'S256');
  assert.equal(url.searchParams.get('redirect_uri'),env.MP_REDIRECT_URI);
  const state=url.searchParams.get('state');
  assert.ok(state);
  const callback=api+'/mercado-pago/oauth/callback?'+new URLSearchParams({state,code:'local'});
  const res=await solicitud(callback);
  assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
  assert.ok((await res.text()).includes('ahre://mercado-pago'));
  const repetida=await solicitud(callback);assert.equal(repetida.status,400);await repetida.text();
  const inicio=performance.now();
  while(!contador.avisos||!(await db.get("SELECT id FROM mp_trabajos WHERE usuario_id=? AND estado='completo'",[c.id]))){
    assert.ok(performance.now()-inicio<12000,'No terminó la consulta local de Mercado Pago');await esperar(50);
  }
  assert.equal(contador.oauth,1);assert.ok(contador.search>0);
  const propias=await pedir('/mercado-pago/consultas',c);
  assert.equal(propias.consultas.length,1);assert.equal(propias.consultas[0].estado,'completo');
  assert.equal((await pedir('/mercado-pago/consultas',otra)).consultas.length,0);
  assert.equal(Number((await db.get('SELECT COUNT(*) AS n FROM mp_operaciones WHERE usuario_id=?',[c.id])).n),1);
}

async function comprobarSocket(api,WebSocket,pedir,cliente,canal,permitido=true,cursor=0,pendiente){
  const {ticket}=await pedir('/social/realtime-ticket',cliente,{});
  const ws=new WebSocket(api.replace('https:','wss:')+'/social/ws',['ahre.social.v1','ticket.'+ticket],{handshakeTimeout:5000});
  ws.on('error',()=>{});
  try{
    const recibir=async()=>JSON.parse((await once(ws,'message',{signal:salto(5000)}))[0]);
    assert.equal((await recibir()).tipo,'conectado');
    ws.send(JSON.stringify({canal,desde:cursor}));
    if(!permitido){
      const [codigo]=await once(ws,'close',{signal:salto(5000)});
      assert.equal(codigo,1008);return;
    }
    const alta=await recibir();
    assert.equal(alta.tipo,'recuperar');assert.equal(alta.canal,canal);
    if(pendiente){
      const consulta=new URLSearchParams({canal,desde:String(cursor),verificar:'1'});
      const pagina=await pedir('/social/eventos?'+consulta,cliente);
      assert.deepEqual(pagina,{eventos:[pendiente],mas:false});
    }
    assert.equal(alta.hasta,pendiente?.id??cursor);
    ws.send(JSON.stringify({canal,confirmado:alta.hasta}));
    return ws;
  }catch(e){ws.terminate();throw e;}
}
async function responde(ws){
  if(ws.readyState!==1)return false;
  try{
    const respuesta=once(ws,'pong',{signal:salto(2500)});
    ws.ping('continuidad');
    return (await respuesta)[0].toString()==='continuidad';
  }catch{return false;}
}

function proveedorLocal(origen,cuenta,contador){
  const original=globalThis.fetch;
  Object.assign(env,{AHRE_PUBLIC_ORIGIN:'https://ahre.com.ar',MP_SETTLEMENT_USUARIOS:'',
    MP_CLIENT_ID:'cliente-local',MP_CLIENT_SECRET:randomBytes(24).toString('hex'),
    MP_TOKEN_ENCRYPTION_KEY:randomBytes(32).toString('hex'),N8N_INTERNAL_TOKEN:randomBytes(32).toString('hex'),
    MP_REDIRECT_URI:'https://ahre.com.ar/api/v1/mercado-pago/oauth/callback',MP_API_URL:new URL(origen).origin});
  delete env.MP_WORKER_URL;
  globalThis.fetch=async(destino,opciones)=>{
    const u=new URL(destino);
    if(u.origin==='https://api.mercadopago.com'&&u.pathname==='/oauth/token'){
      contador.oauth++;
      return Response.json({access_token:'solo-laboratorio',user_id:cuenta,expires_in:3600});
    }
    if(u.origin==='https://api.mercadopago.com'&&u.pathname==='/v1/payments/search'){
      contador.search++;
      const fecha=new Date().toISOString();
      return Response.json({paging:{total:1},results:[{id:cuenta*100,date_created:fecha,date_last_updated:fecha,
        transaction_amount:10,currency_id:'ARS',status:'approved',payer:{id:cuenta},collector_id:9999}]});
    }
    assert.equal(u.hostname,'127.0.0.1','Solo loopback en este ensayo');
    const r=await original(destino,opciones);
    if(u.origin===env.MP_API_URL&&u.pathname==='/api/v1/internal/integraciones/eventos'&&r.status===202)contador.avisos++;
    return r;
  };
  return ()=>{globalThis.fetch=original;delete env.MP_WORKER_URL;};
}

async function comprobarAcceso(api,origen,pedir,control,clientes){
  // Una IP cliente distinta del proxy hace visible la pérdida de la IP original.
  delete control.origen;
  const req=get(api+'/health',{localAddress:'127.0.0.2',agent:false,signal:salto(5000),headers:{'X-Medicion-Local':'origen'}});
  const [salud]=await once(req,'response');
  salud.resume();await once(salud,'end');
  assert.equal(salud.statusCode,200);
  assert.deepEqual(control.origen,{ip:'127.0.0.2',protocolo:'https',host:'ahre.com.ar'});
  for(const ruta of ['/internal/integraciones/eventos','/internal/integraciones/paso']){
    const r=await solicitud(api+ruta,{method:'POST'});
    await r.text();assert.equal(r.status,404);
  }
  const directa=await solicitud(origen+'/internal/integraciones/eventos',{method:'POST'});
  await directa.text();assert.equal(directa.status,403);
  await pedir('/auth/status',null,undefined,401);
  const alta={correo:randomUUID()+'@example.test',contrasena:'ClaveLocal123!',dispositivoId:randomUUID()};
  await pedir('/auth/register',null,{...alta,id:randomUUID(),nombre:'Prueba'});
  const sesion=await pedir('/auth/login',null,alta);
  assert.equal((await pedir('/auth/status',sesion)).dispositivoId,alta.dispositivoId);
  const tickets='/social/realtime-ticket';
  let aceptados=0;
  for(let i=0;i<30;i++){
    const lote=await Promise.all(Array.from({length:10},()=>pedir(tickets,clientes[14],{})));
    aceptados+=lote.filter(t=>t.ticket).length;
  }
  assert.equal(aceptados,300);
  const limite=await solicitud(api+tickets,{method:'POST',headers:autorizacion(clientes[14])});
  await limite.text();assert.equal(limite.status,429);assert.ok(Number(limite.headers.get('retry-after'))>0);
  await pedir(tickets,clientes[15],{});
  await sala(pedir,clientes[14],clientes[15]);
  return {tickets_ok:aceptados,ticket_301:limite.status};
}

export async function medirContinuidad(variante,ronda,origen,clientes,control,{WebSocket,plazas,db}){
  const contador={oauth:0,search:0,avisos:0};
  const restaurar=proveedorLocal(origen,1000+['A','B','C2'].indexOf(variante),contador);
  const grupo=clientes.slice(0,10),sockets=[];
  let proxy,worker;
  try{
    proxy=await crearProxies(origen,false,{host:plazas,frente:plazas},variante,true);
    const api=proxy.origen,web=new URL(api).origin,lab=proxy.laboratorio;
    worker=await iniciarWorker({host:'127.0.0.1',puerto:0});
    env.MP_WORKER_URL='http://127.0.0.1:'+worker.servidor.address().port;
    async function pedir(ruta,c,datos,esperado=200){
      const r=await solicitud(api+ruta,{headers:{...autorizacion(c),'X-AHRE-Protocolo':'3','Content-Type':'application/json'},
        method:datos===undefined?'GET':'POST',body:JSON.stringify(datos)});
      const valor=await r.json();
      assert.equal(r.status,esperado,ruta+' HTTP '+r.status+' '+(valor.codigo??valor.error??''));
      return valor;
    }
    const bytes=await comprobarWeb(web);
    const cuotas=await comprobarAcceso(api,origen,pedir,control,clientes);
    await depositos(db,[grupo[0]]);
    await sincronizar(api,grupo[0]);
    const inicial=await pedir('/sync?desde=0',grupo[0]);
    await mercadoPago(db,api,pedir,clientes[11],clientes[12],contador);
    await comprobarSocket(api,WebSocket,pedir,clientes[0],'usuario:'+clientes[1].id,false);
    let cursor=0,pendiente;
    async function conectar(){
      for(const c of grupo){
        const primero=c===grupo[0];
        sockets.push(await comprobarSocket(api,WebSocket,pedir,c,'usuario:'+c.id,true,
          primero?cursor:0,primero?pendiente:undefined));
      }
      if(pendiente){cursor=pendiente.id;pendiente=undefined;fila.recuperados++;}
    }
    async function evento(enLinea){
      const canal='usuario:'+grupo[0].id;
      const datos={tipo:'prueba_continuidad',marca:randomUUID()};
      const entrega=enLinea?once(sockets[0],'message',{signal:salto(5000)}):null;
      const id=await transaccion(db,c=>guardarEvento(c,canal,datos));
      if(!enLinea){pendiente={...datos,id};return;}
      assert.deepEqual(JSON.parse((await entrega)[0]),{...datos,id,canal});
      sockets[0].send(JSON.stringify({canal,confirmado:id}));
      cursor=id;fila.en_vivo++;
    }
    async function leer(url,c){
      try{
        const r=await solicitud(url,{headers:{...autorizacion(c),'X-AHRE-Protocolo':'3'}});
        return {estado:r.status,datos:Buffer.from(await r.arrayBuffer())};
      }catch(e){
        if(!['ECONNREFUSED','ECONNRESET','UND_ERR_SOCKET'].includes(e.cause?.code))throw e;
        return {estado:0};
      }
    }
    const fila={ronda,variante,ip:control.origen.ip,protocolo:control.origen.protocolo,bytes,
      ...cuotas,en_vivo:0,recuperados:0,...contador};
    async function observar(fase,estadoApi,estadoWeb,repeticiones=1){
      let sesiones=0,sync=0,pongs=0,paginas=0,httpApi,httpWeb;
      for(let i=0;i<repeticiones;i++){
        const solicitudes=Promise.all(grupo.map(c=>leer(api+'/auth/status',c)));
        const cambios=leer(api+'/sync?desde=0',grupo[0]);
        const vivos=Promise.all(sockets.map(responde));
        const pagina=leer(web+'/');
        if(fase==='cambio'&&i===4){lab.actualizar(actualizado);await evento(true);}
        const [respuestas,lote,latidos,portada]=await Promise.all([solicitudes,cambios,vivos,pagina]);
        for(const [j,r] of respuestas.entries()){
          assert.equal(r.estado,estadoApi,fase+' sesión '+r.estado);
          if(r.estado===200){assert.equal(JSON.parse(r.datos).dispositivoId,grupo[j].dispositivo);sesiones++;}
        }
        assert.equal(lote.estado,estadoApi);
        httpApi=lote.estado;
        if(lote.estado===200){assert.deepEqual(JSON.parse(lote.datos),inicial);sync++;}
        pongs+=latidos.filter(Boolean).length;
        assert.equal(portada.estado,estadoWeb,fase+' web '+portada.estado);
        httpWeb=portada.estado;
        if(portada.estado===200){
          if(fase==='cambio'&&i===4)assert.ok(portada.datos.equals(html)||portada.datos.equals(actualizado));
          else assert.ok(portada.datos.equals(fase==='cambio'&&i>4?actualizado:html));
          paginas++;
        }
      }
      assert.equal(pongs,estadoApi===200?grupo.length*repeticiones:0);
      Object.assign(fila,{['sesiones_'+fase]:sesiones,['sync_'+fase]:sync,['pong_'+fase]:pongs,
        ['web_'+fase]:paginas,['http_api_'+fase]:httpApi,['http_web_'+fase]:httpWeb});
    }
    async function reiniciar(nombre,reponer){
      lab.iniciar(nombre);
      for(let i=0;i<50;i++){
        await esperar(100);
        if((await leer(web+'/')).estado===200)break;
      }
      if(reponer){
        assert.ok(sockets.every(ws=>ws.readyState===WebSocket.CLOSED));
        sockets.length=0;
        await conectar();
      }
      await observar('vuelve_'+nombre,200,200);
      assert.equal((await pedir('/mercado-pago/consultas',clientes[11])).consultas[0].estado,'completo');
    }
    await conectar();
    await observar('cambio',200,200,10);
    lab.actualizar(html);
    lab.retirarWeb();
    await observar('sin_archivos',200,404);
    await evento(true);
    lab.restaurarWeb();
    await observar('restaurada',200,200);
    if(variante!=='C2'){
      await lab.detener('frente');await esperar(150);
      await observar('sin_frente',variante==='A'?502:200,502);
      await evento(variante==='B');
      await reiniciar('frente',variante==='A');
    }
    await lab.detener('host');await esperar(150);
    await observar('sin_host',0,0);
    await evento(false);
    await reiniciar('host',true);
    await evento(true);
    await verificar(db,[grupo[0]]);
    console.log(JSON.stringify(fila));
  }finally{
    for(const ws of sockets)ws.terminate();
    try{await worker?.cerrar();}finally{restaurar();await proxy?.cerrar();}
  }
}
