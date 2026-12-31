import { observarCambioSesion } from '../authentication/sessionService';
import { depositosRepositorio, movimientosRepositorio } from '../database/repositories';
import { consultarSaldoOculto } from '../profile/balanceVisibilityService';
import { leerRevisionPestana } from '../database/tabRevision';

async function consultarPanel(usuarioId: string, anterior?: string | null) {
  const revision = await leerRevisionPestana(usuarioId);
  if (revision && revision === anterior) return null;
  const saldoOculto = await consultarSaldoOculto(usuarioId).catch(() => null);
  const depositosUsuario = await depositosRepositorio.consultar(
    { usuario_id: usuarioId, activo: 1 },
    { ordenarPor: 'fecha_creacion', direccion: 'ASC' },
  );
  const ids = depositosUsuario.map(({ id }) => id);
  const filasMovimientos = ids.length ? await movimientosRepositorio.consultar(
    { deposito_id: ids, anulado: 0 },
    { ordenarPor: 'fecha_hora', direccion: 'DESC', limite: 5 },
  ) : [];
  const ahora = new Date();
  const cierreAnterior = await movimientosRepositorio.consultarSaldoCierreAnterior(
    usuarioId, new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString(),
  );
  return { saldoOculto, depositosUsuario, filasMovimientos, cierreAnterior, leido: new Date(),
    revision: saldoOculto === null ? null : revision };
}

let preparacion: { usuarioId: string; datos: ReturnType<typeof consultarPanel>; dejar: () => void } | null = null;

function descartar() {
  preparacion?.dejar();
  preparacion = null;
}

// Solo se entrega al primer foco tras la huella y a la misma cuenta.
export function prepararPanel(usuarioId: string) {
  descartar();
  const datos = consultarPanel(usuarioId);
  // La navegación podría cancelarse antes de que el Panel espere la promesa.
  void datos.catch(() => { if (preparacion?.datos === datos) descartar(); });
  preparacion = {usuarioId, datos, dejar: observarCambioSesion(descartar)};
}

export function cargarPanel(usuarioId: string, anterior?: string | null) {
  const pendiente = preparacion;
  descartar();
  return pendiente?.usuarioId === usuarioId ? pendiente.datos : consultarPanel(usuarioId, anterior);
}
