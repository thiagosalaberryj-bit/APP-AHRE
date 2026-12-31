// 14.4.1. Ejecutar con proxyCapacity.mjs <ronda> --arquitecturas.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {crearProxies} from './proxyLoad.mjs';

const redondear=n=>+n.toFixed(2);
const publico=join(process.env.AHRE_SERVER_SOURCE,'frontend/public');
const manifiesto=JSON.parse(readFileSync(join(publico,'downloads/latest.json'),'utf8'));
assert.match(manifiesto.archivo,/^\/downloads\/[a-z0-9.-]+\.apk$/i);
const paginas=['/','/invitacion/','/descargas/'];
const cuerpos=paginas.map(p=>readFileSync(join(publico,p,'index.html')));
function recursos(pids,conexiones=false){
  assert.ok(pids.length>=1&&pids.length<=2&&pids.every(Number.isSafeInteger));
  const orden=pids.slice().reverse().join(',');
  const programa=`$ErrorActionPreference="Stop"
    $lista=@()
    ${conexiones?'$lista=Get-NetTCPConnection -State Established | Where-Object { $_.OwningProcess -in @('+orden+') }':''}
    foreach($n in @(${orden})){
      $p=Get-Process -Id $n
      if($p.ProcessName -ne "nginx"){throw "PID inesperado"}
      $p.PrivateMemorySize64
      $p.TotalProcessorTime.Ticks
      $p.HandleCount
      @($lista|Where-Object {$_.OwningProcess -eq $n}).Count
    }`;
  const v=execFileSync('powershell.exe',['-NonInteractive','-NoProfile','-Command',programa],
    {encoding:'utf8',windowsHide:true,timeout:15000}).trim().split(/\s+/).map(Number);
  assert.equal(v.length,4*pids.length);
  assert.ok(v.every(Number.isSafeInteger));
  const [mem,cpu,h,tcp,memF=0,cpuF=0,hF=0,tcpF=0]=v;
  return {mib:redondear((mem+memF)/1048576),cpu:(cpu+cpuF)/10000,handles:h+hF,host:tcp,frente:tcpF};
}

async function descargar(url){
  const inicio=performance.now();
  const r=await fetch(url+manifiesto.archivo,{redirect:'error',signal:AbortSignal.timeout(25000)});
  assert.equal(r.status,200);
  assert.equal(r.headers.get('content-type'),'application/vnd.android.package-archive');
  const hash=createHash('sha256');
  let bytes=0;
  for await(const bloque of r.body){hash.update(bloque);bytes+=bloque.length;}
  assert.equal(bytes,manifiesto.bytes);
  assert.equal(hash.digest('hex'),manifiesto.sha256);
  return redondear(performance.now()-inicio);
}

async function medirLotes(solicitar){
  const tiempos=[];
  for(let i=0;i<20;i++){
    await Promise.all(Array.from({length:12},async(_,j)=>{
      const inicio=performance.now();
      await solicitar(12*i+j);
      tiempos.push(performance.now()-inicio);
    }));
  }
  tiempos.sort((a,b)=>a-b);
  return [.50,.95,.99].map(p=>redondear(tiempos[Math.ceil(tiempos.length*p)-1]));
}

