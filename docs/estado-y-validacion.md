# Estado y validación de AHRE

## Rama de rendimiento · 21/12/2026

Se ejecutaron 679 pruebas de la app y 134 del backend con MySQL 8.4.3
aislado. Pasaron todas, sin omisiones. También se verificaron los tipos de
ambos proyectos. La [comparación de las doce etapas](revision-rendimiento-infraestructura.md#etapa-12--validación-final)
separa los ensayos de controladores, SQLite y WebSocket de las mediciones
pendientes en Android y en el VPS. No se publicó una versión nueva.

## App 0.9.6 · 15/12/2026

La revisión Android 22 está publicada en [Descargas](https://ahre.com.ar/descargas/).
El servidor de referencia es SERVER-AHRE 0.3.7. La consulta pública de salud
respondió con protocolo 3 y reglas de negocio 2. El catálogo, HTTPS y la
asociación de enlaces de Android respondieron correctamente. Quedan pendientes
las mediciones en un teléfono y la verificación interna del VPS.

En la versión publicada se comprobaron los tipos y 593 casos locales de la app,
con cero fallos y 49 omisiones por falta de MySQL aislado. Consultá la
[revisión y el avance de la rama](revision-rendimiento-infraestructura.md).
Las entradas anteriores conservan sus versiones y resultados históricos.

## App 0.9.4 · 19/11/2026

Incluye la recuperación por correo con verificación antes del cambio de
contraseña y la conciliación de Mercado Pago con Search, Settlement y
Liquidaciones. El flujo diario se habilitó en el servidor para las cuentas
vinculadas.
Ver [Validación de notificaciones y Mercado Pago](validacion-notificaciones-mercado-pago.md).

**Perfil → Zona de peligro** agrupa Cerrar sesión y Eliminar mis datos. El
borrado conserva la cuenta y su acceso. Las otras personas mantienen fichas,
deudas, pagos y saldos, con el contacto como **Sin vincular**. El backend del
reinicio quedó desplegado y respondió por HTTPS el 19/11/2026 con metadatos
0.3.4 en el contenedor. La numeración de la release de código es 0.3.5.

Pasaron 587 pruebas de app y 66 de servidor en las suites sin integración
MySQL. Los casos omitidos fueron 49 y 62, respectivamente. En MySQL aislado se
comprobaron con cuentas ficticias el borrado de registros propios, la
conservación de saldos ajenos, las deudas pendientes y saldadas y el ingreso
con la cuenta original. La prueba en un teléfono con la APK publicada queda
pendiente. [Flujo de eliminación de datos](configuracion/reinicio-datos-pruebas.md).

La APK pública se compiló localmente para Android 19 y se firmó con una clave
propia de AHRE. Se verificaron los 173.443.655 bytes de la descarga HTTPS y su
SHA-256 `8d2f60f60429eb449f3767d02871a44b107b5ca71157f031440c8c17bf4b707c`.
El catálogo conserva las cuatro versiones anteriores.
[Descarga 0.9.4](https://ahre-server.tailc5dfc5.ts.net/downloads/ahre-0.9.4.apk).

## Preparación de app 0.9.3 · 17/11/2026

Se sincronizan app.json, package.json y raíz del lockfile en 0.9.3; Android
versionCode 18. Servidor coordinado 0.3.4. Se conservan dependencias y esquema.
Incluye mini tarjetas de información con modal, identidad y acciones alineadas
en solicitudes y corrección de altura/padding del tick y la cruz compactos.
La revisión visual final de estas presentaciones queda pendiente en el teléfono.
Verificación de la preparación: tipos y exportación Android/Hermes correctos;
628 casos, 579 aprobados, cero fallos y 49 integraciones MySQL omitidas.
Las regresiones incluyen la igualdad de geometría de ambos botones compactos
en claro y oscuro. Servidor: 117 casos, 57 aprobados y 60 omitidos, sin fallos.
Los resultados siguientes identifican las ejecuciones previas; los casos omitidos no se
consideran comprobados. La APK 0.9.3 / Android 18 fue enviada a EAS:
[seguimiento](https://expo.dev/accounts/thiago-salaberry/projects/APP-AHRE/builds/4fce02b6-9ae4-4036-95be-3abd66e12272).
Su compilación finalizó y la APK se publicó en la web el 18/11/2026; no acredita
instalación probada. Backend 0.3.4
desplegado por el agente con respaldos, contenedor healthy y API local/pública
disponible. No se crearon tags, releases ni merge a main. Las notas de descarga
están publicadas en SERVER-AHRE. Tamaño: 173.306.576 bytes; SHA-256
2f345053baf37b7b565e6dd9ec9f82a08576de01aea3b29549ec8adc94b32dc0.
Se descargó la APK completa desde HTTPS y coincidió el hash; las cuatro
descargas responden con el tamaño esperado. La web elimina de todas las
tarjetas el bloque App y servidor, sin un aviso sustituto.

## Formularios, continuidad de Social y recordatorios · 17/11/2026

- App: tipos correctos; 615 casos, 566 aprobados, cero fallos y 49 integraciones
  MySQL omitidas. Tras los ajustes finales de ayudas se repitieron 40 regresiones
  de depósitos, avisos y parser OCR: todas aprobadas.
- Backend coordinado: tipos y compilación correctos; 117 casos, 57 aprobados,
  cero fallos y 60 integraciones omitidas por falta de MySQL. No se consideran
  ejecutadas las integraciones omitidas de ninguno de los repositorios.
- Metro generó y sirvió el bundle Android con HTTP 200. No se generó otra APK
  ni se comprobó el resultado de EAS para estos cambios.
- El usuario confirmó el funcionamiento de los recorridos corregidos y del
  recordatorio tras actualizar el servidor. El agente no ejecutó ese despliegue.
- Pendiente de revisión visual: ayudas con icono de información y organización
  de la confirmación OCR. El criterio de extracción del comercio no cambió.
- Incidencia observada en logs de Expo: database is locked al preparar datos de
  prueba (consultar-cuenta-prueba / reservar-escritura). No se presenta como resuelta.
- En la revisión previa se conservaron app 0.9.2 / Android 17 y servidor 0.3.3; se actualizan los PR
  y la documentación de Sin publicar sin mergear main ni crear una release.

Los resultados siguientes corresponden a las preparaciones anteriores.

## Interfaz clara y oscura · 16 de noviembre de 2026

Esta revisión unifica fondos oscuros en tonos azulados neutros, botones e inputs
reutilizables en ambos temas, avatares y controles del encabezado. Retira la
pantalla temporal de estilos, unifica las acciones de las solicitudes de integrantes y mejora
los selectores y la respuesta visual de las acciones.

Guardar muestra «Procesando» con tres puntos durante al menos 2 segundos;
«Listo» permanece otro segundo antes de cerrar o navegar. Una operación
online espera su resultado real antes de confirmar. La navegación responde sin
una pausa artificial. Las operaciones pendientes conservan el bloqueo y los
errores permiten reintentar sin confirmar éxito.

- Tipos de app y herramientas: correctos con `npm run typecheck`.
- Suite completa de esta entrega: **611 casos**, 560 aprobados, 49 integraciones
  MySQL omitidas y dos fallos en expectativas de los antiguos iconos compactos.
  Se actualizaron esas dos pruebas para verificar el botón compartido y ambas
  pasaron al repetirlas (**2/2**). No se repitió la suite completa después de ese
  ajuste exclusivo de pruebas; el código enviado a EAS no cambió.
- Los 49 casos MySQL omitidos no se consideran verificados en esta ejecución.
  El registro anterior de 593 casos queda como antecedente de esta rama.
- Exportación Android/Hermes: correcta.
- La transición desplaza juntas las filas anterior y nueva (texto e icono),
  conservando la identidad de la fila saliente: los puntos siguen animados y
  salen junto con «Procesando». Un único ciclo nativo mueve los tres puntos
  sin combinar bucles nativos con secuencias de JavaScript; la máscara queda fija.
- Cobertura específica: tiempos de carga y éxito, cancelación al desmontar,
  bloqueo de doble envío, estados en ambos temas y marcado masivo de 2.000 avisos.
- Modales de Social: 14 pruebas de continuidad aprobadas en ambos temas y
  10 regresiones de interfaz aprobadas. Se verifica una sola ventana durante
  la carga, «Listo», errores y reintentos, sin cierres ni reaperturas intermedias.
- Las operaciones de Social, Mercado Pago y corrección de correo comparten
  los tiempos; las recargas conservan el contenido mientras se confirma.
- Pendiente: comprobar los nuevos tiempos y la fluidez final en la APK instalada
  en el teléfono. La exportación no equivale a una APK finalizada.
- No se cambian dependencias ni contratos del servidor. La rama se prepara
  con documentación, changelog y commit/push por pedido del usuario, sin merge
  ni despliegue.

### Envío de APK de esta revisión

[APK interna 0.9.2 / Android 17 enviada a EAS](https://expo.dev/accounts/thiago-salaberry/projects/APP-AHRE/builds/df14e9e9-9e8f-4295-b242-bb5ec5bef9db)
el 16/11/2026 desde las fuentes locales de `codex/modo-oscuro-neutro`
posteriores a `58e3fb0`. Perfil `ocr-comparison`, firma existente y entorno
`preview`. Se confirmaron carga y fingerprint con `--non-interactive --no-wait`.
No se esperó ni verificó la compilación, por indicación del usuario. No se
publica la descarga ni se despliega el servidor; el commit y push de esta rama
se preparan sin merge. La APK Android 16 probada previamente es un antecedente.

Los resultados siguientes pertenecen a la preparación anterior de 0.9.2 y
se conservan como antecedente; no describen una repetición de MySQL en esta rama.

## Cierre de release 0.9.2 · 16 de noviembre de 2026

Completé la validación automatizada de esta preparación el 16/11/2026: **579 pruebas de app y 116 del servidor aprobadas, cero fallos y cero omisiones**. Pasaron los tipos de app/herramientas y backend, la compilación del backend y una nueva exportación Android/Hermes. Usé MySQL 8.4.3 temporal en 127.0.0.1:13307, con bases sintéticas y usuario limitado a ahre_test_*. Al finalizar quedaron cero bases de pruebas y detuve la instancia; conservé los logs locales. No utilicé datos reales.

Incluí persona y saldo restante en deudas, movimiento y depósito en los tres
avisos de recurrencias y nombre de sala en sus pendientes. Login recupera el
correo solo con Recordarme y sesión vigente; cerrar o perder la sesión lo limpia.
El Paso 2 desaparece al activar horarios precisos, cuya opción queda al fondo
del modal y refleja el permiso real de Android. Los cambios se guardan en el
commit local de esta preparación, sobre a0188ca y c25fdc1 como antecedentes.

La APK 0.9.2 / Android 16 del envío EAS 44178bff, generada desde 99ecf91, quedó probada en el teléfono el 16/11/2026 con funcionamiento confirmado. Archivo de distribución: ahre-0.9.2.apk, 173.236.452 bytes; SHA-256 ebb3439873e23a51272322af224dfdf66edc7b5ba7157788418c4695f2e55f79.

La copia y el despliegue en el servidor siguen siendo manuales. Preparé APK, manifiesto, hash y catálogo localmente; no conecté el repositorio al servidor ni ejecuté el despliegue remoto. Los comandos conservan .env, la base y las descargas históricas.

La nueva compilación usa el perfil ocr-comparison, versión 0.9.2 y versionCode 16,
con --non-interactive --no-wait. La salida de EAS identifica el envío; su carga
y fingerprint no equivalen a una APK finalizada. Consultar [Publicación](configuracion/publicacion.md).

Desplegar primero el servidor siguiendo respaldo y validación sobre copia.
Recrear solo bases Expo de desarrollo anteriores para retirar sus restricciones
antiguas; no vaciar MySQL.

## Antecedentes de validación

## Reinicio temporal desde Perfil — 14 de noviembre de 2026

Cambio local posterior al commit de toasts `2e317d9`, en
`codex/mejoras-visuales-accesibilidad`. Backend coordinado en
`codex/reiniciar-datos-pruebas` de SERVER-AHRE. En esa revisión la herramienta seguía sin commit ni despliegue.
El trabajo posterior está guardado en los commits indicados arriba. El botón está disponible para cualquier cuenta en Expo Go y
APK, sin variables de entorno ni lista de correos. La compilación se envía
a EAS por separado; enviar las fuentes no acredita una APK terminada.

- Tipos de app, herramientas y backend: correctos.
- Suite completa de app: **527 aprobadas, cero fallos y cero omisiones**.
  Incluye las integraciones MySQL, salas propias/ajenas, pendientes mixtos y
  conservación de movimientos/saldo con pagos confirmados.
- Suite completa de backend: **104 aprobadas, cero fallos y cero omisiones**.
- Exportación Android/Hermes: correcta con la herramienta habilitada.
- SQLite en memoria y MySQL aislado en el puerto 13307, con carpeta nueva y
  ruta verificada; no se usaron ni borraron datos reales.
- Pendiente de dispositivo: interacción/visualización en Android y una APK
  instalada. Pendiente operativo: desplegar este backend; no confundirlo con la entrega anterior ya publicada.

Ver [alcance, recuperación y retirada](configuracion/reinicio-datos-pruebas.md).

## Dependencias 0.9.1

El 14 de noviembre de 2026 completé la validación
integral de la app y del servidor para esta actualización, incluidos los
recorridos manuales y las comprobaciones externas que figuraban pendientes,
y preparé la documentación, los changelogs, la integración a `main`
y las releases no estables. Esta comprobación complementa
las pruebas automatizadas registradas; no representa una repetición de esas
pruebas en esta revisión ni una certificación de todos los dispositivos.

Comprobé también el servidor y su supervisor n8n;
ver [cierre operativo](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/main/docs/bitacoras/despliegues.md#cierre-operativo-031--14-de-noviembre-de-2026).
La release de código no compila ni publica una APK automáticamente.

### Verificación automatizada del 13 de noviembre

Se actualizan parches compatibles con SDK 57, React Navigation 7 y WorkManager
2.10.5; se conservan React 19.2.3, React Native 0.86.3 y TypeScript 6.0.3.
El alcance y las decisiones están en [Dependencias](configuracion/dependencias.md).

- `npm run typecheck`: correcto, app y herramientas.
- `npm test`: **512 aprobadas, cero fallos y cero omisiones**; backend
  coordinado: **101 aprobadas, cero fallos y cero omisiones**. Se habilitaron
  las 39 integraciones MySQL de la app con `AHRE_MYSQL_TEST=1` y
  `AHRE_SERVER_SOURCE` apuntando al backend actualizado y compilado.
- `expo install --check`: dependencias actualizadas para SDK 57, consulta online.
- Expo Doctor: 21 de 21 comprobaciones aprobadas.
- `npm ls --all`: sin problemas; no hay paquetes marcados `deprecated`.
- Autolinking Android: detecta OCR, recurrencias y el puente de alarmas exactas.
- Exportación Android/Hermes: correcta, 2.341 módulos. Advierte que falta el
  `google-services.json` local; no se elimina ni se sustituye la referencia FCM.
- Auditoría del lockfile: 3 paquetes moderados por un aviso de minimatch y su
  propagación; sin altos, críticos ni bajos. Antes eran 15 paquetes afectados.

La ejecución utiliza Node 24.12.0 y npm 11.6.2. Los artefactos locales de
validación se guardan en `.expo/validation/dependencies-091/`, fuera de Git.
MySQL 8.4.13 portátil escuchó solo en `127.0.0.1:13317`; se verificó `@@datadir`
y se usó un usuario temporal limitado a bases `ahre_test_*`, con contraseña
aleatoria solo en memoria. Al finalizar quedaron cero bases sintéticas y el
servidor se apagó normalmente; se retiraron los datos y binarios temporales.
En la ejecución automatizada del 13/11 no se dispuso de un entorno de compilación Android ni dispositivo para probar
una APK, ni Docker para las imágenes de SERVER-AHRE. La exportación y el
autolinking no compilan Kotlin ni prueban entrega física de avisos. No se envía build a EAS ni se
despliega o publica una descarga. Los resultados 0.9.0 siguientes son históricos.

## Antecedente: entrega 0.9.0

Se agregaron historial combinado local/servidor, filtros y páginas de diez,
resolución por acción, recordatorios diarios y acceso a alarmas exactas de Android.
La revisión MP usa una barra compacta y un modal para registrar/ignorar, sin el
bloque inferior anterior. Expo Go conserva las funciones compatibles; la precisión
de alarmas requiere instalar una APK nueva y conceder el acceso del sistema.

TypeScript correcto. Revisión previa al merge: **512 pruebas de app y 101 de
backend aprobadas, cero fallos y cero omisiones**, con MySQL 8.4.3 temporal
aislado en loopback y SQLite real. Expo config y autolinking detectan
el permiso y el puente nativo. Comprobé la entrega de recordatorios
en Android con la APK c33f1e33; esta confirmación no sustituye verificar cada
tipo de aviso ni todos los dispositivos.

Perfil conserva el interruptor de AHRE cuando Android permite notificaciones;
solo muestra una flecha si el sistema las bloquea. Guardar horarios conserva
la distribución del modal y bloquea sus controles sin perder preferencias.
Se retiró la prueba temporal de diez segundos. La compilación interna se envía
a EAS sin esperar su resultado; su seguimiento se registra en
`configuracion/publicacion.md`. Estos ajustes no despliegan el servidor ni
publican la descarga en la web.

Se revisaron conflictos de los PR #70 de app y #3 de servidor, así como los
archivos versionados. Las credenciales reales, APK, compilados y datos temporales
no forman parte de los commits. La revisión prepara las releases no estables
0.9.0 y 0.3.0; crear tags y mergear no ejecuta un despliegue.

## Validación histórica: revisión del 8 de noviembre de 2026

La revisión posterior agrega confirmación manual de recurrencias, bloqueo financiero
compartido, pendientes visibles de incorporación y etiquetas de deuda unificadas.
Esta revisión completó **349 pruebas de app y 60 de backend, cero fallos y cero
omisiones**, con SQLite real, MySQL temporal aislado y HTTP/WebSocket. Pasaron
TypeScript y la comprobación de elementos sin uso. La instancia MySQL se apagó.
Las regresiones cubren revisión sin escrituras, aceptación manual simultánea,
conservación de ocurrencias eliminadas, bloqueo inmediato entre acciones,
pendientes de sala actualizados localmente y propuestas rechazadas ocultas.
Los resultados 343/60 siguientes corresponden a la auditoría anterior.

No se generó otra APK, no se subieron cambios ni se desplegó el servidor en esta
revisión. Falta comprobar en teléfono la nueva aceptación manual y la navegación
nativa. La APK build 11 preparada antes mantiene el comportamiento anterior.

| Área | Comportamiento implementado |
| --- | --- |
| Finanzas privadas | SQLite y sincronización por cuenta, saldos en centavos, depósitos propios y correcciones con historial. |
| Salas | Locales hasta publicarse; categorías por gasto, administración del creador y permisos limitados de edición. |
| Acceso | Enlace global con contraseña/admisión, QR y enlaces individuales heredados; identidad conservada al registrar una cuenta. |
| Deudas | Propuestas con aceptación, pagos informados/confirmados/rechazados y perdón sin movimientos ficticios. |
| Tiempo real | HTTP autenticado, eventos persistentes, WebSocket y recuperación periódica. |
| Recurrencias | Confirmación manual idempotente desde depósitos; pausa/reactivación/reprogramación, sin generación automática. |
| Demos | Cuenta local autorizada y modo desarrollo, sin solicitudes al servidor; no disponibles en release. |

## Correcciones de la auditoría

- Publicar conserva depósitos y movimientos preparados en la misma transacción
  que crea la sala. Un reintento no duplica selecciones ni incorporaciones.
- Los avisos nuevos guardan huella económica. Aceptar uno no invalida a otras
  personas; cambiar importe, pagador o reparto sí exige revisión. MySQL agrega
  `huella_gasto` de forma aditiva; los avisos anteriores siguen validando versión.
- Las asociaciones de deudas privadas se bloquean y verifican al aceptar.
  No se ocultan conflictos de propuestas cruzadas ni se fusionan registros.
- El modal financiero bloquea su cierre hasta completar el guardado y su acción
  posterior. La web usa las obligaciones actuales para el balance y las partes.
- La app evita descargar y reescribir todo sin novedades: consulta eventos cada
  15 segundos y reconcilia al iniciar/reanudar, ante pendientes y cada 60 segundos.
  El backend agrupa las consultas de relaciones de deudas.
- Se retiraron cuatro imports/tipos del servidor, 18 estilos de filtros antiguos
  de depósito y un estilo de sala sin referencias. No se cambian estilos globales.

No se reparan automáticamente selecciones ausentes de salas publicadas antes
de la corrección ni acuerdos duplicados históricos: requieren revisión explícita
de sus datos, sin inventar asociaciones ni fusionar deudas reales.

## Evidencia automatizada anterior a la confirmación manual

| Verificación | Resultado |
| --- | --- |
| TypeScript habitual, app/herramientas y servidor/pruebas | Correcto. |
| Comprobación adicional `noUnusedLocals`/`noUnusedParameters` | Correcta en las fuentes de ambos repositorios. |
| Suite completa APP | **343 aprobadas, 0 fallos, 0 omisiones**. |
| Suite completa backend | **60 aprobadas, 0 fallos, 0 omisiones**. |
| Integración | SQLite real, MySQL 8.4.13 aislado, HTTP y WebSocket. |

Las integraciones usaron una instancia temporal en `127.0.0.1:13317`, bases
`ahre_test_*` y credenciales sintéticas en memoria. Se apagó al terminar y no
se accedió a producción. La suite comprueba además rollback de publicación
inválida, respuestas perdidas, dos avisos independientes, cambio de pagador,
propuestas cruzadas y ampliación repetida del esquema sobre avisos heredados.
Sin el entorno MySQL, esas integraciones se omiten; no deben contarse como aprobadas.

## Validación manual y entrega pendientes

- Recorrer las interfaces actuales en Expo Go y navegador real, con ambos temas,
  nombres largos, escalado de texto, teclado y navegación Atrás.
- Probar cámara/QR, portapapeles, compartir por otra app, WhatsApp y apertura de
  la invitación en Android. Las demos locales no validan esos enlaces reales.
- Verificar WSS detrás de Nginx y recuperación entre dispositivos con la entrega
  actualizada. Las pruebas automatizadas usan un servidor HTTP/WebSocket local.
- Comprobar WorkManager sin red con una build nativa y la app cerrada. Expo Go
  no incluye el módulo propio ni ML Kit; las pruebas Node no validan su ejecución.
- Con autorización posterior, coordinar despliegue con respaldo y copia aislada,
  build Android, revisión de PR y publicación. **Esta revisión no genera APK,
  no hace commit/push ni despliega cambios.**

Notificaciones/push, traducción integral y recuperación general de pendientes
de una instalación revocada siguen fuera de esta entrega. Se conservan los datos
pendientes y las restricciones de autorización existentes.

El [contrato técnico](arquitectura/social-online-recurrencias.md) reúne roles,
conectividad y fronteras financieras. La [guía de pruebas](social-validation.md)
separa demos locales del recorrido real A/B/C.

## Antecedentes históricos

<details>
<summary>Ver evidencia anterior, etapas y builds de noviembre de 2026</summary>

Las secciones siguientes conservan la evidencia y las limitaciones de cada
etapa, no el estado vigente. Sus expresiones «actual» o «más reciente» se refieren
a la fecha original. Los resultados y pendientes vigentes son los de arriba.

Referencia histórica del 3 de noviembre de 2026. Este documento concentraba el
estado operativo que antes se repetía en el README.

## Estado por etapa

| Etapa | Resultado |
| --- | --- |
| 1 · Entorno y línea base | Dependencias preparadas con autorización, tipos y MySQL temporal aislado. |
| 2 · Identidad y correo | Recuperación por ID después de cambiar correo offline, sin duplicar la cuenta. |
| 3 · Correo rechazado | Reparación guiada con respaldo, vista previa y conservación de eventos financieros. |
| 4 · SQLite y cola | Lecturas sin preparar lotes, índice por lote y recuentos limitados durante envío. |
| Corrección de saldo | El movimiento del mismo minuto de creación del depósito impacta el saldo; conserva el historial anterior. |
| 5 · Backend | Carga acotada de perfil/preferencias, joins e índices existentes y agrupaciones de dominio. |
| 6 · Social en la app | Consultas sin escrituras tras preparar identidad, adelantos agrupados y formateadores reutilizados. |
| 7 · Limpieza y dependencias | Archivos/imports/CSS sin uso retirados; grupo de formularios retirado con autorización. |
| 8 · Documentación | Guías y README; sin cambios funcionales ni despliegue durante esa revisión. |
| 9 · Integración final | Revisión técnica local aprobada; publicación, revisión del PR y merge pendientes. |

Comprobé los recorridos manuales de las etapas 2 a 7 en Expo Go,
incluidos correo, depósito nuevo, reconexión, Social y la prueba rápida tras
retirar dependencias. Son confirmaciones funcionales del recorrido solicitado,
no una matriz exhaustiva de dispositivos, accesibilidad o rendimiento.

## Evidencia automatizada más reciente

La etapa 9 volvió a aprobar tipos e integración: 158 pruebas de la app y 45
del backend, sin fallos ni omisiones. Ver el [informe final](revision-final.md).
La exportación Android y la auditoría npm siguientes corresponden a la etapa 7.

Después de retirar los paquetes en la etapa 7:

- Tipos de APP-AHRE correctos; revisión adicional sin imports/parámetros sin uso.
- 158 pruebas de la app y 45 del backend aprobadas, cero fallos y cero omisiones.
- MySQL Community 8.4.13 temporal en 127.0.0.1:13307; credenciales sintéticas,
  permiso sobre bases `ahre_test_*` y proceso apagado al terminar.
- Exportación Android/Hermes correcta; primer intento bloqueado por escritura
  del temporal de Windows y reintento correcto con permisos suficientes.
- Árbol npm coherente; versiones, URLs e integridad de paquetes conservados sin cambios.

La exportación no genera un APK. Los escenarios automatizados de captura nativa
no sustituyen una prueba de ML Kit en Android. Ver [OCR](funcionalidades/ocr.md),
[entorno de pruebas](configuracion/entorno.md) y [dependencias](configuracion/dependencias.md).
Los recuentos de pruebas son evidencia fechada, no un número que cada cambio deba mantener.

## Recorrido manual de referencia

1. Con backend actualizado y conexión, registrar una cuenta sintética e ingresar.
2. Editar nombre/preferencias y esperar pendientes en cero.
3. Con la app cargada, cortar internet; crear depósito con 1000, egreso 100 e
   ingreso 50. Debe mostrar 950 incluso en el minuto de creación.
4. Reconectar: cero pendientes, mismo saldo y movimientos sin duplicados.
5. Crear una persona y sala de dos participantes, gasto 100 pagado por vos con
   el depósito y reparto igual, sin devolución ajena. Cerrar: saldo 850 y 50 por cobrar.
6. Registrar devolución 25 en ese depósito: saldo 875 y pendiente 25.
7. Recorrer agenda, sala, gasto y deuda; consultas sucesivas no crean pendientes
   después de sincronizar la identidad. Una edición o pago sí debe generarlos.
8. Cerrar sesión normalmente y volver a ingresar: conservar datos, preferencias y saldos.

La recuperación de correo duplicado se verifica usando otra cuenta que exista
solo en servidor u otra instalación, para no detenerse primero en la validación
local de duplicados. Seguir [Perfil](interfaces/perfil.md#recuperación-guiada-de-correo-rechazado-etapa-3).

## Límites y trabajo pendiente

- Sincronización con la app activa; no hay ejecución nativa con la app cerrada.
- Social es personal por cuenta; no hay salas compartidas por web entre cuentas.
- Pendientes revocados conservados, sin interfaz general de recuperación. La
  reparación disponible está limitada al rechazo específico de perfil/correo.
- La consulta de Social mantiene su conjunto completo; paginar requiere revisar
  los consumidores. Los lotes financieros del backend también cargan estado completo.
- Notificaciones muestra ejemplos; guardar idioma no implementa traducción integral.
- «Acerca de AHRE» toma la versión de `Constants.expoConfig.version`; actualmente 0.7.0, con código Android 5 en el manifiesto.
- Los movimientos ya guardados con una hora anterior al depósito no se
  recalculan automáticamente al instalar la corrección del formulario.
- Auditoría de la app: 14 paquetes afectados (3 altos, 9 moderados, 2 bajos)
  del árbol de Expo; backend: cero en la consulta del 3 de noviembre. La propuesta
  de Expo 58 requiere una migración separada, no `audit fix --force`.

Los commits locales de resguardo anteriores a la etapa 7 son `dadf614` en
APP-AHRE y `b142f7e` en SERVER-AHRE. Las etapas posteriores pueden permanecer
sin commit hasta la revisión. Un commit, un push, un merge, un despliegue y una
build de APK no son equivalentes; no asumir publicación por estos resultados.


## Comprobación documental de la etapa 8

La revisión comprueba enlaces locales, imágenes, UTF-8 y cercos de código en
la documentación de ambos repositorios.

Las fuentes de la app, dependencias y scripts de despliegue se conservaron.
No se repiten pruebas funcionales por estos cambios exclusivamente documentales.

## Verificación de los últimos ajustes de interfaz

El 5 de noviembre de 2026 se verificó el commit `63363c8` de la rama
`codex/cambios-interfaz`: `npm run typecheck` correcto y `npm test` con
194 pruebas, 186 aprobadas, 8 omitidas y ningún fallo. Las omisiones dependen
de entornos externos; no equivalen a pruebas aprobadas. La suite incluye la
comprobación nueva del cierre anterior con depósitos nuevos, registros
históricos y reversiones. Posteriormente se completaron los ajustes de creación
de sala, contraste de categorías y etiqueta del selector de depósitos para 0.7.0.

Estos ajustes unifican cards y filtros, las proporciones de los resúmenes de
Inicio y Social, la variación del balance general y la presentación compacta
con desplazamiento del dato mensual en Detalle de depósito. TypeScript y las
pruebas no verifican layout ni animaciones nativas: la revisión en dispositivo
debe cubrir textos largos, privacidad, claro/oscuro y reducción de movimiento.
El túnel Expo de desarrollo no implica que se haya generado o publicado un APK
con estos cambios.

La verificación final de 0.7.0 del mismo día repitió TypeScript y la suite completa:
194 pruebas, 186 aprobadas, 8 omitidas y ningún fallo. También pasó la exportación
Android/Hermes (2157 módulos y 38 recursos). Incluye los últimos cambios de
creación de salas, colores de categorías y contraste de íconos. Los escenarios
de interfaz cubren búsqueda, confirmación y reapertura de participantes y
persistencia del color de la sala en ambos temas. No se generó un APK 0.7.0.

## Rama Social online y recurrencias · 6 de noviembre de 2026

La implementación agrega categorías por gasto, eliminación lógica, motor recurrente,
salas compartidas, identidades, invitados y eventos WebSocket.
Ver [contrato técnico](arquitectura/social-online-recurrencias.md).

La verificación conjunta más reciente pasó 215 pruebas de la app y 46 del backend,
sin fallos ni omisiones, con SQLite real y MySQL temporal aislado.
Incluye permisos, respuestas perdidas, conflictos, reconocimiento de deudas privadas,
registro de invitados, carga inicial de otra instalación y HTTP/WebSocket.
La actualización MySQL se probó dos veces sobre un esquema heredado aislado:
conservó categorías, lotes originales, saldos y la primera ocurrencia recurrente.

Se verificó la web de invitados en ambos temas y a ancho de teléfono con datos ficticios.
La compilación Android está en validación en EAS; la prueba de WorkManager con
la app cerrada en un dispositivo físico sigue pendiente y no se da por verificada.
El despliegue remoto no se ejecutó: SSH rechazó el acceso del alias documentado.
No se modificaron datos de producción ni el changelog.

## Corrección de recuperación inicial de cuentas

La cuenta existente se creaba localmente sin preferencias pero marcada como preparada, omitiendo su carga inicial. Se mantiene pendiente hasta descargar la instantánea y se recupera también el estado vacío ya marcado preparado con revisión cero y sin preferencias. No modifica datos del servidor ni descarta finanzas locales existentes. La regresión reproduce una descarga fallida, reintenta y comprueba depósitos y perfil. Verificación: 216 pruebas de app y 46 de backend, sin fallos ni omisiones. Build Android 7.

## Detalles de movimientos y recurrencias

El panel recurrente ahora se renderiza en el detalle del depósito. El detalle permite editar y presenta una eliminación roja con confirmación. Por pedido actualizado, eliminar crea una corrección inversa vinculada y conserva el original con fecha_eliminacion; ambos se excluyen de estadísticas. Se verifican idempotencia, saldo, acuerdos y ocurrencias futuras. La recuperación de instantáneas difiere FK hasta el commit para admitir originales y reversiones fuera de orden. Verificación: 218 pruebas de app y 46 del backend, cero fallos y cero omisiones. No se compiló otro APK para estos ajustes; se prueban desde Expo Go, y el servidor requiere actualizar las reglas de corrección privada.

## Pestañas y filtros del detalle de depósito

Se reutilizan los componentes de búsqueda y filtros de Movimientos. Recurrentes tiene contador y contenedor plegado inicialmente, tiempo restante actualizado cada minuto y fechas sin identificador técnico de zona. El acceso desde el depósito pasa movimientoId; el detalle también acepta el ID de la copia recibida como respaldo para consultar el registro real. TypeScript y verificación conjunta: 224 pruebas de app y 46 de servidor, todas aprobadas y sin omisiones. Los recorridos visuales en Expo Go requieren la revisión en el dispositivo.

## Revisión del flujo Social online · 7 de noviembre de 2026

La revisión actual pasa TypeScript en ambos repositorios y las suites completas:
281 pruebas de app y 53 de servidor, sin fallos ni omisiones. Las integraciones
usan SQLite real y MySQL 8.4.13 temporal, con bases independientes por escenario;
no se conectan a producción. Se comprobó también la sintaxis Bash de los scripts
y el empaquetado local del servidor sin enviar archivos por SSH.

El recorrido nuevo vincula dos cuentas por correo sin publicar una sala, reconoce
sus anotaciones privadas como un único acuerdo y registra pagos parciales desde
el depósito propio. Pierde respuestas de solicitud, aceptación, pago y recepción
para comprobar los reintentos. El pendiente cambia solo al confirmar; rechazar
otro pago conserva el egreso del remitente y no crea un ingreso del destinatario.
La prueba de sobrepago ahora confirma dos pagos en paralelo: solo uno prospera.

Se corrigieron tres casos detectados durante la revisión:

- Una solicitud de actualización durante otra descarga social programa otra
  pasada serial antes de resolver. Evita mostrar el pendiente anterior después
  de confirmar un pago y conserva la exclusión mutua de las descargas.
- Crear una invitación confirma primero la sincronización privada de la ficha.
  Una persona recién agregada obtiene así su vínculo al aceptar la invitación.
- El registro o ingreso del invitado conserva decisiones previas de vínculos.
  La primera asociación emite eventos de sala y de sus propietarios; volver a
  ingresar no devuelve un vínculo confirmado al estado pendiente.

Las integraciones cubren publicación, permisos y delegación, invitados, cambios
offline, conflictos, cierre, incorporación en depósitos propios, correcciones
privadas, tickets WebSocket y recuperación HTTP de eventos tras reiniciar el
transporte. Los escenarios de navegador ejecutan el JavaScript de invitados con
un adaptador de DOM; no sustituyen una prueba visual de navegador y teléfono.

Los cambios de esta revisión permanecen locales: no se desplegó el servidor, no
se generó otro APK ni se publicaron commits. Para cerrar la validación de uso
falta recorrer app y navegador contra el despliegue actualizado, incluyendo
escaneo QR, apertura del enlace en Android, WSS detrás de Nginx y ambos temas.
Los ajustes de la app se prueban recargando Expo Go; un APK anterior no los incluye.

## Rediseño de Social · build 10

La app pasa 285 pruebas con SQLite real y MySQL temporal aislado, cero fallos y
cero omisiones. TypeScript y la exportación Android/Hermes pasan. Los escenarios
nuevos cubren contraseña incorrecta, múltiples ingresos con enlace global,
protección de fichas vinculadas, corrección de una decisión rechazada, selección
de depósito sin efecto inmediato, incorporación única al cierre y revisión de
selecciones ante cambios de importe. Una parte pagada sin depósito no genera
deuda. El recorrido físico queda en [la guía manual](social-validation.md).

La entrada global web se revisó localmente en ambos temas. La nueva imagen
frontend conserva la corrección de permisos Nginx. No se desplegaron cambios ni
se modificaron datos de producción desde esta sesión.

El backend completó 54 pruebas, cero fallos y cero omisiones. EAS recibió la build 10
con ID 38745167-d8f9-463e-9c6a-2598b694980f; el envío confirmó estado NEW.
No equivale a compilación finalizada ni a APK probada en un dispositivo.

</details>

Simplificación posterior: cualquier cuenta autenticada puede reiniciar sus datos
sin variables de entorno ni listas de correos. Verificadas 6 pruebas locales,
3 integraciones Social/MySQL y los 3 casos de reinicio del servidor, sin fallos
ni omisiones; tipos correctos. Los recuentos integrales anteriores corresponden
al estado previo a este ajuste de disponibilidad.
