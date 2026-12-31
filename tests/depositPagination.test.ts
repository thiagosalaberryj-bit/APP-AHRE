import assert from 'node:assert/strict';
import test from 'node:test';
import { preparar } from './helpers/localDatabase.ts';
import { presente } from './helpers/assertions.ts';

test('SQLite con 10.000 movimientos devuelve resumen pequeño y páginas estables de 50', async prueba => {
  const sql: string[] = [];
  const e = await preparar(prueba, true, { url: '', fetch: async () => { throw new Error('Sin red'); }, registrarSql: consulta => sql.push(consulta) });
  await e.prepararDatosPrueba({ volumenMovimientos: true });
  const id = String(presente(e.base.prepare("SELECT id FROM depositos WHERE id LIKE '%:deposito:volumen-v1'").get()).id);
  sql.length = 0;
  const detalle = await e.consultarDetalleDeposito(id);
  assert.equal(detalle.cantidadMovimientos, 10000); assert.ok(!('movimientos' in detalle));
  assert.equal(detalle.categoriasMovimientos.length, 27); // Transferencias comparte identificador entre tipos.
  assert.equal(detalle.comparacionMensual.disponible && detalle.comparacionMensual.saldoAnterior, 1000000);
  assert.ok(!sql.some(consulta => /SELECT (?:m\.)?\* FROM movimientos/.test(consulta)));
  const meses = await e.consultarMesesMovimientosDeposito(id, {});
  assert.equal(meses.length, 24); assert.equal(meses.reduce((total, mes) => total + mes.cantidad, 0), 10000);
  assert.ok(!sql.some(consulta => /SELECT m\.\*/.test(consulta)));
  const ahora = new Date(), desde = new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString();
  const primera = await e.consultarPaginaMovimientosDeposito(id, { desde });
  assert.equal((await e.consultarMesesMovimientosDeposito(id, { desde }))[0].cantidad, 7000);
  assert.equal(primera.length, 50); assert.ok(primera.every(fila => fila.fecha_hora >= desde));
  const ids = new Set<string>(); let pagina = primera;
  while (pagina.length) {
    for (const fila of pagina) { assert.ok(!ids.has(fila.id), 'No repite filas con la misma fecha'); ids.add(fila.id); }
    const ultima = pagina.at(-1)!;
    pagina = await e.consultarPaginaMovimientosDeposito(id, { desde }, { fecha_hora: ultima.fecha_hora, id: ultima.id });
    assert.ok(pagina.length <= 50);
  }
  assert.equal(ids.size, 7000);
  const buscado = await e.consultarPaginaMovimientosDeposito(id, { busqueda: 'Volumen 00001' });
  assert.equal(buscado.length, 1); assert.equal(buscado[0].descripcion.startsWith('Volumen 00001'), true);
  assert.ok(sql.filter(consulta => /SELECT m\.\*/.test(consulta)).every(consulta => /LIMIT \?/.test(consulta)));
});

test('páginas conservan búsqueda por categoría, acentos, texto literal, importes y transferencias', async prueba => {
  const e = await preparar(prueba); await e.prepararDatosPrueba();
  const usuario = presente((await e.obtenerSesionActual()).usuario);
  const datos = { usuario_id: usuario.id, tipo: 'banco' as const, saldo_inicial: 10000, icono: 'cash-outline', fecha_creacion: '2020-01-01T00:00:00.000Z' };
  const origen = await e.depositosRepositorio.crear({ ...datos, nombre: 'Páginas' });
  const destino = await e.depositosRepositorio.crear({ ...datos, nombre: 'Destino' });
  const instante = new Date().toISOString();
  await e.movimientosRepositorio.crear({ id: 'compra-literal', deposito_id: origen.id, tipo: 'egreso', categoria: 'alimentacion', monto: 200, descripcion: 'CAFÉ 100%_real!', fecha_hora: instante });
  await e.movimientosRepositorio.crear({ id: 'sueldo', deposito_id: origen.id, tipo: 'ingreso', categoria: 'sueldo', monto: 300, descripcion: 'Cobro', fecha_hora: instante });
  await e.transferenciasRepositorio.crearConMovimientos({ usuario_id: usuario.id, deposito_origen_id: origen.id, deposito_destino_id: destino.id, monto: 100, descripcion: 'Transferencia', fecha_hora: instante });
  assert.equal((await e.consultarMesesMovimientosDeposito(origen.id, {})).reduce((suma, mes) => suma + mes.cantidad, 0), 3);
  assert.equal((await e.cargarMesesHistorialMovimientos(usuario.id, { depositoIds: [origen.id] })).reduce((suma, mes) => suma + mes.cantidad, 0), 2);
  for (const busqueda of ['café', 'CAFÉ', '100%_real!', 'Alimentación', 'alimentacion']) {
    const filas = await e.consultarPaginaMovimientosDeposito(origen.id, { busqueda });
    assert.deepEqual(filas.map(fila => fila.id), ['compra-literal']);
  }
  assert.deepEqual((await e.consultarPaginaMovimientosDeposito(origen.id, { tipo: 'ingreso', montoMinimo: 300, montoMaximo: 300 })).map(fila => fila.id), ['sueldo']);
  assert.equal((await e.consultarPaginaMovimientosDeposito(origen.id, { tipo: 'egreso' })).length, 2);
  assert.equal((await e.consultarPaginaMovimientosDeposito(destino.id, { tipo: 'ingreso' }))[0].tipo, 'transferencia_entrada');
  const resumen = await e.consultarDetalleDeposito(origen.id);
  assert.equal(resumen.comparacionMensual.disponible && resumen.comparacionMensual.saldoAnterior, 10000);
  await e.depositosRepositorio.actualizarSaldoInformado(origen.id, 15000);
  const ajustado = await e.consultarDetalleDeposito(origen.id);
  assert.equal(ajustado.comparacionMensual.disponible && ajustado.comparacionMensual.saldoAnterior, 10000);
});

