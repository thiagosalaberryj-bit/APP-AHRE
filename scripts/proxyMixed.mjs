// Etapa 14.4.2. Ejecutar con proxyCapacity.mjs <ronda> --mixta en Windows.
import assert from 'node:assert/strict';
import {execFile,spawn} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {setTimeout as esperar} from 'node:timers/promises';
import {promisify} from 'node:util';
import {crearProxies} from './proxyLoad.mjs';
import {margenLinux,monitorLinux} from './proxyLinux.mjs';

const ejecutar=promisify(execFile);
const raiz=join(process.env.AHRE_SERVER_SOURCE,'frontend/public');
const apk=JSON.parse(readFileSync(join(raiz,'downloads/latest.json'),'utf8'));
assert.match(apk.archivo,/^\/downloads\/[a-z0-9.-]+\.apk$/i);
const paginas=['/','/invitacion/','/descargas/'];
const cuerpos=paginas.map(p=>readFileSync(join(raiz,p,'index.html')));
const parte=4194304;
const huella=createHash('sha256').update(readFileSync(join(raiz,apk.archivo)).subarray(0,parte)).digest('hex');
const reloj=()=>performance.now();
const redondear=x=>+x.toFixed(2);
const opciones=()=>({redirect:'error',signal:AbortSignal.timeout(60000)});

// La ventana de espera ocurre antes de preparar cada variante, nunca en las mediciones.
// Un socket cerrado todavía puede reservar el puerto local durante TIME_WAIT.
async function esperarPuertos(){
  const inicio=reloj();
  let proximo=inicio;
  for(;;){
    const {stdout}=await ejecutar('netstat.exe',['-ano','-p','tcp'],{windowsHide:true,maxBuffer:12000000,timeout:12000});
    const puertos=new Set();
    let pendientes=0;
    for(const linea of stdout.split('\n')){
      const campos=linea.trim().split(/\s+/);
      if(campos[0]!=='TCP')continue;
      const puerto=Number(campos[1].split(':').at(-1));
      if(puerto>=49152)puertos.add(puerto);
      if(campos[3]==='TIME_WAIT'&&campos[1].startsWith('127.0.0.1:'))pendientes++;
    }
    if(puertos.size<=7200&&pendientes<=7200){
      return {puertos_previos:puertos.size,espera_previa_s:redondear((reloj()-inicio)/1000)};
    }
    if(reloj()>=proximo){
      console.error('Descanso antes de la variante. Puertos ocupados',puertos.size,'TIME_WAIT local',pendientes);
      proximo=reloj()+60000;
    }
    assert.ok(reloj()-inicio<480000,'No hay margen de puertos para otra variante');
    await esperar(5000);
  }
}

function percentiles(datos){
  const lista=datos.slice().sort((a,b)=>a-b);
  return [.50,.95,.99].map(p=>lista.length?redondear(lista[Math.ceil(p*lista.length)-1]):null);
}

async function tcp(pids){
  const {stdout}=await ejecutar('netstat.exe',['-ano','-p','tcp'],{windowsHide:true,maxBuffer:12000000,timeout:12000});
  let n=0;
  for(const linea of stdout.split('\n')){
    const campos=linea.trim().split(/\s+/);
    if(campos[0]==='TCP'&&pids.includes(Number(campos[4]))&&/^(ESTABLISHED|ESTABLECIDO|ESTABLECIDA)$/i.test(campos[3]))n++;
  }
  return n;
}

// Un único lector por grupo para no lanzar PowerShell en cada muestra.
// No se incluyen el generador, Node ni MySQL en las sumas de Nginx.
async function monitor(pids){
  assert.ok(pids.length&&pids.every(Number.isSafeInteger));
  const codigo=`$ErrorActionPreference="Stop"
  $grupo=@(Get-Process -Id ${pids.join(',')})
  if($grupo.Count -ne ${pids.length} -or ($grupo|Where-Object {$_.ProcessName -ne "nginx"})){throw 'PID inesperado'}
  while($null -ne ($orden=[Console]::ReadLine())){
    $cpu=0L;$mem=0L;$handles=0L
    foreach($p in $grupo){$p.Refresh();$cpu+=$p.TotalProcessorTime.Ticks;$mem+=$p.PrivateMemorySize64;$handles+=$p.HandleCount}
    [Console]::WriteLine("$cpu $mem $handles")
  }`;
  const lector=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',codigo],
    {windowsHide:true,stdio:['pipe','pipe','inherit']});
  const lineas=createInterface({input:lector.stdout});
  async function muestra(){
    const dato=once(lineas,'line',{signal:AbortSignal.timeout(10000)});
    lector.stdin.write('leer\n');
    const [cpu,bytes,handles]=(await dato)[0].split(' ').map(Number);
    assert.ok(bytes>0&&handles>0&&cpu>=0);
    return {cpu:cpu/10000,mib:redondear(bytes/1048576),handles};
  }
  return {muestra,cerrar:()=>{lector.stdin.end();lineas.close();}};
}

