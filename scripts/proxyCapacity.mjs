// Laboratorio en loopback. La continuidad usa el proveedor simulado en el mismo proceso.
import assert from 'node:assert/strict';
import {execFileSync,fork} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {get} from 'node:https';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {crearProxies} from './proxyLoad.mjs';

const env=process.env;
const aislada=process.argv.includes('--aislada');
const continuidad=process.argv.includes('--continuidad');
assert.ok(process.platform==='win32'||((aislada||continuidad)&&process.platform==='linux'));
if(process.platform==='linux')assert.ok(process.getuid()!==0,'Ejecutar con un usuario de laboratorio sin privilegios');
assert.equal(env.AHRE_MYSQL_TEST,'1');
assert.equal(env.DB_HOST,'127.0.0.1');
assert.equal(env.DB_PORT,'13307');
assert.notEqual(env.NODE_ENV,'production');
assert.ok(env.AHRE_TEST_DATADIR);
const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
const {prepararAplicacion}=cargar('./dist/app.js');
const {crearServidorSocial}=cargar('./dist/social/realtime.js');
const {hashToken}=cargar('./dist/deviceAuthorization.js');
const WebSocket=cargar('ws');
const plantilla=readFileSync(join(env.AHRE_SERVER_SOURCE,'infra/nginx/capacity.conf.example'),'utf8');
const plazas=Number(plantilla.match(/^\s*worker_connections (\d+);/m)?.[1]);
assert.equal(plazas,1536);
const variantes={antes:{host:768,frente:1024},host:{host:plazas,frente:1024},ambos:{host:plazas,frente:plazas}};

async function preparar(db,cantidad=351){
  const clientes=Array.from({length:cantidad},()=>{
    const token=randomBytes(32).toString('hex');
    return {id:randomUUID(),dispositivo:randomUUID(),token,hash:hashToken(token)};
  });
  // En Linux la tercera ronda de B incluye 30 minutos de resistencia.
  const fecha=new Date().toISOString(),vence=Date.now()+(process.platform==='linux'?3600000:900000);
  const insertar=(tabla,campos,crear)=>db.pool.query('INSERT INTO '+tabla+' ('+campos+') VALUES ?', [clientes.map(crear)]);
  await insertar('usuarios','id,nombre,apellido,correo_electronico,activo,fecha_creacion,fecha_actualizacion',
    c=>[c.id,'Carga','Local',c.id+'@example.test',1,fecha,fecha]);
  await insertar('versiones','usuario_id,revision',c=>[c.id,0]);
  await insertar('autorizaciones_dispositivo','usuario_id,dispositivo_id,generacion',c=>[c.id,c.dispositivo,1]);
  await insertar('sesiones','token_hash,usuario_id,vence',c=>[c.hash,c.id,vence]);
  await insertar('sesiones_dispositivo','token_hash,dispositivo_id,generacion',c=>[c.hash,c.dispositivo,1]);
  return clientes;
}

function recursos(pids){
  const [frente,host]=pids;
  assert.ok(pids.every(Number.isSafeInteger));
  // Contar solo los dos procesos creados para este ensayo.
  const comando=`$ErrorActionPreference="Stop"
    $lista=Get-NetTCPConnection -State Established -OwningProcess ${host},${frente}
    foreach($n in ${host},${frente}){
      $proceso=Get-Process -Id $n
      if($proceso.ProcessName -ne 'nginx'){throw 'Proceso inesperado'}
      @($lista|Where-Object {$_.OwningProcess -eq $n}).Count
      $proceso.HandleCount
    }`;
  const datos=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',comando],
    {encoding:'utf8',windowsHide:true,timeout:12000}).trim().split(/\s+/).map(Number);
  assert.equal(datos.length,4);
  const [tcp_host,handles_host,tcp_frente,handles_frente]=datos;
  return {tcp_host,handles_host,tcp_frente,handles_frente};
}

function consultar(origen,retener){
  return new Promise(resolver=>{
    const inicio=performance.now();
    const terminar=estado=>resolver({estado,ms:performance.now()-inicio});
    const req=get(origen+'/health',{agent:false,headers:retener?{'X-Prueba-Local':'1'}:{},
      signal:AbortSignal.timeout(22000)},res=>{
      let datos='';
      res.setEncoding('utf8').on('data',s=>{datos+=s;});
      res.on('error',()=>terminar(0));
      res.on('end',()=>terminar(res.statusCode===200&&!datos.includes('"protocolo":3')?0:res.statusCode));
    });
    req.on('error',e=>terminar(e.code??'error'));
  });
}

