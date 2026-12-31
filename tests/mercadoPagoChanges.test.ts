import test, {type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import { preparar } from './helpers/localDatabase.ts';
import { ajustesPredeterminados } from '../src/notifications/types.ts';

async function entorno(t: TestContext) {
  const pago = { id: 'p1', tipo: 'egreso', monto: 10, moneda: 'ARS', registrable: true, estado: 'approved', decision: 'pendiente', version: 'v1', huella: 'a' };
  const estado = { version: 'v1', revision: 1, previa: false, paginas: [] as URL[], decisiones: 0,
    responder: (_url: URL): unknown => ({ operaciones: [pago] }) };
  const e = await preparar(t, true, {url: 'http://example.test/api/v1', fetch: async entrada => {
    const url = new URL(String(entrada)), ruta = url.pathname;
    const {revision, version} = estado;
    if (ruta.endsWith('/mercado-pago')) return Response.json({ revisionMp: revision, vinculacion: {version, cuenta_id: '10'},
      trabajo: estado.previa ? {estado: 'procesando', id:'t', settlement:{}} : null });
    if (ruta.endsWith('/mercado-pago/operaciones')) {
      estado.paginas.push(url);
      return Response.json({version, hasta: revision, retiradas: [], siguiente: null, ...await estado.responder(url) as object});
    }
    if (ruta.endsWith('/mercado-pago/vista-previa')) return Response.json({operaciones: [
      {...pago, monto: 99, provisional: true}, {...pago, id: 'transitorio', provisional: true}
    ], siguiente: null});
    if (ruta.endsWith('/mercado-pago/decisiones')) { estado.decisiones++; return new Response(null, {status:204}); }
    if (ruta.endsWith('/notificaciones')) return Response.json({ avisos: [], siguiente: null });
    if (ruta.endsWith('/notificaciones/preferencias')) return Response.json(ajustesPredeterminados());
    throw Error('Ruta inesperada ' + ruta);
  }});
  await e.prepararDatosPrueba();
  const { usuario } = await e.obtenerSesionActual(); assert.ok(usuario);
  e.base.exec('DELETE FROM sync_outbox');
  await e.guardarSesionRemota(usuario.id, {token:'ab'.repeat(32), vence:Date.now()+3600000, usuario,
    dispositivoId:await e.obtenerInstalacion(), generacion:1, revision:0}, false);
  const actualizar = () => e.sincronizarIntegraciones(false, false);
  const pagos = async () => (await e.cargarMercadoPago()).operaciones;
  const cursor = () => e.leerDato<{revision:number}|null>(usuario.id, 'mp:cursor', null);
  await actualizar();
  return {e, usuario, estado, pago, pagos, cursor, actualizar};
}

test('MP conserva el cursor y los pagos ante una página interrumpida o una transacción abortada', async t => {
  const {e, estado, pago, pagos, cursor, actualizar} = await entorno(t);
  estado.revision = 2;
  estado.responder = url => {
    if (url.searchParams.get('desde')) throw Error('Corte en la segunda página');
    return {operaciones:[{...pago,monto:20}], siguiente:'2:p1'};
  };
  await assert.rejects(actualizar());
  assert.equal((await pagos())[0].monto,10); assert.equal((await cursor())?.revision,1);
  estado.responder = () => ({operaciones:[{...pago,monto:20}]});
  e.base.exec("CREATE TRIGGER fallo BEFORE UPDATE ON integraciones_locales WHEN NEW.clave='mp:cursor' BEGIN SELECT RAISE(ABORT,'corte'); END");
  await assert.rejects(actualizar());
  assert.equal((await pagos())[0].monto,10); assert.equal((await cursor())?.revision,1);
  e.base.exec('DROP TRIGGER fallo');
  await actualizar();
  assert.equal((await pagos())[0].monto,20); assert.equal((await cursor())?.revision,2);
  assert.ok(estado.paginas.slice(1).every(url => url.searchParams.get('cambiosDesde') === '1'));
});

test('MP descarta un lote desactualizado y reconstruye si cambia la vinculación, falta la copia o retrocede la revisión', async t => {
  const {e, estado, pago, pagos, cursor, actualizar} = await entorno(t);
  estado.revision = 2;
  estado.responder = () => {
    if (estado.revision === 2) { estado.revision++; return {reiniciar:true}; }
    return {operaciones:[{...pago,monto:30}]};
  };
  await actualizar();
  assert.equal((await pagos())[0].monto,30); assert.equal((await cursor())?.revision,3);
  estado.version='v2';
  estado.responder=()=>({operaciones:[{...pago,id:'p2',version:'v2'}]});
  await actualizar();
  assert.equal((await pagos()).length,1); assert.equal((await pagos())[0].id,'p2');
  e.base.exec("DELETE FROM integraciones_locales WHERE clave='mp:operaciones'");
  await actualizar();
  assert.equal((await pagos())[0].id,'p2');
  estado.revision=0;
  await actualizar();
  assert.equal((await cursor())?.revision,0);
  assert.ok(estado.paginas.slice(-3).every(url=>!url.searchParams.has('cambiosDesde')));
});

test('MP retira la vista previa y restaura el definitivo aunque la revisión no cambie', async t => {
  const {estado, pagos, actualizar} = await entorno(t);
  estado.previa=true;
  await actualizar(); await actualizar();
  assert.equal((await pagos()).length,2); assert.equal((await pagos())[0].monto,99);
  estado.previa=false;
  await actualizar();
  assert.equal((await pagos()).length,1); assert.equal((await pagos())[0].monto,10);
  assert.equal(estado.paginas.length,1);
});

test('MP protege una decisión local creada durante la descarga hasta confirmar las finanzas', async t => {
  const {e, usuario, estado, pago, pagos, actualizar} = await entorno(t);
  estado.revision=2;
  estado.responder=async () => {
    await e.ejecutarTransaccion(async c=>{
      await e.guardarDato(c,usuario.id,'mp:operaciones',[{...pago,decision:'ignorado'}]);
      await e.encolarIntegracion(c,usuario.id,'/mercado-pago/decisiones',{version:'v1',pagoId:pago.id,decision:'ignorado'});
      await c.runAsync("INSERT INTO sync_outbox(lote,usuario_id,cambio) VALUES('prueba',?,'{}')",[usuario.id]);
    });
    return {operaciones:[],retiradas:[pago.id]};
  };
  await actualizar(); await actualizar();
  assert.equal((await pagos())[0].decision,'ignorado'); assert.equal(estado.decisiones,0);
  e.base.exec('DELETE FROM sync_outbox');
  estado.revision=3;
  estado.responder=()=>({operaciones:[{...pago,decision:'ignorado',monto:20}]});
  await actualizar();
  assert.equal(estado.decisiones,1); assert.equal((await pagos())[0].monto,20);
});

test('MP aplica tres altas por ID sin tocar pagos anteriores y limpia las filas al desvincular', async t => {
  const {e, estado, pago, pagos, actualizar} = await entorno(t);
  e.base.exec(`CREATE TRIGGER conservar BEFORE UPDATE ON integraciones_locales
    WHEN OLD.clave IN ('mp:op:p1','mp:operaciones') BEGIN SELECT RAISE(ABORT,'reescritura'); END`);
  estado.revision = 2;
  estado.responder = () => ({operaciones:['p2','p3','p4'].map(id=>({...pago,id}))});
  await actualizar();
  assert.equal((await pagos()).length,4);
  assert.equal((await e.consultarResumenMp())?.pendientes,4);
  assert.equal(e.base.prepare("SELECT COUNT(*) n FROM integraciones_locales WHERE clave GLOB 'mp:op:*'").get()!.n,4);
  estado.revision = 3;
  estado.responder = () => ({operaciones:[{...pago,id:'p3',monto:30}],retiradas:['p2']});
  await actualizar();
  assert.equal((await pagos()).find(op=>op.id==='p3')?.monto,30);
  assert.equal((await pagos()).length,3);
  assert.equal((await e.consultarResumenMp())?.pendientes,3);
  e.base.exec('DROP TRIGGER conservar');
  await e.desvincularMercadoPago();
  assert.equal(e.base.prepare("SELECT COUNT(*) n FROM integraciones_locales WHERE clave GLOB 'mp:op:*'").get()!.n,0);
});

test('MP conserva la lectura de la copia anterior sin marca y solo la reemplaza al completar la descarga', async t => {
  const {e, usuario, estado, pago, pagos, actualizar} = await entorno(t);
  e.base.prepare("UPDATE integraciones_locales SET datos=? WHERE usuario_id=? AND clave='mp:operaciones'")
    .run(JSON.stringify([{...pago,monto:33}]),usuario.id);
  estado.responder=()=>{throw Error('Corte');};
  await assert.rejects(actualizar());
  assert.equal((await pagos())[0].monto,33);
  assert.equal((await e.consultarResumenMp())?.pendientes,1);
  estado.responder=()=>({operaciones:[pago]});
  await actualizar();
  assert.equal(estado.paginas.at(-1)?.searchParams.has('cambiosDesde'),false);
  assert.equal((await pagos())[0].monto,10);
});
