import { useVentanaHistorial } from './useHistoryWindow';
import { useCallback, useMemo, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollView, View } from 'react-native';
import { crearCargaVisible } from './visibleLoadMore';

type EventoScroll = NativeSyntheticEvent<NativeScrollEvent>;

export function usePaginaVisible(contexto: unknown, clave: string | null, cargar: () => void) {
  const ventana = useVentanaHistorial();
  const vista = useRef<ScrollView | null>(null);
  const boton = useRef<View | null>(null);
  const pagina = useRef({ clave, cargar });
  pagina.current = { clave, cargar };
  const control = useMemo(() => crearCargaVisible(
    recibir => {
      const nodo = vista.current?.getNativeScrollRef();
      if (nodo) nodo.measureInWindow(recibir);
      else recibir(0, 0, 0, 0);
    },
    () => {
      const nodo = boton.current;
      const { clave } = pagina.current;
      if (!nodo || !clave) return [];
      return [{ clave, medir: recibir => nodo.measureInWindow(recibir), cargar: () => pagina.current.cargar() }];
    },
  ), []);
  // Invalidar las mediciones al cambiar de filtro, de período o de pantalla.
  useFocusEffect(useCallback(() => control.terminar, [control, contexto]));
  return {
    boton, ventana,
    eventos: {
      ref: vista, innerViewRef: ventana.contenido, onContentSizeChange: ventana.alCambiarTamano,
      alVolverAlInicio: control.terminar,
      onScrollBeginDrag: (evento: EventoScroll) => control.iniciar(evento.nativeEvent.contentOffset.y),
      onScroll: (evento: EventoScroll) => {
        ventana.alDesplazar(evento.nativeEvent);
        control.desplazar(Math.max(0, evento.nativeEvent.contentOffset.y));
      },
      onScrollEndDrag: control.terminarArrastre,
      onMomentumScrollBegin: control.iniciarInercia,
      onMomentumScrollEnd: control.terminar,
    },
  };
}
