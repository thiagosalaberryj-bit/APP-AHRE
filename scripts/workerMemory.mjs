// Laboratorio aislado de 14.2. Cada ejecución crea y retira su propia base.
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {createRequire,registerHooks} from 'node:module';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import {observar} from './sustainedLoad.mjs';

const env=process.env;
assert.equal(env.AHRE_MYSQL_TEST,'1');
assert.notEqual(env.NODE_ENV,'production');
assert.equal(env.DB_HOST,'127.0.0.1');
assert.equal(env.DB_PORT,'13307');
assert.ok(env.AHRE_TEST_DATADIR);
const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
const mysql=cargar('mysql2/promise');
const opciones={host:env.DB_HOST,port:13307,user:env.DB_USER,password:env.DB_PASSWORD||''};
const corto=process.argv.includes('--corto');
const natural=process.argv.includes('--natural');
const porLote=20,control=corto?1:10,ciclos=corto?2:60,historial=10000;
const redondear=n=>+n.toFixed(3);
const mib=n=>redondear(n/2**20);
const imprimir=fila=>console.log(JSON.stringify(fila));

async function verificar(db){
  const [[fila]]=await db.query('SELECT @@datadir AS carpeta');
  assert.equal(fila.carpeta.replace(/[\\/]+$/,''),env.AHRE_TEST_DATADIR);
}

// Reconstruir la consulta de 39c09bc solo en el proceso de referencia.
function usarReferencia(){
  const archivo=pathToFileURL(cargar.resolve('./dist/integrations/notifications.js'));
  const codigo=readFileSync(archivo,'utf8');
  const inicio=codigo.indexOf('const totales = await c.get(`SELECT COUNT(*) AS obtenidos,');
  const fin=codigo.indexOf('const id =',inicio);
  assert.ok(inicio>0&&fin>inicio&&codigo.slice(inicio,fin).includes('totales.pendientes'));
  const anterior=[
    "const filas=await c.all(`SELECT o.estado,o.revision_pendiente FROM mp_operaciones o WHERE o.usuario_id=? AND o.version=? AND o.estado<>'descartado' AND ${exports.filtroResultadosMp}`,[usuarioId,version]);",
    "const pendientes=filas.filter(f=>f.estado==='pendiente'||Number(f.revision_pendiente)).length;",
    "const obtenidos=filas.length;"
  ].join('\n');
  const source=codigo.slice(0,inicio)+anterior+codigo.slice(fin);
  registerHooks({load(url,contexto,siguiente){
    return url===archivo.href?{format:'commonjs',source,shortCircuit:true}:siguiente(url,contexto);
  }});
}

