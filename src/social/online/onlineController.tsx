import {useEffect} from 'react';
import {AppState} from 'react-native';
import {observarCambioSesion,obtenerSesionActual} from '../../authentication/sessionService';
import {RUTAS} from '../../constants/routes';
import {iniciarActividadReinicio} from '../../development/testResetState';
import {referenciaNavegacion,accesoHabilitado} from '../../navigation/invitationNavigation';
import type {ParametrosPantalla} from '../../navigation/types';
import {transporteCompartido} from '../../sync/realtime';
import {obtenerSesionRemota,sinInternet} from '../../sync/remote';
import {observarSincronizacion} from '../../sync/syncService';
import {canalesSociales,recuperarCanalSocial,recuperarEventosSociales} from './onlineService';
import {leerDatosOnline,observarSocialOnline,observarAvisoRemoto} from './onlineStore';
import type {DeudaOnline,VinculoOnline} from './types';

const pantallas=new Set<string>([RUTAS.SOCIAL,RUTAS.SALA_SOCIAL,RUTAS.GASTO_SOCIAL,RUTAS.REGISTRO_SOCIAL,RUTAS.PERSONA_SOCIAL]);

async function canalesVisibles(usuarioId:string,nombre:string,parametros:ParametrosPantalla){
  if(!pantallas.has(nombre))return [];
  const {salaId,deudaId,personaId}=parametros;
  const propio='usuario:'+usuarioId;
  if(salaId){
    const canales=await canalesSociales(usuarioId);
    return canales.includes('sala:'+salaId)?[propio,'sala:'+salaId]:[];
  }
  if(deudaId||personaId){
    const deudas=await leerDatosOnline<DeudaOnline[]>(usuarioId,'deudas',[]);
    const visibles=deudas.filter(d=>!d.desvinculada&&(deudaId?d.id===deudaId||d.origenLocalId===deudaId:d.otraPersonaId===personaId));
    if(visibles.length)return [propio,...visibles.filter(d=>!d.salaId).map(d=>'deuda:'+d.id)];
    if(personaId){
      const vinculos=await leerDatosOnline<VinculoOnline[]>(usuarioId,'vinculos',[]);
      if(vinculos.some(v=>v.persona_id===personaId&&['pendiente','confirmado'].includes(v.estado)))return [propio];
    }
    return [];
  }
  if(nombre===RUTAS.SOCIAL||nombre===RUTAS.SALA_SOCIAL)return canalesSociales(usuarioId);
  return [];
}

