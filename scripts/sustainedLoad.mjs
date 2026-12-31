// Ejecutar desde mixedLoad.mjs sostenida. El único proveedor externo se simula.
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {createRequire,registerHooks} from 'node:module';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {setTimeout as esperar} from 'node:timers/promises';

const env=process.env;
const redondear=n=>+n.toFixed(2);
const mib=n=>redondear(n/2**20);

export function observar(base){
  const pool=base.pool.pool;
  let sql=0,sondeos=0,picoCola=0,picoRss=0;
  const vistos=new WeakSet();
  function contar(objeto){
    if(vistos.has(objeto))return;
    vistos.add(objeto);
    const ejecutar=objeto.execute.bind(objeto);
    objeto.execute=(sentencia,...resto)=>{
      sql++;
      if(sentencia==='SELECT * FROM mp_cola_control WHERE id=1 FOR UPDATE')sondeos++;
      return ejecutar(sentencia,...resto);
    };
  }
  contar(base.pool);
  const obtener=base.pool.getConnection.bind(base.pool);
  base.pool.getConnection=async()=>{const c=await obtener();contar(c);return c;};
  pool.on('enqueue',()=>{picoCola=Math.max(picoCola,1+pool._connectionQueue.length);});
  const muestrear=()=>{picoRss=Math.max(picoRss,process.memoryUsage.rss());};
  setInterval(muestrear,250).unref();
  return ()=>{
    const cpu=process.cpuUsage(),memoria=process.memoryUsage();
    muestrear();
    const r={sql,sondeos,cpu:(cpu.user+cpu.system)/1000,rss:mib(memoria.rss),heap:mib(memoria.heapUsed),
      pico:mib(picoRss),conexiones:pool._allConnections.length,ocupadas:pool._allConnections.length-pool._freeConnections.length,
      cola:pool._connectionQueue.length,picoCola};
    picoCola=0;picoRss=0;
    return r;
  };
}

// Comportamiento de 13.5. En el proceso de referencia cada plaza conserva
// su propio reloj. Las consultas, la API y el procesamiento son los mismos.
class ProcesadorCola {
  controlador=new AbortController();
  pendientes=new Set();
  tareas=[];
  ultimoCiclo=Date.now();
  errores=0;
  constructor(paso,concurrencia){this.paso=paso;this.concurrencia=concurrencia;}
  iniciar(){
    if(this.tareas.length)throw Error('El procesador ya está iniciado.');
    this.tareas=Array.from({length:this.concurrencia},()=>this.ciclo());
  }
  despertar(){for(const resolver of [...this.pendientes])resolver();}
  async esperar(ms){
    if(this.controlador.signal.aborted)return;
    await new Promise(resolve=>{
      const terminar=()=>{clearTimeout(reloj);this.pendientes.delete(terminar);resolve();};
      const reloj=setTimeout(terminar,ms);this.pendientes.add(terminar);
    });
  }
  async ciclo(){
    while(!this.controlador.signal.aborted){
      let demora=0;
      try{
        const resultado=await this.paso(this.controlador.signal);
        this.ultimoCiclo=Date.now();
        if(!resultado.ocupado)demora=resultado.espera??30000;
      }catch{this.errores++;demora=5000;}
      if(demora)await this.esperar(demora);
    }
  }
  async cerrar(){this.controlador.abort();this.despertar();await Promise.all(this.tareas);}
}