export async function medirArquitectura(variante,ronda,origen,clientes,control,{WebSocket,plazas,consultar}){
  const proxy=await crearProxies(origen,false,{host:plazas,frente:plazas},variante);
  const api=proxy.origen,web=new URL(api).origin,sockets=[];
  const muestra=conexiones=>recursos(proxy.pids,conexiones);
  const autorizacion=c=>({Authorization:'Bearer '+c.token});
  const opciones=()=>({redirect:'error',signal:AbortSignal.timeout(10000)});
  async function conectar(c){
    const r=await fetch(api+'/social/realtime-ticket',{...opciones(),method:'POST',headers:autorizacion(c)});
    assert.equal(r.status,200);
    const ws=new WebSocket(api.replace('https:','wss:')+'/social/ws',
      ['ahre.social.v1','ticket.'+(await r.json()).ticket],{handshakeTimeout:10000});
    sockets.push(ws);
    ws.on('error',()=>{});
    const [mensaje]=await once(ws,'message',{signal:AbortSignal.timeout(12000)});
    assert.equal(JSON.parse(mensaje).tipo,'conectado');
  }
  async function sesion(i){
    const c=clientes[i];
    const r=await fetch(api+'/auth/status',{...opciones(),headers:autorizacion(c)});
    assert.equal(r.status,200);
    const datos=await r.json();
    assert.equal(datos.dispositivoId,c.dispositivo);
    assert.equal(datos.revision,0);
  }
  async function pagina(i){
    const n=i%paginas.length;
    const r=await fetch(web+paginas[n],opciones());
    assert.equal(r.status,200);
    assert.match(r.headers.get('content-type'),/^text\/html/);
    assert.equal(r.headers.get('x-frame-options'),'DENY');
    assert.deepEqual(Buffer.from(await r.arrayBuffer()),cuerpos[n]);
  }
  try{
    const reposo=muestra();
    for(let i=0;i<350;i+=20)await Promise.all(clientes.slice(i,Math.min(i+20,350)).map(conectar));
    const puerta=Promise.withResolvers();
    control.puerta=puerta.promise;control.llegaron=0;
    const rafaga=Promise.all(Array.from({length:192},()=>consultar(api,true)));
    let pico;
    try{
      const plazo=performance.now()+4000;
      while(control.llegaron<192&&performance.now()<plazo)await esperar(20);
      assert.equal(control.llegaron,192);
      pico=muestra(true);
    }finally{puerta.resolve();control.puerta=undefined;}
    const resultados=await rafaga;
    const ok=resultados.filter(f=>f.estado===200).length;
    assert.equal(ok,192);
    assert.ok(pico.host>=1084);
    if(variante==='A')assert.ok(pico.frente>=1084);
    else assert.equal(pico.frente,0);
    // El calentamiento y la ráfaga quedan fuera de las ventanas de CPU.
    await Promise.all(Array.from({length:12},(_,i)=>sesion(i)));
    await Promise.all(Array.from({length:12},(_,i)=>pagina(i)));
    const inicio=muestra();
    const [api_p50,api_p95,api_p99]=await medirLotes(sesion);
    const trasApi=muestra();
    const [web_p50,web_p95,web_p99]=await medirLotes(pagina);
    const trasWeb=muestra();
    const apk_ms=await descargar(web);
    const fin=muestra();
    const vivos=sockets.filter(s=>s.readyState===WebSocket.OPEN).length;
    assert.equal(vivos,350);
    assert.equal(proxy.saturacion('host'),0);
    if(variante!=='C2')assert.equal(proxy.saturacion('frente'),0);
    const rutas=proxy.rutasFrente();
    const api_frente=rutas.filter(r=>r.startsWith('/api/')).length;
    assert.equal(api_frente>0,variante==='A');
    assert.equal(rutas.includes(manifiesto.archivo),variante!=='C2');
    console.log(JSON.stringify({ronda,variante,nginx:proxy.pids.length,wss:vivos,rafaga_ok:ok,
      tcp_host:pico.host,tcp_frente:pico.frente,handles:pico.handles,privada_reposo_mib:reposo.mib,
      privada_carga_mib:pico.mib,api_ok:240,api_p50,api_p95,api_p99,web_ok:240,web_p50,web_p95,web_p99,
      apk_bytes:manifiesto.bytes,apk_ms,sha256_ok:1,cpu_api_ms:redondear(trasApi.cpu-inicio.cpu),
      cpu_web_ms:redondear(trasWeb.cpu-trasApi.cpu),cpu_apk_ms:redondear(fin.cpu-trasWeb.cpu),api_frente}));
  }finally{
    for(const ws of sockets)ws.terminate();
    await proxy.cerrar();
  }
}
