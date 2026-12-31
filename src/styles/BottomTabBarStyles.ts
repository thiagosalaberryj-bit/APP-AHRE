import { StyleSheet } from 'react-native';
import { BORDES, ESPACIADO, TIPOGRAFIA } from './globalStyles';

export const estilosBarra = StyleSheet.create({
  marco: { borderTopWidth: StyleSheet.hairlineWidth },
  fila: { flexDirection: 'row' },
  elemento: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', paddingVertical: ESPACIADO.minimo },
  indicador: { position: 'absolute', top: 0, left: 0, width: 36, height: 3, borderRadius: 2 },
  iconoNuevo: {
    width: ESPACIADO.enorme,
    height: ESPACIADO.enorme,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDES.radios.campo,
  },
  etiqueta: { fontFamily: TIPOGRAFIA.familias.principal, fontSize: 11, textAlign: 'center' },
  panel: { flexDirection: 'row', padding: ESPACIADO.pequeno, gap: ESPACIADO.pequeno, borderBottomWidth: StyleSheet.hairlineWidth },
  opcion: { flex: 1 },
  accion: { alignItems: 'center', justifyContent: 'center', minHeight: 64, gap: ESPACIADO.minimo, borderRadius: BORDES.radios.campo },
  textoAccion: { fontSize: TIPOGRAFIA.tamanos.secundario, fontWeight: TIPOGRAFIA.pesos.seminegrita },
});
