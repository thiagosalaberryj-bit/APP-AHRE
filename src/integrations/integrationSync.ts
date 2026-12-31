import { aplicarOperacionesMp, descargarOperacionesMp } from '../mercadoPago/operationChanges';
import {obtenerRevisionLectura} from '../notifications/notificationService';
import {iniciarActividadReinicio} from '../development/testResetState';
import { obtenerSesionActual } from '../authentication/sessionService';
import { obtenerSesionRemota, solicitarRemoto } from '../sync/remote';
import { ejecutarLecturaConConexion } from '../database/connectionQueue';
import { ejecutarTransaccion } from '../database/transactions';
import { avisarIntegraciones, guardarDato, leerDato } from './integrationStore';
import { ESTADO_MP_INICIAL, solicitarConsultaMp } from '../mercadoPago/mercadoPagoService';
import { consultaMpEnCurso, resultadoPendienteMp, resultadoVisibleMp, type EstadoMp, type OperacionMp } from '../mercadoPago/types';
import type { AjustesAvisos, Aviso } from '../notifications/types';

let enCurso: Promise<void> | null = null;
let alcanceEnCurso: 'cancelaciones'|'envios'|'completa' = 'completa';
let esperandoFinanzas = false;
export const hayDecisionesDiferidas = () => esperandoFinanzas;

