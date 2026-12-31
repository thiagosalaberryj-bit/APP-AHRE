# AHRE · Inventario de las ramas de rendimiento e infraestructura

Corte del 30 de diciembre de 2026. Las dos ramas se llaman `codex/rendimiento-e-infraestructura`.
Cada fila describe un archivo distinto frente a la base de su repositorio. Los enlaces de APP son relativos a esta revisión y los de SERVER apuntan al commit documentado.

| Repositorio | Base en main | Modificados | Nuevos | Total |
| --- | --- | ---: | ---: | ---: |
| [APP-AHRE](#app-ahre) | [a6a8cd0](https://github.com/thiagosalaberryj-bit/APP-AHRE/commit/a6a8cd052c59eecd02d1c9561c68c042f42b1e08) | 88 | 89 | 177 |
| [SERVER-AHRE](#server-ahre) | [39c09bc](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/commit/39c09bc856efc5f5d0d697f57f114ddb7047f71b) | 32 | 21 | 53 |
| **Total** | | **120** | **110** | **230** |

El recuento incluye este inventario. Los tres documentos de la última actualización de SERVER ya estaban entre sus 53 archivos. Publicar las ramas en GitHub deja el código disponible para revisión. El despliegue, la publicación de una APK y la integración en main son operaciones independientes.

## Qué se aplicó y dónde

- **Android.** La versión pública es 0.9.6, revisión 22. Se probó la actualización a la 23 en un teléfono. La 24 se compiló y firmó localmente. Queda pendiente medirla en Android. Los binarios, las claves, los respaldos y las bases de pruebas quedan fuera de este inventario de Git.
- **Servidor.** El 26 de diciembre se desplegó en IONOS [da27ddc](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/commit/da27ddc1d49876793f2026667fb1601404445284). El commit posterior [172d4df](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/commit/172d4df6b7277ead56e8aaa6c7494a4bb7daf848) actualiza únicamente README, historial y guía de IONOS. Antes de desplegar desde main hay que comparar esa base con la revisión en servicio.
- **Tráfico real.** Cloudflare resuelve el dominio en modo solo DNS. En la arquitectura A, el Nginx del host de IONOS termina TLS y deriva al Nginx del frontend. Este sirve la web y reenvía API y WebSocket al backend. El worker y MySQL operan en la red privada. La [guía de IONOS](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/infraestructura/ionos.md) describe el DNS, los controles y la recuperación.
- **Laboratorio.** Se compararon A, B (API directa desde el Nginx del host) y C2 (archivos estáticos en el host). B se ensayó también en Linux aislado. En producción se conservó A con reutilización de conexiones. La descarga de APK sigue en el origen. Estos ensayos no certifican 10.000 conexiones simultáneas.

## Problemas y resultados

| Problema | Cambio y alcance | Qué se comprobó |
| --- | --- | --- |
| Trabajo repetido al volver a una pestaña | Se valida la sesión y la revisión de SQLite antes de reutilizar datos. Una escritura o cambio de contexto invalida la lectura. | En PC, cinco regresos sin escrituras sobre 300 movimientos pasaron de releer 250 filas en la revisión 23 a 0 en la 24. La primera página mantiene 50. Falta medir los tiempos de cuadro en el celular. |
| Historiales extensos | Movimientos, detalle de categoría y Mercado Pago cargan páginas al desplazarse. | El gráfico conserva el período completo. El límite de 50 se aplica a las tarjetas de detalle. |
| Consultas en reposo y eventos perdidos | Se comparte la conexión activa, se confirma el último evento aplicado y se recuperan los pendientes. Se conserva respaldo HTTP para canales sin cobertura o sin confirmación. | Con el canal saludable se observaron 0 solicitudes HTTP durante 31 s. Al omitir un aviso se recuperó el evento en 18,063 s en ese ensayo. El latido de 25 s influye en la espera. |
| Demora al enviar una solicitud de sala | Se evita repetir sincronizaciones y se reutiliza la respuesta de la operación. | Con dos clientes de PC contra producción y tres corridas por revisión, las solicitudes HTTP bajaron de 23 a 7. La mediana del emisor pasó de 3.235 a 520 ms, la última confirmación de 706 a 692 ms y el tiempo conjunto de 3.235 a 692 ms. |
| Usuarios distintos bajo una IP | Social y los tickets WebSocket tienen cuotas independientes por cuenta verificada. Las solicitudes anónimas o inválidas se agrupan por IP. | Compartir Wi-Fi deja de consumir la cuota autenticada de otra cuenta. El tráfico anónimo de una red sigue compartiendo límite. |
| Apertura de conexiones entre proxies | Nginx reutiliza hasta 32 conexiones inactivas por proceso para el salto interno. | En 13 comprobaciones HTTPS los puertos nuevos observados bajaron de 13 a 1 al empezar con el canal vacío y a 0 con una conexión disponible. La mediana de 12 consultas pasó de 3,276 ms a 3,513 y 3,332 ms, respectivamente. Se redujeron las aperturas, sin mejora de latencia en esa muestra. |

Ver la [bitácora por etapas](revision-rendimiento-infraestructura.md), el [procedimiento de medición](configuracion/pruebas-optimizacion.md) y las [muestras de Social](configuracion/mediciones-16-social-23-24.csv).

## Validación pendiente antes de distribuir la revisión 24

- Repetir en Android la medición de batería sin carga USB, los tiempos de cuadro entre pestañas y el desplazamiento. Comprobar el botón central y la paginación con TalkBack.
- Probar Social y las notificaciones nativas entre dos Android. Verificar una invitación con las preferencias de apertura del sistema. La asociación del dominio se comprobó, pero el teléfono tenía deshabilitada la apertura para el dominio.
- Confirmar la revisión de origen antes de actualizar un teléfono con datos reales. Las pruebas con bases sintéticas de las revisiones 16 a 22 conservaron dos depósitos y sus saldos. En las revisiones 11 a 15 faltaba `usuarios.apellido`. Sigue pendiente resolver ese caso antes de actualizar desde ellas.

## Cómo revisar los commits de APP

Los primeros cinco commits agrupan el código y sus pruebas por función. El sexto conserva las herramientas y las mediciones. El último reúne la documentación, incluido este inventario.

| Commit | Objetivo | Archivos |
| --- | --- | ---: |
| [2623b39](https://github.com/thiagosalaberryj-bit/APP-AHRE/commit/2623b39ee20269cb14703ca38a048df3be4f4200) | Detectar cambios de red y sincronizar solo las operaciones privadas pendientes | 18 |
| [74800ca](https://github.com/thiagosalaberryj-bit/APP-AHRE/commit/74800ca640a694a7c2acd62ac0d8e9c7afb6c02f) | Compartir WebSocket, recuperar eventos y evitar el doble envío de sincronización en Social | 12 |
| [6324656](https://github.com/thiagosalaberryj-bit/APP-AHRE/commit/63246564bd753f24084376669d47968663da4f52) | Agilizar las consultas locales y paginar historiales y categorías | 14 |
| [7db9d1d](https://github.com/thiagosalaberryj-bit/APP-AHRE/commit/7db9d1d8183cd9e753f4be33b7ada3ba2e495cfa) | Sincronizar Mercado Pago por cambios y activar avisos según la actividad | 21 |
| [09c5666](https://github.com/thiagosalaberryj-bit/APP-AHRE/commit/09c56667f154ed9c667dc6cd273eb215a0781c6f) | Reutilizar datos al volver a las pestañas y preparar la candidata Android 24 | 15 |
| [eab5987](https://github.com/thiagosalaberryj-bit/APP-AHRE/commit/eab5987a764f8f548076d4c28f6a8ddcf97c5b4c) | Incorporar ensayos de carga, sincronización y arquitectura con sus mediciones | 73 |
| Documentación | Documentar rendimiento, despliegue, validación e inventario de las dos ramas | 24 |

En esta revisión pasaron los controles de TypeScript de APP y del backend. En APP se ejecutaron 642 pruebas con éxito y se omitieron 51. En SERVER pasaron las ocho pruebas del verificador de despliegue. Estos controles se realizaron en la computadora.

## APP-AHRE

### Detectar cambios de red y sincronizar solo las operaciones privadas pendientes (18)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`modules/recurrence-worker/android/src/main/AndroidManifest.xml`](../modules/recurrence-worker/android/src/main/AndroidManifest.xml) | Declara el permiso de estado de red que usa el módulo Android. |
| Modificado | [`modules/recurrence-worker/expo-module.config.json`](../modules/recurrence-worker/expo-module.config.json) | Registra el módulo de conectividad en Expo. |
| Nuevo | [`modules/recurrence-worker/android/src/main/java/expo/modules/recurrenceworker/ConnectivityModule.kt`](../modules/recurrence-worker/android/src/main/java/expo/modules/recurrenceworker/ConnectivityModule.kt) | Comunica la disponibilidad de Internet y los cambios de red desde Android. |
| Nuevo | [`src/sync/connectivity.ts`](../src/sync/connectivity.ts) | Conecta la señal de Android con la app y permite funcionar sin módulo nativo. |
| Modificado | [`src/authentication/authenticationService.ts`](../src/authentication/authenticationService.ts) | Diferencia límites, demoras, ausencia de ruta y caídas durante el ingreso. |
| Modificado | [`src/authentication/errors.ts`](../src/authentication/errors.ts) | Añade mensajes específicos para que el usuario sepa cuándo reintentar. |
| Modificado | [`src/authentication/sessionService.ts`](../src/authentication/sessionService.ts) | Notifica cambios de cuenta y descarta lecturas de sesión que ya no son válidas. |
| Modificado | [`src/components/SyncStatus.tsx`](../src/components/SyncStatus.tsx) | Reacciona al estado de red y usa el contador compartido de pendientes. |
| Modificado | [`src/development/resetSync.ts`](../src/development/resetSync.ts) | Indica si hubo reinicios, versiones o una respuesta vacía para evitar otra consulta. |
| Modificado | [`src/screens/SyncScreen.tsx`](../src/screens/SyncScreen.tsx) | Hace visible el estado de confirmación y las operaciones pendientes. |
| Modificado | [`src/social/online/onlineStore.ts`](../src/social/online/onlineStore.ts) | Separa avisos de cambios, pendientes y novedades remotas y protege revisiones recientes. |
| Modificado | [`src/sync/pendingService.ts`](../src/sync/pendingService.ts) | Comparte los conteos privados y sociales sin cargar las fichas. |
| Modificado | [`src/sync/remote.ts`](../src/sync/remote.ts) | Clasifica respuestas HTTP, espera de reintento y estado de la conexión. |
| Modificado | [`src/sync/syncScheduler.ts`](../src/sync/syncScheduler.ts) | Programa envíos pendientes y recuperación sin ciclos periódicos en reposo al día. |
| Modificado | [`src/sync/syncService.ts`](../src/sync/syncService.ts) | Reutiliza la lectura de sincronización y conserva la cola si falla la autorización. |
| Modificado | [`tests/helpers/localDatabase.ts`](../tests/helpers/localDatabase.ts) | Permite cargar código histórico y compartir SQLite entre dos entornos de ensayo. |
| Modificado | [`tests/syncQueue.test.ts`](../tests/syncQueue.test.ts) | Comprueba la conservación de pendientes y la clasificación de fallos al sincronizar. |
| Modificado | [`tests/syncScheduler.test.ts`](../tests/syncScheduler.test.ts) | Valida la recuperación por eventos y la ausencia de sondeos en reposo. |

### Compartir WebSocket, recuperar eventos y evitar el doble envío de sincronización en Social (12)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Nuevo | [`src/sync/realtime.ts`](../src/sync/realtime.ts) | Comparte un socket, administra suscripciones, reintenta y confirma cursores aplicados. |
| Modificado | [`src/navigation/invitationNavigation.tsx`](../src/navigation/invitationNavigation.tsx) | Recibe enlaces al iniciar o retomar el acceso y protege invitaciones pendientes. |
| Modificado | [`src/social/online/invitationLink.ts`](../src/social/online/invitationLink.ts) | Serializa el acceso al enlace pendiente y avisa al menú de sala. |
| Modificado | [`src/social/online/onlineController.tsx`](../src/social/online/onlineController.tsx) | Limita suscripciones a las pantallas relevantes y gestiona cortes, reintentos y exceso de canales. |
| Modificado | [`src/social/online/onlineService.ts`](../src/social/online/onlineService.ts) | Recupera por cursor, actualiza la sala afectada y conserva los IDs al reintentar. |
| Modificado | [`src/components/social/OnlineRoomPanel.tsx`](../src/components/social/OnlineRoomPanel.tsx) | Espera el envío ya iniciado y confirma el resultado sin una segunda sincronización. |
| Modificado | [`src/components/social/RoomActionsMenu.tsx`](../src/components/social/RoomActionsMenu.tsx) | Coordina la lectura y retirada de invitaciones globales con el controlador. |
| Modificado | [`src/hooks/useActionCompletion.ts`](../src/hooks/useActionCompletion.ts) | Permite omitir la espera mínima cuando la solicitud de sala ya se confirmó. |
| Modificado | [`tests/actionCompletion.test.ts`](../tests/actionCompletion.test.ts) | Verifica la confirmación inmediata de una solicitud y el comportamiento habitual de las otras acciones. |
| Modificado | [`tests/invitationLink.test.ts`](../tests/invitationLink.test.ts) | Verifica que los enlaces web y los de AHRE identifiquen la misma invitación. |
| Modificado | [`tests/onlineIntegration.test.ts`](../tests/onlineIntegration.test.ts) | Ensaya recuperación por WebSocket y operaciones compartidas contra el backend de laboratorio. |
| Modificado | [`tests/onlineSyncConcurrency.test.ts`](../tests/onlineSyncConcurrency.test.ts) | Comprueba reintentos, orden de cursores, permisos, alertas perdidas y solicitudes sin duplicados. |

### Agilizar las consultas locales y paginar historiales y categorías (14)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`src/database/migrations/001_initialSchema.ts`](../src/database/migrations/001_initialSchema.ts) | Define índices, resúmenes de movimientos y almacenamiento de operaciones de Mercado Pago. |
| Modificado | [`src/database/repositories/movementsRepository.ts`](../src/database/repositories/movementsRepository.ts) | Usa cursores por fecha e ID y consulta resúmenes cuando existen. |
| Modificado | [`src/components/MovementMonthList.tsx`](../src/components/MovementMonthList.tsx) | Agrupa las tarjetas mensuales para evitar dibujar bloques lejanos. |
| Modificado | [`src/movements/useMonthlyMovements.ts`](../src/movements/useMonthlyMovements.ts) | Coordina la ventana visible con la expansión y paginación de meses. |
| Modificado | [`src/screens/CategoryDetailScreen.tsx`](../src/screens/CategoryDetailScreen.tsx) | Amplía la lista de tarjetas sin recortar las cifras del período. |
| Modificado | [`src/statistics/statisticsService.ts`](../src/statistics/statisticsService.ts) | Separa agregados completos, gráficos y páginas para consultar solo lo necesario. |
| Modificado | [`src/styles/MovementMonthListStyles.ts`](../src/styles/MovementMonthListStyles.ts) | Define el espacio de los bloques medidos de tarjetas. |
| Nuevo | [`src/movements/useHistoryWindow.tsx`](../src/movements/useHistoryWindow.tsx) | Conserva la altura de bloques lejanos para evitar dibujar todas las tarjetas. |
| Nuevo | [`src/movements/useVisiblePage.ts`](../src/movements/useVisiblePage.ts) | Detecta el final visible de la página al desplazarse y conserva la carga manual. |
| Modificado | [`tests/depositPagination.test.ts`](../tests/depositPagination.test.ts) | Contrasta cursores y totales del depósito con los resultados esperados. |
| Modificado | [`tests/helpers/depositDetailInterface.ts`](../tests/helpers/depositDetailInterface.ts) | Simula listas, filtros, cambios de foco y operaciones para probar las pantallas. |
| Modificado | [`tests/socialSchema.test.ts`](../tests/socialSchema.test.ts) | Actualiza el recuento esperado de tablas del esquema inicial. |
| Modificado | [`tests/statisticsFilters.test.ts`](../tests/statisticsFilters.test.ts) | Comprueba que los filtros y períodos invaliden únicamente las consultas afectadas. |
| Nuevo | [`tests/categoryPagination.test.ts`](../tests/categoryPagination.test.ts) | Verifica totales mensuales y páginas de categoría sin repetir movimientos. |

### Sincronizar Mercado Pago por cambios y activar avisos según la actividad (21)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`src/deposits/depositService.ts`](../src/deposits/depositService.ts) | Obtiene los conteos de Mercado Pago del depósito sin reconstruir todo el historial. |
| Modificado | [`src/integrations/IntegrationController.tsx`](../src/integrations/IntegrationController.tsx) | Activa trabajo por avisos, reanudación, sesión y cambios locales. |
| Modificado | [`src/integrations/integrationStore.ts`](../src/integrations/integrationStore.ts) | Diferencia motivos de actualización y admite operaciones guardadas por ID. |
| Modificado | [`src/integrations/integrationSync.ts`](../src/integrations/integrationSync.ts) | Coordina la cola, los avisos y la descarga incremental sin recargar siempre todo. |
| Modificado | [`src/mercadoPago/mercadoPagoPresentation.ts`](../src/mercadoPago/mercadoPagoPresentation.ts) | Separa ordenar operaciones de agrupar las que ya llegan ordenadas. |
| Modificado | [`src/mercadoPago/mercadoPagoRealtime.ts`](../src/mercadoPago/mercadoPagoRealtime.ts) | Usa el transporte compartido durante el seguimiento de Mercado Pago. |
| Modificado | [`src/mercadoPago/mercadoPagoService.ts`](../src/mercadoPago/mercadoPagoService.ts) | Consulta estado, totales y páginas según el filtro de revisión. |
| Modificado | [`src/mercadoPago/types.ts`](../src/mercadoPago/types.ts) | Incorpora la revisión opcional que identifica cambios del servidor. |
| Modificado | [`src/notifications/nativeAdapter.ts`](../src/notifications/nativeAdapter.ts) | Comunica la concesión del permiso para registrar notificaciones cuando corresponda. |
| Modificado | [`src/notifications/notificationService.ts`](../src/notifications/notificationService.ts) | Avisa de cambios de lectura y conserva operaciones ante fallos temporales. |
| Modificado | [`src/notifications/reminderService.ts`](../src/notifications/reminderService.ts) | Lee conteos locales y diferencia cambios de historial para programar recordatorios. |
| Modificado | [`src/screens/DepositDetailScreen.tsx`](../src/screens/DepositDetailScreen.tsx) | Consulta el estado de la vinculación sin pedir todo el historial. |
| Modificado | [`src/screens/MercadoPagoScreen.tsx`](../src/screens/MercadoPagoScreen.tsx) | Carga resultados por filtro, conserva selecciones y permite reintentar. |
| Modificado | [`tests/mercadoPagoOffline.test.ts`](../tests/mercadoPagoOffline.test.ts) | Comprueba el comportamiento de Mercado Pago sin conexión y al recuperar datos. |
| Modificado | [`tests/mercadoPagoPresentation.test.ts`](../tests/mercadoPagoPresentation.test.ts) | Verifica orden, agrupación, selección y presentación de operaciones. |
| Modificado | [`tests/notificationPermissionActions.test.ts`](../tests/notificationPermissionActions.test.ts) | Comprueba las acciones asociadas a los permisos nativos. |
| Nuevo | [`src/mercadoPago/operationChanges.ts`](../src/mercadoPago/operationChanges.ts) | Aplica altas, cambios y retiros desde la revisión de Mercado Pago guardada. |
| Nuevo | [`src/mercadoPago/operationStore.ts`](../src/mercadoPago/operationStore.ts) | Guarda operaciones por ID, consulta páginas y mantiene conteos en SQLite. |
| Nuevo | [`tests/integrationEvents.test.ts`](../tests/integrationEvents.test.ts) | Prueba entrega de avisos, enlaces, permisos y recuperación al reanudar. |
| Nuevo | [`tests/mercadoPagoChanges.test.ts`](../tests/mercadoPagoChanges.test.ts) | Comprueba la conciliación incremental y la preservación de decisiones pendientes. |
| Nuevo | [`tests/mercadoPagoPagination.test.ts`](../tests/mercadoPagoPagination.test.ts) | Verifica carga progresiva, filtros y selección de operaciones. |

### Reutilizar datos al volver a las pestañas y preparar la candidata Android 24 (15)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Nuevo | [`src/dashboard/dashboardData.ts`](../src/dashboard/dashboardData.ts) | Prepara los datos del Panel al ingresar y evita repetir lecturas vigentes. |
| Nuevo | [`src/database/tabRevision.ts`](../src/database/tabRevision.ts) | Compara cuenta, conexión, escrituras y fecha antes de reutilizar una vista. |
| Modificado | [`src/screens/DashboardScreen.tsx`](../src/screens/DashboardScreen.tsx) | Conserva el Panel de la misma cuenta y renueva su contenido si hubo cambios. |
| Modificado | [`src/screens/HomeScreen.tsx`](../src/screens/HomeScreen.tsx) | Revalida la cuenta después de autenticar y prepara el Panel durante la navegación. |
| Modificado | [`src/screens/MovementsScreen.tsx`](../src/screens/MovementsScreen.tsx) | Mantiene los meses y páginas válidos y los descarta al cambiar de cuenta. |
| Modificado | [`src/screens/StatisticsScreen.tsx`](../src/screens/StatisticsScreen.tsx) | Reutiliza gráficos y depósitos mientras sigan vigentes los datos y criterios. |
| Modificado | [`src/styles/BottomTabBarStyles.ts`](../src/styles/BottomTabBarStyles.ts) | Centra el signo más sobre un fondo de 32 × 32 sin reducir el área táctil. |
| Modificado | [`src/styles/HomeScreenStyles.ts`](../src/styles/HomeScreenStyles.ts) | Retira los estilos de la barra de espera que se eliminó del inicio. |
| Modificado | [`tests/dashboardLoading.test.ts`](../tests/dashboardLoading.test.ts) | Comprueba precarga, reintento, cambio de cuenta y cinco regresos sin recarga. |
| Modificado | [`tests/depositDetailPerformance.test.ts`](../tests/depositDetailPerformance.test.ts) | Mide las lecturas del historial y verifica la invalidación tras una escritura. |
| Modificado | [`tests/quickActions.test.ts`](../tests/quickActions.test.ts) | Verifica forma, toque, arrastre, cancelación y Atrás en ambos temas. |
| Modificado | [`tests/socialFlowPlan.test.ts`](../tests/socialFlowPlan.test.ts) | Verifica el acceso y la navegación de los recorridos sociales y del inicio. |
| Modificado | [`tests/statisticsInterface.test.ts`](../tests/statisticsInterface.test.ts) | Prueba los regresos sin cambios, el cambio de tipo y las lecturas canceladas. |
| Nuevo | [`tests/tabRevision.test.ts`](../tests/tabRevision.test.ts) | Comprueba invalidación por cuenta, conexión o escritura y el respaldo ante errores de lectura. |
| Modificado | [`app.json`](../app.json) | Declara Android 24 para identificar la candidata 0.9.6. |

### Herramientas de medición y laboratorios (30)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Nuevo | [`scripts/depositSummaryBaseline.mjs`](../scripts/depositSummaryBaseline.mjs) | Mide el costo de leer el resumen de un depósito con distintos historiales. |
| Nuevo | [`scripts/expenseProfile.mjs`](../scripts/expenseProfile.mjs) | Perfila la sincronización de gastos y el trabajo de MySQL por operación. |
| Nuevo | [`scripts/experienceBaseline.mjs`](../scripts/experienceBaseline.mjs) | Compara la lectura completa de Mercado Pago con la primera página y comprueba el uso del índice. |
| Nuevo | [`scripts/historyScale.mjs`](../scripts/historyScale.mjs) | Crea historiales sintéticos, reabre bases anteriores y comprueba páginas y totales. |
| Nuevo | [`scripts/integrationBaseline.mjs`](../scripts/integrationBaseline.mjs) | Cuenta la actividad de integraciones, avisos e invitaciones en escenarios repetibles. |
| Nuevo | [`scripts/measureProxy.ps1`](../scripts/measureProxy.ps1) | Automatiza la medición de los proxies en el laboratorio. |
| Nuevo | [`scripts/measureWorker.ps1`](../scripts/measureWorker.ps1) | Ejecuta las rondas de memoria del worker y registra sus muestras. |
| Nuevo | [`scripts/mixedLoad.mjs`](../scripts/mixedLoad.mjs) | Reproduce la actividad de múltiples cuentas con uso simultáneo de distintos módulos. |
| Nuevo | [`scripts/performanceBaseline.mjs`](../scripts/performanceBaseline.mjs) | Establece la referencia de conectividad, Social y detalle de categoría. |
| Nuevo | [`scripts/privateSyncBaseline.mjs`](../scripts/privateSyncBaseline.mjs) | Cuenta las operaciones de sincronización privada y las lecturas de pendientes. |
| Nuevo | [`scripts/proxyArchitecture.mjs`](../scripts/proxyArchitecture.mjs) | Compara la ruta y los recursos de A, B y C2 en condiciones equivalentes. |
| Nuevo | [`scripts/proxyCapacity.mjs`](../scripts/proxyCapacity.mjs) | Coordina las pruebas locales de capacidad, tickets y conexiones. |
| Nuevo | [`scripts/proxyCompose.mjs`](../scripts/proxyCompose.mjs) | Comprueba que la conexión WSS sobreviva al detener el frontend de B. |
| Nuevo | [`scripts/proxyContinuity.mjs`](../scripts/proxyContinuity.mjs) | Prueba interrupciones, rutas y recuperación con cuentas sintéticas. |
| Nuevo | [`scripts/proxyLabApi.mjs`](../scripts/proxyLabApi.mjs) | Separa la API de laboratorio del generador de carga. |
| Nuevo | [`scripts/proxyLinux.mjs`](../scripts/proxyLinux.mjs) | Mide los procesos de Nginx del ensayo Linux sin incluir otros servicios. |
| Nuevo | [`scripts/proxyLinuxLab.sh`](../scripts/proxyLinuxLab.sh) | Prepara las rondas de Linux en una máquina descartable y sin privilegios. |
| Nuevo | [`scripts/proxyLoad.mjs`](../scripts/proxyLoad.mjs) | Genera tráfico local por los dos saltos de Nginx. |
| Nuevo | [`scripts/proxyMixed.mjs`](../scripts/proxyMixed.mjs) | Combina descargas, web, API y WebSocket para medir interferencias. |
| Nuevo | [`scripts/proxyResults.mjs`](../scripts/proxyResults.mjs) | Valida las rondas y obtiene medianas por plataforma. |
| Nuevo | [`scripts/proxyRollback.mjs`](../scripts/proxyRollback.mjs) | Ensaya el retorno de arquitectura manteniendo API, base y puertos. |
| Nuevo | [`scripts/quotaScale.mjs`](../scripts/quotaScale.mjs) | Prueba cuotas por identidad y red compartida. |
| Nuevo | [`scripts/reconnectLoad.mjs`](../scripts/reconnectLoad.mjs) | Reproduce ráfagas de reconexión y mide su dispersión. |
| Nuevo | [`scripts/serverEventsBaseline.mjs`](../scripts/serverEventsBaseline.mjs) | Compara la entrega de eventos del backend antes y después. |
| Nuevo | [`scripts/socketScale.mjs`](../scripts/socketScale.mjs) | Mide capacidad WebSocket, clientes simultáneos y comportamiento al alcanzar el límite. |
| Nuevo | [`scripts/storageBaseline.mjs`](../scripts/storageBaseline.mjs) | Mide consultas e impacto de los índices en el espacio de SQLite. |
| Nuevo | [`scripts/summarizeWorker.mjs`](../scripts/summarizeWorker.mjs) | Consolida las muestras de memoria del worker. |
| Nuevo | [`scripts/sustainedLoad.mjs`](../scripts/sustainedLoad.mjs) | Mantiene una carga prolongada y mide colas, entregas y consumo. |
| Nuevo | [`scripts/workerMemory.mjs`](../scripts/workerMemory.mjs) | Mide el máximo de memoria del worker por lote en un esquema aislado. |
| Nuevo | [`scripts/workerWake.mjs`](../scripts/workerWake.mjs) | Comprueba reintentos de avisos de trabajo y recuperación por respaldo. |

### Resultados de las mediciones (43)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Nuevo | [`docs/configuracion/comparacion-14-4-4.csv`](../docs/configuracion/comparacion-14-4-4.csv) | Compara A, B y C2 por escenario y criterio para elegir qué probar en Linux. |
| Nuevo | [`docs/configuracion/mediciones-13-4.csv`](../docs/configuracion/mediciones-13-4.csv) | Mide el tráfico mixto de diez mil cuentas de ensayo. |
| Nuevo | [`docs/configuracion/mediciones-13-5-control.csv`](../docs/configuracion/mediciones-13-5-control.csv) | Registra el control de reconexión para interpretar las rondas principales. |
| Nuevo | [`docs/configuracion/mediciones-13-5.csv`](../docs/configuracion/mediciones-13-5.csv) | Mide tickets, picos y entregas tras cortes simultáneos. |
| Nuevo | [`docs/configuracion/mediciones-13-6-mysql.csv`](../docs/configuracion/mediciones-13-6-mysql.csv) | Registra el comportamiento de MySQL bajo carga sostenida. |
| Nuevo | [`docs/configuracion/mediciones-13-6-supervisor.csv`](../docs/configuracion/mediciones-13-6-supervisor.csv) | Recoge las observaciones del supervisor durante el ensayo prolongado. |
| Nuevo | [`docs/configuracion/mediciones-13-6.csv`](../docs/configuracion/mediciones-13-6.csv) | Resume tráfico, colas y utilización a lo largo de la prueba. |
| Nuevo | [`docs/configuracion/mediciones-13-7-ciclos.csv`](../docs/configuracion/mediciones-13-7-ciclos.csv) | Desglosa la carga por ciclo para detectar acumulación de trabajo. |
| Nuevo | [`docs/configuracion/mediciones-13-7-cierre.json`](../docs/configuracion/mediciones-13-7-cierre.json) | Conserva los controles finales de las ejecuciones de capacidad. |
| Nuevo | [`docs/configuracion/mediciones-13-7-recursos.csv`](../docs/configuracion/mediciones-13-7-recursos.csv) | Permite comparar el uso de recursos durante la prueba. |
| Nuevo | [`docs/configuracion/mediciones-13-7-rutas.csv`](../docs/configuracion/mediciones-13-7-rutas.csv) | Separa las latencias por ruta para localizar operaciones lentas. |
| Nuevo | [`docs/configuracion/mediciones-13-7-vps.csv`](../docs/configuracion/mediciones-13-7-vps.csv) | Recoge muestras de recursos del VPS como referencia de dimensionamiento. |
| Nuevo | [`docs/configuracion/mediciones-13-7.csv`](../docs/configuracion/mediciones-13-7.csv) | Consolida las mediciones de la etapa 13.7 sobre capacidad y proxies. |
| Nuevo | [`docs/configuracion/mediciones-14-1.csv`](../docs/configuracion/mediciones-14-1.csv) | Compara el trabajo SQL al sincronizar gastos privados. |
| Nuevo | [`docs/configuracion/mediciones-14-2-previas.csv`](../docs/configuracion/mediciones-14-2-previas.csv) | Conserva las primeras mediciones del worker para distinguirlas de las definitivas. |
| Nuevo | [`docs/configuracion/mediciones-14-2.csv`](../docs/configuracion/mediciones-14-2.csv) | Compara tiempo y memoria al procesar lotes de Mercado Pago. |
| Nuevo | [`docs/configuracion/mediciones-14-3.csv`](../docs/configuracion/mediciones-14-3.csv) | Registra la entrega de señales y la recuperación de fallos del worker. |
| Nuevo | [`docs/configuracion/mediciones-14-4-1.csv`](../docs/configuracion/mediciones-14-4-1.csv) | Compara el recorrido normal de solicitudes en A, B y C2. |
| Nuevo | [`docs/configuracion/mediciones-14-4-2.csv`](../docs/configuracion/mediciones-14-4-2.csv) | Mide el efecto de tráfico web, descargas y sincronización simultáneos. |
| Nuevo | [`docs/configuracion/mediciones-14-4-3.csv`](../docs/configuracion/mediciones-14-4-3.csv) | Contrasta continuidad, acceso y cortes de servicios en las tres arquitecturas. |
| Nuevo | [`docs/configuracion/mediciones-14-4-control.csv`](../docs/configuracion/mediciones-14-4-control.csv) | Registra admisión, rechazo y reposición de una conexión al alcanzar el límite. |
| Nuevo | [`docs/configuracion/mediciones-14-4.csv`](../docs/configuracion/mediciones-14-4.csv) | Mide capacidad de Nginx en el montaje de referencia. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-continuidad.csv`](../docs/configuracion/mediciones-14-5-linux-continuidad.csv) | Registra la continuidad de los servicios durante fallos en Linux. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-cpu200-medianas.csv`](../docs/configuracion/mediciones-14-5-linux-cpu200-medianas.csv) | Resume las rondas Linux con cuota de CPU del 200 %. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-cpu200-retorno.csv`](../docs/configuracion/mediciones-14-5-linux-cpu200-retorno.csv) | Comprueba el retorno tras cambiar de configuración con cuota de CPU. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-cpu200.csv`](../docs/configuracion/mediciones-14-5-linux-cpu200.csv) | Conserva las rondas individuales con cuota de CPU para revisar la dispersión. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-docker.csv`](../docs/configuracion/mediciones-14-5-linux-docker.csv) | Registra el ensayo Linux con los servicios separados en contenedores. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-medianas.csv`](../docs/configuracion/mediciones-14-5-linux-medianas.csv) | Consolida medianas de las rondas Linux sin mezclarlas con Windows. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-resistencia.csv`](../docs/configuracion/mediciones-14-5-linux-resistencia.csv) | Recoge muestras durante la prueba prolongada de Linux. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux-retorno.csv`](../docs/configuracion/mediciones-14-5-linux-retorno.csv) | Documenta la reversión en Linux conservando API y base de datos. |
| Nuevo | [`docs/configuracion/mediciones-14-5-linux.csv`](../docs/configuracion/mediciones-14-5-linux.csv) | Registra las mediciones individuales de A y B en Linux. |
| Nuevo | [`docs/configuracion/mediciones-14-5-windows-medianas.csv`](../docs/configuracion/mediciones-14-5-windows-medianas.csv) | Consolida las medianas del laboratorio de Windows. |
| Nuevo | [`docs/configuracion/mediciones-14-5-windows-retorno.csv`](../docs/configuracion/mediciones-14-5-windows-retorno.csv) | Documenta el retorno a la configuración inicial en Windows. |
| Nuevo | [`docs/configuracion/mediciones-14-5-windows.csv`](../docs/configuracion/mediciones-14-5-windows.csv) | Conserva las rondas de comparación en Windows. |
| Nuevo | [`docs/configuracion/mediciones-16-1-android-22.csv`](../docs/configuracion/mediciones-16-1-android-22.csv) | Registra aperturas, huella y saldo en la revisión 22. |
| Nuevo | [`docs/configuracion/mediciones-16-1-android-23.csv`](../docs/configuracion/mediciones-16-1-android-23.csv) | Registra aperturas, huella y saldo tras actualizar a la 23. |
| Nuevo | [`docs/configuracion/mediciones-16-2-android-22.csv`](../docs/configuracion/mediciones-16-2-android-22.csv) | Recoge CPU, memoria y batería de la 22 sin alimentación USB. |
| Nuevo | [`docs/configuracion/mediciones-16-2-android-23.csv`](../docs/configuracion/mediciones-16-2-android-23.csv) | Recoge CPU y memoria de la 23 con USB conectado, sin estimar autonomía. |
| Nuevo | [`docs/configuracion/mediciones-16-3-android-22.csv`](../docs/configuracion/mediciones-16-3-android-22.csv) | Guarda cuadros tardíos e histogramas de la 22. |
| Nuevo | [`docs/configuracion/mediciones-16-3-android-23.csv`](../docs/configuracion/mediciones-16-3-android-23.csv) | Desglosa las vueltas por pestañas y el desplazamiento en la 23. |
| Nuevo | [`docs/configuracion/mediciones-16-3-sqlite-comparacion.csv`](../docs/configuracion/mediciones-16-3-sqlite-comparacion.csv) | Compara SQLite en la 22, la 23 actualizada y la 23 con base nueva. |
| Nuevo | [`docs/configuracion/mediciones-16-3-sqlite-pc-22.csv`](../docs/configuracion/mediciones-16-3-sqlite-pc-22.csv) | Establece los tiempos de referencia en PC para la 22. |
| Nuevo | [`docs/configuracion/mediciones-16-social-23-24.csv`](../docs/configuracion/mediciones-16-social-23-24.csv) | Separa tiempo del emisor, aviso WSS, confirmaciones y tráfico en seis envíos. |

### Documentar rendimiento, despliegue, validación e inventario de las dos ramas (24)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`README.md`](../README.md) | Presenta la app, distingue la descarga pública y enlaza las pruebas. |
| Modificado | [`docs/CHANGELOG.md`](../docs/CHANGELOG.md) | Registra los cambios sin publicar y separa ensayos, despliegue y entrega de la app. |
| Modificado | [`docs/README.md`](../docs/README.md) | Da acceso a las guías técnicas, mediciones y al inventario de las ramas. |
| Modificado | [`docs/arquitectura/estructura-app.md`](../docs/arquitectura/estructura-app.md) | Ubica los módulos de conexión, sincronización, almacenamiento y presentación. |
| Modificado | [`docs/arquitectura/navegacion.md`](../docs/arquitectura/navegacion.md) | Explica el acceso a la cuenta, el indicador y los gestos de la barra inferior. |
| Modificado | [`docs/arquitectura/social-online-recurrencias.md`](../docs/arquitectura/social-online-recurrencias.md) | Define qué canales se abren, cómo se recuperan eventos y cómo se envían solicitudes de sala. |
| Modificado | [`docs/base-de-datos/implementacion.md`](../docs/base-de-datos/implementacion.md) | Describe índices, resúmenes, compatibilidad y comprobación del esquema de origen. |
| Modificado | [`docs/configuracion/pruebas-optimizacion.md`](../docs/configuracion/pruebas-optimizacion.md) | Detalla cómo repetir pruebas, aislar los datos y comparar las muestras. |
| Modificado | [`docs/estado-y-validacion.md`](../docs/estado-y-validacion.md) | Separa verificaciones completadas de validaciones pendientes. |
| Modificado | [`docs/funcionalidades/autenticacion-local.md`](../docs/funcionalidades/autenticacion-local.md) | Distingue fallos de acceso, disponibilidad del servidor y uso local autorizado. |
| Modificado | [`docs/funcionalidades/dashboard.md`](../docs/funcionalidades/dashboard.md) | Explica la precarga del Panel, la revisión local y el tratamiento de lecturas fallidas. |
| Modificado | [`docs/funcionalidades/estadisticas.md`](../docs/funcionalidades/estadisticas.md) | Documenta los gráficos completos y la consulta paginada de tarjetas. |
| Modificado | [`docs/funcionalidades/inicio.md`](../docs/funcionalidades/inicio.md) | Explica la entrada tras la huella y la eliminación de esperas artificiales. |
| Modificado | [`docs/funcionalidades/movimientos.md`](../docs/funcionalidades/movimientos.md) | Documenta cómo se conservan meses, filtros y páginas al volver. |
| Modificado | [`docs/funcionalidades/notificaciones-mercado-pago.md`](../docs/funcionalidades/notificaciones-mercado-pago.md) | Detalla la recepción de avisos y la descarga de cambios de Mercado Pago. |
| Modificado | [`docs/interfaces/dashboard.md`](../docs/interfaces/dashboard.md) | Describe qué se ve durante la carga, ante errores y al cambiar de cuenta. |
| Modificado | [`docs/interfaces/depositos.md`](../docs/interfaces/depositos.md) | Explica cómo los bloques medidos mantienen la posición en historiales largos de depósitos. |
| Modificado | [`docs/interfaces/estadisticas.md`](../docs/interfaces/estadisticas.md) | Aclara los controles y la carga progresiva del detalle de categoría. |
| Modificado | [`docs/interfaces/inicio.md`](../docs/interfaces/inicio.md) | Describe el deslizador, la autenticación y la transición al Panel. |
| Modificado | [`docs/interfaces/movimientos.md`](../docs/interfaces/movimientos.md) | Explica el comportamiento de las listas largas y sus estados de carga. |
| Modificado | [`docs/interfaces/sistema-visual.md`](../docs/interfaces/sistema-visual.md) | Distingue la respuesta visual de las acciones habituales y el envío de solicitudes. |
| Modificado | [`docs/interfaces/social.md`](../docs/interfaces/social.md) | Documenta las invitaciones, la actualización online y el estado de las salas. |
| Nuevo | [`docs/revision-rendimiento-infraestructura.md`](../docs/revision-rendimiento-infraestructura.md) | Conserva el diagnóstico inicial, las decisiones, los procedimientos y las pruebas de las etapas 1 a 16 y el plan pendiente. |
| Nuevo | [`docs/inventario-rendimiento-e-infraestructura.md`](../docs/inventario-rendimiento-e-infraestructura.md) | Relaciona cada archivo de las dos ramas con el problema que resuelve y su estado de entrega. |

## SERVER-AHRE

### Acceso y cuotas por cuenta (5)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Nuevo | [`backend/src/accessLimits.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/accessLimits.ts) | Separa los límites de acceso por operación y controla intentos fallidos por red y correo. |
| Modificado | [`backend/src/app.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/app.ts) | Aplica las cuotas de acceso y conecta los controles comunes de la app y la web. |
| Nuevo | [`backend/src/quotaStore.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/quotaStore.ts) | Gestiona los contadores de las cuotas y su vencimiento. |
| Modificado | [`backend/src/social/auth.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/auth.ts) | Asocia el consumo de cuota con la identidad verificada de la solicitud. |
| Nuevo | [`backend/src/social/requestLimits.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/requestLimits.ts) | Separa cuotas por identidad, tickets y acciones, con protección por IP sin identidad válida. |

### Base de datos, sincronización y eventos de Social (10)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`backend/src/database.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/database.ts) | Coordina las señales posteriores a la transacción y refleja cambios de movimientos en Mercado Pago. |
| Modificado | [`backend/src/social/accountReset.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/accountReset.ts) | Registra novedades de salas y vínculos afectados por un reinicio de cuenta. |
| Nuevo | [`backend/src/social/eventDispatch.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/eventDispatch.ts) | Despacha eventos tras confirmar la transacción y recupera fallos temporales de lectura. |
| Nuevo | [`backend/src/social/events.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/events.ts) | Serializa la escritura por canal y pagina los eventos para recuperar un cursor. |
| Modificado | [`backend/src/social/realtime.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/realtime.ts) | Administra conexiones, suscripciones, confirmaciones, latidos y capacidad. |
| Modificado | [`backend/src/social/router.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/router.ts) | Integra cuotas, recuperación por canal y limpieza acotada de tickets. |
| Modificado | [`backend/src/social/schema.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/schema.ts) | Crea la tabla de canales que permite ordenar escrituras concurrentes. |
| Modificado | [`backend/src/social/service.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/social/service.ts) | Usa el registro de eventos común para la sala y los usuarios destinatarios. |
| Modificado | [`backend/src/syncState.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/syncState.ts) | Reduce consultas sobre tablas auxiliares vacías y evita bloqueos innecesarios al insertar movimientos. |
| Modificado | [`backend/src/testingReset.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/testingReset.ts) | Registra el evento de reinicio para que los clientes recuperen el estado. |

### Integraciones, Mercado Pago y trabajo en segundo plano (9)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`backend/src/integrations/dispatch.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/dispatch.ts) | Agrupa los avisos que activan al worker después de confirmar una transacción. |
| Modificado | [`backend/src/integrations/mercadoPago.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/mercadoPago.ts) | Registra cambios de estado y versión de las operaciones para la descarga incremental. |
| Modificado | [`backend/src/integrations/notifications.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/notifications.ts) | Calcula los totales en MySQL y evita contar dos veces una operación pendiente y en revisión. |
| Nuevo | [`backend/src/integrations/operationChanges.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/operationChanges.ts) | Calcula revisiones y obtiene las operaciones modificadas o retiradas desde un cursor. |
| Modificado | [`backend/src/integrations/router.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/router.ts) | Expone actualizaciones de operaciones y coordina las rutas internas para API y worker. |
| Modificado | [`backend/src/integrations/schema.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/schema.ts) | Prepara las columnas e índices para consultar cambios por revisión. |
| Modificado | [`backend/src/integrations/settlementWorker.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/settlementWorker.ts) | Aplica la revisión durante la conciliación de informes y conserva la coherencia del historial. |
| Modificado | [`backend/src/integrations/worker.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/worker.ts) | Comparte la comprobación de cola vacía entre plazas y responde a las señales de activación. |
| Nuevo | [`backend/src/integrations/workerEvents.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/src/integrations/workerEvents.ts) | Gestiona avisos del worker y recuperación de actualizaciones pendientes. |

### Pruebas de API, colas, cuotas y entrega de eventos (10)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`backend/tests/api.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/api.test.ts) | Verifica rutas, límites, sincronización, integraciones y sesiones mediante la API. |
| Nuevo | [`backend/tests/eventBaseline.mjs`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/eventBaseline.mjs) | Mide el trabajo de despacho y recuperación del servidor de ensayo. |
| Nuevo | [`backend/tests/eventDispatch.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/eventDispatch.test.ts) | Prueba orden, duplicados, cancelación y recuperación del despacho. |
| Modificado | [`backend/tests/queue.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/queue.test.ts) | Comprueba el procesamiento de la cola y sus avisos. |
| Nuevo | [`backend/tests/quotaStore.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/quotaStore.test.ts) | Prueba el almacenamiento de cuotas, su consumo y su vencimiento. |
| Nuevo | [`backend/tests/requestLimits.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/requestLimits.test.ts) | Contrasta solicitudes de identidades distintas y redes compartidas. |
| Modificado | [`backend/tests/socialPaymentRoles.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/socialPaymentRoles.test.ts) | Adapta la simulación de pagos al registro por canal manteniendo las comprobaciones de roles. |
| Modificado | [`backend/tests/syncState.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/syncState.test.ts) | Valida la carga de estado y las operaciones sobre movimientos privados. |
| Nuevo | [`backend/tests/ticketCleanup.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/ticketCleanup.test.ts) | Comprueba vencimiento, agrupación y límites de la limpieza de tickets. |
| Nuevo | [`backend/tests/workerIdle.test.ts`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/backend/tests/workerIdle.test.ts) | Prueba espera compartida, señales concurrentes y recuperación del worker. |

### Nginx, laboratorio y controles de despliegue (10)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`compose.yaml`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/compose.yaml) | Configura el límite de clientes WebSocket y la dirección interna de la API para el worker. |
| Modificado | [`infra/nginx/ahre.com.ar.conf`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/infra/nginx/ahre.com.ar.conf) | Reutiliza conexiones HTTP hacia el frontend y conserva la negociación WebSocket. |
| Nuevo | [`infra/nginx/capacity.conf.example`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/infra/nginx/capacity.conf.example) | Muestra cómo dimensionar los procesos y conexiones de Nginx. |
| Nuevo | [`infra/nginx/direct-api.inc.example`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/infra/nginx/direct-api.inc.example) | Modela el paso directo a la API de la alternativa B. |
| Nuevo | [`infra/nginx/lab/compose.yaml`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/infra/nginx/lab/compose.yaml) | Prepara el laboratorio aislado para probar los servicios como contenedores. |
| Nuevo | [`infra/nginx/lab/frontend.conf`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/infra/nginx/lab/frontend.conf) | Simula la capa de frontend de los escenarios con dos saltos. |
| Nuevo | [`infra/nginx/lab/host.conf`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/infra/nginx/lab/host.conf) | Reproduce las variantes del proxy de entrada y las rutas de laboratorio. |
| Nuevo | [`infra/nginx/static-site.inc.example`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/infra/nginx/static-site.inc.example) | Modela el servicio de archivos estáticos de C2. |
| Nuevo | [`scripts/checkRelease.py`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/scripts/checkRelease.py) | Comprueba la salud de los servicios y detecta alertas antes y después de una entrega. |
| Nuevo | [`scripts/tests/test_release_checks.py`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/scripts/tests/test_release_checks.py) | Prueba el verificador sin Docker, tráfico de red ni datos reales. |

### Documentación y operación del servidor (9)

| Cambio | Archivo | Para qué se cambió |
| --- | --- | --- |
| Modificado | [`README.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/README.md) | Presenta el despliegue de IONOS, la validación posterior y las guías operativas. |
| Modificado | [`docs/CHANGELOG.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/CHANGELOG.md) | Distingue mejoras, ensayos, corte de producción y validación del despliegue. |
| Modificado | [`docs/README.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/README.md) | Enlaza la documentación de referencia y operación del servidor. |
| Modificado | [`docs/desarrollo/entorno-y-pruebas.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/desarrollo/entorno-y-pruebas.md) | Detalla los entornos aislados, las pruebas de carga y sus controles. |
| Modificado | [`docs/funcionalidades/mercado-pago.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/funcionalidades/mercado-pago.md) | Explica revisiones de operaciones, colas, avisos y cálculo de totales. |
| Modificado | [`docs/funcionalidades/social-online.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/funcionalidades/social-online.md) | Documenta cuotas, eventos y recuperación de salas compartidas. |
| Modificado | [`docs/infraestructura/ionos.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/infraestructura/ionos.md) | Describe DNS, certificados, copias, despliegue, retorno y verificación en IONOS. |
| Modificado | [`docs/referencia/contrato-api.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/referencia/contrato-api.md) | Especifica límites, errores, confirmación de cursores y respuestas incrementales. |
| Modificado | [`docs/referencia/organizacion-del-proyecto.md`](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/172d4df6b7277ead56e8aaa6c7494a4bb7daf848/docs/referencia/organizacion-del-proyecto.md) | Sitúa los módulos de eventos, cuotas, integraciones y pruebas dentro del backend. |
