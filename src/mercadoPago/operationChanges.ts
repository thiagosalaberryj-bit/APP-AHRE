import { guardarOperaciones, leerOperaciones, MARCA_OPERACIONES } from './operationStore';
import { ejecutarLecturaConConexion } from '../database/connectionQueue';
import type { Conexion } from '../database/types';
import { guardarDato, leerDato } from '../integrations/integrationStore';
import { solicitarRemoto } from '../sync/remote';
import type { EstadoMp, OperacionMp } from './types';

interface CursorMp {
  version: string;
  revision: number;
  // Solo se respaldan los definitivos tapados por la última vista provisional.
  restaurar: [string, OperacionMp | null][];
}
interface PaginaMp {
  operaciones: OperacionMp[];
  siguiente: string | null;
  retiradas?: string[];
  version?: string;
  hasta?: number;
  reiniciar?: boolean;
}

const esRevision = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const errorPagina = () => new Error('La página de Mercado Pago no es válida.');

async function descargarPaginas(ruta: string, token: string, marca?: {version: string; hasta: number}) {
  const operaciones = new Map<string, OperacionMp>(), retiradas = new Set<string>();
  const vistos = new Set<string>();
  let desde = '';
  do {
    if (vistos.has(desde)) throw errorPagina();
    vistos.add(desde);
    const pagina: PaginaMp = await solicitarRemoto(ruta + 'desde=' + encodeURIComponent(desde), undefined, token);
    if (marca && pagina.reiniciar) return null;
    if (!Array.isArray(pagina.operaciones) || (pagina.siguiente !== null && (typeof pagina.siguiente !== 'string' || !pagina.siguiente))) throw errorPagina();
    if (marca && (pagina.version !== marca.version || pagina.hasta !== marca.hasta || !Array.isArray(pagina.retiradas))) throw errorPagina();
    for (const op of pagina.operaciones) {
      if (!op || typeof op.id !== 'string' || !op.id || operaciones.has(op.id) || retiradas.has(op.id)) throw errorPagina();
      operaciones.set(op.id, op);
    }
    for (const id of pagina.retiradas ?? []) {
      if (typeof id !== 'string' || !id || operaciones.has(id) || retiradas.has(id)) throw errorPagina();
      retiradas.add(id);
    }
    desde = pagina.siguiente ?? '';
  } while (desde);
  return {operaciones, retiradas};
}

async function leerCursor(usuario: string, marca: {version: string; hasta: number}) {
  const fila = await ejecutarLecturaConConexion(c => c.getFirstAsync<{datos: string}>(
    `SELECT datos FROM integraciones_locales WHERE usuario_id=? AND clave='mp:cursor'
     AND EXISTS (SELECT 1 FROM integraciones_locales WHERE usuario_id=? AND clave='mp:operaciones' AND datos=?)`,
    [usuario, usuario, MARCA_OPERACIONES]));
  if (!fila) return null;
  try {
    const cursor = JSON.parse(fila.datos) as CursorMp | null;
    return cursor?.version === marca.version && esRevision(cursor.revision) && cursor.revision <= marca.hasta
      && Array.isArray(cursor.restaurar) && cursor.restaurar.every(par => Array.isArray(par) && typeof par[0] === 'string'
        && (par[1] === null || par[1]?.id === par[0])) ? cursor : null;
  } catch {
    return null;
  }
}

export async function descargarOperacionesMp(usuario: string, token: string, estado: EstadoMp) {
  const version = estado.vinculacion?.version;
  const marca = version && esRevision(estado.revisionMp) ? {version, hasta: estado.revisionMp} : undefined;
  const base = marca ? await leerCursor(usuario, marca) : null;
  let cambios = null;
  if (version && (!base || base.revision !== marca?.hasta)) {
    let ruta = '/mercado-pago/operaciones?';
    if (marca) ruta += 'version=' + encodeURIComponent(marca.version) + '&hasta=' + marca.hasta + '&';
    if (base) ruta += 'cambiosDesde=' + base.revision + '&';
    cambios = await descargarPaginas(ruta, token, marca);
    if (!cambios) return null;
  }
  const trabajo = estado.trabajo;
  const previa = version && trabajo?.settlement && trabajo.estado !== 'completo' && trabajo.estado !== 'cancelado'
    ? await descargarPaginas('/mercado-pago/vista-previa?trabajo=' + encodeURIComponent(trabajo.id) + '&', token) : null;
  return {version, marca, base, cambios, previa};
}

export async function aplicarOperacionesMp(c: Conexion, usuario: string, descarga: NonNullable<Awaited<ReturnType<typeof descargarOperacionesMp>>>) {
  const {version, marca, base, cambios, previa} = descarga;
  if (base && !cambios && !base.restaurar.length && !previa?.operaciones.size) return;

  // La cola puede cambiar durante las peticiones. Volver a leerla dentro de la transacción.
  const pendientes = await c.getAllAsync<{ datos: string }>("SELECT datos FROM integraciones_outbox WHERE usuario_id=? AND ruta='/mercado-pago/decisiones'", [usuario]);
  const protegidas = new Set<string>();
  for (const fila of pendientes) {
    const decision = JSON.parse(fila.datos) as {pagoId: string; version: string};
    if (version && decision.version === version) protegidas.add(decision.pagoId);
  }

  // Nunca hace falta volver a leer todo el historial para agregar unos pocos pagos.
  const porId = new Map<string, OperacionMp>();
  const retiradas = new Set<string>();
  if (base) {
    for (const [id, op] of base.restaurar) {
      if (op) porId.set(id, op);
      else retiradas.add(id);
    }
  }
  if (cambios) {
    for (const id of cambios.retiradas) { porId.delete(id); retiradas.add(id); }
    for (const [id, op] of cambios.operaciones) { porId.set(id, op); retiradas.delete(id); }
  }
  const restaurar: CursorMp['restaurar'] = [];
  if (previa) {
    const faltantes = [...previa.operaciones.keys()].filter(id => !porId.has(id) && !retiradas.has(id));
    if (base) for (const op of await leerOperaciones(c, usuario, faltantes)) porId.set(op.id, op);
    for (const [id, op] of previa.operaciones) {
      const anterior = porId.get(id);
      restaurar.push([id, anterior ?? null]);
      retiradas.delete(id);
      porId.set(id, {...op, decision: anterior?.decision ?? op.decision, movimientoId: anterior?.movimientoId ?? null});
    }
  }
  if (base) {
    for (const id of protegidas) { porId.delete(id); retiradas.delete(id); }
    await guardarOperaciones(c, usuario, [...porId.values()], [...retiradas]);
  } else {
    if (protegidas.size) {
      const locales = await leerDato<OperacionMp[]>(usuario, 'mp:operaciones', [], c);
      for (const op of locales) if (protegidas.has(op.id)) porId.set(op.id, op);
    }
    await guardarDato(c, usuario, 'mp:operaciones', [...porId.values()]);
  }
  await guardarDato(c, usuario, 'mp:cursor', marca ? {version: marca.version, revision: marca.hasta, restaurar} : null);
}
