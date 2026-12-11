import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RUTAS } from '../constants/routes';
import { ContextoApariencia } from '../contexts/AppearanceContext';
import { useMovimientoReducido } from '../hooks/useReducedMotion';
import { useAccionEnCurso } from '../hooks/useActionInProgress';
import { estilosBarra as estilos } from '../styles/BottomTabBarStyles';

const ACCIONES = [
  { etiqueta: 'Escanear', icono: 'scan-outline', ruta: RUTAS.OCR },
  { etiqueta: 'Ingreso', icono: 'arrow-down-circle-outline', ruta: RUTAS.INGRESO },
  { etiqueta: 'Egreso', icono: 'arrow-up-circle-outline', ruta: RUTAS.EGRESO },
] as const;
type Accion = typeof ACCIONES[number];
type Zona = { x: number; y: number; ancho: number; alto: number };

export default function BarraPestanasInferior({ state: estado, descriptors: descriptores, navigation: navegacion }: BottomTabBarProps) {
  const { tema } = useContext(ContextoApariencia);
  const ocupado = useAccionEnCurso();
  const margenes = useSafeAreaInsets();
  const [ancho, establecerAncho] = useState(0);
  const reducido = useMovimientoReducido();
  const indicador = useRef(new Animated.Value(0)).current;
  const apertura = useRef(new Animated.Value(0)).current;
  const [visible, mostrar] = useState(false);
  const abierto = useRef(false);
  const [activa, resaltar] = useState<string | null>(null);
  const zonas = useRef(new Map<string, Zona>()).current;
  const gesto = useRef<{ x: number; y: number; arrastro: boolean; estabaAbierto: boolean; inicio: number } | null>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => { if (espera.current) clearTimeout(espera.current); };
  }, []);
  useEffect(() => {
    if (!ancho) return;
    const destino = (estado.index + 0.5) * ancho / estado.routes.length - 18;
    const movimiento = Animated.timing(indicador, { toValue: destino, duration: reducido ? 0 : 190, useNativeDriver: true });
    movimiento.start();
    return () => movimiento.stop();
  }, [ancho, estado.index, estado.routes.length, indicador, reducido]);

  function cambiarMenu(abrir: boolean) {
    abierto.current = abrir;
    if (abrir) mostrar(true);
    else resaltar(null);
    Animated.timing(apertura, { toValue: abrir ? 1 : 0, duration: reducido ? 0 : 140, useNativeDriver: true }).start(({finished}) => {
      if (finished && !abierto.current) { mostrar(false); zonas.clear(); }
    });
  }
  useEffect(() => {
    if (!visible) return;
    const escucha = BackHandler.addEventListener('hardwareBackPress', () => { cambiarMenu(false); return true; });
    return () => escucha.remove();
  }, [visible, reducido]);

  function elegir(accion: Accion) {
    if (!abierto.current || ocupado) return;
    cambiarMenu(false);
    navegacion.getParent()?.navigate(accion.ruta, undefined);
  }
  function bajoElDedo(x: number, y: number) {
    return ACCIONES.find(accion => {
      const zona = zonas.get(accion.ruta);
      return zona && x >= zona.x && x < zona.x + zona.ancho && y >= zona.y && y < zona.y + zona.alto;
    });
  }
  function iniciar(evento: GestureResponderEvent) {
    const { pageX: x, pageY: y } = evento.nativeEvent;
    gesto.current = { x, y, arrastro: false, estabaAbierto: abierto.current, inicio: Date.now() };
    espera.current = setTimeout(() => { if (!abierto.current) cambiarMenu(true); }, 20);
  }
  function mover(evento: GestureResponderEvent) {
    const actual = gesto.current;
    if (!actual) return;
    const { pageX: x, pageY: y } = evento.nativeEvent;
    if (Math.hypot(x - actual.x, y - actual.y) >= 8) actual.arrastro = true;
    if (actual.arrastro && Date.now() - actual.inicio >= 20) resaltar(bajoElDedo(x, y)?.ruta ?? null);
  }
  function terminar(evento?: GestureResponderEvent) {
    if (espera.current) clearTimeout(espera.current);
    const actual = gesto.current;
    gesto.current = null;
    if (!actual || !evento) { cambiarMenu(false); return; }
    const {pageX: x, pageY: y} = evento.nativeEvent;
    if (actual.arrastro || Math.hypot(x - actual.x, y - actual.y) >= 8) {
      const accion = bajoElDedo(x, y);
      if (accion && Date.now() - actual.inicio >= 20) elegir(accion);
      else cambiarMenu(false);
    } else cambiarMenu(!actual.estabaAbierto);
  }

  return <View style={[estilos.marco, { backgroundColor: tema.navegacion, borderColor: tema.navegacionBorde, paddingBottom: margenes.bottom }]}>
    {visible && <View style={[estilos.panel, { borderColor: tema.borde }]}>
      {ACCIONES.map(accion => <View key={accion.ruta} collapsable={false} style={estilos.opcion}
        onLayout={evento => {
          evento.currentTarget.measure((_x, _y, anchoZona, alto, x, y) => zonas.set(accion.ruta, { x, y, ancho: anchoZona, alto }));
        }}>
        <Animated.View style={{ opacity: apertura, transform: [{ translateY: apertura.interpolate({inputRange:[0,1],outputRange:[6,0]}) }] }}>
          <Pressable accessibilityRole="button" onPress={() => elegir(accion)}
            style={[estilos.accion, {backgroundColor: activa === accion.ruta ? tema.botonPrincipal : tema.botonSecundario}]}>
            <Ionicons name={accion.icono} size={22} color={activa === accion.ruta ? tema.botonPrincipalTexto : tema.botonSecundarioTexto} />
            <Text style={[estilos.textoAccion, {color: activa === accion.ruta ? tema.botonPrincipalTexto : tema.botonSecundarioTexto}]}>{accion.etiqueta}</Text>
          </Pressable>
        </Animated.View>
      </View>)}
    </View>}
    <View style={estilos.fila} onLayout={evento => establecerAncho(evento.nativeEvent.layout.width)}>
      {ancho > 0 && <Animated.View pointerEvents="none" style={[estilos.indicador, { backgroundColor: tema.foco, transform: [{ translateX: indicador }] }]} />}
      {estado.routes.map((ruta, indice) => {
        const opciones = descriptores[ruta.key].options;
        const esNuevo = ruta.name === RUTAS.NUEVO;
        const seleccionada = estado.index === indice;
        const bloqueada = ocupado;
        const etiqueta = typeof opciones.tabBarLabel === 'string' ? opciones.tabBarLabel : opciones.title ?? ruta.name;
        const color = bloqueada ? tema.deshabilitado : seleccionada ? tema.foco : tema.navegacionTexto;
        const icono = opciones.tabBarIcon?.({ focused: seleccionada, color: esNuevo ? tema.botonPrincipalTexto : color, size: 24 });
        if (esNuevo) return <View key={ruta.key} accessible accessibilityRole="button" accessibilityLabel="Nuevo"
          accessibilityHint="Abre las acciones rápidas" accessibilityState={{disabled: bloqueada, expanded: visible}}
          accessibilityActions={[{name:'activate'}]} onAccessibilityAction={() => { if (!bloqueada) cambiarMenu(!abierto.current); }}
          onAccessibilityTap={() => { if (!bloqueada) cambiarMenu(!abierto.current); }}
          onStartShouldSetResponder={() => !bloqueada} onResponderGrant={iniciar} onResponderMove={mover}
          onResponderRelease={terminar} onResponderTerminate={() => terminar()} onResponderTerminationRequest={() => false}
          style={estilos.elemento}>
          <View pointerEvents="none" style={[estilos.iconoNuevo,{backgroundColor: bloqueada ? tema.deshabilitado : tema.botonPrincipal}]}>{icono}</View>
          <Text style={[estilos.etiqueta, {color}]}>{etiqueta}</Text>
        </View>;
        return <Pressable key={ruta.key} accessibilityRole="tab" accessibilityLabel={opciones.tabBarAccessibilityLabel ?? etiqueta}
          accessibilityState={{selected: seleccionada, disabled: bloqueada}} disabled={bloqueada} testID={opciones.tabBarButtonTestID}
          style={estilos.elemento} onLongPress={() => navegacion.emit({type:'tabLongPress', target:ruta.key})}
          onPress={() => {
            if (abierto.current) cambiarMenu(false);
            const evento = navegacion.emit({type:'tabPress', target:ruta.key, canPreventDefault:true});
            if (!evento.defaultPrevented && !seleccionada) navegacion.navigate(ruta.name, ruta.params);
          }}>
          {icono}<Text style={[estilos.etiqueta, {color}]}>{etiqueta}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}