async function ejecutarWorker(){
  assert.match(env.DB_NAME,/^ahre_test_[a-f0-9]{32}$/);
  assert.match(env.MP_API_URL,/^http:\/\/127\.0\.0\.1:\d+$/);
  const admin=await mysql.createConnection(opciones);
  try{await verificar(admin);}finally{await admin.end();}
  const original=globalThis.fetch;
  let paginas=0,avisos=0;
  globalThis.fetch=async(url,opciones)=>{
    if(url===env.MP_API_URL+'/api/v1/internal/integraciones/eventos'){
      const r=await original(url,opciones);
      if(r.status===202)avisos+=JSON.parse(opciones.body).canales.filter(c=>c!=='mp:').length;
      return r;
    }
    assert.ok(url.startsWith('https://api.mercadopago.com/v1/payments/search?'));
    const cuenta=Number(opciones.headers.Authorization.split('laboratorio-')[1]);
    assert.ok(Number.isInteger(cuenta)&&cuenta>=10);
    const pagina=++paginas;
    await esperar(50);
    const fecha=new Date().toISOString();
    const results=Array.from({length:10},(_,i)=>({id:10000000+pagina*10+i,date_created:fecha,
      date_last_updated:fecha,transaction_amount:10,currency_id:'ARS',status:'approved',payer:{id:cuenta},collector_id:9999}));
    return Response.json({paging:{total:10},results});
  };
  // Medir la respuesta ya materializada mientras sus filas siguen vivas.
  if(process.argv.includes('--referencia'))usarReferencia();
  const notificaciones=cargar('./dist/integrations/notifications.js');
  const actualizar=notificaciones.actualizarAvisoMp;
  let filas=0,consultas=0,tiempo=0,picoJs=0;
  notificaciones.actualizarAvisoMp=async(c,...args)=>{
    const consulta={...c};
    for(const metodo of ['get','all']){
      consulta[metodo]=async(sql,parametros)=>{
        if(!sql.includes('FROM mp_operaciones o'))return c[metodo](sql,parametros);
        const inicio=performance.now();
        const resultado=await c[metodo](sql,parametros);
        tiempo+=performance.now()-inicio;
        consultas++;
        filas+=metodo==='all'?resultado.length:Number(!!resultado);
        picoJs=Math.max(picoJs,process.memoryUsage().heapUsed);
        return resultado;
      };
    }
    return actualizar(consulta,...args);
  };
  const {iniciarWorker}=cargar('./dist/integrations/worker.js');
  const worker=await iniciarWorker({host:'127.0.0.1',puerto:0});
  const medir=observar(worker.base);
  try{
    process.on('message',async(fase)=>{
      const previa=medir();
      // El control natural solo solicita la recolección final, tras el reposo.
      const recolectar=!natural||fase==='reposo';
      if(recolectar){
        global.gc();
        await esperar(10);
        global.gc();
      }
      const memoria=process.memoryUsage();
      process.send({paginas,avisos,consultas,filas,ms_consulta:redondear(tiempo/Math.max(1,consultas)),
        js_lectura:mib(picoJs),js_antes:previa.heap,js_gc:recolectar?mib(memoria.heapUsed):null,rss:mib(memoria.rss),
        externa:mib(memoria.external),rss_pico:previa.pico,cpu_ms:previa.cpu,ocupadas:previa.ocupadas,
        cola:previa.cola,errores:worker.procesador.errores});
      filas=consultas=tiempo=picoJs=0;
    });
    process.send(worker.servidor.address().port);
    await once(process,'disconnect');
  }finally{await worker.cerrar();}
}

