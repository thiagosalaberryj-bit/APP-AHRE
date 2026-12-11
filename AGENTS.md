# Instrucciones para agentes de AHRE

Estas reglas aplican a Codex, OpenCode y cualquier otro agente que trabaje en
este repositorio. El pedido del usuario y sus aclaraciones definen el alcance.

## Al comenzar una tarea

- Lee este archivo al comenzar cada tarea o sesión en el repositorio. Busca y
  sigue también cualquier `AGENTS.md` aplicable en la carpeta que vayas a
  modificar y sus directorios superiores.
- Al iniciar o retomar cada sesión, comprobá `git status --short --branch` y
  `git branch --show-current`. Trabajamos en ramas por tarea, sin Issues.
- Actualizá la referencia remota con `git fetch origin main`. En una rama de
  trabajo, revisá `git log --oneline origin/main..HEAD`, `git diff --stat origin/main...HEAD`,
  los cambios preparados, los pendientes y los archivos nuevos. Informá qué se
  hizo y el resultado de `git rev-list --left-right --count origin/main...HEAD`:
  el primer número son commits por detrás de main y el segundo, por delante.
  Si falla el fetch, identificá la comparación como local. Conservá la rama
  que corresponde a la tarea y sus cambios; no hagas rebase o reset automático.
- Desde main o HEAD separado, preservá primero cualquier trabajo pendiente,
  incluidos commits sin rama. Con el árbol limpio, ejecutá `git switch main`
  y `git pull --ff-only origin main`. Retomá la rama de la tarea si existe;
  para una tarea nueva usá `git switch -c codex/<nombre-descriptivo>`.
  Si main divergió o hay cambios que no podés trasladar con seguridad,
  detené el cambio de rama y consultá cómo preservarlos.
- Como base técnica leé `docs/arquitectura/estructura-app.md` y `docs/configuracion/entorno.md`. Usá `docs/README.md` como índice y elegí las lecturas adicionales por el nombre de la tarea, las rutas afectadas y sus dependencias.
- Para pantallas, consultá la guía correspondiente en `docs/interfaces/` y `docs/funcionalidades/`. Para la barra o las rutas, sumá `docs/arquitectura/navegacion.md`; para estilos compartidos, `docs/interfaces/sistema-visual.md`.
- Para persistencia, consultá la guía pertinente de `docs/base-de-datos/`; para sincronización de Social o recurrencias, `docs/arquitectura/social-online-recurrencias.md`. Para compilación o APK, leé `docs/configuracion/publicacion.md`; para dependencias o pruebas de rendimiento, la guía específica de `docs/configuracion/`.
- Para ramas, PR y entregas, consultá `docs/proceso/flujo-issues-prs-changelog.md`. Si cambia el contrato cliente-servidor, revisá también `docs/referencia/contrato-api.md` en SERVER-AHRE.

## Alcance del trabajo

- Implementa el pedido del usuario según el alcance acordado. Resuelve detalles no especificados y realiza los ajustes necesarios
  para que el resultado cumpla el objetivo, respetando las convenciones del
  proyecto. No hace falta pedir aprobación para cada decisión razonable de
  implementación; explica las decisiones relevantes al comunicar el resultado.
- No agregues funcionalidades ajenas al objetivo. Si aparece una ampliación
  importante o una duda que cambie el comportamiento esperado, consulta al
  usuario antes de implementarla.
- Modifica las pantallas existentes; no crees pantallas nuevas. Si la tarea
  parece requerir una pantalla nueva, detente y consulta al usuario o al líder
  del proyecto antes de crearla.
- No cambies componentes compartidos, navegación, configuración raíz o estilos
  globales si eso modifica pantallas ajenas al alcance del pedido. Si una
  modificación compartida es indispensable, explica qué pantallas afecta y
  solicita autorización antes de aplicarla.
- Conserva las convenciones documentadas de arquitectura, nombres y TypeScript.

## Cambios en el esquema de la base de datos

- Mientras AHRE no tenga una versión final publicada y el esquema siga en
  desarrollo, aplica los cambios estructurales al esquema o migración inicial
  (`001_initialSchema.ts`). No agregues migraciones de transición para
  convertir bases locales creadas por versiones anteriores de desarrollo.
- Durante esta etapa, los datos locales de Expo usados para desarrollo y
  pruebas se consideran descartables. Si un cambio en `001_initialSchema.ts`
  requiere una base limpia, puedes borrar los datos locales de la app o
  reinstalarla para recrear la base; no hace falta agregar una migración ni
  pedir confirmación para descartar esos datos de desarrollo.
