import * as SecureStore from 'expo-secure-store';

import { autenticacionRepositorio } from '../database/repositories/authenticationRepository';
import { ErrorAutenticacion } from './errors';
import { quitarSesionRemota,URL_SERVIDOR } from '../sync/remote';
import {consultarAutorizacion,autorizacionVigenteLocal} from '../sync/deviceAuthorization';
import {guardarRecordatorioIngreso,limpiarCorreoRecordado} from './loginMemory';

const CLAVE_SESION = 'ahre.sesion.usuario_id';
let usuarioIdEnMemoria: string | null = null;
let revisionSesion = 0;
const oyentesSesion = new Set<(usuarioId:string|null)=>void>();
export function observarCambioSesion(oyente:(usuarioId:string|null)=>void) {
  oyentesSesion.add(oyente);
  return () => { oyentesSesion.delete(oyente); };
}
function cambiarSesion(usuarioId:string|null) {
  revisionSesion++;
  usuarioIdEnMemoria = usuarioId;
  for (const oyente of oyentesSesion) oyente(usuarioId);
}

async function limpiarAlmacenamientoSeguro() {
  try {
    await SecureStore.deleteItemAsync(CLAVE_SESION);
    await limpiarCorreoRecordado();
    return true;
  } catch (_error) {
    return false;
  }
}

export async function crearSesion(usuarioId: string, recordar = true) {
  const usuario = await autenticacionRepositorio.consultarUsuarioActivoPorId(usuarioId);
  if (!usuario) {
    throw new ErrorAutenticacion('credenciales_invalidas');
  }
  if(URL_SERVIDOR){
    const autorizacion=await consultarAutorizacion(usuario.id);
    if(!await autorizacionVigenteLocal(autorizacion,usuario.correo_electronico))throw new ErrorAutenticacion('conexion_requerida');
  }

  try {
    await guardarRecordatorioIngreso(usuario.correo_electronico,recordar);
    if (recordar) {
      await SecureStore.setItemAsync(CLAVE_SESION, usuario.id);
    } else {
      await SecureStore.deleteItemAsync(CLAVE_SESION);
    }
  } catch (_error) {
    cambiarSesion(null);
    await limpiarAlmacenamientoSeguro();
    throw new ErrorAutenticacion('sesion_no_disponible');
  }

  cambiarSesion(usuario.id);
  return usuario;
}

export async function obtenerIdentificadorSesionGuardado() {
  try {
    return await SecureStore.getItemAsync(CLAVE_SESION);
  } catch (_error) {
    throw new ErrorAutenticacion('sesion_no_disponible');
  }
}

export async function obtenerSesionActual() {
  const revision = revisionSesion;
  let usuarioId = usuarioIdEnMemoria;

  if (!usuarioId) {
    usuarioId = await obtenerIdentificadorSesionGuardado();
  }

  if (!usuarioId || revision !== revisionSesion) {
    return { usuario: null, inconsistente: false };
  }

  const usuario = await autenticacionRepositorio.consultarUsuarioActivoPorId(usuarioId);
  if(usuario&&URL_SERVIDOR){
    const autorizacion=await consultarAutorizacion(usuario.id);
    const vigente=await autorizacionVigenteLocal(autorizacion,usuario.correo_electronico);
    if(revision!==revisionSesion)return {usuario:null,inconsistente:false};
    if(!vigente){
      cambiarSesion(null);await limpiarAlmacenamientoSeguro();return {usuario:null,inconsistente:false};
    }
  }
  // Una lectura pendiente del contador no puede reabrir una sesión anterior.
  if(revision!==revisionSesion)return {usuario:null,inconsistente:false};
  if (!usuario) {
    cambiarSesion(null);
    const sesionLimpiada = await limpiarAlmacenamientoSeguro();
    if (!sesionLimpiada) {
      throw new ErrorAutenticacion('sesion_no_disponible');
    }

    return { usuario: null, inconsistente: true };
  }

  usuarioIdEnMemoria = usuario.id;
  return { usuario, inconsistente: false };
}

export async function comprobarSesion() {
  const { usuario } = await obtenerSesionActual();
  return Boolean(usuario);
}

export async function cerrarSesion() {
  const anterior=usuarioIdEnMemoria||await obtenerIdentificadorSesionGuardado();
  cambiarSesion(null);
  try {
    await SecureStore.deleteItemAsync(CLAVE_SESION);
    await limpiarCorreoRecordado();
    if(anterior)await quitarSesionRemota(anterior);
  } catch (_error) {
    throw new ErrorAutenticacion('sesion_no_disponible');
  }
}