export function sincronizarIntegraciones(soloCancelaciones = false, pedirAutomatica = true): Promise<void> {
  return iniciar(soloCancelaciones?'cancelaciones':'completa',pedirAutomatica);
}
export function enviarPendientesIntegraciones(): Promise<void> {
  // Una escritura durante una descarga puede haber quedado fuera de la lectura inicial.
  return iniciar('envios',false);
}
// Un aviso posterior al inicio de una descarga exige una lectura más reciente.
export async function sincronizarProgresoMp(){
  if(enCurso)await enCurso.catch(()=>{});
  await sincronizarIntegraciones(false,false);
}
function iniciar(alcance:typeof alcanceEnCurso,pedirAutomatica:boolean):Promise<void>{
  if(enCurso){
    if(alcance==='envios'||(alcance==='completa'&&alcanceEnCurso!=='completa')){
      return enCurso.then(()=>iniciar(alcance,pedirAutomatica));
    }
    return enCurso;
  }
  const terminar=iniciarActividadReinicio();if(!terminar)return Promise.resolve();
  alcanceEnCurso=alcance;
  enCurso=ejecutarSincronizacion(alcance,pedirAutomatica).finally(()=>{enCurso=null;terminar();});
  return enCurso;
}
async function ejecutarSincronizacion(alcance:typeof alcanceEnCurso,pedirAutomatica:boolean) {
    const soloCancelaciones=alcance==='cancelaciones';
    const { usuario } = await obtenerSesionActual(); if (!usuario) return;
    const remota = await obtenerSesionRemota(usuario.id); if (!remota) return;
    const vigente = async () => (await obtenerSesionActual()).usuario?.id === usuario.id;
    const pendientes = await ejecutarLecturaConConexion(c => c.getAllAsync<{ id: string; ruta: string; datos: string; prioridad: number }>('SELECT * FROM integraciones_outbox WHERE usuario_id=? ORDER BY prioridad,secuencia', [usuario.id]));
    if(!soloCancelaciones)esperandoFinanzas=false;
    for (const fila of pendientes) {
      if (!await vigente()) return;
      if (soloCancelaciones && fila.prioridad !== 0) continue;
      if (fila.ruta === '/mercado-pago/decisiones') {
        const financiero = await ejecutarLecturaConConexion(c => c.getFirstAsync('SELECT secuencia FROM sync_outbox WHERE usuario_id=? LIMIT 1', [usuario.id]));
        if (financiero) {esperandoFinanzas=true;break;}
      }
      await solicitarRemoto(fila.ruta, JSON.parse(fila.datos), remota.token);
      if (!await vigente()) return;
      await ejecutarTransaccion(c => c.runAsync('DELETE FROM integraciones_outbox WHERE usuario_id=? AND id=?', [usuario.id, fila.id]));
    }
    if (alcance!=='completa') return;
    let estado = await solicitarRemoto<EstadoMp>('/mercado-pago', undefined, remota.token);
    if (estado.identificacionDisponible) {
      await solicitarRemoto('/mercado-pago/identificar', {}, remota.token);
      estado = await solicitarRemoto<EstadoMp>('/mercado-pago', undefined, remota.token);
    }
    if (estado.vinculacion && !estado.settlement && pedirAutomatica && !estado.automatica?.usadaHoy) {
      await solicitarConsultaMp('automatica', usuario.id);
      estado = await solicitarRemoto<EstadoMp>('/mercado-pago', undefined, remota.token);
    }
    if (!await vigente()) return;
    if (estado.vinculacion) {
      const avanceDisponible = await ejecutarTransaccion(async c => {
        if (await c.getFirstAsync("SELECT id FROM integraciones_outbox WHERE usuario_id=? AND ruta='/mercado-pago/desvincular'", [usuario.id])) return false;
        const anterior = await leerDato(usuario.id, 'mp:estado', ESTADO_MP_INICIAL, c);
        const cambioVinculacion = anterior.vinculacion?.version !== estado.vinculacion?.version;
        if (!cambioVinculacion && !consultaMpEnCurso(estado.trabajo)) return false;
        if (cambioVinculacion) {
          await guardarDato(c, usuario.id, 'mp:operaciones', []);
          await guardarDato(c, usuario.id, 'mp:cursor', null);
        }
        await guardarDato(c, usuario.id, 'mp:estado', estado);
        return true;
      });
      if (avanceDisponible) avisarIntegraciones();
    }
    let descarga = await descargarOperacionesMp(usuario.id, remota.token, estado);
    if (!descarga) {
      // El worker avanzó entre páginas. Descartar el lote parcial y reintentar una vez.
      if (!await vigente()) return;
      estado = await solicitarRemoto<EstadoMp>('/mercado-pago', undefined, remota.token);
      descarga = await descargarOperacionesMp(usuario.id, remota.token, estado);
      if (!descarga) throw new Error('Mercado Pago sigue actualizando los resultados. Volvé a intentar.');
    }
    const lote = descarga;
    if (!await vigente()) return;
    await ejecutarTransaccion(async c => {
      if (await c.getFirstAsync("SELECT id FROM integraciones_outbox WHERE usuario_id=? AND ruta='/mercado-pago/desvincular'", [usuario.id])) return;
      await guardarDato(c, usuario.id, 'mp:estado', estado);
      await aplicarOperacionesMp(c, usuario.id, lote);
    });
    // Solo la página reciente. Las anteriores se solicitan desde el historial.
    let antes: string | null = '';
    {
      const revisionLectura=obtenerRevisionLectura(usuario.id);
      const pagina: { avisos: Aviso[]; siguiente: string | null; noVistas?:number } = await solicitarRemoto('/notificaciones?limite=10&antes=' + encodeURIComponent(antes || ''), undefined, remota.token);
      if (!await vigente()) return;
      await ejecutarTransaccion(async c => {
        if(revisionLectura===obtenerRevisionLectura(usuario.id)&&Number.isFinite(pagina.noVistas))await guardarDato(c,usuario.id,'avisos:remotas-no-vistas',pagina.noVistas);
        for (const aviso of pagina.avisos) {
          const vistaLocal = await leerDato<string | null>(usuario.id, 'avisos:visto:' + aviso.id, null, c);
          if (vistaLocal && vistaLocal >= aviso.fecha) aviso.vista = true;
          if (aviso.tipo === 'mercado_pago' && await c.getFirstAsync("SELECT id FROM integraciones_outbox WHERE usuario_id=? AND ruta='/mercado-pago/decisiones' LIMIT 1", [usuario.id])) {
            const locales = await leerDato<OperacionMp[]>(usuario.id, 'mp:operaciones', [], c);
            aviso.pendientes = locales.filter(resultadoPendienteMp).length;
            aviso.resuelta = aviso.pendientes === 0;
            aviso.mensaje = `${locales.filter(resultadoVisibleMp).length} obtenidos · ${aviso.pendientes} pendientes`;
          }
          await c.runAsync('INSERT INTO avisos_locales(usuario_id,id,datos,fecha,vista,resuelta,remota) VALUES(?,?,?,?,?,?,1) ON CONFLICT(usuario_id,id) DO UPDATE SET datos=excluded.datos,fecha=excluded.fecha,vista=CASE WHEN avisos_locales.fecha>=excluded.fecha THEN MAX(avisos_locales.vista,excluded.vista) ELSE excluded.vista END,resuelta=excluded.resuelta', [usuario.id, aviso.id, JSON.stringify(aviso), aviso.fecha, aviso.vista ? 1 : 0, aviso.resuelta ? 1 : 0]);
        }
      });
      if (pagina.siguiente === antes) throw new Error('Historial de avisos inválido.'); antes = pagina.siguiente;
    }
    if (!await vigente()) return;
    const ajustes = await solicitarRemoto<AjustesAvisos>('/notificaciones/preferencias', undefined, remota.token);
    await ejecutarTransaccion(async c => {
      if (!await c.getFirstAsync("SELECT id FROM integraciones_outbox WHERE usuario_id=? AND ruta='/notificaciones/preferencias'", [usuario.id])) await guardarDato(c, usuario.id, 'avisos:ajustes', ajustes);
    });
    avisarIntegraciones();
}