async function ejecutarWorker(){
  assert.equal(env.AHRE_MYSQL_TEST,'1');
  assert.notEqual(env.NODE_ENV,'production');
  assert.equal(env.DB_HOST,'127.0.0.1');
  assert.equal(env.DB_PORT,'13307');
  assert.match(env.DB_NAME,/^ahre_test_[a-f0-9]{32}$/);
  assert.match(env.MP_API_URL,/^http:\/\/127\.0\.0\.1:\d+$/);
  const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
  if(process.argv.includes('--antes')){
    const ruta=cargar.resolve('./dist/integrations/worker.js');
    const codigo=readFileSync(ruta,'utf8');
    const inicio=codigo.indexOf('class ProcesadorCola {'),fin=codigo.indexOf('exports.ProcesadorCola = ProcesadorCola;');
    assert.ok(inicio>0&&fin>inicio&&codigo.slice(inicio,fin).includes('activarUno'));
    const source=codigo.slice(0,inicio)+ProcesadorCola.toString()+'\n'+codigo.slice(fin);
    registerHooks({load(url,contexto,siguiente){
      return url===pathToFileURL(ruta).href?{format:'commonjs',source,shortCircuit:true}:siguiente(url,contexto);
    }});
  }
  let paginas=0;
  const original=globalThis.fetch;
  globalThis.fetch=async(url,opciones)=>{
    if(url===env.MP_API_URL+'/api/v1/internal/integraciones/eventos')return original(url,opciones);
    assert.ok(url.startsWith('https://api.mercadopago.com/v1/payments/search?'));
    paginas++;
    await esperar(50);
    if(process.argv.includes('--proxy')){
      const cuenta=Number(opciones.headers.Authorization.slice('Bearer laboratorio-'.length));
      assert.ok(Number.isInteger(cuenta)&&cuenta>=10);
      const fecha=new Date().toISOString();
      const results=Array.from({length:10},(_,i)=>({id:cuenta*100+i+1,date_created:fecha,date_last_updated:fecha,
        transaction_amount:10,currency_id:'ARS',status:'approved',payer:{id:cuenta},collector_id:9999}));
      return Response.json({paging:{total:results.length},results});
    }
    return Response.json({paging:{total:0},results:[]});
  };
  const bd=cargar('./dist/database.js'),abrir=bd.abrirBase;
  let muestra;
  bd.abrirBase=async()=>{
    const admin=await cargar('mysql2/promise').createConnection({host:env.DB_HOST,port:13307,user:env.DB_USER,password:env.DB_PASSWORD});
    try{await verificar(admin);}finally{await admin.end();}
    const base=await abrir();
    muestra=observar(base);
    return base;
  };
  const {iniciarWorker}=cargar('./dist/integrations/worker.js');
  const worker=await iniciarWorker({host:'127.0.0.1',puerto:0});
  try{
    process.on('message',()=>process.send({...muestra(),paginas,errores:worker.procesador.errores}));
    process.send(worker.servidor.address().port);
    await once(process,'disconnect');
  }finally{await worker.cerrar();}
}

async function verificar(db){
  const [[fila]]=await db.query('SELECT @@datadir AS carpeta');
  assert.equal(fila.carpeta.replace(/[\\/]+$/,''),env.AHRE_TEST_DATADIR);
}

// Control de planificación sin MySQL. Un paso simula una lectura vacía
// de 5 ms. El aviso de cada minuto se cuenta al principio de ese minuto.
async function medirSupervisor(){
  const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
  const actual=cargar('./dist/integrations/worker.js').ProcesadorCola;
  const cuentas=[0,0];
  const colas=[ProcesadorCola,actual].map((Clase,i)=>new Clase(async()=>{
    cuentas[i]++;
    await esperar(5);
    return {ocupado:false,espera:30000};
  },5));
  try{
    const inicio=performance.now();
    for(let minuto=1;minuto<=5;minuto++){
      const base=[...cuentas];
      for(const cola of colas)minuto===1?cola.iniciar():cola.despertar();
      await esperar(Math.max(0,inicio+minuto*60000-performance.now()));
      console.log(JSON.stringify({minuto,antes:cuentas[0]-base[0],despues:cuentas[1]-base[1]}));
    }
    for(const cola of colas)assert.equal(cola.errores,0);
  }finally{await Promise.all(colas.map(c=>c.cerrar()));}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.send)await ejecutarWorker();
  else if(process.argv.includes('--supervisor'))await medirSupervisor();
}

