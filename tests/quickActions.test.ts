import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCargadorComponentes } from './helpers/componentInterface.ts';

import { TEMAS } from '../src/styles/colors.ts';

for (const tema of [TEMAS.claro, TEMAS.oscuro]) for (const reducido of [true,false])
test(`Nuevo acepta toque, arrastre, cancelación y Atrás en ${tema.nombre}, movimiento reducido=${reducido}`, t => {
  let atras = () => false;
  const duraciones: number[] = [];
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
      useEffect: (accion: () => unknown) => accion(), useContext: (contexto: unknown) => contexto },
    'react-native': { View: 'View', Text: 'Text', Pressable: 'Pressable',
      StyleSheet: {create: (estilos: object) => estilos, hairlineWidth: 1},
      BackHandler: {addEventListener: (evento:string,fn:()=>boolean) => {
        assert.equal(evento,'hardwareBackPress');
        atras = fn;
        return { remove:()=>{} };
      }},
      Animated: { View: 'AnimatedView', Value: class { interpolate() { return 0; } },
        timing: (_:unknown,{duration}:{duration:number}) => { duraciones.push(duration); return { start: (final?: (v: object) => void) => final?.({ finished: true }) }; } } },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
    '../contexts/AppearanceContext': { ContextoApariencia: { tema } },
    '../hooks/useReducedMotion': { useMovimientoReducido: () => reducido },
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
  const [fondo, etiqueta] = nuevo.children;
  const [forma, color] = fondo.props.style;
  assert.ok(forma.width >= 24 && forma.width === forma.height);
  assert.equal(forma.alignItems, 'center');
  assert.equal(forma.justifyContent, 'center');
  assert.equal(color.backgroundColor, tema.botonPrincipal);
  assert.equal(fondo.props.pointerEvents, 'none');
  assert.equal(etiqueta.props.children, 'Nuevo');
  assert.ok(nuevo.style.minHeight >= 48);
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
  nuevo = dibujar().nuevo;
  nuevo.onResponderGrant(dedo(80,550));
  nuevo.onResponderRelease(dedo(80,550));
  assert.ok(dibujar().panel);
  assert.equal(atras(),true);
  assert.equal(dibujar().panel,false);
  assert.deepEqual(destinos,['OCR','Ingreso']);
  assert.ok(duraciones.length && duraciones.every(ms=>ms===(reducido?0:140)));
});
