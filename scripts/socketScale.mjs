// Solo para una instancia local desechable y el backend compilado de SERVER-AHRE.
import assert from 'node:assert/strict';
import {fork,execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {randomBytes, randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {createRequire,registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';

const entorno = process.env;
const compartida=process.argv.includes('--red');
const anterior=process.argv.includes('--anterior');
const comparar=process.argv.includes('--comparar');
const capacidad=Number(entorno.AHRE_WS_MAX_CLIENTES??1000);
assert.ok([1000,1500].includes(capacidad));
assert.ok(!anterior || compartida);
assert.equal(entorno.AHRE_MYSQL_TEST,'1');
assert.equal(entorno.DB_HOST,'127.0.0.1');
assert.equal(entorno.DB_PORT,'13307');
assert.notEqual(entorno.NODE_ENV,'production');
const cargar = createRequire(join(entorno.AHRE_SERVER_SOURCE,'backend','package.json'));
const {WebSocket} = cargar('ws');
const ahora = () => performance.timeOrigin + performance.now();
const redondear = n => +n.toFixed(2);
const medir = tiempos => {
  const lista = tiempos.slice().sort((a,b)=>a-b);
  return {n:lista.length,mediana:redondear(lista[Math.ceil(lista.length/2)-1]),
    p95:redondear(lista[Math.ceil(lista.length*.95)-1]),peor:redondear(lista.at(-1))};
};

async function ejecutarServidor(){
  // En este proceso de prueba, alternar con la validación individual que
  // el servidor sigue usando para otros canales. Mismas sesiones y MySQL.
  if(comparar){
    const ruta=pathToFileURL(join(entorno.AHRE_SERVER_SOURCE,'backend/dist/social/eventDispatch.js'));
    const original=readFileSync(ruta,'utf8');
    const source=original.replace('const moviles = canal.startsWith', 'const moviles = !process.env.AHRE_PRUEBA_INDIVIDUAL && canal.startsWith');
    assert.notEqual(source,original);
    registerHooks({load(url,contexto,siguiente){
      return url===ruta.href?{format:'commonjs',shortCircuit:true,source}:siguiente(url,contexto);
    }});
  }
  if(anterior){
    const {default:ts}=await import('typescript');
    const ruta=pathToFileURL(join(entorno.AHRE_SERVER_SOURCE,'backend/dist/social/router.js')).href;
    registerHooks({load(url,contexto,siguiente){
      if(url!==ruta)return siguiente(url,contexto);
      const fuente=execFileSync('git',['-C',entorno.AHRE_SERVER_SOURCE,'show','39c09bc856efc5f5d0d697f57f114ddb7047f71b:backend/src/social/router.ts'],{encoding:'utf8'});
      const {outputText}=ts.transpileModule(fuente,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
      return {format:'commonjs',shortCircuit:true,source:outputText};
    }});
  }
  const mysql = cargar('mysql2/promise');
  const {prepararAplicacion} = cargar('./dist/app.js');
  const {crearServidorSocial} = cargar('./dist/social/realtime.js');
  const {hashToken} = cargar('./dist/deviceAuthorization.js');
  const {transaccion} = cargar('./dist/database.js');
  const {emitir} = cargar('./dist/social/service.js');
  const opciones = {host:'127.0.0.1',port:13307,user:entorno.DB_USER,password:entorno.DB_PASSWORD||''};
  const admin = await mysql.createConnection(opciones);
  const database = 'ahre_test_'+randomUUID().replaceAll('-','');
  let base,servidor,creada=false;
  const salas = [];
  let sql=0;
  try {
    const [[fila]]=await admin.query('SELECT @@datadir AS carpeta');
    assert.ok(entorno.AHRE_TEST_DATADIR && fila.carpeta.replace(/[\\/]+$/,'')===entorno.AHRE_TEST_DATADIR);
    await admin.query('CREATE DATABASE '+database);
    creada=true;
    const {app,db}=await prepararAplicacion({...opciones,database});
    base=db;
    const contar = objeto => {
      const ejecutar=objeto.execute.bind(objeto);
      objeto.execute=(...args)=>{sql++;return ejecutar(...args);};
    };
    contar(db.pool);
    const obtener=db.pool.getConnection.bind(db.pool);
    db.pool.getConnection=async()=>{const c=await obtener(); contar(c);return c;};
    servidor=crearServidorSocial(app,db);
    servidor.listen(0,'127.0.0.1');
    await once(servidor,'listening');
    // Sesiones y tickets sintéticos para medir el transporte sin incluir altas ni login.
    async function preparar(n) {
      const clientes=[];
      const fecha=new Date().toISOString();
      for(let i=0;i<n;i++){
        const id=randomUUID(), dispositivo=randomUUID(), token=randomBytes(32).toString('hex'),tokenHash=hashToken(token);
        const ticket=randomBytes(32).toString('hex');
        if(i%10===0) salas.push({id:randomUUID(),admin:id});
        clientes.push({id,dispositivo,tokenHash,token,ticket,sala:salas.at(-1).id});
      }
      const insertar=(tabla,campos,datos)=>db.pool.query('INSERT INTO '+tabla+' ('+campos+') VALUES ?', [datos]);
      await insertar('usuarios','id,nombre,apellido,correo_electronico,activo,fecha_creacion,fecha_actualizacion',
        clientes.map(c=>[c.id,'Carga','Local',c.id+'@example.test',1,fecha,fecha]));
      await insertar('autorizaciones_dispositivo','usuario_id,dispositivo_id,generacion',clientes.map(c=>[c.id,c.dispositivo,1]));
      await insertar('sesiones','token_hash,usuario_id,vence',clientes.map(c=>[c.tokenHash,c.id,Date.now()+600000]));
      await insertar('sesiones_dispositivo','token_hash,dispositivo_id,generacion',clientes.map(c=>[c.tokenHash,c.dispositivo,1]));
      await insertar('identidades_online','id,cuenta_id',clientes.map(c=>[c.id,c.id]));
      await insertar('salas_online','id,administrador_id,revision,datos,fecha_actualizacion',
        salas.slice(-Math.ceil(n/10)).map(s=>[s.id,s.admin,1,'{}',fecha]));
      await insertar('integrantes_online','id,sala_id,identidad_id,activa',clientes.map(c=>[c.id,c.sala,c.id,1]));
      await insertar('tickets_sociales','hash,actor,vence',clientes.map(c=>[hashToken(c.ticket),
        JSON.stringify({usuarioId:c.id,identidadId:null,movil:true,tokenHash:c.tokenHash}),Date.now()+30000]));
      return clientes.map(({id,sala,ticket,token})=>({id,sala,ticket,token}));
    }
    async function ejecutar({accion,n}){
      if(accion==='preparar') return preparar(n);
      if(accion==='revocar'){
        await db.run('UPDATE integrantes_online SET activa=0 WHERE identidad_id=?',[n[0]]);
        await db.run('UPDATE autorizaciones_dispositivo SET generacion=generacion+1 WHERE usuario_id=?',[n[1]]);
        await db.run('UPDATE sesiones SET vence=0 WHERE usuario_id=?',[n[2]]);
        await db.run('UPDATE usuarios SET activo=0 WHERE id=?',[n[3]]);
        return true;
      }
      if(accion==='emitir'){
        if(comparar)entorno.AHRE_PRUEBA_INDIVIDUAL=n%2?'1':'';
        return Promise.all(salas.map(async sala=>{
          const inicio=ahora();
          const evento=await transaccion(db,c=>emitir(c,'sala:'+sala.id,'prueba',{inicio,etapa:n}));
          return [sala.id,evento.id];
        }));
      }
      assert.equal(accion,'medir');
      const [[fila]]=await admin.query('SELECT COUNT(*) n FROM information_schema.PROCESSLIST WHERE DB=?',[database]);
      const cpu=process.cpuUsage();
      return {sql,ms:ahora(),cpu:(cpu.user+cpu.system)/1000,rss:process.memoryUsage().rss/2**20,mysql:fila.n};
    }
    await new Promise((resolver,rechazar)=>{
      process.once('disconnect',resolver);
      process.on('message',orden=>ejecutar(orden).then(r=>process.send(r)).catch(rechazar));
      process.send(servidor.address().port);
    });
  } finally {
    servidor?.cerrarSocial();
    servidor?.close();
    await base?.close();
    if(creada)await admin.query('DROP DATABASE '+database);
    await admin.end();
  }
}

async function ejecutarClientes(){
  const hijo=fork(new URL(import.meta.url),process.argv.slice(2),{stdio:['ignore','inherit','inherit','ipc']});
  const salida=once(hijo,'exit');
  async function respuesta(){
    const [dato]=await once(hijo,'message',{signal:AbortSignal.timeout(30000)});
    return dato;
  }
  const pedir=(accion,n)=>{const resultado=respuesta();hijo.send({accion,n});return resultado;};
  const clientes=[];
  let errores=0,duplicados=0;
  try{
    const puerto=await respuesta();
    assert.ok(Number.isInteger(puerto));
    const url='http://127.0.0.1:'+puerto+'/api/v1';
    const solicitar=(token,ruta='realtime-ticket')=>fetch(url+'/social/'+ruta,{method:'POST',headers:{Authorization:'Bearer '+token}});
    if(compartida){
      const respuestas={};
      for(const {token} of await pedir('preparar',500)){
        const r=await solicitar(token);
        respuestas[r.status]=(respuestas[r.status]||0)+1;
        const cuerpo=await r.json();
        if(r.ok)assert.ok(cuerpo.ticket);
      }
      console.log(JSON.stringify({anterior,cuentas:500,respuestas}));
      assert.deepEqual(respuestas,anterior?{200:300,429:200}:{200:500});
      return;
    }
    const abrir=ticket=>new WebSocket('ws://127.0.0.1:'+puerto+'/api/v1/social/ws',['ahre.social.v1','ticket.'+ticket],{handshakeTimeout:10000});
    async function conectar({id,sala,ticket}){
      const inicio=ahora(), ws=abrir(ticket);
      const c={ws,sala,recibidos:new Map(),pings:0};
      clientes.push(c);
      ws.on('error',()=>errores++);
      ws.on('ping',()=>c.pings++);
      const canales=new Set(['usuario:'+id,'sala:'+sala]);
      const alta=Promise.withResolvers();
      const limite=setTimeout(()=>alta.reject(new Error('Suscripción incompleta')),15000);
      ws.on('message',texto=>{
        const m=JSON.parse(texto.toString());
        if(m.tipo==='conectado'){
          for(const canal of canales) ws.send(JSON.stringify({canal,desde:0}));
        }else if(m.tipo==='recuperar' && m.hasta!==undefined){
          canales.delete(m.canal);
          if(!canales.size) alta.resolve(ahora()-inicio);
        }else if(m.tipo==='prueba' && m.canal==='sala:'+sala){
          if(c.recibidos.has(m.etapa)) duplicados++;
          c.recibidos.set(m.etapa,{id:m.id,ms:ahora()-m.inicio});
          ws.send(JSON.stringify({canal:m.canal,confirmado:m.id}));
        }else errores++;
      });
      try{return await alta.promise;}finally{clearTimeout(limite);}
    }
    if(process.argv.includes('--permisos')){
      const datos=await pedir('preparar',10);
      await Promise.all(datos.map(conectar));
      const afectados=clientes.slice(1,5);
      const cierres=afectados.map(c=>once(c.ws,'close',{signal:AbortSignal.timeout(10000)}));
      await pedir('revocar',datos.slice(1,5).map(c=>c.id));
      const ids=new Map(await pedir('emitir',10));
      for(const [codigo] of await Promise.all(cierres))assert.equal(codigo,1008);
      const conservados=clientes.filter(c=>!afectados.includes(c));
      const plazo=ahora()+5000;
      while(conservados.some(c=>!c.recibidos.has(10)) && ahora()<plazo)await esperar(5);
      for(const c of conservados)assert.equal(c.recibidos.get(10)?.id,ids.get(c.sala));
      for(const c of afectados)assert.equal(c.recibidos.size,0);
      assert.equal(errores+duplicados,0);
      console.log(JSON.stringify({autorizados:conservados.length,revocados:afectados.length}));
      return;
    }
    if(comparar){
      const datos=await pedir('preparar',1000);
      for(let i=0;i<datos.length;i+=25)await Promise.all(datos.slice(i,i+25).map(conectar));
      const series={individual:[],agrupada:[]};
      for(let ronda=0;ronda<8;ronda++){
        for(const modo of ronda%2?[0,1]:[1,0]){
          const etapa=2*ronda+modo;
          const inicio=await pedir('medir');
          const ids=new Map(await pedir('emitir',etapa));
          const plazo=ahora()+15000;
          while(clientes.some(c=>!c.recibidos.has(etapa)) && ahora()<plazo)await esperar(5);
          const fin=await pedir('medir');
          assert.equal(fin.sql-inicio.sql,modo?2300:400);
          const tiempos=clientes.map(c=>{
            const entrega=c.recibidos.get(etapa);
            assert.equal(entrega.id,ids.get(c.sala));
            return entrega.ms;
          });
          if(ronda)series[modo?'individual':'agrupada'].push(medir(tiempos));
        }
      }
      assert.equal(errores+duplicados,0);
      console.log(JSON.stringify(series));
      return;
    }
    for(const n of capacidad===1500?[100,500,1000,1500]:[100,500,1000]){
      const nuevos=await pedir('preparar',n-clientes.length);
      const tiempos=[];
      const inicio=await pedir('medir');
      for(let i=0;i<nuevos.length;i+=25)
        tiempos.push(...await Promise.all(nuevos.slice(i,i+25).map(conectar)));
      const listos=await pedir('medir');
      for(const c of clientes)c.pings=0;
      await esperar(26000);
      const reposo=await pedir('medir');
      const latidos=clientes.filter(c=>c.pings>0).length;
      const ids=new Map(await pedir('emitir',n));
      const plazo=ahora()+15000;
      while(clientes.some(c=>!c.recibidos.has(n)) && ahora()<plazo) await esperar(5);
      const fin=await pedir('medir');
      const entregas=clientes.filter(c=>c.recibidos.get(n)?.id===ids.get(c.sala)).map(c=>c.recibidos.get(n).ms);
      const abiertos=clientes.filter(c=>c.ws.readyState===WebSocket.OPEN).length;
      console.log(JSON.stringify({n,abiertos,latidos,errores,duplicados,mysql:reposo.mysql,rssMiB:redondear(reposo.rss),
        nuevos:medir(tiempos),sqlAlta:listos.sql-inicio.sql,sqlReposo:reposo.sql-listos.sql,
        cpuReposoMs:redondear(reposo.cpu-listos.cpu),eventos:ids.size,entregas:medir(entregas),
        sqlRafaga:fin.sql-reposo.sql,cpuRafagaMs:redondear(fin.cpu-reposo.cpu)}));
      assert.equal(abiertos,n);assert.equal(latidos,n);assert.equal(entregas.length,n);
      assert.equal(errores+duplicados,0);
    }
    const [extra,otro]=await pedir('preparar',2);
    const intento=abrir(extra.ticket);
    intento.on('error',()=>{});
    const estado=await new Promise((resolver,rechazar)=>{
      intento.once('unexpected-response',(_req,res)=>{res.resume();assert.equal(res.headers['retry-after'],'15');resolver(res.statusCode);});
      intento.once('open',()=>{intento.close();rechazar(new Error('El límite cambió'));});
      intento.once('error',rechazar);
    });
    intento.terminate();
    const lleno=await solicitar(extra.token);
    assert.equal(lleno.status,503);
    assert.equal(lleno.headers.get('Retry-After'),'15');
    assert.equal((await lleno.json()).codigo,'capacidad_websocket');
    console.log(JSON.stringify({cliente:capacidad+1,estado,ticket:lleno.status}));
    assert.equal(estado,503);
    // Se libera una plaza. Dos solicitudes simultáneas no pueden ocuparla a la vez.
    const ultimo=clientes.pop().ws;
    ultimo.close();
    await once(ultimo,'close');
    await esperar(50);
    const concursantes=[extra,otro].map(c=>abrir(c.ticket));
    const codigos=await Promise.all(concursantes.map(ws=>new Promise((resolver,rechazar)=>{
      ws.once('open',()=>resolver(101));
      ws.once('error',rechazar);
      ws.once('unexpected-response',(_req,res)=>{res.resume();resolver(res.statusCode);});
    })));
    for(const ws of concursantes)ws.terminate();
    assert.deepEqual(codigos.sort(),[101,503]);
    console.log(JSON.stringify({plazas:1,codigos}));
    await esperar(100);
    // Ejercicio independiente de la entrega de tickets por HTTP desde una IP.
    const id=randomUUID();
    const registro=await fetch(url+'/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id,dispositivoId:randomUUID(),nombre:'Carga',correo:id+'@example.test',contrasena:randomBytes(18).toString('hex')+'A1!'})});
    assert.ok(registro.ok);
    const {token}=await registro.json();
    const respuestas={};
    for(let i=0;i<301;i++){
      const r=await fetch(url+'/social/realtime-ticket',{method:'POST',headers:{Authorization:'Bearer '+token}});
      respuestas[r.status]=(respuestas[r.status]||0)+1;
      if (r.ok) assert.ok((await r.json()).ticket);
      else {
        await r.text();
        console.log(JSON.stringify({respuestas,reintentoSegundos:r.headers.get('Retry-After')}));
        break;
      }
    }
    assert.deepEqual(respuestas,{200:300,429:1});
    const cuentaDistinta=await solicitar(otro.token);
    assert.equal(cuentaDistinta.status,200);
    assert.ok((await cuentaDistinta.json()).ticket);
    const accion=await solicitar(token,'auth/logout');
    assert.equal(accion.status,204);
    console.log(JSON.stringify({otraCuenta:cuentaDistinta.status,otraAccion:accion.status}));
  } finally {
    for(const c of clientes)c.ws.terminate();
    if(hijo.connected)hijo.disconnect();
    const [codigo]=await salida;
    assert.equal(codigo,0);
  }
}
if(process.send)await ejecutarServidor();
else await ejecutarClientes();