- Conserva el mecanismo de inicialización y versionado existente. Cuando el
  esquema se estabilice para una versión publicada, las modificaciones
  posteriores deberán usar nuevas migraciones para preservar los datos de las
  personas usuarias al actualizar la aplicación.
- Esta autorización se limita a datos locales de Expo en desarrollo y pruebas;
  nunca borres datos de producción ni datos reales de personas usuarias para
  aplicar cambios al esquema.

## Estilos e interfaz

- Reutiliza primero los tokens y estilos de `src/styles/` siempre que cubran la
  necesidad visual.
- Para una presentación personalizada de una pantalla, crea o actualiza un
  archivo de estilos separado para esa pantalla. Evita cambiar los estilos
  globales para resolver una necesidad local y no dupliques valores globales.
- Mantén el soporte de los temas claro y oscuro y las decisiones de interfaz
  documentadas, salvo que el usuario indique expresamente otro comportamiento.

## Nombres en el código

- Mantén en inglés los nombres de los archivos fuente y sus rutas. Al renombrar
  un archivo, actualiza todos sus imports y referencias documentales.
- Escribe en español los identificadores propios de AHRE: variables, funciones,
  constantes, nombres de componentes y propiedades internas. Usa directamente
  el nombre español elegido; no declares alias duplicados en inglés y español.
- Conserva en inglés los nombres que forman parte de APIs externas de JavaScript,
  React Native, Expo y otras librerías, incluidos hooks, propiedades y métodos
  exigidos por esas APIs.
- Mantén en español los textos que ve el usuario.

## Dependencias

- No agregues, actualices ni elimines dependencias; tampoco ejecutes comandos
  para instalarlas. Esa responsabilidad corresponde únicamente al líder del
  proyecto.
- Si la tarea requiere una dependencia nueva o un cambio de versión, detén esa
  parte y pide al líder que lo resuelva. No edites `package.json` ni archivos de
  lock para sortear esta regla.

## APK local firmada en Windows

- Cuando el usuario pida una APK para instalar o actualizar AHRE, ejecuta
  desde la raíz de APP-AHRE en PowerShell:

  ```powershell
  .\scripts\build-signed-apk.ps1
  ```

- El script compila con Gradle, firma con la clave de distribución de Expo EAS
  y verifica el certificado. Entrega `.expo/versiones-apk/ahre-<version>-android-<versionCode>.apk`. Conservá las tres revisiones firmadas de mayor versionCode. Aplicá la rotación únicamente al archivo local de APK después de verificar la firma. Usa
  `-SoloFirmar` solo si la APK de Gradle ya se compiló con los cambios que
  vas a entregar.
- La credencial cifrada está fuera de Git, en
  `%LOCALAPPDATA%\AHRE\android-signing\ahre-eas-release.dpapi`, y pertenece
  al usuario de Windows que la configuró. Si falta, coordina con el líder
  para recuperar la clave de distribución existente de EAS. No generes una
  clave nueva ni uses la de depuración para reemplazarla.
- Para una prueba de actualización, comprueba que el identificador de
  aplicación y el certificado coincidan con los de la APK instalada, y que
  el `versionCode` sea igual o mayor. Indica si se probó la instalación en el
  teléfono. Este flujo ya se probó actualizando sobre la APK pública 0.9.5
  sin desinstalar.

Consulta [Compilación y publicación Android](docs/configuracion/publicacion.md#apk-local-firmada-en-windows)
para preparar el entorno.

## Changelog, README, Pull Requests y releases

- Quien implementa documenta los cambios relevantes en `docs/CHANGELOG.md`,
  sección `Sin publicar`, y actualiza el README cuando cambien el uso o la
  entrega. Quien revisa el PR verifica estas entradas antes del merge.
- Antes de escribir, compará las últimas entradas, el README y la release
  anterior. Conservá idioma, encabezados, orden, nomenclatura de versiones,
  fechas y estilo de las listas. Distinguí pruebas locales y publicación real.
- Al preparar una release, usá los cambios verificados de la versión y el
  formato de la release anterior. Crear una APK local no autoriza publicarla.
- Para cada nueva versión de `docs/CHANGELOG.md`, enlazá el número del encabezado a la release o prerelease de **APP-AHRE**. Conservá la fecha y la indicación de estabilidad. Usá la URL de la entrega publicada en GitHub (`https://github.com/thiagosalaberryj-bit/APP-AHRE/releases/tag/<tag-real>`) y comprobá que corresponde a esa versión. Mientras la entrega esté pendiente, mantené las novedades en `Sin publicar`; al publicarla, pasalas al encabezado enlazado.
