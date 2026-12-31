import { FILTRO_REVISION_MP, ORDEN_REVISION_MP } from '../database/migrations/001_initialSchema';
import type { Conexion } from '../database/types';
import { ejecutarLecturaConConexion } from '../database/connectionQueue';
import { resultadoPendienteMp, resultadoVisibleMp, type OperacionMp } from './types';

// Reutiliza la clave primaria (usuario_id, clave) y el borrado por cuenta.
export const MARCA_OPERACIONES = '{"porId":true}';

export async function leerOperaciones(c: Conexion, usuario: string, ids?: string[]) {
  if (ids && !ids.length) return [];
  const filas = await c.getAllAsync<{datos: string}>(
    ids ? `SELECT datos FROM integraciones_locales WHERE usuario_id=?
      AND clave IN (SELECT 'mp:op:' || value FROM json_each(?))`
      : "SELECT datos FROM integraciones_locales WHERE usuario_id=? AND clave GLOB 'mp:op:*' ORDER BY rowid",
    ids ? [usuario, JSON.stringify(ids)] : [usuario],
  );
  return filas.map(fila => JSON.parse(fila.datos) as OperacionMp);
}

function contar(operaciones: OperacionMp[]) {
  const totales = {obtenidos: 0, ignorados: 0, pendientes: 0, filas: operaciones.length, pendientesDeposito: 0};
  for (const op of operaciones) {
    if (resultadoVisibleMp(op)) {
      totales.obtenidos++;
      if (!op.revisionPendiente && op.decision === 'ignorado') totales.ignorados++;
    }
    if (resultadoPendienteMp(op)) totales.pendientes++;
    if (op.decision === 'pendiente' || op.revisionPendiente) totales.pendientesDeposito++;
  }
  return totales;
}

export function leerConteosMp(usuario: string, conexion?: Conexion) {
  return ejecutarLecturaConConexion(async c => {
    const fila = await c.getFirstAsync<{datos: string; conteos: string | null}>(
      `SELECT m.datos, t.datos AS conteos FROM integraciones_locales m
       LEFT JOIN integraciones_locales t ON t.usuario_id=m.usuario_id AND t.clave='mp:conteos'
       WHERE m.usuario_id=? AND m.clave='mp:operaciones'`, [usuario]);
    if (!fila) return contar([]);
    if (fila.datos !== MARCA_OPERACIONES) return contar(JSON.parse(fila.datos));
    const totales = fila.conteos ? JSON.parse(fila.conteos) as ReturnType<typeof contar> : null;
    if (!totales) return contar(await leerOperaciones(c, usuario));
    if (totales.ignorados == null) {
      // Las copias de la etapa 10 solo guardaban el total y los pendientes.
      const fila = await c.getFirstAsync<{cantidad:number}>(`SELECT count(*) AS cantidad FROM integraciones_locales
        WHERE usuario_id=? AND substr(clave,1,6)='mp:op:' AND ${FILTRO_REVISION_MP}='ignorado'`, [usuario]);
      totales.ignorados = fila?.cantidad ?? 0;
    }
    return totales;
  }, conexion);
}

async function escribirConteos(c: Conexion, usuario: string, totales: ReturnType<typeof contar>) {
  await c.runAsync(`INSERT INTO integraciones_locales(usuario_id,clave,datos) VALUES(?,'mp:conteos',?)
    ON CONFLICT(usuario_id,clave) DO UPDATE SET datos=excluded.datos`, [usuario, JSON.stringify(totales)]);
}

export async function guardarOperaciones(c: Conexion, usuario: string, operaciones: OperacionMp[], retiradas: string[] = []) {
  if (!operaciones.length && !retiradas.length) return;
  const totales = await leerConteosMp(usuario, c);
  const anteriores = contar(await leerOperaciones(c, usuario, [...retiradas, ...operaciones.map(op => op.id)]));
  const nuevas = contar(operaciones);
  for (const campo of ['obtenidos','ignorados','pendientes','filas','pendientesDeposito'] as const) {
    totales[campo] += nuevas[campo] - anteriores[campo];
  }
  await escribirFilas(c, usuario, operaciones, retiradas);
  await escribirConteos(c, usuario, totales);
}

async function escribirFilas(c: Conexion, usuario: string, operaciones: OperacionMp[], retiradas: string[]) {
  if (retiradas.length) {
    await c.runAsync(`DELETE FROM integraciones_locales WHERE usuario_id=?
      AND clave IN (SELECT 'mp:op:' || value FROM json_each(?))`, [usuario, JSON.stringify(retiradas)]);
  }
  // Agrupar los parámetros evita un viaje al adaptador nativo por pago.
  for (let i = 0; i < operaciones.length; i += 200) {
    await c.runAsync(`INSERT INTO integraciones_locales(usuario_id,clave,datos)
      SELECT ?, 'mp:op:' || json_extract(value,'$.id'), value FROM json_each(?) WHERE true
      ON CONFLICT(usuario_id,clave) DO UPDATE SET datos=excluded.datos`,
      [usuario, JSON.stringify(operaciones.slice(i, i + 200))]);
  }
}

export async function reemplazarOperaciones(c: Conexion, usuario: string, operaciones: OperacionMp[]) {
  await c.runAsync("DELETE FROM integraciones_locales WHERE usuario_id=? AND clave GLOB 'mp:op:*'", [usuario]);
  await escribirFilas(c, usuario, operaciones, []);
  await escribirConteos(c, usuario, contar(operaciones));
  return c.runAsync(`INSERT INTO integraciones_locales(usuario_id,clave,datos) VALUES(?,'mp:operaciones',?)
    ON CONFLICT(usuario_id,clave) DO UPDATE SET datos=excluded.datos`, [usuario, MARCA_OPERACIONES]);
}

export async function leerRevisionMp(c: Conexion, usuario: string, limites: Record<OperacionMp['decision'],number>) {
  const marca = await c.getFirstAsync<{datos:string}>(
    "SELECT datos FROM integraciones_locales WHERE usuario_id=? AND clave='mp:operaciones'", [usuario]);
  const anterior = marca && marca.datos !== MARCA_OPERACIONES ? JSON.parse(marca.datos) as OperacionMp[] : null;
  const totales = anterior ? contar(anterior) : await leerConteosMp(usuario, c);
  const conteos = { pendiente: totales.pendientes, ignorado: totales.ignorados,
    registrado: totales.obtenidos - totales.pendientes - totales.ignorados };
  if (anterior) return {conteos, operaciones: anterior.filter(resultadoVisibleMp)};
  const operaciones: OperacionMp[] = [];
  for (const filtro of ['pendiente','ignorado','registrado'] as const) {
    if (!conteos[filtro]) continue;
    const filas = await c.getAllAsync<{datos:string}>(`SELECT datos FROM integraciones_locales
      WHERE usuario_id=? AND substr(clave,1,6)='mp:op:' AND ${FILTRO_REVISION_MP}=?
      ORDER BY ${ORDEN_REVISION_MP} LIMIT ?`, [usuario, filtro, limites[filtro]]);
    for (const fila of filas) operaciones.push(JSON.parse(fila.datos));
  }
  return {conteos, operaciones};
}
