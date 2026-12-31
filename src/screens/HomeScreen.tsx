import { useRegresoProtegido } from '../navigation/useSafeGoBack';
import { useContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import * as AutenticacionLocal from 'expo-local-authentication';
import {
  Animated,
  AppState,
  Easing,
  Image,
  PanResponder,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContextoApariencia } from '../contexts/AppearanceContext';
import { ContextoAvisos } from '../contexts/ToastContext';
import BotonDatosPrueba from '../components/DevelopmentDataButton';
import { ErrorAutenticacion } from '../authentication/errors';
import { prepararPanel } from '../dashboard/dashboardData';
import { useMovimientoReducido } from '../hooks/useReducedMotion';
import { obtenerSesionActual } from '../authentication/sessionService';
import { APARIENCIA_PREDETERMINADA } from '../constants/profile';
import { RUTAS } from '../constants/routes';
import { ErrorBaseDatos } from '../database/errors';
import { COLORES_MARCA } from '../styles/colors';
import { ESPACIADO, MARGEN_LATERAL_PANTALLA } from '../styles/globalStyles';
import {
  crearEstilosInicio,
  TAMANO_CONTROL_DESLIZADOR,
} from '../styles/HomeScreenStyles';

const UMBRAL_INICIO = 0.82;

export default function PantallaInicio({ navigation: navegacion }: import('../navigation/types').PropiedadesPantalla) {
  useRegresoProtegido(navegacion);
  const { tema, establecerApariencia } = useContext(ContextoApariencia);
  const contextoAvisos = useContext(ContextoAvisos);
  const mostrarAviso = contextoAvisos?.mostrarAviso;
  const { width: anchoVentana, height: altoVentana } = useWindowDimensions();
  const anchoDeslizador = Math.max(0, anchoVentana - MARGEN_LATERAL_PANTALLA * 2);
  const recorridoDeslizador = Math.max(
    1,
    anchoDeslizador - TAMANO_CONTROL_DESLIZADOR - ESPACIADO.pequeno * 2,
  );
  const tamanoMarca = Math.min(anchoVentana * 0.5, altoVentana * 0.24, 240);
  const tamanoLetras = Math.min(anchoVentana * 0.38, altoVentana * 0.16, 150);
  const anchoLogoCarga = Math.min(anchoVentana * 0.78, 420);
  const altoLogoCarga = Math.min(altoVentana * 0.55, 520);
  const estilos = crearEstilosInicio(
    tema,
    tamanoMarca,
    tamanoLetras,
    anchoDeslizador,
    anchoLogoCarga,
    altoLogoCarga,
  );

  const progreso = useRef(new Animated.Value(0)).current;
  const cuentaValidada = useRef<string | null>(null);
  const progresoActual = useRef(0);
  const inicioArrastre = useRef(0);
  const [iniciando, establecerInicio] = useState(false);
  const [preparandoPruebas, establecerPreparandoPruebas] = useState(false);
  const [cargando, establecerCarga] = useState(false);
  const reducido = useMovimientoReducido();

  const reiniciarDeslizador = useCallback((mensaje: string | null = null, tipo: import('../contexts/ToastContext').TipoAviso = 'error') => {
    establecerCarga(false);
    establecerInicio(false);
    progreso.stopAnimation();
    progresoActual.current = 0;
    inicioArrastre.current = 0;
    Animated.spring(progreso, {
      toValue: 0,
      bounciness: 5,
      useNativeDriver: false,
    }).start();
    if (mensaje) mostrarAviso?.(mensaje, { tipo });
  }, [mostrarAviso, progreso]);

  const procesarInicio = useCallback(async () => {
    if (!navegacion) return;

    try {
      const { usuario } = await obtenerSesionActual();
      if (!usuario) {
        establecerApariencia(APARIENCIA_PREDETERMINADA);
        navegacion.replace(RUTAS.INICIO_SESION);
        return;
      }

      const [hayHardware, hayHuellaConfigurada] = await Promise.all([
        AutenticacionLocal.hasHardwareAsync(),
        AutenticacionLocal.isEnrolledAsync(),
      ]);

      if (!hayHardware || !hayHuellaConfigurada) {
        navegacion.replace(RUTAS.INICIO_SESION);
        return;
      }

      const resultado = await AutenticacionLocal.authenticateAsync({
        promptMessage: 'Usá tu huella para continuar',
        cancelLabel: 'Cancelar',
        disableDeviceFallback: true,
      });

      if (!resultado.success) {
        if (['not_available', 'not_enrolled', 'passcode_not_set', 'user_fallback', 'lockout'].includes(('error' in resultado ? resultado.error : ""))) {
          mostrarAviso?.(
            'No se pudo validar la huella. Iniciá sesión con tu contraseña.',
            { tipo: 'informacion' },
          );
          navegacion.replace(RUTAS.INICIO_SESION);
          return;
        }

        const fueCancelada = ['user_cancel', 'app_cancel', 'system_cancel'].includes(('error' in resultado ? resultado.error : '') || '');
        reiniciarDeslizador(
          fueCancelada
            ? 'No se verificó la huella. Deslizá para intentarlo de nuevo.'
            : 'No se pudo validar la huella. Deslizá para intentarlo de nuevo.',
          fueCancelada ? 'informacion' : 'error',
        );
        return;
      }

      cuentaValidada.current = usuario.id;
      establecerCarga(true);
    } catch (error) {
      const mensaje =
        error instanceof ErrorAutenticacion || error instanceof ErrorBaseDatos
          ? error.message
          : 'No se pudo comprobar la sesión local. Intentá nuevamente.';
      reiniciarDeslizador(mensaje, 'error');
    }
  }, [establecerApariencia, mostrarAviso, navegacion, reiniciarDeslizador]);

  useEffect(() => {
    if (!cargando) return;
    let vigente = true;
    const cambio = AppState.addEventListener('change', estado => {
      if (estado === 'background') {
        vigente = false;
        reiniciarDeslizador();
      }
    });
    void obtenerSesionActual().then(({ usuario }) => {
      if (!vigente) return;
      if (!navegacion.isFocused() || AppState.currentState === 'background') {
        reiniciarDeslizador();
        return;
      }
      if (!usuario || usuario.id !== cuentaValidada.current) {
        navegacion.replace(RUTAS.INICIO_SESION);
        return;
      }
      prepararPanel(usuario.id);
      navegacion.replace(RUTAS.PRINCIPAL);
    }).catch(() => {
      if (vigente) reiniciarDeslizador('No se pudo comprobar la sesión local. Intentá nuevamente.');
    });
    return () => { vigente = false; cambio.remove(); };
  }, [cargando, navegacion, reiniciarDeslizador]);

  const gestorDeGestos = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !iniciando && !preparandoPruebas,
        onMoveShouldSetPanResponder: (_eventoNativo, movimiento) =>
          !iniciando && !preparandoPruebas && Math.abs(movimiento.dx) > 3,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          progreso.stopAnimation((valor) => {
            progresoActual.current = valor;
            inicioArrastre.current = valor;
          });
        },
        onPanResponderMove: (_eventoNativo, movimiento) => {
          if (iniciando || preparandoPruebas) return;
          const siguiente = Math.max(
            0,
            Math.min(1, inicioArrastre.current + movimiento.dx / recorridoDeslizador),
          );
          progresoActual.current = siguiente;
          progreso.setValue(siguiente);
        },
        onPanResponderRelease: () => {
          if (iniciando || preparandoPruebas) return;
          if (progresoActual.current >= UMBRAL_INICIO) {
            establecerInicio(true);
            Animated.timing(progreso, {
              toValue: 1,
              duration: reducido ? 0 : 450,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: false,
            }).start(({ finished: finalizada }) => {
              if (finalizada) procesarInicio();
            });
            return;
          }

          Animated.spring(progreso, {
            toValue: 0,
            bounciness: 5,
            useNativeDriver: false,
          }).start(({ finished: finalizada }) => {
            if (finalizada) progresoActual.current = 0;
          });
        },
        onPanResponderTerminate: () => {
          progresoActual.current = 0;
          Animated.spring(progreso, { toValue: 0, useNativeDriver: false }).start();
        },
      }),
    [iniciando, preparandoPruebas, procesarInicio, progreso, recorridoDeslizador, reducido],
  );

  const desplazamientoControl = progreso.interpolate({
    inputRange: [0, 1],
    outputRange: [0, recorridoDeslizador],
  });
  const anchoCola = desplazamientoControl;
  const anchoRelleno = TAMANO_CONTROL_DESLIZADOR + ESPACIADO.pequeno * 2;
  const colorFondo = tema.fondo;

  return (
    <View style={[estilos.pantalla, { backgroundColor: colorFondo }]}>
      <StatusBar
        style={tema.nombre === 'oscuro' ? 'light' : 'dark'}
      />

      <SafeAreaView edges={['top', 'bottom']} style={estilos.areaSegura}>
        {cargando ? (
          <View style={estilos.pantallaCarga}>
            <View style={estilos.contenidoCarga}>
              <Image
                accessibilityLabel="Logo de AHRE"
                resizeMode="contain"
                source={require('../../assets/ahre-logo.png')}
                style={estilos.marcaCarga}
              />
            </View>
            <View style={estilos.filaEstadoCarga}>
              <Text accessibilityLiveRegion="polite" style={estilos.textoEstadoCarga}>
                Preparando tu Panel…
              </Text>
            </View>
          </View>
        ) : (
          <View style={estilos.contenido}>
            <Image
              accessibilityLabel="Logo de AHRE"
              resizeMode="contain"
              source={require('../../assets/ahre-mark.png')}
              style={estilos.marca}
            />

            <View style={estilos.areaNombre}>
              <View accessible accessibilityLabel="AHRE" style={estilos.nombre}>
                <Text style={estilos.letras}>AH</Text>
                <Text style={estilos.letras}>RE</Text>
              </View>
            </View>

            {__DEV__ ? <BotonDatosPrueba
              deshabilitado={iniciando}
              alCambiarCarga={establecerPreparandoPruebas}
              alEntrar={() => navegacion.reset({ index: 0, routes: [{ name: RUTAS.PRINCIPAL }] })}
              alAbrirVista={() => navegacion.navigate(RUTAS.INICIO_SESION, {vistaPrueba: 'recuperacion'})}
            /> : null}

            <View style={estilos.deslizador}>
              <Animated.View style={[estilos.colaRellenoDeslizador, { width: anchoCola }]} />
              <Animated.View
                style={[
                  estilos.rellenoDeslizador,
                  {
                    width: anchoRelleno,
                    transform: [{ translateX: desplazamientoControl }],
                  },
                ]}
              />
              <Text
                pointerEvents="none"
                style={[estilos.textoDeslizador, iniciando && estilos.textoIniciando]}
              >
                {preparandoPruebas ? 'Preparando datos de prueba…' : iniciando ? 'Verificando sesión…' : 'Desliza para iniciar'}
              </Text>
              <Animated.View
                {...gestorDeGestos.panHandlers}
                accessible
                accessibilityHint="Desliza hacia la derecha para continuar con AHRE"
                accessibilityLabel="Deslizar para iniciar AHRE"
                accessibilityRole="adjustable"
                accessibilityState={{ disabled: iniciando || preparandoPruebas }}
                style={[
                  estilos.controlDeslizador,
                  { transform: [{ translateX: desplazamientoControl }] },
                  iniciando && estilos.controlDeslizadorIniciando,
                ]}
              >
                <Ionicons
                  color={iniciando ? COLORES_MARCA.verdeClaro : COLORES_MARCA.verdeOscuro}
                  name="chevron-forward"
                  size={27}
                  style={estilos.flecha}
                />
              </Animated.View>
            </View>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}
