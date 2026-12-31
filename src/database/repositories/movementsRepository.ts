import { validarRangoMontoEstadistica, type FiltrosDatosEstadistica } from '../../utils/statisticsFilters';
import type { Conexion, Tablas } from '../types';
import { ejecutarConManejoDeErrores, ErrorBaseDatos } from '../errors';
import { ejecutarLecturaConConexion } from '../connectionQueue';
import { ejecutarTransaccion } from '../transactions';
import { CATEGORIAS_EGRESO, CATEGORIAS_INGRESO } from '../../constants/movimientos';
import { ajustarSaldoActual } from './depositsRepository';
import { crearRepositorio } from './repositoryFactory';

const TIPOS_MOVIMIENTO = Object.freeze([
  'ingreso',
  'egreso',
  'transferencia_salida',
  'transferencia_entrada',
]);

const CATEGORIAS_INGRESO_VALIDAS = new Set(CATEGORIAS_INGRESO.map(({ id }) => id));
const CATEGORIAS_EGRESO_VALIDAS = new Set(CATEGORIAS_EGRESO.map(({ id }) => id));

function esCategoriaValida(tipo: string, categoria: string | null) {
  if (tipo === 'ingreso') {
    return CATEGORIAS_INGRESO_VALIDAS.has(categoria!);
  }
  if (tipo === 'egreso') {
    return CATEGORIAS_EGRESO_VALIDAS.has(categoria!);
  }
  return tipo.startsWith('transferencia_') && categoria === 'transferencias';
}

const repositorioBaseMovimientos = crearRepositorio({
  tabla: 'movimientos',
  campos: [
    'deposito_id',
    'categoria',
    'recurrencia_id',
    'transferencia_id',
    'tipo',
    'monto',
    'descripcion',
    'fecha_hora',
    'anulado',
    'fecha_eliminacion',
    'reversion_de_id',
    'fecha_creacion',
    'fecha_actualizacion',
  ],
  camposBusqueda: ['categoria', 'descripcion'],
  camposFiltrables: [
    'deposito_id',
    'categoria',
    'recurrencia_id',
    'transferencia_id',
    'tipo',
    'anulado',
    'reversion_de_id',
  ],
  camposOrdenables: ['fecha_hora', 'tipo', 'categoria', 'monto', 'fecha_creacion'],
  ordenPredeterminado: 'fecha_hora',
});

const EXPRESION_HORA_ISO = /^\d{4}-\d{2}-\d{2}T/;
const LIMITE_HISTORIAL = 50;

function validarListaIdentificadores(valor: unknown) {
  return Array.isArray(valor)
    && valor.every((identificador: unknown) => typeof identificador === 'string' && identificador.length > 0);
}

function validarMarcaTemporal(valor: unknown) {
  return typeof valor === 'string'
    && EXPRESION_HORA_ISO.test(valor)
    && Number.isFinite(Date.parse(valor));
}

