import type { FiltrosDatosEstadistica } from '../utils/statisticsFilters';
import { obtenerSesionActual } from '../authentication/sessionService';
import { ErrorBaseDatos } from '../database/errors';
import { movimientosRepositorio } from '../database/repositories';
import { CATEGORIAS_EGRESO, CATEGORIAS_INGRESO } from '../constants/movimientos';

const TIPOS_ESTADISTICA = Object.freeze(['ingreso', 'egreso']);

function redondearMonto(monto: number|undefined) {
  const numero = Number(monto);
  if (!Number.isFinite(numero)) return 0;
  return Math.round((numero + Number.EPSILON) * 100) / 100;
}

function convertirRango(rango: {inicio:Date;fin:Date}) {
  if (!rango || !(rango.inicio instanceof Date) || !(rango.fin instanceof Date)) {
    throw new ErrorBaseDatos('integridad');
  }
  if (
    !Number.isFinite(rango.inicio.getTime())
    || !Number.isFinite(rango.fin.getTime())
    || rango.inicio >= rango.fin
  ) {
    throw new ErrorBaseDatos('integridad');
  }
  return { desde: rango.inicio.toISOString(), hasta: rango.fin.toISOString() };
}

function normalizarCategorias(filas: {categoria:string;total:number;cantidad:number}[]) {
  return filas.map((fila) => ({
    categoria: fila.categoria,
    total: redondearMonto(fila.total),
    cantidad: Number(fila.cantidad) || 0,
  }));
}

function validarTipo(tipo: string) {
  if (!TIPOS_ESTADISTICA.includes(tipo)) throw new ErrorBaseDatos('integridad');
}

async function obtenerUsuarioEstadisticas() {
  const { usuario } = await obtenerSesionActual();
  if (!usuario) throw new ErrorBaseDatos('consulta');
  return usuario;
}

interface ConsultaEstadisticas {
  tipo: string;
  rangoResumen: {inicio: Date; fin: Date};
  rangoColumnas: {inicio: Date; fin: Date};
  agrupacionColumnas: string;
  rangoMonto?: FiltrosDatosEstadistica;
}

async function leerResumen(usuario: string, tipo: string, rango: ReturnType<typeof convertirRango>, filtros: FiltrosDatosEstadistica) {
  const categorias = normalizarCategorias(await movimientosRepositorio.consultarResumenPorCategoria(
    usuario, tipo, rango.desde, rango.hasta, null, filtros,
  ));
  return {
    categorias,
    total: redondearMonto(categorias.reduce((suma, fila) => suma + fila.total, 0)),
    cantidad: categorias.reduce((suma, fila) => suma + fila.cantidad, 0),
  };
}

async function leerColumnas(usuario: string, tipo: string, rango: ReturnType<typeof convertirRango>, agrupacion: string, filtros: FiltrosDatosEstadistica) {
  const filas = await movimientosRepositorio.consultarAgrupacionPorPeriodo(
    usuario, tipo, rango.desde, rango.hasta, agrupacion, null, null, filtros,
  );
  return filas.map(fila => ({periodo: fila.periodo, categoria: fila.categoria, total: redondearMonto(fila.total)}));
}

// Una instancia por pantalla enfocada. Reutilizar solo el último período de cada gráfico.
export function crearConsultaEstadisticas() {
  let ultimoResumen: {clave: string; datos: Awaited<ReturnType<typeof leerResumen>>} | undefined;
  let ultimasColumnas: {clave: string; datos: Awaited<ReturnType<typeof leerColumnas>>} | undefined;
  let turno = 0;
  return async ({tipo, rangoResumen, rangoColumnas, agrupacionColumnas, rangoMonto = {}}: ConsultaEstadisticas) => {
    const solicitud = ++turno;
    validarTipo(tipo);
    if (!['dia', 'mes'].includes(agrupacionColumnas)) throw new ErrorBaseDatos('integridad');
    const mes = convertirRango(rangoResumen), periodo = convertirRango(rangoColumnas);
    const {id} = await obtenerUsuarioEstadisticas();
    const claveResumen = JSON.stringify([id, tipo, rangoMonto, mes]);
    const claveColumnas = JSON.stringify([id, tipo, rangoMonto, periodo, agrupacionColumnas]);
    const [resumen, columnas] = await Promise.all([
      ultimoResumen?.clave === claveResumen ? ultimoResumen.datos : leerResumen(id, tipo, mes, rangoMonto),
      ultimasColumnas?.clave === claveColumnas ? ultimasColumnas.datos : leerColumnas(id, tipo, periodo, agrupacionColumnas, rangoMonto),
    ]);
    if (solicitud === turno) {
      ultimoResumen = {clave: claveResumen, datos: resumen};
      ultimasColumnas = {clave: claveColumnas, datos: columnas};
    }
    return {resumen, columnas};
  };
}

