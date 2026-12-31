// Consolidar los cuatro registros completos de measureWorker.ps1 (etapa 14.2).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const rutas=process.argv.slice(2);
assert.equal(rutas.length,4,'Pasar diagnóstico anterior y actual, luego natural anterior y actual.');
const columnas=['fase','ciclo','segundos','lote_ms','paginas','avisos','consultas','filas','ms_consulta',
  'js_lectura','js_antes','js_gc','rss','externa','rss_pico','cpu_ms','ocupadas','cola','errores','privada'];
const csv=[['serie','version',...columnas].join(',')];
for(const [indice,ruta] of rutas.entries()){
  const natural=indice>=2,anterior=indice%2===0;
  const muestras=readFileSync(ruta,'utf8').trim().split(/\r?\n/).map(linea=>JSON.parse(linea));
  assert.deepEqual(muestras.pop(),{fin:true,total:1400,pagos:214000,eventos:1400},'Cierre incompleto en '+ruta);
  assert.equal(muestras.length,72);
  for(const [i,f] of muestras.entries()){
    const fase=i===0?'inicio':i===71?'reposo':i<=10?'control':'historial';
    const ciclo=fase==='historial'?i-10:fase==='control'?i:0;
    const trabajos=Math.min(i,70)*20;
    const operaciones=fase==='historial'?10000+10*ciclo:10;
    assert.equal(f.fase,fase);
    assert.equal(f.ciclo,ciclo);
    assert.equal(f.paginas,trabajos);
    assert.equal(f.avisos,trabajos);
    assert.equal(f.consultas,ciclo?20:0);
    assert.equal(f.filas,f.consultas*(anterior?operaciones:1));
    assert.equal(f.ocupadas+f.cola+f.errores,0);
    assert.ok(f.rss>0&&f.privada>0&&f.js_antes>0);
    assert.ok(i===0||f.segundos>muestras[i-1].segundos);
    if(natural&&fase!=='reposo')assert.equal(f.js_gc,null);
    else assert.ok(f.js_gc>0);
    const valores=columnas.map(c=>{
      if(c!=='fase'&&!(c==='js_gc'&&f[c]===null))assert.ok(Number.isFinite(f[c]),ruta+' '+c);
      return f[c];
    });
    csv.push([natural?'natural':'diagnostico',anterior?'antes':'despues',...valores].join(','));
  }
}
console.log(csv.join('\n'));
