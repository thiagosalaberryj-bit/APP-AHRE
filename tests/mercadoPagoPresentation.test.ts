import test from 'node:test';
import assert from 'node:assert/strict';
import {crearCargadorComponentes} from './helpers/componentInterface.ts';
import { agruparMovimientosMp, alternarSeleccionMp } from '../src/mercadoPago/mercadoPagoPresentation.ts';
import { resultadoPendienteMp, resultadoVisibleMp, type OperacionMp } from '../src/mercadoPago/types.ts';

const pago = (id: string, fecha: string, revisionPendiente = false) => ({ id, fecha, revisionPendiente }) as OperacionMp;
test('Mercado Pago agrupa por día y ordena por fecha y hora antes de aplicar el límite', () => {
  const a = pago('1', '2026-11-08T16:00:00'), b = pago('9', '2026-11-10T09:00:00'), c = pago('2', '2026-11-10T17:00:00');
  const filas = [a, b, c], grupos = agruparMovimientosMp(filas, 2);
  assert.equal(grupos.length, 1); assert.deepEqual(grupos[0].operaciones.map(op => op.id), ['2', '9']);
  assert.deepEqual(filas.map(op => op.id), ['1', '9', '2']); assert.equal(agruparMovimientosMp(filas, 30).length, 2);
});
test('el mismo control selecciona y deselecciona el filtro, excluye revisiones y limita a 500', () => {
  const filas = [pago('1', ''), pago('2', ''), pago('3', '', true)];
  assert.deepEqual(alternarSeleccionMp(filas, []), ['1', '2']);
  assert.deepEqual(alternarSeleccionMp(filas, ['1']), ['1', '2']);
  assert.deepEqual(alternarSeleccionMp(filas, ['1', '2']), []);
  assert.equal(alternarSeleccionMp(Array.from({ length: 700 }, (_, i) => pago(String(i), '')), []).length, 500);
});

