import * as SecureStore from 'expo-secure-store';
import type { Usuario } from '../database/types';
import {obtenerInstalacion,registrarAutorizacion,marcarRevocada} from './deviceAuthorization';
import {ErrorAutenticacion} from '../authentication/errors';

export const URL_SERVIDOR = typeof process !== 'undefined'
  ? (process.env.EXPO_PUBLIC_API_URL || 'https://ahre.com.ar/api/v1').replace(/\/$/,'') : '';
export class ErrorRemoto extends Error {
  constructor(public estado:number,mensaje:string,public codigo?:string,public reintentarDesde?:number){super(mensaje);}
  get temporal(){
    return this.estado===0 || this.estado===429 || this.codigo==='ruta_ausente'
      || (this.estado>=500 && (this.codigo==='fallo_servidor'||this.codigo==='capacidad_websocket'));
  }
}
export interface SesionRemota { token:string; vence:number; usuario:Usuario; dispositivoId:string; generacion:number; revision:number; }
let sesion:{localId:string;datos:SesionRemota}|null=null;
let disponible:boolean|null=null;
let internet:boolean|null=null;
export const disponibilidadServidor=()=>disponible;
export const sinInternet=()=>internet===false;
export function registrarRed(estado:boolean|null){
  if(internet!==estado)disponible=null;
  internet=estado;
}

const esperas=new Map<string,ErrorRemoto>();
// Compatibilidad con servidores anteriores a los códigos estables de Social.
// Ante textos desconocidos se conserva la operación para volver a intentar.
const recursosSocialesAusentes=new Set([
  'Deuda no disponible.','Gasto no disponible.','Ingreso no disponible.','La cuenta no está disponible.',
  'La persona no está disponible en tu agenda.','La revisión ya no está disponible.','La sala no está disponible.',
  'La solicitud no está disponible.','Pago no disponible.','Participante no disponible.','Sala no disponible.','Solicitud no disponible.',
]);
function fechaReintento(valor:string|null){
  if(!valor)return undefined;
  const fecha=/^\d+$/.test(valor)?Date.now()+Number(valor)*1000:Date.parse(valor);
  return Number.isFinite(fecha)&&fecha>Date.now()?fecha:undefined;
}

