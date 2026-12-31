import {requireOptionalNativeModule} from 'expo';

interface ModuloConectividad {
  addListener(evento:'cambioRed', recibir:(evento:{disponible:boolean;cambioDeRed:boolean})=>void):{remove():void};
}

export function observarRed(recibir:(disponible:boolean,cambioDeRed:boolean)=>void) {
  const modulo = requireOptionalNativeModule<ModuloConectividad>('AhreConnectivity');
  const escucha = modulo?.addListener('cambioRed', evento => recibir(evento.disponible,evento.cambioDeRed));
  return () => escucha?.remove();
}
