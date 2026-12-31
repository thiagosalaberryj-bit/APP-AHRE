import {ejecutarLecturaConConexion} from '../database/connectionQueue';
import {obtenerSesionActual,observarCambioSesion} from '../authentication/sessionService';
import {observarPendientesSociales} from '../social/online/onlineStore';
import {consultarAutorizacion,esPruebaLocal} from './deviceAuthorization';
import type {Conexion} from '../database/types';
import type {CambioSync,TablaSync} from './protocol';

const AGRUPACION=`SELECT json_extract(cambio,'$.tabla') tabla,json_extract(cambio,'$.datos.id') id,MIN(secuencia) orden,MAX(secuencia) ultima FROM sync_outbox WHERE usuario_id=? GROUP BY tabla,id`;
export const contarRegistrosPendientes=(usuarioId:string,conexion:Conexion|null=null)=>ejecutarLecturaConConexion(async c=>Number((await c.getFirstAsync<{n:number}>(`SELECT COUNT(*) n FROM (${AGRUPACION})`,[usuarioId]))?.n||0),conexion);
export const formatearCantidadPendientes=(cantidad:number)=>cantidad>999?'...':String(Math.max(0,cantidad));

// Las nubes comparten la lectura inicial. Los envíos privados ya calculan su
// parte del total, y un cambio social solo necesita contar sus propias filas.
const observadores=new Set<(cantidad:number)=>void>();
const nuevoContador=()=>({usuarioId:'',privados:0,sociales:0,total:0,leyendo:false,repetir:false});
let contador=nuevoContador();
let dejarSesion:()=>void, dejarSocial:()=>void;

function publicarCantidad(){
  const total=contador.privados+contador.sociales;
  if(total===contador.total)return;
  contador.total=total;
  for(const observar of observadores)observar(total);
}
function reiniciarContador(usuarioId:string|null){
  contador=nuevoContador();
  for(const observar of observadores)observar(0);
  if(usuarioId)void recargarContador();
}
async function recargarContador(usuarioId?:string){
  const actual=contador;
  if(actual.usuarioId&&usuarioId&&actual.usuarioId!==usuarioId)return;
  if(actual.leyendo){actual.repetir=true;return;}
  actual.leyendo=true;
  try{
    const inicial=!actual.usuarioId;
    if(inicial){
      const {usuario}=await obtenerSesionActual();
      if(!usuario||esPruebaLocal(await consultarAutorizacion(usuario.id),usuario.correo_electronico))return;
      if(actual!==contador)return;
      actual.usuarioId=usuario.id;
    }
    await ejecutarLecturaConConexion(async c=>{
      if(actual!==contador)return;
      const id=actual.usuarioId;
      const fila=await c.getFirstAsync<{privados:number;sociales:number}>(`SELECT
        ${inicial?'(SELECT COUNT(*) FROM ('+AGRUPACION+'))':'0'} AS privados,
        (SELECT COUNT(*) FROM comandos_sociales_locales WHERE usuario_id=?)
        + (SELECT COUNT(*) FROM datos_sociales_online WHERE usuario_id=? AND clave LIKE 'solicitud-pendiente:%') AS sociales`,
        inicial?[id,id,id]:[id,id]);
      if(actual!==contador||!fila)return;
      if(inicial)actual.privados=fila.privados;
      actual.sociales=fila.sociales;
      publicarCantidad();
    });
  }catch{
    // Conservar el último valor hasta la siguiente señal de cambio.
    actual.usuarioId='';
  }finally{
    actual.leyendo=false;
    if(actual===contador&&actual.repetir){actual.repetir=false;void recargarContador();}
  }
}
export function observarCantidadPendientes(observar:(cantidad:number)=>void){
  observadores.add(observar);
  if(observadores.size===1){
    dejarSesion=observarCambioSesion(reiniciarContador);
    dejarSocial=observarPendientesSociales(recargarContador);
    void recargarContador();
  }
  observar(contador.total);
  return ()=>{
    if(!observadores.delete(observar)||observadores.size)return;
    dejarSesion();dejarSocial();contador=nuevoContador();
  };
}
export async function contarYPublicarPrivados(usuarioId:string){
  const actual=contador;
  const cantidad=await contarRegistrosPendientes(usuarioId);
  if(actual===contador&&observadores.size){
    if(actual.usuarioId===usuarioId){
      actual.privados=cantidad;
      publicarCantidad();
    }else if(!actual.usuarioId&&!actual.leyendo)void recargarContador();
  }
  return cantidad;
}
const NOMBRES:Record<TablaSync,string>={usuarios:'Perfil',depositos:'Depósito',historial_saldos_deposito:'Ajuste de saldo',preferencias:'Preferencias',recurrencias:'Recurrencia',ejecuciones_recurrencia:'Ejecución recurrente',transferencias:'Transferencia',movimientos:'Movimiento',personas:'Persona',salas:'Sala',personas_sala:'Participante de sala',gastos_compartidos:'Gasto compartido',participantes_gasto:'Reparto de gasto',deudas:'Deuda',pagos_sociales:'Pago'};
export interface RegistroPendiente {id:string;titulo:string;descripcion:string;accion:string;fecha:string;importe:number|null;}
export interface DatosPendientes {total:number;registros:RegistroPendiente[];soloLocal:boolean;ultimaSincronizacion:string|null;}
export async function consultarPendientes(limite=30,desplazamiento=0):Promise<DatosPendientes>{
  const {usuario}=await obtenerSesionActual();
  if(!usuario)return {total:0,registros:[],soloLocal:false,ultimaSincronizacion:null};
  if(esPruebaLocal(await consultarAutorizacion(usuario.id),usuario.correo_electronico))return {total:0,registros:[],soloLocal:true,ultimaSincronizacion:null};
  const cantidad=Math.min(100,Math.max(1,limite)),inicio=Math.max(0,desplazamiento);
  const {total,ultima,filas,sociales}=await ejecutarLecturaConConexion(async c=>({
    total:await contarRegistrosPendientes(usuario.id,c),
    sociales:await consultarPendientesSociales(usuario.id,c),
    ultima:await c.getFirstAsync<{fecha:string}>('SELECT fecha FROM sync_last_success WHERE usuario_id=?',[usuario.id]),
    filas:await c.getAllAsync<{tabla:TablaSync;id:string;cambio:string;fecha:string|null}>(`SELECT g.tabla,g.id,o.cambio,d.fecha FROM (${AGRUPACION}) g JOIN sync_outbox o ON o.secuencia=g.ultima LEFT JOIN sync_local_dates d ON d.secuencia=o.secuencia ORDER BY COALESCE(d.fecha,'') DESC,g.ultima DESC LIMIT ? OFFSET ?`,[usuario.id,inicio+cantidad,0])}));
  const privados:RegistroPendiente[]=filas.map(f=>{
    const {datos,accion}=JSON.parse(f.cambio) as CambioSync;
    const nombre=typeof datos.nombre==='string'?datos.nombre:typeof datos.descripcion==='string'?datos.descripcion:undefined;
    const etiqueta=f.tabla==='movimientos'?(datos.tipo==='ingreso'?'Ingreso':datos.tipo==='egreso'?'Egreso':'Movimiento'):NOMBRES[f.tabla];
    const importe=[datos.monto,datos.monto_total,f.tabla==='depositos'?datos.saldo_actual:undefined].find(v=>typeof v==='number');
    const accionVisible=accion==='eliminar'?'Eliminación':datos.activo===0||datos.activa===0?'Desactivación':datos.estado==='cancelada'||datos.estado==='cancelado'?'Cancelación':datos.estado==='anulado'||datos.anulado===1?'Anulación':datos.estado==='cerrada'?'Cierre':'Actualización';
    return {id:`${f.tabla}:${f.id}`,titulo:nombre?`${etiqueta}: ${nombre}`:etiqueta,accion:accionVisible,descripcion:`${accionVisible} pendiente de confirmar en el servidor.`,fecha:f.fecha??'',importe:typeof importe==='number'?importe:null};
  });
  return {total:total+sociales.length,soloLocal:false,ultimaSincronizacion:ultima?.fecha??null,registros:[...privados,...sociales].sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(inicio,inicio+cantidad)};
}

