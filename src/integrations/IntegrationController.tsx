import { useEffect } from 'react';
import { AppState } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { iniciarActividadReinicio } from '../development/testResetState';
import { obtenerSesionActual, observarCambioSesion } from '../authentication/sessionService';
import { observarCambiosLocales } from '../sync/journal';
import { observarSincronizacion } from '../sync/syncService';
import { observarSocialOnline, avisarCambioRemoto } from '../social/online/onlineStore';
import { referenciaNavegacion, accesoHabilitado, observarAcceso } from '../navigation/invitationNavigation';
import { observarIntegraciones, avisarIntegraciones } from './integrationStore';
import { sincronizarIntegraciones, enviarPendientesIntegraciones, hayDecisionesDiferidas } from './integrationSync';
import { reconciliarRecordatorios } from '../notifications/reminderService';
import { notificacionesNativas, obtenerTokenPush, prepararCanales, observarPermisoConcedido } from '../notifications/nativeAdapter';
import { ErrorRemoto, obtenerSesionRemota, solicitarRemoto, sinInternet } from '../sync/remote';
import { cargarPaginaAvisos, marcarAvisoVisto } from '../notifications/notificationService';
import { esDestinoAviso, navegarAviso } from '../notifications/notificationNavigation';
import type { DestinoAviso } from '../notifications/types';

const CLAVE_DESTINO = 'ahre.notificacion.destino';
type Tarea = 'destino'|'completa'|'avisos'|'envios'|'recordatorios'|'programar'|'token';
type Apertura = { usuarioId:string; avisoId:string; destino:DestinoAviso };

function leerApertura(datos:Record<string,unknown>):Apertura|null {
  const { usuarioId, avisoId, destino } = datos;
  return typeof usuarioId==='string' && typeof avisoId==='string' && esDestinoAviso(destino)
    ? { usuarioId, avisoId, destino } : null;
}