function construirConsultaHistorial(usuarioId: string, filtros: import('../../types/forms').FiltrosHistorial, opciones: {limite?:number; cursor?:{fecha_hora:string;id:string}|null;agruparMeses?:boolean}, detalleDeposito = false) {
  if (
    typeof usuarioId !== 'string'
    || !usuarioId
    || !filtros
    || typeof filtros !== 'object'
    || Array.isArray(filtros)
    || !opciones
    || typeof opciones !== 'object'
    || Array.isArray(opciones)
  ) {
    throw new ErrorBaseDatos('integridad');
  }

  const clausulas = [
    'd.usuario_id = ?',
    detalleDeposito ? "m.tipo IN ('ingreso', 'egreso', 'transferencia_entrada', 'transferencia_salida')" : "m.tipo IN ('ingreso', 'egreso')",
  ];
  const parametros: import('expo-sqlite').SQLiteBindValue[] = [usuarioId];

  if (filtros.tipo !== undefined && filtros.tipo !== null && filtros.tipo !== 'todos') {
    if (!['ingreso', 'egreso'].includes(filtros.tipo)) {
      throw new ErrorBaseDatos('integridad');
    }
    if (detalleDeposito) {
      clausulas.push('m.tipo IN (?, ?)');
      parametros.push(filtros.tipo, filtros.tipo === 'ingreso' ? 'transferencia_entrada' : 'transferencia_salida');
    } else {
      clausulas.push('m.tipo = ?');
      parametros.push(filtros.tipo);
    }
  }

  if (filtros.categoriaIds !== undefined && filtros.categoriaIds !== null) {
    if (!validarListaIdentificadores(filtros.categoriaIds)) {
      throw new ErrorBaseDatos('integridad');
    }
    if (filtros.categoriaIds.length === 0) {
      clausulas.push('0 = 1');
    } else {
      clausulas.push(`m.categoria IN (${filtros.categoriaIds.map(() => '?').join(', ')})`);
      parametros.push(...filtros.categoriaIds);
    }
  }

  if (filtros.depositoIds !== undefined && filtros.depositoIds !== null) {
    if (!validarListaIdentificadores(filtros.depositoIds)) {
      throw new ErrorBaseDatos('integridad');
    }
    if (filtros.depositoIds.length === 0) {
      clausulas.push('0 = 1');
    } else {
      clausulas.push(`m.deposito_id IN (${filtros.depositoIds.map(() => '?').join(', ')})`);
      parametros.push(...filtros.depositoIds);
    }
  }

  if (filtros.desde !== undefined && filtros.desde !== null) {
    if (!validarMarcaTemporal(filtros.desde)) throw new ErrorBaseDatos('integridad');
    clausulas.push('m.fecha_hora >= ?');
    parametros.push(filtros.desde);
  }

  if (filtros.hasta !== undefined && filtros.hasta !== null) {
    if (!validarMarcaTemporal(filtros.hasta)) throw new ErrorBaseDatos('integridad');
    clausulas.push('m.fecha_hora < ?');
    parametros.push(filtros.hasta);
  }

  if (
    filtros.desde !== undefined
    && filtros.desde !== null
    && filtros.hasta !== undefined
    && filtros.hasta !== null
    && Date.parse(filtros.desde) >= Date.parse(filtros.hasta)
  ) {
    throw new ErrorBaseDatos('integridad');
  }

  if (filtros.montoMinimo !== undefined && filtros.montoMinimo !== null) {
    const minimo = Number(filtros.montoMinimo);
    if (!Number.isFinite(minimo) || minimo < 0) throw new ErrorBaseDatos('integridad');
    clausulas.push('m.monto >= ?');
    parametros.push(minimo);
  }

  if (filtros.montoMaximo !== undefined && filtros.montoMaximo !== null) {
    const maximo = Number(filtros.montoMaximo);
    if (!Number.isFinite(maximo) || maximo < 0) throw new ErrorBaseDatos('integridad');
    clausulas.push('m.monto <= ?');
    parametros.push(maximo);
  }

  if (
    filtros.montoMinimo !== undefined
    && filtros.montoMinimo !== null
    && filtros.montoMaximo !== undefined
    && filtros.montoMaximo !== null
    && Number(filtros.montoMinimo) > Number(filtros.montoMaximo)
  ) {
    throw new ErrorBaseDatos('integridad');
  }

  if (filtros.busqueda !== undefined && filtros.busqueda !== null) {
    if (typeof filtros.busqueda !== 'string') throw new ErrorBaseDatos('integridad');
    const termino = filtros.busqueda.trim();
    if (termino) {
      let expresion = 'm.descripcion';
      if (detalleDeposito) {
        const categorias = [...new Map([...CATEGORIAS_EGRESO, ...CATEGORIAS_INGRESO].map(c => [c.id, c])).values()];
        expresion = `m.descripcion || ' ' || CASE m.categoria ${categorias.map(() => 'WHEN ? THEN ?').join(' ')} ELSE '' END || ' ' || m.categoria`;
        parametros.push(...categorias.flatMap(c => [c.id, c.nombre.toLocaleLowerCase('es-AR')]));
        for (const letra of 'ÁÉÍÓÚÜÑ') expresion = `REPLACE(${expresion}, '${letra}', '${letra.toLocaleLowerCase('es-AR')}')`;
      }
      clausulas.push(`LOWER(${expresion}) LIKE ? ESCAPE '!'`);
      const terminoEscapado = termino
        .toLocaleLowerCase()
        .replace(/!/g, '!!')
        .replace(/%/g, '!%')
        .replace(/_/g, '!_');
      parametros.push(`%${terminoEscapado}%`);
    }
  }

  if (opciones.agruparMeses) return {
    sql: `SELECT strftime('%Y-%m', m.fecha_hora, 'localtime') AS mes, COUNT(*) AS cantidad
      FROM movimientos m INNER JOIN depositos d ON d.id = m.deposito_id
      WHERE ${clausulas.join(' AND ')} AND julianday(m.fecha_hora) IS NOT NULL
      GROUP BY mes ORDER BY mes DESC`, parametros,
  };
  const limite = opciones.limite === undefined ? LIMITE_HISTORIAL : Number(opciones.limite);
  if (!Number.isInteger(limite) || limite < 1 || limite > 100) {
    throw new ErrorBaseDatos('consulta');
  }

  const cursor = opciones.cursor;
  if (cursor !== undefined && cursor !== null) {
    if (
      !cursor
      || typeof cursor !== 'object'
      || !validarMarcaTemporal(cursor.fecha_hora)
      || typeof cursor.id !== 'string'
      || !cursor.id
    ) {
      throw new ErrorBaseDatos('integridad');
    }
    clausulas.push('(m.fecha_hora, m.id) < (?, ?)');
    parametros.push(cursor.fecha_hora, cursor.id);
  }

  parametros.push(limite);
  return {
    sql: `SELECT m.*, d.nombre AS deposito_nombre, d.tipo AS deposito_tipo,
                 d.icono AS deposito_icono, d.color AS deposito_color,
                 r.frecuencia AS frecuencia,
                 CASE WHEN r.id IS NULL THEN 0 ELSE 1 END AS recurrente
          FROM movimientos m
          INNER JOIN depositos d ON d.id = m.deposito_id
          LEFT JOIN recurrencias r ON r.id = m.recurrencia_id
          WHERE ${clausulas.join(' AND ')}
          ORDER BY m.fecha_hora DESC, m.id DESC
          LIMIT ?;`,
    parametros,
  };
}

