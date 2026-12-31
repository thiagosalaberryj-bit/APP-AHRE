import { obtenerSesionActual } from '../authentication/sessionService';
import { ejecutarLecturaConConexion } from './connectionQueue';

// total_changes cubre esta conexión. data_version cubre las escrituras
// confirmadas por otras conexiones, por ejemplo el worker de Android.
// Solo se compara en memoria y dentro de la misma conexión.
let ultimaConexion: object | undefined;
let generacion = 0;

export async function leerRevisionPestana(cuentaValidada?: string): Promise<string | null> {
  const usuarioId = cuentaValidada ?? (await obtenerSesionActual()).usuario?.id;
  if (!usuarioId) throw new Error('No hay una sesión activa.');
  return ejecutarLecturaConConexion(async conexion => {
    const fila = await conexion.getFirstAsync<{ cambios: number; externa: number }>(
      'SELECT total_changes() AS cambios, data_version AS externa FROM pragma_data_version',
    );
    if (!fila || !Number.isSafeInteger(fila.cambios) || !Number.isSafeInteger(fila.externa)) return null;
    if (conexion !== ultimaConexion) {
      ultimaConexion = conexion;
      generacion++;
    }
    const hoy = new Date();
    return JSON.stringify([usuarioId, generacion, fila.cambios, fila.externa,
      hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), hoy.getTimezoneOffset()]);
  }).catch(() => null);
}
