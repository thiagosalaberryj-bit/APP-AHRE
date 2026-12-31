// node --no-warnings --experimental-vm-modules scripts/historyScale.mjs
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {preparar} from '../tests/helpers/localDatabase.ts';

const referencia = 'a6a8cd052c59eecd02d1c9561c68c042f42b1e08';
const git = (...args) => execFileSync('git',args,{encoding:'utf8'});
const redondear = ms => +ms.toFixed(2);
const inicio = new Date(2026,11,15,12).getTime();
class Reloj extends Date {
  constructor(...args) {super(...(args.length ? args : [inicio]));}
  static now(){return inicio;}
}

async function medir(version,n) {
  const anterior = version === referencia;
  const actualizada = version === 'actualizada';
  const cambios = anterior || actualizada ? new Set(git('diff','--no-renames','--name-only','-z',referencia,'--','src').split('\0')) : new Set();
  const cierres = [];
  let sql = 0;
  const prueba = {after:f=>cierres.push(f)};
  const opciones = {url:'',reloj:Reloj,registrarSql:()=>sql++};
  let e = await preparar(prueba,true,opciones,async archivo=>{
    const ruta = path.relative(process.cwd(),archivo).split(path.sep).join('/');
    const fuente = cambios.has(ruta) ? git('show',referencia+':'+ruta) : await readFile(archivo,'utf8');
    // Solo cambia el volumen del generador de prueba dentro de la VM.
    return ruta==='src/development/seedMovementVolume.ts'
      ? fuente.replace('CANTIDAD_MOVIMIENTOS = 10000','CANTIDAD_MOVIMIENTOS = '+n).replaceAll('3500',String(n*35/100))
      : fuente;
  });
  try {
    await e.prepararDatosPrueba({volumenMovimientos:true});
    if(actualizada){
      // La misma base en memoria pasa a un segundo entorno con el código nuevo.
      const {base,almacenamiento}=e;
      assert.equal(base.prepare('PRAGMA database_list').get().file,'');
      const estado=()=>base.prepare('SELECT COUNT(*) filas, SUM(monto) suma FROM movimientos').get();
      const antes=estado();
      // La cuenta sintética del generador no recuerda el ingreso entre procesos.
      const {usuario}=await e.obtenerSesionActual();
      e=await preparar(prueba,true,{...opciones,base,almacenamiento});
      await e.inicializarBaseDatos();
      await e.crearSesion(usuario.id,false);
      assert.deepEqual(estado(),antes);
      assert.equal(base.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name LIKE 'resumen_%_local'").get().n,0);
    }
    if(version==='sin-resumen'){
      // Solo en el SQLite en memoria de esta muestra. Activa la lectura
      // completa de compatibilidad sin cambiar la ruta de las páginas.
      assert.equal(e.base.prepare('PRAGMA database_list').get().file,'');
      e.base.exec('DROP TABLE resumen_impactos_local; DROP TABLE resumen_categorias_local;');
    }
    const deposito = e.base.prepare("SELECT id FROM depositos WHERE id LIKE '%:deposito:volumen-v1'").get().id;
    const desde = new Date(2026,11,1).toISOString();
    const mes = n*7/10;
    const base = ' FROM movimientos WHERE deposito_id=? AND fecha_hora>=?';
    const control = e.base.prepare('SELECT count(*) n, sum(monto) suma'+base).get(deposito,desde);
    assert.equal(control.n,mes);
    const consulta = 'SELECT id,fecha_hora'+base+' ORDER BY fecha_hora DESC,id DESC';
    const cursor = e.base.prepare(consulta+' LIMIT 1 OFFSET ?').get(deposito,desde,mes-51);
    const finales = e.base.prepare(consulta+' LIMIT 50 OFFSET ?').all(deposito,desde,mes-50);
    async function serie(accion) {
      const tiempos = [];
      for (let i=0;i<6;i++){
        sql=0;
        const t=performance.now(), resultado=await accion();
        if(i) tiempos.push(performance.now()-t);
        if(Array.isArray(resultado)) assert.equal(resultado.length,50);
        else assert.equal(resultado.cantidadMovimientos,n);
      }
      tiempos.sort((a,b)=>a-b);
      return {mediana:redondear(tiempos[2]),peor:redondear(tiempos[4]),sql};
    }
    const pagina = cursor => e.consultarPaginaMovimientosDeposito(deposito,{desde},cursor);
    const detalle = await serie(()=>e.consultarDetalleDeposito(deposito));
    const primera = await serie(()=>pagina(null));
    const ultima = await serie(()=>pagina(cursor));
    assert.deepEqual(Array.from(await pagina(cursor),f=>f.id),finales.map(f=>f.id));
    let recorrido;
    if (!anterior) {
      let anteriorFila=null, suma=0, filas=0;
      const t=performance.now();
      sql=0;
      for(let i=0;i<mes/50;i++){
        const lote=await pagina(anteriorFila);
        assert.equal(lote.length,50);
        for (const f of lote) {
          if(anteriorFila) assert.ok(f.fecha_hora<anteriorFila.fecha_hora ||
            (f.fecha_hora===anteriorFila.fecha_hora && f.id<anteriorFila.id));
          assert.ok(f.fecha_hora>=desde && f.deposito_id===deposito);
          filas++; suma+=f.monto; anteriorFila=f;
        }
      }
      recorrido={filas,sql,ms:redondear(performance.now()-t)};
      assert.equal((await pagina(anteriorFila)).length,0);
      assert.equal(suma,control.suma);
    }
    const mib=redondear(e.base.prepare('PRAGMA page_count').get().page_count*e.base.prepare('PRAGMA page_size').get().page_size/2**20);
    return {version,n,mes,detalle,primera,ultima,recorrido,mib,picoRssMiB:redondear(process.resourceUsage().maxRSS/1024)};
  } finally {for(const cerrar of cierres.reverse()) await cerrar();}
}

// Un proceso por escala y versión permite comparar los máximos de memoria.
if(process.argv[2]==='--muestra') {
  console.log(JSON.stringify(await medir(process.argv[3],Number(process.argv[4]))));
} else {
  for(const n of [10000,50000,100000,500000]) for(const version of [referencia,'local']){
    const linea=execFileSync(process.execPath,[...process.execArgv,fileURLToPath(import.meta.url),'--muestra',version,String(n)],{encoding:'utf8'});
    console.log(linea.trim());
  }
}