export async function depositos(db,clientes){
  const fecha=new Date().toISOString();
  const filas=clientes.map(c=>{
    c.deposito={id:randomUUID(),usuario_id:c.id,nombre:'Caja',tipo:'efectivo',saldo_inicial:1000,saldo_actual:1000,
      icono:'cash-outline',color:null,descripcion:null,activo:1,fecha_creacion:fecha,fecha_actualizacion:fecha};
    return Object.values(c.deposito);
  });
  await db.pool.query('INSERT INTO depositos ('+Object.keys(clientes[0].deposito).join(',')+') VALUES ?',[filas]);
}

export async function sincronizar(api,c){
  const d=c.deposito,fecha=d.fecha_creacion;
  const movimiento={id:randomUUID(),deposito_id:d.id,categoria:'alimentacion',recurrencia_id:null,
    transferencia_id:null,tipo:'egreso',monto:25,descripcion:'Prueba',fecha_hora:fecha,anulado:0,
    fecha_eliminacion:null,reversion_de_id:null,fecha_creacion:fecha,fecha_actualizacion:fecha};
  const guardar=(tabla,datos)=>({tabla,accion:'guardar',datos});
  const lote={id:randomUUID(),base:0,generacion:1,cambios:[guardar('movimientos',movimiento),guardar('depositos',{...d,saldo_actual:975})]};
  const headers={Authorization:'Bearer '+c.token,'Content-Type':'application/json','X-AHRE-Protocolo':'3'};
  async function pedir(ruta,post=false){
    const r=await fetch(api+'/sync'+ruta,{...opciones(),headers,method:post?'POST':'GET',body:post?JSON.stringify(lote):undefined});
    const datos=await r.json();
    assert.equal(r.status,200,'Sync '+r.status+' '+(datos.codigo??datos.error??''));
    return datos;
  }
  const inicio=reloj();
  assert.deepEqual(await pedir('?desde=0'),{lotes:[],mas:false});
  assert.equal((await pedir('',true)).revision,1);
  const final=await pedir('?desde=0');
  assert.equal(final.lotes.length,1);
  assert.equal(final.lotes[0].revision,1);
  assert.equal(final.lotes[0].lote.id,lote.id);
  return reloj()-inicio;
}

export async function verificar(db,grupo){
  const [filas]=await db.pool.query(`SELECT d.id,d.saldo_actual,v.revision,COUNT(m.id) AS cantidad,SUM(m.monto) AS suma
    FROM depositos d JOIN versiones v ON v.usuario_id=d.usuario_id LEFT JOIN movimientos m ON m.deposito_id=d.id
    WHERE d.id IN (?) GROUP BY d.id,d.saldo_actual,v.revision`,[grupo.map(c=>c.deposito.id)]);
  assert.equal(filas.length,grupo.length);
  for(const f of filas){
    assert.equal(Number(f.saldo_actual),975);assert.equal(Number(f.revision),1);
    assert.equal(Number(f.cantidad),1);assert.equal(Number(f.suma),25);
  }
}

export async function abrir(WebSocket,api,c,sockets){
  const inicio=reloj();
  const r=await fetch(api+'/social/realtime-ticket',{...opciones(),method:'POST',headers:{Authorization:'Bearer '+c.token}});
  assert.equal(r.status,200);
  const ws=new WebSocket(api.replace('https:','wss:')+'/social/ws',
    ['ahre.social.v1','ticket.'+(await r.json()).ticket],{handshakeTimeout:20000});
  sockets.push(ws);
  ws.on('error',()=>{});
  const recibir=async()=>JSON.parse((await once(ws,'message',{signal:AbortSignal.timeout(20000)}))[0]);
  assert.equal((await recibir()).tipo,'conectado');
  const canal='usuario:'+c.id;
  ws.send(JSON.stringify({canal,desde:0}));
  const aviso=await recibir();
  assert.equal(aviso.tipo,'recuperar');assert.equal(aviso.canal,canal);assert.equal(aviso.hasta,0);
  ws.send(JSON.stringify({canal,confirmado:0}));
  return reloj()-inicio;
}

