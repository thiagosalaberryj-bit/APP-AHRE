// Ensayo con cortes deliberados. Conservamos la API, la base y los puertos.
import assert from 'node:assert/strict';
import {setTimeout as esperar} from 'node:timers/promises';
import {crearProxies} from './proxyLoad.mjs';
import {abrir,depositos,ping,sincronizar,verificar} from './proxyMixed.mjs';

export async function medirRetorno(variante,ronda,origen,clientes,_control,{WebSocket,plazas,db}){
  const proxy=await crearProxies(origen,false,{host:plazas,frente:plazas},variante,true);
  const api=proxy.origen,lab=proxy.laboratorio,sockets=[];
  const salud='/api/v1/health',web=new URL(api).origin;
  async function comprobar(url,estado){
    for(let i=0;i<40;i++){
      try{
        const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(5000)});
        const cuerpo=await res.text();
        assert.equal(res.status,estado);
        if(estado===200&&url.endsWith(salud))assert.equal(JSON.parse(cuerpo).protocolo,3);
        return res.status;
      }catch(e){
        if(i===39||e.name==='AssertionError')throw e;
        await esperar(100);
      }
    }
  }
  async function reiniciar(nombre,version){
    await lab.detener(nombre);
    lab.iniciar(nombre,version);
    if(nombre==='frente')await comprobar(lab.origenFrente+salud,version==='A'?200:404);
    else await comprobar(web+salud,200);
  }
  function desconectar(){
    for(const s of sockets.splice(0))s.terminate();
  }
  async function observar(fase,doble,estadoWeb=200){
    const previas=proxy.rutasFrente().filter(x=>x==='/api/v1/auth/status').length;
    if(!sockets.length)await Promise.all(clientes.map(c=>abrir(WebSocket,api,c,sockets)));
    const sesiones=await Promise.all(clientes.map(async c=>{
      const r=await fetch(api+'/auth/status',{headers:{Authorization:'Bearer '+c.token},
        signal:AbortSignal.timeout(5000),redirect:'error'});
      assert.equal(r.status,200);
      assert.equal((await r.json()).dispositivoId,c.dispositivo);
    }));
    const pongs=await Promise.all(sockets.map(ping));
    const pagina=await comprobar(web+'/',estadoWeb);
    const porFrente=proxy.rutasFrente().filter(x=>x==='/api/v1/auth/status').length-previas;
    assert.equal(porFrente,doble?clientes.length:0);
    await verificar(db,clientes.slice(0,1));
    console.log(JSON.stringify({ronda,sistema:process.platform,fase,sesiones:sesiones.length,
      via_frontend:porFrente,pongs:pongs.length,web:pagina,gasto_verificado:1}));
  }
  try{
    await reiniciar('frente','A');
    await reiniciar('host','A');
    await depositos(db,clientes.slice(0,1));
    await sincronizar(api,clientes[0]);
    await observar('A',true);
    desconectar();
    await reiniciar('host','B');
    await observar('directa',false);
    await reiniciar('frente','B');
    await observar('B',false);
    await lab.detener('frente');
    await observar('B_sin_web',false,502);
    lab.iniciar('frente','A');
    await comprobar(lab.origenFrente+salud,200);
    await observar('frente_repuesto',false);
    desconectar();
    await reiniciar('host','A');
    await observar('A_restaurada',true);
  }finally{desconectar();await proxy.cerrar();}
}
