// node --no-warnings --experimental-vm-modules scripts/storageBaseline.mjs
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { preparar } from '../tests/helpers/localDatabase.ts';
import { interfazDetalleDeposito } from '../tests/helpers/depositDetailInterface.ts';

const cierres = [];
const medidas = {};
let sql = [], revision = 0;
const e = await preparar({after: fn => cierres.push(fn)}, true, {url:'http://example.test/api/v1', registrarSql: q => sql.push(q),
  async fetch(entrada) {
    const url = new URL(entrada), ruta = url.pathname;
    if (ruta.endsWith('/mercado-pago')) return Response.json({revisionMp:revision,vinculacion:{version:'v1'}});
    if (ruta.endsWith('/notificaciones')) return Response.json({avisos:[],siguiente:null});
    if (ruta.endsWith('/notificaciones/preferencias')) return Response.json({});
    assert.ok(ruta.endsWith('/mercado-pago/operaciones'));
    const inicio = Number(url.searchParams.get('desde')) || (url.searchParams.has('cambiosDesde') ? 20000 + 3*(revision-1) : 0);
    const total = 20000 + 3*revision, fin = Math.min(inicio+200,total);
    const operaciones = Array.from({length:fin-inicio},(_,i)=>({id:String(100000+inicio+i),monto:12.3,moneda:'ARS',
      descripcion:'Pago de prueba',fecha:'2026-12-15T12:00:00.000Z',actualizado:'2026-12-15T12:00:00.000Z',
      estado:'approved',tipo:'egreso',categoria:'compras',contraparte:null,registrable:true,version:'v1',decision:'pendiente',
      movimientoId:null,revisionPendiente:false,huella:'a'.repeat(64)}));
    return Response.json({operaciones,retiradas:[],version:'v1',hasta:revision,siguiente:fin<total?String(fin):null});
  }
});
const mediana = lista => Number(lista.sort((a,b)=>a-b)[Math.floor(lista.length/2)].toFixed(2));
async function medir(nombre, accion) {
  const tiempos = [];
  for(let i=0;i<5;i++){
    sql = [];
    const inicio = performance.now();
    await accion();
    tiempos.push(performance.now()-inicio);
  }
  medidas[nombre] = {ms:mediana(tiempos),sql:sql.length,agrupaciones:sql.filter(q=>/GROUP BY (periodo|m.categoria)/.test(q)).length};
}
try {
  await e.prepararDatosPrueba({volumenMovimientos:true});
  const {usuario} = await e.obtenerSesionActual();
  const deposito = e.base.prepare("SELECT id FROM depositos WHERE id LIKE '%:deposito:volumen-v1'").get().id;
  const hoy=new Date(), anio=hoy.getFullYear(), mes=hoy.getMonth();
  const rango = (mes,fin) => ({inicio:new Date(anio,mes,1),fin:new Date(anio,fin,1)});
  const desde=rango(mes,mes+1).inicio.toISOString();
  const filtros={tipo:'ingreso',rangoResumen:rango(mes,mes+1),rangoColumnas:rango(0,12),agrupacionColumnas:'mes',rangoMonto:{depositos:[deposito]}};
  const cargar = e.crearConsultaEstadisticas();
  const referencia = await cargar(filtros);
  assert.equal(referencia.resumen.cantidad,3500);
  await medir('cambiarResumen',async()=>{
    for(let i=0;i<10;i++){
      const datos=await cargar({...filtros,rangoResumen:i%2?filtros.rangoResumen:rango(mes-1,mes)});
      assert.deepEqual(datos.columnas,referencia.columnas);
      if(i%2) assert.deepEqual(datos.resumen,referencia.resumen);
    }
  });
  await medir('cambiarColumnas',async()=>{
    for(let i=0;i<10;i++){
      const datos=await cargar({...filtros,rangoColumnas:i%2?filtros.rangoColumnas:rango(mes,mes+1),agrupacionColumnas:i%2?'mes':'dia'});
      assert.deepEqual(datos.resumen,referencia.resumen);
    }
  });
  await medir('historial',async()=>{
    let cursor=null;
    const ids = new Set();
    for(let i=0;i<140;i++){
      const filas=await e.consultarPaginaMovimientosDeposito(deposito,{desde},cursor);
      assert.equal(filas.length,50);
      for(const fila of filas) ids.add(fila.id);
      cursor=filas.at(-1);
    }
    assert.equal(ids.size,7000);
  });
  const consulta=sql.findLast(q=>/SELECT m\.\*/.test(q));
  medidas.plan=e.base.prepare('EXPLAIN QUERY PLAN '+consulta).all(...Array(consulta.match(/\?/g).length).fill(null)).map(f=>f.detail);
  assert.ok(!medidas.plan.some(p=>p.includes('TEMP B-TREE')));
  assert.equal(medidas.cambiarResumen.agrupaciones,10);
  assert.equal(medidas.cambiarColumnas.agrupaciones,10);
  const detalle=await e.cargarDetalleCategoriaEstadistica({categoria:'sueldo',tipo:'ingreso',anio,mes,rangoMonto:filtros.rangoMonto});
  const movimientos=Array.from({length:5000},(_,i)=>({...detalle.movimientos[0],id:'fila'+i}));
  const vista=interfazDetalleDeposito([],{categoria:{async cargarDetalleCategoriaEstadistica(){return {...detalle,movimientos,resumenMes:{cantidad:5000,total:5000},paginaCompleta:false};}}});
  vista.renderizar();await vista.asentar();
  const tarjetas=()=>vista.nodos().filter(n=>n.type==='MovementCard').length;
  medidas.tarjetas = [tarjetas()];
  assert.equal(tarjetas(),5000);
  const scroll=vista.buscar('ScrollView');
  for(const nodo of vista.nodos().filter(n=>n.props.testID==='historial-virtual')){
    scroll.props.innerViewRef.current = {};
    nodo.props.ref({measureLayout:(_contenido, fn)=>fn(0,0,360,400000)});
    nodo.props.onLayout();
    nodo.props.children.forEach((bloque,i)=>bloque.props.onLayout({nativeEvent:{layout:{y:i*800,height:800}}}));
  }
  for(const y of [0,200000,399400,0]){
    vista.invocar(scroll,'onScroll',{nativeEvent:{contentOffset:{y},layoutMeasurement:{height:600}}});
    medidas.tarjetas.push(tarjetas());
    assert.ok(tarjetas()>0 && tarjetas()<=40);
  }
  vista.desmontar();
  e.base.exec('DELETE FROM sync_outbox');
  await e.guardarSesionRemota(usuario.id,{token:'ab'.repeat(32),vence:Date.now()+3600000,usuario,dispositivoId:await e.obtenerInstalacion(),generacion:1,revision:0},false);
  const sincronizar=()=>e.sincronizarIntegraciones(false,false);
  await sincronizar();
  e.base.exec(`CREATE TEMP TABLE cambios(bytes INTEGER);
    CREATE TEMP TRIGGER insertar AFTER INSERT ON integraciones_locales WHEN NEW.clave='mp:operaciones' OR NEW.clave GLOB 'mp:op:*'
      BEGIN INSERT INTO cambios VALUES(length(CAST(NEW.datos AS BLOB))); END;
    CREATE TEMP TRIGGER actualizar AFTER UPDATE ON integraciones_locales WHEN NEW.clave='mp:operaciones' OR NEW.clave GLOB 'mp:op:*'
      BEGIN INSERT INTO cambios VALUES(length(CAST(NEW.datos AS BLOB))); END;`);
  const bytes=[];
  await medir('tresAltas',async()=>{
    revision++;
    await sincronizar();
    bytes.push(e.base.prepare('SELECT SUM(bytes) AS n FROM cambios').get().n);
    e.base.exec('DELETE FROM cambios');
  });
  medidas.tresAltas.bytes=bytes;
  assert.equal((await e.cargarMercadoPago()).operaciones.length,20015);
  // Comparar la lectura íntegra usando la misma copia en los dos formatos.
  const copia = (await e.cargarMercadoPago()).operaciones;
  const json = JSON.stringify(copia);
  e.base.prepare("INSERT INTO integraciones_locales(usuario_id,clave,datos) VALUES('anterior','mp:operaciones',?)").run(json);
  for(const [nombre,id] of [['lecturaJSON','anterior'],['lecturaPorId',usuario.id]]) {
    await medir(nombre,async()=>{
      const filas=await e.leerDato(id,'mp:operaciones',[]);
      assert.equal(filas.length,copia.length);
    });
    assert.ok(JSON.stringify(await e.leerDato(id,'mp:operaciones',[]))===json);
  }
  e.base.exec('DROP TRIGGER insertar; DROP TRIGGER actualizar;');
  const marca=e.base.prepare("SELECT datos FROM integraciones_locales WHERE usuario_id=? AND clave='mp:operaciones'").get(usuario.id).datos;
  for(const [nombre,dato] of [['resumenAnterior',json],['resumenPorId',marca]]){
    e.base.prepare("UPDATE integraciones_locales SET datos=? WHERE usuario_id=? AND clave='mp:operaciones'").run(dato,usuario.id);
    await medir(nombre,async()=>{
      const resumen=await e.consultarResumenMp();
      assert.equal(resumen.pendientes,20015);
      assert.equal(resumen.obtenidos,20015);
    });
  }
  await medir('reemplazoJSON',()=>e.ejecutarTransaccion(c=>c.runAsync(
    "UPDATE integraciones_locales SET datos=? WHERE usuario_id='anterior' AND clave='mp:operaciones'",[JSON.stringify(copia)])));
  await medir('reemplazoPorId',()=>e.ejecutarTransaccion(c=>e.guardarDato(c,usuario.id,'mp:operaciones',copia)));
  // Dos copias descartables con las mismas columnas indexadas. Medir solo
  // las páginas añadidas por los cuatro índices sobre un mismo conjunto.
  const muestra=e.base.prepare('SELECT id,fecha_hora,deposito_id,categoria,tipo FROM movimientos WHERE deposito_id=? ORDER BY rowid').all(deposito);
  function tamanoIndices(sufijo) {
    const db = new DatabaseSync(':memory:');
    try {
      db.exec('CREATE TABLE movimientos(id TEXT,fecha_hora TEXT,deposito_id TEXT,categoria TEXT,tipo TEXT)');
      const insertar=db.prepare('INSERT INTO movimientos VALUES(?,?,?,?,?)');
      for (const f of muestra) insertar.run(f.id,f.fecha_hora,f.deposito_id,f.categoria,f.tipo);
      const paginas=()=>db.prepare('PRAGMA page_count').get().page_count;
      const inicio=paginas();
      for(const prefijo of ['deposito_id','categoria','tipo','']){
        db.exec('CREATE INDEX idx_'+prefijo+' ON movimientos('+(prefijo ? prefijo+', ' : '')+'fecha_hora DESC'+sufijo+')');
      }
      return (paginas()-inicio)*db.prepare('PRAGMA page_size').get().page_size;
    } finally {db.close();}
  }
  medidas.indices = {filas:muestra.length,antes:tamanoIndices(''),ahora:tamanoIndices(', id DESC')};
  console.log(JSON.stringify(medidas,null,2));
} finally {for(const cerrar of cierres)await cerrar();}
