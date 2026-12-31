import {obtenerSesionRemota,solicitarRemoto,URL_SERVIDOR} from './remote';

export type AvisoCanal = {
  tipo:string; canal:string; id?:number; hasta?:number; trabajoId?:string; version?:string;
};
type Suscripcion = {
  usuarioId:string;
  canal:string;
  cursor:number;
  aplicar:(aviso:AvisoCanal)=>Promise<number|undefined>;
  conexion?:(activa:boolean)=>void;
};
type Entrada = Suscripcion & {
  modo:'esperando'|'anterior'|'confirmado';
  enCurso:boolean;
  errores:number;
  pendiente?:AvisoCanal;
  reintento?:ReturnType<typeof setTimeout>;
};
const posicion=(id:unknown):id is number=>typeof id==='number'&&Number.isSafeInteger(id)&&id>=0;

// Si cae un servidor, el primer intento queda repartido entre 0,5 y 3,5 s.
// Los fallos sucesivos conservan el retroceso exponencial con tope de 30 s.
function demoraSinRespuesta(progresiva:number){
  const minimo=progresiva/2;
  return minimo+Math.floor(Math.random()*Math.min(3*progresiva,30000-minimo));
}

async function pedirTicket(usuarioId:string){
  const sesion=await obtenerSesionRemota(usuarioId);
  if(!sesion)throw Error('Sesión remota no disponible.');
  const {ticket}=await solicitarRemoto<{ticket:string}>('/social/realtime-ticket',{},sesion.token);
  return ticket;
}

