// Laboratorio de los dos saltos de AHRE. No usa dominios ni certificados reales.
import assert from 'node:assert/strict';
import {execFileSync,spawn} from 'node:child_process';
import {once} from 'node:events';
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {getCACertificates,setDefaultCACertificates} from 'node:tls';
import {setTimeout as esperar} from 'node:timers/promises';

async function reservar(){
  const s=createServer();
  s.listen(0,'127.0.0.1');
  await once(s,'listening');
  const puerto=s.address().port;
  await new Promise(resolver=>s.close(resolver));
  return puerto;
}

export async function crearProxies(origen,antes,limites,arquitectura,continuidad=false){
  const env=process.env;
  assert.match(origen,/^http:\/\/127\.0\.0\.1:\d+\/api\/v1$/);
  assert.equal(env.AHRE_MYSQL_TEST,'1');
  assert.notEqual(env.NODE_ENV,'production');
  const nginx=env.AHRE_NGINX,openssl=env.AHRE_OPENSSL;
  const linux=process.platform==='linux';
  assert.ok(nginx&&openssl);
  const ruta=mkdtempSync(join(tmpdir(),'ahre-nginx-'));
  const certificados=getCACertificates('default');
  const procesos=[];
  const activos=new Map();
  const copia=join(ruta,'public');
  const leer=p=>readFileSync(join(env.AHRE_SERVER_SOURCE,p),'utf8').replaceAll('\r\n','\n');
  async function cerrar(){
    for(const p of procesos.reverse()){
      if(p.exitCode!==null||p.signalCode)continue;
      const fin=once(p,'exit');
      p.kill();await fin;
    }
    setDefaultCACertificates(certificados);
    rmSync(ruta,{recursive:true,force:true,maxRetries:5,retryDelay:100});
  }
  try{
    const [http,tls,interno]=await Promise.all([reservar(),reservar(),reservar()]);
    assert.equal(new Set([http,tls,interno]).size,3);
    execFileSync(openssl,['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=127.0.0.1',
      '-addext','subjectAltName=IP:127.0.0.1','-keyout','privada.pem','-out','local.pem'],{cwd:ruta,windowsHide:true,stdio:'pipe'});
    setDefaultCACertificates([...certificados,readFileSync(join(ruta,'local.pem'),'utf8')]);
    const api=new URL(origen).host;
    let host=leer('infra/nginx/ahre.com.ar.conf');
    if(antes){
      host=host.replace(/# Reutilizar conexiones HTTP al frontend[^]*?upstream ahre_frontend \{[^}]*\}\n\n/,'')
        .replace("''      \"\";","''      close;").replace('http://ahre_frontend;','http://127.0.0.1:3000;');
      assert.ok(host.includes("''      close;")&&!host.includes('ahre_frontend'));
    }else assert.ok(host.includes('keepalive 32;'));
    host=host.replace('listen 80;',`listen 127.0.0.1:${http};`).replace('listen 443 ssl;',`listen 127.0.0.1:${tls} ssl;`)
      .replace('/etc/letsencrypt/live/ahre.com.ar/fullchain.pem','../local.pem')
      .replace('/etc/letsencrypt/live/ahre.com.ar/privkey.pem','../privada.pem')
      .replace('127.0.0.1:3000','127.0.0.1:'+interno);
    // El frontend de Compose usa Nginx >=1.29.7. En 1.28 se explicita
    // la reutilización predeterminada de la versión nueva en ambas series.
    let frente=`upstream api_local { server ${api}; keepalive 32; }\n`+
      leer('frontend/nginx.conf').replace('listen 80;',`listen 127.0.0.1:${interno};`)
        .replace('location /api/ {','location /api/ {\n    proxy_http_version 1.1;\n    proxy_set_header Connection "";')
        .replaceAll('http://backend:4000;','http://api_local;');
    let tipos='',referencia;
    if(arquitectura){
      assert.ok(['A','B','C2'].includes(arquitectura)&&!antes);
      const publico=join(env.AHRE_SERVER_SOURCE,'frontend/public');
      if(continuidad){
        const apk=JSON.parse(leer('frontend/public/downloads/latest.json')).archivo;
        assert.match(apk,/^\/downloads\/[a-z0-9.-]+\.apk$/i);
        for(const archivo of ['index.html','invitacion/index.html','descargas/index.html','js/guest.js',
          '.well-known/assetlinks.json','downloads/latest.json',apk.slice(1)]){
          mkdirSync(dirname(join(copia,archivo)),{recursive:true});
          copyFileSync(join(publico,archivo),join(copia,archivo));
        }
      }
      const raiz=(continuidad?copia:publico).replaceAll('\\','/');
      assert.ok(!/["$\n\r]/.test(raiz));
      tipos=readFileSync(linux?(env.AHRE_NGINX_MIME||'/etc/nginx/mime.types'):join(dirname(nginx),'conf/mime.types'),'utf8');
      frente=frente.replace('root /usr/share/nginx/html;',`root "${raiz}";`);
      if(arquitectura!=='A'){
        referencia={host,frente};
        const web=leer('infra/nginx/static-site.inc.example').replace('/var/www/ahre',`"${raiz}"`);
        const directa=leer('infra/nginx/direct-api.inc.example');
        const corte=host.lastIndexOf('    location / {');
        assert.ok(corte>host.indexOf('location ^~ /api/v1/internal/'));
        const estaticos=arquitectura==='B'?host.slice(corte):web+'\n}';
        host=host.slice(0,corte)+directa+'\n'+estaticos;
        if(arquitectura==='C2'){
          host=host.replace(/# Reutilizar conexiones HTTP al frontend[^]*?upstream ahre_frontend \{[^}]*\}\n\n/,'');
          assert.ok(!host.includes('ahre_frontend'));
        }
        host=`upstream ahre_api { server ${api}; keepalive 32; keepalive_timeout 15s; }\n`+host;
        frente=`server { listen 127.0.0.1:${interno}; location /api/ { return 404; }\n${web}\n}`;
      }
    }
    function iniciar(nombre,bloque){
      assert.ok(!bloque.includes('backend:4000')&&!bloque.includes('127.0.0.1:3000'));
      const escuchas=[...bloque.matchAll(/\blisten\s+([^;]+);/g)];
      assert.equal(escuchas.length,nombre==='host'?2:1);
      for(const [,direccion] of escuchas)assert.match(direccion,/^127\.0\.0\.1:\d+( ssl)?$/);
      const dir=join(ruta,nombre);
      mkdirSync(join(dir,'logs'),{recursive:true});
      mkdirSync(join(dir,'temp'),{recursive:true});
      const plazas=limites?.[nombre]??(nombre==='host'&&process.argv.includes('--largo')?3072:4096);
      assert.ok(Number.isSafeInteger(plazas)&&plazas>=64&&plazas<=4096);
      const config=`daemon off;
${linux?'master_process on; worker_processes 4; worker_rlimit_nofile 4096;':'master_process off; worker_processes 1;'}
error_log logs/error.log warn;
pid logs/nginx.pid;
events { ${process.platform==='win32'?'use poll;':''} worker_connections ${plazas}; }
http {
  ${linux?'client_body_temp_path temp/body; proxy_temp_path temp/proxy; fastcgi_temp_path temp/fastcgi; uwsgi_temp_path temp/uwsgi; scgi_temp_path temp/scgi;':''}
  ${tipos}
  log_format medicion '$connection $status $request_time $upstream_response_time $uri';
  access_log logs/medicion.log medicion;
  ${bloque}
}`;
      writeFileSync(join(dir,'local.conf'),config);
      const args=['-p',dir.replaceAll('\\','/')+'/','-c','local.conf'];
      if(linux)args.push('-e','stderr');
      const opciones={cwd:dir,windowsHide:true,stdio:'pipe'};
      execFileSync(nginx,[...args,'-t'],opciones);
      const p=spawn(nginx,args,opciones);
      p.stderr.on('data',b=>process.stderr.write(b));
      procesos.push(p);
      activos.set(nombre,p);
    }
    if(arquitectura!=='C2')iniciar('frente',frente);
    iniciar('host',host);
    const destino='https://127.0.0.1:'+tls;
    for(let n=0;n<50;n++){
      if(procesos.some(p=>p.exitCode!==null))throw Error('Nginx se detuvo');
      try{
        const salud=await fetch(destino+'/api/v1/health',{redirect:'error',signal:AbortSignal.timeout(3000)});
        assert.equal(salud.status,200);
        assert.equal((await salud.json()).protocolo,3);
        break;
      }catch(error){
        if(n===49||(!linux&&error.cause?.code!=='ECONNREFUSED'))throw error;
        await esperar(100);
      }
    }
    const oculta=await fetch(destino+'/api/v1/internal/integraciones/eventos',{redirect:'error'});
    await oculta.text();assert.equal(oculta.status,404);
    const redireccion=await fetch('http://127.0.0.1:'+http+'/api/v1/health',{redirect:'manual'});
    await redireccion.text();assert.equal(redireccion.status,301);
    assert.equal(redireccion.headers.get('location'),'https://ahre.com.ar/api/v1/health');
    const leerLog=nombre=>{
      const filas=readFileSync(join(ruta,nombre,'logs/medicion.log'),'utf8').split(/\r?\n/).filter(Boolean).map(l=>l.split(' '));
      assert.equal(filas.filter(f=>f[1]==='404').length,nombre==='host'?1:0);
      assert.ok(filas.every(f=>['200','101','301','404'].includes(f[1])));
      const peticiones=filas.filter(f=>f[1]==='200'&&f[4]!=='/api/v1/health');
      const sesiones=filas.filter(f=>f[1]==='101');
      return {http:peticiones.length,tcp:new Set(peticiones.map(f=>f[0])).size,wss:sesiones.length,
        tcpGlobal:new Set([...peticiones,...sesiones].map(f=>f[0])).size};
    };
    function saturacion(nombre){
      assert.ok(nombre==='host'||nombre==='frente');
      const errores=readFileSync(join(ruta,nombre,'logs/error.log'),'utf8');
      if(process.env.AHRE_DIAGNOSTICO_PROXY==='1')console.error(nombre,errores.slice(-580));
      return (errores.match(/worker_connections are not enough|Too many open files|setrlimit\(RLIMIT_NOFILE\) failed/g)??[]).length;
    }
    function rutasFrente(){
      if(arquitectura==='C2')return [];
      return readFileSync(join(ruta,'frente','logs/medicion.log'),'utf8').split(/\r?\n/).filter(Boolean).map(l=>l.split(' ').at(-1));
    }
    // Solo expone controles sobre los procesos hijos y la copia efímera de este ensayo.
    const laboratorio=continuidad&&arquitectura?{
      actualizar(html){
        writeFileSync(join(copia,'index.nuevo'),html);
        renameSync(join(copia,'index.nuevo'),join(copia,'index.html'));
      },
      retirarWeb(){renameSync(copia,join(ruta,'public-apartado'));},
      restaurarWeb(){renameSync(join(ruta,'public-apartado'),copia);},
      async detener(nombre){
        const hijo=activos.get(nombre);
        assert.ok(hijo&&hijo.exitCode===null&&!hijo.signalCode);
        const fin=once(hijo,'exit');hijo.kill();await fin;
        activos.delete(nombre);
      },
      origenFrente:'http://127.0.0.1:'+interno,
      iniciar(nombre,version=arquitectura){
        assert.ok(nombre==='host'||(nombre==='frente'&&arquitectura!=='C2'));
        assert.ok(!activos.has(nombre));
        assert.ok(version===arquitectura||(arquitectura==='B'&&version==='A'));
        iniciar(nombre,version!==arquitectura?referencia[nombre]:nombre==='host'?host:frente);
      }
    }:undefined;
    return {origen:destino+'/api/v1',cerrar,pids:procesos.map(p=>p.pid),saturacion,rutasFrente,laboratorio,
      medir:()=>({host:leerLog('host'),frente:leerLog('frente')})};
  }catch(error){
    for(const nombre of ['host','frente']){
      try{console.error(readFileSync(join(ruta,nombre,'logs/error.log'),'utf8').slice(-400));}catch{}
    }
    await cerrar();throw error;
  }
}