async function consultarHistorial(usuarioId: string, filtros: import('../../types/forms').FiltrosHistorial = {}, opciones: {limite?:number; cursor?:{fecha_hora:string;id:string}|null} = {}, conexion: Conexion | null = null) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion((baseDatos) => {
    const consulta = construirConsultaHistorial(usuarioId, filtros, opciones);
    return baseDatos.getAllAsync<Tablas['movimientos'] & { deposito_nombre: string }>(consulta.sql, consulta.parametros);
  }, conexion));
}

async function consultarPaginaDeposito(usuarioId: string, depositoId: string, filtros: import('../../types/forms').FiltrosHistorial = {}, cursor: {fecha_hora:string;id:string}|null = null) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion(baseDatos => {
    const consulta = construirConsultaHistorial(usuarioId, { ...filtros, depositoIds: [depositoId] }, { limite: 50, cursor }, true);
    return baseDatos.getAllAsync<import('../types').MovimientoHistorial>(consulta.sql, consulta.parametros);
  }));
}

async function consultarMesesHistorial(usuarioId: string, filtros: import('../../types/forms').FiltrosHistorial = {}, detalleDeposito = false) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion(baseDatos => {
    const consulta = construirConsultaHistorial(usuarioId, filtros, { agruparMeses: true }, detalleDeposito);
    return baseDatos.getAllAsync<import('../../types/forms').MesHistorial>(consulta.sql, consulta.parametros);
  }));
}

async function consultarResumenDeposito(depositoId: string, inicioMes: string) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion(async baseDatos => {
    const ajustes = await baseDatos.getFirstAsync<{ impacto: number; disponible: number }>(`
      SELECT COALESCE(SUM(saldo_informado - saldo_anterior), 0) AS impacto,
        EXISTS(SELECT 1 FROM sqlite_master WHERE type='table' AND name='resumen_impactos_local') AS disponible
      FROM historial_saldos_deposito WHERE deposito_id = ? AND julianday(fecha_hora) >= julianday(?)`, [depositoId, inicioMes]);
    const impactoAjustes = Number(ajustes?.impacto || 0);
    // Los bloques UTC de 15 minutos admiten cambios de zona y de horario de verano.
    if (ajustes?.disponible && Date.parse(inicioMes) % 900000 === 0) {
      const categorias = await baseDatos.getAllAsync<{categoria:string; cantidad:number}>(
        'SELECT categoria,cantidad FROM resumen_categorias_local WHERE deposito_id=?', [depositoId]);
      const mes = await baseDatos.getFirstAsync<{impacto:number}>(`
        SELECT COALESCE(SUM(centavos),0)/100.0 AS impacto FROM resumen_impactos_local
        WHERE deposito_id=? AND bloque>=CAST(round(julianday(?)*86400000) AS INTEGER)/900000`, [depositoId,inicioMes]);
      return {cantidad:categorias.reduce((total,fila)=>total+fila.cantidad,0),
        categorias:categorias.map(fila=>fila.categoria), impactoMovimientos:mes?.impacto ?? 0, impactoAjustes};
    }
    // Copias de desarrollo anteriores o un corte que divide un bloque.
    const resumen = await baseDatos.getFirstAsync<{ cantidad: number; impacto: number }>(`
      SELECT COUNT(*) AS cantidad, COALESCE(SUM(CASE WHEN julianday(fecha_hora) >= julianday(?)
        THEN CASE WHEN tipo IN ('ingreso', 'transferencia_entrada') THEN monto ELSE -monto END ELSE 0 END), 0) AS impacto
      FROM movimientos WHERE deposito_id = ?`, [inicioMes, depositoId]);
    const categorias = await baseDatos.getAllAsync<{ categoria: string }>(
      'SELECT DISTINCT categoria FROM movimientos WHERE deposito_id = ?', [depositoId]);
    return { cantidad: Number(resumen?.cantidad || 0), impactoMovimientos: Number(resumen?.impacto || 0),
      impactoAjustes, categorias: categorias.map(fila => fila.categoria) };
  }));
}