export async function ping(ws){
  const inicio=reloj();
  const respuesta=once(ws,'pong',{signal:AbortSignal.timeout(30000)});
  ws.ping('carga');await respuesta;
  return reloj()-inicio;
}

async function navegar(web){
  const tiempos=[];
  for(let i=0;i<10;i++){
    await Promise.all(Array.from({length:12},async(_,j)=>{
      const n=j%3,inicio=reloj();
      const r=await fetch(web+paginas[n],opciones());
      assert.equal(r.status,200);
      assert.deepEqual(Buffer.from(await r.arrayBuffer()),cuerpos[n]);
      tiempos.push(reloj()-inicio);
    }));
  }
  return tiempos;
}

async function transferir(web,estado,listas){
  // Se abren cien respuestas antes de consumir los cuerpos y lanzar las escrituras.
  const inicio=reloj();
  const respuestas=await Promise.all(Array.from({length:100},async(_,i)=>{
    const parcial=i>=2;
    const r=await fetch(web+apk.archivo,{...opciones(),headers:parcial?{Range:'bytes=0-'+(parte-1)}:{}});
    assert.equal(r.status,parcial?206:200);
    if(parcial)assert.equal(r.headers.get('content-range'),'bytes 0-'+(parte-1)+'/'+apk.bytes);
    return {r,parcial};
  }));
  estado.activas=respuestas.length;
  listas.resolve();
  const tiempos=await Promise.all(respuestas.map(async({r,parcial})=>{
    const hash=createHash('sha256');
    let bytes=0;
    for await(const bloque of r.body){bytes+=bloque.length;hash.update(bloque);}
    assert.equal(bytes,parcial?parte:apk.bytes);assert.equal(hash.digest('hex'),parcial?huella:apk.sha256);
    estado.bytes+=bytes;estado.activas--;
    return reloj()-inicio;
  }));
  return tiempos;
}

