import {programarCargaVisible} from '../utils/visibleScreenWork';
import {conRespuestaVisual} from '../utils/pressFeedback';
import { RETROALIMENTACION_PULSACION } from '../styles/globalStyles';
import { useRegresoProtegido } from '../navigation/useSafeGoBack';
import MarcoEncabezado from '../components/ScreenHeaderFrame';
import { DesplazamientoEncabezado } from '../components/HeaderScrollView';
import type { NombreIcono } from '../constants/movimientos';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  Pressable,

  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { obtenerSesionActual, observarCambioSesion } from '../authentication/sessionService';
import { ContextoApariencia } from '../contexts/AppearanceContext';
import { ContextoAvisos } from '../contexts/ToastContext';
import { guardarSaldoOculto } from '../profile/balanceVisibilityService';
import EncabezadoPrincipal from '../components/MainHeader';
import TarjetaMovimiento from '../components/MovementCard';
import { RUTAS } from '../constants/routes';
import { consultarResumenMp } from '../mercadoPago/mercadoPagoService';
import { observarIntegraciones } from '../integrations/integrationStore';
import { cargarPanel } from '../dashboard/dashboardData';
import { COLOR_DEPOSITO_PREDETERMINADO, COLOR_ICONO_DEPOSITO } from '../styles/colors';
import { crearEstilosGlobales } from '../styles/globalStyles';
import { crearEstilosDashboard } from '../styles/DashboardScreenStyles';

const TIPOS_DEPOSITO = Object.freeze({
  efectivo: { nombre: 'Efectivo', icono: 'cash-outline' },
  banco: { nombre: 'Cuenta bancaria', icono: 'business-outline' },
  billetera_virtual: { nombre: 'Billetera virtual', icono: 'phone-portrait-outline' },
});

function formatearMonto(monto: number) {
  const montoRedondeado = Math.round(Number(monto) || 0);
  const signo = montoRedondeado < 0 ? '-$ ' : '$ ';
  return `${signo}${Math.abs(montoRedondeado).toLocaleString('es-AR')}`;
}

function prepararMovimiento(movimiento: import('../database/types').Movimiento, depositosPorId: Map<string,import('../database/types').Deposito>) {
  const deposito = depositosPorId.get(movimiento.deposito_id);
  return {...movimiento,deposito_nombre:deposito?.nombre || TIPOS_DEPOSITO[deposito?.tipo || 'efectivo'].nombre};
}

const ACCIONES_RAPIDAS = Object.freeze([
  { etiqueta: 'Ingreso', icono: 'add-circle', ruta: RUTAS.INGRESO },
  { etiqueta: 'Egreso', icono: 'remove-circle', ruta: RUTAS.EGRESO },
  { etiqueta: 'Escanear', icono: 'scan-sharp', ruta: RUTAS.OCR },
]);

