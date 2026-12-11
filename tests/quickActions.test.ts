import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCargadorComponentes } from './helpers/componentInterface.ts';

test('Nuevo permite tocar, arrastrar hacia una acción y cancelar fuera del menú', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 1000 });
  let indice = 0;
  const valores: unknown[] = [];
  function celda<T>(inicial: T): [T, (valor: T) => void] {
    const i = indice++;
    if (i >= valores.length) valores.push(inicial);
    return [valores[i] as T, valor => { valores[i] = valor; }];
  }
  const { cargar } = crearCargadorComponentes(process.cwd(), {
    react: { useState: celda, useRef: (valor: unknown) => celda({ current: valor })[0],
      useEffect: () => {}, useContext: (contexto: unknown) => contexto },
    'react-native': { View: 'View', Text: 'Text', Pressable: 'Pressable',
      Animated: { View: 'AnimatedView', Value: class { interpolate() { return 0; } },
        timing: () => ({ start: (final?: (v: object) => void) => final?.({ finished: true }) }) } },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
    '../styles/BottomTabBarStyles': { estilosBarra: {} },
    '../contexts/AppearanceContext': { ContextoApariencia: { tema: {} } },
    '../hooks/useReducedMotion': { useMovimientoReducido: () => true },
    '../hooks/useActionInProgress': { useAccionEnCurso: () => false },
  });
  const Barra = cargar<typeof import('../src/navigation/BottomTabBar.tsx')>('src/navigation/BottomTabBar.tsx').default;
  const destinos: string[] = [];
  const propiedades = { state: { index: 0, routes: [{ key: 'crear', name: 'Nuevo' }] },
    descriptors: { crear: { options: {} } }, navigation: { getParent: () => ({ navigate: (ruta: string) => destinos.push(ruta) }) } };
  function dibujar() {
    indice = 0;
    const [panel, fila] = Barra(propiedades as never).props.children;
    return { panel, nuevo: fila.props.children[1][0].props };
  }
  const dedo = (x: number, y: number) => ({ nativeEvent: { pageX: x, pageY: y } });
  let { nuevo } = dibujar();
  nuevo.onResponderGrant(dedo(80, 550));
  nuevo.onResponderRelease(dedo(80, 550));
  let { panel } = dibujar();
  assert.ok(panel);
  panel.props.children[0].props.children.props.children.props.onPress();
  assert.deepEqual(destinos, ['OCR']);

  nuevo = dibujar().nuevo;
  nuevo.onResponderGrant(dedo(80, 550));
  t.mock.timers.tick(25);
  panel = dibujar().panel;
  panel.props.children[1].props.onLayout({ currentTarget: { measure: (f: Function) => f(0, 0, 90, 50, 60, 440) } });
  nuevo.onResponderMove(dedo(75, 465));
  nuevo.onResponderRelease(dedo(75, 465));
  assert.deepEqual(destinos, ['OCR', 'Ingreso']);

  nuevo = dibujar().nuevo;
  nuevo.onResponderGrant(dedo(80, 550));
  t.mock.timers.tick(25);
  nuevo.onResponderMove(dedo(15, 230));
  nuevo.onResponderRelease(dedo(15, 230));
  assert.equal(dibujar().panel, false);
  assert.deepEqual(destinos, ['OCR', 'Ingreso']);
});
