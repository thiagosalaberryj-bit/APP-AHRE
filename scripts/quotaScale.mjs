// Requiere el backend compilado y una instancia MySQL aislada.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {join} from 'node:path';
import {once} from 'node:events';

const env=process.env;
assert.equal(env.AHRE_MYSQL_TEST,'1');
assert.equal(env.DB_HOST,'127.0.0.1');
assert.equal(env.DB_PORT,'13307');
assert.notEqual(env.NODE_ENV,'production');
assert.ok(env.AHRE_TEST_DATADIR && global.gc);
const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
const {crearLimiteSocial,confirmarIdentidad}=cargar('./dist/social/requestLimits.js');
const {prepararAplicacion}=cargar('./dist/app.js');
const {hashToken}=cargar('./dist/deviceAuthorization.js');
const mysql=cargar('mysql2/promise');
const antes=process.argv.includes('--antes');

function medirCupos(n){
  const limitar=crearLimiteSocial();
  const res={set(){},once(){}};
  const estados={};
  const token='a'.repeat(64);
  global.gc();
  const inicial=process.memoryUsage().heapUsed;
  const inicio=performance.now();
  let completas=0;
  for(let i=0;i<n;i++){
    const usuarioId=String(i).padStart(36,'0');
    let aceptadas=0;
    for(const ruta of ['/realtime-ticket','/salas/publicar']){
      const req={method:'POST',ip:'127.0.0.1',path:ruta,route:{path:ruta},get:k=>k==='Authorization'?'Bearer '+token:undefined};
      try{
        limitar(req,res,()=>{});
        confirmarIdentidad(req,{usuarioId,movil:true,tokenHash:token});
        aceptadas++;
      }catch(e){
        assert.equal(e.estado,503);
        estados[e.estado]=(estados[e.estado]||0)+1;
      }
    }
    if(aceptadas===2)completas++;
  }
  const ms=performance.now()-inicio;
  global.gc();
  const mib=(process.memoryUsage().heapUsed-inicial)/2**20;
  // Mantener viva la referencia al mapa hasta medir el heap.
  globalThis.ultimoLimite=limitar;
  return {n,completas,estados,ms:+ms.toFixed(2),mib:+mib.toFixed(2)};
}
medirCupos(500);
for(const n of [4000,10000]){
  const serie=Array.from({length:5},()=>{globalThis.ultimoLimite=null;return medirCupos(n);});
  const mediana=k=>serie.map(f=>f[k]).sort((a,b)=>a-b)[2];
  console.log({n,completas:serie[0].completas,estados:serie[0].estados,ms:mediana('ms'),mib:mediana('mib')});
  for(const f of serie)assert.equal(f.completas,antes?Math.min(5000,n):n);
}

const opciones={host:'127.0.0.1',port:13307,user:env.DB_USER,password:env.DB_PASSWORD||''};
const admin=await mysql.createConnection(opciones);
const database='ahre_test_'+randomUUID().replaceAll('-','');
let db,servidor,creada=false;
try{
  const [[fila]]=await admin.query('SELECT @@datadir AS carpeta');
  assert.equal(fila.carpeta.replace(/[\\/]+$/,''),env.AHRE_TEST_DATADIR);
  await admin.query('CREATE DATABASE '+database);
  creada=true;
  const datos=await prepararAplicacion({...opciones,database});
  db=datos.db;
  servidor=datos.app.listen(0,'127.0.0.1');
  await once(servidor,'listening');
  const origen='http://127.0.0.1:'+servidor.address().port;
  const enviar=async(ruta,body={},headers={})=>{
    const r=await fetch(origen+'/api/v1/'+ruta,{method:'POST',redirect:'error',
      headers:{Origin:origen,'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
    return {estado:r.status,cuerpo:await r.json().catch(()=>null)};
  };
  const contrasena=randomBytes(24).toString('hex');
  const sal=randomBytes(16).toString('hex'),hash=scryptSync(contrasena,sal,64).toString('hex');
  const fecha=new Date().toISOString();
  const cuentas=Array.from({length:100},()=>({id:randomUUID(),dispositivoId:randomUUID(),correo:randomUUID()+'@example.test'}));
  // Las credenciales sintéticas se preparan fuera de la ventana de medición.
  for(const c of cuentas){
    await db.run("INSERT INTO usuarios(id,nombre,apellido,correo_electronico,activo,fecha_creacion,fecha_actualizacion) VALUES(?,'Prueba','',?,1,?,?)",[c.id,c.correo,fecha,fecha]);
    await db.run('INSERT INTO accesos VALUES(?,?,?)',[c.id,sal,hash]);
    await db.run('INSERT INTO versiones(usuario_id,revision) VALUES(?,0)',[c.id]);
  }
  const ingresos={};
  let token;
  for(const c of cuentas){
    const r=await enviar('auth/login',{...c,contrasena});
    ingresos[r.estado]=(ingresos[r.estado]||0)+1;
    if(r.estado===200){assert.ok(r.cuerpo.token);token=r.cuerpo.token;}
  }
  console.log({ingresos});
  assert.deepEqual(ingresos,antes?{200:60,429:40}:{200:100});
  const invitado=randomUUID(),cookie=randomBytes(32).toString('hex');
  await db.run('INSERT INTO identidades_online(id) VALUES(?)',[invitado]);
  await db.run('INSERT INTO sesiones_sociales(token_hash,identidad_id,vence) VALUES(?,?,?)',[hashToken(cookie),invitado,Date.now()+60000]);
  const pedir=headers=>enviar('social/realtime-ticket',{},headers);
  for(let i=0;i<300;i++)assert.equal((await pedir()).estado,401);
  const anonimo=await pedir();
  const usuario=await pedir({Authorization:'Bearer '+token});
  const visita=await pedir({Cookie:'ahre_social='+cookie});
  console.log({anonimo:anonimo.estado,usuario:usuario.estado,visita:visita.estado});
  assert.equal(anonimo.estado,429);
  for(const r of [usuario,visita]){
    assert.equal(r.estado,antes?429:200);
    if(!antes)assert.ok(r.cuerpo.ticket);
  }
}finally{
  if(servidor)await new Promise(resolve=>servidor.close(resolve));
  await db?.close();
  if(creada)await admin.query('DROP DATABASE '+database);
  await admin.end();
}
