import test from 'node:test';
import assert from 'node:assert/strict';
import { interfazDetalleDeposito } from './helpers/depositDetailInterface.ts';
import type { OperacionMp } from '../src/mercadoPago/types.ts';

test('Mercado Pago amplía la lista local al bajar, preserva la selección y reinicia el límite por filtro', async t => {
  const fecha = new Date().toISOString();
  const operaciones = Array.from({ length: 220 }, (_, i): OperacionMp => ({
    id: String(i), fecha, actualizado: fecha, monto: 100, descripcion: 'Compra ' + i, moneda: 'ARS',
    tipo: 'egreso', categoria: 'alimentacion', contraparte: null, estado: 'approved', registrable: true,
    decision: i < 110 ? 'pendiente' : 'ignorado', movimientoId: null, version: '1', revisionPendiente: false, huella: String(i),
  }));
  let consultas = 0;
  let emitir = (_motivo:string) => {};
  const vista = interfazDetalleDeposito([], { mercadoPago: { operaciones, observar: fn => { emitir=fn; }, sincronizar: async () => { consultas++; } } });
  t.after(vista.desmontar);
  vista.renderizar(); await vista.asentar();
  const inicial = consultas;
  const casillas = () => vista.nodos().filter(n => n.props.accessibilityRole === 'checkbox');
  assert.equal(casillas().length, 50);
  vista.invocar(casillas()[0], 'onPress');
  const mover = vista.prepararFinLista();
  mover(80);
  mover(80, 'onScrollBeginDrag'); mover(70);
  assert.equal(casillas().length, 50);
  mover(90);
  await vista.asentar();
  assert.equal(casillas().length, 100);
  assert.deepEqual(casillas()[0].props.accessibilityState, {checked:true});
  mover(90, 'onScrollEndDrag'); mover(110);
  assert.equal(casillas().length, 100);
  const boton = vista.nodos().find(n => n.type === 'Pressable' && n.props.ref && n.props.collapsable === false)!;
  vista.invocar(boton, 'onPress');
  await vista.asentar();
  assert.equal(casillas().length, 110);
  // La ventana se mide con las primitivas nativas simuladas. Seleccionar y volver
  // debe conservar la decisión aunque la tarjeta haya salido del árbol.
  const scroll = vista.buscar('ScrollView');
  (scroll.props.innerViewRef as {current:object}).current = {};
  const grupo = vista.nodos().find(n=>n.props.testID==='historial-virtual')!;
  (grupo.props.ref as (nodo:object)=>void)({measureLayout: (_:object, medir:(x:number,y:number)=>void)=>medir(0,100)});
  vista.invocar(grupo,'onLayout');
  const partes=grupo.props.children as {props:{onLayout:(evento:object)=>void}}[];
  partes.forEach((parte,i)=>parte.props.onLayout({nativeEvent:{layout:{y:i*800,height:800}}}));
  const desplazar = (y:number)=>vista.invocar(scroll,'onScroll',{nativeEvent:{contentOffset:{y},layoutMeasurement:{height:600}}});
  desplazar(8150);
  assert.ok(casillas().length>0 && casillas().length<=40);
  assert.equal(casillas().some(n=>(n.props.accessibilityState as {checked:boolean}).checked),false);
  desplazar(0);
  assert.deepEqual(casillas()[0].props.accessibilityState,{checked:true});
  vista.invocar(vista.buscar('SegmentedSelector'), 'alSeleccionar', 'ignorado');
  assert.equal(casillas().length, 50);
  assert.equal(consultas, inicial);
  vista.invocar(casillas()[49],'onPress');
  operaciones.push({...operaciones[110],id:'000'});
  emitir('datos');
  await vista.asentar();
  assert.equal(vista.buscar('MercadoPagoSelectionActions').props.cantidad,1);
  assert.equal(casillas().some(n=>(n.props.accessibilityState as {checked:boolean}).checked),false);
  const mas = vista.nodos().find(n=>n.props.collapsable===false && n.type==='Pressable' && n.props.ref)!;
  vista.invocar(mas,'onPress');
  await vista.asentar();
  assert.deepEqual(casillas()[50].props.accessibilityState,{checked:true});
});

test('la selección global busca hasta 500 elegibles y el reintento conserva la revisión local',async t=>{
  const fecha = new Date().toISOString();
  const operaciones = Array.from({length:570},(_,i):OperacionMp=>({
    id:String(1000+i),fecha,actualizado:fecha,monto:100,descripcion:'Compra '+i,moneda:'ARS',
    tipo:'egreso',categoria:'alimentacion',contraparte:null,estado:'approved',registrable:true,
    decision:'pendiente',movimientoId:null,version:'1',revisionPendiente:i<60,huella:String(i),
  }));
  let intentos = 0;
  const vista = interfazDetalleDeposito([],{mercadoPago:{operaciones,sincronizar:async()=>{
    if (++intentos===1) throw new Error('sin red');
  }}});
  t.after(vista.desmontar);
  vista.renderizar(); await vista.asentar();
  assert.match(vista.textosRenderizados.at(-1)!,/Última lectura local/);
  const acciones = () => vista.buscar('MercadoPagoSelectionActions');
  assert.equal(acciones().props.disponibles,true);
  vista.invocar(acciones(),'alAlternar');
  await vista.asentar();
  assert.equal(acciones().props.cantidad,500);
  const reintentar = vista.nodos().find(n=>n.type==='Pressable' && JSON.stringify(n.props.children)?.includes('Reintentar'))!;
  vista.invocar(reintentar,'onPress');
  await vista.asentar();
  assert.equal(intentos,2);
  assert.doesNotMatch(vista.textosRenderizados.at(-1)!,/Reintentar/);
  assert.equal(acciones().props.cantidad,500);
  vista.invocar(acciones(),'alAlternar');
  assert.equal(acciones().props.cantidad,0);
});
