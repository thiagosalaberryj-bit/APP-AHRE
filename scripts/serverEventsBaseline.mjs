// Compara el mismo ensayo del backend con ambos árboles, sin tocar sus archivos.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {registerHooks} from 'node:module';
import ts from 'typescript';
import {join,relative,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const raiz=process.env.AHRE_SERVER_SOURCE;
assert.equal(process.env.AHRE_MYSQL_TEST,'1');
assert.equal(process.env.DB_HOST,'127.0.0.1');
assert.equal(process.env.DB_PORT,'13307');
assert.notEqual(process.env.NODE_ENV,'production');
const referencia='39c09bc856efc5f5d0d697f57f114ddb7047f71b';
const backend=join(raiz,'backend');
const prueba=join(backend,'tests','eventBaseline.mjs');
const git=(...args)=>execFileSync('git',['-C',raiz,...args],{encoding:'utf8'});

if(process.argv[2]==='--muestra'){
  if(process.argv[3]===referencia){
    const dist=join(backend,'dist');
    const fuentes=new Set(git('ls-tree','-r','-z','--name-only',referencia,'backend/src').split('\0'));
    registerHooks({
      load(url,contexto,siguiente){
        if(url.startsWith(pathToFileURL(dist+sep).href) && url.endsWith('.js')){
          const ruta='backend/src/'+relative(dist,fileURLToPath(url)).split(sep).join('/').replace(/\.js$/,'.ts');
          assert.ok(fuentes.has(ruta),ruta);
          const fuente=git('show',referencia+':'+ruta);
          const {outputText}=ts.transpileModule(fuente,{fileName:ruta,compilerOptions:{
            target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
          return {format:'commonjs',shortCircuit:true,source:outputText};
        }
        return siguiente(url,contexto);
      }
    });
  }
  await import(pathToFileURL(prueba).href);
}else{
  const series=new Map([[referencia,[]],['local',[]]]);
  const ejecutar=(version,...args)=>JSON.parse(execFileSync(process.execPath,
    [fileURLToPath(import.meta.url),'--muestra',version,...args],{encoding:'utf8'}));
  for(const version of series.keys()) console.log(version,ejecutar(version));
  for(let i=0;i<5;i++) for(const [version,tiempos] of series){
    tiempos.push(...ejecutar(version,'--latencia'));
  }
  for(const [version,tiempos] of series){
    assert.equal(tiempos.length,50);
    tiempos.sort((a,b)=>a-b);
    console.log(version,{n:tiempos.length,mediana:(tiempos[24]+tiempos[25])/2,p95:tiempos[47],min:tiempos[0],max:tiempos[49]});
  }
}
