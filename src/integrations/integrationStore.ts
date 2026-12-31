import { leerOperaciones, MARCA_OPERACIONES, reemplazarOperaciones } from '../mercadoPago/operationStore';
import type { Conexion } from '../database/types';
import { ejecutarLecturaConConexion } from '../database/connectionQueue';
import { ejecutarTransaccion } from '../database/transactions';
import { generarIdentificador } from '../database/identifiers';

type MotivoIntegracion = 'datos' | 'cola' | 'lectura' | 'historial';
const oyentes = new Set<(motivo:MotivoIntegracion) => void>();
export function observarIntegraciones(oyente: (motivo:MotivoIntegracion) => void) { oyentes.add(oyente); return () => { oyentes.delete(oyente); }; }
export function avisarIntegraciones(motivo:MotivoIntegracion = 'datos') { for (const oyente of oyentes) oyente(motivo); }
export async function leerDato<T>(usuarioId: string, clave: string, defecto: T, conexion?: Conexion): Promise<T> {
  const leer = async (c: Conexion) => {
    const fila = await c.getFirstAsync<{ datos: string }>('SELECT datos FROM integraciones_locales WHERE usuario_id=? AND clave=?', [usuarioId, clave]);
    if (clave === 'mp:operaciones' && fila?.datos === MARCA_OPERACIONES) return await leerOperaciones(c, usuarioId) as T;
    return fila ? JSON.parse(fila.datos) as T : defecto;
  };
  return conexion ? leer(conexion) : ejecutarLecturaConConexion(leer);
}
export function guardarDato(c: Conexion, usuarioId: string, clave: string, datos: unknown) {
  if (clave === 'mp:operaciones' && Array.isArray(datos)) return reemplazarOperaciones(c, usuarioId, datos);
  return c.runAsync('INSERT INTO integraciones_locales(usuario_id,clave,datos) VALUES(?,?,?) ON CONFLICT(usuario_id,clave) DO UPDATE SET datos=excluded.datos', [usuarioId, clave, JSON.stringify(datos)]);
}
export async function guardarDatoLocal(usuarioId: string, clave: string, datos: unknown) { await ejecutarTransaccion(c => guardarDato(c, usuarioId, clave, datos)); avisarIntegraciones(); }
export async function encolarIntegracion(c: Conexion, usuarioId: string, ruta: string, datos: Record<string, unknown>, prioridad = 1) {
  const id = generarIdentificador();
  await c.runAsync('INSERT INTO integraciones_outbox(id,usuario_id,ruta,datos,prioridad) VALUES(?,?,?,?,?)', [id, usuarioId, ruta, JSON.stringify({ ...datos, idOperacion: id }), prioridad]);
  return id;
}
