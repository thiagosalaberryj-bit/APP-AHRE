import assert from 'node:assert/strict';
import { preparar } from '../tests/helpers/localDatabase.ts';

// Compara exactamente las mismas escrituras con y sin los tres triggers.
const cierres=[];
try {
  const e=await preparar({after:fn=>cierres.push(fn)});
  const db=e.base;
  assert.equal(db.prepare('PRAGMA database_list').get().file,'');
  await e.prepararDatosPrueba({volumenMovimientos:true});
  const deposito=db.prepare("SELECT id FROM depositos WHERE id LIKE '%:deposito:volumen-v1'").get().id;
  const columnas='deposito_id,categoria,tipo,monto,descripcion,fecha_hora,fecha_creacion,fecha_actualizacion';
  const operaciones=[
    [`INSERT INTO movimientos(id,${columnas})
      SELECT 'extra-'||id,${columnas} FROM movimientos WHERE deposito_id=? AND id NOT LIKE 'extra-%' ORDER BY id LIMIT 1000`,deposito],
    ["UPDATE movimientos SET monto=monto+0.25 WHERE id LIKE 'extra-%'"],
    ["DELETE FROM movimientos WHERE id LIKE 'extra-%'"],
  ];
  const muestras={antes:[],despues:[]};
  async function leerResumen(){
    const detalle=await e.consultarDetalleDeposito(deposito);
    detalle.categoriasMovimientos.sort();
    return detalle;
  }
  const resumen=await leerResumen();
  for(let ronda=0;ronda<8;ronda++){
    for(const modo of ronda%2?['antes','despues']:['despues','antes']){
      db.exec('BEGIN');
      try{
        if(modo==='antes'){
          db.exec('DROP TRIGGER resumen_movimiento_alta; DROP TRIGGER resumen_movimiento_edicion; DROP TRIGGER resumen_movimiento_baja;');
          db.exec('DROP TABLE resumen_categorias_local; DROP TABLE resumen_impactos_local;');
        }
        const tiempos=operaciones.map(([sql,...args])=>{
          const consulta=db.prepare(sql);
          const inicio=performance.now();
          const {changes}=consulta.run(...args);
          const ms=performance.now()-inicio;
          assert.equal(changes,1000);
          return ms;
        });
        if(ronda)muestras[modo].push(tiempos);
        assert.deepEqual(await leerResumen(),resumen);
      }finally{db.exec('ROLLBACK');}
    }
  }
  for(const [modo,filas] of Object.entries(muestras)){
    const [alta,edicion,baja]=operaciones.map((_,i)=>Number(filas.map(f=>f[i]).sort((a,b)=>a-b)[3].toFixed(2)));
    console.log({modo,alta,edicion,baja});
  }
} finally {
  for(const cerrar of cierres.reverse())await cerrar();
}
