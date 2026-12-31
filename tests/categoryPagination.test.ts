import assert from 'node:assert/strict';
import test from 'node:test';
import { preparar } from './helpers/localDatabase.ts';
import { interfazDetalleDeposito } from './helpers/depositDetailInterface.ts';

test('categoría con 10.000 movimientos de prueba conserva el total y recorre las páginas por fecha e ID', async t => {
  const sql: string[] = [];
  const e = await preparar(t, true, { url: '', fetch: async () => { throw new Error('Sin red'); }, registrarSql: s => sql.push(s) });
  await e.prepararDatosPrueba({ volumenMovimientos: true });
  const ahora = new Date(), anio = ahora.getFullYear(), mes = ahora.getMonth();
  const deposito = e.base.prepare("SELECT id FROM depositos WHERE id LIKE '%:deposito:volumen-v1'").get()!;
  const consulta = { categoria: 'sueldo', tipo: 'ingreso', anio, mes, rangoMonto: { depositos: [String(deposito.id)], busqueda: 'Volumen', minimo: 1 } };
  const desde = new Date(anio, mes, 1).toISOString(), hasta = new Date(anio, mes + 1, 1).toISOString();
  // Forzar empates entre páginas únicamente en la base sintética en memoria.
  e.base.prepare("UPDATE movimientos SET fecha_hora=? WHERE deposito_id=? AND categoria='sueldo' AND fecha_hora>=? AND fecha_hora<?")
    .run(desde, deposito.id!, desde, hasta);
  const esperadas = e.base.prepare(`SELECT id,monto FROM movimientos WHERE deposito_id=? AND tipo='ingreso' AND categoria='sueldo'
    AND fecha_hora>=? AND fecha_hora<? AND descripcion LIKE '%Volumen%' AND monto>=1 ORDER BY fecha_hora DESC,id DESC`)
    .all(deposito.id!, desde, hasta);
  assert.ok(esperadas.length > 100);
  const detalle = await e.cargarDetalleCategoriaEstadistica(consulta);
  assert.equal(detalle.movimientos.length, 50);
  assert.equal(detalle.resumenMes.cantidad, esperadas.length);
  assert.equal(detalle.resumenMes.total, Math.round(esperadas.reduce((suma, fila) => suma + Number(fila.monto), 0) * 100) / 100);
  const movimientos = [...detalle.movimientos];
  sql.length = 0;
  while (movimientos.length < esperadas.length) {
    const pagina = await e.cargarPaginaCategoriaEstadistica(consulta, movimientos.at(-1)!);
    assert.ok(pagina.movimientos.length > 0 && pagina.movimientos.length <= 50);
    movimientos.push(...pagina.movimientos);
  }
  assert.deepEqual(movimientos.map(m => m.id), esperadas.map(m => m.id));
  assert.ok(!sql.some(s => /SUM\(m.monto\)|GROUP BY periodo/i.test(s)));
  assert.ok(sql.filter(s => /SELECT m\.\*/.test(s)).every(s => /LIMIT \?/.test(s)));
  await assert.rejects(e.cargarPaginaCategoriaEstadistica(consulta, {fecha_hora: 'inválida', id: ''}));
});

test('la pantalla de categoría permite reintentar, evita el doble toque y descarta una página al cambiar de mes', async t => {
  const e = await preparar(t);
  await e.prepararDatosPrueba({ volumenMovimientos: true });
  let intentos = 0, liberar!: () => void;
  const espera = new Promise<void>(resolver => { liberar = resolver; });
  const vista = interfazDetalleDeposito([], { categoria: {
    cargarDetalleCategoriaEstadistica: e.cargarDetalleCategoriaEstadistica,
    async cargarPaginaCategoriaEstadistica(consulta, cursor) {
      intentos++;
      if (intentos === 1) throw new Error('Lectura interrumpida');
      if (intentos === 3) await espera;
      return e.cargarPaginaCategoriaEstadistica(consulta, cursor);
    },
  } });
  t.after(vista.desmontar);
  const tarjetas = () => vista.nodos().filter(n => n.type === 'MovementCard');
  const boton = (texto: string) => vista.nodos().find(n => n.type === 'Pressable' && JSON.stringify(n.props.children)?.includes(texto))!;
  vista.renderizar(); await vista.asentar();
  assert.equal(tarjetas().length, 50);
  const cargar = boton('Cargar más movimientos');
  vista.invocar(cargar, 'onPress'); vista.invocar(cargar, 'onPress'); await vista.asentar();
  assert.equal(intentos, 1); assert.equal(tarjetas().length, 50);
  vista.invocar(boton('Reintentar cargar movimientos'), 'onPress'); await vista.asentar();
  assert.equal(tarjetas().length, 100);
  const desplazar = vista.prepararFinLista();
  desplazar(120, 'onScrollBeginDrag');
  desplazar(110);
  assert.equal(intentos, 2);
  desplazar(140);
  assert.equal(intentos, 3);
  const otroMes = vista.nodos().find(n => String(n.props.accessibilityLabel).includes('Ver movimientos') &&
    !(n.props.accessibilityState as {selected: boolean}).selected)!;
  vista.invocar(otroMes, 'onPress'); await vista.asentar();
  const anteriores = tarjetas().length;
  liberar(); await vista.asentar();
  assert.equal(intentos, 3); assert.equal(tarjetas().length, anteriores);
  assert.ok(anteriores <= 50);
});
