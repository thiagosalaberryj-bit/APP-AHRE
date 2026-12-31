import {useEffect} from 'react';
import {Alert,AppState,Linking} from 'react-native';
import {createNavigationContainerRef} from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import {obtenerSesionActual,observarCambioSesion} from '../authentication/sessionService';
import {aceptarInvitacionOnline} from '../social/online/onlineService';
import {RUTAS} from '../constants/routes';
import type {ParametrosNavegacion} from './types';
import {observarSincronizacion} from '../sync/syncService';
import {leerEnlaceInvitacion,avisarInvitacionGlobal,serializarInvitacion} from '../social/online/invitationLink';
import {URL_SERVIDOR} from '../sync/remote';

export const referenciaNavegacion=createNavigationContainerRef<ParametrosNavegacion>();
const CLAVE_INVITACION='ahre.invitacion.pendiente';
export function accesoHabilitado(){
  if(!referenciaNavegacion.isReady())return false;
  const ruta=referenciaNavegacion.getCurrentRoute()?.name;
  return !!ruta&&ruta!==RUTAS.INICIO&&ruta!==RUTAS.INICIO_SESION&&ruta!==RUTAS.REGISTRO;
}

// Solo al cruzar el acceso a la cuenta, nunca por cada cambio de pestaña.
export function observarAcceso(alEntrar:()=>void){
  let dentro=false;
  const revisar=()=>{
    const previo=dentro;
    dentro=accesoHabilitado();
    if(dentro&&!previo)alEntrar();
  };
  const estado=referenciaNavegacion.addListener('state',revisar);
  const listo=referenciaNavegacion.addListener('ready',revisar);
  revisar();
  return ()=>{estado();listo();};
}

export default function ControladorInvitaciones(){
  useEffect(()=>{
    let cerrado=false,avisada=false,pendiente=true,recibido=false,inicialResuelta=false,revision=0;
    const habilitado=()=>!cerrado&&AppState.currentState==='active'&&accesoHabilitado();
    const descartar=(valor:string)=>serializarInvitacion(async()=>{
      if(await SecureStore.getItemAsync(CLAVE_INVITACION)===valor){
        await SecureStore.deleteItemAsync(CLAVE_INVITACION);
        pendiente=false;
      }
    });
    async function procesar(){
      if(!pendiente||!habilitado())return;
      const turno=revision;
      const valor=await SecureStore.getItemAsync(CLAVE_INVITACION);
      if(!valor){pendiente=false;return;}
      if(!(await obtenerSesionActual()).usuario||!habilitado()||turno!==revision)return;
      try{
        const datos=JSON.parse(valor) as {token:string;canje?:string;global?:boolean};
        if(datos.global){
          referenciaNavegacion.navigate(RUTAS.PRINCIPAL,{screen:RUTAS.SOCIAL});
          avisarInvitacionGlobal();
          return;
        }
        const resultado=await aceptarInvitacionOnline(datos.token,datos.canje);
        if(turno!==revision||!habilitado())return;
        await SecureStore.deleteItemAsync(CLAVE_INVITACION);
        pendiente=false;
        if(turno===revision&&habilitado())referenciaNavegacion.navigate(RUTAS.SALA_SOCIAL,{salaId:resultado.salaId});
      }catch(error){
        if(avisada||!habilitado()||turno!==revision)return;
        avisada=true;
        Alert.alert('Invitación pendiente',error instanceof Error?error.message:'No se pudo abrir la invitación. Conservamos el enlace para reintentar.',[
          {text:'Conservar para después',style:'cancel'},
          {text:'Descartar enlace',onPress:()=>{void descartar(valor).catch(()=>{});}},
        ]);
      }
    }
    const revisar=()=>{if((inicialResuelta||recibido)&&pendiente&&habilitado())void serializarInvitacion(procesar).catch(()=>{});};
    function recordar(url:string|null){
      if(!url||cerrado)return;
      const datos=leerEnlaceInvitacion(url,URL_SERVIDOR);
      if(!datos)return;
      recibido=true;
      void serializarInvitacion(async()=>{
        const valor=JSON.stringify(datos);
        await SecureStore.setItemAsync(CLAVE_INVITACION,valor);
        avisada=false;pendiente=true;
        await procesar();
      }).catch(()=>{});
    }
    const enlace=Linking.addEventListener('url',evento=>recordar(evento.url));
    const app=AppState.addEventListener('change',estado=>{if(estado==='active')revisar();});
    const sesion=observarCambioSesion(id=>{revision++;if(id)revisar();});
    let sinRed=false;
    const red=observarSincronizacion(v=>{
      if(v.estado==='offline')sinRed=true;
      if(v.estado==='online'&&sinRed){sinRed=false;revisar();}
    });
    const acceso=observarAcceso(revisar);
    void Linking.getInitialURL().catch(()=>null).then(url=>{
      inicialResuelta=true;
      if(!recibido)recordar(url);
      if(!recibido)revisar();
    });
    return()=>{cerrado=true;acceso();sesion();red();app.remove();enlace.remove();};
  },[]);
  return null;
}
