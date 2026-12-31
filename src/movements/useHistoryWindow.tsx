import { useMemo, useRef, useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type NativeScrollEvent } from 'react-native';
import { estilosVentana } from '../styles/MovementMonthListStyles';

const TAMANO_BLOQUE = 10;
interface Bloque {
  y: number;
  alto: number;
  visible: boolean;
}
interface Grupo {
  nodo: View | null;
  inicio: number | null;
  bloques: Map<string, Bloque>;
  referencia: (nodo: View | null) => void;
}

// El ScrollView sigue controlando encabezados, anclas y carga al bajar.
// Solo desmontamos grupos de tarjetas que ya tienen una altura real.
export function useVentanaHistorial() {
  const contenido = useRef<View>(null!);
  const [, actualizar] = useState(0);
  return useMemo(() => {
    const grupos = new Map<string, Grupo>();
    let arriba = 0, alto = 0;

    function revisar(grupo: Grupo) {
      if (!alto || grupo.inicio === null) return;
      let cambio = false;
      for (const bloque of grupo.bloques.values()) {
        const y = grupo.inicio + bloque.y;
        const visible = y + bloque.alto >= arriba - alto && y <= arriba + 2 * alto;
        if (visible !== bloque.visible) { bloque.visible = visible; cambio = true; }
      }
      if (cambio) actualizar(n => n + 1);
    }

    function medir(grupo: Grupo) {
      const nodo = grupo.nodo;
      if (!nodo || !contenido.current) return;
      nodo.measureLayout(contenido.current, (_x, y) => {
        if (grupo.nodo !== nodo) return;
        grupo.inicio = y;
        revisar(grupo);
      });
    }

    function crearGrupo(clave: string): Grupo {
      const grupo: Grupo = {
        nodo: null, inicio: null, bloques: new Map(),
        referencia(nodo) {
          grupo.nodo = nodo;
          if (nodo) { grupos.set(clave, grupo); medir(grupo); }
          else grupos.delete(clave);
        },
      };
      return grupo;
    }

    function renderizar<T extends {id: string}>(clave: string, filas: T[], tarjeta: (fila: T, indice: number) => ReactNode) {
      const grupo = grupos.get(clave) ?? crearGrupo(clave);
      const partes: ReactNode[] = [];
      const vigentes = new Set<string>();
      for (let i = 0; i < filas.length; i += TAMANO_BLOQUE) {
        const fin = Math.min(i + TAMANO_BLOQUE, filas.length);
        const id = JSON.stringify([i, filas[i].id, filas[fin - 1].id, fin]);
        vigentes.add(id);
        const bloque = grupo.bloques.get(id);
        const oculto = bloque && !bloque.visible;
        const ubicar = ({nativeEvent: {layout}}: LayoutChangeEvent) => {
          if (layout.height <= 0) return;
          grupo.bloques.set(id, {y: layout.y, alto: layout.height, visible: !oculto});
          revisar(grupo);
        };
        partes.push(<View key={id} onLayout={ubicar} style={oculto ? {height: bloque.alto} : estilosVentana.bloque}>
          {oculto ? null : filas.slice(i, fin).map((fila, j) => tarjeta(fila, i + j))}
        </View>);
      }
      for (const id of grupo.bloques.keys()) if (!vigentes.has(id)) grupo.bloques.delete(id);
      return <View testID="historial-virtual" ref={grupo.referencia} collapsable={false}
        onLayout={() => medir(grupo)} style={estilosVentana.bloque}>{partes}</View>;
    }

    return {
      contenido, renderizar,
      alCambiarTamano: () => grupos.forEach(medir),
      alDesplazar(evento: NativeScrollEvent) {
        arriba = Math.max(0, evento.contentOffset.y);
        alto = evento.layoutMeasurement?.height || alto;
        grupos.forEach(revisar);
      },
    };
  }, []);
}
