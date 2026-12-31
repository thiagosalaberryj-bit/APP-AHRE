// Etapa 14.3. Solo loopback y esquemas efímeros. Cada caso usa un worker nuevo.
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {observar} from './sustainedLoad.mjs';

const env=process.env;
assert.equal(env.AHRE_MYSQL_TEST,'1');
assert.notEqual(env.NODE_ENV,'production');
assert.equal(env.DB_HOST,'127.0.0.1');
assert.equal(env.DB_PORT,'13307');
assert.ok(env.AHRE_TEST_DATADIR);
const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
const antes=process.argv.includes('--antes');
const version=antes?'antes':'despues';
const casos=[
  ['corte',200],['corte',10000],['corte',25000],['reposo',31000],
  ['sin_llamada',200],['solapado',200],['sin_emisor',200],['caida',200],
  ['normal',200],['dos_cortes',200],['respuesta_perdida',200]
];

// Permite repetir la referencia con el backend nuevo compilado.
function restaurarAnterior(despacho){
  if(!despacho.publicarActivacionMp)return;
  despacho.publicarActivacionMp=()=>{};
  let pendiente;
  despacho.despertarWorker=()=>{
    if(!pendiente)pendiente=fetch(env.MP_WORKER_URL+'/despertar',{
      method:'POST',headers:{'X-AHRE-Internal':env.N8N_INTERNAL_TOKEN},signal:AbortSignal.timeout(2000)
    }).then(async r=>{await r.body?.cancel();return r.status===202;})
      .catch(()=>false).finally(()=>{pendiente=undefined;});
    return pendiente;
  };
}

