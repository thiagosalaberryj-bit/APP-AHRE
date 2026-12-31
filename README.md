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
Después de validar la huella, AHRE vuelve a comprobar la cuenta y prepara
el Panel mientras lo abre. Si una actualización falla en el Panel o en
Mercado Pago, podés ver cuándo se leyeron los datos locales y tocar
«Reintentar». Esa hora corresponde al teléfono y puede ser posterior a la
última sincronización con el servidor.

En el detalle de categoría de Estadísticas y en los resultados de Mercado Pago,
seguí bajando para ver las siguientes 50 filas. También podés tocar el botón
al final de la lista. Los totales de Estadísticas abarcan todo el mes filtrado.
Cada gráfico conserva su período. Al recorrer listas largas se retiran las
tarjetas lejanas y vuelven a aparecer al regresar, con la selección intacta.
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

- [Revisión de rendimiento, experiencia de uso e infraestructura](docs/revision-rendimiento-infraestructura.md).
- [Mediciones de las doce etapas](docs/revision-rendimiento-infraestructura.md#etapa-12--validación-final) y [cómo reproducirlas en local](docs/configuracion/pruebas-optimizacion.md#etapa-12--comparación-final).
- [Correcciones de Depósitos, WebSocket y redes compartidas](docs/revision-rendimiento-infraestructura.md#correcciones-posteriores-a-la-etapa-12).
- [Etapa 13 · Plan para 10.000 usuarios y pruebas de cuotas](docs/revision-rendimiento-infraestructura.md#etapa-13--escalabilidad-para-diez-mil-usuarios).
- [Pruebas de uso mixto con 10.000 cuentas sintéticas](docs/revision-rendimiento-infraestructura.md#etapa-134--uso-mixto-de-diez-mil-cuentas).
- [Reconexión de 1.200 clientes desde una misma red](docs/revision-rendimiento-infraestructura.md#etapa-135--reconexiones-masivas).
- [Carga sostenida de la API, MySQL y el worker de Mercado Pago](docs/revision-rendimiento-infraestructura.md#etapa-136--carga-sostenida).
- [Capacidad del VPS y pruebas con dos proxies, HTTPS y WSS](docs/revision-rendimiento-infraestructura.md#etapa-137--capacidad-del-vps-y-proxies).
- [Etapa 15.3 · Imagen del servidor, retorno y controles previos al corte](docs/revision-rendimiento-infraestructura.md#etapa-153--preparación-del-servidor).
- [Etapa 15.4 · Despliegue en producción y mediciones de Nginx](docs/revision-rendimiento-infraestructura.md#etapa-154--despliegue-en-producción).
- [Etapa 15.5 · Validación de acceso, sincronización y recuperación por WSS](docs/revision-rendimiento-infraestructura.md#etapa-155--validación-funcional-en-producción).
- [Etapa 16.1 · Apertura, huella y saldo en las revisiones 22 y 23](docs/revision-rendimiento-infraestructura.md#etapa-161--comparación-de-las-revisiones-22-y-23).
- [Etapa 16.2 · RAM, CPU y batería en la revisión 22](docs/revision-rendimiento-infraestructura.md#etapa-162--ram-cpu-y-batería-en-la-revisión-22).
- [Etapas 16.2 a 16.7 · Revisión 23 en Android y dos clientes de ensayo](docs/revision-rendimiento-infraestructura.md#etapas-162-a-167--resultados-de-la-revisión-23).
- [Inventario de archivos y cambios en APP-AHRE y SERVER-AHRE](docs/inventario-rendimiento-e-infraestructura.md).
- [Revisión 24 · Pestañas, solicitudes de sala e invitaciones](docs/revision-rendimiento-infraestructura.md#revisión-24--pestañas-solicitudes-de-sala-e-invitaciones).
- [Etapa 16.3 · Fluidez y SQLite en la revisión 22](docs/revision-rendimiento-infraestructura.md#etapa-163--fluidez-y-sqlite-en-la-revisión-22).
- [Guía e índice completo](docs/README.md): arquitectura, funciones, interfaz y base local.
- [Dependencias](docs/configuracion/dependencias.md): usos verificados y alertas pendientes de Expo.
- [Proceso de contribución](docs/proceso/flujo-issues-prs-changelog.md) e [historial](docs/CHANGELOG.md).

## Límites actuales

La sincronización privada se activa al iniciar o reanudar, guardar cambios,
recuperar Internet o tocar «Sincronizar ahora». Las nubes comparten el total
de pendientes de la cuenta. Social y el seguimiento de Mercado Pago comparten
un WebSocket mientras se usan. Una deuda abierta no mantiene esa conexión
en las pantallas personales. Con el servidor de la etapa 7, la app recupera
los eventos omitidos y confirma la posición guardada en SQLite.
Con la API y el worker de la etapa 9, Mercado Pago descarga el historial
al vincular la cuenta y luego pide los cambios. Si el servidor carece de
esa función, la app sigue descargando las páginas completas.
Las invitaciones y los avisos esperan el acceso a la cuenta. Al volver a la
app se recuperan las novedades aunque el teléfono no haya recibido el push.
Si seguís en primer plano sin permiso de avisos, podés abrir Notificaciones
para consultar el historial o Mercado Pago para revisar sus resultados.
En Android, la app escucha los cambios de red y retoma los envíos al recuperar
Internet. Expo Go usa las respuestas de las operaciones reales y la vuelta al
primer plano. El observador de red, WorkManager y OCR requieren una compilación nativa.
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
