// Instrumentación del cliente y la API del laboratorio. Solo se publican
// tiempos y cantidades agregados, sin datos de cuentas ni credenciales.
import assert from 'node:assert/strict';
import {AsyncLocalStorage} from 'node:async_hooks';
import {channel} from 'node:diagnostics_channel';

export function medirCliente(ahora,resumen){
  const peticiones=new Map();
  const canal=channel('undici:client:sendHeaders');
  function alEnviar({headers}){
    const id=/\r\nx-ahre-muestra: (\d+)\r\n/i.exec(headers)?.[1];
    if(id)peticiones.get(id).envio=ahora();
  }
  canal.subscribe(alEnviar);
  return {
    iniciar(inicio){
      const id=String(peticiones.size+1);
      peticiones.set(id,{inicio});
      return id;
    },
    terminar(id,ms){peticiones.get(id).total=ms;},
    resumir(gastos){
      canal.unsubscribe(alEnviar);
      assert.equal(gastos.length,peticiones.size);
      const filas=gastos.map(({id,llegada,api,...datos})=>{
        const {inicio,envio,total}=peticiones.get(id);
        assert.ok(envio>=inicio&&total>0&&datos.lecturasEstado>0&&datos.commit>0);
        return {total,previo:envio-inicio,ida:llegada-envio,api,vuelta:inicio+total-llegada-api,...datos};
      });
      const lentas=[...filas].sort((a,b)=>b.total-a.total).slice(0,Math.ceil(filas.length*.05));
      const medir=lista=>Object.fromEntries(Object.keys(filas[0]).map(k=>[k,resumen(lista.map(g=>g[k]))]));
      return {perfilGastos:medir(filas),masLentas:medir(lentas)};
    }
  };
}

export function medirGastos(api,pool,cargar,ahora){
  const actividad=new AsyncLocalStorage();
  const gastos=[];
  const emitir=api.emit;
  api.emit=function(tipo,...args){
    if(tipo!=='request'||args[0].method!=='POST'||args[0].url!=='/api/v1/sync'){
      return emitir.call(this,tipo,...args);
    }
    const fila={id:args[0].headers['x-ahre-muestra'],llegada:ahora(),api:0,pool:0,estado:0,commit:0,sql:0,consultas:0,lecturasEstado:0};
    args[1].once('finish',()=>{
      assert.equal(args[1].statusCode,200);
      fila.api=ahora()-fila.llegada;
      gastos.push(fila);
    });
    return actividad.run(fila,()=>emitir.call(this,tipo,...args));
  };

  function medir(objeto,metodo,campo){
    const original=objeto[metodo];
    objeto[metodo]=async function(...args){
      const fila=actividad.getStore();
      if(!fila)return original.apply(this,args);
      const inicio=performance.now();
      try{return await original.apply(this,args);}
      finally{
        fila[campo]+=performance.now()-inicio;
        if(campo==='sql')fila.consultas++;
      }
    };
  }
  const estado=cargar('./dist/syncState.js');
  const cargarEstado=estado.cargarEstado;
  estado.cargarEstado=async function(...args){
    const fila=actividad.getStore();
    if(!fila)return cargarEstado(...args);
    const antes=fila.consultas;
    const resultado=await cargarEstado(...args);
    fila.lecturasEstado+=fila.consultas-antes;
    return resultado;
  };
  medir(estado,'cargarEstado','estado');
  medir(pool,'execute','sql');
  medir(pool,'getConnection','pool');
  const obtener=pool.getConnection.bind(pool);
  const marcadas=new WeakSet();
  pool.getConnection=async()=>{
    const conexion=await obtener();
    if(!marcadas.has(conexion)){
      marcadas.add(conexion);
      medir(conexion,'execute','sql');
      medir(conexion,'commit','commit');
    }
    return conexion;
  };
  return gastos;
}