async function consultarDepositosHistorial(usuarioId: string, conexion: Conexion | null = null) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion((baseDatos) => {
    if (typeof usuarioId !== 'string' || !usuarioId) {
      throw new ErrorBaseDatos('integridad');
    }

    return baseDatos.getAllAsync<Pick<Tablas['depositos'], 'id' | 'nombre' | 'tipo' | 'icono' | 'color'>>(
      `SELECT d.id, d.nombre, d.tipo, d.icono, d.color
       FROM depositos d
       WHERE d.usuario_id = ? AND EXISTS (
         SELECT 1 FROM movimientos m
         WHERE m.deposito_id = d.id AND m.tipo IN ('ingreso', 'egreso')
       )
       ORDER BY d.nombre COLLATE NOCASE ASC, d.id ASC;`,
      [usuarioId],
    );
  }, conexion));
}

async function consultarOpcionesHistorial(usuarioId: string, conexion: Conexion | null = null) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion(async (baseDatos) => {
    if (typeof usuarioId !== 'string' || !usuarioId) {
      throw new ErrorBaseDatos('integridad');
    }

    const cantidad = await baseDatos.getFirstAsync<{cantidad:number}>(
      `SELECT COUNT(*) AS cantidad
       FROM movimientos m
       INNER JOIN depositos d ON d.id = m.deposito_id
       WHERE d.usuario_id = ?
         AND m.tipo IN ('ingreso', 'egreso');`,
      [usuarioId],
    );
    const categorias = await baseDatos.getAllAsync<Pick<Tablas['movimientos'], 'tipo'|'categoria'>>(
      `SELECT DISTINCT m.tipo, m.categoria
       FROM movimientos m
       INNER JOIN depositos d ON d.id = m.deposito_id
       WHERE d.usuario_id = ?
         AND m.tipo IN ('ingreso', 'egreso')
       ORDER BY m.tipo ASC, m.categoria ASC;`,
      [usuarioId],
    );
    const depositos = await consultarDepositosHistorial(usuarioId, baseDatos);

    return {
      cantidad: Number(cantidad?.cantidad || 0),
      categorias,
      depositos,
    };
  }, conexion));
}

async function consultarHistorialPorId(usuarioId: string, movimientoId: string, conexion: Conexion | null = null) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion((baseDatos) => {
    if (
      typeof usuarioId !== 'string'
      || !usuarioId
      || typeof movimientoId !== 'string'
      || !movimientoId
    ) {
      throw new ErrorBaseDatos('integridad');
    }

    return baseDatos.getFirstAsync<import('../types').MovimientoHistorial>(
      `SELECT m.*, d.nombre AS deposito_nombre, d.tipo AS deposito_tipo,
              d.icono AS deposito_icono, d.color AS deposito_color,
              r.frecuencia AS frecuencia,
              CASE WHEN r.id IS NULL THEN 0 ELSE 1 END AS recurrente
       FROM movimientos m
       INNER JOIN depositos d ON d.id = m.deposito_id
       LEFT JOIN recurrencias r ON r.id = m.recurrencia_id
       WHERE m.id = ?
         AND d.usuario_id = ?
         AND m.tipo IN ('ingreso', 'egreso')
       LIMIT 1;`,
      [movimientoId, usuarioId],
    );
  }, conexion));
}

