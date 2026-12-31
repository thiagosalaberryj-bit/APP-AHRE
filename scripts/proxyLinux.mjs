// Linux, sin privilegios. Se toman únicamente los workers de los maestros
// que acaba de iniciar proxyLoad. Una sustitución de worker invalida la ronda.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile,readdir,readlink} from 'node:fs/promises';
import {setTimeout as esperar} from 'node:timers/promises';

const leer=ruta=>readFile(ruta,'utf8');
const redondear=n=>Number(n.toFixed(2));
export function leerProceso(estadisticas,memoria,limites){
  const valores=estadisticas.slice(estadisticas.lastIndexOf(')')+2).split(/\s+/);
  const ticks=Number(valores[11])+Number(valores[12]);
  const kib=Array.from(memoria.matchAll(/^Private_(?:Clean|Dirty):\s+(\d+) kB/gm),m=>Number(m[1]));
  const limite=Number(limites.match(/^Max open files\s+(\d+)/m)?.[1]);
  assert.ok(Number.isFinite(ticks)&&kib.length===2&&limite>=4096,'Revisar /proc y límite de archivos');
  return {ticks,kib:kib[0]+kib[1],limite};
}

export async function trabajadores(maestros){
  const hijos=await Promise.all(maestros.map(async pid=>{
    const lista=(await leer('/proc/'+pid+'/task/'+pid+'/children')).trim().split(/\s+/).map(Number);
    assert.ok(lista.length===4&&lista.every(n=>Number.isInteger(n)&&n>1),'Se requieren cuatro workers por Nginx');
    return lista;
  }));
  return hijos.flat();
}

async function archivos(pid){
  const ruta='/proc/'+pid+'/fd/';
  const lista=await readdir(ruta);
  const sockets=new Set();
  // Lotes acotados para no encolar miles de lecturas simultáneas.
  for(let i=0;i<lista.length;i+=64){
    await Promise.all(lista.slice(i,i+64).map(async nombre=>{
      try{
        const inode=(await readlink(ruta+nombre)).match(/^socket:\[(\d+)\]$/)?.[1];
        if(inode)sockets.add(inode);
      }catch(error){if(error.code!=='ENOENT')throw error;}
    }));
  }
  return {fd:lista.length,sockets};
}

export async function monitorLinux(maestros){
  const frecuencia=Number(execFileSync('getconf',['CLK_TCK'],{encoding:'utf8'}));
  assert.ok(frecuencia>0);
  const pids=await trabajadores(maestros);
  async function muestra(){
    assert.deepEqual(await trabajadores(maestros),pids);
    const lecturas=await Promise.all(pids.map(async pid=>{
      const raiz='/proc/'+pid+'/';
      const datos=await Promise.all(['stat','smaps_rollup','limits'].map(n=>leer(raiz+n)));
      return {...leerProceso(...datos),...await archivos(pid)};
    }));
    const tcp=new Set((await leer('/proc/net/tcp')).trim().split('\n').map(l=>l.trim().split(/\s+/))
      .filter(c=>c[3]==='01').map(c=>c[9]));
    const sumar=f=>lecturas.reduce((n,v)=>n+f(v),0);
    return {cpu:sumar(v=>v.ticks)*1000/frecuencia,mib:redondear(sumar(v=>v.kib)/1024),
      fd:lecturas.map(v=>v.fd),tcp:sumar(v=>Array.from(v.sockets).filter(i=>tcp.has(i)).length)};
  }
  return {muestra,pids,cerrar(){}};
}

export async function margenLinux(){
  const inicio=performance.now();
  const [min,max]=(await leer('/proc/sys/net/ipv4/ip_local_port_range')).trim().split(/\s+/).map(Number);
  assert.ok(max-min>=16000);
  for(;;){
    const filas=(await leer('/proc/net/tcp')).trim().split('\n').slice(1);
    const puertos=new Set(filas.map(l=>parseInt(l.trim().split(/\s+/)[1].split(':')[1],16))
      .filter(p=>p>=min&&p<=max));
    if(puertos.size<=(max-min+1)*0.44)return {puertos_previos:puertos.size,espera_previa_s:redondear((performance.now()-inicio)/1000)};
    assert.ok(performance.now()-inicio<480000,'Sin margen de puertos en el laboratorio');
    await esperar(5000);
  }
}
