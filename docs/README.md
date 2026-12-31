# Documentación de APP-AHRE

Guía de APP-AHRE 0.9.6, candidata Android 24. La revisión 22 está
publicada en [Descargas Android](https://ahre.com.ar/descargas/).
El [README](../README.md) presenta la app; este índice enlaza el detalle. El [estado y las verificaciones](estado-y-validacion.md)
separan lo implementado, las pruebas automáticas, las confirmaciones del líder y
el trabajo pendiente. Los documentos históricos de TypeScript y dependencias
conservan sus fechas; sus recuentos no sustituyen el estado más reciente.

## Empezar

- [Inventario de APP-AHRE y SERVER-AHRE](inventario-rendimiento-e-infraestructura.md) con los archivos, los motivos de cada cambio y el estado de despliegue.
- [Revisión de rendimiento, experiencia de uso e infraestructura](revision-rendimiento-infraestructura.md).
- [16.2 a 16.7 · Resultados de la revisión 23 y verificaciones pendientes](revision-rendimiento-infraestructura.md#etapas-162-a-167--resultados-de-la-revisión-23) y [método de prueba](configuracion/pruebas-optimizacion.md#etapas-162-a-167--validación-con-la-revisión-23).
- [16.1 · Actualización de la 22 a la 23 y comparación](revision-rendimiento-infraestructura.md#etapa-161--comparación-de-las-revisiones-22-y-23) y [mediciones de la 23](configuracion/mediciones-16-1-android-23.csv).
- [16.3 · Fluidez y SQLite en la revisión 22](revision-rendimiento-infraestructura.md#etapa-163--fluidez-y-sqlite-en-la-revisión-22), [recorridos en Android](configuracion/mediciones-16-3-android-22.csv) y [ensayo de volumen en PC](configuracion/mediciones-16-3-sqlite-pc-22.csv).
- [16.2 · RAM, CPU y batería de la revisión 22](revision-rendimiento-infraestructura.md#etapa-162--ram-cpu-y-batería-en-la-revisión-22) y [18 muestras en CSV](configuracion/mediciones-16-2-android-22.csv).
- [16.1 · Referencia de la revisión 22 en el teléfono](revision-rendimiento-infraestructura.md#etapa-161--referencia-de-android-22) y [mediciones por ronda](configuracion/mediciones-16-1-android-22.csv).
- [15.5 · Validación funcional en producción y cierre de la etapa 15](revision-rendimiento-infraestructura.md#etapa-155--validación-funcional-en-producción).
- [15.4 · Despliegue en producción, integridad y mediciones antes y después](revision-rendimiento-infraestructura.md#etapa-154--despliegue-en-producción).
- [15.2 · Respaldo y restauración](revision-rendimiento-infraestructura.md#etapa-152--respaldo-y-restauración-comprobados) y [15.3 · Preparación del servidor](revision-rendimiento-infraestructura.md#etapa-153--preparación-del-servidor).
- [Resultados de las doce etapas y límites de las pruebas](revision-rendimiento-infraestructura.md#etapa-12--validación-final).
- [Etapa 13 · Redes compartidas y plan de carga mixta](revision-rendimiento-infraestructura.md#etapa-13--escalabilidad-para-diez-mil-usuarios).
- [Etapa 14.5 · Validación de B en Linux aislado](revision-rendimiento-infraestructura.md#etapa-145--validación-de-b-en-linux-aislado) · Control de Windows, [mediciones de Linux](revision-rendimiento-infraestructura.md#comparación-en-linux-con-una-sola-entrada), continuidad y Docker.
- [Etapa 14.4.4 · Elección de B y plan de implementación](revision-rendimiento-infraestructura.md#etapa-1444--elección-de-b-y-plan-de-implementación).
- [Etapa 14.4.3 · Continuidad y acceso en A, B y C2](revision-rendimiento-infraestructura.md#etapa-1443--continuidad-y-acceso-en-a-b-y-c2).
- [Etapa 14.4.2 · Carga simultánea de A, B y C2](revision-rendimiento-infraestructura.md#etapa-1442--carga-simultánea-de-a-b-y-c2).
- [Etapa 14.4.1 · Comparación de A, B y C2](revision-rendimiento-infraestructura.md#etapa-1441--comparación-de-a-b-y-c2).
- [Etapa 14.4 · Margen de Nginx por proceso](revision-rendimiento-infraestructura.md#etapa-144--margen-de-nginx-por-proceso).
- [Etapa 14.3 · Recuperación de avisos al worker](revision-rendimiento-infraestructura.md#etapa-143--recuperación-de-avisos-al-worker).
- [Etapa 14.2 · Memoria del worker de Mercado Pago](revision-rendimiento-infraestructura.md#etapa-142--memoria-del-worker-de-mercado-pago).
- [Etapa 14.1 · Sincronización de gastos privados](revision-rendimiento-infraestructura.md#etapa-141--sincronización-de-gastos-privados).
- [Plan de entrega](revision-rendimiento-infraestructura.md#plan-de-cierre-de-las-etapas-14-a-17) · [15. Servidor](revision-rendimiento-infraestructura.md#etapa-15--actualización-del-servidor-en-producción), [16. Celulares](revision-rendimiento-infraestructura.md#etapa-16--pruebas-en-celulares-con-el-servidor-actualizado), [17. APK](revision-rendimiento-infraestructura.md#etapa-17--publicación-y-validación-final) y [18. Propuesta de R2](revision-rendimiento-infraestructura.md#etapa-18--descargas-con-cloudflare-r2).
- [Etapa 13.7 · Capacidad del VPS y proxies](revision-rendimiento-infraestructura.md#etapa-137--capacidad-del-vps-y-proxies).
- [Etapa 13.6 · Carga sostenida de la API, MySQL y el worker](revision-rendimiento-infraestructura.md#etapa-136--carga-sostenida).
- [Etapa 13.5 · Reconexiones masivas](revision-rendimiento-infraestructura.md#etapa-135--reconexiones-masivas).
- [Etapa 13.4 · Resultados del uso mixto](revision-rendimiento-infraestructura.md#etapa-134--uso-mixto-de-diez-mil-cuentas).
- [Entorno, Expo Go y pruebas](configuracion/entorno.md).
- [Integraciones MySQL y pruebas con muchos movimientos](configuracion/pruebas-optimizacion.md).
- [Eliminar mis datos: alcance y recuperación](configuracion/reinicio-datos-pruebas.md).
- [Compilar y publicar Android](configuracion/publicacion.md).
- [Dependencias y auditoría](configuracion/dependencias.md).

- [Revisión final e integración](revision-final.md).
- [Auditoría de Social y salas](social-audit.md).

## Arquitectura

| Documento | Guía |
| --- | --- |
| Estructura base de la aplicación AHRE | [estructura-app](arquitectura/estructura-app.md) |
| Navegación de AHRE | [navegacion](arquitectura/navegacion.md) |
| Datos privados/compartidos, permisos, recurrencias y correcciones | [social-online-recurrencias](arquitectura/social-online-recurrencias.md) |

## Base de datos

| Documento | Guía |
| --- | --- |
| Base de datos local de AHRE | [base-datos-local](base-de-datos/base-datos-local.md) |
| Implementación de la base de datos local | [implementacion](base-de-datos/implementacion.md) |
| Esquema local de Social | [social](base-de-datos/social.md) |

## Configuración

| Documento | Guía |
| --- | --- |
| Dependencias de AHRE | [dependencias](configuracion/dependencias.md) |
| Entorno y pruebas de APP-AHRE | [entorno](configuracion/entorno.md) |
| Compilación y publicación Android | [publicacion](configuracion/publicacion.md) |
| TypeScript en AHRE | [typescript](configuracion/typescript.md) |

## Funcionalidades

| Documento | Guía |
| --- | --- |
| Autenticación local | [autenticacion-local](funcionalidades/autenticacion-local.md) |
| Carga local del Dashboard | [dashboard](funcionalidades/dashboard.md) |
| Gestión local de depósitos | [depositos](funcionalidades/depositos.md) |
| Estadísticas con movimientos locales | [estadisticas](funcionalidades/estadisticas.md) |
| Lógica de inicio de AHRE | [inicio](funcionalidades/inicio.md) |
| Registro local de ingresos y egresos | [movimientos](funcionalidades/movimientos.md) |
| Notificaciones toast | [notificaciones-toast](funcionalidades/notificaciones-toast.md) |
| Avisos, revisión de Mercado Pago, Liquidaciones y consulta diaria | [notificaciones-mercado-pago](funcionalidades/notificaciones-mercado-pago.md) |
| OCR offline de comprobantes — Issue 31 | [ocr](funcionalidades/ocr.md) |
| Perfil y preferencias locales | [perfil](funcionalidades/perfil.md) |
| Funcionamiento local de Social | [social](funcionalidades/social.md) |

## Interfaz

| Documento | Guía |
| --- | --- |
| Interfaces de autenticación de AHRE | [autenticacion](interfaces/autenticacion.md) |
| Dashboard principal | [dashboard](interfaces/dashboard.md) |
| Formulario de creación de depósitos | [depositos](interfaces/depositos.md) |
| Estadísticas | [estadisticas](interfaces/estadisticas.md) |
| Pantalla inicial de AHRE | [inicio](interfaces/inicio.md) |
| Interfaces de movimientos de AHRE | [movimientos](interfaces/movimientos.md) |
| Notificaciones de AHRE | [notificaciones](interfaces/notificaciones.md) |
| OCR de comprobantes de AHRE | [ocr](interfaces/ocr.md) |
| Perfil y configuración de AHRE | [perfil](interfaces/perfil.md) |
| Sistema visual de AHRE | [sistema-visual](interfaces/sistema-visual.md) |
| Interfaces de Social | [social](interfaces/social.md) |

## Proceso

| Documento | Guía |
| --- | --- |
| Flujo de ramas, Pull Requests e historial de cambios | [flujo-issues-prs-changelog](proceso/flujo-issues-prs-changelog.md) |

## Historial

El [changelog](CHANGELOG.md)
es histórico y lo mantiene quien revisa el PR. La instalación de dependencias
corresponde al líder según [AGENTS.md](../AGENTS.md).

El servidor tiene un índice equivalente en su carpeta `docs/`:
[SERVER-AHRE](https://github.com/thiagosalaberryj-bit/SERVER-AHRE).

- [Social online, recurrencias y correcciones](arquitectura/social-online-recurrencias.md): contrato de la nueva implementación.

- [Recorrido completo de Social, build 10](social-validation.md).