export async function medirMixta(variante,ronda,origen,clientes,_control,{db,plazas,WebSocket,aislada}){
  const linux=process.platform==='linux';
  const sensibilidad=linux&&process.argv.includes('--sensibilidad');
  if(sensibilidad){
    const grupo=readFileSync('/proc/self/cgroup','utf8').match(/^0::(.+)$/m)?.[1];
    assert.ok(grupo);
    const [cuota,periodo]=readFileSync(join('/sys/fs/cgroup',grupo,'cpu.max'),'utf8').split(/\s+/).map(Number);
    assert.equal(cuota,2*periodo);
  }
  const previo=linux?await margenLinux():await esperarPuertos();
  const proxies=[],sockets=[];
  let lector,indice=0;
  const pids=()=>proxies.flatMap(p=>p.pids);
  const url=i=>proxies[i%proxies.length].origen;
  const web=()=>new URL(url(0)).origin;
  async function agregarProxy(){
    proxies.push(await crearProxies(origen,false,{host:plazas,frente:plazas},variante));
    lector?.cerrar();lector=await (linux?monitorLinux:monitor)(pids());await lector.muestra();
  }
  async function conectar(hasta,ancho,repartir=false){
    const tiempos=[];
    for(let i=sockets.length;i<hasta;i+=ancho){
      const grupo=clientes.slice(i,Math.min(i+ancho,hasta));
      tiempos.push(...await Promise.all(grupo.map((c,j)=>abrir(WebSocket,
        repartir?url(i+j):proxies.at(-1).origen,c,sockets))));
    }
    return tiempos;
  }
  async function fase(escenario,n,accion){
    const inicial=await lector.muestra();
    const inicio=reloj();
    const fd=inicial.fd?.slice();
    let fin=false,muestras=0,mem=inicial.mib,handles=inicial.handles,conexiones=inicial.tcp??0;
    function registrar(v){
      mem=Math.max(mem,v.mib);
      if(linux){
        conexiones=Math.max(conexiones,v.tcp);
        v.fd.forEach((n,i)=>{fd[i]=Math.max(fd[i],n);});
      }else handles=Math.max(handles,v.handles);
    }
    const observar=(async()=>{
      do{
        const [v,abiertas]=await Promise.all([lector.muestra(),linux?0:tcp(pids())]);
        registrar(v);
        conexiones=Math.max(conexiones,abiertas);muestras++;
        if(!fin)await esperar(250);
      }while(!fin);
    })();
    let resultados,ultima,ms;
    try{resultados=await accion();ms=redondear(reloj()-inicio);}
    finally{fin=true;await observar;ultima=await lector.muestra();}
    registrar(ultima);
    if(!linux)conexiones=Math.max(conexiones,await tcp(pids()));
    const vivos=sockets.filter(s=>s.readyState===WebSocket.OPEN).length;
    assert.equal(vivos,n);
    assert.ok(conexiones>=n*(variante==='A'?4:2),'Revisar conteo TCP '+conexiones);
    const fila={ronda,variante,escenario,...previo,nginx:pids().length,wss:vivos,ms,privada_mib:Math.max(ultima.mib,mem),
      handles:Math.max(handles,ultima.handles),tcp:conexiones,muestras,cpu_ms:redondear(ultima.cpu-inicial.cpu),
      bytes:resultados.bytes??0,activas_fin_sync:resultados.activas??0};
    for(const tipo of ['sync','web','ping','descarga','reconexion']){
      const tiempos=resultados[tipo]??[];
      fila[tipo+'_n']=tiempos.length;
      const [p50,p95,p99]=percentiles(tiempos);
      Object.assign(fila,{[tipo+'_p50']:p50,[tipo+'_p95']:p95,[tipo+'_p99']:p99});
    }
    if(resultados.grupo)await verificar(db,resultados.grupo);
    for(const proxy of proxies){
      assert.equal(proxy.saturacion('host'),0);
      if(variante!=='C2')assert.equal(proxy.saturacion('frente'),0);
    }
    if(aislada)Object.assign(fila,{sistema:process.platform,api_separada:1,entradas:proxies.length});
    if(linux){
      delete fila.handles;
      fila.workers=lector.pids.length;
      if(sensibilidad)fila.cuota_cpu_pct=200;
      fila.fd_max_por_worker=fd;
    }
    console.log(JSON.stringify(fila));
  }
  async function carga(conDescargas){
    const grupo=clientes.slice(indice,indice+200);indice+=200;
    const estado={activas:0,bytes:0};
    const listas=Promise.withResolvers();
    const descargar=conDescargas?transferir(web(),estado,listas):Promise.resolve([]);
    if(conDescargas){
      descargar.catch(listas.reject);
      await listas.promise;
    }
    const inicio=reloj();
    let activas=0;
    const escrituras=Promise.all(grupo.map((c,i)=>sincronizar(url(i),c))).then(r=>{
      activas=estado.activas;return r;
    });
    const latidos=(async()=>{
      const mediciones=[];
      for(let i=0;i<5;i++){
        await esperar(Math.max(0,inicio+i*200-reloj()));
        mediciones.push(...await Promise.all(sockets.slice(i*40,i*40+40).map(ping)));
      }
      return mediciones;
    })();
    const [sync,html,tiempos,descarga]=await Promise.all([escrituras,navegar(web()),latidos,descargar]);
    return {sync,web:html,ping:tiempos,descarga,bytes:estado.bytes,activas,grupo};
  }
  try{
    await depositos(db,clientes);
    await agregarProxy();
    await fase('reposo',0,async()=>{await esperar(3000);return {};});
    await conectar(250,25);
    await fase('base250',250,()=>carga(false));
    await conectar(350,25);
    const orden=ronda===2?[true,false]:[false,true];
    for(const con of orden)await fase(con?'descargas350':'base350',350,()=>carga(con));
    await conectar(500,25);
    if(!linux)await agregarProxy();
    await conectar(1000,25);
    await fase('base1000',1000,()=>carga(false));
    const cierre=sockets.map(s=>once(s,'close',{signal:AbortSignal.timeout(12000)}));
    for(const s of sockets)s.terminate();
    await Promise.all(cierre);sockets.length=0;
    await esperar(1000);
    await fase('reconexion1000',1000,async()=>{
      const reconexion=await conectar(1000,50,true);
      return {reconexion,ping:await Promise.all(sockets.map(ping))};
    });
    // Una cuenta sin gasto previo por intervalo. Se conservan los 1.000 túneles.
    if(linux&&!sensibilidad&&variante==='B'&&ronda===3){
      await fase('resistencia1000',1000,async()=>{
        const inicio=reloj(),grupo=clientes.slice(indice,indice+180),sync=[],latidos=[];
        assert.equal(grupo.length,180);
        for(let i=0;i<grupo.length;i++){
          await esperar(Math.max(0,inicio+i*10000-reloj()));
          sync.push(await sincronizar(url(0),grupo[i]));
          latidos.push(await ping(sockets[(i*17)%1000]));
        }
        await esperar(Math.max(0,inicio+1800000-reloj()));
        latidos.push(...await Promise.all(sockets.map(ping)));
        return {sync,ping:latidos,grupo};
      });
    }
  }finally{
    lector?.cerrar();
    for(const s of sockets)s.terminate();
    for(const proxy of proxies.reverse())await proxy.cerrar();
  }
}