export async function sostener({cuentas,origen,database,consultar,local,antes,paralelo,ahora,resumen,WebSocket,abiertos,cargar,pidApi}){
  assert.match(database,/^ahre_test_[a-f0-9]{32}$/);
  const corto=process.argv.includes('--corto'),proxy=process.argv.includes('--proxy');
  const largo=proxy&&process.argv.includes('--largo');
  assert.ok(!largo||!corto);
  const ciclos=largo?80:corto||proxy?1:21;
  const periodo=proxy&&!largo?35000:corto?39000:90000,actividad=corto?5000:20000;
  const interno=origen;
  let nginx,supervisor;
  let avisosSupervisor=0;
  const rutas=new Map();
  const perfil=process.argv.includes('--perfil-gastos')?
    (await import('./expenseProfile.mjs')).medirCliente(ahora,resumen):null;
  const sociales=cuentas.filter(c=>c.sala),mp=cuentas.filter(c=>c.rol==='mp');
  const privados=cuentas.filter(c=>!c.sala&&c.rol!=='mp'&&c.rol!=='gasto');
  const gastos=cuentas.filter(c=>c.rol==='gasto'),clientes=[...sociales,...mp];
  const salas=[...new Set(sociales.map(c=>'sala:'+c.sala))];
  const db=await cargar('mysql2/promise').createConnection({host:'127.0.0.1',port:13307,user:env.DB_USER,password:env.DB_PASSWORD,database});
  let worker,salida,fallo;
  let http=[],latencias=[],recibidos=0,latidos=0;
  let sinEspera=[];
  const hasta=async(condicion,plazo=10000)=>{
    const fin=ahora()+plazo;
    while(!condicion()){
      if(fallo)throw fallo;
      if(ahora()>fin)throw Error('Se agotó la espera. Eventos recibidos '+recibidos);
      await esperar(15);
    }
    if(fallo)throw fallo;
  };
  const esperarHasta=async plazo=>{await esperar(Math.max(0,plazo-ahora()));if(fallo)throw fallo;};
  async function pedir(c,ruta,body){
    const inicio=ahora();
    if(largo)await esperar(90);
    const envio=ahora();
    const muestra=perfil&&body&&ruta==='/sync'?perfil.iniciar(envio):null;
    const r=await fetch(origen+ruta,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(8000),
      headers:{Authorization:'Bearer '+c.token,'Content-Type':'application/json','X-AHRE-Protocolo':'3',
        ...(muestra?{'X-AHRE-Muestra':muestra}:{})},body:JSON.stringify(body)});
    const datos=await r.json();
    if(muestra)perfil.terminar(muestra,ahora()-envio);
    if(largo){
      sinEspera.push(ahora()-envio);
      await esperar(90);
    }
    const ms=ahora()-inicio;
    http.push(ms);
    if(proxy){
      const clave=(body?'POST ':'GET ')+ruta.split('?')[0];
      if(!rutas.has(clave))rutas.set(clave,[]);
      rutas.get(clave).push(ms);
    }
    assert.equal(r.status,200,ruta+' '+r.status+' '+(datos.codigo||''));
    return datos;
  }
  async function conectar(c){
    const {ticket}=await pedir(c,'/social/realtime-ticket',{});
    const ws=new WebSocket(origen.replace(/^http/,'ws')+'/social/ws',['ahre.social.v1','ticket.'+ticket],{handshakeTimeout:8000});
    abiertos.add(ws);
    c.ws=ws;
    c.canal=c.sala?'sala:'+c.sala:'mp:'+c.id;
    c.cursor??=0;
    const canales=new Map([[c.canal,c.cursor]]);
    if(c.sala)canales.set('usuario:'+c.id,0);
    ws.on('error',e=>{fallo=e;});
    ws.on('ping',()=>latidos++);
    ws.on('close',()=>{abiertos.delete(ws);if(c.ws===ws)fallo=Error('Cierre inesperado');});
    ws.on('message',texto=>{
      try{
        const m=JSON.parse(texto.toString());
        if(m.tipo==='conectado'){
          for(const [canal,desde] of canales)ws.send(JSON.stringify({canal,desde}));
        }else if(m.tipo==='recuperar'&&m.hasta===undefined){
          // Un latido puede coincidir con la lectura HTTP de un aviso en curso.
          assert.equal(m.canal,c.canal);
          if(!c.aviso)ws.send(JSON.stringify({canal:c.canal,confirmado:c.cursor}));
        }else if(m.tipo==='recuperar'){
          assert.equal(m.hasta,canales.get(m.canal));
          assert.ok(canales.delete(m.canal));
          ws.send(JSON.stringify({canal:m.canal,confirmado:m.hasta}));
        }else{
          assert.equal(m.canal,c.canal);
          assert.ok(!c.aviso&&m.id>c.cursor);
          if(c.sala){
            assert.equal(m.salaId,c.sala);
            latencias.push(ahora()-m.inicio);
          }else assert.equal(m.trabajoId,c.id);
          c.aviso=m;
          recibidos++;
        }
      }catch(error){fallo=error;}
    });
    await hasta(()=>!canales.size);
  }
  function confirmar(c){
    c.cursor=c.aviso.id;
    c.ws.send(JSON.stringify({canal:c.canal,confirmado:c.cursor}));
    c.aviso=null;
  }
  async function muestra(){
    const mensaje=once(worker,'message',{signal:AbortSignal.timeout(6000)});
    worker.send('medir');
    const api=await consultar('muestra');
    const [w]=await mensaje;
    assert.equal(w.errores,0);
    assert.equal(api.bloqueos,0);
    const [filas]=await db.query("SHOW GLOBAL STATUS WHERE Variable_name IN ('Threads_connected','Threads_running','Innodb_log_waits','Innodb_redo_log_current_lsn','Innodb_redo_log_checkpoint_lsn','Innodb_redo_log_logical_size','Innodb_row_lock_waits')");
    const mysql=Object.fromEntries(filas.map(f=>[f.Variable_name,Number(f.Value)]));
    const [[bloqueos]]=await db.query("SELECT COUNT n FROM information_schema.INNODB_METRICS WHERE NAME='lock_deadlocks' AND STATUS='enabled'");
    mysql.Innodb_deadlocks=Number(bloqueos.n);
    const [[cola]]=await db.query("SELECT SUM(estado='pendiente' OR estado='procesando') pendientes,SUM(estado='completo') completos,SUM(reserva IS NOT NULL) reservas FROM mp_trabajos");
    const [[alertas]]=await db.query("SELECT COUNT(*) n FROM performance_schema.error_log WHERE ERROR_CODE='MY-013865'");
    return {api,w,mysql,cola,alertas:alertas.n};
  }
  try{
    await verificar(db);
    const {cifrar}=cargar('./dist/integrations/domain.js');
    if(proxy){
      const {crearProxies}=await import('./proxyLoad.mjs');
      nginx=await crearProxies(interno,antes);
      origen=nginx.origen;
      for(const [i,c] of mp.entries()){
        const tokens=cifrar(JSON.stringify({access_token:'laboratorio-'+(10+i),vence:Date.now()+10800000}));
        await db.query('UPDATE mp_vinculaciones SET tokens=?,cuenta_id=? WHERE usuario_id=?',[tokens,String(10+i),c.id]);
      }
    }else{
      const tokens=cifrar(JSON.stringify({access_token:'sintetico',vence:Date.now()+7200000}));
      await db.query('UPDATE mp_vinculaciones SET tokens=?',[tokens]);
    }
    const fecha=new Date().toISOString();
    await db.query("UPDATE mp_trabajos SET estado='cancelado',progreso=?",[JSON.stringify({rangos:[{desde:fecha,hasta:fecha}],offset:0,procesados:0})]);
    worker=fork(fileURLToPath(import.meta.url),proxy?['--proxy']:antes?['--antes']:[],{env:{...env,DB_NAME:database,MP_API_URL:new URL(interno).origin,MP_REQUESTS_PER_SECOND:'5',MP_WORKER_CONCURRENCY:'5'}});
    salida=once(worker,'exit');
    const [puerto]=await once(worker,'message',{signal:AbortSignal.timeout(15000)});
    assert.ok(Number.isInteger(puerto));
    const despertar=async()=>{
      const r=await fetch('http://127.0.0.1:'+puerto+'/despertar',{method:'POST',redirect:'error',headers:{'X-AHRE-Internal':env.N8N_INTERNAL_TOKEN},signal:AbortSignal.timeout(3000)});
      await r.text();assert.equal(r.status,202);
    };
    if(proxy){
      console.log(JSON.stringify({procesos:[pidApi,worker.pid,...nginx.pids]}));
      await esperar(1000);
    }
    const apertura=ahora();
    await paralelo(clientes,20,conectar);
    const abrirMs=redondear(ahora()-apertura);
    await esperar(250);
    const base=await muestra(),inicio=ahora();
    if(largo)supervisor=setInterval(()=>{
      despertar().then(()=>avisosSupervisor++,error=>{fallo=error;});
    },60000);
    const version=antes?'antes':'despues';
    console.log(JSON.stringify({version,inicio:new Date().toISOString(),base}));
    const cantidad=largo?25:corto?10:90,porTanda=largo||corto?2:8;
    for(let i=0;i<ciclos;i++){
      const t=inicio+i*periodo;
      await esperarHasta(t);
      const previa=await muestra();
      http=[];latencias=[];recibidos=0;latidos=0;sinEspera=[];
      const elegidos=mp.slice(i*porTanda,(i+1)*porTanda);
      const sinAviso=i===10;
      const pos=(i*20)%sociales.length;
      const rotar=sociales.slice(pos,pos+(corto?5:20));
      for(const c of rotar){c.ws.close();c.ws=null;}
      await hasta(()=>abiertos.size===clientes.length-rotar.length);
      await paralelo(rotar,10,conectar);
      const trabajo=ahora();
      const [altas]=await db.query("UPDATE mp_trabajos SET estado='pendiente',creado=? WHERE id IN (?) AND estado='cancelado'",[Date.now(),elegidos.map(c=>c.id)]);
      assert.equal(altas.affectedRows,porTanda);
      if(!sinAviso)await despertar();
      const terminarMp=(async()=>{
        await hasta(()=>elegidos.every(c=>c.aviso),40000);
        const ms=ahora()-trabajo;
        await paralelo(elegidos,5,async c=>{
          const {consultas}=await pedir(c,'/mercado-pago/consultas');
          assert.equal(consultas[0].id,c.id);
          assert.equal(consultas[0].estado,'completo');
          if(proxy)assert.equal(consultas[0].total,10);
          confirmar(c);
        });
        return ms;
      })();
      terminarMp.catch(error=>{fallo=error;});
      const lote=gastos.slice(i*cantidad,(i+1)*cantidad);
      const oleadas=corto?1:4;
      for(let j=0;j<oleadas;j++){
        await esperarHasta(t+j*actividad/oleadas);
        const lista=salas.filter((_,k)=>k%oleadas===j);
        const miembros=sociales.filter(c=>lista.includes(c.canal));
        const ids=await consultar('eventos',{lista,revision:i+2});
        await hasta(()=>miembros.every(c=>c.aviso));
        await Promise.all([
          paralelo(miembros,12,async c=>{
            assert.equal(c.aviso.id,ids[c.canal]);
            const r=await pedir(c,'/social/eventos?canal='+encodeURIComponent(c.canal)+'&desde='+c.cursor+'&verificar=1');
            assert.equal(r.eventos.length,1);
            assert.equal(r.eventos[0].id,c.aviso.id);
            assert.equal(r.eventos[0].revision,i+2);
            confirmar(c);
          }),
          paralelo(lote.filter((_,k)=>k%oleadas===j),5,async c=>{
            const datos=local(c);
            assert.equal((await pedir(c,'/sync',datos)).revision,1);
            assert.deepEqual(await pedir(c,'/sync?desde=1'),{lotes:[],mas:false});
          }),
          paralelo(Array.from({length:corto?20:100},(_,k)=>privados[((i*oleadas+j)*100+k)%privados.length]),6,async c=>{
            local(c);
            assert.deepEqual(await pedir(c,'/sync?desde=0'),{lotes:[],mas:false});
          })
        ]);
      }
      const msMp=await terminarMp;
      await esperarHasta(t+actividad);
      const activa=await muestra();
      const descanso=ahora();
      await esperarHasta(t+periodo-100);
      const fin=await muestra();
      const {w,api,cola,mysql}=fin;
      assert.equal(Number(cola.completos),(i+1)*porTanda);
      assert.equal(w.paginas,(i+1)*porTanda);
      assert.equal(Number(cola.pendientes)+Number(cola.reservas),0);
      assert.equal(abiertos.size,clientes.length);
      assert.equal(recibidos,sociales.length+porTanda);
      assert.ok(latidos>0);
      if(fallo)throw fallo;
      const fila={version,ciclo:i+1,segundos:redondear((ahora()-inicio)/1000),reposo_s:redondear((ahora()-descanso)/1000),
        ...(largo?{local_p95:resumen(sinEspera).p95,supervisor:avisosSupervisor}:{}),
        sockets:abiertos.size,ping:latidos,http:http.length,p50:resumen(http).p50,p95:resumen(http).p95,p99:resumen(http).p99,
        entregas:recibidos,ws_p95:resumen(latencias).p95,gastos:lote.length,mp:porTanda,sin_aviso:Number(sinAviso),mp_ms:redondear(msMp),
        pendientes:Number(cola.pendientes),reservas:Number(cola.reservas),sql_api:api.sql-previa.api.sql,sql_worker:w.sql-previa.w.sql,
        reposo_api:api.sql-activa.api.sql,revisiones:w.sondeos-activa.w.sondeos,reposo_worker:w.sql-activa.w.sql,
        cpu_api:redondear(api.cpu-previa.api.cpu),cpu_worker:redondear(w.cpu-previa.w.cpu),rss_api:api.rss,rss_worker:w.rss,
        heap_api:api.heap,heap_worker:w.heap,pico_api:Math.max(activa.api.pico,api.pico),pico_worker:Math.max(activa.w.pico,w.pico),
        conexiones_api:api.conexiones,conexiones_worker:w.conexiones,ocupadas:api.ocupadas+w.ocupadas,
        cola_api:Math.max(activa.api.picoCola,api.picoCola),cola_worker:Math.max(activa.w.picoCola,w.picoCola),cola_fin:api.cola+w.cola,
        mysql_conexiones:mysql.Threads_connected,mysql_activas:mysql.Threads_running,redo_mib:mib(mysql.Innodb_redo_log_current_lsn-previa.mysql.Innodb_redo_log_current_lsn),
        redo_pico_mib:mib(Math.max(mysql.Innodb_redo_log_logical_size,activa.mysql.Innodb_redo_log_logical_size)),
        esperas_log:mysql.Innodb_log_waits-previa.mysql.Innodb_log_waits,alertas_redo:fin.alertas-previa.alertas,
        interbloqueos:mysql.Innodb_deadlocks-previa.mysql.Innodb_deadlocks};
      console.log(JSON.stringify(fila));
    }
    clearInterval(supervisor);
    const filas=await consultar('validar');
    const esperados=new Set(gastos.slice(0,cantidad*ciclos).map(c=>c.id));
    for(const m of filas){
      assert.ok(esperados.delete(m.usuario_id)&&m.usuario_id===m.id);
      assert.equal(Number(m.revision),1);
      assert.equal(Number(m.saldo_actual),975);
      assert.equal(Number(m.monto),25);
    }
    assert.equal(esperados.size,0);
    if(perfil)console.log(JSON.stringify(perfil.resumir(await consultar('gastos'))));
    const [[eventos]]=await db.query('SELECT COUNT(*) n FROM eventos_online');
    assert.equal(eventos.n,ciclos*(salas.length+porTanda));
    for(const c of clientes)c.ws=null;
    for(const ws of abiertos)ws.close();
    await hasta(()=>abiertos.size===0);
    if(proxy){
      const [[pagos]]=await db.query('SELECT COUNT(*) n FROM mp_operaciones');
      assert.equal(pagos.n,ciclos*porTanda*10);
      await esperar(250);
      const {host,frente}=nginx.medir();
      const httpTotal=[...rutas.values()].reduce((s,l)=>s+l.length,0);
      for(const r of [host,frente]){
        assert.equal(r.http,httpTotal);
        assert.equal(r.wss,clientes.length+ciclos*(corto?5:20));
      }
      console.log(JSON.stringify({version,abrirMs,avisosSupervisor,pagos:pagos.n,host,frente,rutas:Object.fromEntries([...rutas].map(([k,l])=>[k,resumen(l)]))}));
    }
    const final=await muestra();
    console.log(JSON.stringify({version,fin:new Date().toISOString(),gastos:filas.length,eventos:eventos.n,final}));
  }finally{
    clearInterval(supervisor);
    if(worker?.connected)worker.disconnect();
    await db.end();
    if(nginx)await nginx.cerrar();
    if(salida)assert.equal((await salida)[0],0);
  }
}
