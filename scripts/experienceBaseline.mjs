// node --no-warnings --experimental-vm-modules scripts/experienceBaseline.mjs
import assert from 'node:assert/strict';
import { preparar } from '../tests/helpers/localDatabase.ts';
import { resultadoVisibleMp } from '../src/mercadoPago/types.ts';
import { ordenarMovimientosMp } from '../src/mercadoPago/mercadoPagoPresentation.ts';

const cierres = [];
let sql = [];
const e = await preparar({after: fn => cierres.push(fn)}, true, {url:'', registrarSql: q => sql.push(q)});
const cantidad = 20015;
try {
  await e.prepararDatosPrueba({volumenMovimientos:true});
  const { usuario } = await e.obtenerSesionActual();
  const operaciones = Array.from({length:cantidad}, (_, i) => ({
    id:String(100000+i), monto:12.3, moneda:'ARS', descripcion:'Pago de prueba',
    fecha:'2026-12-15T12:00:00.000Z', actualizado:'2026-12-15T12:00:00.000Z',
    estado:'approved',tipo:'egreso',categoria:'compras',contraparte:null,registrable:true,version:'v1',
    decision:'pendiente', movimientoId:null,revisionPendiente:false,huella:'a'.repeat(64)
  }));
  await e.guardarDatoLocal(usuario.id, 'mp:estado', {...e.ESTADO_MP_INICIAL,vinculacion:{version:'v1',deposito_id:'1'}});
  // Solo se usa SQLite efímero. Repetir la misma escritura aísla el costo del índice.
  assert.equal(e.base.prepare('PRAGMA database_list').get().file,'');
  const indice = e.base.prepare("SELECT sql FROM sqlite_master WHERE name='integraciones_revision_mp'").get().sql;
  e.base.exec('DROP INDEX integraciones_revision_mp');
  const completa = async () => {
    const [datos,borradores] = await Promise.all([e.cargarMercadoPago(),e.cargarBorradoresMp()]);
    return {...datos,borradores};
  };
  for(const [modo,leer] of [['completa',completa],['pantalla',()=>e.cargarVistaMp({pendiente:50,ignorado:50,registrado:50})]]){
    if (modo==='pantalla') e.base.exec(indice);
    const escrituras = [];
    for (let i=0;i<6;i++){
      const inicio = performance.now();
      await e.guardarDatoLocal(usuario.id,'mp:operaciones',operaciones);
      if(i) escrituras.push(performance.now()-inicio);
    }
    console.log(modo,'reemplazo completo (ms)',escrituras.map(t=>+t.toFixed(2)), 'mediana',+escrituras.sort((a,b)=>a-b)[2].toFixed(2));
    const tiempos = [];
    let filas;
    for(let i=0;i<6;i++){
      sql = [];
      const t = performance.now();
      const datos = await leer();
      const visibles = datos.operaciones.filter(resultadoVisibleMp);
      const conteos = datos.conteos ?? {pendiente:0,registrado:0,ignorado:0};
      if (!datos.conteos) for (const op of visibles) conteos[op.revisionPendiente?'pendiente':op.decision]++;
      const pagina = ordenarMovimientosMp(visibles.filter(op=>op.decision==='pendiente'||op.revisionPendiente)).slice(0,50);
      if (i) tiempos.push(performance.now()-t);
      assert.equal(conteos.pendiente,cantidad);
      assert.deepEqual(Array.from(pagina,op=>op.id),operaciones.slice(0,50).map(op=>op.id));
      filas = datos.operaciones.length;
    }
    const consulta = sql.find(q=>q.includes('julianday'));
    if (modo==='pantalla') {
      const plan = e.base.prepare('EXPLAIN QUERY PLAN '+consulta).all(usuario.id,'pendiente',50).map(f=>f.detail);
      console.log(plan);
      assert.match(plan.join(' '),/integraciones_revision_mp/);
      assert.doesNotMatch(plan.join(' '),/TEMP B-TREE/);
      assert.equal(filas,50);
    }
    console.log(modo,{filas,sql:sql.length,ms:tiempos.map(t=>+t.toFixed(2)),mediana:+tiempos.sort((a,b)=>a-b)[2].toFixed(2)});
  }
} finally {
  for(const cerrar of cierres.reverse()) await cerrar();
}