function construirFiltrosEstadistica(usuarioId: string, tipo: string, desde: string, hasta: string, categoria: string | null = null, rangoMonto: FiltrosDatosEstadistica = {}) {
  if (
    typeof usuarioId !== 'string'
    || !usuarioId
    || !['ingreso', 'egreso'].includes(tipo)
    || !validarMarcaTemporal(desde)
    || !validarMarcaTemporal(hasta)
    || Date.parse(desde) >= Date.parse(hasta)
    || (categoria !== null && (typeof categoria !== 'string' || !categoria))
    || !validarRangoMontoEstadistica(rangoMonto)
  ) {
    throw new ErrorBaseDatos('integridad');
  }

  const filtros: { clausula: string; parametros: (string | number)[] } = {
    clausula: `d.usuario_id = ? AND m.tipo = ? AND m.anulado = 0 AND m.reversion_de_id IS NULL
      AND NOT EXISTS (SELECT 1 FROM movimientos correccion WHERE correccion.reversion_de_id=m.id)
      AND m.fecha_hora >= ? AND m.fecha_hora < ?${categoria === null ? '' : ' AND m.categoria = ?'}`,
    parametros: categoria === null
      ? [usuarioId, tipo, desde, hasta]
      : [usuarioId, tipo, desde, hasta, categoria],
  };
  if (rangoMonto.minimo !== undefined) { filtros.clausula += ' AND m.monto >= ?'; filtros.parametros.push(rangoMonto.minimo); }
  if (rangoMonto.maximo !== undefined) { filtros.clausula += ' AND m.monto <= ?'; filtros.parametros.push(rangoMonto.maximo); }
  if (rangoMonto.busqueda !== undefined) {
    if (typeof rangoMonto.busqueda !== 'string') throw new ErrorBaseDatos('integridad');
    const termino = rangoMonto.busqueda.trim().toLocaleLowerCase().replace(/!/g, '!!').replace(/%/g, '!%').replace(/_/g, '!_');
    if (termino) { filtros.clausula += " AND LOWER(m.descripcion) LIKE ? ESCAPE '!'"; filtros.parametros.push('%' + termino + '%'); }
  }
  if (rangoMonto.depositos !== undefined) {
    if (!Array.isArray(rangoMonto.depositos) || rangoMonto.depositos.some(id => typeof id !== 'string' || !id)) throw new ErrorBaseDatos('integridad');
    if (!rangoMonto.depositos.length) filtros.clausula += ' AND 1 = 0';
    else { filtros.clausula += ' AND m.deposito_id IN (' + rangoMonto.depositos.map(() => '?').join(',') + ')'; filtros.parametros.push(...rangoMonto.depositos); }
  }
  return filtros;
}

async function consultarResumenPorCategoria(usuarioId: string, tipo: string, desde: string, hasta: string, conexion: Conexion | null = null, rangoMonto: FiltrosDatosEstadistica = {}) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion((baseDatos) => {
    const filtros = construirFiltrosEstadistica(usuarioId, tipo, desde, hasta, null, rangoMonto);
    return baseDatos.getAllAsync<{categoria:string;total:number;cantidad:number}>(
      `SELECT m.categoria AS categoria,
              ROUND(SUM(m.monto), 2) AS total,
              COUNT(m.id) AS cantidad
       FROM movimientos m
       INNER JOIN depositos d ON d.id = m.deposito_id
       WHERE ${filtros.clausula}
       GROUP BY m.categoria
       ORDER BY total DESC, m.categoria ASC;`,
      filtros.parametros,
    );
  }, conexion));
}

async function consultarAgrupacionPorPeriodo(
  usuarioId: string,
  tipo: string,
  desde: string,
  hasta: string,
  agrupacion: string,
  categoria: string | null = null,
  conexion: Conexion | null = null,
  rangoMonto: FiltrosDatosEstadistica = {},
) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion((baseDatos) => {
    if (!['dia', 'mes'].includes(agrupacion)) throw new ErrorBaseDatos('integridad');
    const filtros = construirFiltrosEstadistica(usuarioId, tipo, desde, hasta, categoria, rangoMonto);
    const expresionPeriodo = agrupacion === 'dia'
      ? "strftime('%Y-%m-%d', m.fecha_hora, 'localtime')"
      : "strftime('%Y-%m', m.fecha_hora, 'localtime')";

    return baseDatos.getAllAsync<{periodo:string;categoria:string;total:number}>(
      `SELECT ${expresionPeriodo} AS periodo,
              m.categoria AS categoria,
              ROUND(SUM(m.monto), 2) AS total
       FROM movimientos m
       INNER JOIN depositos d ON d.id = m.deposito_id
       WHERE ${filtros.clausula}
       GROUP BY periodo, m.categoria
       ORDER BY periodo ASC, m.categoria ASC;`,
      filtros.parametros,
    );
  }, conexion));
}

