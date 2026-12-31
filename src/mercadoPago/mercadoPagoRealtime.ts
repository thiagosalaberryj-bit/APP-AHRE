import {obtenerSesionActual} from '../authentication/sessionService';
import {transporteCompartido} from '../sync/realtime';

// La pantalla conserva la propiedad del seguimiento. La sesión posee el socket.
export function seguirConsultaMp(
  trabajoId:string,version:string,actualizar:()=>Promise<boolean>,cambiarConexion:(conectada:boolean)=>void,
){
  let cerrada=false;
  let dejar:(()=>void)|undefined;
  function detener(){cerrada=true;dejar?.();}
  void obtenerSesionActual().then(({usuario})=>{
    if(cerrada||!usuario)return;
    dejar=transporteCompartido.seguir({
      usuarioId:usuario.id,canal:'mp:'+usuario.id,cursor:0,conexion:cambiarConexion,
      async aplicar(aviso){
        if(cerrada)return;
        if(aviso.tipo!=='recuperar'&&(aviso.tipo!=='mercado_pago'||aviso.version!==version||
          (trabajoId&&aviso.trabajoId&&aviso.trabajoId!==trabajoId)))return;
        if(!await actualizar())detener();
        return aviso.hasta??aviso.id;
      },
    });
  }).catch(()=>cambiarConexion(false));
  return detener;
}
