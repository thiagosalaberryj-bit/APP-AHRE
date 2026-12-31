// 14.5. No combina plataformas ni acepta rondas parciales.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const [carpeta,sistema]=process.argv.slice(2);
assert.ok(['linux','win32'].includes(sistema));
const linux=sistema==='linux';
const sensibilidad=process.argv.includes('--sensibilidad');
assert.ok(!sensibilidad||linux);
function leer(nombre){
  const texto=readFileSync(join(carpeta,nombre+'.jsonl'),'utf8').trim();
  const filas=texto.split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
  assert.ok(filas.every(f=>f.sistema===sistema),nombre+' tiene otra plataforma');
  return filas;
}
const retorno=leer('retorno');
assert.deepEqual(retorno.map(f=>f.fase),['A','directa','B','B_sin_web','frente_repuesto','A_restaurada']);
for(const [i,f] of retorno.entries()){
  assert.equal(f.via_frontend,i===0||i===5?10:0);
  assert.equal(f.web,i===3?502:200);
  assert.ok(f.pongs===10&&f.sesiones===10&&f.gasto_verificado===1);
}
const fases={reposo:0,base250:250,base350:350,descargas350:350,base1000:1000,reconexion1000:1000};
const variantes=['A','B','C2'];
const datos=[];
for(const ronda of [1,2,3]){
  const filas=leer('ronda-'+ronda);
  const esperadas=variantes.flatMap((_,i)=>{
    const v=variantes[(i+ronda-1)%3];
    const lista=Object.keys(fases);
    if(ronda===2)[lista[2],lista[3]]=[lista[3],lista[2]];
    if(linux&&!sensibilidad&&ronda===3&&v==='B')lista.push('resistencia1000');
    return lista.map(fase=>[ronda,v,fase]);
  });
  assert.deepEqual(filas.map(f=>[f.ronda,f.variante,f.escenario]),esperadas);
  for(const f of filas){
    const resistencia=f.escenario==='resistencia1000';
    const carga=f.escenario.startsWith('base')||f.escenario==='descargas350';
    const reconexion=f.escenario==='reconexion1000';
    assert.equal(f.api_separada,1);
    assert.equal(f.cuota_cpu_pct,sensibilidad?200:undefined);
    assert.equal(f.wss,resistencia?1000:fases[f.escenario]);
    assert.equal(f.entradas,!linux&&f.wss===1000?2:1);
    assert.equal(f.nginx,f.entradas*(f.variante==='C2'?1:2));
    assert.equal(f.sync_n,resistencia?180:carga?200:0);
    assert.equal(f.web_n,carga?120:0);
    assert.equal(f.descarga_n,f.escenario==='descargas350'?100:0);
    assert.equal(f.reconexion_n,reconexion?1000:0);
    assert.equal(f.ping_n,resistencia?1180:reconexion?1000:carga?200:0);
    for(const tipo of ['ping','sync','reconexion','descarga','web']){
      if(f[tipo+'_n']){
        const [a,b,c]=[50,95,99].map(n=>f[tipo+'_p'+n]);
        assert.ok([a,b,c].every(Number.isFinite)&&a>=0&&a<=b&&b<=c);
      }
    }
    if(resistencia)assert.ok(f.ms>=1800000);
    if(linux){
      assert.equal(f.workers,f.nginx*4);
      assert.equal(f.fd_max_por_worker.length,f.workers);
      assert.ok(f.fd_max_por_worker.every(n=>Number.isInteger(n)&&n>0&&n<4096));
    }
    datos.push(f);
  }
}
const resumen=[];
for(const escenario of Object.keys(fases)){
  for(const indicador of ['ms','privada_mib','cpu_ms','tcp','sync_p95','ping_p95','web_p95','reconexion_p95']){
    const filas=datos.filter(f=>f.escenario===escenario);
    if(filas.every(f=>f[indicador]===null))continue;
    const fila={sistema,escenario,indicador};
    if(sensibilidad)fila.cuota_cpu_pct=200;
    for(const variante of variantes){
      const valores=filas.filter(f=>f.variante===variante).map(f=>f[indicador]).sort((a,b)=>a-b);
      assert.ok(valores.length===3&&valores.every(Number.isFinite));
      fila[variante]=valores[1];
    }
    resumen.push(fila);
  }
}
function guardar(nombre,filas){
  const campos=Object.keys(filas[0]);
  const lineas=filas.map(f=>campos.map(k=>Array.isArray(f[k])?f[k].join('|'):f[k]).join(','));
  writeFileSync(join(carpeta,nombre+'.csv'),[campos.join(','),...lineas].join('\n')+'\n',{flag:'wx'});
}
guardar('mediciones',datos);
guardar('retorno',retorno);
guardar('medianas',resumen);
console.log(sistema,datos.length,'muestras de carga y',retorno.length,'comprobaciones del retorno');