async function consultarDetalleMesCategoria(
  usuarioId: string,
  tipo: string,
  categoria: string | null,
  desde: string,
  hasta: string,
  conexion: Conexion | null = null,
  rangoMonto: FiltrosDatosEstadistica = {},
  cursor?: { fecha_hora: string; id: string },
) {
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion(async (baseDatos) => {
    const filtros = construirFiltrosEstadistica(usuarioId, tipo, desde, hasta, categoria, rangoMonto);
    const resumen = cursor ? null : await baseDatos.getFirstAsync<{total:number;cantidad:number}>(
      `SELECT ROUND(COALESCE(SUM(m.monto), 0), 2) AS total,
              COUNT(m.id) AS cantidad
       FROM movimientos m
       INNER JOIN depositos d ON d.id = m.deposito_id
       WHERE ${filtros.clausula};`,
      filtros.parametros,
    );
    if (cursor) {
      if (!validarMarcaTemporal(cursor.fecha_hora) || typeof cursor.id !== 'string' || !cursor.id) {
        throw new ErrorBaseDatos('integridad');
      }
      filtros.clausula += ' AND (m.fecha_hora, m.id) < (?, ?)';
      filtros.parametros.push(cursor.fecha_hora, cursor.id);
    }
    const movimientos = await baseDatos.getAllAsync<import('../types').MovimientoHistorial>(
      `SELECT m.*, d.nombre AS deposito_nombre, d.tipo AS deposito_tipo,
              d.icono AS deposito_icono, d.color AS deposito_color,
              r.frecuencia AS frecuencia,
              CASE WHEN r.id IS NULL THEN 0 ELSE 1 END AS recurrente
       FROM movimientos m
       INNER JOIN depositos d ON d.id = m.deposito_id
       LEFT JOIN recurrencias r ON r.id = m.recurrencia_id
       WHERE ${filtros.clausula}
       ORDER BY m.fecha_hora DESC, m.id DESC LIMIT ?;`,
      [...filtros.parametros, LIMITE_HISTORIAL],
    );

    return { resumen, movimientos, paginaCompleta: movimientos.length === LIMITE_HISTORIAL };
  }, conexion));
}

function obtenerMarcaTemporal(fecha: string | Date | undefined) {
  const marcaTemporal = typeof fecha === 'string' ? Date.parse(fecha) : NaN;
  if (!Number.isFinite(marcaTemporal)) {
    throw new ErrorBaseDatos('integridad');
  }
  return marcaTemporal;
}

async function consultarFechaCreacionDeposito(depositoId: string, conexion: Conexion) {
  const deposito = await conexion.getFirstAsync<Pick<Tablas['depositos'], 'fecha_creacion'>>(
    'SELECT fecha_creacion FROM depositos WHERE id = ?;',
    [depositoId],
  );
  if (!deposito) {
    throw new ErrorBaseDatos('integridad');
  }
  obtenerMarcaTemporal(deposito.fecha_creacion);
  return deposito.fecha_creacion;
}

async function consultarFechaMovimientoEfectiva(movimiento: import('../types').Movimiento, conexion: Conexion) {
  if (movimiento.reversion_de_id) {
    const movimientoOriginal = await conexion.getFirstAsync<Pick<Tablas['movimientos'], 'fecha_hora'>>(
      'SELECT fecha_hora FROM movimientos WHERE id = ?;',
      [movimiento.reversion_de_id],
    );
    if (!movimientoOriginal) {
      throw new ErrorBaseDatos('integridad');
    }
    return movimientoOriginal.fecha_hora;
  }

  if (movimiento.transferencia_id) {
    const transferencia = await conexion.getFirstAsync<Pick<Tablas['transferencias'], 'reversion_de_id'>>(
      'SELECT reversion_de_id FROM transferencias WHERE id = ?;',
      [movimiento.transferencia_id],
    );
    if (!transferencia) {
      throw new ErrorBaseDatos('integridad');
    }
    if (transferencia.reversion_de_id) {
      const transferenciaOriginal = await conexion.getFirstAsync<Pick<Tablas['transferencias'], 'fecha_hora'>>(
        'SELECT fecha_hora FROM transferencias WHERE id = ?;',
        [transferencia.reversion_de_id],
      );
      if (!transferenciaOriginal) {
        throw new ErrorBaseDatos('integridad');
      }
      return transferenciaOriginal.fecha_hora;
    }
  }

  return movimiento.fecha_hora;
}

function calcularImpactoSaldo(
  movimiento: import('../types').Movimiento,
  fechaCreacionDeposito: string | undefined,
  fechaMovimientoEfectiva: string | undefined,
) {
  if (Number(movimiento.anulado) === 1) {
    return 0;
  }

  const monto = Number(movimiento.monto);
  if (!Number.isFinite(monto) || monto <= 0) {
    throw new ErrorBaseDatos('integridad');
  }

  if (
    obtenerMarcaTemporal(fechaMovimientoEfectiva) <
    obtenerMarcaTemporal(fechaCreacionDeposito)
  ) {
    return 0;
  }

  if (movimiento.tipo === 'ingreso' || movimiento.tipo === 'transferencia_entrada') {
    return monto;
  }
  if (movimiento.tipo === 'egreso' || movimiento.tipo === 'transferencia_salida') {
    return -monto;
  }

  throw new ErrorBaseDatos('integridad');
}