async function serie(variante,ronda,origen,clientes,control){
  const limites=variantes[variante];
  const proxy=await crearProxies(origen,false,limites);
  const url=proxy.origen,sockets=[];
  const ticket=c=>fetch(url+'/social/realtime-ticket',{method:'POST',redirect:'error',
    headers:{Authorization:'Bearer '+c.token},signal:AbortSignal.timeout(10000)});
  const abrir=t=>new WebSocket(url.replace('https:','wss:')+'/social/ws',
    ['ahre.social.v1','ticket.'+t],{handshakeTimeout:10000});
  async function conectar(c){
    const r=await ticket(c);
    assert.equal(r.status,200);
    const ws=abrir((await r.json()).ticket);
    sockets.push(ws);
    ws.on('error',()=>{});
    const [mensaje]=await once(ws,'message',{signal:AbortSignal.timeout(12000)});
    assert.equal(JSON.parse(mensaje).tipo,'conectado');
  }
  try{
    const previa=await ticket(clientes.at(-1));
    assert.equal(previa.status,200);
    const reserva=(await previa.json()).ticket;
    for(const [wss,http] of [[250,96],[350,128],[350,192]]){
      while(sockets.length<wss){
        await Promise.all(clientes.slice(sockets.length,Math.min(sockets.length+20,wss)).map(conectar));
      }
      // Control de latencia con 40 solicitudes sin la barrera de concurrencia.
      const latencias=[];
      for(let i=0;i<4;i++){
        const grupo=await Promise.all(Array.from({length:10},()=>consultar(url,false)));
        latencias.push(...grupo.filter(r=>r.estado===200).map(r=>r.ms));
      }
      const control_ok=latencias.length;
      const p95_ms=control_ok?+latencias.sort((a,b)=>a-b)[Math.ceil(control_ok*.95)-1].toFixed(2):null;
      const inicioHost=proxy.saturacion('host'),inicioFrente=proxy.saturacion('frente');
      const puerta=Promise.withResolvers();
      control.puerta=puerta.promise;control.llegaron=0;
      const respuestas=Promise.all(Array.from({length:http},()=>consultar(url,true)));
      let muestra;
      try{
        const plazo=performance.now()+2500;
        while(control.llegaron<http&&performance.now()<plazo)await esperar(25);
        muestra=recursos(proxy.pids);
      }finally{puerta.resolve();control.puerta=undefined;}
      const resultados=await respuestas;
      if(env.AHRE_DIAGNOSTICO_PROXY==='1')console.error([...new Set(resultados.map(f=>f.estado))]);
      const estados=resultados.map(f=>typeof f.estado==='number'?f.estado:0);
      await esperar(150);
      const contar=n=>estados.filter(e=>e===n).length;
      const vivos=sockets.filter(s=>s.readyState===WebSocket.OPEN).length;
      const fila={ronda,variante,limite_host:limites.host,limite_frente:limites.frente,wss,http,
        llegaron:control.llegaron,ok:contar(200),sin_respuesta:contar(0),e500:contar(500),e502:contar(502),e503:contar(503),
        otros:estados.filter(n=>![0,200,500,502,503].includes(n)).length,
        alertas_host:proxy.saturacion('host')-inicioHost,alertas_frente:proxy.saturacion('frente')-inicioFrente,
        resets:resultados.filter(f=>f.estado==='ECONNRESET').length,...muestra,vivos,control_ok,p95_ms};
      console.log(JSON.stringify(fila));
      assert.equal(vivos,wss);
      assert.ok(muestra.tcp_host>=wss*2&&muestra.tcp_frente>=wss*2);
      if(variante==='ambos'){assert.equal(fila.ok,http);assert.equal(control_ok,40);}
    }
    // El límite de la API se reduce solo para verificar el rechazo controlado.
    const exceso=await ticket(clientes.at(-1));
    assert.equal(exceso.status,503);
    assert.equal(exceso.headers.get('retry-after'),'15');
    assert.equal((await exceso.json()).codigo,'capacidad_websocket');
    const intento=abrir(reserva);
    intento.on('error',()=>{});
    const [,r]=await once(intento,'unexpected-response',{signal:AbortSignal.timeout(12000)});
    r.resume();intento.terminate();
    assert.equal(r.statusCode,503);assert.equal(r.headers['retry-after'],'15');
    const salida=sockets.pop();
    const cierre=once(salida,'close',{signal:AbortSignal.timeout(5000)});
    salida.close();await cierre;
    await esperar(150);
    await conectar(clientes.at(-1));
    assert.equal((await consultar(url,false)).estado,200);
    console.log(JSON.stringify({ronda,variante,ticket:exceso.status,upgrade:r.statusCode,
      reintento_s:Number(r.headers['retry-after']),repuesto:1,salud:200}));
  }finally{
    for(const ws of sockets)ws.terminate();
    await proxy.cerrar();
  }
}

