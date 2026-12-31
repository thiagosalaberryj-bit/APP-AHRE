// Servidor independiente del generador de carga de 14.5. Solo mediante fork.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {join} from 'node:path';

const e=process.env;
assert.ok(process.connected&&e.AHRE_MYSQL_TEST==='1'&&e.NODE_ENV!=='production');
assert.equal(e.DB_HOST,'127.0.0.1');
assert.equal(e.DB_PORT,'13307');
assert.match(e.DB_NAME,/^ahre_test_[a-f0-9]{32}$/);
const cargar=createRequire(join(e.AHRE_SERVER_SOURCE,'backend/package.json'));
const opciones={host:e.DB_HOST,port:13307,user:e.DB_USER,password:e.DB_PASSWORD||'',database:e.DB_NAME};
const conexion=await cargar('mysql2/promise').createConnection(opciones);
try{
  const [[fila]]=await conexion.query('SELECT @@datadir AS carpeta');
  assert.equal(fila.carpeta.replace(/[\\/]+$/,''),e.AHRE_TEST_DATADIR);
}finally{await conexion.end();}
const {app,db}=await cargar('./dist/app.js').prepararAplicacion(opciones);
const servidor=cargar('./dist/social/realtime.js').crearServidorSocial(app,db);
servidor.listen(0,'127.0.0.1');
await once(servidor,'listening');
async function cerrar(){
  servidor.cerrarSocial();
  const fin=once(servidor,'close');
  servidor.close();
  await fin;
  await db.close();
}
if(process.connected){
  process.once('disconnect',cerrar);
  process.send(servidor.address().port);
}else await cerrar();