export default function PantallaPanel({ navigation: navegacion }: import('../navigation/types').PropiedadesPestana) {
  useRegresoProtegido(navegacion);
  const { tema } = useContext(ContextoApariencia);
  const contextoAvisos = useContext(ContextoAvisos);
  const mostrarAviso = contextoAvisos?.mostrarAviso;
  const estilosGlobales = crearEstilosGlobales(tema);
  const estilos = crearEstilosDashboard(tema);
  const [saldoVisible, establecerSaldoVisible] = useState(true);
  const [guardandoVisibilidadSaldo, establecerGuardandoVisibilidadSaldo] = useState(false);
  const [usuario, establecerUsuario] = useState<import("../database/types").Usuario | null>(null);
  const [depositos, establecerDepositos] = useState<import('../database/types').Deposito[]>([]);
  const [resumenMp,establecerResumenMp]=useState<Awaited<ReturnType<typeof consultarResumenMp>>>(null);
  const [movimientos, establecerMovimientos] = useState<ReturnType<typeof prepararMovimiento>[]>([]);
  const [balance, establecerBalance] = useState(0);
  const [saldoAnterior, establecerSaldoAnterior] = useState<number | null>(null);
  const [cargando, establecerCargando] = useState(true);
  const [errorCarga, establecerErrorCarga] = useState<string | null>(null);
  const secuenciaCarga = useRef(0);
  const secuenciaResumenMp = useRef(0);
  const cargaFinancieraEnCurso = useRef(false);
  const datosCargados = useRef<string | null>(null);
  const revisionPanel = useRef<string | null>(null);
  const resumenPendiente = useRef(true);
  const [ultimaLectura, establecerUltimaLectura] = useState<Date | null>(null);
  const limpiarPanel = useCallback(() => {
    datosCargados.current = null;
    revisionPanel.current = null;
    resumenPendiente.current = true;
    secuenciaResumenMp.current++;
    establecerResumenMp(null);
    establecerUsuario(null);
    establecerSaldoVisible(false);
    establecerDepositos([]);
    establecerMovimientos([]);
    establecerSaldoAnterior(null);
    establecerBalance(0);
    establecerUltimaLectura(null);
  }, []);
  useEffect(() => observarCambioSesion(() => {
    secuenciaCarga.current++;
    cargaFinancieraEnCurso.current = false;
    limpiarPanel();
    establecerCargando(false);
    establecerErrorCarga('Cambió la sesión. Volvé a cargar el Panel.');
  }), [limpiarPanel]);
  const guardadoVisibilidadEnCurso = useRef(false);
  const abrirPantalla = (ruta: string) => navegacion.getParent()?.navigate(ruta);

  const alternarVisibilidadSaldo = async () => {
    if (!usuario || guardadoVisibilidadEnCurso.current) return;

    const visibleAnterior = saldoVisible;
    const visibleNuevo = !visibleAnterior;
    guardadoVisibilidadEnCurso.current = true;
    establecerGuardandoVisibilidadSaldo(true);
    establecerSaldoVisible(visibleNuevo);

    try {
      await guardarSaldoOculto(usuario.id, !visibleNuevo);
    } catch (_error) {
      establecerSaldoVisible(visibleAnterior);
      mostrarAviso?.('No se pudo guardar esta preferencia. Intentá nuevamente.', { tipo: 'error' });
    } finally {
      guardadoVisibilidadEnCurso.current = false;
      establecerGuardandoVisibilidadSaldo(false);
    }
  };

  const cargarResumenMp = useCallback(async () => {
    resumenPendiente.current = true;
    if (cargaFinancieraEnCurso.current || !datosCargados.current) return;

    const identificadorCarga = ++secuenciaResumenMp.current;
    try {
      const resumen = await consultarResumenMp();
      if (identificadorCarga === secuenciaResumenMp.current) {
        resumenPendiente.current = false;
        establecerResumenMp(resumen);
      }
    } catch {
      // Si falla la actualización, se conserva el último resumen disponible.
    }
  }, []);

  const cargarDatos = useCallback(async () => {
    if (cargaFinancieraEnCurso.current) return;
    secuenciaResumenMp.current++;
    const identificadorCarga = secuenciaCarga.current + 1;
    secuenciaCarga.current = identificadorCarga;
    cargaFinancieraEnCurso.current = true;
    const mostrarCarga = !datosCargados.current;
    if (mostrarCarga) establecerCargando(true);
    establecerErrorCarga(null);
    let cuentaConfirmada = false;

    try {
      const sesion = await obtenerSesionActual();
      if (identificadorCarga !== secuenciaCarga.current) return;
      if (!sesion.usuario) throw new Error('usuario_no_disponible');
      if (datosCargados.current && datosCargados.current !== sesion.usuario.id) limpiarPanel();
      cuentaConfirmada = true;
      const panel = await cargarPanel(sesion.usuario.id, revisionPanel.current);
      if (identificadorCarga !== secuenciaCarga.current) return;
      if (!panel) {
        if (resumenPendiente.current) {
          cargaFinancieraEnCurso.current = false;
          void cargarResumenMp();
        }
        return;
      }
      const { saldoOculto, depositosUsuario, filasMovimientos, cierreAnterior, leido } = panel;
      if (saldoOculto === null) {
        mostrarAviso?.('No se pudo cargar la preferencia de privacidad del saldo.', { tipo: 'error' });
      }
      establecerSaldoVisible(saldoOculto === false);
      const depositosPorId = new Map(depositosUsuario.map((deposito) => [deposito.id, deposito]));
      const movimientosPreparados = filasMovimientos.map((movimiento) =>
        prepararMovimiento(movimiento, depositosPorId),
      );
      const balanceUsuario = depositosUsuario.reduce(
        (total, deposito) => total + (Number(deposito.saldo_actual) || 0),
        0,
      );
      datosCargados.current = sesion.usuario.id;
      revisionPanel.current = panel.revision;
      establecerUltimaLectura(leido);
      establecerUsuario(sesion.usuario);
      establecerDepositos(depositosUsuario);
      establecerMovimientos(movimientosPreparados);
      establecerBalance(balanceUsuario);
      establecerSaldoAnterior(cierreAnterior);
    } catch (_error) {
      if (identificadorCarga !== secuenciaCarga.current) return;
      if (!cuentaConfirmada) limpiarPanel();
      revisionPanel.current = null;
      const mensaje = !cuentaConfirmada
        ? 'No se encontró un usuario activo para esta sesión. Intentá nuevamente.'
        : 'No se pudieron cargar los datos del inicio. Intentá nuevamente.';
      establecerErrorCarga(mensaje);
      return;
    } finally {
      if (identificadorCarga === secuenciaCarga.current) {
        cargaFinancieraEnCurso.current = false;
        if (mostrarCarga) establecerCargando(false);
      }
    }
    void cargarResumenMp();
  }, [cargarResumenMp, limpiarPanel, mostrarAviso]);

  useFocusEffect(useCallback(() => {
    let dejarDeObservar: (() => void) | undefined;
    const cancelar = programarCargaVisible(() => {
      void cargarDatos();
      dejarDeObservar = observarIntegraciones(cargarResumenMp);
    });
    return () => {
      cancelar();
      dejarDeObservar?.();
      secuenciaCarga.current += 1;
      secuenciaResumenMp.current += 1;
      cargaFinancieraEnCurso.current = false;
    };
  }, [cargarDatos, cargarResumenMp]));

  const variacion = saldoAnterior !== null && saldoAnterior > 0
    ? Math.round((balance - saldoAnterior) / saldoAnterior * 1000) / 10 : null;
  const colorVariacion = variacion === null || variacion === 0 ? tema.textoSecundario : variacion > 0 ? tema.exito : tema.error;

  return (
    <SafeAreaView edges={['top']} style={estilosGlobales.areaSegura}>
      <MarcoEncabezado style={estilosGlobales.pantalla} tema={tema} encabezado={<EncabezadoPrincipal
          tema={tema}
          titulo="Bienvenido"
          descripcion="Tu balance, depósitos y movimientos."
          alAbrirNotificaciones={() => abrirPantalla(RUTAS.NOTIFICACIONES)}
          alAbrirPerfil={() => abrirPantalla(RUTAS.PERFIL)}
          altura={120}
        />}>

        <DesplazamientoEncabezado
          contentContainerStyle={estilos.contenidoDesplazable}
          showsVerticalScrollIndicator={false}
        >
          <View style={estilos.contenidoDashboard}>
            <View>
              <View style={[estilosGlobales.tarjeta, estilos.tarjetaBalance]}>
                <View style={estilos.encabezadoBalance}>
                  <Ionicons color={tema.foco} name="wallet-outline" size={20} />
                  <Text style={estilos.textoPestanaBalance}>Balance</Text>
                </View>
                <View style={estilos.contenidoBalance}>
                  <View style={estilos.filaBalance}>
                    <View style={estilos.encabezadoTotal}>
                      <View style={estilos.etiquetaTotal}>
                        <Ionicons color={tema.foco} name="cash-outline" size={20} />
                        <Text style={estilosGlobales.etiqueta}>Saldo disponible</Text>
                      </View>
                      <View style={estilos.controlesTotal}>
                        <Pressable android_ripple={RETROALIMENTACION_PULSACION} accessibilityLabel={saldoVisible ? 'Ocultar saldo' : 'Mostrar saldo'} accessibilityRole="button"
                          disabled={!usuario || guardandoVisibilidadSaldo} hitSlop={8} onPress={conRespuestaVisual(alternarVisibilidadSaldo)} style={estilos.botonVisibilidad}>
                          <Ionicons color={tema.textoSecundario} name={saldoVisible ? 'eye-outline' : 'eye-off-outline'} size={20} />
                        </Pressable>
                        <Pressable android_ripple={RETROALIMENTACION_PULSACION} accessibilityLabel="Ver movimientos" accessibilityRole="button" hitSlop={8}
                          onPress={conRespuestaVisual(() => navegacion.navigate(RUTAS.MOVIMIENTOS))} style={estilos.botonAccesoMovimientos}>
                          <Ionicons color={tema.textoSecundario} name="chevron-forward" size={20} />
                        </Pressable>
                      </View>
                    </View>
                    <View style={estilos.filaSaldo}>
                      <Text numberOfLines={1} ellipsizeMode="tail" style={[estilosGlobales.monto, estilos.montoBalance]}>
                        {!datosCargados.current ? '—' : saldoVisible ? formatearMonto(balance) : '$ •••••••'}
                      </Text>
                    </View>
                    {datosCargados.current ? <View style={estilos.comparacionBalance}>
                      <Ionicons color={saldoVisible ? colorVariacion : tema.textoSecundario}
                        name={!saldoVisible || variacion === null || variacion === 0 ? 'remove-outline' : variacion > 0 ? 'trending-up-outline' : 'trending-down-outline'} size={16} />
                      <Text style={[estilos.textoComparacion, { color: saldoVisible ? colorVariacion : tema.textoSecundario }]}>
                        {!saldoVisible ? 'Comparación oculta' : variacion === null ? 'Sin saldo anterior para comparar' : variacion === 0 ? 'Sin cambios respecto al cierre del mes anterior' : `${Math.abs(variacion).toLocaleString('es-AR')} % ${variacion > 0 ? 'más' : 'menos'} que al cierre del mes anterior`}
                      </Text>
                    </View> : null}
                  </View>

                  <View style={estilos.accionesRapidas}>
                    {ACCIONES_RAPIDAS.map((accion) => (
                      <Pressable android_ripple={RETROALIMENTACION_PULSACION}
                        accessibilityRole="button"
                        key={accion.ruta}
                        onPress={conRespuestaVisual(() => abrirPantalla(accion.ruta))}
                        style={({ pressed }) => [
                          estilos.accionRapida,
                          pressed && estilos.accionRapidaPresionada,
                        ]}
                      >
                        <Ionicons color={tema.botonPrincipalTexto} name={accion.icono as NombreIcono} size={20} />
                        <Text style={estilos.textoAccionRapida}>{accion.etiqueta}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            {errorCarga ? (
              <View style={estilos.estadoError}>
                <Text accessibilityLiveRegion="polite" style={estilos.textoError}>{errorCarga}</Text>
                {ultimaLectura ? <Text style={estilos.textoError}>Última lectura local · {ultimaLectura.toLocaleString('es-AR')}</Text> : null}

                <Pressable android_ripple={RETROALIMENTACION_PULSACION}
                  accessibilityRole="button"
                  onPress={conRespuestaVisual(() => cargarDatos())}
                  style={({ pressed }) => [
                    estilos.botonReintentar,
                    pressed && estilos.accionSeccionPresionada,
                  ]}
                >
                  <Text style={estilos.textoReintentar}>Reintentar</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={estilos.seccion}>
              <View style={estilos.encabezadoSeccion}>
                <Text style={estilosGlobales.encabezadoSeccion}>Tus depósitos</Text>
                {depositos.length > 0 || cargando || errorCarga ? (
                  <Pressable android_ripple={RETROALIMENTACION_PULSACION}
                    accessibilityLabel="Agregar depósito"
                    accessibilityRole="button"
                    hitSlop={4}
                    onPress={conRespuestaVisual(() => abrirPantalla(RUTAS.DEPOSITO))}
                    style={({ pressed }) => [
                      estilos.accionSeccion,
                      pressed && estilos.accionSeccionPresionada,
                    ]}
                  >
                    <Ionicons color={tema.foco} name="add-circle-outline" size={19} />
                    <Text style={estilos.textoAgregarDeposito}>Agregar depósito</Text>
                  </Pressable>
                ) : null}
              </View>

              {cargando && depositos.length === 0 ? null : errorCarga && depositos.length === 0 ? null : depositos.length === 0 ? (
                <View style={[estilosGlobales.tarjeta, estilos.estadoVacio]}>
                  <View style={estilos.contenidoEstadoVacio}>
                    <View style={estilos.iconoEstadoVacio}>
                      <Ionicons color={tema.foco} name="wallet-outline" size={25} />
                    </View>
                    <View style={estilos.textoContenidoEstadoVacio}>
                      <Text style={estilos.textoVacioTitulo}>Todavía no tenés depósitos</Text>
                      <Text style={[estilosGlobales.textoSecundario, estilos.textoEstado]}>
                        Creá tu primer depósito para organizar tu dinero y ver el saldo acá.
                      </Text>
                    </View>
                  </View>
                  <Pressable android_ripple={RETROALIMENTACION_PULSACION}
                    accessibilityLabel="Crear depósito"
                    accessibilityRole="button"
                    onPress={conRespuestaVisual(() => abrirPantalla(RUTAS.DEPOSITO))}
                    style={({ pressed }) => [
                      estilos.botonCrearDeposito,
                      pressed && estilos.accionSeccionPresionada,
                    ]}
                  >
                    <Ionicons color={tema.botonPrincipalTexto} name="add" size={20} />
                    <Text style={estilos.textoBotonCrearDeposito}>Crear depósito</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={estilos.listaDepositos}>
                  {depositos.map((deposito) => {
                    const tipoDeposito = TIPOS_DEPOSITO[deposito.tipo];
                    const iconoDeposito = deposito.icono || tipoDeposito?.icono || 'wallet-outline';
                    const detalleDeposito = [
                      tipoDeposito?.nombre || String(deposito.tipo || '').replace(/_/g, ' '),
                      deposito.descripcion,
                    ].filter(Boolean).join(' · ');

                    return (
                      <Pressable android_ripple={RETROALIMENTACION_PULSACION}
                        accessibilityRole="button"
                        accessibilityLabel={deposito.nombre+'. '+detalleDeposito+'. '+(saldoVisible?'Saldo '+formatearMonto(deposito.saldo_actual):'Saldo oculto')}
                        key={deposito.id}
                        onPress={conRespuestaVisual(() => navegacion.getParent()?.navigate(RUTAS.DETALLE_DEPOSITO, { depositoId: deposito.id }))}
                        style={({ pressed }) => [
                          estilos.filaDeposito,
                          pressed && estilos.elementoPresionado,
                        ]}
                      >
                        <View style={[estilos.iconoDeposito, { backgroundColor: deposito.color || COLOR_DEPOSITO_PREDETERMINADO }]}>
                          <Ionicons color={COLOR_ICONO_DEPOSITO} name={iconoDeposito as import('../constants/movimientos').NombreIcono} size={20} />
                        </View>
                        <View style={estilos.detalleElemento}>
                          <View style={estilos.nombreConAviso}><Text numberOfLines={1} ellipsizeMode="tail" style={[estilosGlobales.texto, estilos.nombreElemento, estilos.nombreDepositoFlexible]}>{deposito.nombre}</Text>{resumenMp?.depositoId===deposito.id&&resumenMp.pendientes>0?<View accessibilityLabel={`Mercado Pago, ${resumenMp.pendientes} por revisar`} style={estilos.avisoMp}><Text style={estilos.textoAvisoMp}>MP {resumenMp.pendientes>99?'99+':resumenMp.pendientes}</Text></View>:null}</View>
                          <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            style={estilos.descripcionDeposito}
                          >
                            {detalleDeposito}
                          </Text>
                        </View>
                        <View style={estilos.finalDeposito}>
                          <Text style={estilos.etiquetaSaldoDeposito}>Saldo</Text>
                          <Text numberOfLines={1} ellipsizeMode="tail" style={[estilosGlobales.etiqueta, estilos.saldoDeposito]}>
                            {saldoVisible ? formatearMonto(deposito.saldo_actual) : '$ •••••••'}
                          </Text>
                        </View>
                        <Ionicons color={tema.foco} name="chevron-forward" size={16} />
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            <View style={estilos.seccion}>
              <View style={estilos.encabezadoSeccion}>
                <Text style={estilosGlobales.encabezadoSeccion}>Últimos movimientos</Text>
                <Pressable android_ripple={RETROALIMENTACION_PULSACION}
                  accessibilityLabel="Ver todos los movimientos"
                  accessibilityRole="button"
                  hitSlop={4}
                  onPress={conRespuestaVisual(() => navegacion.navigate(RUTAS.MOVIMIENTOS))}
                  style={({ pressed }) => [
                    estilos.accionSeccion,
                    pressed && estilos.accionSeccionPresionada,
                  ]}
                >
                  <Text style={estilos.textoVerTodos}>Ver todos</Text>
                  <Ionicons color={tema.foco} name="chevron-forward" size={17} />
                </Pressable>
              </View>

              {cargando && movimientos.length === 0 ? null : errorCarga && movimientos.length === 0 ? null : movimientos.length === 0 ? (
                <View style={[estilosGlobales.tarjeta, estilos.estadoVacio]}>
                  <View style={estilos.contenidoEstadoVacio}>
                    <View style={estilos.iconoEstadoVacio}>
                      <Ionicons color={tema.foco} name="swap-horizontal-outline" size={25} />
                    </View>
                    <View style={estilos.textoContenidoEstadoVacio}>
                      <Text style={estilos.textoVacioTitulo}>Todavía no hay movimientos</Text>
                      <Text style={[estilosGlobales.textoSecundario, estilos.textoEstado]}>
                        Cuando registres ingresos o egresos, los vas a ver acá.
                      </Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={estilos.listaMovimientos}>
                  {movimientos.map(movimiento => <TarjetaMovimiento key={movimiento.id} tema={tema} movimiento={movimiento} alPresionar={registro=>navegacion.getParent()?.navigate(RUTAS.DETALLE_MOVIMIENTO,{movimientoId:registro.id})}/>)}

                </View>
              )}
            </View>
          </View>
        </DesplazamientoEncabezado>
      </MarcoEncabezado>
    </SafeAreaView>
  );
}