export function crearTransporte(
  obtenerTicket=pedirTicket,
  crearSocket=(ticket:string)=>new WebSocket(URL_SERVIDOR.replace(/^http/,'ws')+'/social/ws',['ahre.social.v1','ticket.'+ticket]),
){
  const entradas=new Map<string,Entrada>();
  let cuenta:string|null=null, socket:WebSocket|null=null;
  let generacion=0,conectando=false,fallos=0;
  let restablecerDesde=0;
  let reconexion:ReturnType<typeof setTimeout>|undefined;
  let espera:ReturnType<typeof setTimeout>|undefined;
  let respaldo:ReturnType<typeof setTimeout>|undefined;
  const actuales=()=>[...entradas.values()].filter(e=>e.usuarioId===cuenta);
  const vigente=(e:Entrada)=>cuenta===e.usuarioId&&entradas.get(e.canal)===e;
  function enviar(datos:object){
    if(socket?.readyState!==1)return;
    try{socket.send(JSON.stringify(datos));}catch{socket.close();}
  }
  function suscribir(e:Entrada){
    enviar({canal:e.canal,desde:e.cursor});
  }
  function cerrar(conservarRespaldo=false){
    generacion++;conectando=false;
    restablecerDesde=0;
    clearTimeout(reconexion);reconexion=undefined;
    clearTimeout(espera);
    if(!conservarRespaldo){clearTimeout(respaldo);respaldo=undefined;}
    const anterior=socket;
    socket=null;
    for(const e of entradas.values()){
      clearTimeout(e.reintento);e.reintento=undefined;
      e.modo='esperando';e.pendiente=undefined;e.errores=0;
      e.conexion?.(false);
    }
    anterior?.close();
  }

  // El cursor del socket solo avanza después de aplicar y persistir la respuesta HTTP.
  async function atender(e:Entrada,aviso:AvisoCanal){
    if(!vigente(e))return;
    if(posicion(aviso.id)&&aviso.id<=e.cursor)return;
    if(aviso.tipo==='recuperar'&&aviso.hasta===e.cursor&&!e.canal.startsWith('mp:')){
      enviar({canal:e.canal,confirmado:e.cursor});
      return;
    }
    if(e.enCurso){e.pendiente=aviso;return;}
    e.enCurso=true;
    const turno=generacion;
    try{
      const aplicado=await e.aplicar(aviso);
      if(!vigente(e)||turno!==generacion||!posicion(aplicado))return;
      e.cursor=aplicado;e.errores=0;
      clearTimeout(e.reintento);e.reintento=undefined;
      if(e.modo==='confirmado')enviar({canal:e.canal,confirmado:aplicado});
    }catch{
      if(vigente(e)&&turno===generacion&&!e.reintento&&e.errores<3){
        e.reintento=setTimeout(()=>{
          e.reintento=undefined;
          if(vigente(e))void atender(e,{tipo:'recuperar',canal:e.canal});
        },2000*2**e.errores++);
      }
    }finally{
      e.enCurso=false;
      const pendiente=e.pendiente;
      e.pendiente=undefined;
      if(pendiente&&vigente(e))void atender(e,pendiente);
    }
  }
  function revisarRespaldo(){
    if(!actuales().some(e=>e.modo!=='confirmado')){
      clearTimeout(respaldo);respaldo=undefined;return;
    }
    if(respaldo)return;
    // Solo hay respaldo HTTP mientras falta el transporte o la API es anterior.
    respaldo=setTimeout(()=>{
      respaldo=undefined;
      for(const e of actuales())if(e.modo!=='confirmado')void atender(e,{tipo:'recuperar',canal:e.canal});
      revisarRespaldo();
    },15000);
  }
  function reconectar(reintentarDesde=0){
    cerrar(true);
    if(!actuales().length)return;
    const progresiva=Math.min(30000,1000*2**Math.min(fallos++,5));
    // Evitar que toda una red vuelva a pedir tickets al mismo milisegundo.
    const restante=reintentarDesde-Date.now();
    const demora=restante>0 ? Math.min(2147483647,Math.max(progresiva,restante)+Math.floor(Math.random()*1000)) : demoraSinRespuesta(progresiva);
    reconexion=setTimeout(()=>{reconexion=undefined;void conectar();},demora);
    revisarRespaldo();
  }
  async function conectar(){
    if(!cuenta||socket||conectando||reconexion||!actuales().length)return;
    // La recuperación HTTP de la pantalla puede avanzar durante esta espera.
    const restante=restablecerDesde-Date.now();
    restablecerDesde=0;
    if(restante>0){
      reconexion=setTimeout(()=>{reconexion=undefined;void conectar();},restante);
      return;
    }
    const turno=generacion;
    conectando=true;
    try{
      const ticket=await obtenerTicket(cuenta);
      if(turno!==generacion||!actuales().length)return;
      const ws=crearSocket(ticket);
      socket=ws;
      espera=setTimeout(()=>{if(socket===ws)reconectar();},8000);
      ws.onopen=()=>{
        if(socket!==ws)return;
        for(const e of actuales())suscribir(e);
        revisarRespaldo();
      };
      ws.onmessage=evento=>{
        if(socket!==ws)return;
        try{
          const aviso=JSON.parse(String(evento.data)) as AvisoCanal;
          if(aviso.tipo==='conectado')return;
          const e=entradas.get(aviso.canal);
          if(!e||!vigente(e))return;
          if(aviso.tipo==='recuperar'){
            clearTimeout(espera);fallos=0;
            if(posicion(aviso.hasta))e.modo='confirmado';
            else if(e.modo==='esperando')e.modo='anterior';
            e.conexion?.(true);
            revisarRespaldo();
            // Un recordatorio sin marca no debe interpretarse como confirmación.
            if(e.modo==='confirmado'&&!posicion(aviso.hasta)&&e.canal.startsWith('mp:')){
              suscribir(e);return;
            }
          }
          void atender(e,aviso);
        }catch{reconectar();}
      };
      ws.onerror=()=>{if(socket===ws)reconectar();};
      ws.onclose=evento=>{
        if(socket!==ws)return;
        if(evento?.code===1008)for(const e of actuales())void atender(e,{tipo:'recuperar',canal:e.canal});
        reconectar();
      };
    }catch(error){
      const desde=error && typeof error==='object' && 'reintentarDesde' in error ? error.reintentarDesde : undefined;
      if(turno===generacion)reconectar(typeof desde==='number'?desde:0);
    }
    finally{if(turno===generacion)conectando=false;}
  }

  function activar(usuarioId:string|null,trasCorte=false){
    if(cuenta===usuarioId)return;
    cerrar();cuenta=usuarioId;fallos=0;
    if(cuenta&&trasCorte)restablecerDesde=Date.now()+Math.floor(Math.random()*3000);
    void conectar();
  }
  function seguir(datos:Suscripcion){
    const entrada:Entrada={...datos,modo:'esperando',enCurso:false,errores:0};
    entradas.set(datos.canal,entrada);
    if(vigente(entrada)){
      if(socket?.readyState===1){suscribir(entrada);revisarRespaldo();}
      else void conectar();
    }
    return ()=>{
      if(entradas.get(datos.canal)!==entrada)return;
      clearTimeout(entrada.reintento);
      entradas.delete(datos.canal);
      if(cuenta!==entrada.usuarioId)return;
      if(!actuales().length){cerrar();return;}
      // El protocolo v1 no permite desuscribirse. Renovar una vez por lote
      // cuando sale un canal del socket abierto y quedan otros interesados.
      if(socket?.readyState===1){cerrar();queueMicrotask(()=>void conectar());}
    };
  }
  return {activar,seguir};
}

export const transporteCompartido=crearTransporte();
