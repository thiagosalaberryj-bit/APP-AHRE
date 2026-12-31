// Se ejecuta desde mixedLoad.mjs reconexion para compartir MySQL, SQLite y la API aislada.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {setTimeout as esperar} from 'node:timers/promises';
import {crearCargadorComponentes} from '../tests/helpers/componentInterface.ts';

function pico(instantes,ms){
  let inicio=0,maximo=0;
  for(let i=0;i<instantes.length;i++){
    while(instantes[i]-instantes[inicio]>=ms)inicio++;
    maximo=Math.max(maximo,i-inicio+1);
  }
  return maximo;
}

export async function ensayar({cuentas,origen,consultar,local,antes,paralelo,ahora,resumen,WebSocket}){
  const red=process.argv.includes('--red');
  const clientes=cuentas.filter(c=>c.sala||c.rol==='mp');
  const gastos=cuentas.filter(c=>c.rol==='gasto').filter((_,i)=>i%10===0);
  const canales=[...new Set(clientes.map(c=>c.canal=c.sala?'sala:'+c.sala:'mp:'+c.id))];
  const cambiar=revision=>consultar('cambio',canales.map(canal=>({canal,revision})));
  const {evaluar}=crearCargadorComponentes(process.cwd(),{'./remote':{}});
  const archivo='src/sync/realtime.ts';
  let fuente=readFileSync(archivo,'utf8');
  if(antes){
    fuente=fuente.replace('demoraSinRespuesta(progresiva);','progresiva;');
    assert.ok(fuente.includes(': progresiva;'));
  }
  const {crearTransporte}=evaluar(fuente,archivo);
  const base=new DatabaseSync(':memory:');
  base.exec('CREATE TABLE aplicados (cuenta TEXT,id INTEGER,revision INTEGER, PRIMARY KEY(cuenta,id))');
  const persistir=base.prepare('INSERT INTO aplicados VALUES(?,?,?)');
  const ultimo=base.prepare('SELECT id,revision FROM aplicados WHERE cuenta=? ORDER BY revision DESC LIMIT 1');
  const tiemposDatos=[],tiemposAck=[],tiemposPrivados=[],latencias=[],estados={},rutas={};
  let inicio=0,fallo,duplicados=0,desconectados=0,pendientes=0,maxPendientes=0;
  const activas=new Set();
  const antesDe=async(condicion,ms)=>{
    const fin=ahora()+ms;
    while(!condicion()){
      if(fallo)throw fallo;
      if(ahora()>fin)throw Error('Tiempo agotado '+JSON.stringify({estados,rutas,datos:tiemposDatos.length,ack:tiemposAck.length,conectados:activas.size}));
      await esperar(10);
    }
    if(fallo)throw fallo;
  };
  async function pedir(c,ruta,body){
    const t=ahora();
    const clave=(body?'POST ':'GET ')+ruta.split('?')[0].replace(/salas\/.+/,'salas/:id');
    if(inicio)rutas[clave]=(rutas[clave]||0)+1;
    if(inicio)maxPendientes=Math.max(maxPendientes,++pendientes);
    try{
      const r=await fetch(origen+ruta,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(6000),
        headers:{Authorization:'Bearer '+c.token,'Content-Type':'application/json','X-AHRE-Protocolo':'3'},body:JSON.stringify(body)});
      const datos=await r.json();
      if(inicio)estados[r.status]=(estados[r.status]||0)+1;
      if(!r.ok){
        const pausa=Number(r.headers.get('Retry-After')||0)*1000;
        throw Object.assign(Error(clave+' '+r.status+' '+datos.error),{estado:r.status,reintentarDesde:Date.now()+pausa});
      }
      return datos;
    }catch(error){
      if(!error.estado && inicio)estados.red=(estados.red||0)+1;
      if(![429,503].includes(error.estado)&&error.name!=='TimeoutError')fallo=error;
      throw error;
    }finally{
      if(inicio){pendientes--;latencias.push(ahora()-t);}
    }
  }
  let fase=1,objetivo;
  async function aplicar(c,aviso){
    try{
      const canal=aviso.canal;
      const datos=ultimo.get(c.id);
      if(canal.startsWith('usuario:')){
        const r=await pedir(c,'/social/eventos?canal='+encodeURIComponent(canal)+'&desde=0&verificar=1');
        assert.equal(r.eventos.length,0);
        return 0;
      }
      let cambios;
      if(c.sala){
        const r=await pedir(c,'/social/eventos?canal='+encodeURIComponent(canal)+'&desde='+(datos?.id||0)+'&verificar=1');
        assert.ok(!r.mas&&!r.reiniciar);
        cambios=r.eventos;
        for(const m of cambios)assert.equal(m.salaId,c.sala);
        if(cambios.length){
          const {sala}=await pedir(c,'/social/salas/'+c.sala);
          assert.equal(sala.id,c.sala);
          assert.equal(sala.revision,cambios.at(-1).revision);
        }
      }else{
        const {consultas}=await pedir(c,'/mercado-pago/consultas');
        assert.equal(consultas[0].id,c.id);
        assert.equal(consultas[0].estado,fase===4?'completado':'procesando');
        assert.equal(consultas[0].total,fase);
        // El respaldo HTTP puede conocer el estado del trabajo antes de
        // obtener la marca del canal. Solo el socket puede aportar ese ID.
        const id=aviso.hasta??aviso.id??null;
        if(datos?.revision===fase && datos.id===null && id!==null){
          base.prepare('UPDATE aplicados SET id=? WHERE cuenta=? AND id IS NULL').run(id,c.id);
        }
        cambios=datos?.revision===fase?[]:[{id,revision:fase}];
      }
      if(cambios.length){
        if(c.sala||cambios[0].id!==null)assert.deepEqual(cambios.map(m=>m.id),objetivo[canal]);
        base.exec('BEGIN');
        try{
          for(const m of cambios)persistir.run(c.id,m.id,m.revision);
          base.exec('COMMIT');
        }catch(error){base.exec('ROLLBACK');duplicados++;throw error;}
        if(fase===4)tiemposDatos.push(ahora()-inicio);
      }
      return ultimo.get(c.id).id??undefined;
    }catch(error){
      if(![429,503].includes(error.estado)&&error.name!=='TimeoutError')fallo=error;
      throw error;
    }
  }

  async function iniciar(c){
    const transporte=crearTransporte(async()=> (await pedir(c,'/social/realtime-ticket',{})).ticket,ticket=>{
      const ws=new WebSocket(origen.replace('http:','ws:')+'/social/ws',['ahre.social.v1','ticket.'+ticket],{handshakeTimeout:8000});
      c.socket=ws;
      activas.add(ws);
      ws.on('close',()=>{activas.delete(ws);desconectados++;});
      const enviar=ws.send.bind(ws);
      ws.send=texto=>{
        const m=JSON.parse(texto);
        if(m.canal===c.canal && m.confirmado===objetivo[c.canal].at(-1) && c.confirmado!==m.confirmado){
          if(ultimo.get(c.id)?.id!==m.confirmado)fallo=Error('Confirmación sin persistencia');
          c.confirmado=m.confirmado;
          if(fase===4)tiemposAck.push(ahora()-inicio);
        }
        enviar(texto);
      };
      return ws;
    });
    c.transporte=transporte;
    transporte.activar(c.id);
    const seguir=canal=>transporte.seguir({usuarioId:c.id,canal,cursor:0,aplicar:aviso=>aplicar(c,aviso)});
    if(c.sala)seguir('usuario:'+c.id);
    seguir(c.canal);
    await antesDe(()=>c.confirmado===objetivo[c.canal][0],25000);
  }
  try{
    objetivo=await cambiar(1);
    await paralelo(clientes,20,iniciar);
    assert.equal(activas.size,clientes.length);
    await consultar('tickets');
    const corte=ahora();
    for(const c of clientes){
      if(red)c.transporte.activar(null);
      else c.socket.terminate();
    }
    await antesDe(()=>!activas.size,3000);
    assert.equal(desconectados,clientes.length);
    fase=4;
    const lotes=gastos.map(c=>({c,lote:local(c)}));
    objetivo=await cambiar(4);
    const previo=await consultar('medir');
    assert.equal(activas.size,0);
    const pausa=ahora()-corte;
    if(!red)assert.ok(pausa<(antes?1000:500),'Los cambios deben confirmarse antes del primer reintento');
    inicio=ahora();
    if(red)for(const c of clientes)c.transporte.activar(c.id,!antes);
    const privados=paralelo(lotes,16,async({c,lote})=>{
      const leer=async revision=>assert.deepEqual(await pedir(c,'/sync?desde='+revision),{lotes:[],mas:false});
      await leer(0);
      assert.equal((await pedir(c,'/sync',lote)).revision,1);
      await leer(1);
      tiemposPrivados.push(ahora()-inicio);
    });
    await Promise.all([privados,antesDe(()=>tiemposAck.length===clientes.length&&pendientes===0,70000)]);
    const fin=await consultar('medir');
    const tickets=await consultar('tickets');
    assert.equal(activas.size,clientes.length);
    assert.equal(tiemposDatos.length,clientes.length);
    const movimientos=await consultar('validar');
    const esperados=new Set(gastos.map(c=>c.id));
    for(const m of movimientos){
      assert.equal(m.id,m.usuario_id);
      assert.ok(esperados.delete(m.id));
      assert.equal(Number(m.revision),1);
      assert.equal(Number(m.monto),25);
      assert.equal(Number(m.saldo_actual),975);
    }
    assert.equal(esperados.size,0);
    const aplicados=base.prepare('SELECT COUNT(*) n FROM aplicados WHERE revision>1').get().n;
    assert.equal(aplicados,clientes.filter(c=>c.sala).length*3+clientes.filter(c=>!c.sala).length);
    assert.equal(duplicados,0);
    for(const c of clientes){
      const fila=ultimo.get(c.id);
      assert.equal(fila.revision,4);
      assert.equal(fila.id,objetivo[c.canal].at(-1));
      assert.equal(fila.id,c.confirmado);
    }
    const resultado={red,antes,clientes:clientes.length,pausaMs:Math.round(pausa),aplicados,duplicados,
      maxPendientes,tickets:tickets.length,pico100:pico(tickets,100),pico1000:pico(tickets,1000),
      rutas,estados,http:resumen(latencias),datos:resumen(tiemposDatos),ack:resumen(tiemposAck),privados:resumen(tiemposPrivados),
      sql:fin.sql-previo.sql,limpiezas:fin.limpiezas-previo.limpiezas,bloqueos:fin.bloqueos-previo.bloqueos,cpuMs:Math.round(fin.cpu-previo.cpu),rssMiB:fin.rss};
    // Comprobar que una revocación durante otro corte impide la recuperación.
    const revocado=clientes.find(c=>c.sala);
    revocado.transporte.activar(null);
    await consultar('revocar',revocado.id);
    const acceso=await fetch(origen+'/social/eventos?canal='+encodeURIComponent(revocado.canal)+'&desde=0&verificar=1',
      {headers:{Authorization:'Bearer '+revocado.token},signal:AbortSignal.timeout(6000),redirect:'error'});
    await acceso.text();
    assert.equal(acceso.status,403);
    console.log(JSON.stringify({...resultado,revocado:acceso.status}));
  }finally{
    for(const c of clientes)c.transporte?.activar(null);
    for(const ws of activas)ws.terminate();
    base.close();
  }
}