export function cargarEstadisticas(consulta: ConsultaEstadisticas) {
  return crearConsultaEstadisticas()(consulta);
}

interface ConsultaCategoria {
  categoria: string;
  tipo: string;
  anio: number;
  mes: number;
  rangoMonto?: FiltrosDatosEstadistica;
}

async function prepararConsultaCategoria({ categoria, tipo, anio, mes, rangoMonto = {} }: ConsultaCategoria) {
  validarTipo(tipo);
  const catalogo = tipo === 'ingreso' ? CATEGORIAS_INGRESO : CATEGORIAS_EGRESO;
  if (
    typeof categoria !== 'string'
    || !catalogo.some((item) => item.id === categoria)
    || !Number.isInteger(anio)
    || anio < 1000
    || anio > 9999
    || !Number.isInteger(mes)
    || mes < 0
    || mes > 11
  ) {
    throw new ErrorBaseDatos('integridad');
  }

  const usuario = await obtenerUsuarioEstadisticas();
  const anioActual = new Date().getFullYear();
  const fechaCreacion = new Date(usuario.fecha_creacion);
  const anioCreacion = Number.isFinite(fechaCreacion.getTime())
    ? Math.min(fechaCreacion.getFullYear(), anioActual)
    : anioActual;
  const anioMinimoDisponible = Math.min(anioCreacion, anioActual - 1);
  const anioConsultado = Math.max(anioMinimoDisponible, Math.min(anio, anioActual));
  const consultarMes = (cursor?: { fecha_hora: string; id: string }) =>
    movimientosRepositorio.consultarDetalleMesCategoria(
      usuario.id, tipo, categoria,
      new Date(anioConsultado, mes, 1).toISOString(),
      new Date(anioConsultado, mes + 1, 1).toISOString(),
      null, rangoMonto, cursor,
    );
  return { usuario, anioConsultado, anioMinimoDisponible, consultarMes };
}

export async function cargarPaginaCategoriaEstadistica(consulta: ConsultaCategoria, cursor: { fecha_hora: string; id: string }) {
  const { consultarMes } = await prepararConsultaCategoria(consulta);
  const { movimientos, paginaCompleta } = await consultarMes(cursor);
  return { movimientos, paginaCompleta };
}

export async function cargarDetalleCategoriaEstadistica(consulta: ConsultaCategoria) {
  const { tipo, categoria, rangoMonto } = consulta;
  const { usuario, anioConsultado, anioMinimoDisponible, consultarMes } = await prepararConsultaCategoria(consulta);
  const inicioAnio = new Date(anioConsultado, 0, 1);
  const finAnio = new Date(anioConsultado + 1, 0, 1);
  const [filasEvolucion, detalleMes] = await Promise.all([
    movimientosRepositorio.consultarAgrupacionPorPeriodo(
      usuario.id,
      tipo,
      inicioAnio.toISOString(),
      finAnio.toISOString(),
      'mes',
      categoria, null, rangoMonto,
    ),
    consultarMes(),
  ]);
  const totalesMes = new Map(filasEvolucion.map((fila) => [
    Number(fila.periodo.slice(5, 7)) - 1,
    redondearMonto(fila.total),
  ]));
  const evolucion = Array.from({ length: 12 }, (_, indice) => ({
    mes: indice,
    total: totalesMes.get(indice) || 0,
  }));

  return {
    anio: anioConsultado,
    anioMinimoDisponible,
    evolucion,
    resumenMes: {
      total: redondearMonto(detalleMes.resumen?.total),
      cantidad: Number(detalleMes.resumen?.cantidad) || 0,
    },
    movimientos: detalleMes.movimientos,
    paginaCompleta: detalleMes.paginaCompleta,
  };
}
