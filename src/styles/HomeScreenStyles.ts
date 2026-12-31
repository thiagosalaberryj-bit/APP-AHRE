import type { Tema } from './colors';
import { StyleSheet } from 'react-native';

import { COLORES_MARCA } from './colors';
import { ESPACIADO, TIPOGRAFIA, MARGEN_LATERAL_PANTALLA } from './globalStyles';

export const TAMANO_CONTROL_DESLIZADOR = 52;

export function crearEstilosInicio(
  tema: Tema,
  tamanoMarca: number,
  tamanoLetras: number,
  anchoDeslizador: number,
  anchoLogoCarga: number,
  altoLogoCarga: number,
) {
  const altoDeslizador = TAMANO_CONTROL_DESLIZADOR + ESPACIADO.pequeno * 2;
  const colorLetras = tema.nombre === 'oscuro' ? '#FFFFFF' : COLORES_MARCA.verdeOscuro;
  const colorEstela = tema.nombre === 'oscuro' ? tema.borde : tema.botonPrincipalTexto;

  return StyleSheet.create({
    pantalla: {
      flex: 1,
      overflow: 'hidden',
    },
    areaSegura: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    pantallaCarga: {
      flex: 1,
      paddingHorizontal: MARGEN_LATERAL_PANTALLA,
    },
    contenidoCarga: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    marcaCarga: {
      width: anchoLogoCarga,
      height: altoLogoCarga,
    },
    filaEstadoCarga: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: ESPACIADO.medio,
    },
    textoEstadoCarga: {
      flex: 1,
      textAlign: 'center',
      color: tema.textoSecundario,
      fontFamily: TIPOGRAFIA.familias.principal,
      fontSize: TIPOGRAFIA.tamanos.secundario,
      fontWeight: TIPOGRAFIA.pesos.medio,
    },
    contenido: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: MARGEN_LATERAL_PANTALLA,
    },
    marca: {
      width: tamanoMarca,
      height: tamanoMarca,
      marginTop: ESPACIADO.grande,
      flexShrink: 0,
    },
    areaNombre: {
      flex: 1,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    nombre: {
      alignItems: 'center',
      justifyContent: 'center',
      transform: [
        {
          translateY:
            (altoDeslizador + ESPACIADO.extraGrande - tamanoMarca - ESPACIADO.grande) / 2,
        },
      ],
    },
    letras: {
      color: colorLetras,
      fontFamily: TIPOGRAFIA.familias.principal,
      fontSize: tamanoLetras,
      fontWeight: '900',
      letterSpacing: tamanoLetras * 0.2,
      lineHeight: tamanoLetras * 1.12,
      textAlign: 'center',
      textShadowColor: tema.nombre === 'oscuro' ? tema.fondo : COLORES_MARCA.verdeMedio,
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 5,
    },
    deslizador: {
      width: anchoDeslizador,
      height: altoDeslizador,
      flexShrink: 0,
      justifyContent: 'center',
      marginBottom: ESPACIADO.extraGrande,
      backgroundColor: tema.botonSecundario,
      borderColor: tema.nombre === 'oscuro' ? tema.borde : COLORES_MARCA.verdeMedio,
      borderRadius: 20,
      borderWidth: 1,
      overflow: 'hidden',
    },
    colaRellenoDeslizador: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colorEstela,
      borderTopLeftRadius: 20,
      borderBottomLeftRadius: 20,
    },
    rellenoDeslizador: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colorEstela,
      borderTopLeftRadius: 0,
      borderBottomLeftRadius: 0,
      borderTopRightRadius: 20,
      borderBottomRightRadius: 20,
    },
    textoDeslizador: {
      position: 'absolute',
      left: ESPACIADO.pequeno,
      right: ESPACIADO.pequeno,
      color: tema.botonSecundarioTexto,
      fontFamily: TIPOGRAFIA.familias.principal,
      fontSize: TIPOGRAFIA.tamanos.secundario + 1,
      fontWeight: TIPOGRAFIA.pesos.seminegrita,
      textAlign: 'center',
    },
    textoIniciando: {
      color: tema.botonSecundarioTexto,
      fontWeight: TIPOGRAFIA.pesos.negrita,
    },
    controlDeslizador: {
      position: 'absolute',
      left: ESPACIADO.pequeno,
      top: ESPACIADO.pequeno,
      width: TAMANO_CONTROL_DESLIZADOR,
      height: TAMANO_CONTROL_DESLIZADOR,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: COLORES_MARCA.verdeClaro,
      borderRadius: 15,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.18,
      shadowRadius: 3,
      elevation: 3,
    },
    controlDeslizadorIniciando: {
      backgroundColor: tema.botonSecundario,
    },
    flecha: {
      width: 30,
      height: 30,
      lineHeight: 30,
      textAlign: 'center',
      textAlignVertical: 'center',
    },
  });
}