export default function ControladorSocialOnline(){
  useEffect(()=>{
    const suscripciones=new Map<string,()=>void>();
    let cerrado=false,bloqueado=false,revision=0,ocupado=false,pendiente=false,recuperar=true;
    let cuenta='',pantalla='';
    let trasCorte=false;
    let reintento:ReturnType<typeof setTimeout>|undefined;
    let intentos=0;
    let excedentes:string[]=[];
    let respaldo:ReturnType<typeof setTimeout>|undefined;
    const disponible=()=>!cerrado&&!bloqueado&&!sinInternet()&&AppState.currentState==='active'&&accesoHabilitado();
    function cubrirExcedentes(canales:string[]){
      // El servidor permite 100 canales. Las deudas también llegan por usuario.
      const salas=canales.filter(c=>c.startsWith('sala:'));
      if(salas.length===excedentes.length&&salas.every((c,i)=>c===excedentes[i]))return;
      clearTimeout(respaldo);
      excedentes=salas;
      if(!salas.length)return;
      const vigente=()=>disponible()&&excedentes===salas;
      const revisar=async()=>{
        for(const canal of salas){
          if(!vigente())return;
          await recuperarCanalSocial(cuenta,canal,vigente).catch(()=>{});
        }
        if(vigente())respaldo=setTimeout(()=>void revisar(),15000);
      };
      void revisar();
    }
    function soltar(){
      cubrirExcedentes([]);
      for(const dejar of suscripciones.values())dejar();
      suscripciones.clear();
    }
    function suspender(){
      revision++;cuenta='';recuperar=true;pendiente=false;
      clearTimeout(reintento);reintento=undefined;intentos=0;
      transporteCompartido.activar(null);
      soltar();
    }
    async function actualizar(){
      if(ocupado||!disponible())return;
      const terminar=iniciarActividadReinicio();
      if(!terminar)return;
      ocupado=true;pendiente=false;
      const turno=revision;
      const vigente=()=>disponible()&&revision===turno;
      try{
        const {usuario}=await obtenerSesionActual();
        if(!usuario||!vigente()||!await obtenerSesionRemota(usuario.id)||!vigente())return;
        cuenta=usuario.id;
        transporteCompartido.activar(cuenta,trasCorte);
        trasCorte=false;
        if(recuperar){
          recuperar=false;
          try{
            await recuperarEventosSociales();
            intentos=0;
          }catch{
            if(vigente()&&intentos<3){
              reintento=setTimeout(()=>{recuperar=true;solicitar();},2000*2**intentos++);
            }
          }
        }
        const ruta=referenciaNavegacion.getCurrentRoute();
        if(!vigente()||!ruta)return;
        const canales=await canalesVisibles(usuario.id,ruta.name,ruta.params??{});
        if(!vigente())return;
        // Reservar una suscripción para el seguimiento interactivo de Mercado Pago.
        const visibles=new Set(canales.slice(0,99));
        cubrirExcedentes(canales.slice(99));
        for(const [canal,dejar] of suscripciones)if(!visibles.has(canal)){
          dejar();suscripciones.delete(canal);
        }
        const nuevos=[...visibles].filter(c=>!suscripciones.has(c));
        if(!nuevos.length)return;
        const cursores=await leerDatosOnline<Record<string,number>>(usuario.id,'cursores-eventos',{});
        if(!vigente())return;
        for(const canal of nuevos){
          const dejar=transporteCompartido.seguir({
            usuarioId:usuario.id,canal,cursor:cursores[canal]??0,
            aplicar:()=>recuperarCanalSocial(usuario.id,canal,()=>disponible()&&suscripciones.get(canal)===dejar),
          });
          suscripciones.set(canal,dejar);
        }
      }finally{
        ocupado=false;terminar();
        if(pendiente&&disponible())queueMicrotask(solicitar);
      }
    }
    function solicitar(){
      if(!disponible())return;
      pendiente=true;
      void actualizar().catch(()=>{});
    }
    function navegar(){
      if(!disponible()){suspender();pantalla='';return;}
      const ruta=referenciaNavegacion.getCurrentRoute();
      const clave=JSON.stringify([ruta?.key,ruta?.name,ruta?.params?.salaId,ruta?.params?.deudaId,ruta?.params?.personaId]);
      if(clave===pantalla)return;
      pantalla=clave;revision++;
      if(!ruta||!pantallas.has(ruta.name)){
        soltar();
        if(cuenta&&!recuperar)return;
      }
      solicitar();
    }
    const sesion=observarCambioSesion(id=>{trasCorte=false;suspender();if(id)solicitar();});
    const social=observarSocialOnline(()=>{
      if(cuenta&&pantallas.has(referenciaNavegacion.getCurrentRoute()?.name??''))solicitar();
    });
    const aviso=observarAvisoRemoto(()=>{recuperar=true;solicitar();});
    const red=observarSincronizacion(v=>{
      if(['offline','sesion','revocado','local'].includes(v.estado)){
        trasCorte=v.estado==='offline'&&(trasCorte||!!cuenta);
        bloqueado=true;suspender();
      }else if(v.estado==='online'&&(bloqueado||!cuenta)){
        bloqueado=false;solicitar();
      }
    });
    const estado=referenciaNavegacion.addListener('state',navegar);
    const listo=referenciaNavegacion.addListener('ready',navegar);
    const app=AppState.addEventListener('change',valor=>{if(valor==='active')solicitar();else suspender();});
    navegar();
    return ()=>{cerrado=true;suspender();estado();listo();app.remove();sesion();social();aviso();red();};
  },[]);
  return null;
}
