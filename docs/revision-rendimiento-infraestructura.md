# AHRE · Revisión de rendimiento, experiencia de uso e infraestructura

**29 de diciembre de 2026.** [Revisión 24 · Pestañas, solicitudes de sala e invitaciones](#revisión-24--pestañas-solicitudes-de-sala-e-invitaciones).
Se firmó la candidata local. La prueba con dos clientes pasó de 23 a 7
solicitudes HTTP por envío. Queda pendiente la comprobación física de la APK.

**27 de diciembre de 2026.** [16.2 a 16.7 · Pruebas con la revisión 23](#etapas-162-a-167--resultados-de-la-revisión-23).
Se midió un Android y se comprobaron dos clientes independientes contra
la API pública. La instalación del teléfono pide iniciar sesión para
sincronizar. Quedan verificaciones físicas antes de publicar.

**27 de diciembre de 2026.** [16.1 · Comparación de las revisiones 22 y 23](#etapa-161--comparación-de-las-revisiones-22-y-23).
Se actualizó el teléfono de prueba a la 23. El titular reconoció su cuenta
y saldo. La espera estimada tras la huella bajó de 2,58 a 1,33 s.
La descarga pública sigue en la 22.

**27 de diciembre de 2026.** [16.3 · Fluidez y SQLite en la revisión 22](#etapa-163--fluidez-y-sqlite-en-la-revisión-22).
Android marcó como tardíos el 4,91 % de los cuadros entre pestañas y
el 0,15 % al entrar en Movimientos y desplazar la lista. Los historiales
sintéticos de 10.000 a 500.000 movimientos se midieron en la PC.

**27 de diciembre de 2026.** [16.2 · RAM, CPU y batería en la revisión 22](#etapa-162--ram-cpu-y-batería-en-la-revisión-22).
Se registraron 18 muestras sin USB. Con el Panel quieto, AHRE utilizó
el 11,76 % de un núcleo en promedio. En segundo plano utilizó el 0,02 %.
La comparación con la revisión 23 sigue pendiente.

**26 de diciembre de 2026.** [16.1 · Referencia de Android 22](#etapa-161--referencia-de-android-22).
Se midieron Inicio y el acceso al saldo en el celular con la APK 0.9.6,
revisión 22. La candidata 23 quedó firmada en la PC sin instalar ni publicar.

**26 de diciembre de 2026.** [15.5 · Validación funcional en producción](#etapa-155--validación-funcional-en-producción).
Se cerró la etapa 15. La API aceptó una sesión de prueba, conservó un
único movimiento al reintentarlo y recuperó tres eventos tras reconectar.
El siguiente paso es la APK candidata de la etapa 16.

**26 de diciembre de 2026.** [15.4 · Despliegue en producción](#etapa-154--despliegue-en-producción).
API y worker actualizados con la arquitectura A. Se conservaron los datos
y los dos Nginx.

**26 de diciembre de 2026.** [15.3 · Verificación técnica terminada](#etapa-153--preparación-del-servidor).
Imagen oficial y retorno probados en aislamiento. [PR de SERVER-AHRE en borrador](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/pull/12).

**25 de diciembre de 2026.** [15.2 · Respaldo y restauración comprobados](#etapa-152--respaldo-y-restauración-comprobados)
y [15.3 · Preparación del servidor](#etapa-153--preparación-del-servidor). Sin despliegue.

**25 de diciembre de 2026.** [Orden de entrega](#plan-de-cierre-de-las-etapas-14-a-17).
Primero actualizar el servidor, después
validar en los celulares y por último publicar la APK. [R2 queda para
otra entrega](#etapa-18--descargas-con-cloudflare-r2).

**25 de diciembre de 2026.** [Etapa 14.5 · Validación de B en Linux aislado](#etapa-145--validación-de-b-en-linux-aislado). [Mediciones en Linux](#comparación-en-linux-con-una-sola-entrada).

**25 de diciembre de 2026.** [Etapa 14.4.4 · Elección de B y plan de implementación](#etapa-1444--elección-de-b-y-plan-de-implementación).

**25 de diciembre de 2026.** [Etapa 14.4.3 · Continuidad y acceso en A, B y C2](#etapa-1443--continuidad-y-acceso-en-a-b-y-c2).

**25 de diciembre de 2026.** [Etapa 14.4.2 · Carga simultánea de A, B y C2](#etapa-1442--carga-simultánea-de-a-b-y-c2).

**25 de diciembre de 2026.** [Etapa 14.4.1 · Comparación de A, B y C2](#etapa-1441--comparación-de-a-b-y-c2).

**25 de diciembre de 2026.** [Etapa 14.4 · Margen de Nginx por proceso](#etapa-144--margen-de-nginx-por-proceso).

**25 de diciembre de 2026.** [Etapa 14.3 · Recuperación de avisos al worker](#etapa-143--recuperación-de-avisos-al-worker).

**25 de diciembre de 2026.** [Etapa 14.2 · Memoria del worker de Mercado Pago](#etapa-142--memoria-del-worker-de-mercado-pago).

**25 de diciembre de 2026.** [Plan de cierre de las etapas 14 a 17](#plan-de-cierre-de-las-etapas-14-a-17).
Se investigó la [sincronización de gastos privados](#etapa-141--sincronización-de-gastos-privados).

**22 de diciembre de 2026.** [Etapa 13.7 · Capacidad del VPS y proxies](#etapa-137--capacidad-del-vps-y-proxies).
Se revisó el VPS en modo lectura y se compararon dos configuraciones de
Nginx con tráfico de prueba aislado.

**21 de diciembre de 2026.** [Etapa 13.6 · Carga sostenida](#etapa-136--carga-sostenida).
Se compararon dos series de 31 minutos y medio para medir el costo de
revisar la cola de Mercado Pago, las latencias y el consumo de recursos.

**21 de diciembre de 2026.** [Etapa 13.5 · Reconexiones masivas](#etapa-135--reconexiones-masivas).
Se midieron por separado la pérdida del socket y la vuelta de la red
con 1.200 clientes desde una misma IP.

**21 de diciembre de 2026.** [Etapa 13.4 · Resultados del uso mixto](#etapa-134--uso-mixto-de-diez-mil-cuentas).
Se compararon dos distribuciones de actividad y se corrigió un bloqueo de
altas de movimientos entre cuentas distintas.

**21 de diciembre de 2026.** [Etapa 13 · Escalabilidad para diez mil usuarios](#etapa-13--escalabilidad-para-diez-mil-usuarios)
con red compartida, autenticación, almacenamiento de cuotas y plan de carga.

**21 de diciembre de 2026.** [Correcciones posteriores a la etapa 12](#correcciones-posteriores-a-la-etapa-12)
con las nuevas mediciones de Depósitos, WebSocket y redes compartidas.

**21 de diciembre de 2026.** [Validación final de las doce etapas](#etapa-12--validación-final)
con resultados locales, costos observados y verificaciones pendientes.

**15 de diciembre de 2026.** Este informe conserva el punto de partida de
[APP-AHRE 0.9.6](https://github.com/thiagosalaberryj-bit/APP-AHRE/releases/tag/v0.9.6)
(`a6a8cd0`, Android 22) y
[SERVER-AHRE 0.3.7](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/releases/tag/v0.3.7)
(`39c09bc`). Al retomar el trabajo, consultá el [avance](#avance) antes
de implementar una propuesta. Las observaciones de producción corresponden
a la fecha de la revisión.

## 1. Estado de partida

| Comprobación | Resultado |
| --- | --- |
| Git | Ambos repositorios limpios en main, 0 commits detrás y 0 delante de origin/main. |
| Tipos | App y herramientas correctas con TypeScript sin emitir archivos. |
| Pruebas locales de la app | 642 casos, 593 aprobados, 0 fallidos y 49 omitidos por falta del entorno MySQL aislado. |
| API pública | GET /api/v1/health respondió 200 con estado disponible, protocolo 3 y reglas de negocio 2. Incluye una lectura de MySQL. |
| Sitio | HTTP redirigió a HTTPS con 301. Descargas y la asociación Android respondieron 200. El manifiesto ofrecía la revisión 22. |
| Alcance | Revisión del código, SQLite en memoria, DNS y servicios públicos. Quedan pendientes mediciones físicas y comprobaciones privadas en el VPS. |

## 2. Rendimiento

Las prioridades combinan frecuencia, volumen y efectos visibles. Las posibles
mejoras de batería y tiempos requieren medición en el mismo dispositivo.

| Prioridad | Hallazgo en la versión de partida | Cambio propuesto y comprobación |
| --- | --- | --- |
| Alta | [Social](../src/social/online/onlineController.tsx) revisa cada canal por HTTP cada 15 s, incluso con WebSocket. | Usar el canal avisado y agrupar recuperaciones. Conservar cursores, permisos y recuperación tras desconexión o eventos perdidos. |
| Alta | [Mercado Pago](../src/integrations/integrationSync.ts) empieza en la primera página de operaciones de la cuenta vinculada en cada sincronización completa. | Consultar cambios por revisión, incluidos descartes y correcciones. Comparar el resultado con una descarga completa y preservar decisiones locales en cola. |
| Alta | [Detalle de categoría](../src/screens/CategoryDetailScreen.tsx) monta todos los movimientos del mes. | Pedir 50 por página con fecha e ID como cursor. Conservar totales completos, filtros y orden sin duplicados. |
| Alta | [Conectividad](../src/components/SyncStatus.tsx) intenta comprobar el servidor cada 5 s con la app activa. | Evitar sondas redundantes tras respuestas recientes. Probar desconexión, recuperación y envío de pendientes. |
| Media | [Indicador de nube](../src/sync/pendingService.ts) pide una página para mostrar una cantidad y procesa detalles sociales. | Compartir solo el recuento por cuenta. Contrastarlo con la pantalla de sincronización tras cambios privados y sociales. |
| Media | [Integraciones](../src/integrations/IntegrationController.tsx) e [invitaciones](../src/navigation/invitationNavigation.tsx) ejecutan controles cada 3 s. | Atender eventos de navegación, sesión, avisos y vuelta al primer plano. Probar el ingreso con un enlace pendiente. |
| Media | [Estadísticas](../src/statistics/statisticsService.ts) vuelve a consultar ambos gráficos cuando cambia un solo período. | Separar las consultas sin perder la actualización al recuperar foco o cambiar filtros comunes. |
| Media | El [servidor de eventos](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/v0.3.7/backend/src/social/realtime.ts) consulta MySQL cada 500 ms aun sin clientes. | Reducir el trabajo en reposo. Probar reanudación, orden y recuperación desde el último cursor. |

### Cuánto tráfico puede generar Social

Para una cuenta con 10 salas y 5 deudas independientes, el
[servicio de eventos](../src/social/online/onlineService.ts) revisa
1 canal de usuario + 10 de sala + 5 de deuda. Si cada consulta devuelve una
sola página y se completan cuatro rondas por minuto, son 16 solicitudes por
ronda, 64 por minuto y 3.840 por hora activa. Es una estimación. Los eventos,
la latencia, las rondas omitidas durante una carga y las páginas adicionales
pueden cambiarla. Medir por separado las demás integraciones.

### Prueba con 10.000 movimientos

Movimientos y Detalle de depósito mostraron 50 tarjetas por página en las
pruebas. En la cuenta sintética con el depósito masivo, el servicio de
Estadísticas devolvió juntas las 322 filas de Sueldo del mes, 319 de ellas
del depósito masivo. La pantalla representaba una tarjeta por fila.
Repetir el [recorrido de volumen](configuracion/pruebas-optimizacion.md#muchos-movimientos)
con varias páginas y comprobar el cambio de mes mientras una petición sigue activa.

## 3. Experiencia de uso

- **Ingreso.** Tras validar la huella, [Inicio](../src/screens/HomeScreen.tsx)
  espera 1.500 ms de animación y 150 ms adicionales antes de navegar. Reducir
  la espera respetando la autenticación, el gesto y los casos de cancelación.
- **Conexión.** Una simulación de [transporte](../src/sync/remote.ts) devolvió
  estado interno 0 para HTTP 404, 429 y 503. El 403 conservó su código.
  Distinguir un recurso inexistente, una limitación de solicitudes y una caída
  temporal. Social espera poder reconocer el 404 de un canal retirado.
  Evitar descartar pendientes si falla una ruta del servidor.
- **Continuidad.** Mantener datos válidos durante la actualización de la misma
  vista, indicar cuándo se actualizaron y ofrecer reintento en la pantalla.
  Descartar respuestas viejas al cambiar de cuenta o de filtro.
- **Conexión intermitente.** Evitar avisos repetidos. Verificar que recuperar
  la red preserve las operaciones pendientes y no duplique envíos.
- **Navegación.** Medir la barra inferior en Android de gama baja, con gestos,
  Atrás, temas claro y oscuro y reducción de movimiento.

## 4. Dominio, DNS y servidor

El 8 de diciembre de 2026 se activó la zona de Cloudflare. La consulta pública
de NS coincidió con los dos servidores asignados. Para reproducir la
[delegación en NIC Argentina](https://nic.ar/es/ayuda/instructivos/delegacion-de-dominios),
en Trámites a Distancia se selecciona **Delegar**, se agregan ambos nombres,
se guardan y se ejecutan los cambios. Se verificó la delegación vigente. El
historial de trámites de NIC queda fuera de esta revisión.

| Capa | Configuración observada |
| --- | --- |
| Dominio | `ahre.com.ar` |
| DNS autoritativo | `mimi.ns.cloudflare.com` y `vin.ns.cloudflare.com` |
| Cloudflare | Zona activa. Único registro A para `@` hacia `66.179.251.151`, TTL automático y proxy desactivado. Sin AAAA, www ni api. |
| HTTPS | Nginx del VPS de IONOS. Certificado de Let's Encrypt observado con vencimiento el 8 de marzo de 2027. Comprobar el vigente antes de intervenir. |
| Android | [Catálogo](https://ahre.com.ar/downloads/latest.json), [descargas](https://ahre.com.ar/descargas/) y [asociación](https://ahre.com.ar/.well-known/assetlinks.json). |

Con [DNS only](https://developers.cloudflare.com/dns/proxy-status/), Cloudflare
responde con la dirección del VPS. El teléfono abre HTTPS directamente con
IONOS. La caché HTTP y las reglas de proxy de Cloudflare quedan fuera de este
recorrido. La configuración versionada de Nginx describe el tramo interno.

```text
Resolución    NIC Argentina → NS de Cloudflare → A de ahre.com.ar
Conexión      App o navegador → IONOS :443 → Nginx del host
                                              └─ 127.0.0.1:3000 → Nginx en Docker
                                                 ├─ sitio, invitaciones y APK
                                                 └─ /api/ → backend:4000 → MySQL
                                                    └─ /api/v1/social/ws (WSS)
```

La app incorpora `https://ahre.com.ar/api/v1` al compilar. La revisión 21
introdujo el dominio y la 22 incorporó la barra nueva. Para cambiar de VPS
conservando el dominio, revisar el destino del registro A, el certificado y
los servicios del nuevo host. La delegación puede seguir en Cloudflare.

## 5. Diagnóstico rápido

Ejecutá estas consultas de lectura en PowerShell y anotá fecha, red, versión de
la app y código HTTP. No compartas tokens, enlaces privados ni datos de cuentas.

```powershell
Resolve-DnsName ahre.com.ar -Type NS -DnsOnly
Resolve-DnsName ahre.com.ar -Type A -DnsOnly
curl.exe -I http://ahre.com.ar/
curl.exe -I https://ahre.com.ar/descargas/
curl.exe -i https://ahre.com.ar/api/v1/health
```

| Síntoma | Primer control |
| --- | --- |
| El nombre no resuelve | Comparar los dos NS públicos con los asignados por Cloudflare y revisar la delegación en NIC. |
| Aparece otra IP | Comparar A en Cloudflare con la IPv4 vigente de IONOS. Revisar caché y estado del proxy. |
| Falla solo www | Probar el dominio raíz. www carece de registro en la configuración relevada. |
| Alerta de certificado | Revisar nombre, vencimiento, renovación de Certbot y recarga de Nginx en el VPS. |
| HTTP 502 | Aislar Nginx del host, frontend en puerto 3000 y backend en puerto 4000. |
| HTTP 504 | Comparar tiempos del proxy, la API y MySQL antes de ajustar límites. |
| El sitio abre y la app falla | Comprobar salud, protocolo, versión instalada y URL compilada. |
| Social demora | Revisar la conexión WSS, el reenvío de Upgrade en ambos Nginx y la recuperación HTTP. |
| Mercado Pago no regresa | Comparar la URI OAuth registrada con `https://ahre.com.ar/api/v1/mercado-pago/oauth/callback`. |
| Android no abre invitaciones | Comprobar assetlinks.json, firma, paquete y asociación de enlaces del dispositivo. |

## 6. Documentación a consolidar

El [manual de IONOS de SERVER-AHRE](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/main/docs/infraestructura/ionos.md)
es la referencia operativa. En la revisión inicial terminaba en el ensayo de la
revisión 21 y faltaba en el índice del servidor. La guía de organización
citaba 0.3.2 y [Estado y validación](estado-y-validacion.md) citaba 0.9.4.
Conservar esas entradas como historial y distinguirlas del despliegue vigente.
Falta verificar dentro del VPS el temporizador de renovación, la salud de los
contenedores y la restauración de un respaldo reciente.

## 7. Plan maestro de rendimiento y escalabilidad

**16 de diciembre de 2026.** El objetivo es que el trabajo en reposo dependa
de la actividad real. Guardar diez años de movimientos, cincuenta salas,
cien deudas e historiales de Mercado Pago debe seguir permitiendo usar el
Dashboard sin revisar continuamente cada registro. Las secciones 1 a 6
documentan el diagnóstico inicial. Esta hoja de ruta reemplaza el orden
de cinco etapas y conserva los ensayos en [Avance](#avance).

### Arquitectura objetivo

Adoptamos como propuesta la opción B con recuperación de novedades. Si
Thiago mira Estadísticas y Bruno registra un gasto compartido, el servidor
guarda el cambio y puede enviar un aviso push. AHRE recupera los datos
afectados al recibirlo cuando sea posible o al volver al primer plano,
iniciar sesión o entrar en Social. Sin permisos de notificación o con un
aviso perdido puede haber demora hasta la próxima recuperación.

```text
AHRE ── SQLite ── movimientos, estadísticas, depósitos y recurrencias
  │        └──── cola persistente de operaciones privadas
  ├── HTTP ───── envíos y recuperación incremental por cursor
  ├── WebSocket compartido ── colaboración y progreso interactivo
  └── Push ───── avisos fuera de la conexión activa
                    │
               SERVER-AHRE ── MySQL y registro de eventos
```

1. **Trabajo sin conexión.** Leer SQLite de inmediato y conservar cada operación admitida hasta su confirmación.
2. **Trabajo por eventos.** Identificar qué cambio justifica cada tarea automática.
3. **Sincronización incremental.** Transferir solo novedades, correcciones y bajas cuando exista una referencia válida.
4. **Conexiones bajo demanda.** Mantener como máximo un WebSocket por sesión activa del dispositivo.
5. **Recuperación.** Conservar cursores por cuenta y canal. Recuperar cambios aunque falle el aviso.
6. **Procesamiento progresivo.** Paginar las filas y limitar las tarjetas montadas sin recortar los cálculos.
7. **Medición verificable.** Comparar el mismo escenario antes y después, incluidos errores y demoras.

**Aumentar un intervalo por sí solo no acredita una mejora de rendimiento.**
Los cambios de frecuencia de las primeras pruebas quedan sujetos a revisión.

| Situación | Uso esperado de la red |
| --- | --- |
| Abrir AHRE, registrarse o iniciar sesión | HTTP para las operaciones y pendientes necesarios. Sin apertura automática del socket social. |
| Dashboard, estadísticas, depósitos, finanzas personales o agenda local | SQLite y envíos por cambios. Sin conexión permanente. |
| Salas guardadas, solicitudes o deudas online inactivas | La existencia del registro no abre conexiones ni genera consultas periódicas. Una deuda sigue pendiente hasta que se resuelva. |
| Social online, sala compartida, deuda, pago o vinculación en uso | Abrir o reutilizar un socket y suscribir los canales necesarios. Una sala visible puede mantenerlo abierto aunque nadie escriba. |
| Consulta interactiva de Mercado Pago | Compartir la conexión mientras se observa el progreso. El trabajo puede continuar en el servidor al salir. |
| Salir del último uso interactivo, perder Internet, cerrar sesión o pasar a segundo plano | Liberar la conexión y cancelar reintentos innecesarios. Recuperar desde el cursor al volver cuando corresponda. |

### Etapas, dependencias y criterios de cierre

| Etapa | Prioridad y estado | Trabajo y condición de cierre |
| --- | --- | --- |
| 1. Infraestructura | Alta · documentada | Mantener el recorrido NIC, Cloudflare, IONOS, HTTPS y diagnóstico de las secciones 4 a 6. Separar las verificaciones internas pendientes del VPS. |
| 2. Paginación | Alta · implementada localmente | Estadísticas y Mercado Pago agregan hasta 50 tarjetas al bajar, con alternativa manual. Verificar totales completos, orden, filtros, selecciones y ausencia de cargas en reposo. Falta la comprobación visual en Android. |
| 3. Mediciones iniciales | Crítica · referencia local registrada | Fijar versión, datos, escenarios y contadores reproducibles antes de modificar la red. Registrar referencia y rama, límites del entorno y costos de los cambios. Falta la medición física. |
| 4. Conectividad y HTTP | Crítica · implementada localmente | Se retiraron las sondas periódicas. Pérdida, recuperación, cambio de red y errores cubiertos en simulación. Falta verificar los avisos en Android. |
| 5. Sincronización privada | Alta · implementada localmente | Programación por eventos, contador compartido y recuperación al reanudar verificados en simulación. Integración MySQL ejecutada en la etapa 7. Falta Android. |
| 6. Avisos e integraciones | Crítica · implementada localmente | Eliminados los dos controles periódicos. Enlaces, permisos, avisos perdidos y recuperación probados en simulación. Faltan Android y una segunda instalación real. |
| 7. Eventos del servidor | Crítica · implementada localmente | Despacho tras el commit, orden y recuperación por canal verificados con MySQL y WebSocket locales. El cliente anterior conserva su contrato. Falta validar en Android y en el entorno de despliegue. |
| 8. WebSocket bajo demanda | Crítica · implementada localmente | Transporte compartido, cero sockets personales y confirmación tras guardar. Se probó la recuperación de un aviso omitido con un socket real abierto. Falta Android y el despliegue coordinado. |
| 9. Mercado Pago incremental | Alta · implementada localmente | Verificadas tres altas sobre 20.000, cambios, bajas y decisiones en cola. Falta medir el costo de SQLite en Android y actualizar juntos API y worker. |
| 10. SQLite y gráficos | Media · implementada localmente | Verificados gráficos independientes, cursor por fecha e ID, tarjetas en la interfaz simulada y escrituras por pago. Falta comprobar memoria, fluidez y costos en Android. |
| 11. Experiencia de uso | Media · implementada localmente | Se retiró la espera fija tras la huella, se adelantó la lectura del Panel y se redujo la apertura de Mercado Pago. Reintentos y navegación simulados. Falta medir en Android físico. |
| 12. Validación final | Crítica · validada en laboratorio | Se repitieron los ensayos de red, SQLite, eventos e integración. Se midieron historiales hasta 500.000 movimientos y conexiones concurrentes por instancia. Falta validar en Android y en infraestructura equivalente al despliegue. |

### Problemas y decisiones técnicas

**Conectividad.** El control de 5 s puede llamar a `/health` y consultar
MySQL. Escuchar Android al perder WiFi, recuperar datos o cambiar de red.
Distinguir sin Internet, servidor aún sin comprobar, disponible e inaccesible.
Una caída silenciosa del servidor puede descubrirse recién en la próxima
operación. Reactivar pendientes con reintentos progresivos y evitar perder
datos al cambiar de cuenta. Verificar el soporte nativo disponible antes de
elegir la implementación.

| Resultado | Respuesta esperada |
| --- | --- |
| Sin Internet o tiempo agotado | Conservar datos y distinguir falta de red de una demora. |
| 401 o 403 | Revisar credenciales o informar falta de autorización según corresponda. |
| 404 | Distinguir un recurso eliminado de una ruta ausente antes de tocar datos locales. |
| 429 | Respetar la espera indicada y evitar ráfagas de reintentos. |
| 500 o 503 | Distinguir error interno de indisponibilidad temporal. |

**Pendientes e integraciones.** Un único contador por cuenta alimenta la
nube de Dashboard, Movimientos y Social. Actualizarlo al crear, modificar,
eliminar, confirmar o recuperar operaciones. Activar envíos al cambiar datos,
recuperar la red o sesión, recibir novedades de otro dispositivo o pedir una
actualización manual. Sustituir los controles de 3 s de invitaciones e
integraciones por apertura de enlace, cambio de sesión, nuevas preferencias,
avisos, resultados disponibles y vuelta al primer plano. Verificar la cobertura
real de push y el funcionamiento sin permisos. Contar por separado lecturas
de almacenamiento seguro, SQLite y solicitudes remotas.

**Social y servidor.** Hoy el controlador global abre un socket y todavía
ejecuta un ciclo de 15 s. El objetivo es procesar el canal avisado sin volver
a descargar todas las salas. Guardar el cambio y su evento de forma durable,
publicar después de confirmar y recuperar entregas interrumpidas. Avanzar el
cursor solo al aplicar los datos. Si quedó en 150, recuperar 151 a 153 tras
el corte, detectar huecos, ignorar duplicados y reconstruir el estado si
venció el cursor. Comprobar permisos y conservar compatibilidad con APK
anteriores. Antes de quitar el respaldo, probar avisos perdidos incluso con
el socket abierto y recuperación cuando el transporte no esté disponible.

El ciclo de MySQL de 500 ms programa hasta 120 ejecuciones por minuto,
172.800 por día y 5.184.000 en 30 días por instancia. Contar consultas
efectivas por separado. Reemplazar el ciclo permanente por despacho tras
confirmación y recuperación durable. Evaluar distribución entre instancias
solo si la carga lo requiere.

**Mercado Pago.** La carga visual progresiva usa operaciones ya descargadas.
La primera vinculación requiere descarga paginada. Después usar un cursor de
cambios que cubra altas, correcciones, cancelaciones, devoluciones y descartes.
Preservar decisiones locales pendientes y permitir reconstrucción completa
si la referencia deja de ser válida. Con 20.000 operaciones anteriores y
tres altas sin otros cambios, esperar tres altas transferidas en vez de
repetir 20.003 registros. Mantener las tareas programadas del servidor y
recuperar el resultado aunque el usuario abandone la pantalla.

**Historial y experiencia.** Movimientos y depósitos ya paginan. Paginar
limita las filas iniciales, pero al recorrer 5.000 tarjetas pueden quedar
miles montadas. Medir virtualización de filas visibles y cercanas, revisar
índices con planes de consulta e independizar los gráficos al cambiar un
solo período. Conservar los filtros comunes y todos los totales. Medir los
1,65 s adicionales tras validar la huella y preparar el Dashboard durante
la animación cuando sea posible. Mantener datos visibles, mostrar la última
actualización útil, admitir reintento directo, evitar avisos repetidos y
comprobar la barra inferior en dispositivos de gama baja.

**Temporizadores que siguen teniendo sentido.** Conservar el latido del
socket, reconexión progresiva, recuperación acotada ante fallos, reintentos
con pendientes, recurrencias, tareas de Mercado Pago, respaldos y mantenimiento.
Registrar el motivo y la condición de parada de cada reintento.

### Escenario teórico de 1.000 usuarios simultáneos

Supuesto de grupos independientes, 800 usuarios personales, 150 en Social y
50 mirando progreso de Mercado Pago, todos con sesión autorizada. El límite
programado de 1.000 clientes por instancia puede impedir aperturas. La tabla
describe demanda potencial, no capacidad medida.

| Indicador | Diseño inicial | Objetivo |
| --- | ---: | ---: |
| Conexiones sociales | Hasta 1.000 | 150 |
| Conexiones para Mercado Pago | Hasta 50 adicionales | 50 en el gestor compartido |
| Demanda total de conexiones | Hasta 1.050 | 200 |
| Sondas HTTP de salud por minuto estable | Hasta 12.000 | 0 |
| Consultas periódicas de eventos con socket saludable | Por canal | 0 |
| Ejecuciones del control de integraciones por minuto | 20.000 | 0 |
| Ciclos permanentes de búsqueda de eventos por minuto e instancia | 120 | 0 |

### Protocolo de medición para las etapas 3 y 12

Registrar versión, cuenta sintética, entorno y duración. Separar arranque,
actividad, reposo y reconexión. En el mismo Android repetir cinco veces y
comparar mediana y peor tiempo, solicitudes por ruta, bytes, memoria, FPS y
batería. Registrar también errores, retrasos y consistencia de datos.

| Prueba | Condiciones y resultado objetivo |
| --- | --- |
| Dashboard durante 10 minutos | Tras sincronizar, sin pendientes ni cambios. Cero sockets, sondas de salud, consultas periódicas sociales, descargas de Mercado Pago y lecturas repetitivas de pendientes o almacenamiento seguro. |
| Social durante 10 minutos | Un socket saludable con latidos y cero consultas HTTP periódicas de eventos. Sin descargas completas en reposo. Inyectar después una novedad y verificar su aplicación una sola vez. |
| Desconexión y recuperación | Crear movimientos sin red, perder avisos, cambiar de red y reconectar. Comparar ambos dispositivos y servidor, sin pérdidas ni duplicados. |
| Historial | Probar 10.000, 50.000, 100.000 y 500.000 movimientos. Medir consultas, apertura, memoria, desplazamiento y exactitud. |
| Capacidad | Solo en entorno de carga aislado, subir de 100 a 500, 1.000 y más clientes si hay margen. Registrar CPU, RAM, conexiones, consultas MySQL, latencia y errores antes de revisar límites o infraestructura. |

## Avance

| Fecha | Trabajo | Evidencia y límites |
| --- | --- | --- |
| 15/12/2026 | Revisión inicial | Tipos, pruebas locales y consultas públicas de las secciones 1 a 5. Sin despliegue. |
| 15/12/2026 | Etapa 1 · Documentación | Guía operativa, índice, organización y referencias de versión actualizados en las ramas locales de ambos repositorios. |
| 15/12/2026 | Ensayo parcial · Conectividad | Reloj controlado, respuesta de otra ruta, caída, recuperación y retroceso de hora. Este ensayo quedó reemplazado en la etapa 4. |
| 15/12/2026 | Ensayo parcial · Social | [Pruebas de canales](../tests/onlineSyncConcurrency.test.ts) con WebSocket simulado, confirmaciones parciales, avisos durante una consulta y vuelta al primer plano. |
| 15/12/2026 | Etapa 2 · Detalle de categoría | [Pruebas de paginación](../tests/categoryPagination.test.ts) en SQLite y con la pantalla simulada. Cubren filtros, fechas iguales, doble toque, reintento y cambio de mes. |

### Resultado de la primera intervención

Rama local `codex/rendimiento-e-infraestructura` en APP-AHRE y SERVER-AHRE.
Los cambios del servidor son documentales. La APK 22 sigue siendo la publicada.
El manual actualizado se encuentra en `SERVER-AHRE/docs/infraestructura/ionos.md`
en esa rama. El enlace a main de la sección 6 mostrará la actualización al integrarla.

| Indicador | Antes | En la rama |
| --- | --- | --- |
| Sondas de salud en los primeros 15 s del escenario de prueba con otra respuesta correcta a los 5 s | 3 controles programados | 1 solicitud de salud, a los 15 s |
| Consultas periódicas de eventos en cuatro rondas de 15 s con 16 canales confirmados, sin avisos y una página por canal | 64 previstas | 16 en la simulación del controlador |
| Filas iniciales de Sueldo en la misma cuenta de volumen | 322 | 50. El recorrido completo devolvió 6 páginas de 50 y una de 22, con 322 IDs distintos y suma correcta. |
| Suite de la app | 593 aprobadas | 598 aprobadas, 0 fallidas y 49 omitidas de 647. Tipos correctos en app y herramientas. |

**Límites del cambio.** La comprobación sigue programada cada 5 s. Si la app
está sincronizada, una respuesta correcta de la API permite omitir la sonda
durante 10 s. Una desconexión silenciosa puede tardar más en detectarse. Si
una solicitud de red falla, la siguiente comprobación puede ejecutarse.
Encontrar conexión deja los pendientes intactos hasta recibir confirmación.

Social atiende cada aviso por canal. Si un aviso se pierde con el WebSocket
abierto, el cambio puede tardar hasta la siguiente revisión completa, programada
al minuto. Los canales sin confirmar siguen con respaldo de 15 s. La reducción
del 75 % del ejemplo corresponde a consultas periódicas de eventos en reposo.
Quedan fuera las instantáneas, los avisos, las reconexiones y las demás rutas.
La paginación limita la carga inicial y suma tarjetas al bajar o tocar el botón. Al volver al
detalle se vuelve a consultar la primera página.

### Carga automática en Estadísticas y Mercado Pago

Ambas pantallas reutilizan la detección de desplazamiento de Movimientos.
El botón debe entrar en la zona visible mientras se baja. Subir, detenerse
o volver al inicio no dispara una carga. Cada avance agrega hasta 50 filas.
Estadísticas lee la página de SQLite y conserva los totales completos.
Mercado Pago amplía el listado local, antes de 30 en 30, y conserva las
selecciones. Sigue pendiente optimizar la descarga completa de operaciones.
Ver [pruebas de Mercado Pago](../tests/mercadoPagoPagination.test.ts) y
[pruebas de categoría](../tests/categoryPagination.test.ts).

### Etapa 3 · Primera medición reproducible

El 16/12/2026 se comparó la referencia fija `a6a8cd0` con el árbol local
en Node 24.22.3. Cinco ejecuciones consecutivas del [comparador](../scripts/performanceBaseline.mjs)
produjeron el mismo JSON. Ver [cómo repetirlas](configuracion/pruebas-optimizacion.md#referencia-de-rendimiento).
Se ejecutaron servicios reales de la app con SQLite en memoria, transporte
simulado y reloj controlado. Cada ventana de reposo representa diez minutos
virtuales después de la preparación.

| Escenario | Referencia | Rama local |
| --- | ---: | ---: |
| Sonda aislada, 120 invocaciones cada 5 s | 120 HTTP, 600 llamadas a SQLite | 60 HTTP, 300 llamadas a SQLite |
| Detección de corte inmediatamente después de una respuesta correcta | 5 s | 10 s |
| Controlador Social con solo el canal de usuario | 1 socket, 40 ciclos, 160 HTTP, 2.230 llamadas a SQLite | 1 socket, 40 ciclos, 130 HTTP, 2.040 llamadas a SQLite |
| Social con usuario, 10 salas y 5 deudas individuales | 1 socket, 40 ciclos, 860 HTTP, 6.430 llamadas a SQLite | 1 socket, 40 ciclos, 380 HTTP, 3.990 llamadas a SQLite |
| Dentro del escenario de 16 canales | 640 consultas de eventos y 100 detalles de sala | 160 consultas de eventos y 100 detalles de sala |
| Un aviso con un evento en una sala | 38 HTTP, 16 de eventos y 10 detalles de sala | 23 HTTP, 1 de eventos y 10 detalles de sala |
| Repetición del aviso, sin nuevo evento | 16 HTTP | 1 HTTP |
| Mercado Pago, primera descarga y segunda sin cambios | 20.000 filas en 100 páginas cada vez | 20.000 filas en 100 páginas cada vez |
| Mercado Pago, tres altas adicionales | 20.003 filas en 101 páginas | 20.003 filas en 101 páginas |
| Sueldo en diciembre de 2026, datos sintéticos | 322 filas iniciales | 50 iniciales, seis páginas de 50 y una de 22 en total |

En ambas versiones se recuperaron 322 identificadores distintos y la suma
coincidió con el total mensual de 45.553.890. El cursor social evitó que el
simulador volviera a entregar el mismo evento. La prueba todavía no acredita
la aplicación de un gasto real entre dispositivos.

**Interpretación.** La sonda ahorra solicitudes a costa de detectar el corte
5 s más tarde en este caso. Social mantiene los 40 ciclos y descarga los
mismos 100 detalles en reposo. Dirigir el aviso a un canal reduce de 16 a 1
las consultas de eventos, pero la reconciliación posterior sigue leyendo las
diez salas. Mercado Pago necesita un cambio en la sincronización de la etapa 9.

**Límites.** Los escenarios se aíslan y sus totales HTTP no se suman.
Otra respuesta correcta puede suprimir una sonda en la app completa.
Las consultas de eventos y de detalle ya están incluidas en HTTP. SQLite
cuenta llamadas al adaptador local, no sentencias del backend. Las operaciones
de Mercado Pago contienen solo IDs sintéticos. No se midieron bytes, tiempo
real de red, consumo de batería ni capacidad del VPS.

### Etapa 4 · Conectividad y errores HTTP

El 16/12/2026 se retiraron el intervalo de 5 s de
[SyncStatus](../src/components/SyncStatus.tsx), la función de sondeo y la
ventana de 10 s de la etapa anterior. La comprobación de protocolo de acceso
y registro sigue usando `/health` bajo demanda.

El [módulo Android](../modules/recurrence-worker/android/src/main/java/expo/modules/recurrenceworker/ConnectivityModule.kt)
escucha cambios de la red predeterminada. Requiere una compilación nueva.
Mientras Android no valide Internet, se pausan los envíos privados y el
cliente HTTP evita iniciar solicitudes. Una red local sin validación también
puede quedar bloqueada. Al recuperar Internet, la app sincroniza en primer
plano y conserva los pendientes hasta confirmar la operación. Un cambio de
WiFi a datos sin corte solo reactiva la sincronización si hay pendientes o
un fallo anterior. Expo Go depende de las operaciones reales y la reanudación.
Una caída silenciosa del servidor puede detectarse recién al hacer una solicitud.

El [cliente HTTP](../src/sync/remote.ts) conserva los estados HTTP, distingue
demoras, fallos de red, límites y errores del servidor. Respeta `Retry-After`
en memoria por método y ruta para 429 y errores 5xx. En Social, ante un 404,
solo los mensajes de recurso conocidos del contrato actual permiten marcar
un rechazo definitivo. Si el texto cambia se conserva la operación por
precaución. Conviene acordar códigos estables con SERVER-AHRE en la etapa 7.

| Controlador de conectividad aislado durante 10 minutos virtuales | Referencia a6a8cd0 | Ensayo etapa 3 | Etapa 4 |
| --- | ---: | ---: | ---: |
| Ciclos de comprobación | 120 | 120 | 0 |
| Solicitudes periódicas a /health | 120 | 60 | 0 |
| Llamadas al adaptador SQLite de la sonda | 600 | 300 | 0 |
| Detección del corte | 5 s simulados | 10 s simulados | Aviso de Android simulado |

El [comparador](../scripts/performanceBaseline.mjs) pasó de invocar la sonda
directamente a ejecutar el controlador de cada versión con un reloj virtual.
Cinco ejecuciones dieron resultados idénticos. Se aisló el programador privado
y se excluyeron las recurrencias. El tiempo de entrega del aviso nativo no se
midió. El controlador Social por separado sigue generando 130 solicitudes
sin salas y 380 con 16 canales. Continúan también las tareas de integraciones
y la sincronización privada de 60 s. No atribuir estos ceros a toda la app.

Se compiló Kotlin release y se verificó el registro en Expo. Ver las pruebas de
[controlador](../tests/syncScheduler.test.ts), [errores y cola](../tests/syncQueue.test.ts)
y [404 de Social](../tests/onlineSyncConcurrency.test.ts).

### Etapa 5 · Sincronización privada y contador compartido

El 16/12/2026 se midió la rama al terminar la etapa 4 y se repitieron los
escenarios después de los cambios. Cinco ejecuciones por versión dieron
los mismos contadores. La referencia fija `a6a8cd0` coincidió con la etapa 4
en las mediciones privadas. La comparación de Social usa exclusivamente la
etapa 4 como punto de partida. Ver el [comparador privado](../scripts/privateSyncBaseline.mjs)
y la [guía de reproducción](configuracion/pruebas-optimizacion.md#referencia-de-rendimiento).

| Escenario aislado | Antes | Después |
| --- | ---: | ---: |
| Sincronizaciones programadas en 10 minutos de reposo con la cuenta sincronizada | 10 | 0 |
| Solicitudes HTTP de esas rondas | 30 (10 a /auth/status y 20 a /sync) | 0 |
| Llamadas a SQLite de esas rondas | 320 | 0 |
| Una reanudación sin cambios | 3 HTTP y 32 llamadas a SQLite | 2 HTTP y 27 llamadas a SQLite |
| Montar una nube | 16 llamadas a SQLite | 4 |
| Montar cuatro nubes | 64 llamadas a SQLite | 4 |
| Consultas de detalle incluidas al montar cuatro nubes | 24 | 0 |
| Guardar una solicitud social con cuatro nubes | 39 llamadas a SQLite | 8 |
| Actualizar la caché de vínculos con cuatro nubes | 39 llamadas a SQLite | 7 |
| Recontar pendientes privados con cuatro nubes | 36 llamadas a SQLite | 4 |

El [programador](../src/sync/syncScheduler.ts) dejó de iniciar una ronda cada
60 s al estar al día. Conserva el envío tras escrituras, los reintentos de
fallos temporales, la recuperación de Internet y el regreso al primer plano.
El ingreso y la acción manual siguen sincronizando. En una reanudación sin
novedades, [syncService](../src/sync/syncService.ts) aprovecha la lectura del
cursor que ya realizó la recuperación de reinicios. Si aparecen versiones
remotas o se envían lotes, vuelve a consultar el servidor.

En ausencia de otros eventos, un cambio exclusivamente remoto o la revocación
de la instalación puede tardar hasta la próxima operación, sincronización manual
o reanudación. El servidor sigue verificando la autorización de cada solicitud.
La cobertura de push y su recuperación quedan para la etapa 6.

Antes, cada [nube](../src/components/SyncStatus.tsx) pedía `consultarPendientes(1)`
al montarse y al suscribirse. Eso incluía el detalle de los comandos, las
solicitudes sociales y una página privada. El [contador compartido](../src/sync/pendingService.ts)
inicializa el total de la sesión con una consulta agregada y las lecturas de
identidad necesarias. Reutiliza los recuentos privados y solo vuelve a contar
la parte social cuando cambia su cola. Las cuatro nubes cuestan lo mismo que
una en los escenarios medidos. Las cifras de escrituras incluyen siete
llamadas propias del guardado. La pantalla de Sincronización conserva su
listado completo y paginado.

**Tráfico aún pendiente.** En el ensayo separado de Social, eliminar la lectura
privada duplicada bajó las solicitudes HTTP de 130 a 110 sin salas y de 380 a
360 con 16 canales durante diez minutos. Un aviso pasó de 23 a 21 solicitudes
y todavía descarga diez salas. Social conserva sus 40 ciclos y las integraciones
mantienen sus controles. Los resultados de los ensayos aislados no se suman.

Las [pruebas del programador](../tests/syncScheduler.test.ts) y de
[cola e indicadores](../tests/syncQueue.test.ts) cubren reintentos, reanudación,
lectura de versiones, confirmaciones, cambio de cuenta y coincidencia con la
pantalla. La suite de APP-AHRE terminó con 605 pruebas aprobadas, 0 fallidas
y 49 omitidas por MySQL. TypeScript pasó en la app y en las herramientas.
Se usó SQLite en memoria, reloj virtual y transporte simulado.
No se midieron tiempo de pantalla, batería ni tráfico de producción.

### Etapa 6 · Integraciones, notificaciones e invitaciones por eventos

**16/12/2026.** El [ensayo de integraciones](../scripts/integrationBaseline.mjs)
compara la referencia `a6a8cd0` con la rama local. La medición previa en la
etapa 5 coincidió con la referencia en reposo. Se aisló el Panel con sesión
activa, sin Mercado Pago vinculado y sin token push. El reloj, la navegación,
las respuestas HTTP y el dispositivo son simulados. Los servicios de la app
usan SQLite en memoria. Se descuenta el arranque. En las cinco ejecuciones
del comparador se repitieron los valores de cada columna.

| Escenario y contador | Antes | Después |
| --- | ---: | ---: |
| 10 min en reposo · ejecuciones de los dos intervalos | 400 | 0 |
| 10 min en reposo · lecturas de las claves de invitación y destino | 433 | 0 |
| 10 min en reposo · solicitudes HTTP | 99 | 0 |
| 10 min en reposo · llamadas al adaptador SQLite | 2.677 | 0 |
| 10 min en reposo · reconciliaciones de recordatorios desde el controlador | 33 | 0 |
| Cambiar la hora del recordatorio y observar 21 s · solicitudes HTTP | 4 | 1 |
| Mismo guardado con programación local · llamadas al adaptador SQLite | 159 | 52 |
| Volver al primer plano · solicitudes HTTP | 3 | 3 |
| Volver al primer plano · llamadas al adaptador SQLite | 96 | 64 |

Antes, los dos intervalos de 3 s se ejecutaban 200 veces cada uno. En
Integraciones la condición de más de 15 s se cumplía a los 18 s. En diez
minutos hubo 33 rondas de tres GET a `/mercado-pago`, `/notificaciones` y
`/notificaciones/preferencias`. Las lecturas se repartían entre invitación
(200) y destino (233), incluidas las reacciones a la propia actualización.

- [Invitaciones](../src/navigation/invitationNavigation.tsx) procesa el enlace
  inicial y los nuevos enlaces cuando hay acceso a la cuenta. Conserva el
  pendiente si falla y permite descartarlo. Revisa al recuperar red o volver
  a la app. El menú recibe el aviso de enlace público directamente.
- [Integraciones](../src/integrations/IntegrationController.tsx) agrupa las
  tareas que llegan mientras trabaja. Un push de la cuenta activa actualiza
  la página reciente de avisos o pide la sincronización completa si es de
  Mercado Pago. Un toque espera a que esté abierta la cuenta correspondiente.
  Los reintentos temporizados se limitan a tres ante un error remoto temporal.
- [Envío de pendientes](../src/integrations/integrationSync.ts) separa la
  escritura de preferencias y lecturas de la descarga completa. Las decisiones
  de Mercado Pago esperan la confirmación financiera. El ensayo de guardado usa
  `guardarYProgramarAvisos`, verifica la hora guardada e incluye la programación
  local. Antes, en esos 21 s coincidían el POST del guardado y tres GET
  periódicos. Ahora queda el POST de preferencias.

**Si el push falta.** Al entrar en la cuenta, volver al primer plano o recuperar
la conexión se consulta el estado remoto. Por eso se mantienen los tres GET al
reanudar. Con la app abierta, sin permiso o si se pierde un aviso, el contador
puede quedar atrasado hasta abrir el historial o hasta la siguiente recuperación.
El [servidor de avisos](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/v0.3.7/backend/src/integrations/notifications.ts)
cubre solicitudes, vínculos, deudas, pagos y algunos cambios de sala según
destinatario y preferencias. Editar un gasto compartido carece de garantía de
push. La entrega real por Expo y FCM y los enlaces Android requieren prueba
en dispositivo y con una segunda instalación.

Las [pruebas de eventos](../tests/integrationEvents.test.ts) y de
[permisos](../tests/notificationPermissionActions.test.ts) cubren enlaces,
toques durante una descarga, cambio de cuenta, ausencia de push, recuperación
y nuevas escrituras durante un envío. Para repetir la comparación, seguir la
[guía de medición](configuracion/pruebas-optimizacion.md#referencia-de-rendimiento).
TypeScript pasó en la app y en las herramientas. De las 660 pruebas de la
app, 611 pasaron, 0 fallaron y 49 se omitieron por falta de MySQL aislado.

Los ceros corresponden solo a estos dos controladores. Social conserva su
sondeo y Mercado Pago aún descarga todas las páginas en una sincronización
completa con cuenta vinculada. Los ensayos aislados no se suman. Quedan sin
medir batería, latencia en teléfono y capacidad del servidor.

### Etapa 7 · Eventos del servidor y recuperación por canal

**16/12/2026.** Se comparó SERVER-AHRE `39c09bc` con la rama local en la
misma máquina. Se alternaron cinco ejecuciones por versión con Node 24,
MySQL 8.4.3 aislado, datos sintéticos y WebSocket por `127.0.0.1`. El ensayo
`backend/tests/eventBaseline.mjs` del servidor usa dos modos. La guía para
repetirlos está en `SERVER-AHRE/docs/desarrollo/entorno-y-pruebas.md`.

#### Consultas al servidor

El ensayo acelera el reloj de los intervalos, ejecuta las consultas reales
y espera a que termine cada paso. Cuenta llamadas a `execute` de mysql2.
Se excluyen preparación, registro, ticket y control de transacciones.
Las cinco repeticiones dieron los mismos conteos.

| Operación del servicio de eventos | Antes | Después |
| --- | ---: | ---: |
| Lecturas del diario en 60 s sin clientes | 120 | 0 |
| Lecturas en 60 s con un socket suscrito a su canal de usuario, en reposo | 120 | 0 |
| Lecturas en 60 s con el mismo socket suscrito también a Mercado Pago, en reposo | 120 | 0 |
| Primera suscripción al canal de usuario, lecturas incluida validación | 1 | 2 |
| Tres eventos del mismo canal en una transacción y 1 s de observación, escrituras | 3 | 4 |
| Mismos tres eventos, lecturas del diario | 2 | 1 |
| Mismos tres eventos, lecturas de sesión | 3 | 1 |
| Total de sentencias del ensayo de tres eventos | 8 | 6 |
| Eventos recibidos en orden por el socket | 3 de 3 | 3 de 3 |

El barrido anterior de 500 ms era único por instancia. Las 120 lecturas
evitadas por minuto no se multiplican por el número de usuarios. El latido
WebSocket de 25 s continúa y comprueba la conexión en memoria. El envío de
push, el worker, la salud del servicio y las consultas HTTP de la app tienen
sus propios costos y quedan fuera de este ensayo.

#### Tiempo de entrega con reloj real

El modo `--latencia` mide desde antes de abrir la transacción hasta recibir
el mensaje en el socket, incluida la escritura y la autorización. Se descartó
un calentamiento por ejecución y se variaron las pausas entre mensajes de
0 a 450 ms. Se recibieron los 50 eventos individuales de cada versión.

| Tiempo local para un evento | Antes | Después |
| --- | ---: | ---: |
| Mediana | 271,72 ms | 1,79 ms |
| Percentil 95 | 494,83 ms | 2,27 ms |
| Mínimo y máximo | 47,06 a 497,08 ms | 1,30 a 2,54 ms |

Se promediaron las dos muestras centrales para la mediana y se tomó la
muestra 48 de 50 en orden ascendente para el percentil 95. El ensayo usa
un suscriptor y MySQL temporal con `innodb_flush_log_at_trx_commit=2` y
binlog desactivado en ambas versiones. No reproduce el costo de persistencia
del VPS, HTTPS, Cloudflare, la red móvil, la descarga posterior por HTTP ni
el tiempo hasta que el cambio se ve en pantalla. Tampoco mide capacidad
para 1.000 usuarios.

<details>
<summary>Ver las 100 mediciones individuales en milisegundos</summary>

Cada fila sigue el orden de pausas del ensayo, en ms, después del evento
anterior. Se esperaron 100, 300, 450, 50, 200, 400, 150, 250, 350 y 0.

| Ronda | Versión | Tiempo de cada evento en orden de envío |
| ---: | --- | --- |
| 1 | 39c09bc | 403,39 · 201,62 · 47,79 · 448,31 · 294,04 · 109,15 · 356,66 · 248,80 · 155,05 · 494,83 |
| 1 | Local | 1,85 · 2,54 · 2,27 · 1,94 · 1,52 · 1,69 · 1,55 · 1,52 · 1,42 · 1,31 |
| 2 | 39c09bc | 403,05 · 202,04 · 47,06 · 447,38 · 309,68 · 109,07 · 356,01 · 248,26 · 155,73 · 496,09 |
| 2 | Local | 1,76 · 1,71 · 2,00 · 1,91 · 1,91 · 2,24 · 1,56 · 1,98 · 2,25 · 1,57 |
| 3 | 39c09bc | 402,68 · 202,84 · 47,40 · 448,15 · 294,70 · 109,68 · 357,21 · 247,41 · 155,51 · 497,08 |
| 3 | Local | 1,87 · 1,65 · 1,76 · 1,55 · 2,32 · 2,14 · 1,89 · 1,90 · 1,88 · 1,30 |
| 4 | 39c09bc | 402,03 · 201,51 · 47,79 · 451,36 · 311,73 · 110,24 · 358,40 · 249,39 · 154,80 · 494,82 |
| 4 | Local | 1,56 · 1,72 · 1,58 · 1,67 · 1,88 · 1,82 · 1,53 · 1,91 · 1,81 · 1,47 |
| 5 | 39c09bc | 403,48 · 201,77 · 47,74 · 447,47 · 295,68 · 93,40 · 356,67 · 248,16 · 154,67 · 494,19 |
| 5 | Local | 2,01 · 1,68 · 1,90 · 1,32 · 2,05 · 1,65 · 2,07 · 1,74 · 2,02 · 1,44 |

</details>

#### Cambios y garantías

- En `backend/src/social/realtime.ts` se eliminó el intervalo de 500 ms
  que recorría el diario completo por ID, incluso sin clientes. El primer
  suscriptor hace una lectura de la última posición del canal. Al salir el
  último, se libera el estado en memoria.
- En `social/events.ts` se guarda el cambio junto con su evento en la misma
  transacción. La primera escritura por canal reserva una fila de la tabla
  nueva `canales_eventos`. Evita que dos operaciones sobre ese canal confirmen
  en orden inverso y un cursor salte un cambio. En `database.ts` el aviso
  se emite después de `commit()`. Un rollback no publica nada.
- En `social/eventDispatch.ts` se agrupan señales y se leen solo los eventos
  posteriores al cursor de cada canal activo, en páginas de hasta 100. Se
  comprueban sesión y permiso por destinatario y página. El cursor de envío
  del servidor se distingue del último evento aplicado por el dispositivo.
- En `integrations/workerEvents.ts` el proceso de Mercado Pago avisa a la
  API por la red interna tras confirmar. Si se interrumpe entre guardado y
  envío, al reiniciar pide revisar los seguimientos abiertos. Ante un fallo
  de transporte reintenta la señal. El diario de MySQL permite recuperarla.
  Compose define `MP_API_URL`. Desplegar API y worker compatibles juntos.
- Se mantuvieron el ticket, `ahre.social.v1`, la suscripción clásica y la
  lectura HTTP por canal. El contrato ampliado permite suscribirse con
  `desde` y confirmar con `confirmado` una vez aplicados los datos. Si
  falta esa confirmación, el latido recuerda la recuperación sin consultar
  MySQL. `GET /social/eventos` con `verificar=1` informa `reiniciar` y
  `hasta` si ya no existe el cursor. Reconstruir el recurso y continuar
  desde esa referencia. Los ID son globales y pueden saltar entre canales.
- Se completó el pendiente de la etapa 4. Ante un 404, el [cliente HTTP](../src/sync/remote.ts)
  conserva la operación si recibe `ruta_ausente` y marca para revisión un
  `recurso_social_ausente`. Mantiene la compatibilidad con el texto anterior.

Se probaron el rollback, escrituras concurrentes, permisos, páginas de más
de 100 eventos, cursor eliminado, reconexión y reinicio de la señal del worker
con dos conexiones independientes a la misma base. Una prueba controlada del
despachador recuperó 151 a 153 tras fallar la primera lectura, ignoró una
señal duplicada y recordó la confirmación pendiente con el socket abierto.
Los detalles están en `backend/tests/api.test.ts` y `backend/tests/eventDispatch.test.ts`.

#### Validación final de la etapa

| Repositorio | Aprobadas | Fallidas | Omitidas |
| --- | ---: | ---: | ---: |
| APP-AHRE | 660 | 0 | 0 |
| SERVER-AHRE | 133 | 0 | 0 |

Pasaron las comprobaciones de TypeScript de ambos repositorios. Se ejecutaron
las 49 pruebas de la app omitidas en la etapa 6. Al terminar se verificó que
no quedaran bases sintéticas y se apagó y retiró la instancia temporal.

El diseño supone una instancia de la API. Para varias réplicas habría que
distribuir las señales entre ellas. Las pruebas locales usan el contrato
anterior sin instalar la APK pública. No se modificó el VPS. La app aún
conserva sus consultas periódicas de Social y no envía confirmaciones de
cursor. La adopción del contrato ampliado corresponde a la etapa 8.

### Etapa 8 · WebSocket compartido y recuperación en la app

**16/12/2026.** La etapa 7 preparó la API para recordar entregas pendientes.
La app local ahora usa ese contrato. Guarda la actualización y su cursor en
SQLite antes de responder al servidor. Se puede repetir la recuperación si
se corta la comunicación entre el guardado y la confirmación. La APK publicada
conserva el comportamiento anterior.

#### Qué se midió

Se hicieron cinco ejecuciones antes de cambiar los controladores y cinco al
terminar. Los conteos se repitieron en cada versión. La columna anterior
corresponde al árbol local al terminar la etapa 7. El [comparador](../scripts/performanceBaseline.mjs)
también conserva la referencia Git original `a6a8cd0`. Por ejemplo, la
versión original hizo 860 solicitudes en el ensayo de 16 canales y el
árbol previo a esta etapa hizo 360. Son dos puntos de partida diferentes.

El ensayo usa SQLite en memoria y simula el reloj, la navegación, las
respuestas HTTP y el WebSocket. La cuenta personal permanece en el Panel.
La colaborativa mira Social con un canal de usuario, diez salas y cinco
deudas. Se separan la apertura, diez minutos en reposo y una edición.
Los números corresponden al controlador estudiado, sin sumar otras funciones.

| Escenario | Antes de la etapa 8 | Después |
| --- | ---: | ---: |
| Panel con cuenta personal, sockets abiertos | 1 | 0 |
| Panel, solicitudes HTTP en 10 min de reposo | 110 | 0 |
| Panel, llamadas a SQLite en reposo | 1.940 | 0 |
| Social con 16 canales, sockets abiertos | 1 | 1 |
| Social, ciclos periódicos en 10 min | 40 | 0 |
| Social, solicitudes HTTP en 10 min | 360 | 0 |
| De esas solicitudes, consultas de eventos | 160 | 0 |
| De esas solicitudes, detalles de sala | 100 | 0 |
| Social, llamadas a SQLite en reposo | 3.890 | 0 |
| Un aviso de edición, solicitudes HTTP | 21 | 2 |
| Salas descargadas para esa edición | 10 | 1 |
| Llamadas a SQLite para esa edición | 282 | 44 |
| Repetir el mismo aviso, solicitudes HTTP | 1 | 0 |
| Repetir el mismo aviso, llamadas a SQLite | 18 | 0 |

El nuevo ensayo de solapamiento compara la referencia publicada con la
implementación local. Se activan ambos consumidores a la vez. Durante diez
minutos virtuales se cuentan las invocaciones al actualizador de progreso
de Mercado Pago, cuyo contenido se reemplaza por una función de prueba.

| Escenario adicional | Referencia a6a8cd0 | Etapa 8 |
| --- | ---: | ---: |
| Sockets simultáneos con Social y seguimiento de Mercado Pago | 2 | 1 |
| Comprobaciones periódicas del progreso con el canal confirmado | 40 | 0 |
| Sockets que quedan al detener el seguimiento y volver a Estadísticas | 1 | 0 |

La apertura local sí hace trabajo. El tramo inicial del ensayo registró
14 solicitudes en el escenario personal y 22 en el colaborativo. En el
primero se incluyen las operaciones de recuperación de red del comparador.
El latido del servidor también continúa. Estos conteos no miden batería,
bytes, rendimiento en un teléfono ni capacidad con usuarios simultáneos.

#### Qué cambió

- El [controlador Social](../src/social/online/onlineController.tsx) dejó de
  ejecutar un intervalo global cada 15 segundos y de revisar todos los
  canales al minuto. Observa pantalla, sesión, red, avisos y primer plano.
  Una deuda guardada sigue pendiente aunque se cierre el socket. Al mirar
  su detalle online o una sala compartida se sigue la interacción. Si la
  persona permanece allí, la conexión puede seguir abierta sin escrituras.
- [Social y Mercado Pago comparten el transporte](../src/sync/realtime.ts).
  Se pide un ticket de un solo uso cuando hay interesados. Si cambia el
  conjunto de canales y hay que retirar uno, el protocolo v1 requiere
  renovar el socket para los restantes. Salir del último uso, perder la red,
  pasar a segundo plano o cerrar sesión cancela la conexión y sus esperas.
- La [recuperación de Social](../src/social/online/onlineService.ts) usa
  `desde` y `verificar=1`. Agrupa avisos durante una lectura y serializa las
  escrituras del mapa de cursores. Una edición común requiere una página de
  eventos y el detalle de la sala. Un cierre, un cambio de acceso, un cursor
  vencido o un evento que puede afectar otros recursos puede requerir una
  sincronización completa. Si se reconstruye el estado, se consulta también
  lo que llegó después de la marca de reconstrucción.
- El [seguimiento de Mercado Pago](../src/mercadoPago/mercadoPagoRealtime.ts)
  delega el socket en el gestor compartido. Desaparecen el intervalo propio
  de 15 s y la comprobación repetida cada 30 s después de la hora automática.
  El avance se refresca al recibir un aviso. El contenido de la descarga de
  operaciones se optimizará en la etapa 9.

#### Si se pierde un evento

1. **Error al guardar.** La [prueba de SQLite](../tests/onlineSyncConcurrency.test.ts)
   empezó en 150, leyó 151 y 152 en una página y 153 en la siguiente. Se
   interrumpió intencionalmente la escritura del cursor. Quedó en 150 y
   no se confirmó 153. El segundo intento guardó y confirmó 153. Una entrega
   repetida quedó descartada. Con la marca eliminada se reconstruyó en 160
   y se recuperó también el evento 161.
2. **Aviso perdido con la conexión abierta.** La [prueba de integración](../tests/onlineIntegration.test.ts)
   conectó dos cuentas de prueba a la API local con MySQL 8.4.3 y SQLite.
   Se descartó en el receptor un aviso real de solicitud sin cerrar el socket.
   El siguiente latido del servidor pidió recuperar los cambios. La app
   descargó el detalle, guardó una sola solicitud y confirmó su ID de evento.
   Se usó una sola conexión. El latido está programado cada 25 s y el caso
   aislado duró 26,24 s incluida la preparación. No es una garantía de demora
   máxima en producción.
3. **Sin conexión o sin permisos de push.** La recuperación HTTP funciona
   al entrar, al reanudar y al restablecer la conexión. Con la app en una
   pantalla personal, un aviso que no llega puede dejar los datos atrasados
   hasta la próxima recuperación o hasta abrir Social.

**Cuándo sigue habiendo sondeo.** Durante el uso interactivo se conserva
un respaldo HTTP de 15 s si la API es anterior, el transporte falla o falta
confirmar la suscripción. También se usa para las salas visibles que exceden
los 99 canales reservados para Social. El lugar restante es para Mercado
Pago. Las deudas también emiten al canal de usuario. Los reintentos por
fallos y la verificación del retorno OAuth son independientes. El contrato
anterior se probó con respuestas simuladas, sin tocar el servidor público.

**Validación.** Las 663 pruebas de APP-AHRE pasaron con 0 fallidas y 0
omitidas. TypeScript pasó en la app y las herramientas. Se compiló el
backend local de la etapa 7 y se usó MySQL temporal sobre loopback.
La [prueba del transporte compartido](../tests/mercadoPagoPresentation.test.ts)
cubre la salida antes de recibir el ticket, el filtro de trabajo y versión,
la agrupación de avisos y el cierre. La navegación y los cambios de red
del teléfono se simularon. No se generó APK ni se desplegó el servidor.

#### Qué depende de la app y qué depende del servidor

«Local» indica dónde se ejecutó la prueba. Los factores que determinan
el sondeo son el código instalado, el protocolo que ofrece la API y el estado
de cada suscripción. La referencia antigua es APP-AHRE 0.9.6 y SERVER-AHRE
0.3.7 del inicio del informe. Los cambios en una rama local no actualizan
una APK ya instalada ni el servidor público.

| Combinación durante el uso de Social | Teléfono → API | API → MySQL por eventos de Social |
| --- | --- | --- |
| App anterior y servidor anterior | Ciclo cada 15 s | El servidor revisa los canales cada 500 ms |
| App anterior y servidor de etapa 7 o posterior | Conserva el ciclo de 15 s | Despacho tras confirmar la escritura |
| App de etapa 8 o posterior y servidor anterior | Respaldo de 15 s en los canales activos sin confirmación | Revisión cada 500 ms |
| Ambos actualizados y canal confirmado | Espera avisos, sin sondeo periódico de ese canal | Despacho tras confirmar la escritura |

El [gestor del teléfono](../src/sync/realtime.ts) reconoce la confirmación
por el mensaje `recuperar` con `hasta` numérico, incluso si vale cero.
Un WebSocket abierto por sí solo no lo demuestra. Si la red permite HTTP
pero el socket falla, o si falta confirmar la suscripción, hay respaldo
cada 15 s por canal afectado. Al confirmarse, se cancela. Si el teléfono
está sin red, se retoma la actividad al recuperarla. El intervalo de 15 s
es la frecuencia del ciclo, no una cantidad fija de solicitudes.
Los 100 canales caben en un solo socket. Hasta 99 se asignan a Social,
uno a Mercado Pago y las salas visibles excedentes usan HTTP.

En el Panel o Estadísticas, tener una deuda sin cerrar no mantiene el socket
ni ese respaldo. En una sala abierta y confirmada, el servidor envía un
`ping` cada 25 s y revisa en memoria si falta una confirmación. Ese latido
no descarga el historial. Puede originar una recuperación si faltan datos.
Las lecturas de entrada, reanudación, escritura y recuperación y los trabajos
programados del proveedor se cuentan por separado.

### Etapa 9 · Descarga incremental de Mercado Pago

**16/12/2026.** Implementada y probada localmente en ambos repositorios.
Se mantienen las tareas del proveedor y el seguimiento de la etapa 8. Esta
etapa reduce la cantidad de información que la app vuelve a pedir a la API
de AHRE cada vez que se sincroniza. No se extendió ningún temporizador.

#### Antes y después

Se ejecutó cinco veces el [comparador](../scripts/performanceBaseline.mjs)
con el código de la etapa 8 y cinco veces con el código final de la etapa 9.
Los conteos coincidieron en cada serie. El cliente y SQLite se ejecutaron
con HTTP simulado, sin una vista provisional ni decisiones pendientes.
El árbol local de la etapa 8 no tenía un commit propio. El comparador
también mantiene la referencia Git original de la etapa 3.

| Escenario | Filas transferidas antes → después | Páginas de operaciones | HTTP total del ciclo | Llamadas SQLite |
| --- | ---: | ---: | ---: | ---: |
| Primera copia de 20.000 | 20.000 → 20.000 | 100 → 100 | 103 → 103 | 47 → 49 |
| Repetición sin cambios | 20.000 → 0 | 100 → 0 | 103 → 3 | 45 → 43 |
| Tres altas sobre 20.000 | 20.003 → 3 | 101 → 1 | 104 → 4 | 45 → 47 |

Las tres llamadas comunes son estado de Mercado Pago, última página de
avisos y preferencias. Las 50 tarjetas visibles corresponden a la interfaz.
El servidor entrega hasta 200 operaciones o bajas por página.

La [prueba de integración](../tests/onlineIntegration.test.ts) usó la API
compilada de la rama, HTTP local, MySQL 8.4.3 temporal y SQLite en memoria.
Se sembraron pagos sintéticos. Para reproducir la descarga anterior se
omitió `revisionMp` del estado recibido por la app. Se midió el tamaño UTF-8
del JSON de las páginas de operaciones, sin cabeceras, compresión, TLS ni
otras rutas. Se comparó cada campo ordenando por ID.

| Escenario | Bytes con descarga completa anterior | Bytes con la etapa 9 | Resultado local |
| --- | ---: | ---: | --- |
| Primera copia | 8.143.796 | 8.147.796 | 20.000 pagos. Los metadatos suman 4.000 bytes |
| Sin cambios | 8.143.796 | 0 | Se conservan los 20.000 |
| Tres altas con IDs menores a los anteriores | 8.145.052 | 1.292 | 20.003 iguales a la copia completa |
| 200 ediciones y una baja | 8.144.444 | 81.363 | 20.002 iguales. La segunda página traía solo la baja |

La reconstrucción de 20.003 pagos con el contrato nuevo usó 101 páginas
y 8.149.092 bytes. La reducción del 99,984 % con tres altas se refiere a
esos cuerpos JSON. Los valores dependen del contenido de cada pago.

#### Qué cambió y cómo recuperarse

1. **Servidor.** En SERVER-AHRE, `backend/src/integrations/schema.ts`
   incorpora `revision_mp` e índice por usuario, cuenta, revisión y pago.
   Las filas anteriores parten de cero. `mercadoPago.ts`, `settlementWorker.ts`
   y `backend/src/database.ts` marcan altas, cambios, identificación,
   decisiones y correcciones de sentido manual dentro de la transacción.
   Se aprovecha el bloqueo por usuario que ya usaban API y worker.
2. **Contrato.** `backend/src/integrations/operationChanges.ts` devuelve la
   última versión de cada pago modificado y los IDs que dejaron de ser
   visibles. Una cancelación o devolución puede retirar un pendiente.
   Un pago registrado puede seguir visible para revisión. Quitar una tarjeta
   no elimina el movimiento financiero. El número de evento WebSocket y la
   revisión de operaciones cumplen funciones distintas.
3. **App.** Se retiró de [integrationSync.ts](../src/integrations/integrationSync.ts)
   el bucle que siempre recorría todas las páginas. El [lector de cambios](../src/mercadoPago/operationChanges.ts)
   compara la revisión local con `revisionMp`. Si coinciden, omite las páginas
   definitivas. Si avanzó, pide por ejemplo
   `/mercado-pago/operaciones?version=v1&hasta=14&cambiosDesde=12&desde=`.
   Aplica por ID, respeta las decisiones en cola y guarda `mp:operaciones`
   y `mp:cursor` en una transacción SQLite. La lista sigue ordenándose por
   fecha para mostrarla. Las vistas previas se leen aparte y son reversibles.
4. **Recuperación.** Si la versión o el corte cambian entre páginas,
   la API responde `reiniciar`. Se descarta el lote parcial y se reintenta
   una vez con el estado actualizado. Si vuelve a cambiar, queda pendiente
   la siguiente sincronización. Un vínculo nuevo, una copia ausente, una
   revisión que retrocede o una API sin revisiones exigen descarga completa.
   [Desvincular](../src/mercadoPago/mercadoPagoService.ts) limpia el cursor.

**Pruebas y límites.** Las [pruebas de recuperación](../tests/mercadoPagoChanges.test.ts)
cubren el corte en la segunda página, el fallo de escritura en SQLite,
la reconstrucción, una vista previa que desaparece y una decisión local
tomada durante la descarga. En SERVER-AHRE, `backend/tests/api.test.ts`
ejercita el worker con respuestas de proveedor simuladas, devolución,
cancelación, corrección, decisión repetida y conciliación.
Pasaron las 668 pruebas de APP-AHRE y las 134 de SERVER-AHRE, sin fallos
ni omisiones. TypeScript pasó en la app, herramientas y servidor. La
[guía de medición](configuracion/pruebas-optimizacion.md) incluye los
comandos para repetir la comparación.

Sin cambios ni vista previa se evita leer y reescribir el historial en el
paso de aplicación. Con tres altas todavía se procesa y guarda el JSON
completo en SQLite. La etapa 10 deberá medir ese costo. La vista previa
y las consultas al proveedor continúan por separado. Falta medir en Android,
con el proveedor real, concurrencia y tráfico efectivo en producción.
No se compiló APK ni se desplegó. Para habilitar el cambio hay que actualizar
API y worker juntos, preparar el índice MySQL y usar la app nueva.
Un worker anterior puede escribir sin avanzar la revisión.

### Etapa 10 · SQLite, listas y gráficos

**16/12/2026.** Implementación local en APP-AHRE. La prueba usó Node 24,
SQLite en memoria y el adaptador de pruebas. Los tiempos son medianas
de cinco repeticiones por escenario en esta PC. La primera serie se registró
sobre el árbol de la etapa 9 antes de modificarlo. Las comparaciones de
lectura, reemplazo y almacenamiento de índices ejecutan los dos formatos
sobre los mismos datos. Ver [cómo repetir las mediciones](configuracion/pruebas-optimizacion.md#sqlite-listas-y-gráficos-de-la-etapa-10)
y el [script](../scripts/storageBaseline.mjs). Son tiempos de servicios y
pruebas locales. Falta medir el tiempo visible en Android.

#### Estadísticas e historial

| Escenario | Etapa 9 | Etapa 10 | Comprobación |
| --- | ---: | ---: | --- |
| Cambiar 10 veces el período del resumen | 40,43 ms | 6,84 ms | 20 → 10 agrupaciones SQL |
| Cambiar 10 veces el período de columnas | 43,19 ms | 29,90 ms | 20 → 10 agrupaciones SQL |
| Recorrer 7.000 movimientos del mes | 95,58 ms | 23,89 ms | Las mismas 140 páginas de 50, sin repetir IDs |

- **Gráficos.** El [servicio](../src/statistics/statisticsService.ts)
  consultaba las dos agrupaciones en cada cambio. Ahora conserva el último
  resultado de cada gráfico por usuario, tipo, filtros comunes, período y
  agrupación. En cada serie de diez cambios el total de llamadas al adaptador
  bajó de 40 a 30. Las restantes incluyen la lectura de sesión.
  [Estadísticas](../src/screens/StatisticsScreen.tsx) renueva la consulta al
  recuperar el foco y mantiene el gráfico sin cambios mientras se actualiza
  el otro. Los filtros comunes vuelven a consultar ambos. El mes de prueba
  conservó los 3.500 ingresos del depósito en el resumen. El límite de 50
  se aplica únicamente a las páginas de tarjetas.
- **Paginación.** El [repositorio](../src/database/repositories/movementsRepository.ts)
  reemplazó la comparación de fechas con `OR` por
  `(m.fecha_hora, m.id) < (?, ?)`. Los índices del
  [esquema inicial](../src/database/migrations/001_initialSchema.ts)
  terminan en fecha e ID descendentes. Antes, `EXPLAIN QUERY PLAN` mostraba
  `USE TEMP B-TREE FOR LAST TERM OF ORDER BY`. Ahora el plan del depósito
  incluye `(fecha_hora,id)<(?,?)` en el índice y desaparece ese ordenamiento
  auxiliar. Hubo 560 llamadas al adaptador en ambas pasadas.
- **Espacio.** Los cuatro índices por depósito, fecha general, categoría
  y tipo ocuparon 2.174.976 → 4.722.688 bytes en copias equivalentes de
  10.000 movimientos. Son 2.547.712 bytes adicionales en esta muestra.
  Depende del tamaño de los identificadores. Falta medir el costo de
  mantenerlos al insertar en Android. No se incluyó una migración de
  transición. Las bases ya creadas conservan los índices anteriores.
  La comparación corresponde a bases nuevas y no requiere borrar datos reales.

#### Tarjetas al recorrer la lista

La [ventana de historial](../src/movements/useHistoryWindow.tsx) conserva
la altura medida de cada bloque de diez tarjetas. Retira las tarjetas
lejanas y vuelve a crearlas al aproximarse. Mantiene una pantalla de margen
a cada lado, el desplazamiento existente, encabezados por mes, selección y
botón de carga automática o manual. Se aplica en Movimientos, el detalle
de depósito, el detalle de categoría y Mercado Pago. Los pagos se ordenan
una vez al cambiar los datos o el filtro.

| Detalle de categoría con 5.000 filas ya cargadas | Antes | Ahora |
| --- | ---: | ---: |
| Antes de recibir medidas | 5.000 | 5.000 |
| Inicio tras medir | 5.000 | 20 |
| Mitad | 5.000 | 30 |
| Final | 5.000 | 20 |
| Regreso al inicio | 5.000 | 20 |

Se inyectaron las filas juntas para aislar la representación de las
tarjetas. La aplicación normalmente empieza con 50. Se contó el árbol
de componentes simulado con una vista de 600 puntos y bloques de 800.
El resultado depende de la altura y la posición. Siguen en memoria los
datos ya paginados y los contenedores de los bloques. La prueba de
[Mercado Pago](../tests/mercadoPagoPagination.test.ts) verifica que al volver
siga marcada la operación seleccionada. Quedan pendientes memoria, fluidez,
cambio de tamaño de fuente y desplazamiento rápido en un teléfono.

#### Mercado Pago en SQLite

En la etapa 9 se optimizó la transferencia desde la API. La app todavía
leía y reescribía un arreglo completo. Ahora el [almacenamiento](../src/mercadoPago/operationStore.ts)
usa una clave por pago dentro de `integraciones_locales`. Al confirmar
un lote se restan los valores anteriores de los IDs afectados y se suman
los nuevos. Las filas, conteos y cursor se guardan juntos. Se mantienen
las decisiones locales, las vistas previas y la lectura del formato anterior.
La primera sincronización de una copia antigua vuelve a descargar el
historial para reconstruirlo. Un fallo previo al guardado conserva la copia.

| Escenario local | Antes | Ahora |
| --- | ---: | ---: |
| Tres altas sobre 20.000 pagos, JSON escrito en filas de pagos | 8.141.222 bytes | 1.218 bytes |
| Sincronización con tres altas, HTTP simulado | 29,46 ms | 0,68 ms |
| Consultar el resumen de 20.015 pagos | 13,23 ms | 0,05 ms |
| Leer las 20.015 operaciones completas | 12,27 ms | 38,59 ms |
| Reemplazar las 20.015 operaciones completas | 11,64 ms | 49,86 ms |

La primera fila compara la primera tanda de tres altas. Se repitieron cinco
tandas, hasta 20.015 registros. Los triggers de medición contaron el JSON
de los pagos. Se excluyen el cursor, conteos auxiliares, páginas e historial
de escritura de SQLite. Las llamadas del escenario de tres altas subieron
de 46 a 48. La lectura integral pasó de una a dos y la reconstrucción de
7 a 110, con inserciones de hasta 200 filas por llamada. Los tiempos de
resumen comparan la lectura del arreglo anterior y los conteos nuevos a
través del servicio actual. En la etapa 10 se leían todas las operaciones
al abrir los resultados y para ciertas decisiones. La etapa 11 cambia la apertura. El Panel, el detalle
del depósito y los recordatorios consultan el resumen o estado por separado.

El [comparador de red](../scripts/performanceBaseline.mjs) sigue dando
100, 0 y 1 páginas de operaciones para la copia inicial, la repetición sin
cambios y tres altas. Los cambios de esta etapa son locales a la app.
No se cambió el protocolo ni se ajustaron temporizadores.

**Validación.** Pasaron las 671 pruebas de APP-AHRE, con 0 errores y
0 omisiones. TypeScript pasó en la app y las herramientas. Se usaron la API
local de la etapa 9 y MySQL 8.4.3 temporal en loopback. Se verificaron
filtros, paginación con empates, recuperación ante fallos, lectura de la
copia anterior y decisiones locales. Al terminar se cerró la instancia temporal.
No se compiló APK ni se modificó el servidor de producción.

### Etapa 11 · Acceso, Panel y revisión de Mercado Pago

**20/12/2026.** Implementación local en APP-AHRE. Se separan los tiempos
programados, las comprobaciones de comportamiento y las mediciones de
SQLite. No se midió el arranque de una APK en un teléfono.

#### Ingreso y actualización del Panel

| Comprobación | Antes | Ahora |
| --- | --- | --- |
| Espera mínima programada después de una huella válida | 1.500 ms de barra y 150 ms al final | 0 ms |
| Actualización artificial del porcentaje | Cada 30 ms | Eliminada |
| Animación final del deslizador, previa a la huella | 450 ms | 450 ms normales o 0 con movimiento reducido |
| Primera lectura financiera | Al tomar el foco del Panel | Empieza antes de navegar y se reutiliza una vez |
| Error al recargar la misma cuenta | El saldo pasaba a «—» y se ocultaba la comparación | Mantiene saldo, comparación y listas. Muestra última lectura local y «Reintentar» |
| Error de una acción en Mercado Pago | Aviso y alerta modal para el mismo error | Un aviso. Los errores de actualización se muestran en la vista |

En [Inicio](../src/screens/HomeScreen.tsx) se eliminaron
`DURACION_MINIMA_CARGA_MS`, la barra con porcentaje, el intervalo y la
espera final. Tras la huella se vuelve a comprobar la sesión. Si la cuenta
sigue siendo la misma, [prepararPanel](../src/dashboard/dashboardData.ts)
inicia la lectura de privacidad, depósitos, cinco movimientos y cierre
anterior. La navegación puede avanzar mientras se prepara esa información.
El [Panel](../src/screens/DashboardScreen.tsx) confirma su sesión y consume
esa preparación una sola vez. El resumen de Mercado Pago sigue separado.
La consulta y el dibujo de la pantalla llevan tiempo. El cero de la tabla
solo corresponde a la demora impuesta por el código.

La [prueba de acceso](../tests/socialFlowPlan.test.ts) llega al Panel sin
avanzar el reloj simulado. También cubre cancelación, ausencia de sensor,
cambio de cuenta y segundo plano durante la comprobación. En la
[prueba del Panel](../tests/dashboardLoading.test.ts) se leyó una vez la
lista de depósitos entre preparación y primer foco. Al forzar un fallo
posterior, se conservaron $ 1.200 y el movimiento de prueba. Dos toques
en «Reintentar» iniciaron una sola lectura adicional. Al cambiar de cuenta,
se retiraron los datos y se descartó un resumen tardío.

#### Apertura de Mercado Pago

Se midió desde la petición local de estado, movimientos y borradores hasta
obtener los primeros 50 IDs ordenados y el contador completo. El escenario
tiene 20.015 pagos pendientes con la misma fecha, sin borradores. Se usó
Node 24.22.3 y SQLite en memoria en esta PC. Se descartó una pasada de
calentamiento y se tomó la mediana de cinco por variante.

| Medición local | Lectura completa sin el índice nuevo | Vista inicial con índice |
| --- | ---: | ---: |
| Operaciones entregadas a JavaScript | 20.015 | 50 |
| Pendientes indicados | 20.015 | 20.015 |
| Llamadas SQL para la apertura | 8 | 7 |
| Preparación de la primera página | 48,77 ms | 0,27 ms |
| Reemplazo completo de la copia de 20.015 pagos | 51,43 ms | 97,76 ms |

La referencia tomada antes de editar la aplicación dio **47,29 ms** para la
apertura completa. La tabla compara en la misma ejecución el recorrido
anterior (`cargarMercadoPago` y `cargarBorradoresMp`) y
[`cargarVistaMp`](../src/mercadoPago/mercadoPagoService.ts).
La etapa 10 midió la lectura completa de las operaciones por separado.
No incluye el mismo trabajo que esta prueba de apertura.

- [SQLite](../src/database/migrations/001_initialSchema.ts) indexa el
  usuario, el filtro visible, la fecha y la clave del pago. El plan de
  consulta usa `integraciones_revision_mp` y evita el ordenamiento temporal.
  El índice se crea en bases nuevas de desarrollo. Las existentes pueden
  necesitar ordenar el historial en SQLite. Las copias antiguas en un solo
  arreglo todavía requieren deserializarlo hasta su reconstrucción.
- [La consulta](../src/mercadoPago/operationStore.ts) devuelve hasta 50
  operaciones **por filtro con resultados**. Con los tres filtros poblados
  puede entregar 150. Los conteos abarcan todo el historial y se mantienen
  en la transacción de cada cambio. Los borradores se buscan por ID.
- [La pantalla](../src/screens/MercadoPagoScreen.tsx) muestra hasta 50
  tarjetas más al bajar. Amplía el bloque local del filtro activo cuando
  hace falta y vuelve a leer los bloques solicitados. La selección en lote
  puede seguir leyendo hasta reunir 500 elegibles o agotar el filtro.
  Si un alta desplaza una fila marcada, se comprueba por ID. Cambiar de
  filtro cancela la selección y vuelve a las primeras 50 tarjetas.
- **Costo de escritura.** Mantener el índice agregó 46,33 ms al reemplazo
  total en la comparación. Se usó el mismo escritor en ambas variantes,
  con y sin el índice. Es una reconstrucción completa de la copia local.
  La descarga incremental sigue escribiendo los pagos modificados.
  Se conserva la lectura completa para operaciones que la necesitan.

Se repitió además el [comparador de la etapa 10](../scripts/storageBaseline.mjs)
para separar la apertura del trabajo de sincronización. Las siguientes
medianas corresponden a ejecuciones distintas en esta PC. Una diferencia
pequeña entre sesiones puede deberse a la variabilidad del equipo.

| Control de SQLite | Etapa 10 registrada | Etapa 11 |
| --- | ---: | ---: |
| Tres altas sobre 20.000 pagos con HTTP simulado | 0,68 ms | 0,77 ms |
| Llamadas SQL en esa actualización | 48 | 48 |
| JSON de filas de pagos escrito por tres altas | 1.218 bytes | 1.218 bytes |
| Consulta del resumen | 0,05 ms | 0,05 ms |
| Lectura completa de las 20.015 operaciones | 38,59 ms | 41,02 ms |
| Reemplazo completo de la copia | 49,86 ms | 98,99 ms |

Los bytes de JSON excluyen el espacio del índice y del diario de SQLite.
La mejora de apertura viene de evitar la lectura completa. El costo de
procesar todas las operaciones sigue siendo relevante para la etapa 12.

Las [pruebas de pantalla](../tests/mercadoPagoPagination.test.ts) comprueban
el desplazamiento sin llamadas al proveedor, el cambio de filtro, el
reintento tras un fallo y la selección de 500 entre 570 filas cuando las
primeras 60 requieren revisión. Las [pruebas de SQLite](../tests/mercadoPagoOffline.test.ts)
incluyen empates entre zonas horarias, duplicados, borradores, conteos
anteriores y pagos desplazados. El mensaje «Última lectura local» indica
la hora de lectura de la copia del teléfono. No certifica la fecha de
sincronización con el proveedor.

[Comparador reproducible](../scripts/experienceBaseline.mjs) ·
[Pasos de medición](configuracion/pruebas-optimizacion.md#etapa-11--acceso-y-revisión-de-mercado-pago).

#### Validación y límites

Pasaron las **679 pruebas de APP-AHRE**, con 0 fallos y 0 omisiones en
165,09 s. También pasaron TypeScript para app y herramientas y la prueba
específica del doble toque en el Panel. Se usaron la API local y MySQL
8.4.3 temporal en loopback. Tras la prueba se cerró y eliminó la instancia
temporal. El esquema inicial se verificó de forma autocontenida.

La [prueba de la barra inferior](../tests/quickActions.test.ts) ejercitó
toque, arrastre, cancelación y Atrás en tema claro y oscuro, con y sin
movimiento reducido. Se probaron los cuatro casos con primitivas simuladas.
ADB no detectó teléfonos conectados y no había emulador instalado.
Faltan latencia hasta el saldo visible, cuadros perdidos, memoria y fluidez
en un Android de gama baja. No se compiló APK ni se modificó producción.

### Etapa 12 · Validación final

Esta sección conserva el diagnóstico inicial. Para el estado actual, ver
[las tres correcciones y sus costos](#correcciones-posteriores-a-la-etapa-12).

**21/12/2026 · Laboratorio local.** La app dejó de repetir consultas en los
escenarios de reposo estudiados. El servidor local sostuvo 1.000 sockets
suscritos y entregó una ráfaga completa. Hay dos límites relevantes para
producción. La instancia rechaza nuevas conexiones al llegar a su tope
configurado y el resumen de un depósito grande sigue recorriendo el historial.
La verificación física en Android y la capacidad del VPS siguen abiertas.

#### Qué se comparó

- APP-AHRE `a6a8cd0` y SERVER-AHRE `39c09bc` frente al contenido local de
  `codex/rendimiento-e-infraestructura`. Los cambios están en los árboles de
  trabajo. La revisión Android 22 sigue publicada. La etapa 12 añade ensayos
  y documentación, sin cambiar el comportamiento de la app ni del servidor.
- Node 24.22.3 en Windows, SQLite en memoria, MySQL 8.4.3 temporal en
  127.0.0.1 con `innodb_flush_log_at_trx_commit=2` y binlog desactivado.
  Datos sintéticos. El tráfico de carga se limitó a una API efímera local.
  [Guía de reproducción](configuracion/pruebas-optimizacion.md#etapa-12--comparación-final).
- Se aprobaron **679 de 679 pruebas de APP-AHRE** en 143,14 s y **134 de
  134 del backend** en 76,04 s. Sin fallos ni omisiones. TypeScript pasó en
  la app, sus herramientas, el backend y sus pruebas. No se comparan tiempos
  de suites de distinto tamaño. Las 49 omisiones iniciales de la app por
  falta de MySQL se resolvieron al habilitar el entorno aislado.
- La referencia se volvió a ejecutar donde se indica. Los tiempos históricos
  de gráficos y del recorrido de 7.000 filas corresponden a la etapa 9.
  El período del generador en esos ensayos depende del día de ejecución.
  La espera tras la huella se obtuvo del código y del reloj simulado.

#### Resumen de las doce etapas

| Etapa | Antes | Resultado verificado y cambio |
| --- | --- | --- |
| 1 · Dominio | El diagnóstico estaba repartido entre repositorios | Se documentó NIC → Cloudflare → IONOS → Nginx → API. La verificación externa se repitió sin cambiar DNS. |
| 2 · Listas | 322 registros de Sueldo al entrar | 50 iniciales, seis páginas de 50 y una de 22. Desplazamiento automático en Estadísticas y Mercado Pago con botón alternativo. |
| 3 · Referencia | El ensayo intermedio aún hacía 60 sondas y 380 HTTP de Social en diez minutos | Se fijaron escenarios y versiones. En la rama final ambos contadores dieron cero en cinco pasadas. El cambio de intervalo intermedio por sí solo retrasaba la detección del corte. |
| 4 · Conectividad | 120 sondas en diez minutos en la versión de referencia | 0. Señales de Android y respuestas reales del transporte. Se conserva el estado HTTP y el manejo de reintentos. |
| 5 · Sincronización privada | 30 HTTP periódicos con cuenta al día y 64 lecturas SQLite al montar cuatro indicadores | 0 HTTP periódicos y 4 lecturas. El programador responde a eventos y los indicadores comparten el contador. |
| 6 · Integraciones | 400 ciclos, 433 lecturas de claves y 99 HTTP en reposo | 0 en cada contador. Enlaces, avisos, sesión y primer plano disparan el trabajo. |
| 7 · Servidor | 120 lecturas del diario por minuto e instancia | 0 en reposo. El commit activa el despacho por canal. Hay recuperación por cursor y confirmaciones. |
| 8 · WebSocket | 1 socket personal, 2 con Social y progreso de Mercado Pago | 0 personal y 1 compartido mientras se usa la función. Se confirma el evento después de persistirlo. |
| 9 · Mercado Pago | 101 páginas para recibir tres altas sobre 20.000 | 1 página. API y worker identifican altas, ediciones y bajas por revisión. |
| 10 · SQLite | 20 agrupaciones SQL por diez cambios de período y 5.000 tarjetas montadas | 10 agrupaciones y 20 a 30 tarjetas tras medir la ventana. Índices con desempate por ID, cursor y escrituras por pago. |
| 11 · Ingreso y continuidad | 1.650 ms de espera artificial y 20.015 pagos para preparar la revisión | 0 ms de espera impuesta. Se prepara el Panel al navegar y se leen hasta 50 pagos por filtro al abrir. Una lectura fallida conserva los datos válidos de la misma cuenta. |
| 12 · Validación | Estimaciones de demanda y un depósito de 10.000 movimientos | Se compararon cuatro volúmenes hasta 500.000 filas y se verificaron tres escalones hasta 1.000 clientes WebSocket. |

**Infraestructura.** La consulta de solo lectura en Cloudflare confirmó
el registro A de `ahre.com.ar` hacia `66.179.251.151`, TTL automático y
proxy desactivado. El DNS público devolvió los NS `mimi` y `vin` de Cloudflare.
La raíz HTTP redirigió con 301 a HTTPS. Respondieron 200
[estado de la API](https://ahre.com.ar/api/v1/health) (disponible, protocolo
3, reglas 2), [catálogo](https://ahre.com.ar/downloads/latest.json)
(0.9.6, Android 22), [descargas](https://ahre.com.ar/descargas/) y
[asociación Android](https://ahre.com.ar/.well-known/assetlinks.json).
Estas consultas externas no determinan qué commit corre en el VPS.

#### Tráfico y reposo

Cinco ejecuciones del [comparador de la app](../scripts/performanceBaseline.mjs)
dieron el mismo JSON. Cada reposo dura diez minutos virtuales con transporte
simulado. Se ejecutan controladores por separado. **No se suman las filas**
para estimar una sesión real. Un cero en reposo excluye apertura, acciones,
reanudación, recuperación, tareas de fondo y latidos.

| Escenario | HTTP antes → ahora | Llamadas al adaptador SQLite antes → ahora |
| --- | ---: | ---: |
| Conectividad aislada | 120 → 0 | 600 → 0 |
| Sincronización privada al día | 30 → 0 | 320 → 0 |
| Reanudar sincronización privada sin cambios | 3 → 2 | 32 → 27 |
| Integraciones en reposo | 99 → 0 | 2.677 → 0 |
| Guardar preferencias desde la pantalla | 4 → 1 | 159 → 51 |
| Social de cuenta personal, apertura | 20 → 14 | 234 → 191 |
| Social de cuenta personal, reposo | 160 → 0 | 2.230 → 0 |
| Social, 10 salas y 5 deudas, apertura | 62 → 22 | 668 → 293 |
| Social, mismos 16 canales confirmados, reposo | 860 → 0 | 6.430 → 0 |
| Aviso de una sala | 38 → 2 | 368 → 44 |
| Repetición del mismo aviso | 16 → 0 | 94 → 0 |

De los 860 HTTP originales, 640 consultaban eventos y 100 pedían detalles
de sala. Un cambio real ahora pide el canal afectado y su sala. Se confirmó
un evento y la repetición no volvió a aplicarlo. También desaparecieron las
40 comprobaciones periódicas de progreso de Mercado Pago con socket sano.
Al salir de la función quedaron 0 sockets frente a 1. Una deuda inactiva
puede seguir abierta sin mantener una conexión.

Se conservan el latido de 25 s y la recuperación HTTP si faltan confirmaciones,
si el transporte falla o si el servidor usa el contrato anterior. La prueba
de integración omitió deliberadamente un aviso con el socket abierto,
recuperó la sala por el latido y confirmó después de guardarla. También
pasaron los casos de corte, reanudación y respuesta perdida sin duplicar
movimientos. La latencia del aviso del sistema Android sigue sin medirse.

#### Mercado Pago, gráficos y acceso

La [integración real de la app](../tests/onlineIntegration.test.ts)
comparó el contrato sin revisión y el incremental con HTTP, MySQL y SQLite
locales. Los bytes corresponden al JSON de operaciones sin comprimir.
El resto de rutas se cuenta en el ensayo de transporte simulado.

| Estado del historial | Páginas antes → ahora | Bytes antes → ahora |
| --- | ---: | ---: |
| Inicial, 20.000 pagos | 100 → 100 | 8.143.796 → 8.147.796 |
| Sin cambios | 100 → 0 | 8.143.796 → 0 |
| Tres altas | 101 → 1 | 8.145.052 → 1.292 |
| 200 cambios y una baja | 101 → 2 | 8.144.444 → 81.363 |

El resultado de las tres altas conservó los 20.003 pagos y el de la baja,
20.002, comparados campo por campo. Sin cambios quedan 3 solicitudes HTTP de
estado, avisos y preferencias frente a 103. Con tres altas bajaron de 104 a
4. La primera sincronización sigue haciendo 103 HTTP y pasó de 47 a 154
llamadas SQLite. Si se reconstruye la copia de 20.003, se descargan
8.149.092 bytes en 101 páginas.

| Trabajo local | Antes | Etapa 12 |
| --- | ---: | ---: |
| Cambiar diez veces el período del resumen, referencia etapa 9 | 40,43 ms | 7,79 ms |
| Cambiar diez veces el período de columnas, referencia etapa 9 | 43,19 ms | 32,16 ms |
| Recorrer 7.000 registros en 140 páginas, referencia etapa 9 | 95,58 ms | 25,21 ms |
| JSON escrito en las filas de tres altas, referencia etapa 9 | 8.141.222 bytes | 1.218 bytes |
| Tres altas con HTTP simulado, referencia etapa 9 | 29,46 ms | 0,87 ms |
| Leer el resumen de 20.015 pagos, arreglo frente a conteos | 13,08 ms | 0,08 ms |
| Leer los 20.015 pagos, arreglo frente a filas individuales | 12,26 ms | 37,01 ms |
| Reemplazar los 20.015 pagos, arreglo frente a filas individuales | 11,26 ms | 113,51 ms |
| Preparar los primeros 50 pagos, lectura completa frente a vista indexada | 48,05 ms | 0,25 ms |
| Reemplazar las mismas filas individuales, sin índice de revisión y con él | 49,61 ms | 96,92 ms |

Las filas de tiempos son medianas de cinco mediciones. El
[ensayo de almacenamiento](../scripts/storageBaseline.mjs) contrasta formatos.
El [ensayo de apertura](../scripts/experienceBaseline.mjs) aísla el efecto
del índice de revisión en la escritura. Son comparaciones distintas. Una
copia inicial o reconstrucción consume más trabajo. Hay que medir este
costo en el teléfono antes de publicar. La prueba de apertura usó un solo
filtro poblado. Con tres puede cargar hasta 150 operaciones.

Estadísticas conservó los 322 IDs de Sueldo y el total de **45.553.890**
del mes filtrado. La ventana simulada empezó con 5.000 tarjetas antes de
medirse y pasó por 20, 30, 20 y 20 en inicio, mitad, final y regreso.
En Inicio se eliminó la espera programada tras la huella. El gesto previo
mantiene 450 ms o 0 con movimiento reducido. Un doble toque de reintento
produjo una sola lectura. La cancelación, el cambio de cuenta, el menú,
Atrás y ambos temas se comprobaron mediante simulación.

#### Historial de 10.000 a 500.000 movimientos

El [ensayo de volumen](../scripts/historyScale.mjs) comparó las dos versiones
con el mismo generador y el reloj fijo. El 70 % del historial corresponde al
mes consultado. Las filas muestran la mediana de cinco mediciones en ms,
después de una de calentamiento. El detalle del depósito, la primera página
y la última se miden por separado. Para la última se conoce el cursor de
la página anterior. Se verificaron los 50 IDs contra una consulta de control.

| Movimientos | Detalle antes → ahora | Primera página antes → ahora | Última página antes → ahora | Peor detalle antes → ahora |
| ---: | ---: | ---: | ---: | ---: |
| 10.000 | 3,65 → 4,41 | 0,30 → 0,22 | 1,38 → 0,17 | 4,18 → 4,96 |
| 50.000 | 19,25 → 22,59 | 0,24 → 0,27 | 6,99 → 0,33 | 22,64 → 24,07 |
| 100.000 | 42,20 → 55,29 | 0,35 → 0,33 | 14,62 → 0,26 | 43,13 → 57,17 |
| 500.000 | 400,87 → 474,10 | 0,34 → 0,29 | 153,44 → 0,30 | 411,86 → 496,88 |

| Historial | Páginas SQLite en MiB antes → ahora | Pico RSS del proceso en MiB antes → ahora | Filas del mes recorridas en la rama | Tiempo del recorrido |
| ---: | ---: | ---: | ---: | ---: |
| 10.000 | 15,32 → 18,20 | 255,53 → 278,75 | 7.000 | 31,13 ms |
| 50.000 | 72,36 → 86,11 | 417,56 → 416,01 | 35.000 | 197,11 ms |
| 100.000 | 144,13 → 171,65 | 488,65 → 535,51 | 70.000 | 402,51 ms |
| 500.000 | 720,29 → 861,07 | 1.205,07 → 1.368,62 | 350.000 | 1.937,85 ms |

En ambas versiones hubo siete llamadas al adaptador para el detalle y
cuatro por página. La rama recorrió cada mes una vez con orden estricto,
sin duplicados, verificando la suma de importes y la página vacía final.
El caso más grande recorrió 7.000 páginas y realizó 28.000 llamadas al
adaptador antes de comprobar el final. Los tiempos incluyen la verificación
de las filas. El pico RSS incluye Node, SQLite en memoria, el generador y
el recorrido adicional de la rama nueva. Hubo otras pruebas en esta PC
durante parte del ensayo. Estos valores no permiten calcular la RAM del móvil.

**Regresión que queda abierta.** La última página grande mejoró con el
cursor, pero el detalle fue más lento en las cuatro escalas. En 500.000
filas aumentó 73,23 ms y la base ocupó 140,78 MiB adicionales.
[`consultarResumenDeposito`](../src/database/repositories/movementsRepository.ts)
cuenta los movimientos, calcula el impacto del mes y consulta categorías
distintas sobre el depósito. Estas consultas siguen dependiendo del volumen.
La medición compara árboles completos y no aísla el efecto de cada índice.
La prioridad siguiente es medir esas consultas por separado y evaluar
resúmenes mantenidos en cada transacción, con controles de saldo, anulaciones,
transferencias y reconstrucción. En esta etapa se conservó el cálculo actual.

#### Entrega de eventos y carga de WebSocket

**Un suscriptor.** El [ensayo de eventos](../scripts/serverEventsBaseline.mjs)
usó el mismo programa del backend en las dos versiones. El conteo acelera
los intervalos. La latencia se mide con reloj real desde el inicio de la
transacción hasta recibir el mensaje por loopback. Cinco ejecuciones
alternadas por versión, diez eventos medidos por ejecución y un calentamiento
descartado. Se recibieron los 50 eventos de cada versión.

| Prueba | Servidor anterior | Servidor local |
| --- | ---: | ---: |
| Lecturas del diario en 60 s sin clientes | 120 | 0 |
| Lecturas en 60 s con Social, o Social y Mercado Pago | 120 | 0 |
| Lecturas de primera suscripción | 1 | 2 |
| Sentencias al emitir tres eventos del mismo canal | 8 | 6 |
| Mediana de entrega | 269,73 ms | 1,65 ms |
| Percentil 95 | 493,61 ms | 2,10 ms |
| Mínimo a máximo | 46,35 a 494,82 ms | 0,91 a 2,21 ms |

El barrido de 500 ms era compartido por instancia. Ahorrar 120 lecturas
por minuto no se multiplica por el número de usuarios. En la ráfaga de
tres eventos, las escrituras pasaron de 3 a 4 y las lecturas de 5 a 2.

**Escalones de carga.** El [ensayo de sockets](../scripts/socketScale.mjs)
levantó una sola instancia local del backend nuevo. Las sesiones y tickets
se prepararon con datos sintéticos. Cada cliente mantuvo dos suscripciones,
una de usuario y una de sala. Se agregaron conexiones en grupos de 25,
se observaron 26 segundos de reposo por escalón y se emitió un evento por
sala de diez integrantes en transacciones concurrentes. Cada escalón se
ejecutó una vez. Los clientes y la API corrieron en procesos separados.

| Sockets abiertos | Salas | Clientes con latido | Entregas correctas | Mediana | p95 | Máximo | Errores / duplicados |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 10 | 100 | 100/100 | 14,46 ms | 23,03 ms | 23,25 ms | 0 / 0 |
| 500 | 50 | 500 | 500/500 | 27,30 ms | 44,14 ms | 45,09 ms | 0 / 0 |
| 1.000 | 100 | 1.000 | 1.000/1.000 | 46,85 ms | 77,55 ms | 79,38 ms | 0 / 0 |

| Sockets | RSS de la API | Conexiones MySQL de la API | SQL en reposo | SQL por ráfaga | CPU de API en reposo / ráfaga |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 71,62 MiB | 10 | 0 | 230 | 16 / 31 ms |
| 500 | 87,71 MiB | 10 | 0 | 1.150 | 16 / 47 ms |
| 1.000 | 93,78 MiB | 10 | 0 | 2.300 | 32 / 93 ms |

El p95 es el tiempo en el que ya había llegado el 95 % de los mensajes.
Se mide el aviso desde el inicio de cada transacción. Faltan la lectura
HTTP posterior, la aplicación del cambio y el dibujo en el teléfono.
El RSS es una muestra del proceso de API al final del reposo. La CPU suma
milisegundos de usuario y sistema del proceso durante cada intervalo.
Se excluyen MySQL y los clientes. SQL cuenta llamadas a `execute` del
servicio, sin comandos de control de transacciones ni consultas del monitor.
Los 10 enlaces a MySQL los comparte la aplicación mediante su pool.

Las altas adicionales fueron 100, 400 y 500. Desde iniciar el socket
hasta recibir las dos suscripciones, sus p95 fueron 46,31, 20,28 y
11,51 ms. Las aperturas usaron 710, 2.840 y 3.550 llamadas SQL. La API
ya estaba caliente en los escalones sucesivos. No se puede inferir que
aumentar clientes reduzca la latencia.

**Límites comprobados y consecuencias.**

1. El cliente 1.001, abierto cuando ya había 1.000 conectados, recibió
   HTTP 401. En `SERVER-AHRE/backend/src/social/realtime.ts` la condición
   `clientes.size < 1000` rechaza la apertura. El manejador común del
   upgrade responde 401 también en ese caso. Con este resultado conviene
   distinguir saturación de sesión vencida en la telemetría del servidor.
   Se detuvo el aumento de sockets en ese punto.
2. En el ensayo HTTP aparte, desde una IP y con una cuenta local, la ruta
   de tickets respondió 200 a los primeros 300 POST y 429 al 301, con
   `Retry-After: 900`. El límite de `backend/src/social/router.ts` se
   comparte entre los POST de Social por IP durante 15 minutos. Conviene
   comprobar redes compartidas y reconexiones masivas antes de ajustar
   ese límite. No se modificó ningún umbral.
3. Hay evidencia de 1.000 conexiones locales con sesiones ya preparadas.
   La prueba no reproduce 1.000 ingresos simultáneos ni actividad financiera
   sostenida. Cada ráfaga de 100 salas demandó 2.300 sentencias frente a
   cero durante el reposo medido. La hipótesis de 200 sockets para 1.000
   usuarios con actividad mixta de la sección 7 sigue siendo una proyección.

#### Estado de cierre

Las pruebas locales terminaron con las bases sintéticas retiradas y la
instancia temporal apagada y eliminada. No se cambió el servidor de
producción, el DNS ni la APK. Para decidir una publicación quedan estos
controles, con prioridad para los dos primeros.

1. Medir en el mismo Android de gama baja cinco veces por versión, en frío
   y en caliente. Registrar tiempo hasta saldo visible, apertura y
   reconstrucción de Mercado Pago, memoria, cuadros perdidos, batería,
   cambios de red, desplazamiento, gestos, Atrás y accesibilidad. ADB no
   detectó un teléfono conectado y no había emulador instalado.
2. Repetir con dos instalaciones reales la pérdida de red, avisos omitidos,
   vuelta al primer plano y operaciones pendientes. Comparar IDs, saldos
   y cursores con el servidor. Revisar el costo del resumen de depósito.
3. Validar un entorno aislado equivalente al VPS con Nginx, TLS, API,
   worker y MySQL. Medir el tráfico HTTP posterior a los avisos, CPU y
   memoria de MySQL, concurrencia mixta, reconexiones y carga sostenida.
   Repetir la validación al desplegar juntos API y worker con la app compatible.
4. Desde una sesión autorizada del VPS, comprobar salud de contenedores,
   renovación del certificado y restauración aislada de un respaldo como
   indica la sección 6. La verificación pública no cubre estos controles.

### Correcciones posteriores a la etapa 12

Los resultados siguientes describen la primera corrección. La
[etapa 13](#etapa-13--escalabilidad-para-diez-mil-usuarios) sustituye
la reserva provisional por IP de Social y revisa el ingreso y las cuotas.

**21/12/2026 · APP-AHRE y SERVER-AHRE en laboratorio local.** Para esta
comparación se volvió a medir el árbol local de la etapa 12 antes de
editarlo. Se conserva arriba la primera corrida. Las diferencias entre
corridas importan, especialmente en tiempos de red. La prueba por IP usa
el router de `39c09bc` como referencia y la comparación repetida de
permisos usa el mismo servidor con dos caminos de validación.

| Problema | Antes | Después |
| --- | --- | --- |
| Consultar el detalle de un depósito de 500.000 movimientos | 407,06 ms | 0,24 ms en una base nueva |
| Enviar un evento a cada una de 100 salas de diez móviles | 2.300 llamadas SQL | 400 llamadas SQL |
| Conectar al cliente 1.001 con límite 1.000 | 401 de autenticación | 503 con espera de 15 s |
| Emitir tickets para 500 cuentas de una red, en serie | 300 emitidos y 200 rechazos | 500 emitidos y 0 rechazos |

#### 1. Detalle de depósitos

Antes, en cada apertura se contaba el historial, se sumaba el impacto
del mes movimiento por movimiento y se buscaban las categorías distintas.
Ahora [el esquema inicial](../src/database/migrations/001_initialSchema.ts)
mantiene dos resúmenes en la misma transacción de cada alta, edición o
baja. Uno cuenta movimientos por depósito y categoría. El otro suma el
importe con signo por depósito e intervalo de 15 minutos UTC. El intervalo
agrupa fechas y permite consultar los límites de mes en distintos husos
horarios. Los importes se actualizan al guardar. No hay temporizador.

[El repositorio](../src/database/repositories/movementsRepository.ts)
lee los grupos desde el corte mensual y conserva los ajustes de saldo.
El total y las categorías abarcan todo el depósito. Las 50 filas de cada
página corresponden al listado. Se mantuvieron siete llamadas SQLite por
detalle y cuatro por página. Cambió la cantidad de filas que se procesan.

| Historial | Detalle mediano en ms | Peor detalle en ms | Primera página en ms | Última con cursor en ms | Tamaño SQLite en MiB |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 10.000 | 3,46 → 0,13 | 3,66 → 0,17 | 0,20 → 0,16 | 0,28 → 0,16 | 18,20 → 18,49 |
| 50.000 | 35,42 → 0,13 | 35,77 → 0,18 | 0,16 → 0,15 | 0,18 → 0,21 | 86,11 → 86,49 |
| 100.000 | 74,79 → 0,14 | 75,79 → 0,19 | 0,17 → 0,16 | 0,17 → 0,18 | 171,65 → 172,04 |
| 500.000 | 407,06 → 0,24 | 419,99 → 0,55 | 0,18 → 0,28 | 0,19 → 0,29 | 861,07 → 861,47 |

Se midió el servicio local en Node y SQLite, sin renderizado de Android.
Cinco lecturas tras calentamiento por volumen y versión, reloj al 15/12/2026,
70 % de filas en el mes. El espacio adicional depende de la distribución
temporal de los datos. Una segunda prueba con el código actual y sin las
tablas derivadas dio 402,03 ms frente a 0,14 ms con ellas en 500.000 filas.

**Costo de escritura.** Medianas de siete lotes de 1.000 movimientos tras
calentamiento en SQLite en memoria sobre 10.000 movimientos. Se alternó
el orden de los métodos y se revirtió cada transacción. Se midió la
ejecución SQL, excluyendo preparación y confirmación en disco.

| Lote | Sin resumen | Con resumen | Costo extra |
| --- | ---: | ---: | ---: |
| Insertar | 15,48 ms | 16,58 ms | 1,10 ms |
| Editar montos | 5,55 ms | 8,56 ms | 3,01 ms |
| Eliminar | 10,08 ms | 11,93 ms | 1,85 ms |

**Recorrer el mes entero sigue costando.** En una pasada por volumen se
midieron 25,83 → 24,90 ms, 138,56 → 138,38 ms, 269,09 → 259,06 ms y
1.455,55 → 2.216,18 ms respectivamente. Al repetir el caso grande con y
sin las tablas fueron 1.358,98 → 1.398,25 ms. Las 350.000 filas todavía
requieren 7.000 páginas y 28.000 llamadas. Se comprobaron orden, cantidad,
suma y claves finales. No se atribuye una mejora al recorrido completo.

Las bases anteriores conservan la consulta original igual que los cortes
que dividen un intervalo. Se respetó la política del esquema inicial.
No se migró ninguna instalación existente. Se probaron transferencias,
ajustes, cambio de depósito y categoría, límite mensual con UTC+05:45,
eliminación y reversión de la transacción en
[las pruebas de depósitos](../tests/depositPagination.test.ts).

#### 2. Capacidad y costo de WebSocket

En `SERVER-AHRE/backend/src/social/realtime.ts` se reemplazó el tope fijo por
`AHRE_WS_MAX_CLIENTES` por proceso. El valor predeterminado sigue en 1.000.
Se reserva la plaza antes de validar el ticket y se libera al terminar la
apertura. Con una plaza libre y dos intentos concurrentes se obtuvo un 101
y un 503. Estando lleno, tanto el ticket como el upgrade respondieron 503
con `Retry-After: 15` para el cliente 1.001 y, con configuración de laboratorio
de 1.500, para el 1.501.

Cuando el ticket informa `capacidad_websocket`, [la app](../src/sync/remote.ts)
mantiene la API disponible y la sesión. [La reconexión](../src/sync/realtime.ts)
respeta el plazo del servidor y la demora progresiva, con una variación
aleatoria inferior a un segundo cuando hay espera indicada. Si la plataforma
oculta el error del upgrade, la siguiente petición de ticket permite conocer
la saturación persistente. Sigue disponible la recuperación HTTP durante el uso.

En `backend/src/social/eventDispatch.ts` se reemplazaron dos lecturas por
móvil y sala por una consulta por bloque de hasta 50 móviles de esa sala.
Se verifican token, cuenta, vencimiento, dispositivo, generación y participación
activa. La web y otros canales conservan su validación individual. Para diez
móviles hay tres llamadas comunes y una de permisos en vez de veinte de permisos.
Se comprobó en MySQL que seis integrantes habilitados recibieran el evento y
que los otros cuatro se desconectaran con código 1008 sin recibirlo al perder
la participación, la autorización del dispositivo, la vigencia de la sesión
o la cuenta activa.

| Clientes | SQL por ráfaga | Mediana entrega en ms | p95 entrega en ms | Peor entrega en ms | p95 apertura en ms |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 230 → 40 | 9,86 → 7,29 | 14,09 → 8,21 | 14,18 → 8,35 | 56,72 → 34,57 |
| 500 | 1.150 → 200 | 43,05 → 27,71 | 72,40 → 35,03 | 73,87 → 35,55 | 11,79 → 12,72 |
| 1.000 | 2.300 → 400 | 44,38 → 26,03 | 72,82 → 36,82 | 74,52 → 37,78 | 18,63 → 20,17 |
| 1.500 | Solo después · 600 | 36,00 | 52,75 | 54,21 | 10,27 |

Una pasada escalonada por versión. En la nueva se configuraron 1.500 plazas.
Sesiones y tickets preparados, altas de 25 en 25, dos canales por cliente,
una sala cada diez, 26 s de reposo y un evento por sala. Se recibieron todos
los latidos y entregas sin duplicados. Hubo cero consultas SQL en reposo y
diez conexiones de MySQL compartidas. El p95 indica el tiempo que alcanzó o
mejoró el 95 % de las entregas. Los tiempos terminan en la recepción del
mensaje. Quedan fuera las descargas posteriores y la interfaz.

**Control de variabilidad.** Al repetir con el límite predeterminado, el p95
con 1.000 clientes fue de 107,32 ms y se mantuvieron las 400 llamadas.
Para aislar el efecto de agrupar permisos, se alternaron siete ráfagas
por método después de un calentamiento en las mismas 1.000 conexiones.
Se verificó el ID de cada entrega y el número de consultas de cada tanda.

| Siete ráfagas por método | Individual | Agrupado |
| --- | ---: | ---: |
| SQL en cada ráfaga | 2.300 | 400 |
| Mediana de las medianas | 38,27 ms | 20,25 ms |
| Mediana de los p95 | 64,00 ms | 28,90 ms |
| Rango de los p95 | 60,79 a 67,22 ms | 25,79 a 31,63 ms |

El ahorro de SQL fue del 82,61 % en este escenario. El máximo observado de
1.500 entregas sobre 1.500 tampoco estima una capacidad sostenida del VPS.

#### 3. Redes compartidas y cuotas de Social

Antes, los POST de Social gastaban una cuota común por IP. En
`backend/src/social/requestLimits.ts`, `auth.ts` y `router.ts` se reserva
provisionalmente por IP y, al verificar la sesión, el consumo se traslada
a la cuenta, identidad invitada o sesión de invitado. Cambiar de token
conserva la cuota de cuenta. Hay dos grupos independientes de 300 por
15 minutos, uno para tickets y otro para el resto de las acciones.
Las lecturas GET quedan fuera de este límite.

| Prueba HTTP | Antes | Después |
| --- | --- | --- |
| 500 cuentas válidas, un ticket por cuenta en serie, misma IP | 300 respuestas 200 y 200 respuestas 429 | 500 respuestas 200 |
| Una cuenta, ticket 301 | 429 | 429 |
| Otra cuenta de la misma red tras agotar tickets | Cuota común agotada | 200 |
| Otra acción de la misma cuenta tras agotar tickets | Cuota común agotada | 204 en cierre de sesión web |

Las dos últimas referencias anteriores describen la regla del router.
El nuevo 429 indica la espera restante. Se observaron 900 segundos en
la prueba rápida y 780 tras avanzar dos minutos el reloj de prueba.
Se mantiene la protección por IP para solicitudes inválidas, anónimas o
aún pendientes de verificación. Si esas solicitudes ocupan las 300 plazas
pueden afectar a otras cuentas. El ensayo en serie no cubre 500 ingresos
simultáneos. Las cuotas se mantienen en memoria en una instancia de API.

#### Verificación y alcance de las correcciones

- APP-AHRE pasó 681 pruebas y SERVER-AHRE 135, sin omisiones. Se verificó
  también por separado la espera del ticket ante 503 y la disponibilidad
  de la recuperación HTTP durante ese intervalo.
- [Guía para repetir las mediciones](configuracion/pruebas-optimizacion.md#correcciones-posteriores-a-la-etapa-12).
  Los ensayos usaron datos sintéticos. Se eliminaron las bases temporales
  y se apagó y retiró la instancia MySQL de prueba.
- Quedan los controles físicos en Android, dos instalaciones, tráfico mixto
  sostenido con proxy y TLS y validación del VPS indicados en la etapa 12.
  No se publicaron cambios ni se modificaron Cloudflare, DNS o producción.

### Etapa 13 · Escalabilidad para diez mil usuarios

**Avance del 22/12/2026.** 13.1 a 13.7 evaluados en laboratorio.
Ver [las cuotas](#mediciones-de-los-pasos-131-a-133),
[la carga mixta](#etapa-134--uso-mixto-de-diez-mil-cuentas),
[los cortes de conexión](#etapa-135--reconexiones-masivas),
[la carga sostenida](#etapa-136--carga-sostenida) y
[el VPS y los proxies](#etapa-137--capacidad-del-vps-y-proxies).

**Objetivo.** Distinguir cuentas registradas, personas activas por día y
personas que usan la aplicación al mismo tiempo. Evaluar 10.000 usuarios
diarios y, como escenario exigente, 10.000 usuarios simultáneos de uso
mixto. La meta sigue pendiente de validación. Las conexiones en tiempo
real dependen de las funciones visibles y los seguimientos activos.

| Paso | Trabajo | Qué comprobar |
| --- | --- | --- |
| 13.1 | Separar Social anónimo de las sesiones verificadas | Al agotar la cuota anónima de una IP, otra cuenta y un invitado identificado conservan su acceso. Los intentos inválidos siguen limitados. |
| 13.2 | Revisar autenticación desde redes compartidas | Medir ingresos legítimos, mantener protección por origen y correo y evitar que un tipo de operación bloquee las demás. |
| 13.3 | Rediseñar el almacenamiento de cuotas | Probar tickets y acciones para 10.000 identidades, límites de memoria, vencimiento y conservación de cuotas activas. |
| 13.4 | Simular 10.000 personas con uso mixto | Separar un día de actividad de un pico concurrente. Combinar consultas locales, escrituras, sincronización, HTTP y eventos. Registrar errores, p50, p95, p99, consultas SQL y entregas. |
| 13.5 | Probar reconexiones masivas | Interrumpir y restaurar la red en laboratorio. Medir reintentos, tiempo de recuperación, eventos perdidos o repetidos y coincidencia de saldos y cursores. |
| 13.6 | Sostener la carga | Repetir ciclos de actividad y reposo durante varias ventanas de cuota. Medir memoria, CPU, latencias, colas y conexiones de API, MySQL y worker. |
| 13.7 | Evaluar el VPS | Reproducir recursos, Nginx, TLS y tráfico mixto en un entorno aislado. Estimar margen y costo, verificar la configuración del proxy y decidir límites antes de desplegar. |

#### Modelo inicial de demanda

Como hipótesis de trabajo, 3.000 personas miran el Panel, 2.000 consultan
Estadísticas, 2.000 registran movimientos personales, 1.000 revisan depósitos
y 800 consultan recurrencias o agenda local. Otras 1.000 están en Social
online y 200 siguen una sincronización de Mercado Pago. Sin solapamiento
serían 1.200 sockets para 10.000 personas. La configuración predeterminada
de 1.000 plazas quedaría corta para esa hipótesis. El laboratorio anterior
probó 1.500 sockets con sesiones preparadas. Falta medir el resto del tráfico.

Con 10.000 personas, una solicitud por persona cada cinco minutos equivale
a unas 33 solicitudes por segundo en promedio. Cada minuto serían 167,
cada 30 segundos 333, cada 15 segundos 667 y cada cinco segundos 2.000.
Son escenarios para dimensionar pruebas. Las pantallas locales pueden
funcionar sin red y las escrituras pendientes se sincronizan por lotes.

#### Punto de partida

El control anterior de Social descontaba la reserva por IP al validar
la cuenta, pero rechazaba antes de verificarla si ya había 300 solicitudes
anónimas, inválidas o pendientes. La autenticación móvil compartía un cupo
de 60 solicitudes por red, incluso exitosas. Social guardaba tickets y
acciones en claves distintas dentro de un mapa común de 10.000 entradas.
Estas reglas corresponden al estado posterior a la etapa 12.

#### Mediciones de los pasos 13.1 a 13.3

**Antes y después en el mismo equipo.** El punto de comparación es el árbol
local al terminar las correcciones de la etapa 12. Las dos primeras pruebas
se hicieron por HTTP con una API local y MySQL aislado. La tercera mide
directamente el código que administra las cuotas, con identidades simuladas.
El [procedimiento de prueba](configuracion/pruebas-optimizacion.md#etapa-13--cuotas-por-cuenta-y-red)
explica la preparación y los límites de cada ensayo.

| Escenario | Antes | Después |
| --- | --- | --- |
| Ticket 301 sin sesión desde una IP | 429 | 429 |
| Ticket de cuenta válida inmediatamente después, misma IP | 429 | 200 |
| Ticket de invitado con sesión válida en esa red | 429 | 200 |
| 100 ingresos móviles válidos en serie desde una IP | 60 aceptados, 40 rechazados | 100 aceptados, 0 rechazados |
| 10.000 identidades solicitando un ticket y una acción cada una | 5.000 completaron ambas | 10.000 completaron ambas |
| Rechazos por falta de espacio en las 20.000 reservas anteriores | 10.000 | 0 |

**13.1 · Social en redes compartidas.** Antes se rechazaba por IP antes de
leer la sesión. Ahora `backend/src/social/requestLimits.ts` permite verificar
una credencial con formato válido aunque se hayan consumido las 300 solicitudes
anónimas de 15 minutos. Solo `backend/src/social/auth.ts` puede confirmar
la identidad. Una sesión inválida o revocada consume el cupo de la red.
Una cuenta o invitado verificado tiene 300 tickets y 300 acciones por
ventanas separadas de 15 minutos. Se mantuvieron el límite específico de
acceso por código y la exclusión de lecturas GET.

Para acotar el trabajo antes de saber quién pide acceso elegimos hasta 300
verificaciones de Social en curso por IP y 1.500 en el proceso. Se libera
la plaza al verificar o al cerrar la solicitud. Las credenciales con formato
válido pero falsas todavía pueden generar una consulta a la base. Una
ráfaga puede agotar temporalmente esas plazas y recibir 503. Estas plazas
son distintas de los sockets abiertos.

**13.2 · Ingreso desde la misma red.** `backend/src/accessLimits.ts` y
`backend/src/app.ts` reservan capacidad antes de validar. Un ingreso exitoso
devuelve la reserva. Se cuentan errores 400, 401 y 403. Los fallos internos
y los conflictos por cambio de dispositivo devuelven la reserva. La app y
la web comparten hasta 60 fallos o intentos pendientes por IP y 10 por
correo normalizado en 15 minutos. Se usa una huella del correo en el
servidor. En el teléfono, [la espera de ingreso](../src/sync/remote.ts)
distingue correos. Si el servidor limita un correo, otra persona puede
intentar entrar desde ese celular.

Se eligieron 32 verificaciones de ingreso simultáneas por proceso para
acotar el trabajo de comprobación de contraseñas. La siguiente recibe 503
y puede volver a intentar. El ensayo de 100 ingresos fue secuencial.
Si se acumulan 60 fallos de ingreso desde una red, se pueden bloquear otros
ingresos de esa red hasta el vencimiento. Las sesiones de Social ya válidas
conservan su cuota. Registro móvil, recuperación, gestión de sesión, cambio
de contraseña y reinicio de pruebas tienen protecciones independientes
por IP. Los límites por IP todavía pueden afectar a otros usuarios de
la misma operación. Se mantiene el control adicional de recuperación.

**13.3 · Memoria y vencimientos.** `backend/src/quotaStore.ts` guarda
un registro por identidad con hasta dos ventanas independientes. Se separan
las identidades verificadas de las redes anónimas. La capacidad de Social
pasa de 10.000 claves compartidas a 16.384 identidades y otro almacén para
10.000 redes anónimas. Las demás familias usan almacenes separados, de
hasta 10.000 claves cada uno. Las ventanas se ordenan por último vencimiento.
Cada reserva limpia hasta 64 registros vencidos, sin recorrer todos los
contadores ni programar un temporizador. Una clave nueva recibe 503 si se
agotó el espacio. Las existentes mantienen su protección. La memoria es
local al proceso y se vacía al reiniciar.

| Mediana de cinco pasadas | Antes | Después |
| --- | ---: | ---: |
| 4.000 identidades, 8.000 reservas aceptadas en ambas versiones | 29,08 ms | 11,36 ms |
| Incremento de memoria JS con esas 4.000 identidades | 1,95 MiB | 1,28 MiB |
| 10.000 identidades, 20.000 intentos de reserva | 146,18 ms | 25,53 ms |
| Incremento de memoria JS en esa prueba | 2,32 MiB con 5.000 completas | 3,11 MiB con 10.000 completas |

Con carga aceptada equivalente de 4.000 identidades, el tiempo medido bajó
un 60,9 % y la memoria estimada un 34,4 %. En la prueba de 10.000, la
versión anterior dedicó parte del tiempo a generar rechazos y guardó la
mitad de las identidades. Los 3,11 MiB corresponden al aumento del heap
JavaScript en el ensayo del limitador. No incluyen el resto de la API,
las conexiones, las cuentas en MySQL ni el tráfico de usuarios reales.

Se verificó también con reloj simulado el ingreso de 16.384 identidades,
la conservación de las existentes al llenar el almacén, el reciclaje de
las ventanas vencidas y la espera de 780 segundos después de dos minutos.
Estos resultados justifican pasar a 13.4. La capacidad real del VPS sigue
sin medirse.

#### Cierre de la primera parte

En la segunda ejecución con la compilación final, las 100 cuentas
iniciaron sesión, la cuenta y el invitado conservaron sus tickets y la
solicitud anónima excedente recibió 429. Las medianas para 4.000 y 10.000
identidades fueron 10,71 y 24,89 ms. La memoria volvió a dar 1,28 y
3,11 MiB respectivamente. Se conserva la primera comparación en la tabla.

Pasaron 682 pruebas de la app y 140 del servidor, sin omisiones, los
controles TypeScript de ambos repositorios y la revisión de cambios de
Git. Se verificó que no quedaran bases sintéticas y se apagó y retiró
el MySQL temporal. Todo se realizó en local. No se cambió producción,
Cloudflare ni la APK. A continuación se registra la prueba de carga mixta.

### Etapa 13.4 · Uso mixto de diez mil cuentas

**21/12/2026 · Laboratorio local.** Las 10.000 cuentas sintéticas completaron
su sincronización en cada pasada. En el pico se mantuvieron 1.200 WebSockets
abiertos y se verificaron 2.000 movimientos con sus saldos. Con las dos
correcciones bajaron el número de peticiones y el tiempo de la ronda. La
latencia por petición y la de entrega de eventos aumentaron en esta mezcla.

[Resultados de las doce pasadas en CSV](configuracion/mediciones-13-4.csv) ·
[Cómo reproducirlos](configuracion/pruebas-optimizacion.md#etapa-134--uso-mixto) ·
[Simulador](../scripts/mixedLoad.mjs)

#### Qué se midió

- **Día comprimido.** Veinte grupos sucesivos de 500 cuentas, con un máximo
  de 60 sockets abiertos a la vez. Representa actividad repartida. No se
  mantuvo el servidor en prueba durante 24 horas.
- **Pico.** Un grupo de 10.000 usuarios lógicos con las 1.200 conexiones
  establecidas durante el tráfico privado. El generador mantiene hasta 40
  sincronizaciones privadas en curso y hasta 12 recuperaciones de avisos
  en paralelo. Las aperturas se tramitan con concurrencia 20. Estas cifras
  son límites de la prueba. No se enviaron 10.000 solicitudes simultáneas.
- **Distribución idéntica.** Se simulan una reanudación y una ronda privada
  por cuenta con sesión ya preparada. Las operaciones locales representan
  3.000 lecturas del Panel, 2.000 de Estadísticas, 2.000 gastos, 1.000
  consultas de depósitos y 800 de agenda. Se usó un SQLite en memoria con
  el esquema de la app, un depósito por cuenta e historiales inicialmente
  vacíos. Los gastos pasan por SQLite y se envían en lotes de movimiento
  y depósito. El servidor recalcula el saldo. Se compara el ID de cada
  movimiento, el propietario, la revisión 1, el importe de 25 y el saldo
  975 partiendo de 1.000. Cada cuenta debe tener exactamente un gasto
  cuando corresponde.
- **Tiempo real.** Mil miembros de 100 salas, con canal de usuario y de
  sala, y 200 seguimientos de Mercado Pago con su propio canal. Se pide
  cada ticket por HTTP y se valida la suscripción. El generador confirma
  en MySQL una actualización por sala y la finalización de 200 trabajos
  sintéticos mediante la misma escritura de eventos del backend. Tras cada
  aviso comprueba por HTTP el evento de la sala o el estado del trabajo
  antes de confirmar el cursor. No ejecuta el proveedor de pagos, el
  worker externo ni toda la reconstrucción visual de cada sala.
- **Entorno.** Node 24, MySQL 8.4 temporal en loopback y un proceso de API
  separado del generador. Mismo límite de 1.500 sockets en las dos versiones,
  sin tocar producción. Se realizaron tres pasadas por escenario y versión.
  Las cifras son la mediana de las tres mediciones de cada indicador.
  Las sesiones, los datos de partida y la comprobación final de saldos
  quedan fuera del tiempo total.

#### Dos cambios que explican la diferencia

**1. Una solicitud privada menos por ronda.** Antes se llamaba a
`GET /auth/status` y después a `GET /sync?desde=N`. La primera respuesta
se descartaba. La segunda ya comprueba sesión, cuenta activa, dispositivo
y generación mediante `conSesion`. Se retiró la primera petición del
[flujo ordinario](../src/sync/syncService.ts). Sin pendientes se pasa de
dos solicitudes a una. Con un gasto se pasa de cuatro a tres, conservando
la descarga inicial, el envío y la lectura posterior. Se mantiene el
endpoint para la reparación de perfil y otros usos que necesitan sus
datos. Las [pruebas de la cola](../tests/syncQueue.test.ts) comprueban que
los rechazos 401 y 403 detienen el envío sin perder el lote local.

**2. Evitar bloqueos entre altas de movimientos distintos.** El diagnóstico
de InnoDB de la primera prueba identificó dos transacciones de cuentas
diferentes esperando insertar en el índice primario de `movimientos`.
La lectura anterior con `FOR UPDATE` podía bloquear el espacio de un ID
aún inexistente. En `SERVER-AHRE/backend/src/database.ts`, para una posible
alta se comprueba primero la existencia sin bloquear ese espacio. Si la
fila existe se vuelve a leer con bloqueo y se comprueba el propietario.
Una fila nueva se inserta con su clave primaria, sin sobrescribir otra.
Siguen vigentes el bloqueo por cuenta y revisión, la validación de negocio
y la idempotencia. Se añadió una regresión de ocho cuentas con altas
concurrentes, repetición de los lotes y rechazo de una modificación ajena.

En las tres pasadas diarias anteriores se registraron 6, 7 y 6 bloqueos.
En los picos fueron 9, 8 y 8. Antes de la corrección, 44 de los 12.000
gastos de las seis pasadas necesitaron un segundo intento. Se reenvió el
mismo lote de forma secuencial al terminar la tanda. Se verificaron los
saldos finales también en la referencia. En las seis pasadas nuevas se
confirmaron los 12.000 gastos al primer intento. Esto acota el resultado a
esta ruta de alta y a esta carga.

#### Trabajo y consumo por ronda

| Indicador | Día antes | Día ahora | Pico antes | Pico ahora |
| --- | ---: | ---: | ---: | ---: |
| Cuentas sincronizadas | 10.000 | 10.000 | 10.000 | 10.000 |
| WebSockets abiertos a la vez | 60 | 60 | 1.200 | 1.200 |
| Solicitudes HTTP | 28.618 | 18.600 | 28.624 | 18.600 |
| Consultas SQL en altas y recuperación inicial | 23.900 | 23.900 | 23.900 | 23.900 |
| Consultas SQL durante el uso | 153.462 | 113.300 | 153.516 | 113.300 |
| Total de llamadas SQL | 177.362 | 137.200 | 177.416 | 137.200 |
| Escrituras con 503 por bloqueo | 6 | 0 | 8 | 0 |
| Entregas WebSocket verificadas | 1.200 | 1.200 | 1.200 | 1.200 |
| Duplicados de eventos | 0 | 0 | 0 | 0 |
| Tiempo total en ms | 7.424,94 | 5.903,27 | 7.249,71 | 5.721,78 |
| Tiempo de uso sin aperturas y cierres en ms | 5.405,22 | 3.981,99 | 5.246,82 | 3.824,05 |
| CPU de la API en ms | 7.360 | 5.641 | 7.531 | 5.937 |
| Máximo RSS muestreado de la API en MiB | 272,48 | 272,59 | 274,96 | 267,21 |

En el pico se ahorraron 10.024 solicitudes HTTP. De ellas, 10.000 se
explican por retirar la consulta previa y las otras 24 por evitar repetir
parte del flujo tras ocho bloqueos. Las 18.600 actuales se desglosan en
12.000 lecturas y 2.000 escrituras de sincronización, 1.200 tickets,
3.000 consultas de eventos y 400 consultas de trabajos de Mercado Pago.
Los upgrades WebSocket se cuentan aparte. SQL cuenta llamadas a `execute`
de la API, sin control de transacciones ni preparación de datos. El muestreo
de memoria se hizo cada 200 ms. La CPU y la memoria excluyen MySQL y
el proceso generador.

#### Latencias por operación

Valores en milisegundos. Cada celda de las tres primeras filas muestra
p50, p95 y p99 en ese orden. El p95 es el tiempo dentro del cual terminó
el 95 % de las operaciones de la muestra.

| Medición | Día antes | Día ahora | Pico antes | Pico ahora |
| --- | --- | --- | --- | --- |
| Sincronización por cuenta | 16,22 / 41,45 / 50,68 | 9,66 / 39,18 / 51,24 | 16,63 / 43,87 / 51,43 | 9,94 / 40,03 / 48,67 |
| Petición HTTP individual | 7,53 / 16,05 / 21,86 | 9,33 / 19,53 / 27,23 | 7,65 / 16,47 / 21,14 | 9,65 / 19,16 / 24,66 |
| Recepción de aviso WebSocket | 9,45 / 16,64 / 18,97 | 10,32 / 21,64 / 27,47 | 12,33 / 14,77 / 18,51 | 13,67 / 17,47 / 24,28 |
| Apertura hasta suscripción, p95 | 40,39 | 34,84 | 36,61 | 32,56 |

La sincronización mide la secuencia HTTP exitosa desde la primera llamada.
Si un intento falló, el tiempo de espera antes del reenvío solo queda
reflejado en el total de la ronda. La entrega se mide desde la generación
del aviso dentro de la transacción hasta su recepción, antes de la posterior
consulta HTTP. El conjunto de peticiones cambió al quitar la lectura de
estado. Hay menos trabajo global y un aumento observado del p95 por petición
y por aviso. Estas pasadas no aíslan la causa del aumento ni establecen
latencias de un teléfono o red móvil.

#### Control con el límite predeterminado

En un pico adicional, con el límite de 1.000, se conectaron 1.000 de los
1.200 clientes que querían tiempo real. Hubo 193 rechazos al solicitar el
ticket y 7 al intentar abrir el socket con un ticket ya obtenido. El
simulador comprobó por HTTP las novedades de los otros 200. Esta comprobación
se hace bajo demanda y no mide la demora del temporizador de respaldo del
teléfono. Los 2.000 movimientos se confirmaron sin reintentos.

La prueba de laboratorio demuestra que el límite predeterminado restringe
este escenario. El tope real sigue sin cambios. Antes de ampliarlo quedan
las reconexiones masivas, la carga sostenida y la evaluación del VPS con
proxy, TLS y procesos auxiliares.

#### Cierre de la etapa 13.4

Se aprobaron 685 pruebas de APP-AHRE y 141 de SERVER-AHRE, sin omisiones,
los controles TypeScript de ambos proyectos y la revisión de cambios de
Git. La base temporal quedó sin datos de prueba y se apagó y retiró la
instancia. No se cambió el VPS, Cloudflare, el DNS ni la APK.

La etapa 13.5 retoma esta distribución para medir la recuperación tras un corte.

### Etapa 13.5 · Reconexiones masivas

**Resultado local del 21/12/2026.** Con 1.200 clientes detrás de la misma
IP, al volver la red el 95 % guardó los cambios en 2,86 s frente a 16,94 s.
En las seis ejecuciones corregidas se necesitaron exactamente 1.200 pedidos
de ticket por ejecución. Antes, algunos clientes debían pedirlo dos o tres
veces. En ambas versiones se recuperaron todos los cambios esperados.

#### Qué provocaba la demora

Un ticket es el permiso de un solo uso para abrir el WebSocket. Antes,
los clientes que perdían el socket volvían a pedirlo al segundo exacto.
Si recuperaban la red, lo pedían de inmediato. Cuando el corte afectaba
a todo el grupo, los 1.200 pedidos podían llegar en 100 ms.

El servidor permite hasta 300 verificaciones de identidad simultáneas
por IP y 1.500 en el proceso. Si se llena ese cupo, responde 503 y pide
esperar 15 segundos. Es un control de trabajo pendiente, distinto de la
cuota por cuenta cada 15 minutos. Mientras el canal seguía sin confirmar,
el respaldo HTTP podía recuperar datos antes de que volviera el socket.
Por eso hay dos tiempos distintos para guardar los cambios y confirmar
el cursor. Un mismo cliente puede generar más de un 503.

#### Qué se cambió

- En [el transporte](../src/sync/realtime.ts) el primer reintento por
  pérdida del socket se distribuye entre 0,5 y 3,5 s. Si sigue fallando,
  aumenta el intervalo hasta 30 s. Se respeta una espera mayor indicada
  por el servidor. El primer ingreso conserva la apertura inmediata.
- El [controlador](../src/social/online/onlineController.tsx) recuerda
  si una cuenta activa pasó a estar sin conexión. Cuando vuelve, el
  transporte reparte las aperturas en los primeros 3 s. La recuperación
  HTTP puede avanzar mientras tanto. Salir o quitar la última suscripción
  cancela el reintento. No se agregó ninguna consulta periódica.
- En SERVER-AHRE, `backend/src/social/router.ts` ejecutaba un DELETE de
  tickets vencidos por cada emisión. Ahora limpia en la primera solicitud
  habilitada y luego cada 128 o cuando llega una tras 30 s. Elimina
  hasta 256 filas por vez y evita limpiezas simultáneas en el enrutador.
  El canje sigue verificando vigencia y uso único. Un ticket vencido
  que todavía estaba en la tabla recibió 401 en la prueba de integración.

**Costo para un usuario aislado.** Puede esperar hasta casi 3 s adicionales
al volver la red o hasta 2,5 s adicionales si solo perdió el socket. Con
carga masiva el beneficio surge de evitar rechazos, reintentos y consultas
de respaldo. Los barridos de limpieza también reducen trabajo SQL.
Las cifras comparan los dos cambios juntos y no permiten adjudicar toda
la reducción de latencia a uno de ellos.

#### Mediciones antes y después

Tres ejecuciones por versión y por tipo de corte. Cada celda es la mediana
de las tres mediciones de esa columna. El p95 es el tiempo que alcanzó
o mejoró el 95 % de los casos en una ejecución. Los máximos de la tabla
también son medianas de máximos. El [CSV de las doce pasadas](configuracion/mediciones-13-5.csv)
incluye cada valor y permite ver la variación.

| Indicador por ejecución | Socket antes | Socket ahora | Red antes | Red ahora |
| --- | ---: | ---: | ---: | ---: |
| Pedidos de ticket | 2.001 | 1.200 | 2.444 | 1.200 |
| Máximo en 100 ms | 1.200 | 59 | 1.200 | 56 |
| Máximo en 1 s | 1.200 | 426 | 1.200 | 424 |
| Respuestas 503 | 801 | 0 | 1.244 | 0 |
| Solicitudes HTTP totales | 5.602 | 4.000 | 6.789 | 4.000 |
| Solicitudes simultáneas máximas del generador | 1.463 | 25 | 2.079 | 66 |
| Consultas de eventos | 1.662 | 1.000 | 2.335 | 1.000 |
| Consultas del estado de Mercado Pago | 339 | 200 | 410 | 200 |
| Ejecuciones SQL de la API | 41.704 | 37.309 | 44.981 | 37.309 |
| Limpiezas de tickets | 1.200 | 9 | 1.200 | 9 |
| Interbloqueos MySQL | 0 | 0 | 0 | 0 |
| CPU acumulada de la API (ms) | 2.797 | 2.313 | 3.797 | 2.188 |
| Pico de memoria de la API (MiB) | 279,45 | 262,72 | 294,76 | 266,91 |

| Tiempo en ms | Socket antes | Socket ahora | Red antes | Red ahora |
| --- | ---: | ---: | ---: | ---: |
| HTTP p50 | 192,93 | 2,61 | 216,76 | 3,65 |
| HTTP p95 | 614,33 | 10,89 | 789,08 | 28,46 |
| HTTP p99 | 648,04 | 16,70 | 843,08 | 33,47 |
| Datos guardados p50 | 15.569,96 | 1.787,10 | 16.317,37 | 1.523,50 |
| Datos guardados p95 | 15.751,49 | 3.113,44 | 16.944,09 | 2.858,44 |
| Datos guardados p99 | 15.763,97 | 3.257,42 | 16.960,72 | 2.976,19 |
| Confirmación enviada p95 | 17.415,12 | 3.113,51 | 31.822,73 | 2.858,48 |
| Última confirmación enviada | 17.421,98 | 3.273,88 | 32.027,46 | 3.002,90 |
| Gasto privado sincronizado p95 | 271,80 | 255,41 | 971,60 | 620,78 |

El p50 de datos con pérdida del socket varió especialmente en la referencia,
entre 2,10 y 15,61 s. El p95 de ese mismo caso fue de 15,29 a 15,75 s y,
con los cambios, de 3,11 a 3,14 s. La peor espera de confirmación observada
entre las seis pasadas corregidas fue de 3,28 s.

#### Control con 60 clientes

Con poca carga, la distribución de los intentos **empeoró el tiempo de
recuperación**. Se repitieron los dos cortes tres veces por versión con
50 clientes de Social, 10 de Mercado Pago y 10 gastos de otras cuentas.
Los 60 pedidos de ticket entraban al primer intento en ambas versiones.

| Mediana por ejecución | Socket antes | Socket ahora | Red antes | Red ahora |
| --- | ---: | ---: | ---: | ---: |
| Datos guardados p95 (ms) | 1.108,61 | 3.322,01 | 164,36 | 2.848,68 |
| Pico de tickets en 100 ms | 60 | 8 | 60 | 6 |
| Respuestas 503 | 0 | 0 | 0 | 0 |
| Solicitudes HTTP | 200 | 200 | 200 | 200 |
| Ejecuciones SQL | 1.925 | 1.865 | 1.925 | 1.865 |
| Limpiezas durante la recuperación | 60 | 0 | 60 | 0 |

En estas pasadas el servidor ya había limpiado al abrir los primeros
sockets. No llegó al umbral de 128 solicitudes ni a los 30 s durante la
recuperación. Hubo 160 entregas correctas por ejecución, sin duplicados.
Ver [las doce pasadas de control](configuracion/mediciones-13-5-control.csv).
El cliente desconoce cuántos usuarios se desconectaron al mismo tiempo.
Se eligió proteger el pico de 1.200 y queda por calibrar la espera con
carga sostenida y redes de distinta latencia antes de publicar.

#### Integridad de los datos y alcance de la prueba de 1.200

Se prepararon 10.000 cuentas sintéticas. El grupo afectado incluía 1.000
clientes de Social en 100 salas con diez miembros y 200 seguimientos de
Mercado Pago. En total había 1.200 sockets y 2.200 suscripciones. El ensayo
interrumpió los sockets o desactivó y reactivó los transportes para simular
la vuelta de red. Durante el corte se confirmaron tres cambios por sala y
un cambio por trabajo de Mercado Pago. Otros 200 usuarios sincronizaron
un gasto privado cada uno en grupos de hasta 16 operaciones concurrentes.

En **cada una de las doce pasadas** se verificó lo siguiente.

- Las 3.000 entregas de sala y los 200 estados finales de Mercado Pago
  se aplicaron sin pérdidas ni duplicados. La prueba compara identificadores,
  revisión final y cursor guardado antes de enviar la confirmación.
- Los 200 gastos de 25 coincidieron por cuenta y movimiento en MySQL.
  El saldo pasó de 1.000 a 975, con revisión 1 y sin cambios pendientes.
- Al revocar el permiso de un miembro durante otro corte, la consulta de
  recuperación obtuvo 403. Esta comprobación queda fuera de las latencias.

Los tiempos empiezan al terminar de preparar los cambios, entre 248 y
340 ms después de iniciar el corte. Se usaron el transporte real de la app,
la API local y MySQL, con adaptadores de red y un receptor SQLite en memoria.
La confirmación se mide cuando el cliente la envía. No mide su recepción en
el servidor ni el momento en que se dibuja la pantalla. El generador simula
la señal de conectividad, sin ejecutar toda la recuperación inicial de las
pantallas, Android ni servicios externos de Mercado Pago.

La capacidad se fijó en **1.500 sockets solo en el laboratorio** en las dos
versiones. El valor predeterminado sigue en 1.000. Esta prueba aísla el
retorno de clientes ya conectados y no demuestra que el VPS admita 1.200
sockets ni 10.000 personas simultáneas. Ver [cómo reproducirla](configuracion/pruebas-optimizacion.md#etapa-135--reconexiones-masivas).

#### Cierre de la etapa 13.5

Pasaron 686 pruebas de APP-AHRE y 144 de SERVER-AHRE sin omisiones, los
controles TypeScript de ambos repositorios y la revisión de cambios de Git.
Se verificó que solo quedaran las bases de sistema en la instancia temporal
y se la apagó y retiró. No hubo despliegues ni cambios de infraestructura.

La etapa 13.6 retoma el seguimiento del registro de recuperación de
MySQL junto con la actividad y el reposo. InnoDB avisó que esperaba un
archivo de redo durante las pruebas de regresión, fuera de las series
comparadas. La etapa 13.7 evaluará el VPS con proxy y TLS en un entorno
aislado antes de decidir si se modifica la capacidad.

### Etapa 13.6 · Carga sostenida

#### Qué se investigó

Cuando la cola de Mercado Pago estaba vacía, cada una de las cinco
plazas del worker programaba su propia revisión cada 30 s. Las cinco
competían por la misma fila de control de MySQL. Cada revisión en reposo
leía el control de la cola, contaba los trabajos activos y buscaba el
siguiente trabajo disponible. Sin novedades, eran 15 consultas para
responder cinco veces la misma pregunta.

El cambio está en `backend/src/integrations/worker.ts` y
`backend/src/integrations/mercadoPago.ts` de SERVER-AHRE. Las plazas
comparten la espera más corta y una sola verifica si hay trabajo al
vencer el plazo. Cuando consigue una reserva, habilita la siguiente
plaza **antes** de esperar al proveedor. Se mantienen los 30 s de
respaldo, las cinco plazas y el límite de cinco peticiones por segundo.

Los avisos explícitos siguen despertando las plazas disponibles. Si el
aviso llega mientras se resuelve una consulta vacía, el worker comprueba
si entró una señal antes de iniciar la espera. Así se evita que un trabajo
recién encolado quede esperando hasta el próximo ciclo por esa coincidencia.

#### Cómo se hizo la comparación

Se ejecutaron dos series de **21 ciclos de 90 segundos** en el mismo equipo.
Cada una mantuvo su propia API, worker, base de prueba y generador de
clientes. La referencia reproduce en memoria el planificador anterior.
La segunda empezó 41,65 s después de la primera para separar las ráfagas.
Ambas compartieron la instancia temporal de MySQL 8.4.3. Los contadores
del motor y el consumo del proceso MySQL corresponden al conjunto.

- Cada serie preparó 10.000 cuentas y mantuvo 1.200 WebSockets, con 1.000
  clientes en 100 salas y 200 suscripciones de Mercado Pago. En cada
  ciclo se cerraron y reabrieron 20 conexiones de Social con sus cursores.
- Se hicieron cuatro tandas a los 0, 5, 10 y 15 s. Cada ciclo generó
  100 cambios de sala, 1.000 entregas con recuperación HTTP, 400 lecturas
  de sincronización privada y 90 gastos de otras cuentas. Se comprobó la
  revisión de cada sala, la lectura posterior a cada gasto y el saldo final.
- Se activaron ocho trabajos de Mercado Pago por ciclo. El worker hizo
  las reservas, procesó respuestas vacías simuladas y avisó a la API por
  HTTP local. Se verificó el estado final de cada trabajo tras el aviso
  WebSocket. El ciclo 11 omitió deliberadamente la señal de activación.
- Tras los primeros 20 s se observaron unos 70 s de reposo. Las conexiones
  mantuvieron sus latidos. Las consultas del observador se hicieron por una
  conexión separada. Se excluyeron la preparación y la validación final
  de los tiempos de cada ciclo.
- Se dejó correr el reloj durante dos ventanas completas de cuota de 15 min
  y un ciclo adicional. La prueba atraviesa esos plazos sin agotar
  intencionalmente las cuotas. La capacidad de laboratorio fue de 1.500
  sockets por API. La configuración predeterminada sigue siendo de 1.000.

Ver [el procedimiento](configuracion/pruebas-optimizacion.md#etapa-136--carga-sostenida),
[las mediciones por ciclo](configuracion/mediciones-13-6.csv) y
[el consumo del proceso MySQL](configuracion/mediciones-13-6-mysql.csv).

#### Resultados de los 21 ciclos por versión

**Medición local del 21/12/2026.** El worker hizo 497 consultas menos
en 31 min 30 s. El ahorro fue del **80 % en reposo**, del **9,04 %
en el worker completo** y del **0,22 % al sumar API y worker** en esta
mezcla de uso. El efecto principal se concentra en la cola vacía. Los
cambios en latencia y CPU son observaciones de un par de series en una
misma máquina y pueden variar entre ejecuciones.

| Trabajo medido por serie | Antes | Después |
| --- | ---: | ---: |
| Revisiones de la cola en los descansos | 210 | 42 |
| Consultas SQL del worker en los descansos | 630 | 126 |
| Consultas SQL del worker durante la actividad | 4.865 | 4.872 |
| Consultas SQL totales del worker | 5.495 | 4.998 |
| Consultas SQL totales de la API | 217.160 | 217.160 |
| Consultas SQL de la API en reposo | 0 | 0 |
| Consultas SQL de ambos procesos | 222.655 | 222.158 |
| Solicitudes HTTP del generador | 33.768 | 33.768 |
| Tiempo de CPU acumulado de la API | 17.234 ms | 17.046 ms |
| Tiempo de CPU acumulado del worker | 1.517 ms | 1.422 ms |
| Pico de memoria residente de la API | 250,87 MiB | 252,12 MiB |
| Pico de memoria residente del worker | 92,27 MiB | 94,38 MiB |

El ahorro en reposo fue de 504 consultas. Durante la actividad hubo
siete consultas más en la serie actual. La diferencia se concentró en
el ciclo 11, cuando se omitió la señal. Por eso el ahorro neto fue de 497.

| Latencia observada | Antes | Después |
| --- | ---: | ---: |
| HTTP p50 | 5,07 ms | 4,81 ms |
| HTTP p95 | 13,76 ms | 13,47 ms |
| HTTP p99 | 20,70 ms | 18,46 ms |
| Recepción de un aviso de sala p95 | 5,73 ms | 5,02 ms |
| Ocho trabajos de Mercado Pago con aviso | 1,542 s | 1,557 s |
| Ocho trabajos de Mercado Pago sin aviso, ciclo 11 | 2,260 s | 2,302 s |

Cada percentil de la tabla es la mediana de los 21 percentiles calculados
por ciclo. El tiempo de trabajos con aviso es la mediana de los 20 lotes
correspondientes. En el ciclo 11 coincidió una revisión próxima a la llegada
del trabajo. Los 2,302 s observados no constituyen un plazo máximo. Si se
pierde la señal justo después de revisar la cola, pueden transcurrir hasta
unos 30 s antes de la próxima revisión normal, más el procesamiento.

#### Qué ocurrió al mantener la carga

Medianas de los cinco primeros y los cinco últimos ciclos. La memoria es
la residente al cierre de cada ciclo. El pico de la tabla anterior incluye
la primera ráfaga con las conexiones recién abiertas.

| Indicador | Antes, inicio | Antes, final | Después, inicio | Después, final |
| --- | ---: | ---: | ---: | ---: |
| HTTP p95 (ms) | 13,38 | 17,04 | 14,07 | 17,86 |
| HTTP p99 (ms) | 18,75 | 23,70 | 18,87 | 23,75 |
| WebSocket p95 (ms) | 6,08 | 5,47 | 5,02 | 5,75 |
| Memoria de API (MiB) | 150,27 | 158,53 | 152,49 | 159,50 |
| Memoria del worker (MiB) | 84,52 | 91,18 | 84,51 | 90,77 |
| Memoria JS usada por el worker (MiB) | 17,68 | 18,91 | 17,12 | 19,03 |

El p95 de HTTP aumentó en los dos grupos, con oscilaciones. En la versión
actual los últimos cinco p95 fueron 17,86, 20,41, 11,77, 17,97 y 11,77 ms.
La memoria residente también aumentó. El uso de memoria JS del worker
actual bajó de 22,40 a 17,86 MiB entre los ciclos 16 y 17. Estos datos no
permiten diagnosticar ni descartar una fuga. Conviene repetir durante
varias horas en la etapa 13.7 y separar las latencias por ruta.

#### Conexiones, colas e integridad

En cada serie se verificaron 21.000 entregas de sala y 168 de Mercado
Pago, con 2.268 eventos originales en el diario. Los 1.890 gastos privados
de 25 quedaron en la cuenta esperada, con revisión 1 y saldo 975 sobre
1.000. No se registraron cierres inesperados, entregas duplicadas, fallas
HTTP del generador ni errores del worker. Se cerraron las conexiones al
finalizar. Los 20 reemplazos por ciclo fueron controlados y espaciados
entre grupos de usuarios. El ensayo no reproduce una caída simultánea
de toda la red ni recalibra la espera de la etapa 13.5.

Los pools de cada serie mantuvieron 10 conexiones de API y 5 de worker
en las muestras de cierre. El máximo de solicitudes en espera de una
conexión de la API fue 14 en ambas series y el del worker fue 0. Las
42 muestras de cierre tuvieron cero esperas, conexiones ocupadas, trabajos
pendientes y reservas de trabajo. Las conexiones libres del pool se
conservaron para reutilizarlas.

#### Efecto de un supervisor cada minuto

En un [control adicional de cinco minutos](configuracion/mediciones-13-6-supervisor.csv)
se probaron los dos planificadores con una cola vacía simulada. Se activaron
las cinco plazas al inicio y se envió una señal por minuto como la que
genera el supervisor. Hubo **50 revisiones antes y 30 después**, un 40 %
menos. La comprobación mide invocaciones del planificador sin MySQL ni n8n
reales. No se debe aplicar el 80 % de ahorro del reposo sin señales a un
servidor donde el supervisor está activo.

#### MySQL y la advertencia de InnoDB

Durante el tramo con ambas series activas, MySQL llegó a 34 conexiones
en las muestras, incluidas las de observación y administración. En las
123 lecturas del proceso durante ese tramo, la memoria pasó de 706,13
a 727,22 MiB, alcanzó 728,66 MiB y el proceso acumuló 53,31 s de CPU.
En el [CSV del proceso](configuracion/mediciones-13-6-mysql.csv) se
conservan también las muestras con una sola serie, hasta el fin del
segundo ensayo. La marca horaria está en UTC.

Se conservó el tamaño de redo configurado en la instancia temporal,
100 MiB. No hubo interbloqueos, incrementos de `Innodb_log_waits` ni
avisos `MY-013865` durante las series. El contador de espera del búfer
y la advertencia de falta de archivo de redo se comprobaron por separado.
Tras el cierre, la conexión de verificación fue la única conectada y no
quedaron bases de prueba.

#### Cierre de la etapa 13.6

La regresión se ejecutó aparte del ensayo de carga. El registro avanzó
499,44 MiB acumulados durante las suites. El tamaño lógico al inicio y
al final fue de 512 bytes. No se volvió a observar el aviso de la etapa
13.5 ni en el registro del proceso ni en la consulta de errores de MySQL.
El origen de aquel aviso puntual sigue sin confirmarse. Se mantuvo la
configuración del motor.

Al 22/12/2026 pasaron 686 pruebas de APP-AHRE y 148 de SERVER-AHRE sin
omisiones, los controles TypeScript de ambos proyectos, las validaciones
de los tres CSV y la revisión de cambios de Git. Las cuatro pruebas nuevas
de `backend/tests/workerIdle.test.ts` cubren el intervalo, las cinco plazas
sin señal, un aviso durante la lectura y la cancelación del temporizador.
Se apagó el MySQL temporal y se retiró su carpeta tras verificar que solo
quedaban bases del sistema.

La etapa 13.7 retoma la medición con proxy, TLS, latencia de red y
supervisor. Estas series locales no validan la capacidad de producción.

### Etapa 13.7 · Capacidad del VPS y proxies

**22 de diciembre de 2026.** Recomiendo conservar el VPS contratado y el
límite predeterminado de 1.000 conexiones WebSocket de la rama local.
La medición con 1.200 conexiones permite explorar el margen en laboratorio.
La capacidad efectiva de producción bajo ese pico sigue sin verificarse.

#### Qué hay en IONOS

Cloudflare confirmó que la zona de `ahre.com.ar` está activa, con el A
apuntando a IONOS y el proxy desactivado. Cloudflare resuelve el nombre.
HTTPS y WSS llegan directamente al Nginx del VPS, que termina TLS y deriva
al Nginx del frontend en el puerto local 3000. El segundo Nginx sirve
la web y reenvía las rutas de API al backend.

Una única consulta pública de salud respondió 200 con TLS válido, protocolo 3
y reglas de negocio 2. El equipo llegó a establecer TCP en 187 ms, terminó
la negociación TLS a los 359 ms y recibió la respuesta completa a los 523 ms.
Son tiempos acumulados de una solicitud. No permiten calcular percentiles
ni estimar la latencia en otros países, redes o dispositivos.

| Recurso del VPS | Observación directa |
| --- | --- |
| CPU y RAM | 4 vCPU y 3.852 MiB de memoria total, sin swap |
| RAM disponible del host | 1.979 y 1.994 MiB en dos lecturas |
| Disco raíz | 116 GiB totales y 106 GiB disponibles según `df -h` |
| Nginx del host | 1.28.3, cuatro procesos de trabajo, 768 conexiones por proceso |
| Nginx del frontend | 1.31.9, cuatro procesos de trabajo, 1.024 conexiones por proceso |
| Servicios | Cinco contenedores de AHRE activos, sin reinicios registrados. Backend, MySQL y worker informaron estado saludable |
| Certbot | Temporizador activo. No se ejecutó una renovación |
| CPU del host | 100 %, 90 % y 99 % ociosa en tres intervalos de un segundo |

Las [dos muestras de consumo](configuracion/mediciones-13-7-vps.csv) se
tomaron entre las 04:07 y las 04:09 UTC. MySQL utilizaba aproximadamente
537 MiB y n8n 456 MiB. El backend consumía unos 49 MiB y el worker entre
44 y 45 MiB. El tráfico de ese momento no representa un pico. Solo se
hicieron consultas de lectura en el VPS.

#### Problema y modificación

Cuando un usuario consultaba sus movimientos, el Nginx externo pedía al
interno cerrar la conexión HTTP después de cada respuesta. Aunque el
teléfono reutilizara su conexión HTTPS al VPS, entre los dos proxies
había que abrir otra conexión TCP para la siguiente petición.

En SERVER-AHRE, `infra/nginx/ahre.com.ar.conf` mantiene el destino en
`127.0.0.1:3000` y crea el grupo `ahre_frontend`. Para HTTP normal se omite
la cabecera `Connection` que antes enviaba `close`. El grupo puede conservar
hasta 32 conexiones inactivas por proceso durante 15 s para reutilizarlas.
Es el plazo para retirar una conexión libre. Ninguna petición tiene que
esperar esos 15 s y no se genera tráfico periódico.

Para WSS se conservan `Upgrade` y `Connection: upgrade`. No se cambiaron
cuotas, autenticación, caché de respuestas ni cabeceras de IP y protocolo.
La plantilla del Nginx externo se instala por separado de los contenedores.
El VPS conserva la configuración anterior.

#### Comparación de seis rondas

Se ejecutaron tres rondas por configuración con la misma API, MySQL,
generador y worker de la etapa 13.6. El orden fue anterior, actual,
actual, anterior, anterior y actual. Cada ronda preparó 10.000 cuentas
sintéticas, abrió 1.200 conexiones WSS en grupos de 20 y renovó 20 de
ellas durante la actividad. Se comprobaron la respuesta 101, la salud,
la redirección a HTTPS y el bloqueo de rutas internas en el primer proxy.

La tabla usa la mediana de tres mediciones por versión. Los percentiles
HTTP corresponden a 1.608 solicitudes durante la actividad. Los recuentos
de conexiones incluyen además los 1.200 tickets iniciales. Se cuentan
identificadores TCP distintos que transportaron al menos una respuesta
HTTP 200 de la carga. Una conexión puede pasar a ser un túnel WSS. No
se deben sumar los 101 a estos indicadores para contar conexiones únicas.

| Indicador por ronda | Antes | Después |
| --- | ---: | ---: |
| Solicitudes HTTP del generador | 2.808 | 2.808 |
| Conexiones TCP que llevaron HTTP entre los dos proxies | 2.808 | 790 |
| Conexiones TCP del generador al Nginx externo que llevaron HTTP | 117 | 147 |
| Negociaciones WSS correctas, incluidas renovaciones | 1.220 | 1.220 |
| Apertura de los 1.200 sockets | 6,13 s | 6,18 s |
| HTTP p50 | 33,70 ms | 11,55 ms |
| HTTP p95 | 45,42 ms | 46,53 ms |
| HTTP p99 | 124,47 ms | 118,68 ms |
| Recepción WebSocket p95 | 9,20 ms | 9,94 ms |
| CPU acumulada de los dos Nginx | 16,06 s | 13,22 s |
| CPU acumulada de los cinco procesos | 21,81 s | 18,94 s |
| Mayor uso de CPU por intervalo sobre cuatro procesadores | 59,37 % | 60,27 % |
| Pico conjunto de memoria residente | 1.113,10 MiB | 1.117,62 MiB |
| Consultas SQL de la API durante la actividad | 10.340 | 10.340 |
| Consultas SQL del worker durante la actividad y descanso | 267 | 267 |

Se usaron un 71,9 % menos conexiones TCP internas para HTTP y los dos
proxies consumieron un 17,7 % menos tiempo de CPU acumulado. Las conexiones
del generador al primer proxy aumentaron, igual que el p95 general. Este
cambio actúa sobre el salto interno. El p95 de cada ronda estuvo entre
43,92 y 49,75 ms antes y entre 44,72 y 63,93 ms después.

| Ruta y operación | p95 anterior | p95 actual |
| --- | ---: | ---: |
| Obtener un ticket de tiempo real | 32,86 ms | 26,01 ms |
| Recuperar eventos de Social | 41,63 ms | 40,18 ms |
| Leer cambios privados | 42,81 ms | 36,71 ms |
| Enviar un gasto privado | 149,52 ms | 157,01 ms |
| Leer el estado de Mercado Pago | 11,80 ms | 7,89 ms |

El envío de gastos fue la operación más lenta. Las lecturas de Mercado
Pago tienen solo ocho muestras por ronda. Las mediciones no establecen
que el proxy cause por sí solo los cambios en cada percentil. En ambas
versiones se verificaron los 90 gastos, las 1.008 entregas y las 80
operaciones sintéticas de Mercado Pago por ronda.

Consultar las [seis rondas](configuracion/mediciones-13-7.csv), el
[detalle por ruta](configuracion/mediciones-13-7-rutas.csv) y las
[instrucciones de reproducción](configuracion/pruebas-optimizacion.md#etapa-137--capacidad-con-dos-proxies-y-tls).

#### Margen y decisión para diez mil usuarios diarios

Un usuario diario puede abrir la app, consultar su saldo local y salir
sin abrir un WebSocket. A modo de ejemplo, si el 12 % de las 10.000
personas usara tiempo real diez minutos al día, serían 12.000 minutos de
conexión, unas 8,3 conexiones simultáneas de media. Si todas coincidieran
durante esos diez minutos, serían 1.200. Los picos reales y la duración
de uso se desconocen. La media diaria no basta para dimensionar el servidor.

Según la [definición de conexiones de Nginx](https://nginx.org/en/docs/ngx_core_module.html#worker_connections),
cada túnel consume una conexión de entrada y una de salida en cada proxy.
Cuatro procesos del host con 768 plazas suman 3.072. El frontend tiene
4.096. No se suman entre capas. En el host el límite blando de archivos
observado fue de 1.024 por proceso de trabajo.

| Túneles activos | Plazas usadas en el Nginx externo | Plazas restantes antes del tráfico HTTP |
| ---: | ---: | ---: |
| 1.000 | 2.000 | 1.072 |
| 1.200 | 2.400 | 672 |
| 1.500 | 3.000 | 72 |

Este cálculo supone reparto uniforme. Hay que descontar conexiones HTTP,
las de reserva y otros usos. Un proceso puede saturarse antes que el resto.
El tope de 1.500 usado solo en el laboratorio deja muy poco margen teórico
si se ocupa por completo en el VPS. No lo trasladaría a producción.
Conservaría el valor predeterminado de 1.000 de la rama local hasta medir
en Linux la ocupación por proceso, las respuestas 503 y los tiempos p95
en horas pico. La revisión de salud no identifica el límite efectivo ni
la revisión exacta del backend que está en producción.

La diferencia entre las dos plataformas importa. El ensayo usa Windows,
cuatro procesadores lógicos compartidos por la API, MySQL, el worker y los
dos proxies, con el generador fuera de esa afinidad. La memoria se muestrea
y se contrasta al final con 3.852 MiB, sin imponer un límite físico de RAM.
Hay un solo proceso por capa de Nginx en Windows. No se reprodujeron
Docker, el kernel de Linux, el reparto entre cuatro procesos por capa,
las descargas de APK ni el consumo de una instancia completa de n8n.

**Costo.** El importe informado es de unos USD 111, sin período de
facturación confirmado. Si cubriera doce meses equivaldría a USD 9,25
por mes. El cambio de plantilla no requiere contratar recursos adicionales.
No hay base para prometer un ahorro en la factura ni para recomendar una
ampliación del plan con estos datos.

#### Prueba de dos horas con la plantilla candidata

La primera ejecución se interrumpió a los 52 minutos. Se descartó para
el cálculo y se repitió desde cero con registro en disco. La serie válida
comenzó el 22/12/2026 a las 15:47:57 UTC y terminó a las 17:47:57 UTC.
Se completaron los 80 ciclos de 90 s con código de salida 0.

Se mantuvieron 1.200 sockets, con 20 reemplazos programados por ciclo.
El generador hizo cuatro tandas de actividad y dejó unos 70 s de descanso
por ciclo. Por cada ciclo se enviaron 25 gastos, se recuperaron los
cambios de 100 salas con diez participantes y se procesaron dos trabajos
de Mercado Pago de diez operaciones sintéticas cada uno. Se enviaron 119
activaciones de supervisor durante el ensayo. Se simularon la señal de
n8n y el proveedor. Los dos proxies, MySQL, API, worker y TLS fueron reales
y se ejecutaron localmente.

| Control de integridad | Resultado |
| --- | ---: |
| Solicitudes HTTP que llegaron a través de ambos proxies, incluidos 1.200 tickets iniciales | 118.960 |
| Aperturas WSS, incluidas 1.600 renovaciones | 2.800 |
| Eventos originales en MySQL | 8.160 |
| Entregas verificadas de Social y Mercado Pago | 80.160 |
| Gastos privados con usuario, monto, revisión y saldo correctos | 2.000 de 2.000 |
| Trabajos completados y operaciones de Mercado Pago guardadas | 160 y 1.600 |
| Colas, reservas o conexiones de base ocupadas al cierre de cada ciclo | 0 |
| Errores del worker, interbloqueos de MySQL o alertas de redo | 0 |
| Consultas SQL de la API durante el reposo | 0 |

El monitor recogió 7.054 muestras de los cinco procesos. El pico conjunto
de memoria residente fue 989,48 MiB. El uso de CPU promedió el 2,04 % de
los cuatro procesadores asignados, con un máximo por intervalo del 42,13 %.
La media incluye los descansos. En las rondas cortas el máximo individual
llegó al 66,31 %. Los máximos de laboratorio no indican cuánta CPU o RAM
quedaría libre en el VPS. El sistema operativo, n8n, Docker, el tráfico
externo y la velocidad por núcleo son distintos.

**Evolución de latencia y memoria.** Se compararon las medianas de los
primeros diez ciclos y los últimos diez. Para HTTPS se añadieron esperas
de 90 ms a cada lado de la solicitud en el generador, como aproximación
a una red con 180 ms de ida y vuelta. El tiempo local se midió aparte.
Los temporizadores pueden exceder su duración mínima y los percentiles
no se suman. WSS no tuvo espera añadida.

| Indicador | Primeros 10 | Últimos 10 |
| --- | ---: | ---: |
| HTTP p95 local | 17,11 ms | 17,84 ms |
| HTTP p95 con espera simulada | 212,97 ms | 213,05 ms |
| WebSocket p95 local | 9,98 ms | 10,40 ms |
| Memoria residente de la API | 145,82 MiB | 150,83 MiB |
| Memoria residente del worker | 78,58 MiB | 84,65 MiB |
| Memoria JS utilizada por el worker | 17,85 MiB | 22,09 MiB |

El p95 con la demora añadida terminó cerca del valor inicial. La memoria
del worker creció y merece seguimiento. Estas dos horas no demuestran
ni descartan una fuga. Al comparar en Linux conviene observar por separado
memoria privada, memoria residente y el mínimo de memoria JS tras cada
recolección de basura.

**Pérdida de una señal.** En los 79 ciclos con aviso directo, la mediana
hasta recibir el último aviso del lote de dos trabajos fue 294,46 ms.
En el ciclo 11 se omitió la señal directa y el lote tardó 29,82 s.
Se recuperaron las operaciones. La fase del temporizador explica por qué
el respaldo puede tardar mucho más de lo observado en 13.6. Los lotes
y el tráfico de ambas etapas son distintos.

La prueba larga solo usó la configuración candidata. La comparación
antes y después se limita a las seis rondas cortas. Las 118.960 solicitudes
equivalen aproximadamente a 16,5 por segundo en promedio con ráfagas y
descansos. No constituyen una prueba de 10.000 usuarios concurrentes.

Datos de la repetición completa en los [80 ciclos](configuracion/mediciones-13-7-ciclos.csv),
[120 muestras de recursos, una por minuto](configuracion/mediciones-13-7-recursos.csv)
y [totales de apertura y cierre](configuracion/mediciones-13-7-cierre.json).

#### Cierre de la etapa 13.7

Pasaron las 686 pruebas de APP-AHRE, las 148 de SERVER-AHRE y las
comprobaciones de TypeScript de los cuatro proyectos. Se cotejaron los
totales de los CSV con el registro de cierre. Se apagaron los servicios
temporales y se retiraron sus datos sintéticos y certificados de prueba.

En producción solo se hicieron consultas de lectura. La plantilla queda
en la rama de trabajo. Antes de desplegarla conviene repetir la comparación
en un entorno Linux equivalente al VPS y revisar el p95 de escritura de
gastos, la memoria del worker y el margen de conexiones por proceso.

## Plan de cierre de las etapas 14 a 17

**Orden revisado el 25 de diciembre de 2026.** Los resultados locales
de las etapas 1 a 14 sirven de referencia. El objetivo inmediato es
actualizar el servidor. Hasta la primera versión estable se admite una
ventana de mantenimiento y se puede exigir la actualización de la APK.
La compatibilidad con la APK anterior deja de ser un criterio de entrega.
Se deben conservar los datos de las cuentas vigentes y las operaciones
pendientes del teléfono. Revisar esta política antes de la versión estable.
La prueba definitiva del celular se hará contra esa versión desplegada.
El despliegue del servidor y la publicación de la APK se harán por separado.

| Etapa | Resultado esperado | Estado |
| --- | --- | --- |
| 14 | Comparación controlada y límites del laboratorio | Laboratorio completado |
| 15 | Servidor actualizado para la APK candidata, con datos preservados y retorno verificado | Completada. [Despliegue](#etapa-154--despliegue-en-producción) y [validación funcional](#etapa-155--validación-funcional-en-producción). Retorno ensayado en aislamiento |
| 16 | APK candidata probada en teléfonos contra el servidor actualizado | [16.1 comparada](#etapa-161--comparación-de-las-revisiones-22-y-23). [16.2 a 16.7 con resultados parciales](#etapas-162-a-167--resultados-de-la-revisión-23). Pendientes batería, sesión remota en Android, dos teléfonos y entrega nativa. |
| 17 | Publicación de la APK verificada y comparación final | Pendiente de 16 |
| 18 | Evaluación de R2 para distribuir APK por separado | Propuesta posterior a la entrega |

En cada paso registrar versión, entorno, resultados, errores y límites.
Las cargas masivas, pruebas destructivas y restauraciones se hacen fuera
de producción. Usar cuentas propias de prueba en los teléfonos. Evitar
publicar información de personas, identificadores, saldos, credenciales,
volcados y registros privados.

### Etapa 14 · Optimización final del servidor

| Paso | Prioridad | Trabajo y criterio de cierre |
| --- | --- | --- |
| 14.1 | Alta | Investigar el registro de gastos privados. Repetir la carga de 13.7, medir dónde se va el tiempo y comparar las mismas escrituras antes y después. Comprobar saldos, revisiones, reintentos y errores. |
| 14.2 | Alta | Seguir la memoria del worker durante una carga prolongada. Comparar memoria residente, privada y mínimos de memoria JS tras la recolección de basura. Investigar si el crecimiento persiste. |
| 14.3 | Media | Mejorar la recuperación de Mercado Pago cuando falta el aviso. Repetir el corte en distintos momentos y medir demora, consultas en reposo, duplicados y operaciones pendientes. |
| 14.4 | Alta | Revisar el margen de Nginx por proceso, conexiones HTTP y WebSocket, archivos abiertos y respuestas 503. Probar ajustes y conservar margen para el resto del tráfico. |
| 14.4.1 | Alta | Preparar y medir A (dos proxies de 14.4), B (API directa y frontend separado) y C2 (un Nginx externo para API y archivos). Comparar la misma carga de app, web y APK antes de elegir. |
| 14.4.2 | Alta | Ampliar la comparación de CPU, RAM, archivos, conexiones y latencias p50, p95 y p99. Incluir reposo, 250 y 350 WSS, 1.000 WSS, reconexiones masivas, sincronización, navegación y descargas simultáneas. |
| 14.4.3 | Alta | Verificar IP y cuotas, HTTPS y certificados, rutas internas, permisos, autenticación, WebSocket, invitaciones, asociación Android, APK y Mercado Pago. Comprobar la continuidad de la app durante una actualización del frontend. |
| 14.4.4 | Alta | [Decisión completada](#etapa-1444--elección-de-b-y-plan-de-implementación). B pasa a la validación en Linux. Se documentaron la implementación, las comprobaciones y el regreso a A. Sin despliegue. |
| 14.5 | Alta | [Laboratorio completado](#comparación-en-linux-con-una-sola-entrada). Se midieron A, B y C2, con resistencia de B, retorno y prueba funcional de Compose. Falta confirmar la capacidad del VPS con generador externo y servicios equivalentes antes de migrar. |

### Etapa 15 · Actualización del servidor en producción

1. **15.1 · Inventario.** Identificar las versiones instaladas, la configuración de Nginx y Compose, los volúmenes activos de MySQL y n8n y los servicios que escriben. Guardar en privado los controles de cuentas, depósitos, movimientos, revisiones, lotes, eventos, dispositivos, vinculaciones y trabajos pendientes. Distinguir datos sincronizados de operaciones que solo estén en el teléfono.
2. **15.2 · Respaldo y retorno.** Preparar una copia protegida y verificable de MySQL y n8n, configuración, claves e imágenes anteriores. Ensayar la restauración en aislamiento sin envíos. Comparar integridad y tiempo de recuperación. Planificar cómo detener el cambio ante errores y cómo volver a la versión previa conservando escrituras nuevas. Seguir la guía de IONOS de SERVER-AHRE.
3. **15.3 · Preparación del corte.** Verificar el contrato entre el servidor y la APK candidata, incluidos los eventos y la sincronización incremental. Antes del corte, sincronizar las operaciones pendientes del teléfono o protegerlas si quedan sin enviar. Coordinar la pausa de uso y evitar ofrecer una APK incompatible como descarga vigente. Preparar el commit y PR de SERVER-AHRE. Verificar la imagen final, el certificado servido, la renovación HTTPS y las métricas de conexiones, CPU, RAM, colas, errores y tiempos.
4. **15.4 · Nginx y despliegue.** Conservar A como base del primer despliegue, según la [decisión de 14.5](#decisión-al-terminar-145). Separar el cambio a B hasta verificar el pico con descargas, la imagen final y el regreso a A. Actualizar juntos la API y el worker compatibles sobre los volúmenes existentes. Validar la configuración efectiva de Nginx y las rutas públicas e internas. No cambiar DNS ni R2 en este paso.
5. **15.5 · Comprobación inmediata.** Comprobar salud, autenticación, sincronización y WSS con el protocolo de la candidata. Revisar el worker y n8n. Comparar los datos con el inventario vigente al inicio del corte. Si hay trabajos pendientes, verificar que puedan continuar sin duplicar movimientos. Detener la entrega ante pérdida de datos, fallos del nuevo contrato o errores persistentes. Registrar versión y hora efectivas antes de pasar a 16.

#### Datos de ensayo y datos que se deben preservar

- **PC.** Las series recientes usaron SQLite en memoria o MySQL temporal en loopback. [El generador](../scripts/proxyCapacity.mjs) valida el directorio de MySQL y elimina el esquema aleatorio al terminar. [El lanzador de Linux](../scripts/proxyLinuxLab.sh) detiene MySQL y retira su directorio temporal. Se retiró la distribución de 14.5. Los CSV de `docs/configuracion/` y las salidas de `.expo/` documentan mediciones.
- **Inventario histórico local.** El 25 de diciembre se retiraron exclusivamente `dist/mysql-test/`, `dist/mysql-test.zip` y `dist/mysql-test-data/` del 2 de noviembre, incluido su esquema manual. Se comprobó la ausencia de las tres rutas. Los archivos sumaban 1,63 GiB.
- **VPS.** Los volúmenes montados en los servicios de producción contienen datos persistentes. El ensayo de la migración del 8 de diciembre usó copias del entorno anterior. Tratar los volúmenes históricos como potencialmente sensibles aunque los contenedores estén detenidos. Verificar su procedencia y el respaldo antes de decidir su retención. No usar la limpieza general de Docker ni el reinicio de cuentas para liberar espacio.

### Etapa 16 · Pruebas en celulares con el servidor actualizado

Registrar la versión desplegada. Instalar la candidata firmada sobre la
app existente sin borrar datos. Verificar el acceso, los saldos y los
pendientes offline antes de retomar el uso habitual. Medir la candidata
en el mismo Android de gama baja, cinco veces en frío y en caliente
cuando corresponda. Comparar con referencias previas solo cuando las
condiciones sean comparables. Mantener la candidata fuera del catálogo
público hasta aprobarla.

1. **16.1** Medir desde la apertura y la autenticación hasta ver el saldo.
2. **16.2** Registrar RAM, batería y CPU durante actividad y reposo.
3. **16.3** Medir fluidez, cuadros perdidos y tiempos de SQLite con historiales grandes.
4. **16.4** Comprobar gráficos de todo el período, filtros y carga automática de tarjetas en Estadísticas y Mercado Pago. Verificar selección, gestos, Atrás y accesibilidad.
5. **16.5** Cortar la conexión y alternar Wi-Fi y datos móviles. Verificar avisos y envío de operaciones pendientes una sola vez.
6. **16.6** Probar Social y sincronización en dos teléfonos. Comparar identificadores, saldos y cursores con el servidor.
7. **16.7** Probar notificaciones, enlaces, segundo plano y recuperación de eventos omitidos sin duplicarlos.

### Etapa 17 · Publicación y validación final

1. **17.1** Cerrar la revisión de APP-AHRE, sus pruebas y el PR. Vincular la versión de servidor que se probó.
2. **17.2** Publicar la misma APK validada en 16 tras verificar firma, identificador, versión, tamaño y SHA-256. Verificar catálogo, descarga y actualización.
3. **17.3** Supervisar los flujos principales y comparar con las referencias iniciales, explicando las diferencias de entorno.
4. **17.4** Consolidar el informe, las guías de operación y el historial de versiones efectivamente publicadas.

### Etapa 18 · Descargas con Cloudflare R2

Propuesta independiente para después de la entrega. Evaluar costos y
almacenamiento, dominio de descarga, compatibilidad con enlaces anteriores,
publicación de APK firmadas y recuperación de descargas interrumpidas.
Antes de migrar, medir de nuevo el pico con el generador separado,
comparar el tráfico de IONOS y comprobar la integridad del archivo.
La consulta previa no habilitó R2 ni modificó la zona.

### Etapa 14.1 · Sincronización de gastos privados

**25 de diciembre de 2026.** El p95 de `POST /sync` pasó de 149,52 a
157,01 ms entre las dos plantillas de Nginx de 13.7. El reloj de esa
prueba empieza después de guardar el movimiento y el saldo en SQLite.
Mide el envío al servidor hasta leer la respuesta. Para medir cuánto
tarda una persona en ver su saldo actualizado falta la prueba de Android.

#### Dónde se midió la espera

El [perfilador del laboratorio](../scripts/expenseProfile.mjs) identifica
cada envío y registra cuatro tramos en el mismo equipo. El primero va desde
el inicio de la petición hasta que el cliente HTTP de Node anuncia que va a
enviar los encabezados. Luego se miden el recorrido hasta la API, el
procesamiento dentro de la API y la devolución hasta leer el JSON. Los
percentiles de cada tramo corresponden a solicitudes posiblemente
distintas. Para estudiar la cola de la distribución también se toman las
cinco solicitudes más lentas de cada ronda y se examinan sus propios tiempos.

#### Qué cambió en el servidor

Antes, en `SERVER-AHRE/backend/src/syncState.ts`, `cargarEstado` pedía
por separado las filas de transferencias, ejecuciones de recurrencias y
siete tablas de Social, incluso cuando la cuenta nunca las había usado.
Ahora `filtrarVacias` ejecuta una sentencia con nueve comprobaciones
`EXISTS` por usuario dentro de la misma transacción. MySQL sigue
comprobando las nueve tablas. El servidor evita enviar un pedido de
lectura separado por cada tabla vacía y mantiene la consulta completa
para cada tabla con filas de la cuenta.

Se aplica a lotes con movimientos solos o acompañados de depósitos.
Las importaciones iniciales y los lotes con otras clases de cambios
conservan su recorrido. Se mantienen la comprobación de sesión, el
bloqueo de cuenta, la revisión del lote, las referencias financieras,
las reglas para el saldo y la confirmación de MySQL. No se cambiaron
temporizadores, límites de conexiones ni código de la app en esta etapa.

El ahorro depende de los datos. Con las nueve tablas vacías se evitan
ocho viajes a MySQL. Con una sola vacía se empata la cantidad de viajes
y con las nueve pobladas se agrega uno. Estos dos últimos casos no tienen
mediciones de latencia propias. Las cuentas de gasto de esta carga son
distintas de las que usan Social.

#### Comparación antes y después

Tres rondas por versión en Windows con MySQL temporal, API, worker,
HTTPS y los dos Nginx de 13.7. Se mantuvieron cuatro procesadores
lógicos para esos servicios y la misma plantilla con conexiones
reutilizables. El orden fue anterior, actual, actual, anterior, anterior
y actual. La primera ronda se hizo antes de compilar el cambio. Las otras
dos referencias restauraron en memoria el recorrido anterior. Una ejecución
exploratoria sin medición del cliente quedó fuera de la comparación.

Cada ronda usó 10.000 cuentas sintéticas, 1.200 sockets simultáneos,
2.808 solicitudes HTTP y 90 envíos de gastos en cuatro tandas, con hasta
cinco escrituras simultáneas. Se informa la mediana de los tres valores
de cada indicador por versión. El p95 es el tiempo que alcanzó o mejoró
el 95 % de las solicitudes. Los valores de 13.7 orientaron la investigación.
La base de esta comparación se volvió a medir con el mismo perfilador.

| Indicador | Antes | Después | Variación |
| --- | ---: | ---: | ---: |
| Consultas para reconstruir el estado de un gasto | 12 | 4 | −66,7 % |
| Consultas de toda la petición de gasto | 29 | 21 | −27,6 % |
| Consultas de la API en el ciclo de actividad | 10.340 | 9.620 | −7,0 % |
| Carga del estado previo p95 | 15,30 ms | 6,78 ms | −55,7 % |
| Tiempo dentro de la API p50 | 13,38 ms | 14,54 ms | +8,7 % |
| Tiempo dentro de la API p95 | 36,50 ms | 28,73 ms | −21,3 % |
| Espera previa al envío p95 | 127,79 ms | 127,64 ms | −0,1 % |
| Solicitud completa p50 | 28,80 ms | 23,74 ms | −17,6 % |
| Solicitud completa p95 | 140,77 ms | 144,42 ms | +2,6 % |
| Solicitud completa p99 | 156,12 ms | 159,84 ms | +2,4 % |

**Las cinco solicitudes más lentas de cada ronda.** En este grupo la
mediana del tiempo previo al envío fue de 134,74 ms antes y 133,38 ms
después. Dentro de la API fueron 5,29 y 5,04 ms respectivamente. El
tiempo dominante transcurrió en el generador antes de enviar los
encabezados. La medición no separa preparación, disponibilidad de conexión
y negociación TLS. Tampoco determina cuánto tardaría el cliente Android.

**Conclusión.** Se evitaron 720 viajes de la API a MySQL por ronda con
los mismos gastos. Bajó el p95 del servidor, aunque la mediana interna
subió. El p95 completo varió entre 136,74 y 145,24 ms antes y entre 139,56
y 144,78 ms después. Con tres rondas por grupo y rangos superpuestos no
se puede atribuir la diferencia a un cambio concreto ni afirmar que se
haya resuelto el tiempo de espera completo. Repetir en Linux en 14.5 y
medir en el teléfono en 16.1 y 16.5.

En las seis rondas se comprobaron los 540 gastos de 25, cada uno con el
usuario correcto, revisión 1 y saldo final 975 sobre 1.000. En cada
ronda se verificaron 1.008 entregas y 80 operaciones simuladas de Mercado
Pago. No quedaron trabajos pendientes ni hubo interbloqueos. La API
registró cero consultas SQL en los descansos medidos.

Consultar las [seis rondas en CSV](configuracion/mediciones-14-1.csv)
y la [guía para reproducirlas](configuracion/pruebas-optimizacion.md#etapa-141--sincronización-de-gastos-privados).

#### Cierre de 14.1

Pasaron las 686 pruebas de APP-AHRE y las 150 de SERVER-AHRE, sin
omisiones, y los controles de TypeScript de ambos repositorios.
Se agregaron pruebas de lectura con tablas vacías, parciales y pobladas
y una comprobación con MySQL de la separación entre cuentas. Las pruebas
de reintentos y escrituras concurrentes conservaron saldos y revisiones.
Se retiró la instancia temporal tras verificar que no quedaban bases
de prueba. El cambio sigue en la rama local, sin despliegue.

### Etapa 14.2 · Memoria del worker de Mercado Pago

**25 de diciembre de 2026.** En las dos horas de 13.7 la memoria residente
del worker pasó de 78,58 a 84,65 MiB y el uso de JavaScript de 17,85 a
22,09 MiB al comparar las primeras y últimas diez muestras. Esos registros
no indicaban cuándo se había ejecutado el recolector. Esta etapa distingue
la memoria que se usa temporalmente al contar pagos de la que permanece
ocupada una vez terminado el trabajo.

#### Qué se cambió

En `SERVER-AHRE/backend/src/integrations/notifications.ts`,
`actualizarAvisoMp` pedía a MySQL el estado y la marca de revisión de
cada operación visible. Node.js conservaba una lista con esas filas y
creaba otra con `filter` solo para obtener su longitud.

Ahora MySQL calcula `COUNT(*)` y un conteo condicional de operaciones
pendientes o que requieren revisión. Devuelve una fila con dos números.
Se mantiene el filtro de cuenta, versión, operaciones descartadas,
posibles duplicados y pagos registrables. Una operación que cumple las
dos condiciones de pendiente se cuenta una sola vez. El mismo cambio
beneficia al worker al completar una consulta y a la API al registrar
una decisión. Se conserva la transacción y el mensaje que ve el usuario.

El cambio reduce las filas transferidas y los objetos que se crean en
Node.js. MySQL aún debe examinar las operaciones de la cuenta. La
cantidad de consultas de resumen se mantiene en una por trabajo.
No se modificaron límites, intervalos ni la memoria asignada al servicio.

#### Cómo se midió

Se usaron procesos locales separados para el worker, la API y el
generador en Windows, Node 24 y MySQL 8.4. Solo se simuló la búsqueda
de pagos del proveedor. Se probaron avisos internos y registros en
MySQL. No se ejecutaron Settlement, n8n ni envíos push al teléfono.

Cada ejecución arranca con un worker nuevo, cinco plazas de trabajo y
el límite de cinco peticiones por segundo. Se preparan 200 cuentas sin
historial y otras 20 con 10.000 operaciones cada una, mitad registradas
y mitad pendientes. Se procesa un trabajo por cuenta en cada lote. Cada
trabajo incorpora diez pagos nuevos.

1. Diez lotes de veinte cuentas nuevas sirven de control.
2. Sesenta lotes sobre las mismas veinte cuentas llevan cada historial
   de 10.000 a 10.600 operaciones. Se verifica el aviso después de cada lote.
3. Tras veinte segundos de reposo se vuelve a medir la memoria y se
   comprueban la cola, los eventos, las operaciones y las reservas.

El diagnóstico solicita la recolección de basura entre lotes solo en
el proceso de laboratorio. El control natural deja que Node.js administre
la memoria durante la actividad y solicita la recolección tras el reposo
final. Una medición de memoria privada recoge lo comprometido para el
proceso. La memoria residente mide las páginas presentes en RAM. La
memoria JS indica el espacio del montón utilizado por JavaScript. Estas
cifras se superponen y no se deben sumar.

#### Cómo se separaron las ejecuciones

Antes del apagado se completó una referencia de 1.400 trabajos y se
detuvo la versión nueva después de 380. Ambas quedaron en el
[archivo previo](configuracion/mediciones-14-2-previas.csv), con
`completa=0` para la serie parcial. Se excluyeron las dos del cálculo.

Tras el reinicio se preparó una instancia nueva de MySQL y se repitió
cada versión desde cero. Se usó la rama local de SERVER-AHRE sobre
`39c09bc`. El [generador](../scripts/workerMemory.mjs) restaura en el
proceso de referencia únicamente la consulta anterior y su filtrado en
JavaScript. El resto del código y los límites coinciden. En cada par, las
dos versiones corren a la vez con bases de datos separadas sobre la misma
instancia. Comparten recursos del equipo, lo que puede afectar los tiempos.

El [consolidador](../scripts/summarizeWorker.mjs) verifica el orden de
los lotes, las filas devueltas y los totales de cierre. También se probó
con la serie interrumpida para comprobar que la rechaza.

#### Diagnóstico con recolección entre lotes

Las dos ejecuciones duraron 320,08 y 320,59 segundos. En las 200 cuentas
nuevas la memoria residente mediana fue de 85,04 MiB antes y 85,30 MiB
después. La diferencia apareció al procesar historiales grandes.

| Indicador del worker en los 60 lotes con historial | Antes | Después |
| --- | ---: | ---: |
| Consultas para los avisos | 1.200 | 1.200 |
| Filas recibidas por esas consultas | 12.366.000 | 1.200 |
| Pico de memoria residente muestreado | 151,25 MiB | 102,42 MiB |
| Mediana de memoria privada al terminar cada lote | 110,62 MiB | 75,62 MiB |
| Mediana del mayor uso de JS al recibir las filas de cada lote | 43,66 MiB | 24,09 MiB |
| Mediana de memoria JS tras la recolección | 17,96 MiB | 17,89 MiB |
| Tiempo de CPU del worker durante estos lotes | 11,05 s | 9,22 s |
| Mediana de los tiempos medios por consulta de resumen | 16,19 ms | 15,80 ms |
| Mediana de duración de un lote de veinte trabajos | 4.034,72 ms | 4.045,99 ms |

El tiempo de CPU se calcula desde el cierre del último lote de control
hasta el cierre del último lote con historial. Incluye el diagnóstico.
Con el límite de cinco solicitudes por segundo, el lote siguió tardando
alrededor de cuatro segundos. La duración incluye la espera del proveedor
simulado y la detección del fin desde el generador.

**Evolución del mínimo de memoria JS después de la recolección.** Cada
columna muestra el menor valor de diez lotes consecutivos con historial,
en MiB. Se excluyen los lotes de control y el reposo final.

| Versión | 1 a 10 | 11 a 20 | 21 a 30 | 31 a 40 | 41 a 50 | 51 a 60 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Anterior | 17,503 | 17,720 | 17,949 | 17,962 | 17,974 | 18,009 |
| Actual | 17,454 | 17,650 | 17,879 | 17,881 | 17,889 | 17,916 |

La subida fue más lenta en la segunda mitad. Entre los bloques 21 a 30
y 51 a 60, el mínimo subió 0,060 MiB antes y 0,037 MiB después. Tras
20 segundos de reposo y una última recolección quedaron 17,960 y
17,885 MiB de memoria JS respectivamente. En ese mismo punto, la memoria
residente fue de 147,43 y 102,02 MiB. El tamaño del proceso por sí solo
no indica cuántos objetos de JavaScript siguen en uso.

#### Control con la gestión normal de memoria de Node.js

Las ejecuciones duraron 318,30 y 317,51 segundos. En las cuentas nuevas
la mediana de memoria residente fue de 81,65 y 81,63 MiB respectivamente.
La tabla siguiente usa solo los 60 lotes con historial grande. Durante
la actividad no se pidió ninguna recolección de basura desde el ensayo.

| Indicador del worker | Antes | Después | Variación |
| --- | ---: | ---: | ---: |
| Filas de MySQL recibidas para calcular 1.200 avisos | 12.366.000 | 1.200 | −99,99 % |
| Pico de memoria residente muestreado | 199,12 MiB | 135,68 MiB | −31,9 % |
| Mediana de memoria residente al terminar cada lote | 176,79 MiB | 124,45 MiB | −29,6 % |
| Mediana de memoria privada al terminar cada lote | 183,53 MiB | 115,61 MiB | −37,0 % |
| Mediana del mayor uso de JS al recibir las filas de cada lote | 56,51 MiB | 33,66 MiB | −40,4 % |
| Tiempo acumulado de CPU del worker | 8,83 s | 6,03 s | −31,7 % |
| Mediana de los tiempos medios por consulta de resumen | 16,34 ms | 16,30 ms | −0,3 % |
| Mediana de duración de un lote de veinte trabajos | 4.039,22 ms | 4.031,08 ms | −0,2 % |

Los totales coinciden con el escenario. El primer lote con historial
devolvía 200.200 filas y el último 212.000. Ahora cada uno devuelve
20 filas, una por aviso. El ahorro corresponde al resultado transmitido
entre MySQL y el worker. El motor sigue examinando las operaciones y la
mediana de tiempo por lote cambió menos de 9 ms.

Tras 20 segundos de reposo y la última recolección, JavaScript conservó
16,390 MiB antes y 16,401 MiB después. La memoria residente del proceso
fue de 193,15 y 135,56 MiB, respectivamente. La memoria externa de Node
terminó en 4,554 MiB en ambas ejecuciones.

#### Interpretación y alcance

**Se redujo el costo temporal de contar pagos de cuentas con historial
grande.** La diferencia en los picos se repitió con y sin recolección
entre lotes. El cambio apenas modificó la memoria JS en uso tras la
limpieza final. Los datos no demuestran una fuga de memoria ni que se
haya corregido una. Tampoco permiten atribuir a esta consulta el aumento
de 13.7, donde los trabajos usaban cuentas distintas con pocos pagos.

Cada ejecución de 14.2 procesó 1.400 trabajos en unos cinco minutos,
frente a 160 en dos horas en 13.7. La carga concentrada ayuda a observar
el efecto del tamaño del historial. Es una sola ejecución por combinación
de versión y modo. No reproduce varios días de servicio, el entorno Linux
ni la memoria de todo el VPS. Para 14.5 queda repetir en Linux con el
tráfico mixto y observar si los mínimos de memoria tras la limpieza
siguen creciendo cuando la cantidad de trabajo se mantiene estable.

**Integridad.** Las cuatro ejecuciones terminaron con código 0. En cada
una se verificaron 1.400 trabajos, 1.400 eventos y 214.000 operaciones
en la base, incluidas 200.000 iniciales y 14.000 nuevas. El worker
entregó los avisos a la API local y se cotejaron los dos contadores de
cada cuenta. No hubo errores del worker, trabajos incompletos ni reservas
pendientes al cierre. Las cuatro series suman 5.600 trabajos sintéticos.

Consultar las [288 muestras de las cuatro series completas](configuracion/mediciones-14-2.csv)
y la [guía para reproducirlas](configuracion/pruebas-optimizacion.md#etapa-142--memoria-del-worker-de-mercado-pago).

#### Cierre de 14.2

Pasaron los controles de TypeScript, 686 pruebas de APP-AHRE y 151 de
SERVER-AHRE, sin fallos ni omisiones. La prueba de MySQL añadida en
`backend/tests/api.test.ts` comprobó aislamiento entre cuentas y
versiones, pagos descartados, posibles duplicados, revisiones, cierre
del aviso y ausencia de una lectura del historial completo en Node.js.
Se retiraron las bases temporales de ambas sesiones. Los cambios quedan
en la rama de trabajo, sin despliegue en producción.

### Etapa 14.3 · Recuperación de avisos al worker

**25 de diciembre de 2026.** En el ciclo 11 de la etapa 13.7 se dejaron
trabajos pendientes en MySQL sin avisar al proceso que importa los pagos
(worker). El lote tardó 29,82 s. Para averiguar cuándo se puede evitar esa
espera, se repitió el ensayo con dos cuentas y se separaron tres situaciones.

- Si la API intentaba avisar y se cortaba la comunicación, abandonaba el
  envío tras el primer error. Ahora vuelve a intentarlo hasta dos veces.
- Si el worker ya había revisado la cola pero la API todavía esperaba su
  respuesta, un nuevo trabajo podía quedar cubierto por un aviso anterior
  que en realidad había llegado demasiado pronto. Ahora queda un aviso
  adicional para las altas que se confirman mientras el envío está en curso.
- Si se escribe directamente en MySQL sin pasar por la función que encola
  y sin emitir ninguna señal, el worker sigue dependiendo de su revisión
  de respaldo. **La demora del caso original de 13.7 sigue siendo posible.**

#### Qué cambió en SERVER-AHRE

1. En `backend/src/integrations/mercadoPago.ts`, las funciones que crean o
   retoman una consulta marcan la transacción si hay trabajo pendiente.
   También lo hacen si se vuelve a pedir un trabajo aún pendiente.
   Se retiraron tres llamadas manuales de `integrations/router.ts`.
   El lote diario de n8n mantiene un aviso común al terminar.
2. En `backend/src/database.ts`, después de que MySQL confirma la transacción
   y se libera la conexión, la API publica una sola activación por transacción
   marcada. Si la operación se revierte, no envía nada. La respuesta al
   usuario puede salir sin esperar al worker.
3. En `backend/src/integrations/dispatch.ts`, se agrupan los avisos simultáneos
   y se conserva un envío siguiente si llega trabajo durante el anterior.
   Ante un fallo de transporte, un 408 o un 5xx, se repite únicamente el
   aviso privado `POST /despertar`, con pausas de 250 ms y 1 s. El límite
   por intento sigue en 2 s. Un 403 detiene los intentos. MySQL conserva
   la cola y las reservas. Los reintentos no crean otra importación.

#### Mediciones locales del antes y el después

Cada celda de tiempo corresponde a una ejecución, desde el retorno de la
transacción hasta que la API aceptó los avisos de resultado de ambas cuentas.
El inicio del trabajo se mide aparte en el CSV. La API, el worker y MySQL
son reales en local. Se simuló Search de Mercado Pago con 50 ms por página,
sin n8n, tráfico de producción ni entrega a un teléfono. Los cortes simulados
fallaron de inmediato. Un fallo que agote el plazo de red tardará más.

| Escenario | Antes | Después | Sentencias SQL del worker antes → después |
| --- | ---: | ---: | ---: |
| Aviso normal | 294,72 ms | 290,63 ms | 72 → 72 |
| Primer envío perdido tras 0,2 s de espera | 29.946,47 ms | 556,17 ms | 66 → 72 |
| Primer envío perdido tras 10 s | 20.154,60 ms | 540,41 ms | 66 → 72 |
| Primer envío perdido tras 25 s | 5.130,87 ms | 538,85 ms | 66 → 72 |
| Primeros dos envíos perdidos | 29.962,07 ms | 1.542,30 ms | 66 → 72 |
| Trabajo nuevo mientras volvía la respuesta anterior | 30.073,15 ms | 293,35 ms | 81 → 87 |
| Alta por la función de consulta sin llamada manual al worker | 29.942,64 ms | 292,28 ms | 66 → 72 |
| El worker recibió el aviso y se perdió la respuesta | 292,61 ms | 291,07 ms | 72 → 84 |
| Fallaron todos los envíos al worker activo | 29.939,80 ms | 29.939,50 ms | 66 → 66 |
| Escritura directa en MySQL sin emisor | 29.950,18 ms | 29.944,21 ms | 66 → 66 |
| Reposo durante 31 s | 1 revisión | 1 revisión | 3 → 3 |

En el primer corte, la primera reserva pasó de 29.663,50 a 263,03 ms.
El ahorro se concentra en el tiempo que los trabajos pasaban en cola.
Las diferencias de pocos milisegundos en el caso normal no demuestran una
mejora. La revisión compartida sigue programada cada 30 s y la app no
agregó consultas periódicas.

**Costo y límites.** Cuando solo faltó la respuesta, el worker recibió
dos señales en vez de una e hizo 12 sentencias SQL adicionales. En las
diez pruebas con trabajo de cada versión se completaron 20 trabajos,
20 peticiones simuladas, 200 operaciones y 20 eventos, sin peticiones
duplicadas por cuenta dentro de un caso, reservas abiertas ni pendientes.
Una caída de la API entre la confirmación y el envío también puede dejar
el trabajo esperando el respaldo. Si el propio worker está apagado, habrá
que esperar a que vuelva a arrancar.

Consultar las [22 mediciones](configuracion/mediciones-14-3.csv) y la
[guía de reproducción](configuracion/pruebas-optimizacion.md#etapa-143--recuperación-de-avisos-al-worker).

#### Cierre de 14.3

Pasaron los controles de TypeScript y las 686 pruebas de APP-AHRE
y 153 de SERVER-AHRE, sin fallos ni omisiones. Se comprobó el envío tras
el commit, la reversión sin aviso, el límite de tres intentos y el caso de
1.000 solicitudes durante otro envío, que generaron un solo aviso adicional.
También se volvió a ejecutar la referencia con `--antes` sobre el backend
nuevo. El caso normal tardó 293,24 ms y el de avisos superpuestos,
30.070,67 ms. Este control adicional quedó fuera de las 22 mediciones.

Se eliminaron los esquemas de prueba y se cerró y retiró la instancia
temporal de MySQL. No hubo despliegue. El siguiente paso es la etapa
14.4, sobre conexiones, archivos abiertos y respuestas 503 de Nginx.

### Etapa 14.4 · Margen de Nginx por proceso

**25 de diciembre de 2026.** En 13.7 se estimó el margen total de cuatro
procesos. Esa suma oculta el problema de un reparto desigual. Una sala
puede seguir recibiendo cambios por un WebSocket ya abierto mientras una
solicitud nueva para ver el saldo ni siquiera llega al servidor.

#### Qué se cambió

Se agregó `infra/nginx/capacity.conf.example` en SERVER-AHRE. Propone
1.536 plazas por proceso en el Nginx externo y en el frontend. Se eligió
ese valor para dejar margen sobre las 1.084 conexiones del escenario más
exigente. Es un candidato para validar en Linux. Se mantuvieron los plazos,
la reutilización de HTTP y la lógica de la API. El VPS sigue sin cambios.

| Parámetro por proceso | Referencia de 13.7 | Solo host | Ambos proxies |
| --- | ---: | ---: | ---: |
| Conexiones del Nginx externo | 768 | 1.536 | 1.536 |
| Conexiones del frontend | 1.024 | 1.024 | 1.536 |
| Conexiones HTTP inactivas al siguiente salto, máximo en el laboratorio | 32 | 32 | 32 |

En APP-AHRE, `scripts/proxyLoad.mjs` admite límites independientes y cuenta
las advertencias de saturación. El nuevo `scripts/proxyCapacity.mjs` abre
sesiones sintéticas a través de HTTPS y WSS. Se usaron MySQL 8.4, la API
real y dos Nginx 1.28.2 de Windows en loopback con un proceso por capa.
La [implementación para Windows](https://nginx.org/en/docs/windows.html)
no permite reproducir el reparto entre cuatro procesos activos de Linux.

#### Cómo se comparó

Se rotó el orden de las tres variantes durante tres rondas. Cada proceso
recibió primero 250 WebSockets, el promedio de 1.000 repartidos entre cuatro.
Luego se concentraron 350 en un proceso para simular un reparto desigual.
Se retuvieron peticiones HTTPS a salud justo antes de que la API consultara
MySQL para que las conexiones se superpusieran. Al liberar la barrera se
comprobó el código HTTP y el protocolo. Se contaron también los cortes sin
respuesta. La carga concentrada es deliberada y no estima cuántas personas
abren la app en un día.

En las primeras pruebas de diagnóstico se detectó un corte incluso durante
un control ligero tras una ráfaga fallida. Se ajustó el medidor para contar
esas solicitudes por separado en vez de abortar. Las tablas incluyen solo
las tres rondas completas del mismo ensayo.

#### Solicitudes de las ráfagas con respuesta HTTP 200

| Por proceso, en cada ronda | Antes | Solo host | Ambos proxies |
| --- | ---: | ---: | ---: |
| 250 WSS + 96 HTTP | 288/288 | 288/288 | 288/288 |
| 350 WSS + 128 HTTP | 33/384 | 384/384 | 384/384 |
| 350 WSS + 192 HTTP | 21/576 | 396/576 | 576/576 |
| **Total de las tres rondas** | **342/1.248** | **1.068/1.248** | **1.248/1.248** |
| Porcentaje completado | 27,4 % | 85,6 % | 100 % |
| Cortes TCP sin respuesta HTTP | 906 | 0 | 0 |
| Respuestas 502 | 0 | 180 | 0 |
| Respuestas 503 durante las ráfagas | 0 | 0 | 0 |
| WebSockets perdidos al terminar las ráfagas | 0 | 0 | 0 |

Los registros mostraron advertencias de falta de conexiones en el host
con la referencia inicial y en el frontend al ampliar solo el host. En
este segundo caso hubo 61, 59 y 60 respuestas 502 en la ráfaga mayor.
Contar solo los 503 habría ocultado los dos problemas. El 27,4 % se
refiere a esta mezcla de ráfagas provocadas en un proceso. No es una
estimación de la disponibilidad del servicio en producción.

#### Control de latencia aparte

Antes de cada ráfaga se hicieron 40 consultas a salud en grupos de 10
sin retenerlas. La tabla indica la mediana de los nueve p95 de solicitudes
exitosas de cada variante. Los cortes quedan fuera de la latencia y se
muestran en el recuento de respuestas.

| Control | Antes | Solo host | Ambos proxies |
| --- | ---: | ---: | ---: |
| Solicitudes completadas | 351/360 | 360/360 | 360/360 |
| Mediana de los p95 | 47,81 ms | 47,87 ms | 47,28 ms |

Las diferencias de tiempo son pequeñas. La mejora observada es que más
solicitudes llegan a destino bajo presión. Ninguna medición permite
afirmar que el teléfono cargará sus datos en 47 ms.

#### Por qué hace falta margen en las dos capas

Según [cómo cuenta Nginx las conexiones](https://nginx.org/en/docs/ngx_core_module.html#worker_connections),
cada túnel ocupa una conexión de entrada y otra de salida por proxy. Las
solicitudes HTTP simultáneas mientras esperan al backend también necesitan
ambas. En la última ráfaga, 350 túneles más 192 solicitudes exigieron
2 × (350 + 192) = 1.084 conexiones. El límite original del host quedaba
316 por debajo y el del frontend, 60 por debajo. Ampliar únicamente el host
permitió llegar al segundo límite.

Con ambas capas ajustadas se observaron 1.084 conexiones TCP establecidas
por proceso en la muestra de mayor carga. La diferencia con 1.536 es 452
plazas (29,4 %), antes de descontar escuchas, otras conexiones y actividad
que haya quedado fuera de la muestra. No son 452 WebSockets disponibles.

#### Archivos abiertos y límite de la medición

En 13.7 se observaron 1.024 archivos como límite blando del worker del
host y del proceso principal del frontend. El límite efectivo de cada hijo
del contenedor debe verificarse. Los 1.084 sockets de la muestra ya superan
1.024 sin contar logs y otros archivos. Por eso la referencia para Linux
incluye [worker_rlimit_nofile](https://nginx.org/en/docs/ngx_core_module.html#worker_rlimit_nofile)
de 4.096. Este valor es una propuesta de margen, sin validación en Linux.
Verificar también los límites duros del servicio y del contenedor.

En Windows se contaron los recursos abiertos de cada proceso (handles).
Incluyen sockets y otros objetos del sistema. No permiten inferir el
número exacto de descriptores de archivo de Linux. Las instrucciones de
lectura de `/proc` y de reversión quedaron en la guía de IONOS de SERVER-AHRE.

| Muestra con 350 WSS y 192 HTTP, por proceso | Antes | Solo host | Ambos proxies |
| --- | ---: | ---: | ---: |
| TCP establecidas en el host | 718 | 962–966 | 1.084 |
| TCP establecidas en el frontend | 722 | 962–966 | 1.084 |
| Handles del host | 883 | 1.128–1.132 | 1.249 |
| Handles del frontend | 873 | 1.113–1.117 | 1.235 |

La configuración candidata mantuvo más conexiones y usó más recursos
porque atendió la carga completa. Los valores menores de las otras
variantes se tomaron después de perder parte del tráfico.

#### Cuándo se espera un 503

Solo en el proceso local de la prueba, el límite de la API se fijó en
350 WSS para llegar al máximo con un único proceso por proxy. En las
nueve combinaciones de ronda y configuración, la petición adicional de
ticket y el intento de apertura devolvieron 503 con `Retry-After: 15`.
Los 18 rechazos son controles intencionales fuera de las ráfagas. En las
nueve pruebas se liberó una plaza, entró otro cliente y salud devolvió
200. Se mantiene el máximo predeterminado de 1.000 en la rama.

#### Cierre de 14.4

Pasaron las verificaciones de sintaxis de los scripts, los controles de
TypeScript de ambos repositorios, las validaciones de configuración local
con `nginx -t` y las comprobaciones de las dos variantes originales de
13.7 sin parámetros nuevos. Se retiraron los esquemas y la instancia
temporal de MySQL. No se desplegó ni se generó carga en el VPS.

Se cierra el ensayo local. En la etapa 14.5 falta comprobar el reparto
efectivo por proceso en Linux, descriptores abiertos y límites, recursos,
picos de usuarios, reconexiones y resistencia con la carga mixta de AHRE.
La configuración candidata no acredita capacidad para 10.000 usuarios
diarios por sí sola.

Consultar las [27 muestras de carga](configuracion/mediciones-14-4.csv),
los [9 controles de capacidad](configuracion/mediciones-14-4-control.csv)
y la [guía de reproducción](configuracion/pruebas-optimizacion.md#etapa-144--margen-de-nginx-por-proceso).

### Etapa 14.4.1 · Comparación de A, B y C2

**25 de diciembre de 2026.** Pasar la API directamente al backend eliminó
1.084 conexiones TCP del segundo proceso con las dos alternativas. La
diferencia entre B y C2 fue más clara al entregar la APK que al consultar
la sesión. C2 es la primera candidata para las pruebas siguientes. La
decisión final se mantiene en 14.4.4.

#### Qué probamos y qué cambió

| Variante | App y WebSocket | Web y descarga |
| --- | --- | --- |
| A, referencia optimizada de 14.4 | Host → frontend → API | Host → frontend |
| B, backend directo | Host → API | Host → frontend estático |
| C2, un único Nginx | Host → API | Archivos del host |

Se repitió A con las plantillas locales de 14.4, sin atribuir esos valores
al VPS. En SERVER-AHRE se agregaron dos fragmentos de laboratorio bajo
`infra/nginx/`. En B y C2, `direct-api.inc.example` enruta la API y WSS
desde el Nginx externo al backend en loopback. `static-site.inc.example`
sirve los mismos archivos en el frontend de B o en el host de C2.

En APP-AHRE, `scripts/proxyLoad.mjs` arma cada variante. El generador
`scripts/proxyCapacity.mjs` usa el módulo `scripts/proxyArchitecture.mjs`
solo con `--arquitecturas`. En C2 se elimina la referencia al frontend
y ni siquiera se inicia el segundo proceso. Los registros del frontend
de A contenían 795 entradas HTTP de API por ronda en el punto de control.
En B había cero y el archivo de la APK sí atravesó el frontend. Las
conexiones WSS abiertas no se cuentan a partir de esas líneas HTTP.

Se hicieron tres rondas rotando el orden de las variantes, con un proceso
por capa, 1.536 plazas por proceso y las mismas cuentas sintéticas. Se
usaron Windows, Nginx 1.28.2, Node 24 y MySQL 8.4 locales. Los certificados
de prueba se generaron para loopback. No se ejecutaron contenedores ni se
modificaron el VPS, los certificados públicos, Compose o Cloudflare.

#### Recursos abiertos y memoria de Nginx

| Mediana de tres rondas | A | B | C2 |
| --- | ---: | ---: | ---: |
| Procesos de trabajo | 2 | 2 | 1 |
| TCP establecidas en el host | 1.105 | 1.105 | 1.105 |
| TCP establecidas en el frontend | 1.084 | 0 | 0 |
| TCP sumadas en Nginx | 2.189 | 1.105 | 1.105 |
| Handles de Windows | 2.505 | 1.418 | 1.270 |
| Memoria privada inicial | 5,82 MiB | 5,59 MiB | 3,13 MiB |
| Memoria privada bajo carga | 39,83 MiB | 32,02 MiB | 29,47 MiB |

Se muestreó la misma ráfaga de 192 HTTPS con 350 WebSockets ya conectados.
Los 1.105 TCP del host incluyen conexiones reutilizables, además de los
1.084 sockets que exige el tráfico solapado. La reducción del 49,5 % en
el total de TCP de Nginx se concentra íntegramente en la segunda capa.
El primer Nginx necesita el mismo margen en las tres variantes. Los
handles no se pueden equiparar a archivos abiertos en Linux. La memoria
privada medida corresponde solo a los Nginx, sin Node, MySQL ni el cliente.

#### Tiempos y CPU

| Mediana de tres rondas | A | B | C2 |
| --- | ---: | ---: | ---: |
| Sesión autenticada p50 | 6,03 ms | 4,81 ms | 4,62 ms |
| Sesión autenticada p95 | 9,28 ms | 6,84 ms | 6,43 ms |
| Sesión autenticada p99 | 11,26 ms | 7,68 ms | 8,78 ms |
| HTML p50 | 7,38 ms | 6,80 ms | 6,60 ms |
| HTML p95 | 12,71 ms | 11,38 ms | 11,58 ms |
| HTML p99 | 14,13 ms | 12,92 ms | 12,69 ms |
| Descarga y verificación de la APK | 2.822,27 ms | 2.680,63 ms | 1.492,17 ms |
| CPU de Nginx en 240 consultas de sesión | 187,50 ms | 93,75 ms | 78,13 ms |
| CPU de Nginx en 240 HTML | 406,25 ms | 406,25 ms | 234,38 ms |
| CPU de Nginx en una descarga | 4.031,25 ms | 2.828,13 ms | 1.484,38 ms |

Se tomó la mediana de los percentiles de cada ronda. Se midió
`/api/v1/auth/status` con validación de dispositivo y revisión en MySQL.
Los HTML de inicio, invitación y descargas se compararon con los archivos
locales. La sesión, la web y la APK se midieron en ventanas sucesivas con
los WebSockets abiertos. El tiempo de CPU es acumulado entre procesos,
puede superar el tiempo transcurrido y tiene la resolución de Windows.

- Frente a A, la memoria privada en carga bajó 19,6 % en B y 26,0 % en C2.
- Entre B y C2, la diferencia de p95 de sesión fue de 0,41 ms. En la
  tercera ronda B fue más rápida y su p99 mediano también fue menor.
  Estas mediciones no prueban que C2 mejore la experiencia de la app
  frente a B. El p95 de HTML también resultó similar.
- En las tres rondas C2 completó antes la descarga de la APK. Su mediana
  bajó 44,3 % frente a B y 47,1 % frente a A. La medición incluye leer
  y verificar 173.455.943 bytes en la misma computadora. El tiempo de
  descarga real depende de la red y del dispositivo.

#### Comprobaciones y próximos pasos

Cada arquitectura completó 576 solicitudes de salud de las ráfagas, 720
consultas de sesión, 720 solicitudes de HTML y tres descargas con tamaño y
SHA-256 coincidentes. Las nueve ejecuciones terminaron con 350 WSS abiertos.
Pasaron las validaciones locales de Nginx, redirección a HTTPS, bloqueo de
una ruta interna, sintaxis de los scripts, TypeScript de ambos proyectos
y las comprobaciones básicas de las dos variantes de 13.7. Se retiró el
MySQL temporal. No se ejecutó la suite funcional completa en esta etapa.

B conserva el despliegue separado del frontend. C2 requiere publicar los
archivos en el host, actualizar permisos y probar la reversión de la web y
las APK. Antes de elegir, en 14.4.2 se ampliará la carga a sincronización,
reconexiones y descargas simultáneas. En 14.4.3 se comprobará la seguridad
y el comportamiento durante actualizaciones. La validación de los límites
reales de Linux y del VPS sigue prevista para 14.5.

Ver las [nueve mediciones originales](configuracion/mediciones-14-4-1.csv)
y la [guía de reproducción](configuracion/pruebas-optimizacion.md#etapa-1441--comparación-de-a-b-y-c2).

### Etapa 14.4.2 · Carga simultánea de A, B y C2

**25 de diciembre de 2026.** En 14.4.1 se midió cada tarea por separado.
Para esta comparación mantuvimos las rutas y los límites de las tres
variantes. Cambiamos el generador para que las escrituras, la navegación
y las transferencias compitan por los recursos en la misma ventana.

- **A** pasa la API y la web por los dos Nginx de 14.4.
- **B** envía la API desde el host directamente a Node y conserva el
  segundo Nginx para archivos.
- **C2** pasa la API directamente a Node y sirve los archivos en el host.

#### Qué cambia en la prueba

En APP-AHRE, el modo `--mixta` de `scripts/proxyCapacity.mjs` prepara
1.000 clientes sintéticos independientes por variante y habilita las
1.000 plazas WSS predeterminadas del backend de la rama. El nuevo
`scripts/proxyMixed.mjs` verifica las suscripciones, provoca el corte,
controla los saldos en MySQL y mide la respuesta de los tres recorridos.
La app de los usuarios no genera tráfico adicional por este ensayo.

Cada fase con actividad de sincronización abre 200 ciclos concurrentes
de lectura, escritura de gasto y lectura del lote confirmado. En paralelo
se piden 120 HTML y se miden 200 pings WebSocket. Cada ciclo usa una
cuenta con saldo inicial de 1.000. Se exige una revisión, un solo egreso
de 25 y saldo final 975. El tiempo de sincronización abarca las tres
peticiones y su verificación en el cliente de prueba. Las consultas
posteriores de auditoría en MySQL están fuera del tiempo medido.

Con 350 WSS se abrieron además 100 respuestas de descarga en la fase
de mayor presión. Dos fueron APK completas de 173.455.943 bytes y
98 fueron rangos de 4 MiB. Se recibieron y verificaron 757.953.678 bytes
por tanda. Las escrituras se iniciaron después de recibir las cabeceras
de las 100 respuestas. El tiempo de descarga incluye la lectura y la
verificación local de integridad. Se invirtió el orden de las dos fases
de 350 en la segunda ronda. La comparación más directa para medir el
impacto de la descarga es entre esas dos fases.

A 1.000 WSS se usaron dos entradas locales de 500 por arquitectura con
una única API. Se conservaron las 1.536 plazas por proceso. A y B usaron
cuatro Nginx en total y C2 dos. Esta distribución explícita permite medir
la API con 1.000 WSS en Windows, sin asumir que el VPS Linux distribuirá
los clientes de la misma manera.

#### Incidencia del laboratorio

En la primera serie, al reconectar C2 después de probar A y B, falló una
solicitud de ticket con 502. Una lectura posterior encontró 15.583
conexiones locales en TIME_WAIT y un rango de 16.384 puertos dinámicos.
Es compatible con falta de puertos del generador, pero no determina por
sí solo la causa del 502. Se descartó la **serie completa** para el
cálculo y se reiniciaron las tres variantes con el mismo control previo.
El generador espera fuera de los intervalos medidos cuando hay más de
7.200 puertos dinámicos ocupados o más de 7.200 conexiones locales en
TIME_WAIT. No se alteraron temporizadores ni cuotas del servicio, de
Nginx ni de Windows.

#### Resultado que cambia la recomendación

En 14.4.1 C2 quedó como primera candidata por su consumo y la rapidez de
la descarga aislada. Al superponer el trabajo de la app con las descargas,
**B pasa a ser la candidata preferida para validar la experiencia de uso**.
C2 terminó la fase de carga antes y consumió menos recursos. Sin embargo,
en cada una de las tres rondas su p95 de sincronización y el del ping
WebSocket durante las descargas fueron peores que en B.

Los valores son medianas de tres rondas completas por variante. El p95
es el tiempo dentro del que terminó el 95 % de las operaciones en una
ejecución. Se resume el p95 de cada ronda por separado. Los valores de
la tabla no son percentiles conjuntos de las tres rondas.

| Métrica | A | B | C2 |
| --- | ---: | ---: | ---: |
| Sincronización sin descargas, p95 en ms | 594,78 | 619,69 | 620,57 |
| Sincronización con descargas, p95 en ms | 5.551,17 | 5.401,17 | 6.406,93 |
| Ping sin descargas, p95 en ms | 37,06 | 32,64 | 41,86 |
| Ping con descargas, p95 en ms | 195,70 | 189,56 | 3.161,55 |
| HTML con descargas, p95 en ms | 5.280,33 | 5.105,12 | 6.410,72 |
| Fase completa con descargas en segundos | 10,47 | 10,13 | 6,77 |

En B el p95 de sincronización pasó de 620 ms a 5,40 s. Aunque fue el
mejor resultado mediano bajo esa presión, la espera es importante en
las tres variantes. El ping de C2 con descargas varió de 1.986 a
3.524 ms. En B varió de 136 a 195 ms. El ping es una ida y vuelta del
transporte. No mide la entrega de un gasto compartido a otro teléfono.

En B y A aún quedaban dos transferencias cuando terminaron las
sincronizaciones. En C2 ya habían finalizado todas. La duración de la
fase termina cuando se completa la última tarea, no necesariamente la
última descarga. C2 acortó esa fase un 33,2 % frente a B. El costo de
atender la app durante esa ráfaga pesa más en la recomendación provisional.

#### Latencias por escenario

Tiempos en milisegundos. Las cinco tandas de pings se programaron durante
la carga, incluso si la última escritura terminó antes del último ping.

| Escenario | Variante | Sync p50 | Sync p95 | Sync p99 | HTML p95 | Ping p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 250 WSS | A | 805,84 | 1.004,63 | 1.007,42 | 779,16 | 272,62 |
| 250 WSS | B | 892,36 | 1.081,49 | 1.084,28 | 961,06 | 321,89 |
| 250 WSS | C2 | 698,92 | 750,10 | 761,32 | 250,62 | 64,33 |
| 350 WSS | A | 552,70 | 594,78 | 595,90 | 96,04 | 37,06 |
| 350 WSS | B | 532,85 | 619,69 | 622,85 | 45,34 | 32,64 |
| 350 WSS | C2 | 581,47 | 620,57 | 623,82 | 40,41 | 41,86 |
| 350 WSS con descargas | A | 3.787,11 | 5.551,17 | 5.572,19 | 5.280,33 | 195,70 |
| 350 WSS con descargas | B | 2.691,86 | 5.401,17 | 5.431,38 | 5.105,12 | 189,56 |
| 350 WSS con descargas | C2 | 4.777,84 | 6.406,93 | 6.417,39 | 6.410,72 | 3.161,55 |
| 1.000 WSS | A | 786,30 | 881,65 | 887,41 | 525,38 | 159,33 |
| 1.000 WSS | B | 690,42 | 811,95 | 821,32 | 489,87 | 50,04 |
| 1.000 WSS | C2 | 742,13 | 857,90 | 869,15 | 476,18 | 73,61 |

La fase de 250 fue la primera con escrituras y conexiones HTTP nuevas.
La de 350 pudo reutilizar conexiones y datos ya consultados. No se
infiere que sumar usuarios mejore los tiempos. Los HTML, el ping y las
descargas también tienen p50, p95 y p99 en el CSV. Las descargas mezclan
dos tamaños y sus percentiles no representan una APK completa.

#### Recursos de los Nginx

| Escenario | Variante | TCP | Handles | Memoria privada (MiB) | CPU acumulada (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| Reposo | A | 6 | 322 | 5,82 | 0,00 |
| Reposo | B | 4 | 317 | 5,59 | 0,00 |
| Reposo | C2 | 4 | 169 | 3,12 | 0,00 |
| 250 WSS | A | 1.730 | 2.006 | 32,43 | 1.234,38 |
| 250 WSS | B | 881 | 1.130 | 26,59 | 1.218,75 |
| 250 WSS | C2 | 927 | 1.088 | 24,89 | 562,50 |
| 350 WSS | A | 2.231 | 2.565 | 41,86 | 1.109,38 |
| 350 WSS | B | 1.158 | 1.471 | 33,29 | 546,88 |
| 350 WSS | C2 | 1.162 | 1.327 | 31,93 | 468,75 |
| 350 WSS con descargas | A | 2.198 | 2.517 | 50,09 | 15.171,88 |
| 350 WSS con descargas | B | 1.349 | 1.689 | 43,14 | 10.921,88 |
| 350 WSS con descargas | C2 | 1.178 | 1.331 | 39,61 | 6.671,88 |
| 1.000 WSS | A | 4.729 | 5.377 | 98,56 | 2.343,75 |
| 1.000 WSS | B | 2.493 | 3.111 | 78,27 | 1.500,00 |
| 1.000 WSS | C2 | 2.415 | 2.732 | 73,73 | 1.453,13 |
| Reconexión de 1.000 | A | 4.050 | 4.682 | 91,50 | 7.968,75 |
| Reconexión de 1.000 | B | 2.078 | 2.704 | 74,20 | 5.828,13 |
| Reconexión de 1.000 | C2 | 2.050 | 2.380 | 67,85 | 5.859,38 |

TCP, handles y memoria son máximos observados por ejecución. Los máximos
pueden ocurrir en momentos distintos y el muestreo puede omitir picos
breves. Los handles incluyen objetos de Windows y no son una medición de
archivos abiertos en Linux. Los descriptores por proceso se verificarán
en 14.5. La CPU se suma entre los procesos Nginx durante cada fase y
puede superar su duración. No incluye Node, MySQL ni el cliente.
El reposo duró tres segundos después de las comprobaciones de arranque.
Una lectura de CPU de cero en esa ventana tiene la resolución de Windows.

#### Caída y reconexión

Se cortaron los 1.000 sockets activos y un segundo después se abrió una
nueva sesión de transporte por cliente en 20 grupos de 50. Se midió la
solicitud de ticket, apertura WSS y confirmación del canal personal con
cursor cero. No había un historial pendiente que descargar.

| Métrica | A | B | C2 |
| --- | ---: | ---: | ---: |
| Reconexión individual p50 en ms | 135,45 | 130,52 | 129,43 |
| Reconexión individual p95 en ms | 177,58 | 172,42 | 179,14 |
| Reconexión individual p99 en ms | 191,99 | 191,46 | 190,84 |
| 20 grupos y prueba de ping final en segundos | 3,60 | 3,44 | 3,51 |

Se reconectaron los 1.000 clientes en cada ejecución. Estas cifras
corresponden a grupos escalonados, sin contar el segundo de espera previo.
La cercanía de los tiempos totales no justifica elegir por sí sola una
arquitectura.

#### Cierre y límites de 14.4.2

En las 54 muestras finales se verificaron 7.200 sincronizaciones con su
saldo y revisión, 4.320 respuestas HTML, 9.000 reconexiones y 900
transferencias con su hash correcto (18 completas y 882 parciales). Se
recibieron los 16.200 pongs esperados. No se detectaron alertas de falta
de conexiones en las configuraciones medidas. Se verificó la sintaxis
de los scripts y TypeScript en ambos repositorios. Se cerró y retiró
MySQL temporal. No se ejecutó la suite funcional completa.

El generador y la API comparten proceso en Windows y la verificación de
las transferencias también consume CPU en el cliente. Se observó una
diferencia repetida bajo esas condiciones, pero el ensayo no permite
atribuirla exclusivamente al Nginx que sirve los archivos ni trasladar
las latencias a Internet. Faltan la validación funcional y de continuidad
de 14.4.3 y la decisión de 14.4.4. En 14.5 conviene repetir el pico con
generador separado en Linux antes de adoptar cambios en producción.
No se modificaron los servicios del VPS ni las configuraciones activas.

Consultar las [54 mediciones completas](configuracion/mediciones-14-4-2.csv)
y la [guía para reproducirlas](configuracion/pruebas-optimizacion.md#etapa-1442--carga-simultánea-de-a-b-y-c2).

### Etapa 14.4.3 · Continuidad y acceso en A, B y C2

**25 de diciembre de 2026. Laboratorio local, sin despliegue.**

La diferencia apareció al detener el segundo Nginx. En A se cortaron
los WebSocket y la app recibió 502. En B la web devolvió 502, pero la
app siguió sincronizando y recibió un evento por la conexión que ya tenía.
C2 sirve la web en el propio host. En las tres alternativas se pudo
reemplazar la portada sin interrumpir la app.

#### Qué cambió para poder probarlo

Se conservaron las rutas de 14.4.1 y los límites del laboratorio. En A
el Nginx de entrada envía todo al del frontend. En B manda la API y
WebSocket directamente al backend y usa el segundo Nginx para la web.
En C2 la API también va directa y el Nginx de entrada lee los archivos.

- [proxyCapacity.mjs](../scripts/proxyCapacity.mjs) agrega `--continuidad`,
  prepara las cuentas y registra la IP, el protocolo y el host que ve
  Express en una petición de control. No agrega rutas a la API.
- [proxyLoad.mjs](../scripts/proxyLoad.mjs) permite reemplazar una portada,
  apartar y restaurar la copia temporal de la web y detener y volver a
  iniciar cada Nginx del laboratorio por separado.
- [proxyContinuity.mjs](../scripts/proxyContinuity.mjs) comprueba acceso,
  invitaciones, notificaciones de Social, Android y Mercado Pago. Reutiliza
  de [proxyMixed.mjs](../scripts/proxyMixed.mjs) la preparación del depósito,
  el registro del gasto y la verificación final en MySQL.

Se usaron Windows, Node 24.22.3, Nginx 1.28.2 y MySQL 8.4.3 aislado.
Las tres rondas rotaron el orden. Cada variante usó diez sesiones activas
con un WebSocket por sesión y cuentas separadas para los demás controles.
La prueba anterior midió carga. Esta mide continuidad y permisos.

#### Qué sigue funcionando durante una actualización o un corte

Resultados acumulados de tres rondas por arquitectura. Cada comprobación
de sesión exige el dispositivo esperado. Cada lectura de sincronización
compara el contenido completo del lote de un gasto ya registrado.

| Escenario y control | A · Dos saltos | B · API directa | C2 · Un Nginx |
| --- | ---: | ---: | ---: |
| Cambio de portada, lecturas íntegras de HTML | 30/30 | 30/30 | 30/30 |
| Cambio de portada, consultas de sesión | 300/300 | 300/300 | 300/300 |
| Cambio de portada, lecturas de sincronización | 30/30 | 30/30 | 30/30 |
| Cambio de portada, respuestas a ping WebSocket | 300/300 | 300/300 | 300/300 |
| Sin archivos, respuesta de la portada | 404 | 404 | 404 |
| Sin archivos, sesiones y WebSocket originales | 30/30 y 30/30 | 30/30 y 30/30 | 30/30 y 30/30 |
| Sin archivos, lecturas de sincronización | 3/3 | 3/3 | 3/3 |
| Segundo Nginx detenido, portada | 502 | 502 | No aplica |
| Segundo Nginx detenido, sesiones | 0/30 · 502 | 30/30 · 200 | No aplica |
| Segundo Nginx detenido, lecturas de sincronización | 0/3 · 502 | 3/3 · 200 | No aplica |
| Segundo Nginx detenido, WebSocket originales | 0/30 | 30/30 | No aplica |
| Al volver el segundo Nginx, WebSocket disponibles | 30/30 nuevos | 30/30 originales | No aplica |
| Entrada HTTPS detenida, sesiones y WebSocket | 0/30 y 0/30 | 0/30 y 0/30 | 0/30 y 0/30 |
| Al volver la entrada, sesiones y nuevos WebSocket | 30/30 y 30/30 | 30/30 y 30/30 | 30/30 y 30/30 |
| Al volver la entrada, lecturas de sincronización | 3/3 | 3/3 | 3/3 |

La actualización reemplazó el archivo completo durante una serie de
solicitudes. Se comprobó la versión anterior antes del cambio y la nueva
después. Al retirar los archivos, la API siguió disponible incluso en A
porque el proceso del frontend seguía en ejecución. Al detener ese
proceso A perdió el camino al backend. El 502 indica que la consulta
no llegó a destino. Las credenciales siguieron vigentes al restaurarlo.

La entrada HTTPS es un punto común de fallo. En las tres variantes,
al detenerla por completo no hubo respuesta HTTP. El cliente de prueba
pidió tickets nuevos al volver el servicio y conservó las sesiones.
Se ensayó una parada abrupta, no una recarga gradual de Nginx ni una
actualización completa de Docker.

#### Qué pasó con los eventos pendientes

Se escribieron eventos sintéticos en un canal de usuario mediante
`transaccion` y `guardarEvento` del backend. Se comprobó por ID y marca
aleatoria el contenido entregado. Cuando hubo un corte, el cliente se
volvió a suscribir con el último cursor confirmado, solicitó
`/social/eventos` con `verificar=1` y comprobó que la página contuviera
exactamente el pendiente antes de confirmar el cursor nuevo.

| Eventos en tres rondas | A | B | C2 |
| --- | ---: | ---: | ---: |
| Recibidos en vivo | 9 | 12 | 9 |
| Recuperados tras detener el frontend | 3 | 0 | No aplica |
| Recuperados tras detener la entrada | 3 | 3 | 3 |
| Total verificado | 15/15 | 15/15 | 12/12 |

En B los tres eventos del corte del frontend llegaron en vivo. C2 tuvo
un escenario menos por ronda. En conjunto se verificaron 30 entregas
en vivo y 12 recuperaciones. La API y MySQL siguieron funcionando detrás
de los proxies. El ensayo cubre el protocolo de recuperación con un
cliente de prueba. Queda por comprobar la experiencia en el celular.

#### Acceso y compatibilidad

Los siguientes controles pasaron en las nueve ejecuciones finales.

| Control | Resultado en A, B y C2 |
| --- | --- |
| IP y HTTPS | Express vio 127.0.0.2 como cliente detrás de 127.0.0.1, protocolo HTTPS y host ahre.com.ar. Redirección HTTP 301, certificado temporal vigente y válido para la IP de prueba. |
| Sesión | Registro e ingreso por HTTPS, dispositivo correcto y 401 sin sesión. |
| Cuotas por cuenta | Cada ronda aceptó 300 tickets de una cuenta y respondió 429 con espera al 301. Otra cuenta en la misma IP obtuvo su ticket. La primera pudo publicar una sala. |
| Rutas internas | Los dos POST de integraciones dieron 404 desde la entrada pública. La ruta de eventos en la API directa dio 403 sin credencial interna. El worker autorizado recibió 202. |
| Permisos e invitaciones | Lectura de sala ajena 403, canje válido, lectura 200 y segundo canje 409. Suscripción a canal ajeno cerrada con código 1008. Se verificaron el enlace y los archivos de la invitación. |
| Android | Paquete y huella de la APK firmada coinciden con la declaración de asociación en assetlinks.json. Se verificó la entrega del JSON por HTTPS. |
| Descarga | APK 0.9.6, revisión 22. Cada descarga completa entregó 173.455.943 bytes y el SHA-256 del manifiesto. Se comprobaron tipo de archivo y política de caché. |
| Mercado Pago | Inicio OAuth con PKCE, retorno válido y rechazo 400 al repetirlo. Una operación por ejecución, consulta completa, aislada de la otra cuenta y disponible después del reinicio. |

Los nueve gastos de control se comprobaron al final en MySQL. En cada
cuenta quedó un movimiento de 25 sobre un saldo inicial de 1.000,
saldo final 975 y revisión 1. La API, el worker y la base fueron reales
del laboratorio. Las respuestas externas de OAuth y búsqueda de Mercado
Pago se simularon. No se usaron pagos reales.

#### Cierre y decisión pendiente

B conserva la ventaja provisional de 14.4.2 y demostró que la app puede
seguir operando durante un reinicio aislado del frontend. C2 evita
ese segundo proceso y permitió actualizar archivos sin cortar la app.
Las pruebas de esta etapa no establecen una ventaja de B sobre C2 en
una actualización normal. La elección y el plan de reversión corresponden
a 14.4.4.

Se verificaron sintaxis, TypeScript de ambos proyectos y los dos modos
anteriores del laboratorio de proxies. Se apagó y retiró la instancia
temporal de MySQL. No se ejecutó la suite completa ni se modificaron
servicios publicados. Quedan fuera del ensayo Cloudflare, el certificado
público y su renovación, los permisos del sistema de archivos en Linux,
el proveedor externo y la apertura de enlaces en Android. La etapa 14.5
debe validar la arquitectura elegida en Linux aislado.

Consultar las [nueve mediciones por ronda](configuracion/mediciones-14-4-3.csv)
y la [guía de reproducción](configuracion/pruebas-optimizacion.md#etapa-1443--continuidad-y-acceso-en-a-b-y-c2).

### Etapa 14.4.4 · Elección de B y plan de implementación

**25 de diciembre de 2026. Decisión de arquitectura, sin despliegue.**

Elegimos **B para validar en Linux en 14.5**. El Nginx de entrada enviará
la API y los WebSocket directamente al backend. El segundo Nginx quedará
dedicado a la web, las invitaciones y las descargas. La prioridad es que
quien registra un gasto o usa Social pueda seguir trabajando durante
una publicación web o una ráfaga de descargas de la APK.

#### Comparación final

| Criterio | A · Dos saltos para la app | B · API directa y web separada | C2 · Un Nginx |
| --- | --- | --- | --- |
| App y Social | Host → frontend → backend | Host → backend | Host → backend |
| Web y APK | Host → frontend | Host → frontend | El host lee los archivos |
| Si se detiene el frontend | La app pierde el acceso | La app sigue conectada | No hay segundo servicio |
| Si se detiene la entrada HTTPS | Corte | Corte | Corte |
| Publicación de la web | Imagen y descargas montadas | Conserva el flujo con frontend estático | Publicar y revertir el árbol de archivos en el host |
| Esfuerzo estimado de transición | Menor, se conserva la topología | Intermedio, cambian el acceso local, los proxies y las sondas | Mayor, también cambian los permisos, la distribución y el retorno de la web |

Se consolidaron 72 filas de resultados de Windows, con tres rondas por
variante y escenario. A reproduce la topología actual con las mejoras
locales de Nginx. Sus tiempos no son mediciones del VPS. Cada cifra de
rendimiento es la mediana de las tres rondas. El p95 de una ronda es el
tiempo dentro del cual terminó el 95 % de las operaciones de esa ronda.

| Escenario y medición | A | B | C2 |
| --- | ---: | ---: | ---: |
| Sesión autenticada aislada, p95 en ms | 9,28 | 6,84 | 6,43 |
| Descarga y verificación de una APK aislada, s | 2,82 | 2,68 | 1,49 |
| 250 WSS, sincronización p95 en ms | 1.004,63 | 1.081,49 | 750,10 |
| 350 WSS, sincronización p95 en ms | 594,78 | 619,69 | 620,57 |
| 350 WSS, ping p95 en ms | 37,06 | 32,64 | 41,86 |
| 350 WSS con descargas, sincronización p95 en ms | 5.551,17 | 5.401,17 | 6.406,93 |
| 350 WSS con descargas, ping p95 en ms | 195,70 | 189,56 | 3.161,55 |
| 350 WSS con descargas, duración total en s | 10,47 | 10,13 | 6,77 |
| 1.000 WSS, sincronización p95 en ms | 881,65 | 811,95 | 857,90 |
| 1.000 WSS, ping p95 en ms | 159,33 | 50,04 | 73,61 |
| Reconexión individual entre 1.000 clientes, p95 en ms | 177,58 | 172,42 | 179,14 |

Las sincronizaciones incluyen lectura, escritura de un gasto y nueva
lectura. El ping mide el viaje de ida y vuelta por WebSocket. Para medir
cuánto tarda otra persona en ver el gasto se necesita una prueba de
extremo a extremo. Los escenarios de 1.000 WSS usaron dos entradas de
500 y una API compartida. La reconexión se repartió en 20 tandas de 50.
Los 250 WSS fueron la primera fase con escrituras. El calentamiento del
sistema impide atribuir las diferencias entre fases solo al número de
clientes.

| Recursos de Nginx | A | B | C2 |
| --- | ---: | ---: | ---: |
| TCP en la entrada, ráfaga aislada de 192 HTTPS con 350 WSS | 1.105 | 1.105 | 1.105 |
| TCP en el frontend, misma ráfaga | 1.084 | 0 | No aplica |
| TCP sumadas, carga mixta de 350 WSS | 2.231 | 1.158 | 1.162 |
| Memoria privada, carga mixta de 350 WSS, MiB | 41,86 | 33,29 | 31,93 |
| TCP sumadas, carga mixta de 1.000 WSS | 4.729 | 2.493 | 2.415 |
| Memoria privada, carga mixta de 1.000 WSS, MiB | 98,56 | 78,27 | 73,73 |
| CPU acumulada, carga mixta de 1.000 WSS, ms | 2.343,75 | 1.500,00 | 1.453,13 |

Los conteos TCP y la memoria corresponden a máximos observados en los
Nginx. La CPU es tiempo de procesador acumulado durante la fase. Quedan
fuera Node, MySQL y el generador. Con 1.000 WSS B redujo frente a A
el TCP sumado un 47,3 %, la memoria un 20,6 % y la CPU un 36,0 %.
El ahorro en conexiones procede de eliminar el paso de la app por el
segundo Nginx. La entrada tuvo las mismas 1.105 conexiones en la ráfaga
aislada. Hay que seguir comprobando su límite por proceso.

#### Por qué elegimos B

- **Frente a A.** A ganó por 24,91 ms en la sincronización a 350 WSS sin
  descargas. B redujo los recursos de los proxies y separó los fallos.
  Cuando se detuvo el frontend, A respondió 502 en 30 de 30 consultas y
  perdió los 30 WebSocket originales. B atendió las 30 consultas y
  conservó las 30 conexiones. Las tres variantes toleraron reemplazar
  la portada con 300 de 300 consultas de sesión correctas por variante.
- **Frente a C2.** C2 fue la más rápida con 250 WSS, usó menos memoria
  y descargó la APK aislada en un 44,3 % menos de tiempo que B. Con
  350 WSS sin descargas, la diferencia de sincronización entre B y C2
  fue de solo 0,88 ms. A 1.000 WSS, mantener el frontend separado costó
  a B 4,54 MiB adicionales frente a C2 en los Nginx del laboratorio.
- **El escenario que inclinó la decisión.** Se superpusieron 200
  sincronizaciones, 120 lecturas HTML y 100 transferencias de APK
  (dos completas y 98 tramos de 4 MiB). C2 terminó antes la fase, pero
  B tuvo menor p95 de sincronización y de ping en las tres rondas.
  El p95 de ping varió entre 135,92 y 195,16 ms en B y entre 1.985,85
  y 3.524,45 ms en C2. En A y B los rangos se superponen. La razón para
  preferir B a A es sobre todo la continuidad y el ahorro de recursos.
- **Riesgo pendiente.** Una ráfaga así puede ser infrecuente en AHRE.
  Incluso B tardó 5,40 s en el p95 de sincronización bajo esa carga.
  El generador y la API compartieron proceso en Windows. No podemos
  atribuir toda la demora a Nginx. Si en Linux con generador separado
  C2 iguala la respuesta de la app durante descargas y se puede publicar
  y revertir la web de forma fiable, conviene reabrir la elección.

En las tres arquitecturas pasaron los controles locales de IP, cuotas,
permisos, autenticación, invitaciones, asociación Android, APK y Mercado
Pago con proveedor simulado. De 42 eventos sintéticos se recibieron
30 en vivo y 12 por recuperación. Al detener el Nginx principal las tres
perdieron la conectividad. B separa los fallos del frontend, pero sigue
compartiendo host, red y entrada HTTPS.

#### Qué habría que cambiar para implementar B

El detalle operativo queda en **SERVER-AHRE**, en
`docs/infraestructura/ionos.md`, sección «Decisión de la etapa 14.4.4».
Los siguientes cambios son el plan para el laboratorio Linux.

1. **Guardar A y medirla.** Registrar configuraciones efectivas, imágenes,
   puertos, límites y sondas. Conservar el frontend que todavía reenvía
   la API. Preparar datos y volúmenes de ensayo independientes.
2. **Dar acceso local al backend.** Hoy `compose.yaml` publica la web
   en 127.0.0.1:3000 y declara el 4000 dentro de Compose. En una variante
   de B publicar el backend únicamente en `127.0.0.1:4000:4000` si está
   libre. Verificar el alcance del puerto y prever una posible recreación
   del backend. Mantener la comunicación interna del worker.
3. **Cambiar el recorrido público.** En `infra/nginx/ahre.com.ar.conf`
   definir `ahre_api` apuntando al puerto local. Integrar las rutas de
   `infra/nginx/direct-api.inc.example` para `/api/` y
   `/api/v1/social/ws`. Mantener el bloqueo de `/api/v1/internal/`,
   IP, protocolo, Upgrade y HTTPS. El resto sigue hacia el frontend.
   Validar con `nginx -t` y recargar el host. Comprobar el recorrido
   nuevo antes de retirar el anterior y contemplar los WSS ya abiertos.
4. **Dejar solo archivos en el frontend.** Adaptar `frontend/nginx.conf`
   con las reglas de `infra/nginx/static-site.inc.example`, la raíz de
   la imagen y el montaje de descargas actual. La API debe dar 404 en
   el frontend estático. Probar la web en el puerto 3000, la API en el
   puerto local del backend y el conjunto por HTTPS. La antigua sonda
   `127.0.0.1:3000/api/v1/health` dejará de indicar la salud de la API.
5. **Mantener la interfaz pública.** La app conserva
   `https://ahre.com.ar/api/v1`, sus enlaces y el retorno OAuth. La
   decisión no requiere cambiar DNS en Cloudflare, certificados, APK,
   esquema de datos, cuotas, intervalos de espera ni el límite de WSS.

#### Aceptación, reversión y paso a 14.5

Repetir A y B con una entrada equivalente a la del VPS y un generador
separado. Contrastar C2 en el escenario de descargas. Registrar carga
habitual y pico, p95 y p99, errores, CPU, memoria y descriptores de cada
proceso, reconexiones y resistencia. Verificar salud, permisos, IP,
bloqueo de rutas internas, TLS, invitación, firma y descarga de la APK,
flujo de prueba de Mercado Pago y sincronización sin duplicados.
Durante la parada del frontend, exigir continuidad de la API, del
WebSocket original y de la entrega de eventos. Ensayar también el retorno.

Ante una exposición indebida, pérdida de datos, cortes de la app al
reiniciar la web, saturación o regresión repetida, detener el ensayo.
**Restaurar primero el frontend de A** y comprobar que vuelve a atender
la salud de la API en el 3000. Después recuperar el sitio anterior del
host, validar y recargar. Verificar salud por HTTPS, WSS y sincronización.
Retirar al final el acceso local añadido, revisar de nuevo la conexión
desde el frontend si se recreó el backend y repetir las verificaciones.
Conservar los datos y los eventos actuales.

Esta etapa cierra la elección para 14.5. No acredita 10.000 usuarios
diarios, 1.000 conexiones en una sola entrada ni capacidad de producción.
No se repitieron pruebas de carga ni se modificaron servicios.

[Comparación consolidada](configuracion/comparacion-14-4-4.csv) ·
[Cómo reproducir el cálculo](configuracion/pruebas-optimizacion.md#etapa-1444--comparación-final) ·
[Prueba aislada](configuracion/mediciones-14-4-1.csv) ·
[Carga mixta](configuracion/mediciones-14-4-2.csv) ·
[Continuidad](configuracion/mediciones-14-4-3.csv)

### Etapa 14.5 · Validación de B en Linux aislado

**25 de diciembre de 2026.** Primero se midió un control en Windows.
Tras reiniciar se ejecutó la [comparación en Linux](#comparación-en-linux-con-una-sola-entrada)
con una sola entrada para las 1.000 conexiones. Se excluyó el VPS de
producción. El código de la app, sus intervalos y el DNS siguen iguales.

#### Qué se implementó

- En SERVER-AHRE, `infra/nginx/lab/compose.yaml` define un proyecto
  independiente con una base de datos propia, sin puertos de MySQL
  publicados. El backend solo publica en 127.0.0.1:14000 y el frontend
  en 127.0.0.1:13000. `host.conf` dirige API y WSS al backend y el resto
  al frontend. `frontend.conf` sirve los archivos en solo lectura y
  rechaza `/api/`. El sitio de ensayo tiene puertos 18080 y 18443 y un
  certificado local. La guía de IONOS del servidor incluye la puesta
  en marcha y el cierre de este montaje en la sección 14.5.
- En APP-AHRE, [proxyCapacity.mjs](../scripts/proxyCapacity.mjs) y
  [proxyLabApi.mjs](../scripts/proxyLabApi.mjs) separan el generador de
  la API en dos procesos Node de la misma máquina. Antes ambos usaban
  el mismo proceso. El generador conserva la descarga y el cálculo del
  hash, por lo que también puede influir en los tiempos del cliente.
- [proxyLoad.mjs](../scripts/proxyLoad.mjs) y
  [proxyMixed.mjs](../scripts/proxyMixed.mjs) conservan las rutas, las
  cuotas y la carga anteriores. En Linux preparan cuatro workers por
  capa, una sola entrada y una fase de resistencia de 30 minutos para B.
  [proxyLinux.mjs](../scripts/proxyLinux.mjs) lee CPU, memoria, sockets
  y descriptores de cada worker. [proxyLinuxLab.sh](../scripts/proxyLinuxLab.sh)
  coordina el ensayo nativo con MySQL temporal.
- [proxyRollback.mjs](../scripts/proxyRollback.mjs) comprueba el cambio
  de A a B y el regreso a A con la misma API, base, puertos y cuenta.
  [proxyResults.mjs](../scripts/proxyResults.mjs) comprueba el orden,
  los tamaños de muestra y la plataforma antes de generar los CSV.

#### Antes y después en Windows

A representa el recorrido de la app por dos proxies con las optimizaciones
locales de 14.4. B elimina el segundo salto de la app. C2 concentra la API
y los archivos en el mismo Nginx. Los tres casos usan la API en un proceso
independiente. Para comparar arquitecturas se usa A de esta misma serie
como referencia, sin mezclar tiempos de 14.4.2 ni atribuir estas cifras al VPS.

Se ejecutaron tres rondas por arquitectura con seis fases por ronda. La
primera ejecución de la ronda 1 coincidió parcialmente con la prueba de
retorno durante C2. Se excluyeron sus 18 filas y se repitió la ronda
completa. La comparación final usa 54 filas. Cada celda de rendimiento
es la mediana de los tres resultados por escenario. Los p95 se calculan
primero dentro de cada ronda. Los tiempos de espera para recuperar puertos
locales no forman parte de las mediciones.

| Escenario y métrica | A · Antes | B · Candidata | C2 · Control |
| --- | ---: | ---: | ---: |
| 250 WSS, sincronización p95 en ms | 538,12 | 1.079,97 | 1.184,55 |
| 350 WSS, sincronización p95 en ms | 484,56 | 511,69 | 532,93 |
| 350 WSS, ping p95 en ms | 33,99 | 33,91 | 46,75 |
| 350 WSS, TCP en Nginx | 2.004 | 1.152 | 1.132 |
| 350 WSS, memoria privada en MiB | 41,31 | 33,08 | 30,99 |
| 350 WSS con descargas, sincronización p95 en ms | 5.465,45 | 5.599,00 | 6.396,06 |
| 350 WSS con descargas, ping p95 en ms | 210,32 | 228,52 | 2.754,61 |
| 350 WSS con descargas, fase completa en s | 10,33 | 10,59 | 6,89 |
| 1.000 WSS, TCP en Nginx | 4.576 | 2.423 | 2.343 |
| 1.000 WSS, memoria privada en MiB | 97,70 | 76,92 | 72,91 |
| 1.000 WSS, CPU acumulada en ms | 1.875,00 | 1.343,75 | 1.250,00 |
| 1.000 WSS, sincronización p95 en ms | 656,15 | 639,74 | 737,38 |
| 1.000 WSS, ping p95 en ms | 53,02 | 105,12 | 65,46 |
| Reconexión individual p95 en ms | 173,37 | 173,03 | 175,91 |
| 1.000 reconexiones escalonadas y ping final en s | 3,44 | 3,45 | 3,41 |

Se usaron Windows, Nginx 1.28.2, Node 24.22.3 y MySQL 8.4.3 temporal.
Las fases de 1.000 WSS repartieron los clientes entre dos entradas de
500. Los máximos observados de TCP y memoria y el tiempo acumulado de CPU
corresponden solo a Nginx. Se verificaron 7.200 sincronizaciones de gastos,
4.320 lecturas HTML, 16.200 respuestas de ping, 9.000 reconexiones y
900 transferencias de APK con su hash (18 completas y 882 parciales).
Se cerró y retiró la instancia temporal de MySQL.

#### Qué cambia frente a la decisión de 14.4.4

**Mantener B como candidata para Linux por el ahorro de recursos y la
independencia del frontend. La mejora de velocidad no se confirmó de
forma consistente.** Con 1.000 WSS, B redujo las conexiones TCP sumadas
un 47,0 %, la memoria un 21,3 % y la CPU un 28,3 % frente a A. El ahorro
de conexiones se concentra en el segundo salto. La entrada sigue teniendo
que atender todos los clientes.

El p95 mediano del ciclo de sincronización a 1.000 WSS bajó un 2,5 %,
pero B fue más lenta que A en dos rondas de tres. El p95 de ping en B fue
231,39, 37,50 y 105,12 ms, frente a 53,02, 95,63 y 42,64 ms en A. En
14.4.2 B había dado 50,04 ms frente a 159,33 ms de A. El orden se
invirtió en este control. El ping mide el transporte. No mide el tiempo
hasta que otra persona ve un gasto en su celular.

En el primer escenario de escritura, con 250 WSS, la mediana de B
duplicó aproximadamente la de A. Se debe repetir con calentamiento
uniforme en Linux y mantener también la prueba de arranque en frío.
Con 350 WSS y 100 transferencias simultáneas, dos completas y 98 tramos,
B tardó un 2,4 % más que A en sincronizar y el ping subió un 8,7 %.
C2 acabó antes la fase y volvió a registrar los pings más altos durante
las descargas. Ninguna variante mantuvo la sincronización por debajo de
cinco segundos en la mediana de p95 de ese pico. Antes de proponer una
migración, repetir la comparación en Linux y medir por separado la demora
del generador, la API y los proxies.

#### Ensayo del cambio y la reversión en Windows

| Fase | Consultas de sesión correctas | Pasaron por el frontend | Respuestas WebSocket | Portada |
| --- | ---: | ---: | ---: | ---: |
| A inicial | 10/10 | 10 | 10/10 | 200 |
| API directa con frontend anterior | 10/10 | 0 | 10/10 | 200 |
| B con frontend estático | 10/10 | 0 | 10/10 | 200 |
| B con frontend detenido | 10/10 | 0 | 10/10 | 502 |
| Frontend de A repuesto, API aún directa | 10/10 | 0 | 10/10 | 200 |
| A restaurada | 10/10 | 10 | 10/10 | 200 |

Se comprobó en los registros de Nginx el camino real de las solicitudes
de sesión. Se creó un gasto de 25 sobre 1.000 y en las seis fases se
verificaron en MySQL un movimiento, saldo 975 y revisión 1. Al retirar
y reponer el frontend se conservaron los mismos sockets de B. Para cambiar
el Nginx del host se cerraron los sockets y se solicitaron tickets de nuevo.
Esto no acredita una migración sin interrupciones de las conexiones previas.

#### Alcance del control previo en Windows

La sintaxis de los módulos Node y del lanzador Bash y los tipos de los
dos repositorios pasaron las comprobaciones. Se probó el rechazo de una
serie incompleta y de datos Windows presentados al validador Linux. Se
verificó el lector de estadísticas con entradas simuladas de `/proc`.
El Nginx de Windows validó el archivo del host con un certificado de
prueba y el bloque del frontend con la ruta de inclusión adaptada.
Se leyó el YAML y se comprobaron puertos, volumen e imágenes locales.
En ese momento quedaban pendientes `docker compose config` y la ejecución
de contenedores. La carga nativa excluye el worker de Mercado Pago y n8n.

El criterio de cierre era ejecutar los dos montajes en Linux desechable con
recursos equivalentes al VPS y medir una sola entrada, distribución por
worker, errores, resistencia y reconexiones. Repetir acceso, permisos,
recuperación de eventos y reversión. Contrastar el costo del generador
con un equipo separado antes de extrapolar. Distinguir usuarios diarios,
personas que usan la app en el mismo momento y sesiones con WebSocket.
La cantidad de sockets de este ensayo no acredita 10.000 usuarios diarios.

[54 muestras de Windows](configuracion/mediciones-14-5-windows.csv) ·
[Medianas](configuracion/mediciones-14-5-windows-medianas.csv) ·
[Seis fases del retorno](configuracion/mediciones-14-5-windows-retorno.csv) ·
[Guía de ejecución](configuracion/pruebas-optimizacion.md#etapa-145--linux-aislado-y-control-en-windows).

#### Preparación temporal de WSL2 y punto de reanudación

**25 de diciembre de 2026. Estado anterior al reinicio de Windows.** El equipo
de pruebas partía sin WSL instalado, sin distribuciones registradas y
con la plataforma de máquina virtual deshabilitada. Se instaló el
paquete WSL 3.0.5.0 de Microsoft y se habilitó `VirtualMachinePlatform`.
El instalador finalizó con código 0. DISM confirmó que requiere un
reinicio y que no lo ejecutó. El registro de la distribución temporal
`AHRE-Lab145` devolvió `HCS_E_SERVICE_NOT_AVAILABLE`. La lista de
distribuciones continuó vacía. El motor Linux todavía no arrancó.

Se verificaron los SHA-256 de Ubuntu 26.04.1 para WSL y de Node
24.22.3 para Linux x64 contra los listados oficiales. Se preparó una
copia local de los archivos necesarios para la carga, sin configuración
de producción. Los archivos temporales y el inventario inicial están
fuera de Git. No se instalaron Docker, MySQL ni Nginx de Linux en este
paso. Las tablas anteriores siguen correspondiendo a Windows.

1. Tras reiniciar, comprobar `wsl --status`, el servicio de virtualización
   y `wsl --list --verbose`. Registrar Ubuntu en una ubicación temporal
   exclusiva. Verificar versión 2, recursos efectivos y aislamiento de
   la instancia antes de medir.
2. Seguir la [guía del laboratorio](configuracion/pruebas-optimizacion.md#etapa-145--linux-aislado-y-control-en-windows).
   Comparar A y B con C2 como control, medir las reconexiones, la
   resistencia de 30 minutos y el retorno a A. Verificar por separado
   la variante de Compose. Exportar y validar los resultados antes
   de descartar la instancia.
3. Al terminar, retirar solo los programas y datos creados para el
   laboratorio. Quitar la distribución de ensayo y sus herramientas,
   retirar WSL y revertir la activación de la plataforma de máquina
   virtual si siguen siendo de uso exclusivo de esta prueba. Retirar
   los archivos temporales y restaurar cualquier ajuste de recursos
   modificado. Verificar el estado final contra el inventario inicial
   y registrar cualquier reinicio adicional que requiera Windows.

Referencia para la instalación y el reinicio en la
[guía de Microsoft](https://learn.microsoft.com/es-es/windows/wsl/install).

#### Comparación en Linux con una sola entrada

El [inventario de IONOS](configuracion/mediciones-13-7-vps.csv) registró
4 vCPU, 3.852 MiB y 0 de swap. En la PC se limitó WSL2 a 4 de los 24
procesadores lógicos del Ryzen 9 9900X3D, `memory=4030MB` y `swap=0`.
Se ajustó la asignación hasta que Linux informó 3.945.016 KiB totales
(3.852 MiB al truncar) y cero de intercambio. El límite iguala el número
de CPU y la memoria visible. La velocidad por núcleo, el almacenamiento,
la red y los demás servicios del VPS siguen siendo diferentes.

Se usaron Ubuntu 26.04.1, kernel 6.18.58.1 de WSL2, Nginx 1.28.3,
Node 24.22.3 y MySQL 8.4.13. Se reutilizó el backend compilado con
sus módulos existentes. La API y el generador corrieron en procesos
separados dentro de la misma VM. El tráfico TLS fue local. El generador
también leyó los archivos y calculó sus huellas. Todas las variantes
tuvieron cuatro procesos de trabajo por Nginx, 1.536 conexiones por
proceso y límite de 4.096 descriptores. A y B tienen dos Nginx, C2 uno.

Se rotó el orden A/B/C2 en tres rondas y se invirtió el orden de los
dos casos de 350 WSS en la segunda. Cada columna usa la mediana de tres
mediciones. El p95 de cada ronda indica el tiempo dentro del cual terminó
el 95 % de las operaciones. La sincronización incluye leer, guardar un
gasto y volver a leer. El ping mide una ida y vuelta por WebSocket.

| Escenario y métrica | A · Dos saltos | B · API directa | C2 · Un Nginx |
| --- | ---: | ---: | ---: |
| 250 WSS, primera escritura, sincronización p95 en ms | 515,90 | 514,92 | 503,71 |
| 350 WSS, sincronización p95 en ms | 352,91 | 381,50 | 363,63 |
| 350 WSS, ping p95 en ms | 10,55 | 5,97 | 3,84 |
| 350 WSS con descargas, sincronización p95 en ms | 633,07 | 898,28 | 636,72 |
| 350 WSS con descargas, ping p95 en ms | 229,57 | 263,74 | 103,24 |
| 350 WSS con descargas, fase completa en ms | 1.669,58 | 1.718,78 | 1.152,45 |
| 1.000 WSS, extremos TCP establecidos en Nginx | 5.033 | 2.865 | 2.590 |
| 1.000 WSS, memoria privada de Nginx en MiB | 107,97 | 91,89 | 81,05 |
| 1.000 WSS, CPU acumulada de Nginx en ms | 120 | 60 | 70 |
| 1.000 WSS, sincronización p95 en ms | 361,50 | 387,72 | 351,22 |
| 1.000 WSS, sincronización p99 en ms | 363,01 | 389,19 | 353,69 |
| 1.000 WSS, ping p95 en ms | 10,24 | 6,42 | 6,13 |
| Reconexión individual p95 en ms | 64,19 | 64,10 | 61,90 |
| 1.000 reconexiones por lotes de 50 y ping final en ms | 1.177,96 | 1.168,81 | 1.156,25 |

En las 54 fases cortas se completaron 7.200 sincronizaciones verificadas
en MySQL, 4.320 lecturas HTML, 9.000 reconexiones, 16.200 pings y
900 transferencias verificadas por huella. Cada pico combinó 200 ciclos
de gasto, 120 lecturas, 200 pings y 100 transferencias simultáneas
(2 APK completas y 98 fragmentos de 4 MiB). Los tiempos mezclan el
trabajo de los clientes locales, los proxies, Node y MySQL.

**Qué se ahorra con B.** A 1.000 WSS, al evitar el segundo salto de la
app se observaron un 43,1 % menos de extremos TCP, un 14,9 % menos de
memoria privada y un 50 % menos de tiempo de CPU en los workers de Nginx.
Los extremos incluyen ambos lados de las conexiones entre proxies y
también solicitudes HTTP. Los tres casos atendieron a los mismos 1.000
clientes. Los máximos individuales de descriptores en esa fase fueron
735, 730 y 675 para A, B y C2. El ahorro global de B apenas alivia al
worker más cargado de la entrada. Son máximos observados entre muestras
con pausas de 250 ms. El tiempo de CPU se lee en ticks y las fases
cortas tienen poca resolución. No se midió ese ahorro para todo el servidor.

**Qué empeora.** Frente a A, el p95 de sincronización de B subió un
7,3 % con 1.000 WSS y un 41,9 % durante las descargas. B fue la más
lenta para sincronizar con descargas en las tres rondas. En ese escenario
C2 superó a B en ping y sincronización las tres veces. Esto cambia la
lectura del ensayo previo de Windows. Con solo tres rondas no se puede
atribuir el resultado a una causa única ni extrapolarlo a Internet.

#### Resistencia de B y regreso a A en Linux

Solo B se probó durante 30 minutos después de la reconexión. Se
mantuvieron 1.000 WSS con una sola entrada, con un gasto cada diez
segundos entre 180 cuentas y 1.000 pings al final de la ventana. Los
1.000 sockets originales de esa ventana respondieron. Pasaron los 180
controles de sincronización y saldo y los 1.180 pings. La sincronización
tuvo p95 de 20,51 ms y p99 de 24,35 ms. El p95 de ping fue 17,43 ms.
El p95 de gasto corresponde a escrituras espaciadas. Las ráfagas de la
tabla anterior inician 200 ciclos a la vez. A y C2 carecen de serie larga.

En 6.468 muestras de los workers de B se observaron hasta 93,01 MiB
de memoria privada sumada y hasta 624 descriptores en un worker. No se
detectó reemplazo de workers ni avisos de saturación de conexiones o
archivos. Por separado se tomaron 60 lecturas de memoria cada 30 segundos
entre los segundos 0 y 1.770. La menor memoria disponible del sistema fue
1.796,93 MiB. La memoria residente de la API pasó de 237,78 a 113,83 MiB,
la de MySQL de 662,04 a 662,43 MiB y la del generador de 525,61 a
516,17 MiB. La VM tenía cuatro procesadores y cero swap en todas las
lecturas. El período observado es insuficiente para descartar fugas lentas.

En el cambio A → directa → B → B sin web → frontend repuesto → A se
verificaron 60 consultas de sesión y 60 pings. La portada devolvió 502
solo durante la parada intencional. Únicamente en la primera y última
fase pasaron las consultas por el frontend. Se conservó un único gasto
de 25, saldo 975 y revisión 1 en las seis fases. Al reemplazar el host
se abrieron nuevas conexiones. Al detener solo la web se conservaron.

[Carga y resistencia](configuracion/mediciones-14-5-linux.csv) ·
[Medianas](configuracion/mediciones-14-5-linux-medianas.csv) ·
[Memoria del sistema y de los procesos](configuracion/mediciones-14-5-linux-resistencia.csv) ·
[Retorno](configuracion/mediciones-14-5-linux-retorno.csv).

#### Qué sucede con la mitad del tiempo de CPU

Se repitieron 54 fases y el retorno con cuatro vCPU visibles y un límite
conjunto de 200.000 µs de ejecución por cada 100.000 µs de reloj. El
grupo incluyó los proxies, MySQL, Node y el generador. El contador de
períodos pasó de 1 a 1.350 y el de períodos limitados de 0 a 634. La
cuota actuó durante la prueba. Este control permite comprobar si el
orden se mantiene al reducir el presupuesto de CPU. No reproduce la
velocidad de cada núcleo de IONOS. Se omitió la ventana larga en esta serie.

| Mediana de p95 con cuota, en ms | A | B | C2 |
| --- | ---: | ---: | ---: |
| 350 WSS, sincronización | 579,30 | 561,75 | 551,60 |
| 350 WSS con descargas, sincronización | 811,92 | 1.114,18 | 911,64 |
| 350 WSS con descargas, ping | 108,76 | 173,09 | 298,06 |
| 1.000 WSS, sincronización | 584,58 | 550,23 | 559,00 |
| 1.000 WSS, ping | 15,08 | 5,32 | 3,40 |
| Reconexión individual | 101,63 | 96,06 | 98,64 |

Con menos CPU, B sincronizó un 5,9 % más rápido que A a 1.000 WSS.
El ahorro de extremos TCP se mantuvo (5.071 frente a 2.852). Con
descargas la mediana de B volvió a ser la más lenta en sincronización,
con p95 de 790,15, 1.541,36 y 1.114,18 ms entre rondas. C2 terminó
antes las transferencias y el resto de la fase, pero su ping fue el más
alto de las tres opciones. En el pico, los dos perfiles de CPU coincidieron
en que A obtuvo la mejor mediana de sincronización.

[Control de CPU](configuracion/mediciones-14-5-linux-cpu200.csv) ·
[Medianas](configuracion/mediciones-14-5-linux-cpu200-medianas.csv) ·
[Retorno](configuracion/mediciones-14-5-linux-cpu200-retorno.csv).

#### Continuidad, acceso y recuperación

En las [nueve pruebas funcionales](configuracion/mediciones-14-5-linux-continuidad.csv)
se verificaron TLS local, IP original, sesión, invitación, permisos de
sala, acceso a canales, bloqueo de rutas internas, asociación de enlaces
y huella de la APK. En cada prueba se admitieron 300 tickets de una
cuenta, el siguiente recibió 429 y otra cuenta pudo obtener su ticket.
Se probó el worker local de Mercado Pago con respuestas simuladas del
proveedor. No se usaron cuentas externas ni se ejecutó n8n.

| Suma de tres rondas por arquitectura | A | B | C2 |
| --- | ---: | ---: | ---: |
| Consultas de sesión con frontend detenido | 0/30 | 30/30 | Sin frontend separado |
| Sincronizaciones con frontend detenido | 0/3 | 3/3 | Sin frontend separado |
| Pings con frontend detenido | 0/30 | 30/30 | Sin frontend separado |
| Eventos en vivo | 9 | 12 | 9 |
| Eventos recuperados desde el cursor | 6 | 3 | 3 |

Se comprobaron los 42 eventos esperados. A recibió por recuperación
los que B pudo recibir en vivo al parar el frontend. C2 omite esa
parada y genera un evento menos por ronda. Detener el Nginx de entrada
interrumpió las tres arquitecturas. En cada caso se verificó el evento
pendiente tras reconectar. Retirar únicamente los archivos del sitio
devolvió 404 en la portada y conservó la API en las tres variantes.

#### B con Docker Compose

Se ejecutaron Docker 29.1.3 y Compose 2.40.3 en la distribución
temporal. Se validaron el Compose independiente y las dos configuraciones
de Nginx. Las imágenes base de Node 24.22.3, MySQL 8.4.13 y Nginx
1.31.9 se descargaron con los digests fijados en SERVER-AHRE. La
revisión automática rechazó `npm ci` por la regla de dependencias del
repositorio. Se preparó una imagen local con el backend compilado, su
`package.json` y los módulos de ejecución ya disponibles, comprobados
contra el lock. Quedó fuera la construcción completa del Dockerfile de
producción. Las mediciones de carga se tomaron antes de iniciar Docker.

MySQL y el backend quedaron saludables. MySQL no publicó puertos.
Solo se publicaron el 14000 y el 13000 en loopback. Se verificaron
la redirección HTTP (301), la salud por HTTPS y por el backend (200),
la ruta interna desde el host (404) y la API desde el frontend (404).
El [cliente de ensayo](../scripts/proxyCompose.mjs) verificó el certificado,
el sitio, la asociación con Android y la descarga completa de la APK
(173.455.943 bytes) antes de abrir la sesión y el WebSocket.

| [Comprobaciones con contenedores](configuracion/mediciones-14-5-linux-docker.csv) | Portada | Sesión | Mismo WSS |
| --- | ---: | ---: | --- |
| B en marcha | 200 | 200 | Respondió |
| Contenedor web detenido | 502 | 200 | Respondió |
| Contenedor web restaurado | 200 | 200 | Respondió |

#### Decisión al terminar 14.5

**Mantener A en producción por ahora.** B demostró que permite reiniciar
la web sin cortar la app y que reduce recursos de Nginx. Su desventaja
repetida fue la sincronización durante descargas. C2 consumió menos
memoria y acabó antes esa fase. Con menos CPU registró el peor ping
durante las descargas y concentra la web y la API en la misma entrada.

Antes de migrar, repetir el pico desde otra máquina con el ancho de
banda del servidor, midiendo por separado los tiempos de la API y
del cliente. Comparar la descarga de APK fuera del servidor de la API
si ese pico ocurre en uso real. Incluir los servicios residentes del
VPS, la imagen final y una ventana larga de las otras dos variantes
para elegir con el mismo criterio. No se modificaron producción ni
Cloudflare. La carga de 1.000 sockets no mide cuántas personas usan la
app al día. Para evaluar 10.000 usuarios diarios falta el perfil real
de simultaneidad, operaciones por minuto y proporción que usa Social.

#### Retiro del entorno temporal

Se verificaron nueve CSV antes de retirar los temporales. Se detuvieron
los servicios del ensayo y se comprobó que no quedaran contenedores.
Se eliminó la distribución exclusiva `AHRE-Lab145` con su disco, Docker,
Ubuntu, Node, MySQL, Nginx, imágenes y volúmenes de prueba. También se
retiraron la configuración temporal de WSL2, las descargas y los archivos
de trabajo. La configuración coincidía con la que se creó para la prueba.

Tras aceptar el segundo aviso se verificó que Windows Subsystem for Linux
3.0.5.0 ya no figuraba instalado y que `VirtualMachinePlatform` volvió
a estar deshabilitada. Windows devolvió 3010 y solicitó reiniciar para
completar el cambio. WSL1 y `HypervisorPlatform` permanecieron deshabilitados.

### Etapa 15.2 · Respaldo y restauración comprobados

**Captura del 25/12/2026 a las 23:42:47 de Argentina, 26/12 a las
02:42:47 UTC.** Se tomó la copia después de la limpieza de cuentas.
La carpeta privada está fuera del VPS y de los repositorios, en
`%LOCALAPPDATA%\AHRE\respaldos\20261226-0241Z-15.2\`. El nombre
registra el inicio de la preparación. La hora de los datos está en
`datos/fecha.txt` dentro de la copia.

| Archivo cifrado | Contenido y comprobación | Bytes |
| --- | --- | ---: |
| `sistema.tar.gz.gpg` | MySQL, instantánea de SQLite de n8n, configuración y claves del servicio, archivos de la aplicación desplegada, Nginx, certificados, catálogo y referencias de imágenes. Se validaron 187 archivos. | 2.153.310 |
| `imagenes.tar.gz.gpg` | Imágenes de retorno del backend, que también usa el worker, y del frontend. Coincidieron los identificadores de producción y las huellas de los 29 bloques OCI. | 88.071.326 |
| `apk.tar.gpg` | Las ocho APK publicadas. Se usaron los binarios locales tras cotejarlos con las huellas del VPS. Se verificó otra vez cada APK al leer el archivo cifrado. | 1.392.384.526 |

Los paquetes suman 1,38 GiB. Los digest de las imágenes oficiales
de MySQL y n8n permiten obtener esas versiones del registro. Se
conservaron las dos imágenes propias. Se verificó su contenido sin
reemplazar etiquetas en Docker ni iniciar versiones anteriores.

El cifrado usa OpenPGP con AES-256. El acceso de Windows queda protegido
por DPAPI para el usuario que creó la copia. La carpeta está restringida
a ese usuario y SYSTEM. Conservar `acceso.dpapi`, `SHA256SUMS.txt`,
`LEEME.md`, `Recuperar.ps1` y `verificacion.txt` junto a los paquetes.
El script sin argumentos coteja las huellas y comprueba el descifrado en
memoria. Se probó con los tres paquetes. El informe privado contiene los
recuentos de control. No agregar estos archivos a Git.

**Límite de recuperación.** Esta copia cubre la pérdida del VPS mientras
el perfil de Windows siga disponible. Perder simultáneamente ese perfil y
el servidor dejaría la copia sin un método independiente de descifrado.
Preparar otra vía protegida antes de reemplazar el equipo o perfil. Las
operaciones sin sincronizar del celular y las escrituras posteriores a la
captura quedan fuera de este punto de recuperación.

#### Ensayo desde el archivo guardado en Windows

1. Se tomaron dos volcados coincidentes con MySQL 8.4.13, transacción
   consistente, tablas en orden de clave primaria, datos binarios en
   hexadecimal y juego de caracteres y collation del esquema original.
   Para n8n se usó la API de copia de SQLite con la base abierta en lectura.
2. Se descifró el paquete de Windows por un canal SSH con verificación
   del host. Se verificó su huella y se extrajo en una carpeta privada en
   RAM del VPS. La instancia desechable usó la imagen exacta de MySQL,
   sin red, puertos publicados ni acceso a volúmenes de producción. Se
   comprobó primero que no existiera el esquema de AHRE.
3. Se importó el SQL, se ejecutó `CHECK TABLE` en las 52 tablas y se
   generó un nuevo volcado. El resultado coincidió byte a byte con el
   original. Se comprobaron los vínculos entre usuarios, depósitos y
   movimientos, la continuidad de los lotes hasta la revisión vigente,
   los registros de acceso y el estado de las colas. Los saldos se
   recalcularon correctamente con el saldo inicial y los movimientos de
   esta captura. La comprobación aritmética simple es específica de este
   conjunto. Con ajustes o reversiones se deben aplicar las reglas de AHRE.
4. SQLite pasó `integrity_check` y `foreign_key_check`. Se verificaron
   los flujos y su estado sin iniciar n8n, disparadores, API ni worker en
   el ensayo. No se enviaron avisos ni consultas a proveedores. Se retiraron
   el contenedor y las carpetas temporales en memoria.

| Control en la última ejecución completa | Resultado |
| --- | ---: |
| Instancia vacía lista desde el inicio del proceso remoto | 15 s |
| Importación SQL | 1 s |
| Hasta completar la validación remota, incluyendo la preparación | 17 s |
| Tablas con resultado OK | 52/52 |
| Movimientos o depósitos huérfanos | 0 |
| Diferencias entre volcados | 0 |

Los tiempos tienen resolución de un segundo y corresponden a una sola
ejecución con las imágenes ya disponibles. Una recuperación que requiera
aprovisionar otro VPS, conseguir imágenes, configurar DNS y arrancar
servicios necesita tiempo adicional. Se corrigieron la ruta de cotejo del
catálogo y el control de tablas del ensayo. La imagen carecía del ejecutable
`mysqlcheck`, por lo que se usó el comando SQL equivalente.

#### Retorno antes y después de admitir escrituras

- Antes del corte, sincronizar o resguardar lo pendiente en el teléfono.
  Tomar una nueva copia consistente si los datos cambiaron. Mantener la
  referencia de imágenes y configuración en uso. Detener el cambio ante
  diferencias inexplicadas, pérdida de acceso o errores de integridad.
- Si falla el código y el esquema sigue siendo compatible, recuperar
  configuración e imágenes anteriores conservando la base vigente. Validar
  primero la salud interna y luego HTTPS, acceso, sincronización y WSS.
- Si hay daños en datos, detener los escritores y conservar el estado del
  incidente. Restaurar en volúmenes nuevos y reconciliar las escrituras
  posteriores y bajas antes de cambiar los montajes. Evitar dos instancias
  activas del worker o de n8n. Comprobar saldos y revisiones antes de
  reabrir. El ensayo no reemplazó la base activa.

### Etapa 15.3 · Preparación del servidor

**Verificación técnica terminada el 26 de diciembre de 2026.**
El [PR 12 de SERVER-AHRE](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/pull/12)
está abierto en borrador contra main con el commit `da27ddc` y 53 archivos.
Reúne cambios de las etapas anteriores y los controles de esta etapa.
Al terminar 15.3 seguía activa la versión previa. El corte se realizó
en [15.4](#etapa-154--despliegue-en-producción) desde la rama de trabajo.

Se validó el Compose candidato por entrada estándar contra
la configuración privada del VPS. Coinciden los cinco servicios, los
volúmenes actuales y las imágenes oficiales de MySQL y n8n. Se comprobó
la comunicación configurada entre API y worker, sin publicar sus puertos.
La web y n8n conservan puertos en loopback. Los cinco contenedores seguían
en marcha con cero reinicios.

El host pasó `nginx -t`. La salud por HTTPS informó protocolo 3 y reglas 2.
Se comprobó el nombre del dominio y la cadena TLS. El certificado vence el
8 de marzo de 2027 a las 22:11:13 UTC. El temporizador de Certbot estaba
activo. El ensayo de renovación de `ahre.com.ar` con el servidor de pruebas
de Let's Encrypt pasó sin ejecutar el hook de despliegue. La huella servida
permaneció igual. Se midieron CPU y memoria por contenedor. Esta lectura
puntual no constituye una prueba de alertas ante saturación.

#### Código candidato sobre una segunda restauración

Se compiló TypeScript en una carpeta vacía. Los 52 módulos JavaScript
resultantes se ejecutaron con el entorno de la imagen actual del backend
en un contenedor desechable, compartiendo únicamente la red aislada de
MySQL. Se usó un usuario temporal limitado al esquema restaurado. La API
se inició solo en loopback. No se conectaron las credenciales de producción
ni se arrancaron los procesos de notificaciones o integración.

| Control | Antes de abrir con la candidata | Después de dos aperturas |
| --- | ---: | ---: |
| Tablas de MySQL en la copia | 52 | 53 |
| Tabla `canales_eventos` | Ausente | Presente |
| Columna `mp_operaciones.revision_mp` | Ausente | Presente |
| Índice `mp_cambios` | Ausente | Presente |
| Datos existentes | Referencia del volcado restaurado | Mismas filas y valores |

La salud del backend candidato devolvió 200, protocolo 3 y reglas 2.
La consulta de sesión sin credenciales devolvió 401. Se compararon todas
las líneas de inserción de ambos volcados tras ordenar. El esquema cambió
como se esperaba y no hubo diferencias en los datos. El control posterior
del MySQL activo siguió mostrando 52 tablas. Se retiraron las dos
instancias de ensayo y sus datos temporales. El sitio Nginx candidato de
A también pasó `nginx -t` en un prefijo temporal y no se recargó el sitio.

#### Validación local

Con MySQL 8.4.3 temporal en Windows y datos sintéticos, pasaron las
comprobaciones de tipos de ambos repositorios, las 153 pruebas de
SERVER-AHRE y las 686 de APP-AHRE, sin fallos ni omisiones. Se retiró
el directorio temporal de MySQL. Esta suite se ejecutó aparte del
ensayo con la copia protegida.

En la repetición del 26 de diciembre el servidor tardó 99,99 s y la app
184,60 s. Además pasaron 8 pruebas del control operativo en 0,032 s.
En total pasaron 847 pruebas. Los tiempos corresponden a las suites.

#### Imagen de distribución y prueba de retorno

Se construyó la imagen compartida de API y worker con el Dockerfile
oficial, Node 24.22.3 y el lock existente. La instalación y la poda de
dependencias se ejecutaron dentro de Docker. La compilación tardó 11 s.
Se mantuvo la etiqueta separada `ahre-candidato:153-20261226-0311`
de 244,47 MiB con ID local
`sha256:b187dcf76548e6855ab8c8baa79c9b998d6f84b5a9964146a6062c433daf4074`.
El proceso usa el usuario `node`. No se cambió la etiqueta de la versión
en ejecución. Verificar el ID antes del corte y repetir la validación si
se reconstruye o cambia el código.

La revisión automática bloqueó reenviar el respaldo completo al VPS por
incluir datos privados y claves. Para la imagen final se usó una base
vacía en RAM con red externa deshabilitada y sin volúmenes productivos.
La versión anterior creó el esquema y una cuenta ficticia. La comparación
de filas reales corresponde al ensayo separado con los módulos candidatos
descrito arriba. No se probó el ingreso con una cuenta real.

| Prueba | Antes | Resultado con la imagen final |
| --- | --- | --- |
| Esquema | 52 tablas con la versión activa | 53 después de iniciar la candidata y también en la segunda apertura |
| Acceso | Registro ficticio con la anterior | Ingreso 200, sesión 401 sin token y 200 con token |
| Escrituras | Un depósito creado con la anterior | Segundo depósito con la candidata. Cuatro envíos en total dejaron dos lotes |
| Sincronización incremental | Un lote previo al cambio | Desde revisiones 0, 1 y 2 se obtuvieron 2, 1 y 0 lotes |
| Eventos perdidos | Cuatro eventos guardados, cliente al día hasta el 1 | WebSocket indicó recuperar hasta el 4. HTTP devolvió 2, 3 y 4 en orden y el cliente envió confirmación de 4 |
| Capacidad WebSocket | Se configuró una sola plaza de prueba | Ticket 200, ping y pong, ticket 503 al llenarse y 200 al cerrar la conexión |
| API y worker | Sin procesos en el laboratorio | Salud 200, estado privado 403 sin clave y 200 con clave, aviso interno 202 |
| Retorno a la versión anterior | Dos lotes y 53 tablas tras usar la candidata | Arrancó contra la misma base, autenticó y volvió a entregar 2, 1 y 0 lotes según la revisión |

El primer ensayo duró 29 s y la segunda ejecución ampliada con lotes y
eventos, 31 s. Ambas retiraron las instancias y los datos de prueba.
Se probó el retorno de la API para estas operaciones. Queda fuera de
esta medición el tiempo de un corte real y de una recuperación completa
del VPS. El WebSocket fue local al laboratorio y no pasó por TLS público.

#### Lecturas del VPS y alertas

Antes había lecturas manuales sin una salida conjunta. Se agregó
[checkRelease.py](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/da27ddc/scripts/checkRelease.py)
para medir una vez, sin instalar un proceso periódico. Devuelve 0 cuando
las lecturas están completas y sin avisos, 1 ante alertas y 2 si falta
información. No envía notificaciones externas. Los umbrales iniciales y
las instrucciones están en la [guía de IONOS](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/da27ddc/docs/infraestructura/ionos.md#control-puntual-antes-y-después-del-corte).

| VPS en servicio el 26 de diciembre | 03:15:51 UTC | 03:16:57 UTC |
| --- | ---: | ---: |
| Servicios activos y reinicios | 5 de 5 y 0 | 5 de 5 y 0 |
| Sockets del proceso más ocupado del Nginx del host | 7 de 768 | 7 de 768 |
| Sockets del proceso más ocupado del Nginx de la web | 5 de 1.024 | 5 de 1.024 |
| Conexiones MySQL, incluida la consulta | 8 de 151 | 8 de 151 |
| Tablas en producción | 52 | 52 |
| CPU en un segundo | 3,02 % | 0,25 % |
| RAM disponible sobre 3.852 MiB | 1.952 MiB | 1.960 MiB |
| Trabajos listos de Mercado Pago y push | 0 y 0 | 0 y 0 |
| Solicitudes de API en el registro de los últimos cinco minutos | 1 | 4 |
| Respuestas 5xx y 429 | 0 y 0 | 0 y 0 |
| Tres solicitudes HTTPS locales, todas 200 | 21,387 / 18,376 / 20,388 ms | 16,472 / 24,433 / 21,825 ms |
| Alertas y lecturas faltantes | 0 y 0 | 0 y 0 |

Ambas lecturas corresponden a la misma versión activa. Las ventanas de
registro se solapan e incluyen sondas anteriores. Las diferencias de CPU,
RAM y latencia no permiten atribuir una mejora a la candidata. Los sockets
incluyen conexiones internas. HTTPS se midió desde el host hacia ambos
Nginx por loopback. No mide Internet, Cloudflare ni capacidad bajo carga.
Las alertas por saturación, pausa, colas, caída de servicios, errores,
demoras y mediciones incompletas se probaron con entradas simuladas.

#### Antes de ejecutar 15.4

1. Revisar el PR y comprobar el ID de la imagen que se va a usar.
2. Confirmar en el teléfono que no queden cambios locales sin enviar, o
   protegerlos antes de seguir. El servidor solo permite ver lo recibido.
3. Coordinar la pausa, evitar ofrecer una descarga incompatible y renovar
   el respaldo si hubo escrituras desde la captura de 15.2.
4. Repetir el control y revisar cualquier alerta o lectura incompleta.
   Mantener A y actualizar API y worker juntos cuando se autorice el corte.
   La comprobación pública sigue en 15.5 y la APK firmada en la etapa 16.

### Etapa 15.4 · Despliegue en producción

**Completada el 26 de diciembre de 2026 a las 00:26:35 de Argentina
(03:26:35 UTC).** Se activó en IONOS la imagen probada en 15.3 para la
API y el worker de Mercado Pago. Se conservó la arquitectura A. El sitio
y la API siguen pasando por el Nginx del host y el Nginx de la web.
La APK 0.9.6 revisión 22, DNS, Cloudflare y R2 quedaron sin cambios.

#### Qué se instaló

| Componente | Antes | Después |
| --- | --- | --- |
| Imagen en ejecución de API y worker | `47fcc8324949` | `b187dcf76548` en ambos |
| Versión interna de package.json | 0.3.6 | 0.3.7, commit [da27ddc](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/commit/da27ddc1d49876793f2026667fb1601404445284) |
| HTTP entre los Nginx | Cierre de la conexión después de cada solicitud ordinaria | Hasta 32 conexiones inactivas reutilizables por proceso durante 15 s |
| WebSocket | Proxy con Upgrade | Se preserva Upgrade y se explicita el límite de 1.000 clientes por proceso de API |
| Comunicación del worker con la API | Sin URL explícita de retorno | `MP_API_URL=http://backend:4000` por la red privada de Docker |
| Esquema de MySQL | 52 tablas | 53 tablas, columna e índice nuevos en Mercado Pago |

El número interno corresponde al paquete incluido en la imagen. No se
creó una release ni se integró el [PR 12](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/pull/12)
en main. Se revisó la rama, que estaba sin conflictos y sin revisiones
externas ni controles de CI registrados. Se verificaron la imagen por su ID
completo y los archivos de ejecución del commit. El lock solo difería en
la versión del proyecto. No se instalaron dependencias en el host.

- En [Nginx](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/da27ddc/infra/nginx/ahre.com.ar.conf#L2)
  se quitó el envío de `Connection: close` para HTTP ordinario. El
  `proxy_pass` apunta a `ahre_frontend`, con HTTP/1.1, `keepalive 32`
  y `keepalive_timeout 15s`. El límite se aplica a conexiones ociosas.
  No limita a 32 los usuarios simultáneos ni modifica el polling de la app.
- Se instalaron los archivos del backend y [Compose](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/da27ddc/compose.yaml)
  conservando el entorno privado. Se detuvo el worker, se sustituyó la
  API y se recargaron ambos proxies tras validar sus configuraciones.
  La recarga del proxy interior permite resolver de nuevo el contenedor
  de la API. Tras comprobar HTTPS se inició el worker con la misma imagen.
- La API incorporó `canales_eventos`, `mp_operaciones.revision_mp`
  y el índice `mp_cambios`. Se comprobaron los tres en la base activa.
  El control de 15.3 quedó disponible en el host para ejecución manual.

#### Datos y retorno

Se confirmó la sincronización del teléfono y la pausa de uso. Se
verificaron localmente los tres paquetes cifrados de 15.2. El SHA-256 de
un volcado completo de MySQL coincidió con el del volcado protegido y se
repitió el cotejo justo antes del cambio. Se conservó ese punto de
recuperación sin crear otra copia idéntica. No había trabajos de Mercado
Pago ni envíos push en sus tablas al empezar.

Se comparó por separado la huella de las sentencias INSERT ordenadas
antes y después de abrir el esquema nuevo. **Coincidieron todas las filas
existentes**. Se encontraron 0 movimientos o depósitos huérfanos, 0
diferencias en los saldos recalculados con la regla de esta captura y 0
diferencias entre la revisión actual y el máximo de lotes por cuenta.
Esto alcanza los datos sincronizados que recibió el servidor.

MySQL, n8n y el frontend conservaron sus identificadores, montajes y
horas de arranque. El primer intento de inventario se detuvo antes de
cambiar servicios porque los montajes de carpetas no tenían el campo
`Name`. Se corrigió el control para comparar origen y destino.

La etiqueta `ahre-backend:previa-154-da27ddc` conserva la imagen previa.
En el VPS, `/opt/ahre-cortes/154-da27ddc/anterior/` guarda las fuentes y
configuraciones reemplazadas. En el directorio superior quedaron las
mediciones, el guion de prueba y el registro del corte. El procedimiento
preveía volver a la imagen anterior ante fallos de los controles del corte.
No se activó. Ante incidentes posteriores aplicar el orden de retorno de
15.2, preservando escrituras posteriores y sin ejecutar otra vez el corte.

#### Tiempos del cambio

| Hito del 26/12/2026 | Hora UTC |
| --- | --- |
| Inicio de controles del intento correcto | 03:26:27,142 |
| Pausa del worker | 03:26:29,449 |
| Inicio de sustitución de la API | 03:26:29,694 |
| Salud HTTPS comprobada con la nueva imagen | 03:26:32,324 |
| Worker disponible | 03:26:34,686 |
| Verificaciones del corte terminadas | 03:26:35,959 |

Transcurrieron 2,630 s desde el inicio de la sustitución de la API hasta
comprobar HTTPS, 5,237 s desde la pausa del worker hasta que respondió y
8,817 s en toda la ejecución correcta. No se midió de forma continua el
tiempo exacto de indisponibilidad percibida por un usuario.

#### Mediciones antes y después

Se usó una conexión HTTPS local con el nombre y certificado de ahre.com.ar.
Cada serie envió 13 consultas secuenciales a `/api/v1/health` con pausas de
120 ms. Se contó la primera para conexiones y se excluyó de la latencia
para separar el establecimiento de TLS. Se observaron los puertos TCP
nuevos entre el host y 127.0.0.1:3000 en `/proc/net/tcp`. El conteo es
una observación del host durante cada serie, sin identificar usuarios.

| Indicador | Antes | Después con canal vacío | Después con conexión disponible |
| --- | ---: | ---: | ---: |
| Respuestas correctas | 13/13 | 13/13 | 13/13 |
| Puertos nuevos observados | 13 | 1 | 0 |
| Latencia mínima | 2,821 ms | 3,004 ms | 2,943 ms |
| Mediana de 12 consultas | 3,276 ms | 3,513 ms | 3,332 ms |
| Máximo | 4,044 ms | 3,959 ms | 4,093 ms |

Con el canal vacío al inicio y una conexión establecida al final se
observaron **12 aperturas menos de 13, una reducción del 92,3 %**.
Con una conexión disponible por el control previo se pudieron atender
las 13 consultas sin observar puertos nuevos. Se mantuvieron las 13
solicitudes HTTP. La mediana con canal vacío aumentó 0,237 ms. Esta
muestra breve no demuestra una aceleración de la app ni una regresión
sostenida. No mide una red móvil ni carga concurrente.

| Control puntual en producción | Antes 03:25:21 UTC | Después 03:26:57 UTC |
| --- | ---: | ---: |
| Servicios en marcha | 5/5 | 5/5 |
| Reinicios informados por Docker | 0 | 0 |
| Conexiones MySQL, incluida la consulta | 8/151 | 7/151 |
| CPU del host durante un segundo | 0,50 % | 0,25 % |
| RAM disponible de 3.852 MiB | 1.972 MiB | 1.989 MiB |
| Sockets del proceso más ocupado, host y web | 7/768 y 5/1.024 | 7/768 y 5/1.024 |
| Tareas listas de Mercado Pago y push | 0 y 0 | 0 y 0 |
| Solicitudes en la ventana de registro de cinco minutos | 1 | 22 |
| Respuestas 5xx y 429 en esa ventana | 0 y 0 | 0 y 0 |
| Salud local con tres procesos curl separados | 20,561 / 19,099 / 23,083 ms | 27,480 / 25,644 / 24,343 ms |
| Alertas y lecturas faltantes | 0 y 0 | 0 y 0 |

Las ventanas se solapan e incluyen las propias sondas. Las cifras de
CPU, RAM y MySQL son instantáneas sin carga comparable. El contador de
reinicios de Docker parte de cero al recrear API y worker.

#### Rutas y límites de la validación

Desde una computadora externa se comprobó HTTPS con protocolo 3 y reglas 2.
La web, Descargas, asociación Android y catálogo respondieron 200. El HEAD
de la APK devolvió 200 y el tamaño anunciado. Sesión y sincronización sin
token devolvieron 401. La ruta interna de integración devolvió 404 desde
Internet. Dentro de Docker la API leyó el estado protegido del worker con
0 errores y el worker consultó la salud de la API.

En el control final de las 03:29:04 UTC coincidieron los archivos del
despliegue y la configuración efectiva del sitio con la candidata.
API, worker y MySQL seguían saludables con 0 reinicios. Se observaron
54 solicitudes de API en la ventana de cinco minutos, sin respuestas
5xx ni 429. El control terminó sin alertas ni lecturas faltantes.

La sesión válida, la sincronización autenticada, WSS público y la revisión
de las integraciones se documentan en 15.5.

### Etapa 15.5 · Validación funcional en producción

**Completada el 26 de diciembre de 2026.** El control posterior a la
limpieza terminó a las 00:40:12 de Argentina (03:40:12 UTC). En producción
seguían activos el backend y el worker de 15.4, versión interna 0.3.7,
imagen `b187dcf76548` y [commit da27ddc](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/commit/da27ddc1d49876793f2026667fb1601404445284).
Se comprobó el protocolo 3 con reglas de negocio 2. El servidor mantuvo
la arquitectura A. No hubo otro despliegue.

#### Cómo se hizo la prueba

En 15.4 se verificaron las rutas públicas sin credenciales. En 15.5 se
usó un cliente temporal de Node.js con credenciales aleatorias en memoria
para probar una sesión válida. Primero se ensayó el flujo y su limpieza
con MySQL 8.4.3 descartable en Windows. Después se ejecutó desde la PC
contra `https://ahre.com.ar/api/v1` y `wss://ahre.com.ar/api/v1/social/ws`
por Internet, con TLS y los dos proxies. Se usó una cuenta ficticia de
example.test y una sala con un único integrante, sin invitados ni
dispositivos push. Se realizaron 33 solicitudes HTTP del cliente y dos
aperturas WSS. Los controles de infraestructura se ejecutaron aparte.

| Comprobación | Resultado en producción |
| --- | --- |
| Consulta de sesión sin credenciales | 401 esperado |
| Registro, ingreso y consulta de sesión | 200. Dispositivo, generación 1 y revisión inicial 0 correctos |
| Cierre de sesión y consulta con el token anterior | 204 y luego 401 |
| Nuevo ingreso y lectura tras cerrar la sesión | 200 y mismos datos |
| Dos conexiones WSS con tickets independientes | Dos respuestas 101, suscripción al canal y pong en ambas |
| Comunicación en vivo | Llegó la revisión 2 de la sala antes del corte y la 6 después de recuperar el historial |

#### Sincronización y reintentos

Se guardó un depósito de prueba con saldo inicial de 1.000 y luego un
egreso de 25 con su actualización de saldo. Se retransmitió cada lote con
el mismo identificador y contenido. Las cuatro solicitudes devolvieron las
revisiones 1, 1, 2 y 2. La lectura completa confirmó un depósito con saldo
975 y un solo movimiento de 25. Se repitió el cotejo después del reingreso.

| Consulta incremental | Antes del cierre de sesión | Después de volver a ingresar |
| --- | ---: | ---: |
| Desde la revisión 0 | 2 lotes | 2 lotes |
| Desde la revisión 1 | 1 lote | 1 lote |
| Desde la revisión 2 | 0 lotes | 0 lotes |

Se cotejaron también los identificadores y el orden de los lotes. En
Social se reenvió uno de los cinco gastos usando el mismo identificador
de operación. Al final hubo cinco gastos y la sala llegó a revisión 6.

#### Desconexión y confirmaciones por WebSocket

1. Publicar la sala en revisión 1, suscribirse, guardar un gasto y
   confirmar el identificador del evento recibido en vivo para la revisión 2.
2. Cerrar solo el socket del cliente. Mantener la sesión HTTP y registrar
   otros tres gastos en la sala mientras la suscripción está desconectada.
3. Obtener otro ticket, reconectar e informar el último evento aplicado.
   El servidor indicó hasta dónde recuperar. Con una lectura de
   `GET /social/eventos?canal=…&desde=…&verificar=1` llegaron las revisiones
   3, 4 y 5 en orden y con identificadores de evento crecientes. El cursor
   usa el ID de evento, no el número de revisión de la sala.
4. Confirmar el último ID y hacer una segunda lectura de control desde
   ese punto. Devolvió cero eventos pendientes. El siguiente gasto llegó
   por el WebSocket abierto como revisión 6.
5. Omitir deliberadamente la confirmación de ese evento durante un latido.
   Llegó el aviso de recuperación por el mismo socket. Enviar la
   confirmación y observar el siguiente latido. El aviso dejó de repetirse.
   El cliente no emitió solicitudes HTTP durante esos dos latidos.

El servidor utiliza [el cursor de cada canal](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/da27ddc/backend/src/social/eventDispatch.ts#L130)
y el [latido de 25 segundos](https://github.com/thiagosalaberryj-bit/SERVER-AHRE/blob/da27ddc/backend/src/social/realtime.ts#L70)
desplegados en 15.4. El ensayo confirma la recuperación del protocolo
con un cliente de prueba. El comportamiento de la APK en segundo plano,
el cambio de red del teléfono y la interacción entre dos usuarios se
verificarán en 16.

#### Tiempos observados desde la computadora

| Operación | Tiempo |
| --- | ---: |
| Registro temporal | 274 ms |
| Inicio de sesión y reingreso | 237 y 242 ms |
| Primera escritura de cada lote | 201 y 184 ms |
| Reintento de cada lote | 169 y 169 ms |
| Primera conexión y reconexión WSS, suscripción y pong | 833 y 829 ms |
| Primer gasto con respuesta HTTP y evento en vivo recibidos | 185 ms |

Son observaciones individuales. Los tiempos WSS empiezan después de
obtener el ticket. Los 185 ms incluyen la escritura y la espera de ambas
respuestas. No representan la latencia exclusiva del socket. La PC se
conectó por Internet, mientras que las mediciones de Nginx de 15.4 fueron
locales al VPS. No se puede deducir una mejora de velocidad entre ellas.

#### Integraciones y controles de integridad

| Control en el VPS | Antes, 03:37:12 UTC | Después, 03:40:12 UTC |
| --- | ---: | ---: |
| Servicios activos y reinicios | 5/5 y 0 | 5/5 y 0 |
| MySQL, conexiones y tablas | 7/151 y 53 | 7/151 y 53 |
| Trabajos de Mercado Pago y envíos push | 0 y 0 | 0 y 0 |
| Estado autenticado del worker y errores informados | 200 y 0 | 200 y 0 |
| Salud y disponibilidad de n8n | 200 y 200 | 200 y 200 |
| Registros huérfanos, diferencias de saldo y de revisión | 0, 0 y 0 | 0, 0 y 0 |
| Huella de las filas respecto del corte de 15.4 | Coincide | Coincide |
| Alertas o mediciones faltantes | 0 | 0 |

El control posterior observó 38 solicitudes de API en su ventana de cinco
minutos, incluidas sondas y conexiones, sin respuestas 5xx ni 429. Los
contenedores del worker y de n8n pudieron consultar la API interna con
respuesta 200. En n8n había dos flujos y uno activo. Se comprobó que el de
Mercado Pago estaba publicado, con programación cada minuto y destino
interno `POST /api/v1/internal/integraciones/paso`. No figuraban fallos
registrados de ese flujo desde el corte. Este control no acredita cada
ejecución exitosa. La cola estaba vacía, por lo que no había trabajos
para verificar una reanudación real. No se forzaron pagos, importaciones
ni envíos a proveedores.

#### Limpieza y cierre de la etapa 15

Se cerró la sesión y se retiraron los datos ficticios en una transacción
limitada a los identificadores del ensayo. Se comprobaron la cuenta,
el correo de prueba, el dispositivo y el único integrante antes de
eliminar registros. Se retiraron seis eventos y se verificó que quedaran
cero registros del ensayo en los controles posteriores. Coincidió la
huella de todas las sentencias INSERT ordenadas con la referencia previa
al despliegue. Esta comparación cubre las filas, no los contadores
autoincrementales ni los registros de acceso. Se retiró también el
directorio temporal de MySQL en Windows.

Los resultados permitieron cerrar la etapa 15 sin corregir código ni
reiniciar servicios. La revisión pública sigue siendo la 22.

### Etapa 16.1 · Referencia de Android 22

**26/12/2026 · En curso.** Se midió la APK 0.9.6, revisión 22, de
`com.thiagosalaberry.APPAHRE` en un teléfono 24115RA8EG con Android 16
(API 36), pantalla de 1.220 × 2.712 y conexión USB. La huella SHA-256 de
la APK instalada coincidió con la del archivo local de la revisión 22.
El teléfono conservó la aplicación, la cuenta, la caché y los datos.
La candidata 23 se compiló y firmó en la PC con la credencial de
distribución. No se instaló ni se publicó.

#### Ventana de Inicio y deslizador

Se repitieron cinco pares de aperturas en la pantalla de Inicio, sin
deslizar. Cada par comenzó sin proceso y luego se volvió desde segundo
plano con el mismo proceso. Android indicó COLD y HOT respectivamente.
Los tiempos de la ventana son el campo TotalTime del gestor de actividades.
El deslizador se comprobó por separado en la franja de su posición final.

| Ronda | Ventana en frío | Ventana en caliente | Deslizador confirmado en frío a más tardar | Deslizador confirmado en caliente a más tardar |
| --- | ---: | ---: | ---: | ---: |
| 1 | 762 ms | 109 ms | 1.516 ms | 875 ms |
| 2 | 720 ms | 116 ms | 1.469 ms | 656 ms |
| 3 | 736 ms | 109 ms | 1.469 ms | 875 ms |
| 4 | 688 ms | 106 ms | 1.453 ms | 844 ms |
| 5 | 713 ms | 110 ms | 1.438 ms | 859 ms |
| **Mediana** | **720 ms** | **109 ms** | **1.469 ms** | **859 ms** |

Se excluyeron el arranque exploratorio de 854 ms y un regreso sin foco
confirmado, que se repitió. Detectar visualmente el deslizador no prueba
el primer instante en que acepta gestos. Los límites incluyen el tiempo
de consulta por ADB y el muestreo.

#### Entrada con huella y regreso al Panel

Tras una entrada de calibración se hicieron otras cinco aperturas en frío.
En cada ronda la persona deslizó y presentó la huella. Se registraron las
marcas de Android de autenticación y cierre del diálogo. Se comprobó la
aparición de la zona del saldo por comparación visual con el Panel estable
y se verificó que la opción de ocultar saldo estuviera disponible. Después
se volvió desde segundo plano y se comprobó el mismo proceso y la misma
zona en el Panel. No se guardaron capturas, importes ni datos biométricos.

| Ronda | Ventana en frío | Android entre aceptación y cierre | Huella aceptada → saldo, intervalo | Cierre → saldo, estimación | Regreso al Panel, ventana en caliente |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 699 ms | 505 ms | 2.146–3.023 ms | 2.080 ms | 124 ms |
| 2 | 722 ms | 505 ms | 2.021–2.920 ms | 1.966 ms | 109 ms |
| 3 | 696 ms | 507 ms | 2.110–3.051 ms | 2.074 ms | 168 ms |
| 4 | 772 ms | 506 ms | 2.244–3.036 ms | 2.134 ms | 125 ms |
| 5 | 756 ms | 508 ms | 1.994–2.974 ms | 1.976 ms | 154 ms |
| **Mediana** | **722 ms** | **506 ms** | **2.110–3.023 ms** | **2.074 ms** | **125 ms** |

La mediana de los puntos medios tras aceptar la huella fue **2,58 s**.
Desde el cierre del diálogo fue **2,07 s**. El intervalo mediano desde
el cierre fue 1,60–2,52 s. La captura por USB impide precisar el primer
fotograma. El regreso en caliente al Panel ya abierto se confirmó
visualmente a más tardar en 932 ms de mediana. No requirió otra huella.

El tiempo total desde la orden de abrir hasta el saldo incluyó el tiempo
que la persona tardó en atender el aviso, deslizar y poner la huella.
Las estimaciones fueron 20,62, 6,04, 12,79, 6,03 y 30,23 s. La mediana de
12,79 s describe la sesión guiada y no sirve para comparar rendimiento.
Para la candidata se compararán por separado la apertura y el tramo
posterior a la autenticación.

#### Qué se comparará con la revisión 23

En la [revisión 22](https://github.com/thiagosalaberryj-bit/APP-AHRE/blob/a6a8cd052c59eecd02d1c9561c68c042f42b1e08/src/screens/HomeScreen.tsx#L160)
la barra dura 1.500 ms, se revisa cada 30 ms y al terminar se esperan
otros 150 ms para navegar. La [etapa 11](#etapa-11--acceso-panel-y-revisión-de-mercado-pago)
retiró esas esperas programadas e inició la preparación local del Panel
tras revalidar la sesión. Los 1.650 ms corresponden al código anterior.
La mejora real de la candidata sigue sin medirse. No se modificó el
código de inicio durante esta toma de referencia.

[Rondas y marcas en CSV](configuracion/mediciones-16-1-android-22.csv) ·
[Método y cálculo](configuracion/pruebas-optimizacion.md#etapa-161--apertura-y-saldo-en-android).

### Etapa 16.2 · RAM, CPU y batería en la revisión 22

**27/12/2026 · Referencia completa para la APK 0.9.6, revisión 22.**
Una ejecución en el teléfono 24115RA8EG con Android 16, sin cable,
con la pantalla encendida y brillo manual en 101. El proceso principal
de AHRE se mantuvo vivo. Se tomaron seis muestras por fase. Los cinco
intervalos de cada fase excluyen el tiempo de consulta de las métricas.
También se excluyeron las transiciones entre fases.

| Escenario | Tiempo evaluado para CPU | CPU media de un núcleo | RAM proporcional mediana (PSS) | Mayor PSS observada | Cuadros nuevos |
| --- | ---: | ---: | ---: | ---: | ---: |
| Panel visible sin tocar | 80,80 s | 11,76 % | 199,80 MiB | 216,93 MiB | 66 |
| Navegación y desplazamiento | 80,63 s | 57,78 % | 272,40 MiB | 291,69 MiB | 2.952 |
| Inicio de Android con AHRE en segundo plano | 80,74 s | 0,02 % | 190,94 MiB | 191,17 MiB | 0 |

#### Qué conviene investigar

El Panel siguió trabajando sin interacción. En sus cinco intervalos la CPU
osciló entre el 9,16 % y el 16,07 % de un núcleo. La prueba detectó 66
cuadros nuevos, agrupados en dos intervalos. Para identificar la causa
hace falta registrar qué funciones se ejecutan durante esos momentos.
Esta medición no contó solicitudes de red ni permite atribuir el consumo
a los temporizadores, al dibujo de la pantalla o a la sincronización.

Al volver al inicio de Android, AHRE usó 2 ticks de CPU (20 ms) en
80,74 s. Al incluir los períodos de consulta, el promedio en segundo
plano sube al 1,14 %. Por eso se conservan ambas marcas de cada muestra.
La memoria proporcional se mantuvo cerca de 191 MiB en segundo plano.
Una sola sesión corta no permite evaluar fugas de memoria ni el reposo
con el teléfono bloqueado.

#### Qué se pudo medir de la batería

| Escenario | Estimación acumulada de Android para AHRE | Diferencia estimada | De esa diferencia, pantalla |
| --- | ---: | ---: | ---: |
| Panel quieto | 5,01 → 11,0 mAh | ≈ 5,99 mAh | ≈ 5,75 mAh |
| Navegación | 13,5 → 20,1 mAh | ≈ 6,60 mAh | ≈ 5,73 mAh |
| Segundo plano | 20,7 → 20,7 mAh | Sin cambio detectable | Sin cambio detectable |

Android incluye la pantalla en la estimación de AHRE mientras está
visible. El contador físico del teléfono pasó de 1.199 a 1.194 mAh
y el indicador bajó del 29 % al 28 % durante el primer tramo. Ambos
quedaron fijos durante los dos siguientes. Estas lecturas tienen distinta
resolución y alcance. No se puede asignar el punto porcentual a AHRE,
asegurar consumo cero en segundo plano ni proyectar autonomía por hora.

#### Próxima comparación

Repetir con la revisión 23 en el mismo teléfono, con la misma cuenta,
brillo, recorrido y tiempos. Priorizar la CPU del Panel quieto. Para
evaluar batería se necesitan tramos más largos y varias repeticiones.
La revisión 22 sigue instalada. Se retiraron los archivos temporales del
teléfono sin reiniciar las estadísticas ni modificar la aplicación.

[18 muestras en CSV](configuracion/mediciones-16-2-android-22.csv) ·
[Método y cálculo](configuracion/pruebas-optimizacion.md#etapa-162--ram-cpu-y-batería-en-el-teléfono).

### Etapa 16.3 · Fluidez y SQLite en la revisión 22

**27/12/2026 · Referencia de la 22.** Se completaron los recorridos de
interfaz en Android y el ensayo de volumen en PC. Quedan pendientes los
tiempos de SQLite en Android con datos masivos y la comparación con la 23.

#### Fluidez en el teléfono

Se comprobó la versión 0.9.6, revisión 22, en el 24115RA8EG con
Android 16 y USB conectado. Android rechazó el primer toque automático
por falta de permiso. Se mantuvieron intactos los permisos del teléfono.

| Tramo | Cuadros | Tardíos | Proporción | p50 aprox. | p95 aprox. | p99 aprox. | Vsync omitidas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Espera en Inicio | 202 | 5 | 2,48 % | 12 ms | 23 ms | 30 ms | 0 |
| Cinco vueltas entre pestañas | 672 | 33 | 4,91 % | 10 ms | 44 ms | 150 ms | 9 |
| Entrada en Movimientos y cinco idas y vueltas por la lista | 5.182 | 8 | 0,15 % | 12 ms | 14 ms | 20 ms | 3 |

El indicador de Inicio se comprobó en ambos extremos de la espera.
El porcentaje describe los cuadros que Android marcó como tardíos.
No equivale al número de imágenes que el usuario dejó de ver. El
tiempo entre lecturas incluye esperas de la sesión guiada.

Se completaron cinco vueltas manuales de Inicio a Movimientos, Estadísticas
y de nuevo a Inicio, sin desplazamiento. El contador de hilo de interfaz
lento aumentó en 33. No se puede deducir que sean exactamente los mismos
33 cuadros tardíos ni que la demora provenga de SQLite.

En el segundo recorrido se entró en Movimientos y se desplazó la lista
cinco veces en ambos sentidos. Se incluyó la entrada a la pantalla.
El volumen del historial real no se midió. Los cuadros proceden de
`gfxinfo` y no representan necesariamente imágenes únicas presentadas
por el panel físico. Se hizo una sola serie manual por recorrido.

**Prioridad para la comparación.** Repetir los mismos recorridos con
la candidata, prestando atención a los cambios de pestaña. En ese tramo
la mediana fue de unos 10 ms, pero el 1 % más lento llegó al casillero
de 150 ms. El recorrido de la lista tuvo una mediana similar y una cola
de tiempos mucho más corta. No se aisló una pestaña como causa.

[Contadores e histogramas del teléfono](configuracion/mediciones-16-3-android-22.csv).

#### SQLite con historiales grandes en la PC

Se ejecutó el código de la [revisión 22](https://github.com/thiagosalaberryj-bit/APP-AHRE/tree/a6a8cd052c59eecd02d1c9561c68c042f42b1e08)
contra SQLite en memoria, con movimientos sintéticos. Las cifras son
medianas de cinco ejecuciones tras una de calentamiento. Incluyen el
trabajo de los servicios de AHRE y del adaptador de pruebas.

| Historial | Filas del mes | Detalle del depósito | Primeras 50 | Últimas 50 con cursor |
| ---: | ---: | ---: | ---: | ---: |
| 10.000 | 7.000 | 3,07 ms | 0,16 ms | 1,21 ms |
| 50.000 | 35.000 | 17,53 ms | 0,17 ms | 5,76 ms |
| 100.000 | 70.000 | 50,99 ms | 0,19 ms | 16,28 ms |
| 500.000 | 350.000 | 351,75 ms | 0,19 ms | 136,52 ms |

La primera página se mantuvo por debajo de 0,20 ms de mediana. La lectura
del detalle y la de la última página tardaron más a medida que creció el
historial. La última consulta devuelve solo 50 filas, incluso en el caso
de 500.000 movimientos. Se verificaron sus identificadores en las cuatro
escalas. Son dos operaciones a comparar con la candidata.

La APK instalada reserva el [generador de datos masivos](https://github.com/thiagosalaberryj-bit/APP-AHRE/blob/a6a8cd052c59eecd02d1c9561c68c042f42b1e08/src/development/seedMovementVolume.ts#L13)
para desarrollo. Los contadores gráficos de Android no permiten separar
los tiempos de SQLite de los de interfaz. Queda pendiente medir consultas
con ese volumen en un dispositivo de prueba instrumentado. Las bases
sintéticas se liberaron al terminar los procesos de Node.

[Mediciones de SQLite en PC](configuracion/mediciones-16-3-sqlite-pc-22.csv) ·
[Método de la etapa 16.3](configuracion/pruebas-optimizacion.md#etapa-163--fluidez-y-tiempos-de-sqlite).

### Etapa 16.1 · Comparación de las revisiones 22 y 23

**27/12/2026 · Completada en el teléfono de prueba.** Se usó el mismo
24115RA8EG con Android 16 y USB. Se excluyeron la primera apertura tras
actualizar (820 ms) y la entrada de calibración. Hubo cinco pares en
Inicio y cinco pares adicionales con huella y regreso al Panel.

#### Actualización y datos

La APK instalada coincidía por SHA-256 con el archivo local de la 22.
Se verificaron las dos firmas con `apksigner`, el mismo certificado y el
paquete `com.thiagosalaberry.APPAHRE`. Se instaló la candidata ya firmada
con `adb install -r`. Android confirmó la 0.9.6 revisión 23. El archivo
instalado coincidió con el de la candidata y se conservaron el identificador
de aplicación de Android y la fecha de instalación inicial.

El titular entró con su huella y reconoció la cuenta y el saldo habituales.
Se confirmó el saldo visible en las cinco entradas y en los cinco regresos.
No se desinstaló la app, no se limpió su almacenamiento ni se publicó la APK.
La verificación cubre el acceso y el saldo. No se realizó una copia ni una
comparación registro por registro de la base privada del teléfono.

#### Medianas de cinco rondas por escenario

| Indicador | Revisión 22 | Revisión 23 |
| --- | ---: | ---: |
| Ventana de Inicio en frío | 720 ms | 718 ms |
| Ventana de Inicio en caliente | 109 ms | 105 ms |
| Ventana en frío en la serie con huella | 722 ms | 714 ms |
| Aceptación de la huella hasta cierre del diálogo | 506 ms | 505 ms |
| Huella aceptada hasta saldo, estimación | 2.580,5 ms | 1.325 ms |
| Cierre del diálogo hasta saldo, estimación | 2.073,5 ms | 820 ms |
| Ventana al regresar al Panel en caliente | 125 ms | 134 ms |

La espera estimada después de aceptar la huella disminuyó en unos 1,26 s
(49 %). La evidencia más clara son los límites de observación. Tras la
huella, las medianas de los límites pasaron de 2.110–3.023 ms a 782–1.868 ms.
Tras el cierre pasaron de 1.603–2.518 ms a 277–1.363 ms. Son dos maneras de
medir la misma espera y no deben sumarse. Se excluyó el tiempo de reacción
del usuario. Las diferencias de pocos ms en las ventanas de Android no
permiten concluir una mejora o regresión con cinco rondas.

| Ronda de la 23 | Huella → cierre | Huella → saldo | Cierre → saldo | Ventana al regresar |
| --- | ---: | ---: | ---: | ---: |
| 1 | 503 ms | 0–1.366 ms | 0–863 ms | 134 ms |
| 2 | 506 ms | 0–1.383 ms | 0–877 ms | 125 ms |
| 3 | 505 ms | 822–1.967 ms | 317–1.462 ms | 144 ms |
| 4 | 504 ms | 827–1.990 ms | 323–1.486 ms | 115 ms |
| 5 | 505 ms | 782–1.868 ms | 277–1.363 ms | 150 ms |

En las dos primeras rondas la primera muestra ya coincidía con el Panel.
El cero indica que no se pudo precisar el límite inferior. Se informa la
mediana de los puntos medios como aproximación. La captura visual tuvo
menos resolución temporal en la 23. Los intervalos medianos del deslizador
se superponen en frío (938–1.469 frente a 858–1.995 ms) y en caliente
(328–859 frente a 235–1.482 ms). También se superponen al volver al Panel
(0–932 frente a 394–1.520 ms). No se atribuye una demora adicional a la
aplicación por el aumento de esos límites superiores.

#### Qué cambió en la candidata

La [revisión 22](https://github.com/thiagosalaberryj-bit/APP-AHRE/blob/a6a8cd052c59eecd02d1c9561c68c042f42b1e08/src/screens/HomeScreen.tsx#L160)
esperaba 1.500 ms de barra de carga y otros 150 ms antes de navegar.
En la [23](../src/screens/HomeScreen.tsx#L152) se comprueba de nuevo la
cuenta, se inicia la preparación de los datos locales del Panel y se navega
sin esas esperas. El cambio de la etapa 11 concuerda con la mejora observada.
No se aisló el aporte de cada modificación ni se cambió código en esta prueba.

[Rondas de la 22](configuracion/mediciones-16-1-android-22.csv) ·
[Rondas de la 23](configuracion/mediciones-16-1-android-23.csv) ·
[Método y límites](configuracion/pruebas-optimizacion.md#etapa-161--apertura-y-saldo-en-android).

### Etapas 16.2 a 16.7 · Resultados de la revisión 23

**27/12/2026 · Validación parcial.** Se usó el mismo Android 16 con
la candidata 0.9.6 revisión 23. La cuenta del teléfono permaneció abierta.
En la PC se crearon dos cuentas ficticias independientes en la API
oficial de AHRE, con instalaciones y bases SQLite en memoria separadas.
Las credenciales de ensayo quedaron cifradas con DPAPI fuera de Git.
Se liberaron las instalaciones simuladas. Las cuentas y sus datos de
prueba permanecen en el servidor para poder repetir la validación.

**Hallazgo en el teléfono.** La huella permitió entrar al Panel, pero el
indicador y la pantalla de sincronización pidieron iniciar sesión y
mostraron cero pendientes. Esto no acredita que el servidor tenga una
copia de todos los datos locales. No se cerró la sesión personal ni se
reemplazó su autorización. Hay que verificar por separado la sesión
remota antes de considerar lista esta instalación.

#### 16.2 · CPU y memoria

| Escenario | CPU 22 → 23, un núcleo | PSS mediana 22 → 23 | Mayor PSS observada 22 → 23 | Cuadros nuevos 22 → 23 |
| --- | ---: | ---: | ---: | ---: |
| Panel quieto | 11,76 → 5,61 % | 199,80 → 178,13 MiB | 216,93 → 180,05 MiB | 66 → 0 |
| Actividad | 57,78 → 45,05 % | 272,40 → 234,79 MiB | 291,69 → 247,45 MiB | 2.952 → 5.588 |
| Segundo plano | 0,02 → 0,00 % | 190,94 → 163,39 MiB | 191,17 → 164,22 MiB | 0 → 0 |

Se validaron las 18 muestras de la 23 en una ejecución completa y se
descartó una serie interrumpida por el bloqueo del teléfono. La CPU del
Panel bajó 6,15 puntos en esta observación. En segundo plano el contador
no avanzó entre consultas durante 80,54 s. La PSS es memoria proporcional
residente. Android también informó memoria de intercambio en la 23.

La 22 se midió sin cable con actividad manual. La 23 se midió con USB
cargando y ocho recorridos automatizados. La sesión remota de la 23
requería ingreso. Esas condiciones limitan la comparación, sobre todo
del tráfico y la CPU. **Batería pendiente.** La carga subió del 21 al 22 %.
No es válido deducir autonomía ni ahorro de energía de esos datos.

[Muestras de la 22](configuracion/mediciones-16-2-android-22.csv) ·
[Muestras de la 23](configuracion/mediciones-16-2-android-23.csv).

#### 16.3 · Fluidez y consultas con historiales grandes

| Recorrido | Tardíos 22 | Tardíos 23 | p95 aproximado 22 → 23 | p99 aproximado 22 → 23 |
| --- | ---: | ---: | ---: | ---: |
| Cinco vueltas entre pestañas | 33/672 (4,91 %) | 25/524 (4,77 %) | 44 → 34 ms | 150 → 150 ms |
| Movimientos, entrada y cinco idas y vueltas | 8/5.182 (0,15 %) | 4/4.808 (0,08 %) | 14 → 14 ms | 20 → 17 ms |

Las cinco vueltas de la 23 dieron cinco cuadros tardíos cada una. Se
confirmaron las pestañas por su indicador y el cambio visual en los diez
desplazamientos. El p99 de pestañas sigue en 150 ms. La cadencia manual
de la 22 y la automática de la 23 difieren. No hay evidencia suficiente
para dar por resueltos los tirones.

[Contadores de la 22](configuracion/mediciones-16-3-android-22.csv) ·
[Contadores de la 23 y desglose por vuelta](configuracion/mediciones-16-3-android-23.csv).

Se amplió el [ensayo SQLite](../scripts/historyScale.mjs) para abrir con
el código de la 23 la misma base que pobló la 22. Se compararon tres
escenarios en PC. Cada celda muestra las medianas de cinco lecturas en
ms en el orden **22 / 23 actualizada / 23 con base nueva**.

| Movimientos | Detalle de depósito | Primera página | Última página con cursor |
| ---: | ---: | ---: | ---: |
| 10.000 | 3,86 / 3,29 / 0,13 | 0,21 / 0,21 / 0,17 | 1,95 / 0,20 / 0,18 |
| 50.000 | 19,75 / 16,71 / 0,14 | 0,23 / 0,19 / 0,17 | 6,26 / 0,22 / 0,20 |
| 100.000 | 55,55 / 34,69 / 0,14 | 0,30 / 0,28 / 0,23 | 17,62 / 0,22 / 0,19 |
| 500.000 | 419,74 / 335,11 / 0,14 | 0,22 / 0,23 / 0,18 | 165,82 / 0,22 / 0,18 |

La comparación por el par fecha e ID acelera la última página incluso
con la base anterior. El detalle sigue recorriendo el historial cuando
faltan las tablas de resumen. La inicialización conserva la versión de
esquema 1 y solamente crea esos resúmenes en bases nuevas. Es un límite
importante de la actualización. Los 0,14 ms no representan la instalación
actualizada. No se borró ni se migró la base del celular.

La prueba verificó que cantidades y sumas se conservaran al reabrir,
además de los identificadores finales y el recorrido del mes sin
duplicados. [Datos de las doce combinaciones en PC](configuracion/mediciones-16-3-sqlite-comparacion.csv).
Sigue pendiente cronometrar SQLite masivo en un Android instrumentado.

**Compatibilidad al actualizar.** En un ensayo separado, la revisión 23
leyó la cuenta y ambos saldos en las siete bases creadas con las revisiones
16 a 22. En las cinco de la 11 a la 15 se conservaron las filas, pero falló
la consulta del usuario. Ver [cómo comprobar el esquema de origen antes de actualizar](base-de-datos/implementacion.md#compatibilidad-de-la-revisión-23).

#### 16.4 · Estadísticas y Mercado Pago

- En Android se comprobó el selector de período, el cambio entre Ingresos
  y Egresos, el panel de filtros, Atrás y el deslizamiento entre gráficos.
  La zona observada volvió a coincidir con la inicial. En Mercado Pago
  se comprobaron Registrados, Ignorados, Pendientes y regreso al Panel.
  Se verificaron las etiquetas y estados de selección accesibles.
- En SQLite en memoria se cargaron 10.000 movimientos. La categoría de
  prueba sumó las 319 filas del mes filtrado. La primera página trajo 50.
  Se cotejaron los identificadores y el total en siete páginas.
- Con 220 operaciones sintéticas, la prueba de interfaz de Mercado Pago
  pasó de 50 a 100 al bajar, conservó la selección y llegó a 110 con el
  botón. Con 20.015 operaciones, la lectura completa tardó 49,45 ms de
  mediana y la vista de 50 tardó 0,30 ms. El reemplazo completo con índice
  costó 96,69 ms frente a 50,28 ms sin él. Son mediciones de PC.
- Quedan el cruce de página con datos masivos en el teléfono y una
  comprobación con lector de pantalla. No se iniciaron vínculos ni pagos.

#### 16.5 · Cambio de red y reintento

En el celular se verificó la secuencia Wi-Fi, red móvil, sin red y Wi-Fi.
Se restauraron ambas opciones. El estado de sesión requerida persistió
durante el recorrido. No se verificó el aviso de recuperación con una
sesión remota válida en la APK.

En un cliente de ensayo se creó un egreso ficticio de 25 sin red. Se
observaron dos entradas en la cola. Se descartó en el cliente la primera
respuesta exitosa del servidor. Tras dos envíos del lote quedaron un solo
movimiento con el ID esperado, saldo 975 sobre 1.000 y cero pendientes.
La revisión privada pasó de 3 a 4. El saldo del segundo cliente quedó
en 1.000. Se cotejaron los datos con la instantánea de la API.

#### 16.6 · Social con dos clientes

Los clientes de PC usaron los servicios de AHRE y conexiones reales HTTPS
y WSS. Se validó una invitación privada, el rechazo de un dominio ajeno,
el ID compartido de la sala y un gasto ficticio de 120 repartido en partes
iguales. Con dos sockets confirmados hubo cero solicitudes HTTP de esos
clientes en 31 segundos de reposo. El envío de una solicitud y las dos
confirmaciones de cursor tardaron 4.153 ms en una ejecución. Este tiempo
incluye sincronización y lectura. Se comprobó una copia en cada cliente y
cero eventos restantes. Falta repetir en dos teléfonos físicos.

#### 16.7 · Avisos, enlaces y recuperación

Se omitió deliberadamente un evento en un cliente. El recordatorio del
servidor permitió recuperarlo por el mismo socket. El control posterior
a la omisión tardó 5.099 ms en observar la confirmación. Es una sola
muestra que depende del momento del latido. También se cerró el socket,
se creó otra solicitud y se recuperó al volver. Se verificaron cursores
iguales y ausencia de duplicados.

Tras cambiar a dos instalaciones simuladas limpias se recuperaron las
identidades, los saldos, la sala, el gasto, las tres solicitudes y los
cursores. Se observaron cinco avisos remotos en una cuenta y uno en la
otra. Leer dos veces conservó los IDs. Las autorizaciones liberadas
recibieron 403 al comprobarlas con los tokens anteriores.

El Android tenía permiso para notificar y nueve canales sin bloqueo. No
se comprobó la entrega de una notificación del sistema en segundo plano.
El esquema `ahre://invitation` resolvió a AHRE. Android verificó el dominio
`ahre.com.ar`, pero lo marcó deshabilitado para el usuario de ese teléfono.
El enlace HTTPS devolvió el selector de aplicaciones. No se modificó esa
preferencia ni se aceptaron invitaciones con la cuenta personal.

**Control local.** TypeScript correcto. De 686 pruebas se aprobaron 635,
sin fallos, con 51 omitidas por requerir MySQL de laboratorio. No se
ejecutó la suite de MySQL contra producción. Las comprobaciones con dos
cuentas usaron la API pública y fueron independientes de esa suite.

[Método de la tanda](configuracion/pruebas-optimizacion.md#etapas-162-a-167--validación-con-la-revisión-23).

### Revisión 24 · Pestañas, solicitudes de sala e invitaciones

**29/12/2026.** APK 0.9.6, revisión 24, compilada en Windows con Gradle y
firmada localmente. Su paquete y certificado coinciden con los de la 23.
Se conservaron las revisiones 22, 23 y 24. La candidata no se publicó.

#### Navegación

Movimientos desactivaba el historial al perder el foco. Esto descartaba las
páginas y los meses abiertos. Estadísticas reconstruía las consultas de los
dos gráficos. El Panel volvía a leer las cifras incluso sin cambios.

Las tres pantallas validan la sesión y [la revisión de SQLite](../src/database/tabRevision.ts).
Se comprueban las escrituras en la conexión actual y las de otras conexiones,
además de la cuenta, la conexión, la fecha local y el huso horario. Una revisión
desconocida obliga a recargar. Una escritura en otra tabla puede provocar una
recarga adicional. Los filtros de Estadísticas y las cargas fallidas conservan
su propia invalidación. El total del gráfico abarca el período completo.

Con 300 movimientos sintéticos se montó la pantalla de Movimientos en PC.
Se hicieron cinco salidas y regresos sin cambios, después de la primera carga.

| Trabajo adicional en las cinco vueltas | Antes | Ahora |
| --- | ---: | ---: |
| Cargas de opciones | 5 | 0 |
| Consultas de meses | 5 | 0 |
| Consultas de la primera página | 5 | 0 |
| Filas devueltas de nuevo | 250 | 0 |

La primera página sigue mostrando 50 tarjetas. Hubo cinco comprobaciones
de revisión al volver. Tras introducir un movimiento y cambiar la revisión,
se leyó la lista nueva y el movimiento apareció primero. Los ensayos del
Panel y de Estadísticas verificaron que cinco regresos sin cambios mantienen
una sola carga de datos incluyendo la inicial. Son pruebas de componentes
con servicios simulados. Se probó por separado la consulta de revisión en SQLite.
La última medición física sigue siendo 25 cuadros tardíos de 524 en la 23,
con p99 aproximado de 150 ms. Falta medir la 24 en el mismo teléfono.

#### Social

Se repitieron tres envíos antes y tres después en una sala de ensayo con dos
clientes de PC, SQLite en memoria y conexiones HTTPS y WSS al servidor de AHRE.
Se usaron los servicios de la app. Los tiempos se cuentan desde que comienza
el guardado, con ambas suscripciones ya confirmadas. Los controles posteriores
de integridad y el ingreso se excluyeron de las solicitudes contadas.

| Mediana por solicitud de texto | Antes | Ahora |
| --- | ---: | ---: |
| Solicitudes HTTP entre los dos clientes | 23 | 7 |
| Primer aviso WSS recibido | 354 ms | 350 ms |
| Última confirmación de cursor enviada | 706 ms | 692 ms |
| Fin del envío y actualización del emisor | 3.235 ms | 520 ms |
| Envío terminado y ambos cursores confirmados | 3.235 ms | 692 ms |

[Seis rondas individuales](configuracion/mediciones-16-social-23-24.csv).
La medición previa de 4.153 ms fue una única observación. El desglose
muestra que el emisor seguía trabajando después de enviar las confirmaciones.
La diferencia de 14 ms entre confirmaciones es pequeña para tres rondas.
El tiempo medido termina en los servicios de datos, antes del dibujo de
Android y de la recarga visual del panel.

[El servicio](../src/social/online/onlineService.ts) ya iniciaba el envío
al encolarlo. [La pantalla](../src/components/social/OnlineRoomPanel.tsx)
volvía a solicitar la sincronización y forzaba otra vuelta completa. Ahora
espera el mismo trabajo. Para una solicitud de texto aislada hay una lectura
privada, un envío y una actualización de sala. Ambos clientes comprueban
el evento y actualizan su copia, otras cuatro lecturas. Se mantienen las
comprobaciones de sesión, la sincronización completa de otras operaciones
y la cola de reintentos. Si falla la lectura posterior al envío se conserva
el identificador original. La prueba de interrupción comprobó que el
reintento deja una sola copia. Cada una de las seis rondas terminó con
una solicitud por cliente, cursores iguales y cero eventos posteriores.

«Enviar solicitud» muestra «Listo» al finalizar la operación y actualizar la
vista. Se eliminó el mínimo visual de dos segundos solo en ese botón. El
segundo de confirmación y la protección ante pulsaciones repetidas se mantienen.

Se hizo una segunda prueba con la 24 sobre los mismos dos clientes de PC.
Durante 31 segundos de reposo con ambas suscripciones confirmadas se
contaron cero solicitudes HTTP. Se generó una solicitud nueva por escenario.

| Prueba de recuperación | Tiempo hasta la última confirmación | Resultado |
| --- | ---: | --- |
| Descartar a propósito un aviso en el receptor | 18.063 ms | Se recuperó por el mismo socket al recibir el recordatorio del servidor. |
| Desconectar al receptor y volver a conectarlo tras el envío | 1.689 ms | Se obtuvo un ticket nuevo y se recuperó el cambio omitido. |

En la primera prueba el recordatorio llegó a los 17.068 ms. La espera
depende del próximo latido del servidor, de 25 s. Sigue siendo posible una
demora de varios segundos si un cliente pierde un aviso sin cerrar el socket.
Cada caso se ejecutó una vez. Los cursores coincidieron, no quedaron eventos
sin leer y se comprobó una sola copia por cliente. Las dos lecturas del
historial remoto dieron los mismos identificadores y dos avisos nuevos
en total, sin duplicados. Se liberaron ambas autorizaciones de ensayo.
Las ocho solicitudes ficticias de las dos tandas quedaron en su sala de
prueba en el servidor. Las bases SQLite de la PC fueron temporales en memoria.

#### Enlaces y Android

La APK firmada declara `autoVerify` para `https://ahre.com.ar/invitacion/`.
Se verificó una asociación de paquete y certificado válida en
`/.well-known/assetlinks.json` (HTTP 200, JSON). La página de invitación
devolvió 200 y su JavaScript ofrece el acceso por `ahre://invitation` para
canjes privados y salas. Las pruebas cubren ambos formatos y el rechazo de
dominios ajenos. No se cambió el DNS ni la preferencia de Android.

Si aparece el selector, comprobar **Ajustes → Aplicaciones → AHRE → Abrir
de forma predeterminada → Abrir enlaces compatibles**. El nombre puede
variar según el teléfono. En la 23 el dispositivo de ensayo tenía el dominio
verificado y deshabilitado en la selección del usuario.

La 24 incluye el permiso de notificaciones, el servicio de Firebase y los
identificadores de aplicación y remitente. ADB no enumeró dispositivos
durante esta tanda. Quedan sin medir la entrega push en segundo plano,
la batería sin alimentación USB, la fluidez y la apertura de enlaces en
la 24, la paginación de listas largas con TalkBack y Social entre dos
Android físicos. No se instaló la APK ni se cambió ninguna cuenta personal.

**Control local.** TypeScript correcto. La suite reunió 693 pruebas con
642 aprobadas, 0 fallidas y 51 omitidas que requieren MySQL de laboratorio.
Las pruebas de componentes y la comprobación del historial HTTP no acreditan
entrega de notificaciones por Android.

[Método y controles de la revisión 24](configuracion/pruebas-optimizacion.md#revisión-24--control-de-las-pestañas-y-social).