async function consultarPendientesSociales(usuarioId:string,c:Conexion):Promise<RegistroPendiente[]>{
  const comandos=await c.getAllAsync<{id:string;datos:string;error:string|null;fecha_creacion:string}>('SELECT id,datos,error,fecha_creacion FROM comandos_sociales_locales WHERE usuario_id=? ORDER BY secuencia DESC',[usuarioId]);
  const solicitudes=await c.getAllAsync<{clave:string;datos:string}>("SELECT clave,datos FROM datos_sociales_online WHERE usuario_id=? AND clave LIKE 'solicitud-pendiente:%'",[usuarioId]);
  return [...comandos.map(f=>{const d=JSON.parse(f.datos) as import('../social/online/types').ComandoOnline;return {id:'social:'+f.id,titulo:d.gasto?'Gasto de sala: '+d.gasto.descripcion:d.tipo==='guardar_lista'?'Lista de gastos de sala':d.tipo==='cerrar'?'Cierre de sala':d.tipo==='integrantes'?'Personas de sala':'Cambio de sala',descripcion:f.error||'Cambio compartido pendiente de confirmar en el servidor.',accion:f.error?'Requiere revisión':'Envío social',fecha:f.fecha_creacion,importe:d.gasto?.monto??null};}),...solicitudes.map(f=>{const d=JSON.parse(f.datos) as {datos:{texto:string};fecha?:string;error?:string};return {id:'social:'+f.clave,titulo:'Solicitud: '+d.datos.texto,descripcion:d.error||'Solicitud pendiente de enviar al administrador.',accion:d.error?'Requiere revisión':'Solicitud',fecha:d.fecha||'',importe:null};})];
}