test('las páginas rechazan depósitos ajenos, inactivos y sesiones vencidas sin filtrar datos', async prueba => {
  const e = await preparar(prueba); await e.prepararDatosPrueba();
  const id = String(presente(e.base.prepare('SELECT id FROM depositos LIMIT 1').get()).id);
  await e.depositosRepositorio.eliminar(id); await assert.rejects(e.consultarPaginaMovimientosDeposito(id));
  const otro = await e.registrarUsuario({ nombre: 'Otro', correo: 'otro@example.test', contrasena: 'ClavePrueba123', confirmacion: 'ClavePrueba123' });
  const ajeno = await e.depositosRepositorio.crear({ usuario_id: otro.id, nombre: 'Ajeno', tipo: 'efectivo', saldo_inicial: 100, icono: 'cash-outline' });
  await assert.rejects(e.consultarDetalleDeposito(ajeno.id));
  await assert.rejects(e.consultarPaginaMovimientosDeposito(ajeno.id, { depositoIds: [ajeno.id] }));
  await e.cerrarSesion(); await assert.rejects(e.consultarPaginaMovimientosDeposito(id));
});

test('resumen derivado equivale al historial con cambio de mes, edición, eliminación y rollback',async t=>{
  const e=await preparar(t);
  await e.prepararDatosPrueba();
  const {usuario}=await e.obtenerSesionActual();assert.ok(usuario);
  const datos={usuario_id:usuario.id,tipo:'banco' as const,saldo_inicial:10000,icono:'cash-outline',fecha_creacion:'2020-01-01T00:00:00.000Z'};
  const a=await e.depositosRepositorio.crear({...datos,nombre:'Resumen origen'});
  const b=await e.depositosRepositorio.crear({...datos,nombre:'Resumen destino'});
  const corte='2026-11-30T18:15:00.000Z';
  const verificar=async ()=>{
    for(const deposito of [a,b]){
      const filas=e.base.prepare('SELECT categoria,tipo,monto,fecha_hora FROM movimientos WHERE deposito_id=?').all(deposito.id);
      const esperado=filas.filter(f=>Date.parse(String(f.fecha_hora))>=Date.parse(corte)).reduce((n,f)=>n+(f.tipo==='ingreso'?1:-1)*Number(f.monto),0);
      const resumen=await e.movimientosRepositorio.consultarResumenDeposito(deposito.id,corte);
      assert.equal(resumen.cantidad,filas.length);
      assert.equal(resumen.impactoMovimientos.toFixed(2),esperado.toFixed(2));
      assert.deepEqual(Array.from(resumen.categorias).sort(),[...new Set(filas.map(f=>f.categoria))].sort());
    }
  };
  for(const [id,fecha_hora,monto] of [['antes','2026-11-30T18:14:59.999Z',23.45],['justo','2026-12-01T00:00:00+05:45',67.89],['otro',corte,0.11]] as const){
    await e.movimientosRepositorio.crear({id,deposito_id:a.id,tipo:'ingreso',categoria:'sueldo',monto,descripcion:'Prueba',fecha_hora});
  }
  await verificar();
  e.base.exec('BEGIN');
  try{
    e.base.prepare("UPDATE movimientos SET deposito_id=?,categoria='otros',tipo='egreso',monto=9.25,fecha_hora=? WHERE id='antes'").run(b.id,corte);
    e.base.prepare("DELETE FROM movimientos WHERE id='justo'").run();
    await verificar();
  }finally{e.base.exec('ROLLBACK');}
  await verificar();
  e.base.exec("DELETE FROM movimientos WHERE id IN ('antes','justo','otro')");
  await verificar();
});
