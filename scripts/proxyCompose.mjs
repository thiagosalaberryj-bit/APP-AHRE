// Verifica el mismo WebSocket a través de la parada del frontend de B.
// Este cliente no recibe credenciales de Docker ni controla el proyecto.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {createInterface} from 'node:readline/promises';
import {abrir,ping} from './proxyMixed.mjs';
import {comprobarWeb} from './proxyContinuity.mjs';

assert.equal(process.platform,'linux');
assert.notEqual(process.getuid(),0);
assert.equal(process.env.AHRE_LAB_AISLADO,'1');
assert.ok(process.env.NODE_EXTRA_CA_CERTS);
const WebSocket=createRequire(join(process.env.AHRE_SERVER_SOURCE,'backend/package.json'))('ws');
const web='https://127.0.0.1:18443',api=web+'/api/v1';
const opciones=()=>({redirect:'error',signal:AbortSignal.timeout(12000)});
const bytes=await comprobarWeb(web);
const id=randomUUID(),dispositivoId=randomUUID();
const alta=await fetch(api+'/auth/register',{...opciones(),method:'POST',
  headers:{'Content-Type':'application/json','X-AHRE-Protocolo':'3'},
  body:JSON.stringify({id,nombre:'Prueba',correo:id+'@example.test',dispositivoId,contrasena:randomUUID()+'Aa1!'})});
assert.equal(alta.status,200);
const {token}=await alta.json();
assert.ok(token);
const sockets=[];
const consola=createInterface({input:process.stdin,output:process.stderr});
async function observar(fase,esperado){
  const portada=await fetch(web,opciones());
  await portada.arrayBuffer();
  assert.equal(portada.status,esperado);
  const sesion=await fetch(api+'/auth/status',{...opciones(),headers:{Authorization:'Bearer '+token}});
  assert.equal(sesion.status,200);
  assert.equal((await sesion.json()).dispositivoId,dispositivoId);
  await ping(sockets[0]);
  console.log(JSON.stringify({fase,web:portada.status,sesion:sesion.status,pong:1,bytes_apk_verificados:bytes}));
}
try{
  await abrir(WebSocket,api,{id,token},sockets);
  await observar('inicio',200);
  await consola.question('Detené solo el frontend del laboratorio y pulsá Intro.\n',{signal:AbortSignal.timeout(120000)});
  await observar('sin_frontend',502);
  await consola.question('Iniciá ese frontend y pulsá Intro cuando responda.\n',{signal:AbortSignal.timeout(120000)});
  await observar('restaurado',200);
}finally{
  consola.close();
  for(const socket of sockets)socket.terminate();
}