test('los resultados ocultan los no registrables y conservan las filas ya registradas', () => {
  const base = {...pago('pago', ''), registrable: true, decision: 'pendiente' as const};
  assert.equal(resultadoPendienteMp(base), true);
  assert.equal(resultadoVisibleMp({...base, registrable: false}), false);
  assert.equal(resultadoVisibleMp({...base, posibleDuplicadoDe: 'otro'}), false);
  assert.equal(resultadoPendienteMp({...base, posibleDuplicadoDe: 'otro'}), false);
  assert.equal(resultadoVisibleMp({...base, decision: 'registrado', registrable: false}), true);
  assert.equal(resultadoPendienteMp({...base, decision: 'registrado', registrable: false, revisionPendiente: true}), true);
});
class SocketPrueba {
  readyState=0;
  onopen=()=>{};
  onmessage=(_evento:{data:string})=>{};
  onclose=(_evento:{code:number})=>{};
  enviados:{canal:string;desde?:number;confirmado?:number}[]=[];
  send(texto:string){this.enviados.push(JSON.parse(texto));}
  abrir(){this.readyState=1;this.onopen();}
  recibir(datos:object){this.onmessage({data:JSON.stringify(datos)});}
  close(){if(this.readyState===3)return;this.readyState=3;this.onclose({code:1000});}
}
const vaciar=()=>new Promise<void>(r=>setImmediate(r));
function escenarioSocket(ticket=async()=>'temporal'){
  const sockets:SocketPrueba[]=[];
  const adaptadores:Record<string,unknown>={
    './remote':{},'../authentication/sessionService':{obtenerSesionActual:async()=>({usuario:{id:'propio'}})},
  };
  const {cargar}=crearCargadorComponentes(process.cwd(),adaptadores);
  const {crearTransporte}=cargar<typeof import('../src/sync/realtime')>('src/sync/realtime.ts');
  const transporte=crearTransporte(ticket,token=>{
    assert.equal(token,'temporal');
    const ws=new SocketPrueba();sockets.push(ws);return ws as unknown as WebSocket;
  });
  adaptadores['../sync/realtime']={transporteCompartido:transporte};
  transporte.activar('propio');
  const {seguirConsultaMp}=cargar<typeof import('../src/mercadoPago/mercadoPagoRealtime')>('src/mercadoPago/mercadoPagoRealtime.ts');
  return {seguirConsultaMp,sockets,transporte};
}
const canal='mp:propio';
test('Mercado Pago y Social comparten un socket, filtran eventos y no revisan cada 15 segundos con el servidor actual',async t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  const e=escenarioSocket();
  let consultas=0;
  const dejar=e.transporte.seguir({usuarioId:'propio',canal:'sala:1',cursor:1,aplicar:async()=>1});
  const detener=e.seguirConsultaMp('trabajo','v1',async()=>{consultas++;return true;},()=>{});
  await vaciar();assert.equal(e.sockets.length,1);
  const ws=e.sockets[0];ws.abrir();
  assert.deepEqual(ws.enviados.map(m=>m.canal),['sala:1',canal]);
  ws.recibir({tipo:'recuperar',canal:'sala:1',hasta:1});
  ws.recibir({tipo:'recuperar',canal,hasta:4});
  await vaciar();
  t.mock.timers.tick(600000);
  ws.recibir({tipo:'mercado_pago',canal:'mp:ajeno',trabajoId:'trabajo',version:'v1'});
  ws.recibir({tipo:'mercado_pago',canal,trabajoId:'otro',version:'v1'});
  ws.recibir({tipo:'mercado_pago',canal,trabajoId:'trabajo',version:'anterior'});
  await vaciar();assert.equal(consultas,1);
  ws.recibir({tipo:'mercado_pago',canal,trabajoId:'trabajo',version:'v1',id:5});
  await vaciar();assert.equal(consultas,2);assert.equal(ws.enviados.at(-1)?.confirmado,5);
  detener();dejar();await vaciar();assert.equal(ws.readyState,3);assert.equal(e.sockets.length,1);
});
test('al dejar la pantalla antes del ticket, el resultado tardío no abre la conexión',async()=>{
  let entregar!:(ticket:string)=>void;
  const e=escenarioSocket(()=>new Promise(resolve=>{entregar=resolve;}));
  const detener=e.seguirConsultaMp('trabajo','v1',async()=>true,()=>{});
  await vaciar();detener();entregar('temporal');await vaciar();
  assert.equal(e.sockets.length,0);
});
test('Mercado Pago agrupa eventos durante una descarga y libera el transporte al completar el trabajo',async()=>{
  const e=escenarioSocket();let consultas=0,liberar!:(activa:boolean)=>void;
  e.seguirConsultaMp('trabajo','v1',()=>++consultas===1?new Promise(r=>{liberar=r;}):Promise.resolve(false),()=>{});
  await vaciar();const ws=e.sockets[0];ws.abrir();
  ws.recibir({tipo:'recuperar',canal,hasta:1});
  for(const id of [2,3,4])ws.recibir({tipo:'mercado_pago',canal,id,trabajoId:'trabajo',version:'v1'});
  assert.equal(consultas,1);liberar(true);await vaciar();
  assert.equal(consultas,2);assert.equal(ws.readyState,3);
});
test('la API anterior conserva recuperación acotada al uso sin enviar confirmaciones incompatibles',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const e=escenarioSocket();let consultas=0;
  const detener=e.seguirConsultaMp('trabajo','v1',async()=>{consultas++;return true;},()=>{});
  await vaciar();const ws=e.sockets[0];ws.abrir();
  ws.recibir({tipo:'recuperar',canal});await vaciar();
  t.mock.timers.tick(15000);await vaciar();assert.equal(consultas,2);
  assert.equal(ws.enviados.length,1);
  detener();t.mock.timers.tick(60000);assert.equal(consultas,2);
});