const ronda=Number(process.argv[2]??1);
assert.ok([1,2,3].includes(ronda));
const mixta=process.argv.includes('--mixta')||aislada;
const retorno=process.argv.includes('--retorno');
assert.ok(!retorno||(aislada&&ronda===1));
assert.ok(!(mixta&&continuidad));
const opciones={host:env.DB_HOST,port:13307,user:env.DB_USER,password:env.DB_PASSWORD||''};
const admin=await cargar('mysql2/promise').createConnection(opciones);
const database='ahre_test_'+randomUUID().replaceAll('-','');
let creada=false,base,servidor,hijo;
try{
  const [[fila]]=await admin.query('SELECT @@datadir AS carpeta');
  assert.equal(fila.carpeta.replace(/[\\/]+$/,''),env.AHRE_TEST_DATADIR);
  await admin.query('CREATE DATABASE '+database);
  creada=true;
  env.DB_NAME=database;
  env.AHRE_WS_MAX_CLIENTES=mixta?'1000':'350';
  const {app,db}=await prepararAplicacion({...opciones,database});
  base=db;
  const clientes=mixta||continuidad?null:await preparar(db);
  const control={};
  const entrada=async(req,res)=>{
    if(continuidad&&req.headers['x-medicion-local']==='origen'){
      res.once('finish',()=>{control.origen={ip:req.ip,protocolo:req.protocol,host:req.hostname};});
    }
    if(req.headers['x-prueba-local']==='1'&&control.puerta){
      control.llegaron++;
      await control.puerta;
    }
    app(req,res);
  };
  entrada.locals=app.locals;
  let puerto;
  if(aislada){
    hijo=fork(new URL('./proxyLabApi.mjs',import.meta.url),[],{windowsHide:true});
    const inicio=AbortSignal.timeout(30000);
    [puerto]=await Promise.race([
      once(hijo,'message',{signal:inicio}),
      once(hijo,'exit',{signal:inicio}).then(()=>{throw Error('Se detuvo la API de prueba');})
    ]);
    assert.ok(Number.isInteger(puerto)&&puerto>0&&puerto<=65535);
  }else{
    servidor=crearServidorSocial(entrada,db);
    servidor.listen(0,'127.0.0.1');
    await once(servidor,'listening');
    puerto=servidor.address().port;
  }
  const origen='http://127.0.0.1:'+puerto+'/api/v1';
  const comparar=mixta||continuidad||process.argv.includes('--arquitecturas');
  const orden=retorno?['B']:comparar?['A','B','C2']:Object.keys(variantes);
  const medir=retorno?(await import('./proxyRollback.mjs')).medirRetorno:
    continuidad?(await import('./proxyContinuity.mjs')).medirContinuidad:
    mixta?(await import('./proxyMixed.mjs')).medirMixta:
    comparar?(await import('./proxyArchitecture.mjs')).medirArquitectura:serie;
  for(let n=0;n<orden.length;n++){
    await medir(orden[(n+ronda-1)%orden.length],ronda,origen,clientes??await preparar(db,retorno?10:continuidad?16:1000),control,{WebSocket,plazas,consultar,db,aislada});
    await esperar(500);
  }
}finally{
  servidor?.cerrarSocial();
  servidor?.close();
  if(hijo?.pid&&hijo.exitCode===null&&!hijo.signalCode){
    const fin=once(hijo,'exit');
    const plazo=setTimeout(()=>hijo.kill(),10000);
    try{if(hijo.connected)hijo.disconnect();await fin;}finally{clearTimeout(plazo);}
  }
  await base?.close();
  if(creada)await admin.query('DROP DATABASE '+database);
  await admin.end();
}