async function medir(caso,desfase){
  const opciones={host:env.DB_HOST,port:13307,user:env.DB_USER,password:env.DB_PASSWORD||''};
  const admin=await cargar('mysql2/promise').createConnection(opciones);
  const database='ahre_test_'+randomUUID().replaceAll('-','');
  const original=globalThis.fetch;
  let creada=false,base,api,worker;
  const liberar=Promise.withResolvers(),retenida=Promise.withResolvers();
  try{
    const [[fila]]=await admin.query('SELECT @@datadir AS carpeta');
    assert.equal(fila.carpeta.replace(/[\\/]+$/,''),env.AHRE_TEST_DATADIR);
    await admin.query('CREATE DATABASE '+database);
    creada=true;
    env.DB_NAME=database;
    env.N8N_INTERNAL_TOKEN=randomBytes(32).toString('hex');
    env.MP_TOKEN_ENCRYPTION_KEY=randomBytes(32).toString('hex');
    env.MP_SETTLEMENT_USUARIOS='';
    env.MP_REQUESTS_PER_SECOND='5';
    env.MP_WORKER_CONCURRENCY='5';
    delete env.MP_WORKER_URL;
    const despacho=cargar('./dist/integrations/dispatch.js');
    if(antes)restaurarAnterior(despacho);
    else assert.ok(despacho.publicarActivacionMp,'Compilar primero el servidor de 14.3');
    const cola=cargar('./dist/integrations/queue.js');
    const reservar=cola.reservarTrabajo;
    const reservas=[],canales=new Set(),paginas=new Set();
    let intentos=0,recibidos=0,fin=0,peticiones=0;
    cola.reservarTrabajo=async(...args)=>{
      const resultado=await reservar(...args);
      if(resultado.reserva)reservas.push(performance.now());
      return resultado;
    };
    const {transaccion}=cargar('./dist/database.js');
    const {solicitarConsulta}=cargar('./dist/integrations/mercadoPago.js');
    const {cifrar}=cargar('./dist/integrations/domain.js');
    const {iniciarWorker}=cargar('./dist/integrations/worker.js');
    const {app,db}=await cargar('./dist/app.js').prepararAplicacion({...opciones,database});
    base=db;
    api=app.listen(0,'127.0.0.1');
    await once(api,'listening');
    env.MP_API_URL='http://127.0.0.1:'+api.address().port;
    const fecha=new Date().toISOString();
    const cuentas=[10,11].map(cuenta=>({cuenta,id:randomUUID(),deposito:randomUUID(),trabajo:randomUUID()}));
    for(const c of cuentas){
      await db.run('INSERT INTO usuarios(id,nombre,apellido,correo_electronico,activo,fecha_creacion,fecha_actualizacion) VALUES(?,?,?,?,1,?,?)',
        [c.id,'Prueba','Local',c.id+'@example.test',fecha,fecha]);
      await db.run('INSERT INTO versiones(usuario_id,revision) VALUES(?,0)',[c.id]);
      await db.run("INSERT INTO depositos(id,usuario_id,nombre,tipo,saldo_inicial,saldo_actual,icono,activo,fecha_creacion,fecha_actualizacion) VALUES(?,?,'Caja','efectivo',1000,1000,'cash-outline',1,?,?)",[c.deposito,c.id,fecha,fecha]);
      const tokens=cifrar(JSON.stringify({access_token:'laboratorio-'+c.cuenta,vence:Date.now()+3600000}));
      await db.run("INSERT INTO mp_vinculaciones(usuario_id,deposito_id,cuenta_id,version,activa,tokens,hasta) VALUES(?,?,?,'v1',1,?,?)",[c.id,c.deposito,String(c.cuenta),tokens,fecha]);
    }
    globalThis.fetch=async(url,opciones)=>{
      if(env.MP_WORKER_URL && url===env.MP_WORKER_URL+'/despertar'){
        const n=++intentos;
        if(caso==='caida'||(caso==='corte'&&n===1)||(caso==='dos_cortes'&&n<=2))throw Error('Corte del transporte local');
        const r=await original(url,opciones);
        if(r.status===202)recibidos++;
        if(caso==='solapado'&&n===1){
          retenida.resolve();
          await liberar.promise;
        }
        if(caso==='respuesta_perdida'&&n===1){
          await r.body?.cancel();
          throw Error('Se perdió la respuesta');
        }
        return r;
      }
      if(url===env.MP_API_URL+'/api/v1/internal/integraciones/eventos'){
        const r=await original(url,opciones);
        assert.equal(r.status,202);
        for(const canal of JSON.parse(opciones.body).canales)if(canal!=='mp:')canales.add(canal);
        if(canales.size===2&&!fin)fin=performance.now();
        return r;
      }
      assert.ok(url.startsWith('https://api.mercadopago.com/v1/payments/search?'));
      const cuenta=Number(opciones.headers.Authorization.split('laboratorio-')[1]);
      assert.ok(cuentas.some(c=>c.cuenta===cuenta));
      peticiones++;paginas.add(cuenta);
      await esperar(50);
      const results=Array.from({length:10},(_,i)=>({id:cuenta*100+i,date_created:fecha,date_last_updated:fecha,
        transaction_amount:10,currency_id:'ARS',status:'approved',payer:{id:cuenta},collector_id:9999}));
      return Response.json({paging:{total:10},results});
    };
    worker=await iniciarWorker({host:'127.0.0.1',puerto:0});
    env.MP_WORKER_URL='http://127.0.0.1:'+worker.servidor.address().port;
    const observarCola=observar(worker.base);
    await esperar(150);
    const inicioReposo=observarCola();
    assert.equal(inicioReposo.ocupadas,0);
    let primerAviso;
    if(caso==='solapado'){
      primerAviso=despacho.despertarWorker();
      await retenida.promise;
    }
    await esperar(desfase);
    let inicio=0;
    if(caso!=='reposo'){
      await transaccion(db,async c=>{
        for(const u of cuentas){
          if(caso==='sin_emisor'){
            const progreso=JSON.stringify({rangos:[{desde:fecha,hasta:fecha}],offset:0,procesados:0});
            await c.run("INSERT INTO mp_trabajos(id,usuario_id,version,clase,dia,estado,desde,hasta,inicial,creado,progreso) VALUES(?,?,'v1','manual',?,'pendiente',?,?,0,?,?)",
              [u.trabajo,u.id,fecha.slice(0,10),fecha,fecha,Date.now(),progreso]);
          }else await solicitarConsulta(c,u.id,{idOperacion:u.trabajo,clase:'manual'});
        }
      });
      inicio=performance.now();
      // En 14.2 la ruta HTTP tenía que hacer esta llamada tras el commit.
      if(antes&&caso!=='sin_emisor'&&caso!=='sin_llamada')void despacho.despertarWorker();
      liberar.resolve();
      if(primerAviso)assert.equal(await primerAviso,true);
      while(!fin){
        assert.ok(performance.now()-inicio<36000,'Faltan avisos del worker');
        await esperar(20);
      }
      await esperar(350);
    }
    const muestra=observarCola();
    const n=caso==='reposo'?0:2;
    const trabajos=await db.all('SELECT id,usuario_id,total,estado,reserva FROM mp_trabajos');
    assert.equal(trabajos.length,n);
    for(const t of trabajos){
      assert.ok(cuentas.some(c=>c.trabajo===t.id&&c.id===t.usuario_id&&canales.has('mp:'+c.id)));
      assert.equal(t.estado,'completo');assert.equal(t.reserva,null);assert.equal(t.total,10);
    }
    const pagos=Number((await db.get('SELECT COUNT(*) n FROM mp_operaciones')).n);
    const eventos=Number((await db.get('SELECT COUNT(*) n FROM eventos_online')).n);
    assert.equal(pagos,n*10);assert.equal(eventos,n);
    assert.equal(reservas.length,n);assert.equal(paginas.size,n);assert.equal(peticiones,n);
    assert.equal(worker.procesador.errores+muestra.cola+muestra.ocupadas,0);
    if(!n){assert.equal(intentos,0);assert.equal(muestra.sondeos-inicioReposo.sondeos,1);}
    const ms=t=>n?+(t-inicio).toFixed(2):null;
    return {version,caso,desfase_ms:desfase,inicio_ms:ms(reservas[0]),fin_ms:ms(fin),intentos,recibidos,
      revisiones:muestra.sondeos-inicioReposo.sondeos,sql_worker:muestra.sql-inicioReposo.sql,
      trabajos:trabajos.length,reservas:reservas.length,peticiones,pagos,eventos,duplicados:peticiones-paginas.size,
      pendientes:trabajos.filter(t=>t.estado!=='completo').length,errores:worker.procesador.errores};
  }finally{
    liberar.resolve();
    await worker?.cerrar();
    api?.close();
    await base?.close();
    globalThis.fetch=original;
    if(creada)await admin.query('DROP DATABASE '+database);
    await admin.end();
  }
}

if(process.send){
  const fila=await medir(...casos[Number(process.argv.at(-1))]);
  process.send(fila);
}else{
  for(let i=0;i<casos.length;i+=4){
    await Promise.all(casos.slice(i,i+4).map(async(_,j)=>{
      const hijo=fork(new URL(import.meta.url),[...process.argv.slice(2),String(i+j)]);
      const salida=once(hijo,'exit');
      let fila;
      hijo.once('message',resultado=>{fila=resultado;});
      assert.equal((await salida)[0],0);
      assert.ok(fila);
      console.log(JSON.stringify(fila));
    }));
  }
}
