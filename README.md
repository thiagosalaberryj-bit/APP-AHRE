<div align="center">

<img src="assets/ahre-mark.png" width="76" alt="Logo AHRE" />

# AHRE · App

**Administrador de Historial y Recursos Económicos**

Finanzas personales, gastos compartidos y comprobantes en una app Android con datos locales.

![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-F97316?style=flat-square)
![Versión](https://img.shields.io/badge/App-0.9.6-024C42?style=flat-square)
![Expo](https://img.shields.io/badge/Expo-SDK%2057-2563EB?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-Estricto-3178C6?style=flat-square)

[Documentación](docs/README.md) · [Descargas Android](https://ahre.com.ar/descargas/) · [Pruebas](docs/configuracion/entorno.md#pruebas) · [Servidor](https://github.com/thiagosalaberryj-bit/SERVER-AHRE)

</div>

---

## Qué incluye

| Área | Disponible |
| --- | --- |
| Finanzas | Depósitos, ingresos, egresos, ajustes y estadísticas locales. |
| Social | Agenda privada, salas locales/online, invitados web, acuerdos y pagos con movimientos propios. |
| Recurrencias | Programaciones locales con aceptación manual desde depósitos; no modifican el saldo hasta confirmar. |
| Notificaciones | Historial, preferencias y recordatorios locales; push Android requiere configurar FCM y generar APK. |
| Mercado Pago | Vinculación desde el depósito, búsqueda rápida y conciliación con Settlement y Liquidaciones. Consulta diaria a las 12:00 de Argentina. |
| Comprobantes | OCR local con ML Kit y revisión antes de guardar; requiere APK Android. |
| Cuenta | Registro e ingreso inicial con servidor, acceso offline autorizado, recuperación por correo y eliminación de datos privados con acceso conservado. |
| Sincronización | Lotes ordenados, reintentos sin duplicados y corrección guiada de correo rechazado. |

SQLite guarda primero cada operación. Al reconectar, la app envía los pendientes
a SERVER-AHRE, que valida el lote antes de confirmarlo. Una instalación por
cuenta puede sincronizar. AHRE registra información; no mueve dinero bancario.

## Empezar

Requisitos: Node 24, dependencias preparadas desde el lockfile y
Expo Go compatible con SDK 57. Desde la raíz de APP-AHRE:

```powershell
npm start -- --go --clear
```

Escaneá el QR en el teléfono, conectado a la misma red. El registro necesita
internet; «Entrar con datos de prueba» prepara ejemplos locales de desarrollo.
Para probar listas grandes, «Entrar con 10.000 movimientos» agrega un depósito
ficticio en esa cuenta local, sin sincronizar ni modificar la cuenta habitual.
Ver [cómo probar la fluidez](docs/configuracion/pruebas-optimizacion.md#muchos-movimientos).
La URL del backend se configura con `EXPO_PUBLIC_API_URL`; ver
[entorno y pruebas](docs/configuracion/entorno.md).

El OCR nativo necesita un APK. La guía de [compilación y publicación](docs/configuracion/publicacion.md)
explica EAS, Expo Go y el paso separado de publicar la descarga. Las tres últimas revisiones firmadas se guardan en `.expo/versiones-apk/` con su versión y código Android.

## Verificar

[APK publicada de la app 0.9.6 / Android 22](https://ahre.com.ar/downloads/ahre-0.9.6-android-22.apk) para el servidor de IONOS en [ahre.com.ar](https://ahre.com.ar).
Tocá **Nuevo** en la barra inferior o arrastrá hasta Escanear, Ingreso o Egreso.
En **Perfil → Zona de peligro** podés [eliminar tus datos](docs/configuracion/reinicio-datos-pruebas.md)
y volver a entrar con el mismo correo y contraseña.
La [guía de Mercado Pago](docs/funcionalidades/notificaciones-mercado-pago.md#mercado-pago)
describe la vinculación, el progreso y la consulta diaria. La
[recuperación de contraseña](docs/funcionalidades/autenticacion-local.md)
explica la verificación por correo.

```powershell
npm run typecheck
npm test
```

Las pruebas MySQL requieren un backend compilado y una instancia aislada;
sin ese entorno se omiten explícitamente. Ver [comandos completos](docs/configuracion/entorno.md#pruebas).

Los resultados actuales y los resultados históricos se distinguen en
[Estado y validación](docs/estado-y-validacion.md).


## Documentación

- [Guía e índice completo](docs/README.md): arquitectura, funciones, interfaz y base local.
- [Dependencias](docs/configuracion/dependencias.md): usos verificados y alertas pendientes de Expo.
- [Proceso de contribución](docs/proceso/flujo-issues-prs-changelog.md) e [historial](docs/CHANGELOG.md).

## Límites actuales

La sincronización privada funciona con la app activa; Social compartido utiliza
HTTP, eventos persistentes y WebSocket, con acceso web limitado a invitados.
Expo Go permite probar la interfaz y las demos, pero no WorkManager ni OCR nativo.
Mercado Pago requiere OAuth y n8n en el servidor y su cobertura depende
de los datos que entrega el proveedor. Los recordatorios locales preparan 60 días y renuevan ese
horizonte al usar la app. El idioma elegido no traduce
toda la interfaz. Los pendientes de una autorización revocada se conservan sin
recuperación automática. La app es una versión de evaluación; ver los
[límites y verificaciones](docs/estado-y-validacion.md).

## Mejoras de interfaz

La rama de interfaz unifica márgenes, tarjetas y formularios; agrupa movimientos
y pendientes por meses plegables, comparte selectores y mejora Estadísticas y
Social. Los filtros admiten grupos acumulativos y los montos se formatean al
escribir. Los recorridos se documentan en [Sistema visual](docs/interfaces/sistema-visual.md),
[Movimientos](docs/interfaces/movimientos.md), [Estadísticas](docs/interfaces/estadisticas.md)
y [Social](docs/interfaces/social.md).
