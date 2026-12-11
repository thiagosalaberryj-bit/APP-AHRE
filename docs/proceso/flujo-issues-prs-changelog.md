# Flujo de ramas, Pull Requests e historial de cambios

## Inicio de sesión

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

## Entrega y revisión

Prepará el PR hacia main con el objetivo, los cambios y las pruebas. Revisá el diff completo antes del merge. Documentá las novedades según las [reglas del repositorio](../../AGENTS.md#changelog-readme-pull-requests-y-releases). Para la release, seguí las secciones y el estilo de la anterior y comprobá el número de versión y el versionCode de la APK.