export default function ControladorIntegraciones() {
  useEffect(() => {
    const tareas = new Set<Tarea>();
    let cerrado=false, ocupado=false, revision=0, sinRed=false, tokenRegistrado='', fallos=0;
    let reintento:ReturnType<typeof setTimeout>|undefined;
    let quitarAvisos:(()=>void)|undefined;
    let almacenamiento=Promise.resolve();
    const activa=()=>!cerrado && AppState.currentState==='active' && accesoHabilitado();
    function solicitar(...nuevas:Tarea[]) {
      if(cerrado)return;
      for(const tarea of nuevas)tareas.add(tarea);
      if(!ocupado&&activa())void ejecutar().catch(()=>{});
    }
    const abrir=()=>solicitar('destino','completa','programar','token');

    // Serializar lectura y consumo para no borrar otro toque recibido durante la apertura.
    function guardarDestino(datos:Record<string,unknown>={}) {
      const aviso=leerApertura(datos);
      if(!aviso||cerrado)return Promise.resolve();
      almacenamiento=almacenamiento.catch(()=>{}).then(()=>SecureStore.setItemAsync(CLAVE_DESTINO,JSON.stringify(aviso)));
      return almacenamiento.then(()=>solicitar('destino'));
    }
    function abrirDestino(id:string, vigente:()=>boolean) {
      almacenamiento=almacenamiento.catch(()=>{}).then(async()=>{
        const valor=await SecureStore.getItemAsync(CLAVE_DESTINO);
        if(!valor||!vigente())return;
        const aviso=leerApertura(JSON.parse(valor));
        if(!aviso||aviso.usuarioId!==id)return;
        await marcarAvisoVisto(aviso.avisoId);
        if(!vigente())return;
        navegarAviso(referenciaNavegacion,aviso.destino);
        await SecureStore.deleteItemAsync(CLAVE_DESTINO);
      });
      return almacenamiento;
    }

    async function ejecutar(){
      if(!tareas.size||ocupado||!activa())return;
      const terminar=iniciarActividadReinicio();
      if(!terminar)return;
      ocupado=true;
      const turno=revision, vigente=()=>turno===revision&&activa();
      const lote=new Set(tareas);
      tareas.clear();
      try{
        const {usuario}=await obtenerSesionActual();
        if(!usuario||!vigente())return;
        if(lote.has('destino'))await abrirDestino(usuario.id,vigente).catch(()=>{});
        if(!vigente())return;
        if(!sinInternet()&&(lote.has('completa')||lote.has('envios')||lote.has('avisos')||lote.has('token'))){
          try{
            if(lote.has('completa')){
              await sincronizarIntegraciones();
              lote.delete('completa');
              lote.delete('envios');
              lote.delete('avisos');
            }else{
              if(lote.has('envios')){
                await enviarPendientesIntegraciones();
                lote.delete('envios');
              }
              if(lote.has('avisos')&&vigente()){
                await cargarPaginaAvisos('todas');
                if(vigente())avisarIntegraciones('historial');
                lote.delete('avisos');
              }
            }
            if(lote.has('token')&&vigente()){
              const remota=await obtenerSesionRemota(usuario.id);
              const token=remota?await obtenerTokenPush():null;
              if(remota&&token&&token!==tokenRegistrado&&vigente()){
                await solicitarRemoto('/notificaciones/dispositivo',{activo:true,token},remota.token);
                if(vigente())tokenRegistrado=token;
              }
            }
            if(vigente()&&!reintento)fallos=0;
          }catch(error){
            // Solo reintentar por un fallo concreto. La cola sobrevive al cierre.
            if(vigente()&&error instanceof ErrorRemoto&&error.temporal&&!reintento&&fallos<3){
              const demora=Math.max(2000*2**fallos++,(error.reintentarDesde??0)-Date.now());
              reintento=setTimeout(()=>{
                reintento=undefined;
                solicitar(...[...lote].filter(t=>t!=='destino'&&t!=='programar'&&t!=='recordatorios'));
              },Math.min(demora,2147483647));
            }
          }
        }
        if(vigente()&&(lote.has('programar')||lote.has('recordatorios')||tareas.has('recordatorios'))){
          tareas.delete('recordatorios');
          await reconciliarRecordatorios(lote.has('programar'));
        }
      }finally{
        terminar();ocupado=false;
        if(tareas.size&&activa())queueMicrotask(()=>solicitar());
      }
    }
    function cancelarReintento(){
      clearTimeout(reintento);reintento=undefined;fallos=0;
    }

    void prepararCanales().catch(()=>{});
    void notificacionesNativas().then(async n=>{
      if(!n||cerrado)return;
      const respuesta=n.addNotificationResponseReceivedListener(r=>{
        void guardarDestino(r.notification.request.content.data).then(()=>n.clearLastNotificationResponse()).catch(()=>{});
      });
      const recibido=n.addNotificationReceivedListener(aviso=>{
        const datos=aviso.request.content.data??{};
        const apertura=leerApertura(datos);
        if(!apertura||!activa())return;
        const turno=revision;
        void obtenerSesionActual().then(({usuario})=>{
          if(turno!==revision||usuario?.id!==apertura.usuarioId)return;
          if(datos.aplicacion==='ahre')solicitar('recordatorios');
          else {
            if(['sala','deuda','personas','registros_sociales'].includes(apertura.destino.tipo))avisarCambioRemoto();
            solicitar(apertura.destino.tipo==='mercado_pago'?'completa':'avisos');
          }
        }).catch(()=>{});
      });
      const token=n.addPushTokenListener(()=>solicitar('token'));
      quitarAvisos=()=>{respuesta.remove();recibido.remove();token.remove();};
      const ultima=n.getLastNotificationResponse();
      if(ultima){await guardarDestino(ultima.notification.request.content.data);n.clearLastNotificationResponse();}
    }).catch(()=>{});

    const sesion=observarCambioSesion(id=>{
      revision++;tareas.clear();cancelarReintento();tokenRegistrado='';
      if(id){if(activa())abrir();return;}
      void notificacionesNativas().then(async n=>{
        if(!n||cerrado)return;
        await n.cancelAllScheduledNotificationsAsync();
        await n.dismissAllNotificationsAsync();
      }).catch(()=>{});
    });
    const local=observarCambiosLocales(()=>solicitar('recordatorios'));
    const social=observarSocialOnline(afecta=>{if(afecta)solicitar('recordatorios');});
    const integraciones=observarIntegraciones(motivo=>{
      if(motivo==='cola')solicitar('envios','recordatorios');
      if(motivo==='lectura')solicitar('envios');
      if(motivo==='datos')solicitar('recordatorios');
    });
    const permiso=observarPermisoConcedido(()=>solicitar('token','programar'));
    const sync=observarSincronizacion(v=>{
      if(v.estado==='offline')sinRed=true;
      if(v.estado!=='online')return;
      if(sinRed){sinRed=false;cancelarReintento();solicitar('completa','token');}
      else if(!v.pendientes&&hayDecisionesDiferidas())solicitar('envios');
    });
    const app=AppState.addEventListener('change',estado=>{
      cancelarReintento();
      if(estado==='active'){tokenRegistrado='';if(accesoHabilitado())abrir();}
    });
    const acceso=observarAcceso(abrir);
    return ()=>{
      cerrado=true;cancelarReintento();quitarAvisos?.();app.remove();acceso();
      sesion();local();social();integraciones();sync();permiso();
    };
  },[]);
  return null;
}