export async function solicitarRemoto<T>(ruta:string,datos?:unknown,token?:string,tiempoEspera=6000):Promise<T> {
  if(!URL_SERVIDOR) throw new ErrorRemoto(0,'Servidor sin configurar.');
  if(sinInternet())throw new ErrorRemoto(0,'Sin conexión a Internet.','sin_internet');
  const cuentaSocial=ruta.startsWith('/social/') && sesion && sesion.datos.token===token ? sesion.localId : '';
  // Una espera por correo en el ingreso no debe bloquear otra cuenta del teléfono.
  const correo=ruta==='/auth/login' && datos && typeof datos==='object' && 'correo' in datos
    && typeof datos.correo==='string' ? datos.correo.trim().toLowerCase() : '';
  const clave=(datos===undefined?'GET ':'POST ')+ruta.split('?')[0]+' '+(correo||cuentaSocial);
  for(const [rutaEnEspera,error] of esperas)if((error.reintentarDesde??0)<=Date.now())esperas.delete(rutaEnEspera);
  const espera=esperas.get(clave);
  if(espera)throw espera;
  const url=new URL(URL_SERVIDOR);
  if(url.protocol!=='https:' && !(typeof __DEV__!=='undefined'&&__DEV__&&url.protocol==='http:')) throw new ErrorRemoto(0,'El servidor requiere HTTPS.');
  const controlador=new AbortController(),temporizador=setTimeout(()=>controlador.abort(),tiempoEspera);
  try {
    const respuesta=await fetch(URL_SERVIDOR+ruta,{method:datos===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-AHRE-Protocolo':'3',...(token?{Authorization:`Bearer ${token}`}:{})},...(datos===undefined?{}:{body:JSON.stringify(datos)}),signal:controlador.signal});
    if(!respuesta.ok) {
      const estado=respuesta.status;
      const cuerpo:unknown=await respuesta.json().catch(()=>null);
      const mensaje=cuerpo&&typeof cuerpo==='object'&&'error' in cuerpo&&typeof cuerpo.error==='string'?cuerpo.error:undefined;
      const codigo=cuerpo&&typeof cuerpo==='object'&&'codigo' in cuerpo&&typeof cuerpo.codigo==='string'?cuerpo.codigo:undefined;
      // El backend también devuelve 404 para rutas no desplegadas. No descartar comandos locales en ese caso.
      const social=ruta.startsWith('/social/');
      const recursoSocial=codigo ? codigo==='recurso_social_ausente' : !!mensaje&&recursosSocialesAusentes.has(mensaje);
      const ausente=estado===405 || (estado===404 && (codigo==='ruta_ausente'||ruta==='/health'
        || (social ? !recursoSocial : !mensaje||mensaje==='Ruta no disponible.')));
      const saturado=estado===503 && codigo==='capacidad_websocket' && ruta==='/social/realtime-ticket';
      const limiteLocal=estado===503 && (codigo==='social_ocupado'||codigo==='servicio_ocupado');
      disponible=!ausente&&(estado<500||saturado||limiteLocal);
      if(ausente)throw new ErrorRemoto(estado,'Esta función no está disponible en el servidor.','ruta_ausente');
      if(estado===429||estado>=500){
        const texto=estado===429?'Demasiadas solicitudes. Esperá antes de reintentar.':
          estado===503?'El servicio no está disponible temporalmente.':'Error interno del servidor. Intentá nuevamente.';
        const desde=fechaReintento(respuesta.headers.get('Retry-After'));
        const error=new ErrorRemoto(estado,texto,saturado?'capacidad_websocket':estado===429?'limite_solicitudes':'fallo_servidor',desde);
        if(desde)esperas.set(clave,error);
        throw error;
      }
      throw new ErrorRemoto(estado,mensaje || (estado===403?'No tenés permiso para esta operación.':'El servidor rechazó la operación.'),codigo);
    }
    const resultado=respuesta.status===204?undefined as T:await respuesta.json() as T;
    disponible=true;
    return resultado;
  } catch(error){
    if(error instanceof ErrorRemoto)throw error;
    disponible=false;
    if(controlador.signal.aborted)throw new ErrorRemoto(0,'El servidor tardó demasiado en responder.','tiempo_agotado');
    if(error instanceof SyntaxError)throw new ErrorRemoto(502,'Respuesta inválida del servidor.','fallo_servidor');
    throw new ErrorRemoto(0,'Sin conexión con el servidor.','red');
  }
  finally{clearTimeout(temporizador);}
}
export async function guardarSesionRemota(localId:string,datos:SesionRemota,recordar:boolean) {
  if(datos.usuario.id!==localId) throw new ErrorRemoto(409,'Esta cuenta local tiene otra identidad en el servidor. Conservamos sus datos locales.');
  if(datos.dispositivoId!==await obtenerInstalacion()||!Number.isSafeInteger(datos.generacion)||datos.generacion<1||!Number.isSafeInteger(datos.revision)||datos.revision<0)throw new ErrorRemoto(502,'El servidor debe actualizarse para autorizar esta instalación.');
  try{await registrarAutorizacion(localId,datos.dispositivoId,datos.generacion);}
  catch(error){if(error instanceof ErrorAutenticacion&&error.codigo==='pendientes_otra_autorizacion')await marcarRevocada(localId);throw error;}
  sesion={localId,datos};
  if(recordar) await SecureStore.setItemAsync(`ahre.servidor.${localId}`,JSON.stringify(datos));
  else await SecureStore.deleteItemAsync(`ahre.servidor.${localId}`);
}
export async function comprobarProtocolo(){
  const salud=await solicitarRemoto<{protocolo?:number}>('/health');
  if(!salud||salud.protocolo!==3)throw new ErrorRemoto(502,'El servidor necesita actualizarse para autorizar dispositivos.','protocolo_incompatible');
}
export async function obtenerSesionRemota(localId:string) {
  if(sesion?.localId===localId)return sesion.datos;
  const guardada=await SecureStore.getItemAsync(`ahre.servidor.${localId}`);
  if(!guardada)return null;
  try {const datos=JSON.parse(guardada) as SesionRemota;
    if(typeof datos.token!=='string'||!Number.isFinite(datos.vence)||datos.usuario.id!==localId||datos.dispositivoId!==await obtenerInstalacion()||!Number.isSafeInteger(datos.generacion))return null;
    sesion={localId,datos};return datos;
  } catch{return null;}
}
export async function quitarSesionRemota(localId:string) {
  const anterior=await obtenerSesionRemota(localId);sesion=null;
  await SecureStore.deleteItemAsync(`ahre.servidor.${localId}`);
  if(anterior)void solicitarRemoto('/auth/logout',{},anterior.token).catch(()=>{});
}
export async function autenticarRemoto(correo:string,contrasena:string,crear?:{id:string;nombre:string},reemplazar=false) {
  await comprobarProtocolo();
  let resultado:SesionRemota;
  const dispositivoId=await obtenerInstalacion();
  try {resultado=await solicitarRemoto<SesionRemota>('/auth/login',{correo,contrasena,dispositivoId,reemplazar});}
  catch(error) {
    if(!(error instanceof ErrorRemoto)||error.estado!==401||!crear)throw error;
    resultado=await solicitarRemoto<SesionRemota>('/auth/register',{correo,contrasena,dispositivoId,...crear});
  }
  if(!resultado||typeof resultado.token!=='string'||!Number.isFinite(resultado.vence)||typeof resultado.usuario?.id!=='string')throw new ErrorRemoto(502,'Respuesta de autenticación inválida.');
  return resultado;
}