function ejecutarEnTransaccion<Resultado>(operacion: (conexion: Conexion) => Promise<Resultado>, conexion: Conexion | null): Promise<Resultado> {
  return conexion ? operacion(conexion) : ejecutarTransaccion(operacion);
}

async function crearEnTransaccion(datos: Partial<import('../types').Movimiento>, conexion: Conexion) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new ErrorBaseDatos('integridad');
  }

  const monto = Number(datos.monto);
  if (
    !Number.isFinite(monto) ||
    monto <= 0 ||
    !TIPOS_MOVIMIENTO.includes(datos.tipo!) ||
    !esCategoriaValida(datos.tipo!, datos.categoria!)
  ) {
    throw new ErrorBaseDatos('integridad');
  }

  const movimiento = await repositorioBaseMovimientos.crear({ ...datos, monto }, conexion);
  const fechaCreacionDeposito = await consultarFechaCreacionDeposito(
    movimiento.deposito_id,
    conexion,
  );
  const fechaMovimientoEfectiva = await consultarFechaMovimientoEfectiva(
    movimiento,
    conexion,
  );
  await ajustarSaldoActual(
    movimiento.deposito_id,
    calcularImpactoSaldo(movimiento, fechaCreacionDeposito, fechaMovimientoEfectiva),
    conexion,
  );
  return movimiento;
}

async function crear(datos: Partial<import('../types').Movimiento>, conexion: Conexion | null = null) {
  return ejecutarConManejoDeErrores('escritura', () =>
    ejecutarEnTransaccion((baseDatos) => crearEnTransaccion(datos, baseDatos), conexion),
  );
}

async function actualizar(id: string, cambios: Partial<import('../types').Movimiento>, conexion: Conexion | null = null) {
  return ejecutarConManejoDeErrores('escritura', async () => {
    if (!cambios || typeof cambios !== 'object' || Array.isArray(cambios)) {
      throw new ErrorBaseDatos('integridad');
    }
    if (
      Object.prototype.hasOwnProperty.call(cambios, 'anulado') ||
      Object.prototype.hasOwnProperty.call(cambios, 'fecha_eliminacion') ||
      Object.prototype.hasOwnProperty.call(cambios, 'recurrencia_id') ||
      Object.prototype.hasOwnProperty.call(cambios, 'transferencia_id') ||
      Object.prototype.hasOwnProperty.call(cambios, 'reversion_de_id')
    ) {
      throw new ErrorBaseDatos('integridad');
    }

    return ejecutarEnTransaccion(async (baseDatos) => {
      const movimientoAnterior = await repositorioBaseMovimientos.consultarPorId(id, baseDatos);
      if (!movimientoAnterior) {
        return null;
      }
      if (movimientoAnterior.fecha_eliminacion || movimientoAnterior.anulado || movimientoAnterior.transferencia_id || movimientoAnterior.reversion_de_id) {
        throw new ErrorBaseDatos('integridad');
      }

      const reversoExistente = await baseDatos.getFirstAsync<Pick<Tablas['movimientos'], 'id'>>(
        'SELECT id FROM movimientos WHERE reversion_de_id = ?;',
        [id],
      );
      if (reversoExistente) {
        throw new ErrorBaseDatos('integridad');
      }

      const datosActualizados = { ...cambios };
      if (datosActualizados.monto !== undefined) {
        datosActualizados.monto = Number(datosActualizados.monto);
        if (!Number.isFinite(datosActualizados.monto) || datosActualizados.monto <= 0) {
          throw new ErrorBaseDatos('integridad');
        }
      }
      if (datosActualizados.tipo !== undefined && !TIPOS_MOVIMIENTO.includes(datosActualizados.tipo)) {
        throw new ErrorBaseDatos('integridad');
      }
      if (datosActualizados.tipo?.startsWith('transferencia_')) {
        throw new ErrorBaseDatos('integridad');
      }
      const tipoNuevo = datosActualizados.tipo === undefined
        ? movimientoAnterior.tipo
        : datosActualizados.tipo;
      const categoriaNueva = datosActualizados.categoria === undefined
        ? movimientoAnterior.categoria
        : datosActualizados.categoria;
      if (!esCategoriaValida(tipoNuevo, categoriaNueva)) {
        throw new ErrorBaseDatos('integridad');
      }

      const movimientoActualizado = await repositorioBaseMovimientos.actualizar(
        id,
        datosActualizados,
        baseDatos,
      );
      if (!movimientoActualizado) {
        return null;
      }

      const fechaCreacionDepositoAnterior = await consultarFechaCreacionDeposito(
        movimientoAnterior.deposito_id,
        baseDatos,
      );
      const fechaCreacionDepositoActualizado = await consultarFechaCreacionDeposito(
        movimientoActualizado.deposito_id,
        baseDatos,
      );

      await ajustarSaldoActual(
        movimientoAnterior.deposito_id,
        -calcularImpactoSaldo(
          movimientoAnterior,
          fechaCreacionDepositoAnterior,
          movimientoAnterior.fecha_hora,
        ),
        baseDatos,
      );
      await ajustarSaldoActual(
        movimientoActualizado.deposito_id,
        calcularImpactoSaldo(
          movimientoActualizado,
          fechaCreacionDepositoActualizado,
          movimientoActualizado.fecha_hora,
        ),
        baseDatos,
      );
      return movimientoActualizado;
    }, conexion);
  });
}

