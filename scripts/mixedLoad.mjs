// node --no-warnings --experimental-vm-modules scripts/mixedLoad.mjs pico [--antes]
// Entorno desechable de pruebas exclusivamente. Sin servicios externos.
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {createRequire,registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {preparar} from '../tests/helpers/localDatabase.ts';

const env=process.env,modo=process.argv[2],antes=process.argv.includes('--antes');
const reconexion=modo==='reconexion';
const sostenida=modo==='sostenida';
assert.ok(['dia','pico','corto','reconexion','sostenida'].includes(modo));
assert.equal(env.AHRE_MYSQL_TEST,'1');
assert.equal(env.DB_HOST,'127.0.0.1');
assert.equal(env.DB_PORT,'13307');
assert.ok(env.AHRE_TEST_DATADIR);
assert.notEqual(env.NODE_ENV,'production');
const capacidad=Number(env.AHRE_WS_MAX_CLIENTES??1000);
assert.ok([1000,1500].includes(capacidad));
const cargar=createRequire(join(env.AHRE_SERVER_SOURCE,'backend/package.json'));
const {WebSocket}=cargar('ws');
const ahora=()=>performance.timeOrigin+performance.now();
const valor=n=>+n.toFixed(2);
const fecha='2026-12-21T15:00:00.000Z';
const grupos=modo==='corto'||((reconexion||sostenida)&&process.argv.includes('--corto'))?1:20;
if(reconexion||sostenida)assert.ok(capacidad>=grupos*60,'Para el ensayo completo usá AHRE_WS_MAX_CLIENTES=1500 solo en el laboratorio');
if(sostenida&&!process.send){
  env.N8N_INTERNAL_TOKEN=randomBytes(32).toString('hex');
  env.MP_TOKEN_ENCRYPTION_KEY=randomBytes(32).toString('hex');
}
const roles=['panel','estadisticas','gasto','deposito','agenda','social','mp'];
function rol(i){
  const pos=i%500;
  return roles[pos<150?0:pos<250?1:pos<350?2:pos<400?3:pos<440?4:pos<490?5:6];
}
function resumen(muestras){
  if(!muestras.length)return {n:0};
  const s=[...muestras].sort((a,b)=>a-b);
  const p=q=>valor(s[Math.ceil(s.length*q)-1]);
  return {n:s.length,p50:p(.50),p95:p(.95),p99:p(.99),max:p(1)};
}
async function paralelo(lista,limite,operacion){
  let siguiente=0;
  await Promise.all(Array.from({length:Math.min(lista.length,limite)},async()=>{
    while(siguiente<lista.length)await operacion(lista[siguiente++]);
  }));
}

async function servidor(){
  if(sostenida&&process.argv.includes('--referencia-gastos')){
    // Reconstruir en memoria la lectura de 13.7, sin cambiar Nginx.
    const archivo=pathToFileURL(cargar.resolve('./dist/syncState.js'));
    const actual=readFileSync(archivo,'utf8');
    const source=actual.replace('importacion ? requeridas : await filtrarVacias(db, usuarioId, requeridas, lote);','requeridas;');
    assert.notEqual(source,actual);
    registerHooks({load(url,contexto,siguiente){
      return url===archivo.href?{format:'commonjs',source,shortCircuit:true}:siguiente(url,contexto);
    }});
  }
  if(antes&&reconexion){
    // Reponer únicamente el barrido de tickets anterior en el proceso aislado.
    const archivo=pathToFileURL(join(env.AHRE_SERVER_SOURCE,'backend/dist/social/router.js'));
    const actual=readFileSync(archivo,'utf8');
    const anterior="await base.run('DELETE FROM tickets_sociales WHERE vence<?', [Date.now()]);";
    const source=actual.replace('await limpiarTickets();',anterior);
    assert.ok(source.includes(anterior));
    registerHooks({load(url,contexto,siguiente){
      return url===archivo.href?{format:'commonjs',source,shortCircuit:true}:siguiente(url,contexto);
    }});
  }
  if(antes&&!reconexion&&!sostenida){
    // Restaurar en memoria exclusivamente la lectura con bloqueo de la etapa 13.3.
    const archivo=pathToFileURL(join(env.AHRE_SERVER_SOURCE,'backend/dist/database.js'));
    const actual=readFileSync(archivo,'utf8');
    const inicio=actual.indexOf('const posibleAlta =');
    const fin=actual.indexOf('exigir(!previo',inicio);
    assert.ok(inicio>0 && fin>inicio && actual.slice(inicio,fin).includes('sqlDueno'));
    const source=actual.slice(0,inicio)+"const previo = await db.get(sqlDueno + ' FOR UPDATE', [datos.id]);\n"+actual.slice(fin);
    registerHooks({load(url,contexto,siguiente){
      return url===archivo.href?{format:'commonjs',source,shortCircuit:true}:siguiente(url,contexto);
    }});
  }
  const mysql=cargar('mysql2/promise');
  const {prepararAplicacion}=cargar('./dist/app.js');
  const {crearServidorSocial}=cargar('./dist/social/realtime.js');
  const {hashToken}=cargar('./dist/deviceAuthorization.js');
  const {transaccion}=cargar('./dist/database.js');
  const {guardarEvento}=cargar('./dist/social/events.js');
  const opciones={host:'127.0.0.1',port:13307,user:env.DB_USER,password:env.DB_PASSWORD||''};
  const admin=await mysql.createConnection(opciones);
  const database='ahre_test_'+randomUUID().replaceAll('-','');
  let db,api,creada=false;
  try{
    const [[fila]]=await admin.query('SELECT @@datadir AS carpeta');
    assert.equal(fila.carpeta.replace(/[\\/]+$/,''),env.AHRE_TEST_DATADIR);
    await admin.query('CREATE DATABASE '+database);
    creada=true;
    const datos=await prepararAplicacion({...opciones,database});
    db=datos.db;
    api=crearServidorSocial(datos.app,db);
    api.listen(0,'127.0.0.1');
    await once(api,'listening');
    const cuentas=[];
    const agregar=(tabla,campos,filas)=>db.pool.query('INSERT INTO '+tabla+' ('+campos+') VALUES ?', [filas]);
    for(let g=0;g<grupos;g++){
      const lote=Array.from({length:500},(_,i)=>{
        const id=randomUUID(),token=randomBytes(32).toString('hex');
        return {id,token,rol:rol(i),dispositivo:randomUUID(),deposito:randomUUID(),hash:hashToken(token)};
      });
      const sociales=lote.filter(c=>c.rol==='social'),mp=lote.filter(c=>c.rol==='mp');
      const salas=sociales.filter((_,i)=>i%10===0).map(c=>[randomUUID(),c.id,1,'{}',fecha]);
      sociales.forEach((c,i)=>c.sala=salas[Math.floor(i/10)][0]);
      await agregar('usuarios','id,nombre,apellido,correo_electronico,activo,fecha_creacion,fecha_actualizacion',
        lote.map(c=>[c.id,'Prueba','Local',c.id+'@example.test',1,fecha,fecha]));
      await agregar('versiones','usuario_id,revision',lote.map(c=>[c.id,0]));
      await agregar('autorizaciones_dispositivo','usuario_id,dispositivo_id,generacion',lote.map(c=>[c.id,c.dispositivo,1]));
      const vigencia=sostenida?(process.argv.includes('--largo')?10800000:3600000):900000;
      await agregar('sesiones','token_hash,usuario_id,vence',lote.map(c=>[c.hash,c.id,Date.now()+vigencia]));
      await agregar('sesiones_dispositivo','token_hash,dispositivo_id,generacion',lote.map(c=>[c.hash,c.dispositivo,1]));
      await agregar('depositos','id,usuario_id,nombre,tipo,saldo_inicial,saldo_actual,icono,activo,fecha_creacion,fecha_actualizacion',
        lote.map(c=>[c.deposito,c.id,'Caja','efectivo',1000,1000,'cash-outline',1,fecha,fecha]));
      await agregar('identidades_online','id,cuenta_id',sociales.map(c=>[c.id,c.id]));
      await agregar('salas_online','id,administrador_id,revision,datos,fecha_actualizacion',salas);
      await agregar('integrantes_online','id,sala_id,identidad_id,activa',sociales.map(c=>[c.id,c.sala,c.id,1]));
      await agregar('mp_vinculaciones','usuario_id,deposito_id,cuenta_id,version,activa',mp.map(c=>[c.id,c.deposito,c.id,'v1',1]));
      await agregar('mp_trabajos','id,usuario_id,version,clase,dia,estado,desde,hasta,inicial,creado,progreso',
        mp.map(c=>[c.id,c.id,'v1','manual',fecha.slice(0,10),'procesando',fecha,fecha,0,Date.now(),'{}']));
      cuentas.push(...lote);
    }
    const seguimiento=sostenida?(await import('./sustainedLoad.mjs')).observar(db):null;
    let sql=0,picoRss=0;
    let bloqueos=0,limpiezas=0;
    const instrumentados=new WeakSet();
    function contar(objeto){
      if(instrumentados.has(objeto))return;
      instrumentados.add(objeto);
      const ejecutar=objeto.execute.bind(objeto);
      objeto.execute=async(...args)=>{
        sql++;
        if(reconexion&&args[0].startsWith('DELETE FROM tickets_sociales WHERE vence'))limpiezas++;
        try{return await ejecutar(...args);}
        catch(error){if(error.code==='ER_LOCK_DEADLOCK')bloqueos++;throw error;}
      };
    }
    contar(db.pool);
    const obtener=db.pool.getConnection.bind(db.pool);
    db.pool.getConnection=async()=>{const c=await obtener();contar(c);return c;};
    let gastosMedidos;
    if(sostenida && process.argv.includes('--perfil-gastos')){
      const {medirGastos}=await import('./expenseProfile.mjs');
      gastosMedidos=medirGastos(api,db.pool,cargar,ahora);
    }
    const tomarRss=()=>{picoRss=Math.max(picoRss,process.memoryUsage.rss());};
    const monitor=setInterval(tomarRss,200);monitor.unref();
    const llegadas=[];
    if(reconexion)api.prependListener('request',req=>{
      if(req.url==='/api/v1/social/realtime-ticket')llegadas.push(ahora());
    });
    async function atender({tipo,canales}){
      if(gastosMedidos&&tipo==='gastos')return gastosMedidos;
      if(sostenida&&tipo==='muestra')return {...seguimiento(),bloqueos};
      if(reconexion&&tipo==='tickets')return llegadas.splice(0);
      if(reconexion&&tipo==='cambio'){
        const ids={};
        await paralelo(canales,4,async ({canal,revision})=>{
          const id=canal.split(':')[1],mp=canal.startsWith('mp:');
          ids[canal]=await transaccion(db,async c=>{
            if(mp)await c.run('UPDATE mp_trabajos SET estado=?,total=? WHERE id=?',[revision===4?'completado':'procesando',revision,id]);
            else {
              const sala={id,estado:'abierta',revision,gastos:[],participantes:[],pagos:[],salidas:[]};
              await c.run('UPDATE salas_online SET revision=?,datos=? WHERE id=?',[revision,JSON.stringify(sala),id]);
            }
            const avisos=[];
            for(let n=revision===4?2:revision;n<=revision;n++){
              if(mp&&n!==revision)continue;
              const evento=mp?{tipo:'mercado_pago',trabajoId:id,version:'v1'}:{tipo:'sala_actualizada',salaId:id,revision:n};
              avisos.push(await guardarEvento(c,canal,evento));
            }
            return avisos;
          });
        });
        return ids;
      }
      if(reconexion&&tipo==='revocar'){
        await db.run('UPDATE integrantes_online SET activa=0 WHERE identidad_id=?',[canales]);
        return true;
      }
      if(tipo==='medir'){
        tomarRss();
        const cpu=process.cpuUsage();
        return {sql,bloqueos,limpiezas,cpu:(cpu.user+cpu.system)/1000,rss:valor(picoRss/2**20)};
      }
      if(tipo==='eventos'){
        const ids={};
        const revision=sostenida?canales.revision:2;
        await paralelo(sostenida?canales.lista:canales,4,async canal=>{
          const id=canal.split(':')[1],mp=canal.startsWith('mp:');
          ids[canal]=await transaccion(db,async c=>{
            if(mp)await c.run("UPDATE mp_trabajos SET estado='completado' WHERE id=?",[id]);
            else await c.run('UPDATE salas_online SET revision=? WHERE id=?',[revision,id]);
            const evento=mp?{tipo:'mercado_pago',trabajoId:id,version:'v1'}:{tipo:'sala_actualizada',salaId:id,revision};
            return guardarEvento(c,canal,{...evento,inicio:ahora()});
          });
        });
        return ids;
      }
      assert.equal(tipo,'validar');
      const [movimientos]=await db.pool.query('SELECT v.usuario_id,v.revision,m.id,m.monto,d.saldo_actual FROM movimientos m JOIN depositos d ON d.id=m.deposito_id JOIN versiones v ON v.usuario_id=d.usuario_id');
      return movimientos;
    }
    await new Promise((resolver,rechazar)=>{
      process.once('disconnect',resolver);
      process.on('message',orden=>atender(orden).then(r=>process.send(r)).catch(rechazar));
      process.send({puerto:api.address().port,database:sostenida?database:undefined,cuentas:cuentas.map(({id,token,rol,deposito,sala})=>({id,token,rol,deposito,sala}))});
    });
    clearInterval(monitor);
  }finally{
    api?.cerrarSocial();
    api?.close();
    await db?.close();
    if(creada)await admin.query('DROP DATABASE '+database);
    await admin.end();
  }
}

// Obtener las rutas del servicio real con una cuenta de control. En el
// comparador se puede reponer el GET anterior sin modificar la app instalada.
async function secuencia(cierres){
  let usuario,dispositivoId,revision=0;
  const rutas=[];
  const e=await preparar({after:f=>cierres.push(f)},true,{url:'http://127.0.0.1:4000/api/v1',fetch:async(url,opciones)=>{
    const ruta=new URL(url).pathname.slice(7);
    const datos=opciones?.body?JSON.parse(opciones.body):{};
    if(ruta==='/health')return Response.json({protocolo:3});
    if(ruta==='/auth/register'){
      usuario={id:datos.id,nombre:datos.nombre,correo_electronico:datos.correo,activo:1,fecha_creacion:fecha,fecha_actualizacion:fecha};
      dispositivoId=datos.dispositivoId;
    }
    if(ruta==='/auth/register'||ruta==='/auth/login'){
      if(!usuario)return Response.json({},{status:401});
      return Response.json({token:'a'.repeat(64),vence:Date.now()+86400000,usuario,dispositivoId,generacion:1,revision});
    }
    rutas.push((opciones?.method||'GET')+' '+ruta);
    if(ruta==='/sync'&&opciones.method==='POST')return Response.json({revision:++revision});
    return Response.json({lotes:[],mas:false});
  }});
  const datos={nombre:'Control',correo:'control@example.test',contrasena:'ClavePrueba123!'};
  const cuenta=await e.registrarUsuario({...datos,confirmacion:datos.contrasena});
  await e.iniciarSesion({...datos,recordar:true});
  const d=await e.depositosRepositorio.crear({usuario_id:cuenta.id,nombre:'Caja',tipo:'efectivo',saldo_inicial:1000,icono:'cash-outline'});
  await e.sincronizarCuenta(cuenta.id);
  async function capturar(){
    rutas.length=0;
    await e.sincronizarCuenta(cuenta.id);
    const patron=rutas.map(r=>r.split('?')[0]);
    if(antes&&patron[0]!=='GET /auth/status')patron.unshift('GET /auth/status');
    return patron;
  }
  const lectura=await capturar();
  await e.movimientosRepositorio.crear({deposito_id:d.id,tipo:'egreso',categoria:'alimentacion',monto:25,descripcion:'Prueba',fecha_hora:fecha});
  const escritura=await capturar();
  const previa=lectura[0]==='GET /auth/status'?['GET /auth/status']:[];
  assert.deepEqual(lectura,[...previa,'GET /sync']);
  assert.deepEqual(escritura,[...previa,'GET /sync','POST /sync','GET /sync']);
  return {lectura,escritura};
}

// Un SQLite en memoria con el esquema de la app. Cada usuario tiene su propio
// depósito. Se reproducen operaciones de datos, sin renderizado de pantallas.
async function locales(cuentas,cierres){
  const e=await preparar({after:f=>cierres.push(f)});
  await e.inicializarBaseDatos();
  const db=e.base;
  assert.equal(db.prepare('PRAGMA database_list').get().file,'');
  const usuario=db.prepare("INSERT INTO usuarios(id,nombre,correo_electronico,fecha_creacion,fecha_actualizacion) VALUES(?,'Local',?,?,?)");
  const deposito=db.prepare("INSERT INTO depositos(id,usuario_id,nombre,tipo,saldo_inicial,saldo_actual,icono,fecha_creacion,fecha_actualizacion) VALUES(?,?,'Caja','efectivo',1000,1000,'cash-outline',?,?)");
  db.exec('BEGIN');
  for(const c of cuentas){
    usuario.run(c.id,c.id+'@example.test',fecha,fecha);
    deposito.run(c.deposito,c.id,fecha,fecha);
  }
  db.exec('COMMIT');
  const consultas={
    panel:db.prepare('SELECT SUM(saldo_actual) FROM depositos WHERE usuario_id=? AND activo=1'),
    estadisticas:db.prepare('SELECT categoria,SUM(monto) FROM movimientos WHERE deposito_id=? GROUP BY categoria'),
    deposito:db.prepare('SELECT * FROM movimientos WHERE deposito_id=? ORDER BY fecha_hora DESC,id DESC LIMIT 50'),
    agenda:db.prepare('SELECT * FROM recurrencias WHERE deposito_id=? AND activa=1')
  };
  const insertar=db.prepare("INSERT INTO movimientos(id,deposito_id,categoria,tipo,monto,descripcion,fecha_hora,fecha_creacion,fecha_actualizacion) VALUES(?,?,'alimentacion','egreso',25,'Prueba',?,?,?)");
  const actualizar=db.prepare('UPDATE depositos SET saldo_actual=saldo_actual-25 WHERE id=?');
  const movimiento=db.prepare('SELECT * FROM movimientos WHERE id=?');
  const saldo=db.prepare('SELECT * FROM depositos WHERE id=?');
  return c=>{
    if(c.rol!=='gasto'){
      consultas[c.rol]?.all(c.rol==='panel'?c.id:c.deposito);
      return;
    }
    db.exec('BEGIN');
    insertar.run(c.id,c.deposito,fecha,fecha,fecha);
    actualizar.run(c.deposito);
    db.exec('COMMIT');
    const guardar=(tabla,datos)=>({tabla,accion:'guardar',datos});
    const d=saldo.get(c.deposito);
    assert.equal(d.saldo_actual,975);
    return {id:randomUUID(),base:0,generacion:1,cambios:[guardar('movimientos',movimiento.get(c.id)),guardar('depositos',d)]};
  };
}

async function clientes(){
  const cierres=[],abiertos=new Set();
  const hijo=fork(new URL(import.meta.url),process.argv.slice(2),{stdio:['ignore','inherit','inherit','ipc']});
  const salida=once(hijo,'exit');
  async function consultar(tipo,canales){
    const r=once(hijo,'message',{signal:AbortSignal.timeout(60000)});
    if(tipo)hijo.send({tipo,canales});
    return (await r)[0];
  }
  try{
    const [{cuentas,puerto,database},patrones]=await Promise.all([consultar(),reconexion||sostenida?null:secuencia(cierres)]);
    assert.equal(cuentas.length,grupos*500);
    assert.ok(Number.isInteger(puerto));
    const local=await locales(cuentas,cierres);
    const origen='http://127.0.0.1:'+puerto+'/api/v1';
    if(sostenida){
      const {sostener}=await import('./sustainedLoad.mjs');
      return await sostener({cuentas,origen,database,consultar,local,antes,paralelo,ahora,resumen,WebSocket,abiertos,cargar,pidApi:hijo.pid});
    }
    if(reconexion){
      const {ensayar}=await import('./reconnectLoad.mjs');
      return await ensayar({cuentas,origen,consultar,local,antes,paralelo,ahora,resumen,WebSocket});
    }
    const http=[],duracionSync=[],entregas=[],altas=[],rutas={},estados={};
    let sqlAlta=0,sqlUso=0,errores=0,duplicados=0,maxAbiertos=0,msUso=0,respaldos=0,reintentos=0;
    const pendientes=[];
    let saturadosEnApertura=0;
    async function pedir(c,ruta,body){
      const inicio=ahora();
      const r=await fetch(origen+ruta,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(6000),
        headers:{Authorization:'Bearer '+c.token,'Content-Type':'application/json','X-AHRE-Protocolo':'3'},body:JSON.stringify(body)});
      const datos=await r.json();
      http.push(ahora()-inicio);
      const clave=(body?'POST ':'GET ')+ruta.split('?')[0];
      rutas[clave]=(rutas[clave]||0)+1;
      estados[r.status]=(estados[r.status]||0)+1;
      if(r.status===503 && datos.codigo==='capacidad_websocket' && capacidad===1000)return null;
      if(r.status===503 && clave==='POST /sync')return null;
      assert.equal(r.status,200,clave+' '+r.status+' '+(datos.error||''));
      return datos;
    }
    async function recuperar(c,canal,evento){
      if(c.rol==='mp'){
        const {consultas}=await pedir(c,'/mercado-pago/consultas');
        assert.equal(consultas[0].id,c.id);
        assert.equal(consultas[0].estado,evento?'completado':'procesando');
      }else{
        const {eventos}=await pedir(c,'/social/eventos?canal='+encodeURIComponent(canal)+'&desde=0&verificar=1');
        assert.equal(eventos.length,evento?1:0);
        if(evento){
          assert.equal(eventos[0].id,evento);
          assert.equal(eventos[0].salaId,c.sala);
        }
      }
    }
    async function conectar(c){
      const inicio=ahora();
      c.canal=c.sala?'sala:'+c.sala:'mp:'+c.id;
      const canales=new Set(c.sala?['usuario:'+c.id,c.canal]:[c.canal]);
      const permiso=await pedir(c,'/social/realtime-ticket',{});
      if(!permiso){
        respaldos++;
      }else{
        const listo=Promise.withResolvers();
        const ws=new WebSocket(origen.replace('http:','ws:')+'/social/ws',['ahre.social.v1','ticket.'+permiso.ticket],{handshakeTimeout:6000});
        c.ws=ws;
        abiertos.add(ws);
        // Un ticket emitido no garantiza una plaza si varias aperturas compiten.
        ws.once('unexpected-response',(_req,r)=>{
          r.resume();
          if(capacidad!==1000||r.statusCode!==503||r.headers['retry-after']!=='15'){
            listo.reject(Error('Respuesta al abrir WS '+r.statusCode));
            return;
          }
          abiertos.delete(ws);
          c.ws=null;
          saturadosEnApertura++;
          respaldos++;
          listo.resolve();
          ws.terminate();
        });
        ws.on('error',e=>{if(c.ws){errores++;listo.reject(e);}});
        ws.on('close',()=>abiertos.delete(ws));
        const pendientes=new Set(canales);
        ws.on('message',texto=>{
          const m=JSON.parse(texto.toString());
          if(m.tipo==='conectado'){
            for(const canal of canales)ws.send(JSON.stringify({canal,desde:0}));
          }else if(m.tipo==='recuperar'){
            if(m.hasta===0)pendientes.delete(m.canal);
            if(!pendientes.size)listo.resolve();
          }else if(m.canal===c.canal && (c.sala?m.salaId===c.sala:m.trabajoId===c.id)){
            if(c.evento){duplicados++;return;}
            c.evento=m.id;
            entregas.push(ahora()-m.inicio);
          }else errores++;
        });
        const plazo=setTimeout(()=>listo.reject(Error('Suscripción pendiente')),8000);
        try{await listo.promise;}finally{clearTimeout(plazo);}
        if(c.ws)altas.push(ahora()-inicio);
      }
      for(const canal of canales)await recuperar(c,canal,0);
    }
    async function sincronizar(c,pendiente){
      const lote=pendiente||local(c),inicio=ahora();
      let revision=0;
      for(const paso of lote?patrones.escritura:patrones.lectura){
        if(paso==='GET /auth/status'){
          assert.equal((await pedir(c,'/auth/status')).revision,0);
        }else if(paso==='POST /sync'){
          const respuesta=await pedir(c,'/sync',lote);
          if(!respuesta){
            assert.ok(!pendiente,'Falló el reintento del lote');
            pendientes.push({c,lote});
            return;
          }
          revision=respuesta.revision;
          assert.equal(revision,1);
        }else{
          const r=await pedir(c,'/sync?desde='+revision);
          assert.deepEqual(r,{lotes:[],mas:false});
        }
      }
      duracionSync.push(ahora()-inicio);
    }
    const base=await consultar('medir'),t0=ahora();
    const tamano=modo==='dia'?500:cuentas.length;
    for(let i=0;i<cuentas.length;i+=tamano){
      const lote=cuentas.slice(i,i+tamano),online=lote.filter(c=>c.rol==='social'||c.rol==='mp');
      const inicio=await consultar('medir');
      await paralelo(online,20,conectar);
      maxAbiertos=Math.max(maxAbiertos,abiertos.size);
      const previo=await consultar('medir');
      sqlAlta+=previo.sql-inicio.sql;
      const marca=ahora();
      // Intercalar los roles para que los gastos coincidan con las lecturas.
      const orden=lote.map((_,i)=>lote[i*137%lote.length]);
      const actividad=paralelo(orden,40,sincronizar);
      async function publicar(){
        const ids=await consultar('eventos',[...new Set(online.map(c=>c.canal))]);
        const limite=ahora()+10000;
        await paralelo(online,12,async c=>{
          const id=ids[c.canal];
          assert.ok(id>0);
          if(c.ws){
            while(!c.evento && ahora()<limite)await esperar(5);
            assert.equal(c.evento,id);
          }
          await recuperar(c,c.canal,id);
          if(c.ws)c.ws.send(JSON.stringify({canal:c.canal,confirmado:id}));
        });
      }
      await Promise.all([actividad,publicar()]);
      // Segunda pasada controlada, sin recrear el movimiento ni el ID de lote.
      for(const p of pendientes.splice(0)){reintentos++;await sincronizar(p.c,p.lote);}
      msUso+=ahora()-marca;
      const fin=await consultar('medir');
      sqlUso+=fin.sql-previo.sql;
      assert.equal(abiertos.size,online.filter(c=>c.ws).length);
      await Promise.all([...abiertos].map(async ws=>{const cerrado=once(ws,'close');ws.close();await cerrado;}));
    }
    const ms=ahora()-t0,fin=await consultar('medir');
    const movimientos=await consultar('validar');
    const esperados=new Set(cuentas.filter(c=>c.rol==='gasto').map(c=>c.id));
    for(const m of movimientos){
      assert.ok(esperados.delete(m.usuario_id));
      assert.equal(m.id,m.usuario_id);
      assert.equal(Number(m.revision),1);
      assert.equal(Number(m.monto),25);
      assert.equal(Number(m.saldo_actual),975);
    }
    assert.equal(esperados.size,0);
    assert.equal(duplicados+errores,0);
    assert.equal(reintentos,fin.bloqueos);
    if(!antes)assert.equal(reintentos,0);
    assert.equal(entregas.length+respaldos,grupos*60);
    assert.equal(respaldos,capacidad===1000&&modo==='pico'?200:0);
    console.log(JSON.stringify({modo,capacidad,patrones,cuentas:cuentas.length,maxAbiertos,respaldos,saturadosEnApertura,duplicados,errores,
      movimientos:movimientos.length,bloqueos:fin.bloqueos,reintentos,rutas,estados,http:resumen(http),sync:resumen(duracionSync),altas:resumen(altas),
      entregas:resumen(entregas),sqlAlta,sqlUso,sql:sqlAlta+sqlUso,ms:valor(ms),msUso:valor(msUso),cpuMs:valor(fin.cpu-base.cpu),rssMiB:fin.rss}));
  }finally{
    for(const ws of abiertos)ws.terminate();
    if(hijo.connected)hijo.disconnect();
    const [codigo]=await salida;
    for(const cerrar of cierres.reverse())await cerrar();
    assert.equal(codigo,0);
  }
}

if(process.send)await servidor();
else await clientes();