async function ejecutar(){
  const admin=await mysql.createConnection(opciones);
  const database='ahre_test_'+randomUUID().replaceAll('-','');
  let creada=false,base,api,hijo,salida;
  try{
    await verificar(admin);
    await admin.query('CREATE DATABASE '+database);
    creada=true;
    env.MP_TOKEN_ENCRYPTION_KEY=randomBytes(32).toString('hex');
    env.N8N_INTERNAL_TOKEN=randomBytes(32).toString('hex');
    const {cifrar}=cargar('./dist/integrations/domain.js');
    const {prepararAplicacion}=cargar('./dist/app.js');
    const {app,db}=await prepararAplicacion({...opciones,database});
    base=db;
    api=app.listen(0,'127.0.0.1');
    await once(api,'listening');
    const fecha=new Date().toISOString();
    const cuentas=Array.from({length:(control+1)*porLote},(_,i)=>({id:randomUUID(),deposito:randomUUID(),cuenta:10+i}));
    const grandes=cuentas.slice(control*porLote);
    const insertar=(tabla,campos,datos)=>db.pool.query('INSERT INTO '+tabla+' ('+campos+') VALUES ?', [datos]);
    await insertar('usuarios','id,nombre,apellido,correo_electronico,activo,fecha_creacion,fecha_actualizacion',
      cuentas.map(c=>[c.id,'Prueba','Local',c.id+'@example.test',1,fecha,fecha]));
    await insertar('versiones','usuario_id,revision',cuentas.map(c=>[c.id,0]));
    await insertar('depositos','id,usuario_id,nombre,tipo,saldo_inicial,saldo_actual,icono,activo,fecha_creacion,fecha_actualizacion',
      cuentas.map(c=>[c.deposito,c.id,'Caja','efectivo',1000,1000,'cash-outline',1,fecha,fecha]));
    await insertar('mp_vinculaciones','usuario_id,deposito_id,cuenta_id,version,activa,tokens',
      cuentas.map(c=>[c.id,c.deposito,String(c.cuenta),'v1',1,cifrar(JSON.stringify({access_token:'laboratorio-'+c.cuenta,vence:Date.now()+3600000}))]));
    for(const c of grandes){
      for(let inicio=0;inicio<historial;inicio+=1000){
        const registros=Array.from({length:1000},(_,j)=>[c.id,String(c.cuenta),String(inicio+j),'v1',
          '{"tipo":"egreso","registrable":true}','a'.repeat(64),j%2?'registrado':'pendiente']);
        await insertar('mp_operaciones','usuario_id,cuenta_id,pago_id,version,datos,huella,estado',registros);
      }
    }
    hijo=fork(new URL(import.meta.url),process.argv.slice(2),{execArgv:['--expose-gc'],
      env:{...env,DB_NAME:database,MP_API_URL:'http://127.0.0.1:'+api.address().port,MP_REQUESTS_PER_SECOND:'5',MP_WORKER_CONCURRENCY:'5'}});
    salida=once(hijo,'exit');
    const recibir=async()=>(await once(hijo,'message',{signal:AbortSignal.timeout(30000)}))[0];
    const puerto=await recibir();
    assert.ok(Number.isInteger(puerto));
    const inicio=performance.now();
    async function muestra(fase,ciclo,trabajos,ms=0){
      await esperar(200);
      const promesa=recibir();
      hijo.send(fase);
      const fila=await promesa;
      assert.equal(fila.errores+fila.ocupadas+fila.cola,0);
      assert.equal(fila.paginas,trabajos);
      assert.equal(fila.avisos,trabajos);
      assert.equal(fila.consultas,ms?porLote:0);
      const porAviso=fase==='historial'?historial+10*ciclo:10;
      assert.equal(fila.filas,fila.consultas*(process.argv.includes('--referencia')?porAviso:1));
      imprimir({pid:hijo.pid,fase,ciclo,segundos:redondear((performance.now()-inicio)/1000),lote_ms:redondear(ms),...fila});
    }
    await muestra('inicio',0,0);
    const progreso=JSON.stringify({rangos:[{desde:fecha,hasta:fecha}],offset:0,procesados:0});
    for(let i=1;i<=control+ciclos;i++){
      const grande=i>control;
      const lista=grande?grandes:cuentas.slice((i-1)*porLote,i*porLote);
      const trabajos=lista.map(c=>[randomUUID(),c.id,'v1','manual',fecha.slice(0,10),'pendiente',fecha,fecha,0,Date.now(),progreso]);
      await insertar('mp_trabajos','id,usuario_id,version,clase,dia,estado,desde,hasta,inicial,creado,progreso',trabajos);
      const t=performance.now();
      const respuesta=await fetch('http://127.0.0.1:'+puerto+'/despertar',{method:'POST',redirect:'error',
        headers:{'X-AHRE-Internal':env.N8N_INTERNAL_TOKEN},signal:AbortSignal.timeout(3000)});
      await respuesta.text();
      assert.equal(respuesta.status,202);
      while(true){
        const [[fila]]=await db.pool.query("SELECT COUNT(*) n FROM mp_trabajos WHERE id IN (?) AND estado='completo' AND reserva IS NULL AND total=10",[trabajos.map(t=>t[0])]);
        if(fila.n===porLote)break;
        assert.ok(performance.now()-t<20000,'Lote demorado');
        await esperar(50);
      }
      const ms=performance.now()-t;
      const [avisos]=await db.pool.query("SELECT usuario_id,obtenidos,pendientes FROM avisos WHERE tipo='mercado_pago' AND usuario_id IN (?)",[lista.map(c=>c.id)]);
      assert.equal(new Set(avisos.map(a=>a.usuario_id)).size,porLote);
      for(const a of avisos){
        assert.equal(a.obtenidos,grande?historial+10*(i-control):10);
        assert.equal(a.pendientes,grande?historial/2+10*(i-control):10);
      }
      await muestra(grande?'historial':'control',grande?i-control:i,i*porLote,ms);
    }
    const total=(control+ciclos)*porLote;
    await esperar(corto?500:20000);
    await muestra('reposo',0,total);
    const conteo=async tabla=>(await db.get('SELECT COUNT(*) n FROM '+tabla)).n;
    const pagos=await conteo('mp_operaciones'),eventos=await conteo('eventos_online');
    assert.equal(pagos,historial*porLote+total*10);
    assert.equal(eventos,total);
    assert.equal((await db.get("SELECT COUNT(*) n FROM mp_trabajos WHERE estado<>'completo' OR reserva IS NOT NULL")).n,0);
    imprimir({fin:true,total,pagos,eventos});
  }finally{
    if(hijo?.connected)hijo.disconnect();
    const codigo=salida?(await salida)[0]:null;
    api?.close();
    await base?.close();
    if(creada)await admin.query('DROP DATABASE '+database);
    await admin.end();
    if(salida)assert.equal(codigo,0);
  }
}
if(process.send)await ejecutarWorker();
else await ejecutar();