async function eliminar(id: string, conexion: Conexion | null = null) {
  return ejecutarConManejoDeErrores('escritura', async () =>
    ejecutarEnTransaccion(async (baseDatos) => {
      const movimiento = await repositorioBaseMovimientos.consultarPorId(id, baseDatos);
      if (!movimiento) {
        return false;
      }
      if (Number(movimiento.anulado) === 1 || movimiento.fecha_eliminacion) return true;
      if (movimiento.transferencia_id) {
        throw new ErrorBaseDatos('integridad');
      }

      const reversoExistente = await baseDatos.getFirstAsync<Pick<Tablas['movimientos'], 'id'>>(
        'SELECT id FROM movimientos WHERE reversion_de_id = ?;',
        [id],
      );
      if (reversoExistente) {
        return false;
      }

      if (movimiento.reversion_de_id) throw new ErrorBaseDatos('integridad');
      await repositorioBaseMovimientos.actualizar(id, {fecha_eliminacion: new Date().toISOString()}, baseDatos);
      await crearEnTransaccion({
        deposito_id: movimiento.deposito_id, tipo: movimiento.tipo==='ingreso'?'egreso':'ingreso',
        categoria: movimiento.tipo==='ingreso'?'otros_gastos':'otros_ingresos',monto:movimiento.monto,
        descripcion:'Corrección por eliminación: '+movimiento.descripcion,
        fecha_hora:new Date().toISOString(),reversion_de_id:id,
      },baseDatos);

      return true;
    }, conexion),
  );
}

async function consultarSaldoCierreAnterior(usuarioId: string, inicioMes: string) {
  if (!usuarioId || !validarMarcaTemporal(inicioMes)) throw new ErrorBaseDatos('integridad');
  return ejecutarConManejoDeErrores('consulta', () => ejecutarLecturaConConexion(async conexion => {
    const fila = await conexion.getFirstAsync<{ saldo: number | null }>(`
      SELECT ROUND(SUM(d.saldo_actual - COALESCE((
        SELECT SUM(CASE WHEN m.tipo IN ('ingreso', 'transferencia_entrada') THEN m.monto ELSE -m.monto END)
        FROM movimientos m
        LEFT JOIN movimientos original ON original.id = m.reversion_de_id
        LEFT JOIN transferencias t ON t.id = m.transferencia_id
        LEFT JOIN transferencias transferencia_original ON transferencia_original.id = t.reversion_de_id
        WHERE m.deposito_id = d.id AND m.anulado = 0
          AND julianday(m.fecha_hora) >= julianday(?)
          AND julianday(COALESCE(original.fecha_hora, transferencia_original.fecha_hora, m.fecha_hora)) >= julianday(d.fecha_creacion)
      ), 0) - COALESCE((
        SELECT SUM(h.saldo_informado - h.saldo_anterior)
        FROM historial_saldos_deposito h WHERE h.deposito_id = d.id
          AND julianday(h.fecha_hora) >= julianday(?)
      ), 0)), 2) AS saldo
      FROM depositos d
      WHERE d.usuario_id = ? AND d.activo = 1 AND julianday(d.fecha_creacion) < julianday(?);
    `, [inicioMes, inicioMes, usuarioId, inicioMes]);
    return fila?.saldo ?? null;
  }));
}

export const movimientosRepositorio = Object.freeze({
  ...repositorioBaseMovimientos,
  consultarHistorial,
  consultarPaginaDeposito,
  consultarMesesHistorial,
  consultarResumenDeposito,
  consultarSaldoCierreAnterior,
  consultarDepositosHistorial,
  consultarOpcionesHistorial,
  consultarHistorialPorId,
  consultarResumenPorCategoria,
  consultarAgrupacionPorPeriodo,
  consultarDetalleMesCategoria,
  crear,
  actualizar,
  eliminar,
});
