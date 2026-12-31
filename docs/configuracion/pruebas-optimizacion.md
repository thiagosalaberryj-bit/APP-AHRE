# Pruebas de optimización y mantenimiento

## Referencia de rendimiento

Desde la raíz de APP-AHRE, con Node 24, las dependencias del proyecto y
el commit `a6a8cd052c59eecd02d1c9561c68c042f42b1e08` disponible localmente, ejecutar

```powershell
node --no-warnings --experimental-vm-modules scripts/performanceBaseline.mjs
```

El [comparador](../../scripts/performanceBaseline.mjs) lee las fuentes
modificadas del commit con Git y reutiliza las idénticas del árbol local.
No cambia de rama. Usa la misma infraestructura de prueba para ambas versiones.
Si cambia la estructura de los módulos o el contrato de los servicios, revisar
los adaptadores y conservar la referencia histórica.

La salida JSON separa el controlador de conectividad, el controlador social
con canales confirmados, la descarga de operaciones en páginas de 200 y
el detalle de Sueldo. El reloj parte del 15 de diciembre de 2026 al mediodía.
Desde la etapa 4 se ejecuta `ControladorSincronizacion` de cada versión
capturando los intervalos reales con reloj virtual. Se aíslan el programador
privado y las recurrencias. Se simula la notificación de Android al cortar
la red. El controlador Social se mide por separado con temporizadores virtuales.
No se monta el Dashboard completo ni se mide el retardo del sistema operativo.
Comparar cinco ejecuciones con los [resultados registrados](../revision-rendimiento-infraestructura.md#avance).
El script falla si se pierde la sesión esperada, se repite la entrega del
evento o difieren la cantidad o suma de movimientos. Revisar por separado
los contadores de tráfico y la demora de detección.

En la [etapa 8](../revision-rendimiento-infraestructura.md#etapa-8--websocket-compartido-y-recuperación-en-la-app)
se separan apertura, reposo de diez minutos, edición de una sala, aviso
duplicado y salida. El escenario de colaboración contiene diez salas y
cinco deudas directas, además del canal de usuario. El seguimiento simultáneo
de Mercado Pago mide sockets y llamadas al actualizador de progreso. Se simulan
la navegación, los avisos de WebSocket y el transporte HTTP. El SQLite de la
app se ejecuta en memoria. El comparador usa la versión publicada como
referencia Git. La columna de la etapa 7 se registró antes de modificar el
árbol local, que aún no tenía un commit propio.

Desde la etapa 9, `personal.mercadoPago` compara tres sincronizaciones
con el servidor simulado. Revisar páginas, filas, solicitudes y llamadas a
SQLite. El segundo caso conserva los 20.000 IDs y el tercero agrega tres.
Para verificar los cuerpos de respuesta y la equivalencia campo por campo,
usar también el backend local de la etapa 9 compilado, `AHRE_SERVER_SOURCE`
y la instancia MySQL aislada de las pruebas de integración. El caso
`Mercado Pago compara` cuenta bytes de JSON de operaciones antes de cualquier
compresión. Omite `revisionMp` del estado para reproducir el contrato anterior.
La prueba prepara operaciones sintéticas en MySQL y valida el resultado
por ID después de cada sincronización en SQLite.

```powershell
node --no-warnings --experimental-vm-modules --test tests/mercadoPagoChanges.test.ts
node --no-warnings --experimental-vm-modules --test --test-name-pattern="Mercado Pago compara" tests/onlineIntegration.test.ts
```

Con MySQL aislado y el backend de la etapa 7 o posterior compilado, el caso de aviso
omitido usa el latido real. Puede tardar unos 25 segundos.

```powershell
node --no-warnings --experimental-vm-modules --test tests/onlineSyncConcurrency.test.ts tests/mercadoPagoPresentation.test.ts
node --no-warnings --experimental-vm-modules --test --test-name-pattern="aviso omitido" tests/onlineIntegration.test.ts
```

Desde la etapa 5, el bloque `privada` ejecuta la [comparación de sincronización
e indicadores](../../scripts/privateSyncBaseline.mjs). Parte de una cuenta
autorizada al día. Avanza diez minutos virtuales en el programador privado y
luego solicita una sincronización silenciosa sin cambios. A continuación
crea un depósito y ejecuta los efectos reales de una y cuatro nubes, con
adaptadores de React Native. Comprueba el recuento inicial y el aumento de
una unidad al guardar una solicitud social. Mide también una escritura de
caché sin pendientes nuevos y un recuento privado. Cada escenario informa
las llamadas al adaptador SQLite, las lecturas de detalle incluidas y las
solicitudes por ruta. Las escrituras sociales incluyen la transacción de
guardado y las consultas que disparan. Repetir con la misma cantidad de
indicadores y separar los resultados del controlador Social.

El bloque `integraciones` ejecuta [Integraciones e Invitaciones](../../scripts/integrationBaseline.mjs)
con una cuenta autorizada, Panel visible, Mercado Pago sin vincular y token
push ausente. Se separan la apertura, diez minutos virtuales en reposo, el
envío de ajustes, la reanudación y el guardado mediante `guardarYProgramarAvisos`.
Los dos ensayos de preferencias incluyen 21 segundos posteriores. La API
simulada conserva los ajustes enviados. Se comprueban la recuperación de
avisos y la hora guardada tanto en el servidor simulado como en SQLite.

`lecturas` cuenta exclusivamente las dos claves leídas directamente por
los controladores. `recordatorios` cuenta las llamadas del controlador
a reconciliar alarmas. El guardado de la pantalla además programa las alarmas
desde su servicio y ese trabajo forma parte del total de SQLite. Las lecturas
internas de otras claves, el renderizado, los ciclos de Social y el envío
real de Firebase quedan fuera de esta medición.

En Android probar enlaces directos y de sala con la app cerrada, en segundo
plano y con la sesión bloqueada. Comprobar la recepción con permiso concedido
y denegado, tocar un aviso de otra cuenta y volver a iniciar sesión con la
cuenta correcta. Interrumpir la red al guardar ajustes y verificar la cola
al reconectar. Confirmar el historial si no se entrega el push.

Para comprobar la etapa 4 en un Android con la app recompilada, iniciar con
una cuenta de prueba autorizada y verificar en reposo la ausencia de sondeos
de salud. Pasar de WiFi a datos móviles y después activar modo avión sin WiFi.
Registrar un gasto, volver al primer plano sin red y restablecer Internet.
Comprobar que la cola se vacía tras la confirmación y que aparece un solo
gasto. Repetir con la API de pruebas fuera de servicio y con Expo Go. Registrar
por separado el tiempo hasta el aviso de Android y el tiempo hasta el envío.

## Revisión del 15 de diciembre de 2026

El [informe de rendimiento](../revision-rendimiento-infraestructura.md#avance)
separa el comportamiento publicado de los cambios locales. Para repetir las
regresiones con SQLite en memoria y servicios simulados, ejecutar en APP-AHRE

```powershell
node --experimental-vm-modules --test tests/syncQueue.test.ts tests/onlineSyncConcurrency.test.ts tests/categoryPagination.test.ts
```

En un teléfono de desarrollo con el depósito de volumen, abrir Estadísticas,
elegir ingresos y abrir Sueldo. Comparar el total y la cantidad antes y después
de cargar más filas. Cambiar de mes durante una lectura. Volver a la app tras
perder la conexión y comprobar la entrega de un aviso de Social y el estado
de los pendientes. Registrar tiempos y solicitudes por separado.

## Validación local

Desde APP-AHRE, con las dependencias existentes preparadas:

```powershell
npm run typecheck
npm test
```

Los casos MySQL se omiten si no están habilitados. Una ejecución sin fallos con
omisiones no acredita la integración con servidor. El adaptador de interfaz
ejecuta los callbacks reales, pero no el layout ni el rendimiento nativo.

## MySQL aislado

Se necesita MySQL 8.4 exclusivamente para pruebas y el backend de SERVER-AHRE
con sus dependencias ya preparadas. La instalación de herramientas corresponde
al líder. No usar credenciales ni instancias de producción.

También se puede usar el binario MySQL 8.4 de Laragon sin iniciar su instancia
habitual. Se inicializa una carpeta nueva con `--no-defaults --initialize-insecure`
y un `--datadir` exclusivo. El proceso de pruebas usa `--no-defaults`, ese mismo
`--datadir`, `--bind-address=127.0.0.1`, `--port=13307` y `--mysqlx=OFF`.
Debe verificarse `@@datadir` antes de crear el usuario de pruebas o escribir
datos. No se usan `my.ini`, servicios ni carpetas de datos existentes de Laragon.
Las variables y comandos de las suites indicados debajo son los mismos.

Si Docker ya está disponible, esta opción crea una instancia descartable,
publicada solo en loopback y sin montar datos del proyecto:

```powershell
$contenedorPruebas = 'ahre-mysql-pruebas-' + ([guid]::NewGuid().ToString('N').Substring(0, 8))
$env:MYSQL_ROOT_PASSWORD = [guid]::NewGuid().ToString('N')
docker run --name $contenedorPruebas --detach --publish 127.0.0.1:13307:3306 --env MYSQL_ROOT_PASSWORD --env MYSQL_ROOT_HOST=% mysql:8.4
if ($LASTEXITCODE -ne 0) { throw 'No se creó el contenedor de pruebas.' }
docker exec $contenedorPruebas sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqladmin ping -h 127.0.0.1 -u root --silent'
```

Repetir el último comando hasta que MySQL responda correctamente. La contraseña
aleatoria se transmite por entorno; no imprimirla ni guardarla en Git. En esta
misma terminal, configurar y ejecutar:

```powershell
$env:DB_HOST = '127.0.0.1'
$env:DB_PORT = '13307'
$env:DB_USER = 'root'
$env:DB_PASSWORD = $env:MYSQL_ROOT_PASSWORD
$env:AHRE_SERVER_SOURCE = (Resolve-Path '..\SERVER-AHRE').Path
$env:AHRE_MYSQL_TEST = '1'

npm --prefix ..\SERVER-AHRE\backend run build
if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación del backend.' }
npm --prefix ..\SERVER-AHRE\backend test
if ($LASTEXITCODE -ne 0) { throw 'Fallaron las pruebas del backend.' }
npm test
if ($LASTEXITCODE -ne 0) { throw 'Fallaron las pruebas de la app.' }
```

Las suites crean bases aleatorias `ahre_test_*`, levantan HTTP/WebSocket de
prueba en loopback y eliminan sus bases al terminar. No necesitan publicar el
backend. Revisar el resumen final: registrar aprobadas, fallidas y omitidas;
no declarar comprobadas las integraciones que no se ejecutaron.

Para repetir la [etapa 7](../revision-rendimiento-infraestructura.md#etapa-7--eventos-del-servidor-y-recuperación-por-canal)
con MySQL temporal y el servidor compilado, ejecutar también los dos modos
del comparador antes de apagar la instancia.

```powershell
node ..\SERVER-AHRE\backend\tests\eventBaseline.mjs
node ..\SERVER-AHRE\backend\tests\eventBaseline.mjs --latencia
```

El primero cuenta operaciones con el reloj de intervalos acelerado. El
segundo mide con reloj real hasta la recepción por WebSocket local. Para la
referencia usar el mismo archivo en el árbol compilado de SERVER-AHRE
`39c09bc`. Alternar cinco veces con la versión local.

Al terminar, retirar únicamente el contenedor creado en esta sesión:

```powershell
docker rm --force $contenedorPruebas
Remove-Item Env:DB_HOST,Env:DB_PORT,Env:DB_USER,Env:DB_PASSWORD,Env:MYSQL_ROOT_PASSWORD,Env:AHRE_SERVER_SOURCE,Env:AHRE_MYSQL_TEST -ErrorAction SilentlyContinue
```

Si se utiliza otra instancia de pruebas, definir sus `DB_*` en lugar de crear
el contenedor; el usuario debe poder crear y eliminar solo bases de pruebas.

## Muchos movimientos

El escenario automatizado se ejecuta sin servidor ni datos reales:

```powershell
node --experimental-vm-modules --test --test-name-pattern="10.000 movimientos" tests/depositDetailPerformance.test.ts
```

Entrega 10.000 movimientos sintéticos al servicio simulado de la pantalla y
comprueba que monta solo 50 tarjetas y agrega otras 50 al pedir más, sin duplicar
un doble toque. Se ejecuta en ambas pantallas: valida meses plegados sin consultas
de filas, apertura con carga y reapertura limitada a las primeras 50 filas,
incluso después de mostrar 300. Verifica feedback previo a la consulta, descarte
de páginas al cerrar, posición del encabezado y ausencia de vacíos transitorios
durante las etapas de carga de Movimientos. Comprueba también el
indicador animado y la carga automática solo con botón visible y desplazamiento
descendente. `tests/visibleLoadMore.test.ts` cubre mediciones pendientes, dirección,
inercia y ausencia de cargas al detenerse. Otros casos cubren debounce, filtros, reintentos y respuestas
vencidas. `tests/depositPagination.test.ts` ejecuta además el generador y las
consultas reales de SQLite: verifica resumen sin historial completo, recorrido
de los 7.000 registros del mes mediante cursor y búsquedas fuera de la página.
No se impone un umbral de milisegundos dependiente de la PC. Estas pruebas no
miden RAM, FPS ni la latencia del teléfono.

Para cargar datos reales de SQLite en el teléfono, actualizar la app de desarrollo
desde esta rama y seguir estos pasos:

1. Recargar Expo Go con **Reload** para volver a Inicio, sin borrar datos de la app.
2. Tocar **Entrar con 10.000 movimientos** y esperar a que termine la carga inicial.
3. Abrir el depósito **Volumen · 10.000 movimientos**. Contiene 5.000 ingresos y
   5.000 egresos, con todas las categorías y distintos importes. Hay 7.000 registros
   del mes de la carga y 3.000 repartidos en los 23 meses anteriores.
4. Buscar `Volumen 00001`, probar filtros, limpiar, desplazarse y desplegar meses.
   Luego revisar Movimientos y Estadísticas con este depósito seleccionado.
   En ambas pantallas, comprobar que no hay filtros iniciales, que el mes actual
   abre con 50 filas y que los anteriores están plegados. Desplegar uno debe
   cargar solo su primera página. Llegar al botón mientras se baja debe agregar
   otras 50 con indicador animado; quedarse quieto, subir o no ver el botón no
   debe cargar. Verificar también el toque manual y el reintento tras un error.
   Acumular 300 filas, plegar y reabrir el mes: debe mostrar feedback debajo del
   título y volver a 50 filas. Repetir mientras hay una página pendiente para
   confirmar que no reaparece al terminar. Comprobar que el encabezado no salta
   al final al cambiar la altura. Al entrar a Movimientos o volver a la pestaña,
   no debe aparecer «Sin resultados» entre las distintas etapas de carga.
   Cambiar búsqueda o filtros debe reiniciar los meses e incluir coincidencias
   que no estaban en la primera página, sin descargar meses plegados.
5. Cerrar la sesión de pruebas y volver a ingresar a la cuenta habitual al terminar.

El acceso aparece solo en desarrollo. Usa la cuenta local independiente
`pruebas@ahre.test`; no requiere MySQL, conexión ni otra contraseña. El depósito
masivo se agrega a los ejemplos existentes y sus pares de ingresos/egresos tienen
saldo neto cero. La preparación es atómica, se ejecuta por lotes y no duplica ni
restablece registros al reentrar. Las ediciones o anulaciones de prueba se conservan.
Si el depósito fue eliminado, se informa el problema sin reactivarlo. Se rechaza
la carga en cuentas de pruebas vinculadas al servidor y con sincronización habilitada.
No se borran bases, datos ni depósitos de la cuenta habitual.

Comparar la versión base y esta rama en el mismo teléfono, con el mismo conjunto
y configuración. Para comparar con la base, se necesita llevar este generador
también a esa versión; el adaptador automatizado por sí solo no mide el teléfono:

1. Probar el mes de mayor volumen y el historial completo de 10.000 movimientos.
2. Medir apertura de Movimientos y Detalle de depósito, búsqueda tras la pausa de
   250 ms, limpieza, desplazamiento y apertura/cierre de meses y filtros.
3. Repetir cinco veces cada recorrido, anotar mediana y peor tiempo observado,
   bloqueos del teclado y pausas visibles. Distinguir carga inicial de reapertura.
4. Revisar Estadísticas, saldo y cantidad de resultados con el mismo dataset,
   también en oscuro y sin conexión. Medir FPS/RAM con herramientas del teléfono
   si están disponibles y registrar herramienta, dispositivo y build utilizados.

Una prueba rápida con pocos registros confirma el recorrido, pero no demuestra
fluidez con grandes volúmenes. El tamaño del APK debe medirse por separado.

## Resultado de la ejecución del 9 de noviembre de 2026

Se utilizó MySQL Community 8.4.3 incluido en Laragon, sin Docker ni instalaciones.
La instancia recibió una carpeta nueva bajo `.expo/validation/` y escuchó solo
en `127.0.0.1:13307`. Se comprobó su ruta de datos y se creó un usuario temporal
con permisos para las bases sintéticas `ahre_test_*`, con contraseña aleatoria
conservada solo en el entorno del proceso de pruebas.

- Backend: tipos correctos y 60 pruebas aprobadas, cero fallos y cero omisiones.
- App: 429 pruebas aprobadas, cero fallos y cero omisiones, incluidos el escenario
  de pantalla con 10.000 movimientos y los seis casos nuevos del generador SQLite.
  Se ejecutaron las 39 integraciones antes omitidas. Los casos nuevos comprueban
  aislamiento de la cuenta habitual, carga sin HTTP, distribución, saldo,
  reentrada y rollback tras un fallo parcial, además de las restricciones de acceso.
  Tras el bloqueo detectado en el teléfono se verificaron también la paginación
  real de SQLite y la pantalla limitada a 50 tarjetas, así como el nuevo desglose
  de barras en ambos temas. La nueva presentación y la fluidez nativa del detalle
  deben comprobarse nuevamente en el dispositivo.
  La última ejecución cubre además ambas listas sin filtros iniciales, meses
  históricos plegados sin descargar filas, caché al reabrir y carga automática
  condicionada por botón visible y desplazamiento descendente, con indicador animado.
  Se cubrieron feedback antes de preparar filas, reapertura de 300 a 50
  movimientos, descarte de páginas al cerrar y restauración de posición.
- Limpieza: cero bases sintéticas restantes; proceso detenido, puerto cerrado
  y carpeta de datos temporal eliminada. Los logs locales se conservan bajo
  `.expo/validation/`, fuera de Git. No hubo cambios en los archivos del servidor.

Esta ejecución valida integración MySQL/HTTP/WebSocket y los escenarios de las
suites. La medición de fluidez con datos masivos en Android sigue pendiente.

## Ajuste posterior de la interfaz de Movimientos

Se retiraron la flecha y su franja. La corrección de vacíos transitorios se
verificó con 27 casos de interfaz y la suite local completa: 390 aprobadas,
cero fallos y 39 integraciones MySQL omitidas; no se levantó MySQL en esta
repetición. `npm run typecheck` y el chequeo de variables sin uso de la app pasan.
La prueba nueva observó todos los renders y detectó el parpadeo antes del cambio.
Después comprueba entrada, reenfoque y limpieza de criterios sin vacíos prematuros,
además de casos legítimos sin coincidencias y cuenta vacía una vez respondidos.

## Encabezados plegables

El marco compartido mantiene fuera del scroll todos los encabezados existentes.
La suite local pasó con 399 pruebas aprobadas, cero fallos y 39 integraciones
MySQL omitidas. Los nueve casos nuevos comprueban plegado por gesto descendente,
inercia y elección manual, regreso al inicio, rebotes en contenido corto, ambos
temas, referencias y callbacks nativos, cancelación de paginación y reducción
de movimiento. También comprueban el color de la barra compacta, las acciones
de perfil y notificaciones y la ausencia de fondos individuales. Se conserva
la paginación y la suite de formularios de Social.

En el teléfono, revisar Inicio, Movimientos, Estadísticas, Social, un formulario,
un detalle y Sincronización. Arriba no deben aparecer flechas; al bajar debe
plegarse el encabezado y quedar una barra del mismo verde, con una flecha y los
íconos de sincronización, notificaciones y perfil, sin tapar contenido ni
mostrar fondos individuales. Comprobar sus acciones y estados de sincronización;
al llegar arriba no deben duplicarse los accesos. No debe haber una flecha
para expandir manualmente el encabezado. Seguir subiendo y bajando, y usar la
única flecha compacta para volver al inicio. Repetir con teclado abierto y reducir movimiento. En
Movimientos, comprobar que el regreso no dispara más páginas ni una restauración
antigua de posición. Inicio debe describir «Tu balance, depósitos y movimientos.».
Esta verificación no mide FPS ni reemplaza la comprobación visual en el dispositivo.

## Regreso protegido y simplificación del encabezado · 14/11/2026

Se retiraron el control de expansión manual del encabezado y su estado asociado;
se mantienen plegado por scroll, regreso al inicio, temas y reducción de movimiento.
La cobertura anterior de elección manual describe la implementación histórica.

Verificación final de esta rama: `npm run typecheck` correcto; `npm test`
con 514 casos, 475 aprobados, cero fallos y 39 omitidos.

La protección compartida cubre las flechas de AHRE y el botón/gesto Atrás de
Android en las 34 pantallas, directamente o mediante formularios y el frame de
Social. Los tests de `safeGoBack.test.ts` y `androidBackController.test.ts`
comprueban foco, historial, repetición, bloqueos, recuperación del foco,
limpieza de escucha y la ventana de 400 ms entre pantallas. Los dobles de
interfaz no ejecutan el sistema de gestos ni las transiciones físicas de Android.

Las 39 integraciones omitidas se reparten en 31 casos de
`onlineIntegration.test.ts` y 8 de `syncIntegration.test.ts`. Se omiten si faltan
`AHRE_SERVER_SOURCE` o `AHRE_MYSQL_TEST=1`; ambas variables estaban ausentes en
esta sesión. Esto no valida MySQL/HTTP/WebSocket del backend.

Pendiente en dispositivo Android: probar flecha seguida de Atrás y repeticiones
rápidas de botón y gesto desde Notificaciones, detalles, formularios y Social;
confirmar que un guardado o eliminación no permite salir, que luego se puede
volver y que los selectores/modales cierran primero. En las pantallas principales,
comprobar cambio de pestaña por historial y salida normal cuando se agota.
Repetir al recuperar el foco y en los temas claro/oscuro.

## Indicador de nube y actualización de Sincronización

El indicador usa nubes de Ionicons; se retiraron arcos del wifi, estados de
reconexión de esa animación y el indicador circular superpuesto. Al enviar,
la nube con flecha de subida pulsa y se desplaza suavemente; reducir movimiento
la mantiene estática. Los servicios y sus intervalos automáticos se conservan.

La pantalla agrupa avisos que llegan durante una consulta en una lectura posterior,
elimina la lectura duplicada al entrar y actualiza en segundo plano sin mostrar
una nueva carga. Tocar la nube abre la pantalla; Sincronizar ahora inicia el envío.

Verificación: TypeScript correcto y ocho pruebas de interfaz aprobadas, incluida
la regresión de lectura inicial única y agrupación de avisos. Falta comprobar
visualmente la animación en Android y ambos temas.

## Errores generales y resultados por toast · 14/11/2026

El inventario de interfaces está en
[Notificaciones toast](../funcionalidades/notificaciones-toast.md#interfaces-revisadas).
Se conservan errores de campo, bloqueos de guardado y recuperación; los errores
generales y confirmaciones se muestran arriba, también sobre los modales nativos.

Verificación: TypeScript correcto; suite completa con 517 casos, 478 aprobados,
cero fallos y 39 integraciones MySQL omitidas (entorno no habilitado). Los casos
de routing comprueban prioridad de modal anidado, continuidad del aviso al cerrar,
duración y deduplicación/reintento. Las regresiones de Social comprueban que
fallos de QR/copia llegan al toast y dejan de repetirse como texto en la vista.

Pendiente en Android: QR inválido/válido, solicitud de ingreso enviada, copiar
enlace, admitir con reemplazo de acceso, guardado fallido en modal y confirmación
tras cerrarlo, con teclado abierto y en ambos temas. Las pruebas de componentes
no ejecutan las ventanas nativas ni certifican el aspecto físico del toast.

## SQLite, listas y gráficos de la etapa 10

Desde APP-AHRE, con las dependencias existentes y Node 24, ejecutar

```powershell
node --no-warnings --experimental-vm-modules scripts/storageBaseline.mjs
```

El [comparador local](../../scripts/storageBaseline.mjs) prepara SQLite en
memoria con 10.000 movimientos y usa el mes local de ejecución. Mide la
mediana de cinco pasadas. Verifica 7.000 IDs en 140 páginas, el plan del
cursor, las consultas de los gráficos y los totales. Compara el espacio
de cuatro índices en dos bases auxiliares con los mismos datos. Simula
5.000 tarjetas ya cargadas y posiciones de inicio, centro, final y regreso.
Las dimensiones se inyectan en las primitivas de React Native.

Para Mercado Pago se simula HTTP. Los triggers temporales suman bytes
del contenido de las filas de pagos insertadas o actualizadas. No incluyen
metadatos, páginas de disco ni el diario. Las pruebas de lectura y reemplazo
usan la misma copia en ambos formatos. Se compara el código actual con las
[mediciones anteriores guardadas](../revision-rendimiento-infraestructura.md#etapa-10--sqlite-listas-y-gráficos).
El script no restaura una rama anterior.

En Android repetir con texto ampliado, rotación, meses abiertos, desplazamiento
rápido, regreso al inicio y cambios de filtro. Comprobar que no haya saltos
ni espacios vacíos persistentes. Registrar memoria y cuadros perdidos,
y verificar que las selecciones de Mercado Pago sigan marcadas al volver.

## Etapa 11 · Acceso y revisión de Mercado Pago

```powershell
node --no-warnings --experimental-vm-modules scripts/experienceBaseline.mjs
node --no-warnings --experimental-vm-modules --test tests/socialFlowPlan.test.ts tests/dashboardLoading.test.ts tests/mercadoPagoPagination.test.ts tests/mercadoPagoOffline.test.ts tests/quickActions.test.ts
```

El [comparador de apertura](../../scripts/experienceBaseline.mjs) usa
SQLite en memoria con 20.015 pendientes y fechas iguales. Comprueba las
primeras 50 claves, el total del filtro y el plan de consulta. Mide lecturas
y reemplazos completos por separado, con una pasada de calentamiento y
cinco cronometradas por variante. La escritura se repite con y sin el
índice en la misma base efímera. No usa credenciales, red ni datos reales.

Para medir en Android de gama baja, registrar modelo, versión, compilación
y cantidad de pagos. Usar una base nueva de pruebas con el índice y
comparar con la compilación anterior en el mismo equipo. Separar el tiempo
del gesto, el diálogo biométrico, el lapso desde el éxito hasta el primer
saldo útil y el tiempo hasta las primeras tarjetas. Repetir en frío y en
caliente. Verificar cancelación, cambio de cuenta, reintento, modo avión,
Atrás, toque y arrastre en «Nuevo», ambos temas y movimiento reducido.
En cada caso anotar tiempos, memoria, cuadros perdidos y cualquier aviso
duplicado. Las pruebas con primitivas simuladas solo verifican el flujo.

## Etapa 12 · Comparación final

Desde la raíz de APP-AHRE, con Node 24 y la referencia Git de la etapa 3,
ejecutar las comparaciones por separado. Cerrar otras tareas intensivas antes
de tomar tiempos. Los cuatro comandos usan SQLite en memoria.

```powershell
1..5 | ForEach-Object {
  node --no-warnings --experimental-vm-modules scripts/performanceBaseline.mjs
  if ($LASTEXITCODE) { throw 'Falló la comparación de controladores' }
}
node --no-warnings --experimental-vm-modules scripts/storageBaseline.mjs
node --no-warnings --experimental-vm-modules scripts/experienceBaseline.mjs
node --no-warnings --experimental-vm-modules scripts/historyScale.mjs
```

El [ensayo de historiales](../../scripts/historyScale.mjs) ejecuta un proceso
por versión y volumen. Amplía en la máquina virtual el generador local de
10.000 a 50.000, 100.000 y 500.000 filas. Fija el reloj al 15/12/2026 y
conserva el 70 % de filas en el mes. Mide por separado el detalle del
depósito, la primera página y la última con cursor conocido. Informa
mediana y peor tiempo de cinco repeticiones tras el calentamiento. Comprueba
las 50 últimas claves y recorre una vez el mes completo en la rama nueva.
El pico de memoria incluye Node, el generador y la base. Reservar memoria
suficiente para la prueba grande. No apuntar a una instalación de la app.

### Eventos y conexiones locales

Preparar [MySQL aislado](#mysql-aislado) en 127.0.0.1, puerto 13307, con
las variables de esa sección y el backend de SERVER-AHRE compilado en
`backend/dist`. Verificar la carpeta de datos de la instancia desechable.
Usar su ruta en el servidor MySQL, sin barra final. En Windows, si se
inicializó con `--datadir=$datos`, ejecutar en la misma terminal

```powershell
$env:AHRE_TEST_DATADIR = $datos
node scripts/serverEventsBaseline.mjs
if ($LASTEXITCODE) { throw 'Falló la medición de eventos' }
node scripts/socketScale.mjs
if ($LASTEXITCODE) { throw 'Falló la medición de conexiones' }
```

El [comparador de eventos](../../scripts/serverEventsBaseline.mjs) ejecuta
`backend/tests/eventBaseline.mjs` sin cambiar de rama. Para la referencia
`39c09bc` lee las fuentes TypeScript de Git y las transpila en memoria al
cargar los módulos del backend. El árbol local usa los archivos compilados.
Cuenta sentencias con reloj acelerado y alterna cinco pasadas de latencia
real por versión. Cada una descarta un calentamiento y mide diez mensajes.

El [ensayo de conexiones](../../scripts/socketScale.mjs) comprueba la ruta
de MySQL, crea una base de pruebas aleatoria y arranca una sola API en
loopback. El servidor corre en otro proceso para separar su consumo del
generador de clientes. Los usuarios, las sesiones y los tickets se preparan
en la base sintética. Cada cliente abre un socket y suscribe su canal y una
sala de diez integrantes. El ensayo sube por grupos de 25, observa un
latido por escalón y comprueba una entrega por integrante, su ID y la
ausencia de duplicados. Por separado comprueba el límite de admisión y
las respuestas de la ruta de tickets desde una sola IP. El script cierra
los sockets y retira su base. Verificar que no queden bases de prueba
antes de detener la instancia temporal.

Para interpretar estas mediciones, consultar la
[validación final](../revision-rendimiento-infraestructura.md#etapa-12--validación-final).

### Correcciones posteriores a la etapa 12

Para comparar la lectura anterior de compatibilidad y el resumen nuevo
con el mismo generador, ejecutar desde APP-AHRE en procesos separados.
`sin-resumen` retira las tablas derivadas solo en la base de prueba en
memoria después de generar datos. El archivo conserva sus páginas libres,
por lo que ese modo no sirve para comparar espacio usado. La comparación
de escrituras alterna los dos modos en transacciones que se revierten.

```powershell
foreach ($cantidad in 10000,50000,100000,500000) {
  foreach ($modo in 'sin-resumen','local') {
    node --no-warnings --experimental-vm-modules scripts/historyScale.mjs --muestra $modo $cantidad
    if ($LASTEXITCODE) { throw 'Falló el historial de depósitos' }
  }
}
node --no-warnings --experimental-vm-modules scripts/depositSummaryBaseline.mjs
```

Para Social, usar únicamente la instancia temporal verificada en la sección
anterior. Desde una terminal de pruebas nueva con las variables de MySQL,
`AHRE_SERVER_SOURCE` y `AHRE_TEST_DATADIR`, sin límite personalizado, ejecutar

```powershell
node scripts/socketScale.mjs --red --anterior
node scripts/socketScale.mjs --red
node scripts/socketScale.mjs --permisos
node scripts/socketScale.mjs --comparar
node scripts/socketScale.mjs
$env:AHRE_WS_MAX_CLIENTES='1500'
try { node scripts/socketScale.mjs } finally { Remove-Item Env:AHRE_WS_MAX_CLIENTES }
```

`--red` solicita 500 tickets en serie desde la misma IP con cuentas distintas.
`--anterior` carga solo el router de `39c09bc` en el proceso hijo.
`--permisos` comprueba que solo seis de diez integrantes reciben el evento
tras cuatro revocaciones. `--comparar` alterna siete rondas por método
tras un calentamiento con las mismas 1.000 conexiones. Para el control
usa la ruta individual existente desactivando el agrupamiento solo en
memoria en el proceso de prueba. Verificar en cada paso el código de salida
y consultar los [resultados y límites](../revision-rendimiento-infraestructura.md#correcciones-posteriores-a-la-etapa-12).

### Etapa 13 · Cuotas por cuenta y red

Desde APP-AHRE, usar el mismo backend compilado, MySQL descartable y
variables de [eventos y conexiones locales](#eventos-y-conexiones-locales).
Comprobar que `AHRE_TEST_DATADIR` corresponde a la carpeta verificada.
El script inicia la API solo en loopback y elimina su base sintética al final.

```powershell
node --expose-gc scripts/quotaScale.mjs
if ($LASTEXITCODE) { throw 'Falló la validación de cuotas' }
```

[El ensayo](../../scripts/quotaScale.mjs) hace dos mediciones distintas.

- Con el middleware real y sesiones simuladas, registra un ticket y una
  acción por identidad, en serie. Cinco pasadas por tamaño tras calentar
  con 500 identidades. Se informa la mediana en ms y el incremento mediano
  del heap de JavaScript después de recolectar memoria, conservando el mapa
  vivo. No mide conexiones, RSS de toda la API ni consumo de MySQL.
- Con HTTP y MySQL reales en local, prepara 100 cuentas distintas con
  credenciales sintéticas y prueba ingresos sucesivos. Luego consume la
  cuota anónima de Social y pide tickets sin sesión, con una cuenta y con
  la cookie de un invitado. No se envían solicitudes a producción.

La opción `--antes` solo selecciona las aserciones para el backend local
congelado justo después de la etapa 12. No reconstruye esa versión ni
cambia la rama. El código anterior se midió antes de aplicar la etapa 13.
Con el backend actual usar el comando sin esa opción. Las pruebas
`backend/tests/quotaStore.test.ts` y `backend/tests/requestLimits.test.ts`
cubren los vencimientos con reloj controlado y la saturación de reservas.

### Etapa 13.4 · Uso mixto

Usar [MySQL aislado](#mysql-aislado) en 127.0.0.1, puerto 13307, con
`AHRE_MYSQL_TEST=1`, las variables de esa guía, `AHRE_SERVER_SOURCE` y
`AHRE_TEST_DATADIR` sin barra final. Compilar primero el backend local.
El [simulador](../../scripts/mixedLoad.mjs) comprueba el directorio de datos,
crea una base aleatoria por ejecución y la retira al terminar. Requiere
Node 24 y las dependencias del proyecto instaladas. Ejecutar en una
terminal de pruebas sin mezclar las mediciones con otras suites.

```powershell
$anterior = $env:AHRE_WS_MAX_CLIENTES
function Medir-UsoMixto([string]$modo, [bool]$referencia) {
  $opciones = @()
  if ($referencia) { $opciones += '--antes' }
  node --no-warnings --experimental-vm-modules scripts/mixedLoad.mjs $modo @opciones
  if ($LASTEXITCODE) { throw "Falló el ensayo $modo" }
}
try {
  $env:AHRE_WS_MAX_CLIENTES = '1500'
  Medir-UsoMixto 'corto' $false
  foreach ($referencia in $true,$false) {
    1..3 | ForEach-Object {
      Medir-UsoMixto 'dia' $referencia
      Medir-UsoMixto 'pico' $referencia
    }
  }
  $env:AHRE_WS_MAX_CLIENTES = '1000'
  Medir-UsoMixto 'pico' $false
} finally {
  $env:AHRE_WS_MAX_CLIENTES = $anterior
}
```

La prueba corta usa un grupo de 500 cuentas. El modo `dia` distribuye
10.000 cuentas en 20 grupos consecutivos y `pico` mantiene 1.200 solicitudes
de conexión en un mismo grupo. Los ingresos están preparados en MySQL.
La API se ejecuta en un proceso hijo. Se obtienen las secuencias de HTTP
con el servicio de sincronización de la app y un transporte de control.
El generador reproduce esas rutas contra la API local, sin tokens reales.

El antes publicado se midió con el código previo a los cambios. Para
reproducirlo con el compilado nuevo, `--antes` agrega el GET anterior
al patrón de la app y restaura en memoria la consulta con bloqueo para
las altas. La sustitución solo afecta al proceso del ensayo y se detiene
si cambia la estructura esperada del módulo. No cambia el árbol de trabajo.

Ver [las doce ejecuciones](mediciones-13-4.csv) y [la interpretación y alcance](../revision-rendimiento-infraestructura.md#etapa-134--uso-mixto-de-diez-mil-cuentas).
El CSV usa coma como separador y punto decimal. `ms_uso` excluye las
aperturas y cierres. Los tiempos de CPU y memoria pertenecen al proceso de
la API. `sql_alta` incluye la recuperación inicial tras la suscripción.
`errores_ws` registra errores de transporte y mensajes inesperados. Los
503 de escrituras se cuentan por separado.

### Etapa 13.5 · Reconexiones masivas

Usar el mismo [entorno de uso mixto](#etapa-134--uso-mixto), con el
backend compilado y MySQL temporal en 127.0.0.1. No ejecutar otras
pruebas mientras se miden los tiempos. Reservar capacidad para los
1.200 clientes en ambos casos. La variable solo cambia en esta terminal.

```powershell
$anterior = $env:AHRE_WS_MAX_CLIENTES
try {
  $env:AHRE_WS_MAX_CLIENTES = '1500'
  node --no-warnings --experimental-vm-modules scripts/mixedLoad.mjs reconexion --corto
  if ($LASTEXITCODE) { throw 'Falló la verificación corta' }
  foreach ($referencia in $true,$false) {
    1..3 | ForEach-Object {
      foreach ($red in $false,$true) {
        $opciones = @()
        if ($referencia) { $opciones += '--antes' }
        if ($red) { $opciones += '--red' }
        node --no-warnings --experimental-vm-modules scripts/mixedLoad.mjs reconexion @opciones
        if ($LASTEXITCODE) { throw 'Falló el ensayo de reconexión' }
      }
    }
  }
} finally {
  $env:AHRE_WS_MAX_CLIENTES = $anterior
}
```

Para reproducir las [doce pasadas de control](mediciones-13-5-control.csv),
repetir el bucle con `$opciones = @('--corto')` en lugar del arreglo vacío.

El [ensayo](../../scripts/reconnectLoad.mjs) utiliza el transporte de la
app, HTTP y WebSocket locales y un receptor SQLite en memoria. Con
`--corto` usa 60 sockets y 10 gastos. Sin `--red` fuerza el cierre del
socket y deja que el cliente reintente. Comprueba que los cambios se
generen antes del primer reintento posible. Con `--red` desactiva el
transporte y lo reactiva en todos los clientes a la vez. En este modo
de carga, `--antes` reproduce en memoria la espera fija, la vuelta de
red inmediata y la limpieza por ticket. Mantiene las correcciones de 13.4.

Cada ejecución imprime una fila JSON. En el [CSV](mediciones-13-5.csv),
`pausa_ms` incluye el corte y la preparación de cambios y queda fuera de
las latencias. Los percentiles de `datos`, `ack` y `privados` se miden desde
el fin de esa pausa. Corresponden al guardado del último cambio por
cliente, al envío de su confirmación y a la última lectura de cada gasto.
`http` mide cada petición. `pendientes_max` cuenta solicitudes simultáneas
del generador. Los picos de tickets se calculan con ventanas móviles en
la API. `sql` cuenta llamadas a execute y `bloqueos` cuenta interbloqueos
de MySQL. La CPU es la del proceso de API durante la recuperación y la
memoria incluye la preparación. Ver [resultados y límites del ensayo](../revision-rendimiento-infraestructura.md#etapa-135--reconexiones-masivas).

### Etapa 13.6 · Carga sostenida

Usar el [MySQL aislado](#mysql-aislado) de la etapa 13.4 con Node 24, el
backend local compilado, `AHRE_MYSQL_TEST=1`, `AHRE_SERVER_SOURCE` y
`AHRE_TEST_DATADIR`. Confirmar que la carpeta sea la de la instancia
desechable y que `DB_HOST=127.0.0.1` y `DB_PORT=13307`. El [generador](../../scripts/mixedLoad.mjs)
verifica la carpeta y crea una base independiente por ejecución. El
[ensayo](../../scripts/sustainedLoad.mjs) levanta la API y el worker en
procesos separados. Ambos escuchan solo en la dirección local. El worker
permite la notificación interna a esa API y simula las consultas al
proveedor con una respuesta vacía tras 50 ms.

```powershell
$anterior = $env:AHRE_WS_MAX_CLIENTES
try {
  $env:AHRE_WS_MAX_CLIENTES = '1500'
  node --no-warnings --experimental-vm-modules scripts/mixedLoad.mjs sostenida --corto
  if ($LASTEXITCODE) { throw 'Falló el control corto' }
  node --no-warnings --experimental-vm-modules scripts/mixedLoad.mjs sostenida --antes
  if ($LASTEXITCODE) { throw 'Falló la referencia' }
  node --no-warnings --experimental-vm-modules scripts/mixedLoad.mjs sostenida
  if ($LASTEXITCODE) { throw 'Falló la medición actual' }
} finally {
  $env:AHRE_WS_MAX_CLIENTES = $anterior
}
```

El ejemplo ejecuta las dos series en secuencia para aislar el uso de
recursos. Para repetir la disposición del informe ejecutar cada serie
larga en una terminal distinta, con las mismas variables y unos 42 s de
diferencia entre sus marcas de inicio. En ese caso la CPU y la memoria de
MySQL, el registro de recuperación y los contadores globales incluyen ambas
series. Evitar que otras suites usen esa instancia durante la medición.
El control corto usa 60 sockets y dura unos 39 s después de la preparación.
La referencia sustituye solo la clase que coordina las esperas, en memoria
en el proceso del worker. El parámetro opcional de reserva queda sin usar.

El programa imprime una línea JSON inicial, una por ciclo y otra de cierre.
Solo comparar ejecuciones con código de salida 0 y controles finales válidos.
Los 21 ciclos usan el reloj real del equipo, sin modificar las cuotas.
La cuenta de prueba tiene una sesión de una hora. El ciclo 11 omite el
aviso explícito al worker. No se ejecutan n8n, el proveedor real ni el VPS.

- `p50`, `p95` y `p99` miden cada solicitud HTTP del generador en ms.
  `ws_p95` mide desde la creación del aviso de sala hasta su recepción.
  `mp_ms` abarca desde el alta del lote de trabajos hasta el último aviso
  de ese lote. La validación HTTP de los estados se hace después.
- `sql_api` y `sql_worker` cuentan las llamadas a execute, incluida la
  generación de cambios de sala. Excluyen altas iniciales, observación,
  control de transacción y validación final. `reposo_api` y
  `reposo_worker` cuentan el subconjunto durante el descanso. `revisiones`
  cuenta las lecturas de control del worker durante ese mismo tramo.
- `cpu_*` mide ms acumulados de cada proceso en el ciclo. `rss_*` y
  `heap_*` son MiB al cierre. `pico_*` usa muestras de RSS cada 250 ms.
  Las colas de los pools son máximos por ciclo. `ocupadas` y `cola_fin`
  suman conexiones en uso y esperas al cierre. `pendientes` incluye
  trabajos en proceso. `reservas` cuenta reservas de trabajo sin liberar.
- `redo_mib` usa la diferencia de posición del registro de InnoDB.
  `redo_pico_mib` muestra el mayor tamaño lógico observado al terminar
  actividad y reposo. Se comprueban por separado `Innodb_log_waits`,
  `lock_deadlocks` y los avisos `MY-013865` de `performance_schema.error_log`.
  Para seguir el proceso MySQL en Windows, leer el PID del archivo indicado
  por `SELECT @@pid_file` tras validar el directorio y registrar cada 15 s
  `CPU` y `WorkingSet64` con `Get-Process -Id`, en ms y MiB.

Para controlar por separado el efecto del supervisor, con el backend
compilado y `AHRE_SERVER_SOURCE` definido, ejecutar lo siguiente.

```powershell
node --no-warnings scripts/sustainedLoad.mjs --supervisor
```

El control usa ambos planificadores con cinco plazas durante cinco minutos
reales. Simula una lectura vacía de 5 ms. Al comenzar el primer minuto se
inician las plazas y al inicio de los otros cuatro se llama a `despertar()`.
El contador representa invocaciones al procesamiento de la cola. Este
control no abre MySQL ni ejecuta el flujo de n8n.

Ver [las mediciones por ciclo](mediciones-13-6.csv), [el proceso MySQL](mediciones-13-6-mysql.csv),
[el control con supervisor](mediciones-13-6-supervisor.csv)
y [el informe de la etapa 13.6](../revision-rendimiento-infraestructura.md#etapa-136--carga-sostenida).

### Etapa 13.7 · Capacidad con dos proxies y TLS

Preparar [MySQL 8.4 desechable](#mysql-aislado) en el puerto 13307 como
en las etapas 13.4 a 13.6 y compilar el backend local. Se necesitan Node 24
con `tls.setDefaultCACertificates`, PowerShell 7, Nginx con SSL y el método
de eventos poll en Windows, y OpenSSL. Se usaron las herramientas locales
ya disponibles. No ejecutar los generadores de carga contra un dominio
público ni con acceso a datos de producción.

Usar una consola exclusiva con `AHRE_MYSQL_TEST=1`, `DB_HOST=127.0.0.1`,
`DB_PORT=13307`, `DB_USER`, `AHRE_TEST_DATADIR` sin barra final y
`AHRE_SERVER_SOURCE` apuntando al repositorio del servidor. El monitor
usa el cliente mysql de la instancia local sin contraseña de pruebas
y lee su archivo de PID. El siguiente ejemplo muestra las rutas del equipo
de medición. Adaptar solo las rutas de las herramientas y la máscara
de afinidad si la CPU es distinta.

```powershell
$env:AHRE_MYSQL = 'C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin\mysql.exe'
$env:AHRE_NGINX = 'C:\laragon\bin\nginx\nginx-1.28.2\nginx.exe'
$env:AHRE_OPENSSL = 'C:\laragon\bin\git\mingw64\bin\openssl.exe'
$anterior = $env:AHRE_WS_MAX_CLIENTES
try {
  $env:AHRE_WS_MAX_CLIENTES = '1500'
  foreach ($referencia in $true,$false,$false,$true,$true,$false) {
    & ./scripts/measureProxy.ps1 -Antes:$referencia
  }
  $registro = Join-Path $env:TEMP ("ahre-proxy-" + [guid]::NewGuid() + ".jsonl")
  & ./scripts/measureProxy.ps1 -Largo | Tee-Object -FilePath $registro -Encoding utf8
} finally {
  $env:AHRE_WS_MAX_CLIENTES = $anterior
}
```

1. El [monitor de Windows](../../scripts/measureProxy.ps1) valida la
   instancia y comprueba que los procesos son los del ensayo. Aplica la
   máscara 85 a los dos Nginx, la API, el worker y MySQL. Los núcleos
   lógicos 0, 2, 4 y 6 quedan compartidos por esos procesos. El generador
   corre fuera de dicha afinidad. Se restaura la afinidad de MySQL en
   el cierre. Se compara el pico muestreado con 3.852 MiB al finalizar.
   Es una comprobación posterior, sin imponer un límite de memoria.
2. [Los dos proxies](../../scripts/proxyLoad.mjs) leen la plantilla del
   host y la del frontend de SERVER-AHRE. El ensayo genera una clave y un
   certificado de loopback que solo el cliente de laboratorio acepta. Usa
   puertos efímeros, comprueba 301, salud 200, bloqueo interno 404 y cuenta
   los 101 de WSS. Los registros omiten parámetros y credenciales y se
   eliminan con los archivos temporales. La configuración de Laragon
   permanece intacta.
3. La referencia reconstruye el envío de `Connection: close` entre host
   y frontend. El Nginx local 1.28.2 necesita declarar la reutilización
   HTTP del frontend hacia la API que Nginx 1.31.9 ya habilita de forma
   predeterminada. Se aplica en ambos grupos según la
   [documentación de Nginx](https://nginx.org/en/docs/http/ngx_http_upstream_module.html#keepalive).
   El [modo de Windows](https://nginx.org/en/docs/windows.html) usa un
   proceso de trabajo por capa. Las rondas cortas disponen de 4.096
   plazas por capa. En la serie larga el proxy externo tiene 3.072 y el
   interno 4.096 como aproximación a la suma de los procesos del VPS.
4. El [ensayo mixto](../../scripts/sustainedLoad.mjs) ofrece en ambos grupos
   diez pagos sintéticos por trabajo, con 50 ms de espera del proveedor.
   Se verifica el total de operaciones en MySQL. Los avisos internos van
   directamente a la API. Solo se cambia la configuración HTTP del proxy
   externo. El límite de la API, el worker actualizado y el latido se
   mantienen iguales. El modo corto de 13.6 sin `--proxy` sigue disponible.
5. Para aislar el efecto de la plantilla, cada ronda corta mide la apertura
   de 1.200 sockets y un ciclo de 35 s sin demora inyectada. El modo
   `-Largo` ejecuta 80 ciclos de 90 s. Añade 90 ms antes y 90 ms después
   de cada solicitud HTTPS del cliente y llama a la ruta interna de
   activación del worker cada minuto. La columna `local_p95` excluye ambas
   esperas. WSS y las comunicaciones internas siguen en loopback. Esta
   demora no simula pérdida de paquetes, ancho de banda ni negociación
   TLS por Internet. El temporizador sustituye la señal de n8n, sin
   levantar su editor ni ejecutar el flujo de planificación diaria.

El registro se guarda durante la ejecución para conservar muestras aun
si se cierra la consola. Leer las líneas que empiezan con `{` como JSON.
La línea del PID identifica los procesos para el monitor y se excluye
de los resultados publicados. Si se interrumpe una serie, iniciar una
nueva con otro archivo y mantenerlas separadas.
Usar únicamente series con código de salida 0 y validación final de saldos,
trabajos y eventos. Los CSV usan coma como separador y punto decimal.

- [Seis rondas](mediciones-13-7.csv). `http` incluye los tickets iniciales,
  mientras que `http_ciclo` y los percentiles HTTP de la ronda los excluyen.
  `tcp_cliente` y `tcp_frente` cuentan identificadores de conexión distintos
  con al menos una respuesta HTTP 200 de la carga, sin el control de salud.
  Una conexión puede usarse después para una negociación WSS. Los 101 se
  cuentan aparte y no se deben sumar a esas cifras para deducir conexiones
  únicas. Los tiempos de CPU son diferencias de tiempo acumulado en ms
  entre muestras, desde antes de abrir los sockets hasta el último muestreo
  con todos los procesos presentes. `cpu_max` es el máximo porcentaje
  observado sobre cuatro procesadores en intervalos cercanos a un segundo.
  `rss_max` es el máximo de la suma de memoria residente en MiB tomado
  simultáneamente. Los picos individuales no tienen por qué coincidir.
- [Rutas](mediciones-13-7-rutas.csv). Cada fila incluye la preparación
  de tickets si corresponde. Latencias en ms y número de solicitudes por
  ruta. La comparación usa la mediana de los tres percentiles de cada grupo.
- [Ciclos de dos horas](mediciones-13-7-ciclos.csv) y
  [recursos por minuto](mediciones-13-7-recursos.csv). Las demás columnas
  de los ciclos conservan el significado de la etapa 13.6. La CPU del
  monitor es acumulada desde el inicio de la observación.
- [Inicio, cierre y verificaciones de la prueba larga](mediciones-13-7-cierre.json).
  El primer objeto contiene la referencia inicial, el segundo los totales
  de los proxies y rutas, el tercero el resultado y el último los datos
  del monitor. Los vectores de CPU y RSS corresponden a API, worker,
  frontend, Nginx externo y MySQL en ese orden.
- [Lecturas del VPS sin carga generada](mediciones-13-7-vps.csv) y
  [resultados y límites de la etapa](../revision-rendimiento-infraestructura.md#etapa-137--capacidad-del-vps-y-proxies).

### Etapa 14.1 · Sincronización de gastos privados

Preparar el mismo [laboratorio de 13.7](#etapa-137--capacidad-con-dos-proxies-y-tls)
con el backend compilado y el tope de prueba de 1.500 sockets. Mantener
la plantilla candidata en las seis rondas. En esta comparación no se usa
`-Antes`, que cambiaría el proxy externo.

```powershell
$orden = 0
foreach ($anterior in $true,$false,$false,$true,$true,$false) {
  $orden++
  $ruta = Join-Path $env:TEMP ("gastos-$orden-" + [guid]::NewGuid() + ".jsonl")
  & ./scripts/measureProxy.ps1 -PerfilGastos -ReferenciaGastos:$anterior |
    Tee-Object -FilePath $ruta -Encoding utf8
}
```

`-ReferenciaGastos` recupera en memoria el recorrido previo de
`syncState.js` del backend compilado. Se detiene si no encuentra la
instrucción esperada. La clave `version` de 13.7 se refiere al proxy.
Para identificar el backend usar el orden y el parámetro de referencia.
El [perfilador](../../scripts/expenseProfile.mjs) solo se activa en el
ensayo. Correlaciona las solicitudes mediante un número temporal. El
cliente y el servidor usan el reloj de alta resolución con origen común
del mismo equipo. No trasladar la resta entre relojes a máquinas distintas.

Leer las líneas JSON y verificar los resultados de cierre como en 13.7.
`perfilGastos` resume los 90 envíos. `masLentas` toma las cinco solicitudes
de mayor duración total y calcula cada métrica sobre ese mismo grupo.
Los tiempos se expresan en milisegundos.

- `previo` va desde el inicio de la medición de la solicitud hasta el aviso
  `undici:client:sendHeaders` de Node. Incluye la preparación del cliente,
  esperas por conexión y negociación si corresponde.
- `ida`, `api` y `vuelta` se delimitan por el evento de recepción HTTP en
  la API y el de respuesta finalizada. El último tramo incluye leer el JSON.
- `estado` mide la carga del estado previo. `sql` acumula las esperas de
  `execute`, incluidas las de ese estado. `pool` mide la adquisición explícita
  para la transacción y `commit` su confirmación. Son mediciones anidadas.
- `consultas` y `lecturasEstado` cuentan llamadas a `execute`, incluidas
  las que agrupan varias comprobaciones. No incluyen BEGIN ni COMMIT.

Ver [resultados por ronda](mediciones-14-1.csv) y [análisis](../revision-rendimiento-infraestructura.md#etapa-141--sincronización-de-gastos-privados).

### Etapa 14.2 · Memoria del worker de Mercado Pago

Preparar [MySQL aislado](#mysql-aislado) en 127.0.0.1, puerto 13307, con
las variables de 13.7, incluida `AHRE_TEST_DATADIR` sin barra final.
Se usaron Node 24, MySQL 8.4 y PowerShell 7 en Windows. No se necesitan
los proxies. Ejecutar desde APP-AHRE en una consola de pruebas.

```powershell
npm --prefix ../SERVER-AHRE/backend run build
if ($LASTEXITCODE) { throw 'Falló la compilación del servidor' }
$registros = @()
$raiz = $PWD.Path
foreach ($natural in $false,$true) {
  $par = foreach ($referencia in $true,$false) {
    $ruta = Join-Path $env:TEMP ("mp-" + [guid]::NewGuid() + ".jsonl")
    $registros += $ruta
    [pscustomobject]@{ Ruta=$ruta; Referencia=$referencia; Natural=$natural }
  }
  $par | ForEach-Object -Parallel {
    Set-Location -LiteralPath $using:raiz
    $parametros = @{ Referencia=$_.Referencia; Natural=$_.Natural }
    & ./scripts/measureWorker.ps1 @parametros |
      Set-Content -LiteralPath $_.Ruta -Encoding utf8
  } -ThrottleLimit 2
}
$csv = node scripts/summarizeWorker.mjs @registros
if ($LASTEXITCODE) { throw 'Alguna serie está incompleta o no coincide con su escenario' }
$csv | Set-Content -LiteralPath (Join-Path $env:TEMP 'mediciones-14-2.csv') -Encoding utf8
```

Cada par se ejecuta a la vez con bases y procesos distintos sobre el
mismo MySQL temporal. El [consolidador](../../scripts/summarizeWorker.mjs)
recibe en orden el diagnóstico anterior y actual, seguidos de las dos
series naturales en el mismo orden. Verifica los cierres y los lotes
antes de emitir las 288 muestras. Conservar los cuatro registros
originales por separado hasta revisar la salida.

El [monitor](../../scripts/measureWorker.ps1) añade la memoria privada
del proceso Node del worker a las muestras del [generador](../../scripts/workerMemory.mjs).
La opción `-Corto` reduce la prueba a tres lotes y sirve para comprobar
el montaje. No mezclar esos datos con las series completas.

- `-Referencia` reproduce en memoria la lectura y el filtrado de
  `actualizarAvisoMp` previos al cambio. Si no reconoce la consulta
  compilada interrumpe el ensayo. No modifica el código de producción.
- El generador crea una base de nombre aleatorio, inicia API y worker
  independientes en loopback y reemplaza Search por páginas de diez
  pagos aprobados con 50 ms de demora simulada. Los avisos internos usan
  HTTP real. No se llaman servicios de Mercado Pago, n8n ni Expo.
- Se procesan diez lotes de veinte cuentas sin operaciones previas.
  Luego se repiten sesenta lotes sobre las mismas veinte cuentas con
  10.000 operaciones cada una, mitad registradas y mitad pendientes.
  Cada trabajo agrega diez pagos. Mientras se ejecuta el lote, el
  generador deja 50 ms entre consultas de control a MySQL. Estas
  comprobaciones son externas al worker y solo se usan en el laboratorio.
- Al finalizar cada lote se comprueban los totales del aviso de cada
  cuenta. Tras 200 ms se toma la muestra. En el diagnóstico se solicita
  dos veces la recolección de basura con 10 ms de separación. Con
  `-Natural` se deja actuar a Node.js durante la carga y solo se solicita
  la recolección tras 20 s de reposo final. `--expose-gc` se limita al
  subproceso de laboratorio. Nunca activarlo en el servicio desplegado.
- Conservar únicamente ejecuciones con salida 0, 72 muestras y un
  cierre con 1.400 trabajos, 214.000 operaciones y 1.400 eventos.
  Se verifica que no queden reservas, trabajos por terminar ni conexiones
  ocupadas en las muestras. Se comprueban los avisos internos aceptados,
  sin simular la recepción de una notificación push en el teléfono.

Los tamaños se expresan en MiB. `js_lectura` es el mayor uso de memoria
JS observado justo al recibir las filas del resumen en ese lote.
`js_antes` mide el uso al llegar al punto de control. `js_gc` solo se
completa cuando se solicitó la recolección y registra el valor posterior.
`rss` y `privada`
son las lecturas del proceso tras el lote. `rss_pico` es el máximo
muestreado cada 250 ms y en el punto de control, puede omitir picos más
breves. `externa` corresponde a memoria externa informada por Node.
Estos valores se superponen y no se suman.

`filas` cuenta las filas recibidas por el worker para los resúmenes
del lote. `ms_consulta` es la media desde la llamada a MySQL hasta la
recepción del resultado, con transporte y decodificación. `lote_ms`
incluye la activación, el límite del proveedor y la detección del fin.
`paginas`, `avisos` y `cpu_ms` son acumulados del proceso.

Ver [mediciones por lote](mediciones-14-2.csv) e [interpretación de los resultados](../revision-rendimiento-infraestructura.md#etapa-142--memoria-del-worker-de-mercado-pago).

### Etapa 14.3 · Recuperación de avisos al worker

Preparar [MySQL aislado](#mysql-aislado) con las variables de 13.7.
El script exige `AHRE_MYSQL_TEST=1`, `DB_HOST=127.0.0.1`, `DB_PORT=13307`,
`DB_USER`, `AHRE_SERVER_SOURCE` con la ruta absoluta a SERVER-AHRE y
`AHRE_TEST_DATADIR` con la carpeta de datos exacta sin barra final.
Usar Node 24 y PowerShell 7 desde APP-AHRE. Cerrar otras pruebas de carga.

```powershell
npm --prefix ../SERVER-AHRE/backend run build
if ($LASTEXITCODE) { throw 'Falló la compilación del servidor' }
$resultados = foreach ($modo in 'antes','despues') {
  $opciones = @()
  if ($modo -eq 'antes') { $opciones = @('--antes') }
  $salida = node scripts/workerWake.mjs @opciones
  if ($LASTEXITCODE) { throw "Falló la serie $modo" }
  $filas = @($salida | Where-Object { $_.StartsWith('{') } | ConvertFrom-Json)
  if ($filas.Count -ne 11) { throw "Serie incompleta en $modo" }
  $filas | Sort-Object caso,desfase_ms
}
$resultados | Format-Table version,caso,desfase_ms,inicio_ms,fin_ms,intentos,sql_worker
$resultados | Export-Csv -LiteralPath (Join-Path $env:TEMP ("avisos-" + [guid]::NewGuid() + ".csv")) -UseQuotes AsNeeded -Encoding utf8
```

La serie original se midió con el backend de 14.2 antes de compilar la
corrección. Para repetir la comparación con el servidor actual, `--antes`
desactiva la publicación automática y reproduce el envío anterior únicamente
en el proceso de prueba. El script inicia hasta cuatro casos en paralelo,
cada uno con API y worker locales, esquema efímero y credenciales sintéticas.
Al terminar elimina el esquema creado. Search se sustituye en memoria por
páginas de diez pagos con 50 ms de demora, cinco plazas y cinco peticiones
por segundo como máximo. Se excluyen n8n, Nginx y el teléfono.

- Tras 150 ms de arranque se toma una lectura inicial. `desfase_ms` es la
  espera adicional antes de crear dos trabajos en una transacción, o la
  duración del reposo. `inicio_ms` y `fin_ms` parten del retorno de la
  transacción. Miden la primera reserva y el último 202 de la API al recibir
  ambos canales de resultado. En reposo quedan vacíos.
- `intentos` y `recibidos` cuentan envíos y respuestas 202 del worker,
  incluso si se oculta la respuesta a la API. `solapado` incluye el primer
  aviso a la cola vacía. `sin_llamada` usa la función de alta sin avisar
  desde la ruta HTTP. `sin_emisor` escribe en SQL directamente. En `caida`
  se interrumpe el transporte de todos los avisos con el worker activo.
- `revisiones` cuenta las lecturas de control de la cola. `sql_worker`
  cuenta las sentencias instrumentadas por `observar` en el worker, sin
  incluir la API ni el control de transacciones. Se toman 350 ms adicionales
  después de los avisos de resultado para contar actividad tardía.
- En cada caso activo se verifican dos trabajos completos sin reserva
  abierta, dos peticiones a Search para cuentas distintas, veinte pagos
  y dos eventos. `duplicados` cuenta peticiones repetidas a una misma
  cuenta, y `errores` cuenta fallos del procesador. Los cortes inducidos
  se reflejan en los envíos. En reposo se exige una revisión y cero envíos.

Ver [mediciones](mediciones-14-3.csv) y [resultados e interpretación](../revision-rendimiento-infraestructura.md#etapa-143--recuperación-de-avisos-al-worker).

### Etapa 14.4 · Margen de Nginx por proceso

Desde APP-AHRE usar la instancia de [MySQL aislado](#mysql-aislado) y las
variables de 13.7, incluidas `AHRE_MYSQL_TEST=1`, `DB_HOST=127.0.0.1`,
`DB_PORT=13307`, `DB_USER`, `AHRE_TEST_DATADIR` sin barra final,
`AHRE_SERVER_SOURCE`, `AHRE_NGINX` y `AHRE_OPENSSL`. La medición requiere
Windows con PowerShell, Get-NetTCPConnection, Node 24 y Nginx con SSL y
poll. No hace falta cargar un certificado en el sistema. Cerrar las demás
pruebas de carga. Usar una consola de laboratorio, sin credenciales reales.

```powershell
npm --prefix ../SERVER-AHRE/backend run build
if ($LASTEXITCODE) { throw 'Falló la compilación del servidor' }
$datos = foreach ($ronda in 1..3) {
  $salida = node scripts/proxyCapacity.mjs $ronda
  if ($LASTEXITCODE) { throw "Falló la ronda $ronda" }
  $filas = @($salida | Where-Object { $_.StartsWith('{') } | ConvertFrom-Json)
  if ($filas.Count -ne 12) { throw "Ronda incompleta $ronda" }
  $filas
}
$prefijo = Join-Path $env:TEMP ("nginx-" + [guid]::NewGuid())
$datos | Where-Object http | Export-Csv "$prefijo.csv" -UseQuotes AsNeeded -Encoding utf8
$datos | Where-Object ticket | Export-Csv "$prefijo-control.csv" -UseQuotes AsNeeded -Encoding utf8
```

Cada ronda comprueba la carpeta del MySQL temporal y crea un esquema
independiente que se retira al terminar. Usa 351 cuentas sintéticas y la
API compilada. `scripts/proxyLoad.mjs` adapta las dos plantillas de
SERVER-AHRE a puertos de loopback, valida con `nginx -t` y comprueba
salud, redirección y bloqueo de la ruta interna. La reutilización HTTP de
13.7 queda activa en todas las variantes. El control anterior reproduce
solo los límites de conexiones observados, no toda la configuración del VPS.

- El orden rota en tres rondas. Se prueban `antes` (768 y 1.024 plazas),
  `host` (1.536 y 1.024) y `ambos` (1.536 y 1.536). La cifra propuesta
  se lee de `infra/nginx/capacity.conf.example`. En Windows se usa un
  proceso por capa y no se aplica `worker_rlimit_nofile`.
- Se solicitan tickets por HTTP y se abren WSS en grupos de hasta 20.
  Se conservan 250 sockets con una ráfaga de 96 peticiones y luego 350
  con ráfagas de 128 y 192. Las solicitudes GET a salud usan conexiones
  HTTPS nuevas. La barrera de prueba las retiene a la entrada de la API
  hasta que llegan todas o pasan 2,5 s. Se toma una muestra de los dos
  procesos y recién después se liberan las solicitudes. El endpoint real
  comprueba MySQL. Esta prueba concentra conexiones deliberadamente.
- `tcp_host` y `tcp_frente` son las conexiones TCP establecidas de cada
  PID en la muestra. Incluyen las conexiones reutilizables que sigan
  abiertas. Los valores `handles_*` miden recursos de Windows, que incluyen
  objetos ajenos a la red. La muestra puede omitir picos breves.
- `llegaron` cuenta solicitudes recibidas en la barrera y `ok` respuestas
  200 con protocolo 3. `resets` es un subconjunto de `sin_respuesta`.
  `alertas_*` cuenta nuevas líneas de falta de conexiones en cada log
  durante la ráfaga. No hay correspondencia uno a uno con los fallos.
  `vivos` cuenta los WebSockets que seguían abiertos. `control_ok` y
  `p95_ms` corresponden a cuatro grupos de diez solicitudes previas sin
  barrera. Se calcula el percentil por rango más próximo entre los éxitos.
- En cada variante el proceso de prueba fija el máximo de la API en 350.
  Con todas las plazas ocupadas se comprueba el 503 al pedir un ticket
  y al abrir un socket adicional. En ambos se exige `Retry-After: 15`.
  Al liberar una plaza se abre un nuevo WSS y se comprueba salud 200.

Consultar las [27 muestras](mediciones-14-4.csv), los [9 controles](mediciones-14-4-control.csv)
y la [interpretación](../revision-rendimiento-infraestructura.md#etapa-144--margen-de-nginx-por-proceso).

### Etapa 14.4.1 · Comparación de A, B y C2

Usar el mismo entorno Windows con MySQL temporal de la
[etapa 14.4](#etapa-144--margen-de-nginx-por-proceso). Se necesita también
el archivo `conf/mime.types` del Nginx local y el árbol
`SERVER-AHRE/frontend/public` con los HTML, el manifiesto
`downloads/latest.json` y la APK que indica. La prueba lee ese archivo
local, no hace falta descargar ni instalar nada. Confirmar que el backend
está compilado y que las tres rondas usan los mismos archivos.

```powershell
npm --prefix ../SERVER-AHRE/backend run build
if ($LASTEXITCODE) { throw 'Falló la compilación' }
$datos = foreach ($ronda in 1..3) {
  $salida = node scripts/proxyCapacity.mjs $ronda --arquitecturas
  if ($LASTEXITCODE) { throw "Falló la ronda $ronda" }
  $filas = @($salida | Where-Object { $_.StartsWith('{') } | ConvertFrom-Json)
  if ($filas.Count -ne 3 -or ($filas.variante | Sort-Object -Unique).Count -ne 3) {
    throw 'Ronda incompleta'
  }
  $filas
}
$datos | Export-Csv (Join-Path $env:TEMP ("arquitectura-" + [guid]::NewGuid() + ".csv")) -UseQuotes AsNeeded -Encoding utf8
```

- `proxyCapacity.mjs` prepara las cuentas, el servidor social y el esquema
  efímero. Con `--arquitecturas` rota A/B/C2, B/C2/A y C2/A/B. Sin esa
  opción conserva el ensayo de capacidad anterior.
- `proxyLoad.mjs` reemplaza los destinos por puertos locales. Genera TLS
  efímero, valida cada proceso con `nginx -t` y comprueba la redirección,
  salud y bloqueo de la ruta interna. A usa las dos plantillas de 14.4.
  B y C2 cargan `direct-api.inc.example` en el host. B usa
  `static-site.inc.example` en el frontend, C2 en el host. Todos los
  procesos tienen 1.536 plazas. Se usa Nginx 1.28.2 con poll.
- `proxyArchitecture.mjs` mide memoria privada de Nginx tras las comprobaciones
  iniciales y luego con 350 WSS autenticados y 192 consultas a salud
  solapadas mediante la barrera de 14.4. Se cuenta cada conexión TCP
  establecida por PID, incluidas conexiones de cliente reutilizables.
  Los handles y la memoria son sumas de los procesos Nginx. En C2 el
  frontend no existe y su contador se registra en cero.
- Tras liberar la barrera se calientan 12 sesiones y 12 páginas web. Con
  los WSS abiertos se miden 20 grupos de 12 solicitudes autenticadas de
  `/api/v1/auth/status` y luego otros 20 de 12 para los HTML de inicio,
  invitación y descargas. Se comprueban dispositivo y revisión, estado 200,
  contenido HTML y protección de marcos. Se mide cada petición hasta
  consumir y verificar el cuerpo. Los percentiles usan el rango más próximo.
- Luego se descarga una APK completa por HTTPS local y se verifica el
  tamaño, el tipo MIME y el SHA-256 del manifiesto. `apk_ms` incluye la
  lectura y verificación. `cpu_*_ms` es el incremento del tiempo de CPU de
  los Nginx en cada ventana, con resolución limitada por Windows. Excluye
  Node, MySQL y el cliente. `api_frente` cuenta las líneas de API ya escritas
  en el registro del segundo proxy antes del cierre de los túneles.
- Se exige que los 350 WSS sigan abiertos y que no aparezcan advertencias
  de falta de conexiones. Las nueve filas se conservan sin descartar las
  ejecuciones más lentas. La tabla del informe toma la mediana por variante
  y columna, sin mezclar los percentiles de cada ronda.

Consultar las [mediciones individuales](mediciones-14-4-1.csv) y el
[informe](../revision-rendimiento-infraestructura.md#etapa-1441--comparación-de-a-b-y-c2).

### Etapa 14.4.2 · Carga simultánea de A, B y C2

Usar el entorno local de la [etapa 14.4.1](#etapa-1441--comparación-de-a-b-y-c2)
con Node 24, Windows, PowerShell, Nginx con poll y SSL, OpenSSL, MySQL
aislado y la APK local del manifiesto. Se usó el rango TCP dinámico
49152–65535. Consultarlo con `netsh interface ipv4 show dynamicport tcp`.
El contador preventivo del ensayo corresponde a ese rango. No modificar
los ajustes de Windows. Reservar la máquina para la prueba y evitar otros
generadores de tráfico.

```powershell
npm --prefix ../SERVER-AHRE/backend run build
if ($LASTEXITCODE) { throw 'Falló la compilación' }
$datos = foreach ($ronda in 1..3) {
  $salida = node scripts/proxyCapacity.mjs $ronda --mixta
  if ($LASTEXITCODE) { throw "Falló la ronda $ronda" }
  $filas = @($salida | Where-Object { $_.StartsWith('{') } | ConvertFrom-Json)
  if ($filas.Count -ne 18 -or ($filas | Group-Object variante,escenario).Count -ne 18) {
    throw 'Faltan muestras o hay escenarios repetidos'
  }
  $filas
}
$datos | Export-Csv (Join-Path $env:TEMP ("mixta-" + [guid]::NewGuid() + ".csv")) -UseQuotes AsNeeded -Encoding utf8
```

El modo `--mixta` de `scripts/proxyCapacity.mjs` ejecuta
`scripts/proxyMixed.mjs`. Se mantiene el control de base temporal y
loopback. Cada ronda usa un esquema nuevo y cada variante prepara 1.000
cuentas con sesiones, depósitos y dispositivos sintéticos propios.
Se rotan A/B/C2, B/C2/A y C2/A/B. En la segunda ronda se invierte el orden
de los dos escenarios de 350 WSS para comprobar la sensibilidad al orden.

**Descanso fuera de las mediciones.** Antes de iniciar los proxies, el
generador comprueba los puertos dinámicos ocupados y las conexiones
locales en TIME_WAIT. Si alguna cifra supera 7.200, vuelve a comprobarla
cada 5 s hasta recuperar margen. Se detiene si la espera alcanza 8 min.
La pausa no afecta a la app ni al servidor. `puertos_previos` y
`espera_previa_s` son de la variante completa y se repiten en sus seis
filas. No sumar seis veces la pausa.

| Escenario | Trabajo |
| --- | --- |
| reposo | Tres segundos tras las verificaciones iniciales de salud, sin usuarios conectados. |
| base250 | 250 WSS, 200 sincronizaciones concurrentes, 120 HTML y 200 pings. |
| base350 | La misma carga con 350 WSS. |
| descargas350 | Carga de base350 más 100 respuestas de descarga abiertas antes de iniciar las escrituras. |
| base1000 | Misma carga sin descargas, 500 WSS por entrada y una API compartida. |
| reconexion1000 | Corte de los 1.000 sockets y, tras un segundo, 20 tandas de 50 altas, seguidas por un ping a cada conexión. |

- Las dos entradas de los escenarios de 1.000 usan puertos distintos,
  1.536 plazas por proceso y la misma arquitectura. A y B usan cuatro
  procesos Nginx y C2 usa dos. El generador distribuye la sincronización
  entre entradas y pide el HTML por la primera. Cada alta incluye ticket,
  WSS y confirmación del canal personal desde el cursor cero. El p95 de
  reconexión comienza con la solicitud de ticket de cada cliente, sin la
  espera anterior a su tanda. `ms` incluye todas las tandas y los pings
  finales. Se conservan los límites reales de la API de la rama.
- `sync` mide un ciclo completo GET, POST y GET de comprobación por
  usuario. Cada POST registra un egreso de 25 y actualiza el depósito.
  Se comprueba el identificador del lote devuelto. Fuera del intervalo
  medido, MySQL debe tener un movimiento, saldo 975 y revisión 1 por
  cuenta. Cada escenario con escrituras usa un grupo nuevo de 200.
- `web` compara el contenido de inicio, invitación y descargas con los
  HTML locales en diez grupos de doce. `ping` mide la ida y vuelta de
  tramas WebSocket, sin medir una operación de Social. En los escenarios
  con escrituras se envían cinco grupos de 40, programados a intervalos
  de 200 ms desde el comienzo. No se cambió el latido de AHRE.
- Se abren dos APK completas y 98 descargas del primer tramo de 4 MiB.
  Se comprueban los estados 200 y 206, el rango, las longitudes y los
  SHA-256 contra el manifiesto o el tramo local. Se esperan las cien
  cabeceras antes de iniciar la sincronización. `activas_fin_sync` cuenta
  las descargas sin terminar al finalizar la última sincronización.
  Los percentiles `descarga` se miden desde el comienzo común e incluyen
  la lectura y verificación de los cuerpos de ambos tamaños.
- Los campos p50, p95 y p99 están en milisegundos. Se calcula el rango
  más próximo por ejecución y se toma la mediana de tres ejecuciones en
  el informe. Una celda vacía significa que esa operación no corresponde
  al escenario. `ms` termina al completar la última tarea de la fase.
- `privada_mib`, `tcp` y `handles` son máximos observados de la suma de
  procesos Nginx en Windows, incluyendo las dos entradas donde corresponda.
  Se usa un lector PowerShell y netstat por PID, con pausas de 250 ms
  entre lecturas. `muestras` cuenta las iteraciones periódicas. Se incluye
  una lectura final. Pueden quedar picos breves fuera de la muestra.
  `cpu_ms` es tiempo de procesador acumulado de Nginx en esa ventana,
  con el cierre del muestreo. No incluye Node, MySQL ni el cliente.
  El generador comparte proceso con la API y la comprobación de las APK
  puede influir en su latencia.

Ver las [mediciones por ronda](mediciones-14-4-2.csv) y el
[informe](../revision-rendimiento-infraestructura.md#etapa-1442--carga-simultánea-de-a-b-y-c2).

### Etapa 14.4.3 · Continuidad y acceso en A, B y C2

Usar el entorno de la [etapa 14.4.1](#etapa-1441--comparación-de-a-b-y-c2)
y una consola sin secretos reales. El cliente usa también 127.0.0.2 como
origen de una petición para comprobar la IP que interpreta Express. Se
necesitan Java y las herramientas de Android ya disponibles. Ajustar el
directorio de Build Tools si corresponde. La firma y el paquete se leen
de la APK local indicada por el manifiesto.

```powershell
$ErrorActionPreference = 'Stop'
npm --prefix ../SERVER-AHRE/backend run build
if ($LASTEXITCODE) { throw 'Falló la compilación' }
$herramientas = 'C:/Android/Sdk/build-tools/36.0.0'
$publico = Join-Path $env:AHRE_SERVER_SOURCE 'frontend/public'
$manifiesto = Get-Content (Join-Path $publico 'downloads/latest.json') -Raw | ConvertFrom-Json
if ($manifiesto.archivo -notmatch '^/downloads/[a-z0-9.-]+\.apk$') { throw 'Ruta de APK inválida' }
$apk = Join-Path $publico $manifiesto.archivo.TrimStart('/')
$firma = & java -jar "$herramientas/lib/apksigner.jar" verify --print-certs $apk
if ($LASTEXITCODE -or ($firma -join ' ') -notmatch 'certificate SHA-256 digest: ([0-9a-fA-F]{64})') { throw 'Firma inválida' }
$env:AHRE_HUELLA_APK = $Matches[1]
$paquete = & "$herramientas/aapt.exe" dump badging $apk
if ($LASTEXITCODE -or $paquete[0] -notmatch "package: name='([^']+)'") { throw 'Falta el paquete' }
$env:AHRE_PAQUETE_APK = $Matches[1]
$datos = foreach ($ronda in 1..3) {
  $salida = node scripts/proxyCapacity.mjs $ronda --continuidad
  if ($LASTEXITCODE) { throw "Falló la ronda $ronda" }
  $filas = @($salida | Where-Object { $_.StartsWith('{') } | ConvertFrom-Json)
  if ($filas.Count -ne 3 -or ($filas.variante | Sort-Object -Unique) -join ',' -ne 'A,B,C2') {
    throw 'Ronda incompleta'
  }
  $filas
}
$datos | Export-Csv (Join-Path $env:TEMP ("continuidad-" + [guid]::NewGuid() + ".csv")) -UseQuotes AsNeeded -Encoding utf8
```

- `proxyCapacity.mjs` crea un esquema efímero por ronda y 16 cuentas por
  variante, además del registro que se prueba por HTTPS. Ejecuta las
  variantes en orden A/B/C2, B/C2/A y C2/A/B. Inicia un proceso Node
  nuevo por ronda. El modo `--continuidad` se ejecuta por separado de
  `--mixta`.
- `proxyLoad.mjs` valida cada configuración con `nginx -t`. Copia solo
  los archivos necesarios a una carpeta temporal. Los controles de
  parada y arranque operan sobre procesos hijos del ensayo. El certificado
  de prueba se confía dentro de Node y se retira al cerrar cada variante.
- `proxyContinuity.mjs` usa la API y el worker compilados. Intercepta las
  llamadas de OAuth y búsqueda al proveedor con respuestas sintéticas.
  Solo autoriza tráfico de fetch a 127.0.0.1. El worker recibe credenciales
  efímeras. Se espera el fin de la consulta y al menos un aviso aceptado.
  `avisos` cuenta respuestas internas 202, no pagos. Los controles de
  acceso, los cuerpos y la firma deben coincidir para emitir una fila.
- Se guarda un gasto por la API con las mismas funciones de
  `proxyMixed.mjs`. Se compara cada lectura de sincronización disponible
  con el lote inicial y se verifican saldo, cantidad y revisión al final.
  El generador escribe eventos sintéticos mediante la transacción de
  Social en la base de prueba, incluso con la entrada detenida.
- `sesiones`, `sync`, `pong` y `web` cuentan éxitos. En `cambio` los
  denominadores son 100, 10, 100 y 10. En los demás escenarios son
  10, 1, 10 y 1. `http_api` y `http_web` son estados comprobados en
  todas las solicitudes de esa fase. Cero indica ausencia de respuesta
  HTTP. Las celdas vacías corresponden al frontend que C2 no tiene.
  `en_vivo` y `recuperados` cuentan entregas por WebSocket y por
  consulta desde el cursor, respectivamente. C2 recibe un evento menos
  por ronda porque se omite la parada del segundo proceso.

Ver las [nueve mediciones](mediciones-14-4-3.csv) y el
[informe](../revision-rendimiento-infraestructura.md#etapa-1443--continuidad-y-acceso-en-a-b-y-c2).

### Etapa 14.4.4 · Comparación final

Desde APP-AHRE, con PowerShell 7, el siguiente bloque reproduce las
51 filas del [resumen](comparacion-14-4-4.csv) sin iniciar ningún servicio.
Toma 9 filas de [14.4.1](mediciones-14-4-1.csv), 54 de
[14.4.2](mediciones-14-4-2.csv) y 9 de [14.4.3](mediciones-14-4-3.csv).
Para cada variante y escenario verifica la presencia de las tres rondas.
La mediana de los p95 resume tres percentiles, uno por ronda.
Las filas de continuidad suman éxitos de las tres rondas. Una celda vacía
indica que C2 carece de segundo Nginx. Las unidades se conservan de los
originales, con tiempos en ms y memoria en MiB.

```powershell
$ErrorActionPreference = 'Stop'
$origen = 'docs/configuracion'
$aislada = Import-Csv "$origen/mediciones-14-4-1.csv"
$mixta = Import-Csv "$origen/mediciones-14-4-2.csv"
$acceso = Import-Csv "$origen/mediciones-14-4-3.csv"
if ($aislada.Count -ne 9 -or $mixta.Count -ne 54 -or $acceso.Count -ne 9) {
  throw 'Revisar el número de filas de origen'
}
function Comparar-RondasAhre($filas, $escenario, $campos, $modo = 'mediana') {
  foreach ($campo in $campos.Split(' ')) {
    $fila = [ordered]@{ escenario = $escenario; campo = $campo; calculo = $modo }
    foreach ($v in 'A','B','C2') {
      $grupo = @($filas | Where-Object variante -eq $v)
      if (($grupo.ronda | Sort-Object) -join ',' -ne '1,2,3') { throw "Rondas de $v en $escenario" }
      if ($v -eq 'C2' -and $campo.EndsWith('_sin_frente')) {
        if ($grupo | Where-Object { $_.$campo -ne '' }) { throw 'Revisar C2' }
        $fila[$v] = ''
        continue
      }
      $valores = @($grupo | ForEach-Object {
        if ([string]::IsNullOrWhiteSpace($_.$campo)) { throw "Falta $campo para $v" }
        [decimal]::Parse($_.$campo, [cultureinfo]::InvariantCulture)
      } | Sort-Object)
      $n = switch ($modo) {
        'suma' { $valores[0] + $valores[1] + $valores[2] }
        'mediana' { $valores[1] }
      }
      $fila[$v] = $n.ToString([cultureinfo]::InvariantCulture)
    }
    [pscustomobject]$fila
  }
}
$resumen = @(
  Comparar-RondasAhre $aislada 'aislada350' 'tcp_host tcp_frente api_p95 web_p95 apk_ms'
  foreach ($fase in 'reposo','base250','base350','descargas350','base1000','reconexion1000') {
    $campos = 'tcp privada_mib cpu_ms'
    if ($fase -eq 'reconexion1000') { $campos += ' reconexion_p95 ms' }
    elseif ($fase -ne 'reposo') { $campos += ' sync_p95 ping_p95 web_p95' }
    if ($fase -eq 'descargas350') { $campos += ' ms' }
    Comparar-RondasAhre ($mixta | Where-Object escenario -eq $fase) $fase $campos
  }
  Comparar-RondasAhre $acceso 'continuidad' 'sesiones_cambio sync_cambio pong_cambio sesiones_sin_archivos pong_sin_archivos sesiones_sin_frente pong_sin_frente sesiones_sin_host pong_sin_host sesiones_vuelve_host pong_vuelve_host en_vivo recuperados' 'suma'
)
$referencia = Import-Csv "$origen/comparacion-14-4-4.csv"
if (Compare-Object ($referencia | ConvertTo-Csv) ($resumen | ConvertTo-Csv) -SyncWindow 0) {
  throw 'El resumen difiere de las mediciones'
}
$resumen | Format-Table
```

Ver la [decisión y el plan de implementación](../revision-rendimiento-infraestructura.md#etapa-1444--elección-de-b-y-plan-de-implementación).

### Etapa 14.5 · Linux aislado y control en Windows

El control previo de Windows y la serie de Linux separan la API y el
generador en procesos Node distintos de la misma máquina. Usar la
[comparación dentro de Linux](../revision-rendimiento-infraestructura.md#comparación-en-linux-con-una-sola-entrada)
para evaluar el efecto del proxy. Los tiempos locales dependen del equipo.

#### Laboratorio nativo de Linux

Usar una VM Linux desechable, de un solo usuario, sin servicios productivos
ni salida a proveedores. Para contrastar la referencia de IONOS, registrar
4 vCPU, cerca de 3.852 MiB de RAM, límites efectivos, disco, sistema y
versiones. Evitar otros procesos que generen carga. Se requiere un usuario
sin privilegios, un límite duro de al menos 4.096 archivos, lectura de
`/proc` para sus procesos, Bash, Node 24, MySQL 8.4, Nginx con SSL y
OpenSSL. El servidor debe estar compilado con sus dependencias existentes
y debe estar disponible la APK local que declara `downloads/latest.json`.
No usar credenciales ni directorios de datos existentes. No combinar con
la prueba de Compose.

```bash
# Desde APP-AHRE en la máquina descartable
export AHRE_SERVER_SOURCE="$(cd ../SERVER-AHRE && pwd -P)"
export AHRE_LAB_AISLADO=1
bash scripts/proxyLinuxLab.sh
```

Si corresponde, definir `AHRE_NGINX_MIME` con el archivo mime.types local.
El lanzador valida el entorno, prepara MySQL sin archivos de opciones en
un directorio temporal nuevo y verifica su ruta real antes de usarlo.
Usa la inicialización de prueba sin contraseña en el puerto 13307 de
loopback y desactiva MySQL X. No usar este modo en una máquina multiusuario.
El proceso se detiene al salir y se elimina el directorio temporal de
datos. La carpeta privada de resultados se imprime al iniciar. No publicar
archivos de registro ni credenciales.

- `proxyCapacity.mjs --aislada` genera un esquema por ejecución y usa
  `proxyLabApi.mjs` como proceso hijo. El padre genera la carga de clientes
  y verifica los saldos. El hijo sirve la API y Social en una dirección
  local efímera. Ambos verifican la ruta de MySQL. No se inician procesos
  de notificaciones o Mercado Pago en esta prueba de transporte.
- `proxyLoad.mjs` crea certificados y configuraciones locales, valida
  con `nginx -t` y levanta los proxies. En Linux se prepara una entrada
  con cuatro workers por capa, 1.536 conexiones y hasta 4.096 descriptores
  por worker. Son los valores de ensayo de 14.4. Conserva la arquitectura
  de cada variante y la capacidad de 1.000 WSS de la API.
- `proxyLinux.mjs` observa los hijos de cada maestro desde `/proc`,
  comprueba que no se sustituyan y lee CPU, memoria privada residente,
  TCP IPv4 establecidas y descriptores. `fd_max_por_worker` conserva los
  máximos por worker separados por `|`, primero frontend si existe y
  después host. Los picos pueden caer entre muestras. La memoria privada
  de Windows y los handles no equivalen a estas lecturas de Linux.
- Los seis escenarios normales conservan la carga de
  [14.4.2](#etapa-1442--carga-simultánea-de-a-b-y-c2). En Linux, al final
  de la tercera ronda de B, se agrega una ventana de resistencia de
  30 minutos con 1.000 WSS tras la reconexión. Se programan 180 ciclos
  de gasto y ping, uno cada diez segundos, y 1.000 pings finales. Las
  sesiones sintéticas de Linux duran una hora para cubrir el ensayo.
  Este intervalo pertenece al generador. La app conserva sus tiempos.
- `proxyRollback.mjs` prepara A, cambia la entrada a directa, sustituye
  el frontend por el estático de B, lo detiene y repone primero el de A
  y después el host de A. Durante los cambios del frontend se exigen los
  mismos sockets. Para cambiar el host se cierran y abren deliberadamente.
  Se revisan los registros de la ruta de sesión y el mismo gasto en MySQL.
  Se prueban reinicios de procesos locales, sin medir una recarga gradual.
- `proxyResults.mjs` exige las tres rondas en orden rotado, los tamaños
  esperados, 54 muestras normales y seis controles de retorno. En Linux
  exige también la fila de resistencia en el modo de carga. Genera `mediciones.csv`,
  `medianas.csv` y `retorno.csv` sin sobrescribir archivos. Mantener
  separados los resultados por plataforma.

#### Verificación de recursos y control con menos CPU

Antes de la serie principal, contrastar `getconf _NPROCESSORS_ONLN` y
`grep -E '^(MemTotal|SwapTotal):' /proc/meminfo` con el [inventario de
IONOS](mediciones-13-7-vps.csv). En este equipo, los valores de
[`.wslconfig`](https://learn.microsoft.com/es-es/windows/wsl/wsl-config)
fueron `processors=4`, `memory=4030MB`, `swap=0`, `guiApplications=false`
y `localhostForwarding=false`. Son ajustes globales de WSL2. Se usaron
en un equipo sin otras distribuciones y se verificó el total desde Linux.
El valor de memoria asignada puede requerir ajuste según el kernel.

Solo al terminar la carga, en una VM con cgroup v2 y systemd, ejecutar
la siguiente unidad desde una cuenta administradora. Sustituir `ensayo`
y las rutas por las del usuario sin privilegios. La cuota abarca también
MySQL y el generador. Permite consumir hasta 200 ms de CPU por cada
100 ms de reloj entre todas las tareas del grupo. Se mantienen las cuatro
vCPU en línea. Comprobar `cpu.max` y el incremento de `nr_throttled` en
`entorno.txt`. El lanzador, el generador y el validador distinguen esta
serie de 54 fases de la serie con resistencia.

```bash
systemd-run --quiet --pipe --wait --collect -p User=ensayo \
  -p WorkingDirectory=/home/ensayo/APP-AHRE -p LimitNOFILE=8192 \
  -p CPUQuota=200% --setenv=PATH="$PATH" --setenv=AHRE_LAB_AISLADO=1 \
  /bin/bash scripts/proxyLinuxLab.sh sensibilidad
```

#### Continuidad en Linux

Con el mismo usuario sin privilegios, definir `AHRE_HUELLA_APK` (SHA-256
del certificado de firma en hexadecimal sin separadores) y
`AHRE_PAQUETE_APK` (identificador de la APK) tras verificarlos según
14.4.3. Ejecutar `AHRE_LAB_AISLADO=1 bash scripts/proxyLinuxLab.sh continuidad`.
El resultado son tres archivos `continuidad-*.jsonl`, uno por ronda.
Esta prueba reutiliza el proceso de la API para simular Mercado Pago y
verificar los eventos. Mantener sus resultados separados de las latencias.

Para el montaje con contenedores consultar la sección 14.5 de
`SERVER-AHRE/docs/infraestructura/ionos.md`. Tiene un Compose propio e
imágenes locales. Comprobar allí también los puertos, el reinicio de la
web y las funciones de 14.4.3. Para separar también el consumo de la
máquina generadora se necesita un ensayo posterior con un segundo equipo
de laboratorio. El tráfico de prueba del lanzador nativo usa loopback.

Con el proyecto Compose de laboratorio y el host de prueba activos,
desde APP-AHRE y con las mismas variables de APK y de servidor, ejecutar
`NODE_EXTRA_CA_CERTS="$prefijo/local.pem" AHRE_LAB_AISLADO=1 node scripts/proxyCompose.mjs`.
El cliente comprueba la web, la APK, una cuenta temporal y un WSS en
127.0.0.1:18443. Al primer aviso, en la terminal de Compose, detener
solo el frontend del proyecto con `"${lab[@]}" stop frontend` y pulsar
Intro en el cliente. Al segundo aviso, usar `"${lab[@]}" start frontend`
y pulsar Intro cuando la portada responda. El cliente debe imprimir tres
filas con sesión 200, el mismo socket con respuesta y portada 200/502/200.
Cerrar siempre el proyecto según la guía del servidor.

#### Control previo reproducible en Windows

Preparar el entorno de [14.4.2](#etapa-1442--carga-simultánea-de-a-b-y-c2).
Usar PowerShell 7, una instancia temporal exclusiva de MySQL y la misma
rama de SERVER-AHRE compilada. El control conserva dos entradas de 500
cuando se prueban 1.000 WSS y usa un worker por capa y entrada. No incluye
la fase larga de Linux. Ejecutar las series en secuencia sin otros ensayos.

```powershell
$ErrorActionPreference = 'Stop'
$salida = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ("ahre-145-" + [guid]::NewGuid()))
node scripts/proxyCapacity.mjs 1 --aislada --retorno | Set-Content (Join-Path $salida retorno.jsonl) -Encoding utf8
if ($LASTEXITCODE) { throw 'Falló el retorno' }
foreach ($ronda in 1..3) {
  node scripts/proxyCapacity.mjs $ronda --aislada | Set-Content (Join-Path $salida "ronda-$ronda.jsonl") -Encoding utf8
  if ($LASTEXITCODE) { throw "Falló la ronda $ronda" }
}
node scripts/proxyResults.mjs $salida.FullName win32
if ($LASTEXITCODE) { throw 'Serie incompleta' }
```

Consultar [muestras de Windows](mediciones-14-5-windows.csv),
[medianas](mediciones-14-5-windows-medianas.csv),
[retorno](mediciones-14-5-windows-retorno.csv) e
[informe](../revision-rendimiento-infraestructura.md#etapa-145--validación-de-b-en-linux-aislado).

## Etapa 16.1 · Apertura y saldo en Android

La [referencia de la revisión 22](mediciones-16-1-android-22.csv) se
obtuvo por ADB en el 24115RA8EG con Android 16. Para comparar, usar el
mismo dispositivo, cuenta, tema, escala, visibilidad de saldo y método
de autenticación. Confirmar el paquete, la revisión y que el usuario no
esté editando nada. No borrar datos ni caché. El 27/12/2026 se autorizó
la actualización local a la 23 después de medir la 22.

1. Para la serie `inicio` hacer cinco pares sin deslizar. Enviar la app
   al fondo abriendo HOME con el gestor de actividades. Terminar el
   proceso en segundo plano con `am kill` y, si persiste, usar
   `am force-stop` solo para AHRE. Comprobar la ausencia de PID. Abrir
   con el comando siguiente y registrar LaunchState y TotalTime. Para
   HOT, ir a HOME, esperar un segundo y volver sin cerrar el proceso.
   Exigir el mismo PID. Repetir una ronda si no se confirma el foco.

   ```powershell
   adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n com.thiagosalaberry.APPAHRE/.MainActivity
   ```

2. Si se autorizó la comprobación visual, comparar en RAM una línea del
   deslizador estable con las muestras después de cada lanzamiento.
   Para la 22 se usó la fila 2.400, columnas 40 a 1.179 y diferencia
   absoluta media RGB menor que 6 sobre 255. Tiempos desde la orden de
   apertura con reloj monotónico de la PC. La detección no mide respuesta
   táctil. Descartar imágenes al terminar.
3. Para `panel` obtener primero una referencia visual del Panel con saldo
   visible. En cinco pares adicionales lanzar en frío, pedir al usuario
   que deslice y autentique, esperar el Panel y comprobar el retorno HOT.
   Usar el reloj del teléfono antes de cada lanzamiento y a ambos lados
   de cada muestra. Tomar solo las marcas Authenticated y Dismiss de
   AuthController. No identificar la huella ni conservar el registro del
   sistema. Mientras AHRE esté en primer plano, comparar la franja de
   filas 650 a 899, columnas 55 a 1.164, con paso de tres píxeles en cada
   eje y diferencia absoluta media RGB menor que 1,5. Confirmar el
   control «Ocultar saldo» sin extraer valores. Si cambia la distribución
   visual, recalibrar y documentar el cambio antes de comparar.
4. Los tiempos del CSV están en ms. Las columnas Android miden la ventana.
   Para cada lanzamiento, los límites visuales van del inicio de la última
   muestra sin coincidencia al final de la primera que coincide. Se usa
   cero si no hay muestra negativa registrada. Las dos últimas columnas
   indican el inicio de la primera muestra coincidente en frío y en caliente
   para el Panel y, en la 23, también para el deslizador. Cada regreso
   tiene su propio origen. Para estimar huella o cierre hasta saldo,
   restar la marca correspondiente a cada límite de frío. Si no se vio
   una muestra negativa después de la marca, usar cero como mínimo
   posible de espera, sin asumir aparición instantánea. Calcular el punto
   medio de cada intervalo y luego la mediana de los cinco puntos medios.
   Informar también las medianas de los límites por separado.
   Son intervalos de observación, no intervalos de confianza estadística.

En la [serie de la 23](mediciones-16-1-android-23.csv) se comprobó el
foco antes de muestrear. Para el Panel se empezó a buscar la coincidencia
tras detectar la aceptación de Android. Se tomaron marcas del teléfono
antes y después de cada captura PNG. En las dos primeras entradas la
primera muestra ya coincidía. Para las cinco se comprobó el control
«Ocultar saldo» tanto en frío como en caliente. El sondeo de la 23 tuvo
menos resolución temporal que el de la 22. Comparar los intervalos
completos y separar los tiempos de ventana que dio Android.

[Referencia de la 22](../revision-rendimiento-infraestructura.md#etapa-161--referencia-de-android-22) ·
[Comparación con la 23](../revision-rendimiento-infraestructura.md#etapa-161--comparación-de-las-revisiones-22-y-23).

## Etapa 16.2 · RAM, CPU y batería en el teléfono

Usar el mismo Android de 16.1 con la cuenta y el mismo brillo
manual (101 en la escala del dispositivo). Verificar la revisión, abrir el Panel, dejar estabilizar la
sesión y desconectar el USB. Mantener la pantalla encendida durante las
tres fases. No reiniciar las estadísticas de Android. Verificar que el
proceso de AHRE conserve su hora de inicio y que las muestras indiquen
descarga real, sin alimentación externa.

- **Reposo visible.** Esperar ocho segundos tras desenchufar y mantener
  abierto el Panel sin interactuar.
- **Actividad.** Dejar unos 35 s de transición. Recorrer Inicio,
  Movimientos y Estadísticas repetidamente y desplazarse por las listas,
  sin crear ni modificar registros.
- **Segundo plano.** Al terminar la actividad, esperar seis segundos,
  volver a la pantalla principal de Android y esperar otros seis segundos
  antes de medir. No confundir este caso con suspender o bloquear el teléfono.

Tomar seis muestras consecutivas por fase, separadas por cinco esperas
de 16 s más el tiempo de consulta. Los intervalos son partes de una
misma ejecución. No son cinco ensayos independientes.

1. Para el proceso principal, leer la suma de los campos 14 y 15 de
   `/proc/PID/stat` y el primer valor de `/proc/uptime` en segundos antes
   y después de consultar las métricas. Al comprobar 100 ticks/s, el
   porcentaje de un núcleo equivale a los ticks transcurridos divididos
   por los segundos. Para cada intervalo usar el final del sondeo anterior
   y el inicio del siguiente. Así se excluye el tiempo de consulta de
   `dumpsys meminfo` junto con cualquier trabajo simultáneo de AHRE. La media ponderada usa la suma de
   ticks dividida por la suma de segundos observados. No dividir por
   todos los núcleos ni presentar ese valor como carga global.
2. Leer PSS, RSS y Swap PSS de `dumpsys meminfo` en KiB. Dividir por
   1.024 para obtener MiB. La PSS reparte las páginas compartidas entre
   procesos. La RSS las cuenta completas. No sumar estos indicadores.
   Verificar el foco de la ventana y los cuadros de `dumpsys gfxinfo` como controles
   de la actividad, sin inferir FPS de este muestreo.
3. Registrar `dumpsys battery` y la estimación acumulada del UID en
   `dumpsys batterystats --charged` al principio y al final de cada fase.
   Restar la carga final del contador inicial y dividir los µAh por
   1.000 para obtener mAh del teléfono completo. Para la estimación
   acumulada de la aplicación, restar el inicio al final. No sumar
   la parte de pantalla al total del UID. Android puede actualizar o redondear
   estos contadores por tandas. Una ventana corta no determina autonomía
   por hora ni permite aislar la energía de la pantalla o de otras apps.

En el [CSV de la revisión 22](mediciones-16-2-android-22.csv) los segundos
y ticks parten de la primera lectura de la sesión. Para comparar fases,
omitir los intervalos de transición. En cada fase, sumar las diferencias
entre `ticks_inicio` de la fila siguiente y `ticks_fin` de la actual.
Dividir por la suma de las diferencias correspondientes de `inicio_s` y
`fin_s`. Por ejemplo, en reposo se obtienen 950 ticks en 80,80 s, un
11,76 % de un núcleo. Los mAh acumulados solo se leyeron en los extremos
de cada fase. Las celdas vacías indican ausencia de lectura.

[Resultados de la etapa 16.2](../revision-rendimiento-infraestructura.md#etapa-162--ram-cpu-y-batería-en-la-revisión-22).

## Etapa 16.3 · Fluidez y tiempos de SQLite

### Fluidez en Android

Usar el mismo 24115RA8EG, Android 16, con el cable conectado. Comprobar
la revisión, abrir el Panel y esperar a que se estabilice. Registrar
contadores de la app antes y después de cada recorrido con el comando
siguiente. Conservar los mismos ajustes de pantalla entre revisiones.

```powershell
adb shell dumpsys gfxinfo com.thiagosalaberry.APPAHRE
```

Verificar que el proceso y `Stats since` coincidan en ambos extremos y que
AHRE conserve el foco en cada lectura. Restar los contadores acumulados,
sin reiniciarlos. Si cambia el proceso o se reinicia el contador, repetir.
La proporción de cuadros tardíos es la diferencia de `Janky frames`
dividida por la diferencia de `Total frames rendered`. Usar la métrica
actual de Android. `Number Missed Vsync` cuenta incidencias de sincronización.
Los contadores pueden solaparse y no se suman como cuadros perdidos.

Restar cada casillero del `HISTOGRAM` de Android por separado. Verificar
que ningún resultado sea negativo y que las frecuencias sumen el total
del tramo. Para p50, p95 y p99, recorrer los casilleros por duración
ascendente y tomar la primera etiqueta donde la frecuencia acumulada
alcanza el percentil. Las etiquetas en ms son aproximaciones. No restar
percentiles acumulados de Android. Los períodos sin dibujo no generan
cuadros, por lo que dividir por la duración de la prueba daría un valor
engañoso de FPS.

En el [CSV de Android](mediciones-16-3-android-22.csv), la última columna
guarda cada etiqueta en ms y su frecuencia separadas por `=`. Se usa
`|` entre pares y se omiten los casilleros con frecuencia cero.
Separar la espera inicial del recorrido de cinco vueltas por Inicio,
Movimientos, Estadísticas e Inicio, dejando que aparezca cada pantalla
sin desplazarla. Tomar otro corte al terminar en Inicio. Entrar en
Movimientos, hacer cinco idas y vueltas verticales y terminar en esa
pestaña. Este último tramo incluye la entrada. Para repetir con la
candidata, mantener una cadencia similar y el mismo historial. El usuario
realizó los gestos. Se verificó la pestaña por el color del indicador
inferior en memoria, sin guardar capturas.

[Resultados de la etapa 16.3](../revision-rendimiento-infraestructura.md#etapa-163--fluidez-y-sqlite-en-la-revisión-22).

### Historiales sintéticos de la revisión 22

El [ensayo de volumen](../../scripts/historyScale.mjs) carga el código de
la revisión 22 en una máquina virtual de Node. Usa el adaptador de pruebas
con SQLite en memoria. Para repetir en PowerShell desde APP-AHRE con
Node 24.22.3, ejecutar lo siguiente.

```powershell
$referencia = 'a6a8cd052c59eecd02d1c9561c68c042f42b1e08'
foreach ($cantidad in 10000,50000,100000,500000) {
  node --no-warnings --experimental-vm-modules scripts/historyScale.mjs --muestra $referencia $cantidad
  if ($LASTEXITCODE) { throw "Falló la escala $cantidad" }
}
```

Por escala se usa un proceso limpio. El generador coloca el 70 % de las
filas en el mes de prueba. Se descarta una ejecución inicial por operación
y se informa la mediana y el máximo de las cinco siguientes. El detalle
valida el total del depósito. Las páginas tienen 50 filas y la última
se pide con el cursor de la anterior ya conocido. Los 50 identificadores
finales se cotejan con una consulta de control. La preparación del cursor
y del historial queda fuera de los tiempos.

Los [resultados de SQLite en PC](mediciones-16-3-sqlite-pc-22.csv) incluyen
el servicio, el adaptador y las consultas locales. La columna de llamadas
corresponde a la última repetición. Los MiB son las páginas de la base en
memoria. Para comparar revisiones, repetir ambas en la misma PC bajo carga
similar. Para medir el dispositivo con estos volúmenes hace falta una base
de prueba aislada y una compilación que exponga los tiempos de las consultas.

## Etapas 16.2 a 16.7 · Validación con la revisión 23

Los [resultados de la tanda](../revision-rendimiento-infraestructura.md#etapas-162-a-167--resultados-de-la-revisión-23)
distinguen el Android, las bases sintéticas de la PC y los clientes
independientes contra la API. Solo los datos de la primera parte proceden
de la APK instalada. Las cuentas de ensayo no se abrieron en el celular.

### Android con USB

Se comprobó el foco antes de interactuar y el indicador de pestaña en
memoria en los controles visuales, sin conservar capturas. Descartar un
tramo si cambia el proceso o si se apaga la pantalla. En los tres tramos
de [CPU y memoria](mediciones-16-2-android-23.csv) se aplicó el cálculo
de 16.2 con seis muestras por fase. Para actividad se repitió ocho veces
Movimientos, desplazamiento vertical de ida y vuelta, Estadísticas e Inicio.
Se usaron pausas de 1,2 s por pestaña y 0,8 s tras cada gesto de 430 ms.
Durante el tiempo restante de la fase se mantuvo Inicio. Se envió AHRE
al fondo y se volvió a abrir en caliente tras el tercer tramo. El USB
alimentaba el teléfono. Se dejaron vacías las estimaciones de energía.
Para cerrar batería se necesita repetir sin alimentación externa.

Los [recorridos de fluidez](mediciones-16-3-android-23.csv) se midieron
aparte. Se tomaron cortes de `gfxinfo` al terminar cada una de cinco
vueltas. Las filas `vuelta_1` a `vuelta_5` desglosan `pestanas` y no se
suman a ella. Se midió después la entrada a Movimientos y cinco pares de
gestos de 430 ms. El Panel quieto conservó el contador en 742 durante
las seis muestras. Sin cuadros nuevos no se calculan percentiles.

En Estadísticas se comprobó el control seleccionado y el regreso con
Atrás. En Mercado Pago se alternaron únicamente los filtros. Para el
cambio de red se comprobó que Wi-Fi y datos estuvieran habilitados y
se verificó el transporte predeterminado en cada transición. La
restauración se programó antes del primer cambio. El diagnóstico de
enlaces comparó `cmd package get-app-links --user current` con la
resolución efectiva de los intentos HTTPS y del esquema de AHRE.

### Comparación de SQLite y pruebas locales

Desde APP-AHRE, con Node 24 y las dependencias existentes, se puede
reproducir el [ensayo de tres escenarios](mediciones-16-3-sqlite-comparacion.csv).
El segundo comando crea cada base con el código de la 22, conserva la
misma conexión SQLite en memoria y abre un entorno nuevo con el código
de la rama. Se restablece la sesión de la cuenta sintética para consultar
el detalle. No se traslada ningún dato real.

```powershell
node --no-warnings --experimental-vm-modules scripts/historyScale.mjs
foreach ($cantidad in 10000,50000,100000,500000) {
  node --no-warnings --experimental-vm-modules scripts/historyScale.mjs --muestra actualizada $cantidad
  if ($LASTEXITCODE) { throw "Falló la actualización con $cantidad filas" }
}
node --no-warnings --experimental-vm-modules scripts/experienceBaseline.mjs
npm run typecheck
node --no-warnings --experimental-vm-modules --test tests/*.test.ts
```

Para la suite local se dejó `AHRE_MYSQL_TEST` desactivado. Para incluir
las integraciones con MySQL, seguir el [procedimiento de entorno aislado](entorno.md#comandos-de-verificación).
Ver los casos de [Estadísticas](../../tests/categoryPagination.test.ts),
[Mercado Pago](../../tests/mercadoPagoPagination.test.ts) y
[avisos](../../tests/notificationLifecycle.test.ts).

### Dos clientes de ensayo

El ensayo autorizado de diciembre se realizó desde la PC con clientes
temporales de Node, no mediante la suite que crea y elimina esquemas.
Se usaron dos identidades de `example.test` con claves aleatorias,
almacenamiento simulado independiente y SQLite en memoria. Los datos de
acceso se cifraron para el usuario de Windows con DPAPI. No incluir en
informes las claves, tokens, identificadores privados ni enlaces de canje.

1. Verificar el ingreso de cada cuenta. Crear un depósito sintético por
   cuenta. Cortar el transporte de un cliente, encolar un egreso, restaurar
   el transporte y omitir la primera respuesta exitosa de `POST /sync`.
   Reintentar y comparar cola, saldo, ID y revisión con `GET /sync/snapshot`.
2. Crear una sala privada y canjear la invitación en el segundo cliente.
   Confirmar el vínculo y comparar los IDs del gasto y la sala.
3. Con el [transporte de la app](../../src/sync/realtime.ts), descartar
   localmente un aviso de solicitud. Comprobar el recordatorio, la
   escritura en SQLite y la confirmación por el mismo socket. Repetir
   desconectando un cliente mientras se genera otra solicitud.
4. Suscribir ambos clientes a la sala. Medir HTTP de esos clientes
   durante 31 s de reposo. Enviar otra solicitud, esperar ambas
   confirmaciones y consultar eventos desde el cursor aplicado.
5. Comprobar las notificaciones por ID antes y después de repetir la
   lectura. Con las colas vacías, liberar las instalaciones de ensayo,
   ingresar en clientes limpios, comparar con los datos previos y
   liberar también las nuevas instalaciones. No tocar cuentas personales.

## Revisión 24 · Control de las pestañas y Social

Los [resultados de la revisión 24](../revision-rendimiento-infraestructura.md#revisión-24--pestañas-solicitudes-de-sala-e-invitaciones)
separan el trabajo de las pantallas en PC, la comunicación real y los
controles estáticos del archivo APK.

Con Node 24 y las dependencias existentes, ejecutar desde la raíz de APP-AHRE.

```powershell
npm run typecheck
node --no-warnings --experimental-vm-modules --test tests/tabRevision.test.ts tests/dashboardLoading.test.ts tests/depositDetailPerformance.test.ts tests/statisticsInterface.test.ts tests/onlineSyncConcurrency.test.ts tests/actionCompletion.test.ts tests/invitationLink.test.ts tests/integrationEvents.test.ts
```

El ensayo de Movimientos cuenta las llamadas a opciones, meses y páginas
antes y después de cinco cambios de foco sin escrituras. Una sexta vuelta
incluye una escritura simulada y debe mostrar el movimiento nuevo. El
ensayo de SQLite comprueba la revisión local con una conexión en memoria.
Repetir la medición con `gfxinfo` en el Android para cuantificar los tirones.

Para el ensayo en red usar dos cuentas ficticias dedicadas, cada una con
su propia base en memoria, y una sala con un administrador y un participante.
Empezar tras confirmar ambos cursores por WSS. Cronometrar desde la llamada
a `guardarSolicitudOnline`. En el flujo anterior el panel llamaba además
a `sincronizarSocialOnline`. En el actual espera `solicitud.confirmacion`.
Instrumentar los dos transportes HTTP y el envío de confirmaciones del
socket. El instante de finalización conjunta es el mayor entre el fin del
envío y la última confirmación. Verificar una copia por cuenta y cero
eventos al pedir desde el cursor confirmado. Las rondas usan la misma
sala y no reinician la conexión. No incluir en los tiempos las consultas
posteriores de comprobación. Descartar un aviso y desconectar al receptor
son ensayos separados. Guardar solo métricas y liberar las instalaciones.

En la APK firmada, comparar el paquete y la huella verificados por
`aapt` y `apksigner` con la asociación devuelta por
`https://ahre.com.ar/.well-known/assetlinks.json`. En un teléfono autorizado
consultar los enlaces sin canjear una invitación ni modificar preferencias.

```powershell
adb shell cmd package get-app-links --user current com.thiagosalaberry.APPAHRE
adb shell cmd package resolve-activity --brief -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d https://ahre.com.ar/invitacion/
```
