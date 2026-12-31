# Sistema visual de AHRE

## Objetivo

Este documento registra los tokens visuales y temas compartidos de AHRE. La
aplicación está preparada para Expo y React Native utilizando TypeScript y
`StyleSheet`.

React Native no utiliza archivos CSS web. Por eso los estilos se organizan en
archivos `.ts` dentro de `src/styles/`. Las pantallas podrán combinar estos
estilos globales con estilos locales de layout cuando sea necesario.

Los estilos globales se combinan con layouts locales cuando una interfaz lo
necesita. Por ejemplo, Login y Registro consumen los temas globales y agregan
`src/styles/authStyles.ts` para sus distribuciones particulares.

## Organización

Los filtros y las tarjetas seleccionables de los formularios destacan la
selección mediante relleno, conservando dimensiones, rellenos internos,
grosor de borde y peso tipográfico. El color del texto e icono puede cambiar
para mantener contraste, sin desplazar los controles vecinos.

Los filtros rápidos y activos de Movimientos, Estadísticas y el historial de
deudas usan `MovementSearchFiltersStyles.ts`: altura mínima de 38 puntos,
radio de 5, texto de 14 con peso medio y los mismos colores de selección.

Las cards de movimientos y deudas comparten la base
`FinancialRecordCardStyles.ts`: título de 16 con seminegrita, importe de 16
en negrita y texto secundario de 12 regular. Comparten rellenos, bordes,
ícono de 32 puntos y franja de importe de 112. Ingreso y «Te debe» usan el
verde de éxito; Egreso y «Le debés» usan el rojo de error del tema. Los montos
usan el texto principal y los metadatos el secundario en ambos tipos de card.

Todos los importes editables usan `EntradaMonto` (`src/components/MoneyInput.tsx`):
ingresos, egresos, total OCR, saldo inicial de depósitos, límites de filtros y
los importes de Social (deudas, pagos, gastos y repartos manuales). La variante
compacta permite conservar el espacio de filas y filtros sin duplicar inputs.
El contenedor mantiene el fondo de superficie del tema (blanco en tema claro).

Mientras se escribe, los miles se separan con puntos y los decimales con coma:
`1234567,50` se muestra como `1.234.567,50`. El componente entrega al formulario
texto local sin puntos de miles; las validaciones y la persistencia conservan
sus conversiones existentes. La presentación conserva la coma final, ceros
decimales y precisión del texto; admite dos decimales. El punto decimal de un
teclado se convierte en coma. Se puede pegar un monto local con símbolo `$`,
editar en medio, borrar y limpiar sin que los puntos automáticos traben el cursor.
La lógica de texto vive en `src/utils/moneyInput.ts` y los estilos compactos en
`src/styles/MoneyInputStyles.ts`.

Los campos con límite de caracteres muestran `actual/máximo` en la misma fila
que su etiqueta, alineado a la derecha, sin reservar otra fila debajo del input.
Los estilos compartidos `encabezadoCampo`, `etiquetaCampo` y `contadorCampo` de
`globalStyles.ts` permiten aplicar esta disposición en formularios y modales.
Los límites y las validaciones existentes se conservan, incluido el tratamiento
de descripciones OCR que superan el máximo y deben resumirse antes de guardar.

El contenido principal de todas las pantallas usa el mismo margen lateral que
Inicio/Dashboard: **12 puntos por lado**, definido por
`MARGEN_LATERAL_PANTALLA` en `src/styles/globalStyles.ts`. El ancho disponible
es el de la pantalla menos 24 puntos, también en pantallas anchas; los
contenedores principales no agregan límites de 480 o 560 puntos.

Esta regla se aplica a listas, formularios, detalles, Perfil, Sincronización,
Estadísticas, OCR, autenticación, bienvenida y todas las vistas de Social.
Los espaciados verticales y el relleno interno de tarjetas, campos, encabezados
y diálogos conservan sus propios tokens. Los carruseles y controles que calculan
su ancho desde la ventana descuentan el mismo margen lateral compartido.

```text
src/
└── styles/
    ├── HomeScreenStyles.ts # Estilos propios de la pantalla de inicio
    ├── authStyles.ts    # Layout y detalles visuales de Login y Registro
    ├── colors.ts        # Paleta, estados y temas
    └── globalStyles.ts  # StyleSheet, tipografía, espaciado y bordes
```

Las constantes de rutas y otras constantes de dominio continúan en
`src/constants/`. Los valores visuales no se duplican allí.

## Paleta de colores

### Marca y superficies

| Nombre | Valor | Uso |
| --- | --- | --- |
| Verde oscuro | `#024C42` | Encabezados, detalles, iconos de deuda y elementos principales |
| Verde medio | `#296860` | Contenedores secundarios, botones de encabezado y enfoque |
| Verde claro | `#CCEB6C` | Acciones principales, iconos destacados y texto sobre verde |
| Verde brillante | `#D7FF00` | Relleno de la barra de progreso de inicio |
| Fondo claro | `#F4F4F4` | Fondo general del modo claro |
| Superficie | `#FFFFFF` | Tarjetas, formularios, contenedores y navegación |
| Texto principal | `#111111` | Títulos, montos y contenido principal |
| Texto secundario | `#686868` | Ayudas, descripciones y metadatos |
| Borde | `#D6D6D6` | Separadores y bordes suaves |
| Borde fuerte | `#1A1A1A` | Inputs y controles que necesitan definición |

Las pantallas utilizan fondo gris claro con contenedores internos blancos. No
se pinta todo el contenedor de verde.

### Estados y movimientos

Los colores de ingresos y egresos son suaves para evitar saturación visual.
Siempre deben acompañarse con texto, signo o icono.

| Nombre | Valor | Uso |
| --- | --- | --- |
| Ingreso | `#A8D5B2` | Dinero recibido y movimientos positivos |
| Egreso | `#E7B0B0` | Dinero gastado y movimientos negativos |
| Éxito | `#2E7D32` | Operaciones completadas |
| Error | `#C62828` | Errores y validaciones |
| Advertencia | `#F9A825` | Avisos importantes |
| Información | `#1976D2` | Mensajes informativos |
| Enfoque | `#296860` | Inputs enfocados y elementos seleccionados |

### Notificaciones superiores

Las notificaciones superiores usan una tarjeta verde oscuro en el tema claro
y gris pizarra elevada en el oscuro, siguiendo la apariencia activa.
`COLORES_NOTIFICACIONES` centraliza los textos,
la barra de tiempo y el color del icono según el tipo de aviso. Los errores usan
rosa claro, los éxitos verde claro y la información azul claro; el tipo también
se comunica con un icono distinto.

| Tipo | Color del icono | Valor |
| --- | --- | --- |
| Error | Rosa claro | `#FF8A80` |
| Éxito | Verde claro de marca | `#CCEB6C` |
| Información | Azul claro | `#89BCF4` |

El texto, el botón de cierre y el progreso usan blanco; la base de la barra usa
blanco con `22%` de opacidad. El componente no define colores aparte: consume
los tokens de `src/styles/colors.ts`.
La API y los casos de uso compartidos se describen en
[`docs/funcionalidades/notificaciones-toast.md`](../funcionalidades/notificaciones-toast.md).

### Colores para depósitos

Estos colores sirven para identificar visualmente un depósito y no representan
su tipo ni su estado.

`COLOR_DEPOSITO_PREDETERMINADO` usa el azul suave `#C3D1E3`, que también forma
parte de esta paleta.
Los íconos de depósitos usan el grafito `COLOR_ICONO_DEPOSITO` (`#263238`) para
separar su tono del color seleccionado para el depósito.

```text
#BED5C8  #C3D1E3  #CEC0E1  #EDB8BC  #F6DB9F
```

### Colores para gráficos

La paleta de categorías utiliza tonos pastel en el tema claro y una variante
ligeramente más saturada de esos tonos en el tema oscuro. Se reutiliza en
Estadísticas, los selectores de categorías y sus detalles.

```text
#F5B3B2  #FBCD9E  #FDE7AF  #D4EFBF
#8EB38F  #89BCF4  #B7ACF6  #E9AAEF
```

En modo oscuro se usan `#F58D8B`, `#F8B878`, `#F9D879`, `#BBE991`,
`#84C889`, `#75B2F3`, `#A596F4` y `#E58FEF`.

Las leyendas de gráficos deben mostrar el nombre de la categoría y no depender
únicamente del color.

Los selectores de categorías comparten un relleno intermedio en formularios,
Salas y filtros: mezclan el color de la categoría con la superficie del tema,
con intensidad de 80 % en claro y 36 % en oscuro. En claro se aumenta la
saturación del relleno para conservar matices vivos, especialmente el naranja
de Alimentación, sin alterar la paleta de los gráficos. Íconos y textos conservan
contraste: los íconos claros usan una tinta más oscura de su propia familia,
tanto en las cards como en el modal. El modo oscuro conserva su tinta anterior.
La selección utiliza el token verde independiente `seleccion`. Este tratamiento solo
afecta las cards del selector, sin modificar los colores de los gráficos.
Salas prioriza Alimentación, Compras, Hogar y Servicios como Egresos; las demás
opciones y el modal siguen el orden de familias y tonos de intenso a claro.
La etiqueta superior del selector compartido de depósitos usa peso regular.

## Encabezados de pantalla

### Controles compartidos

La propuesta aprobada de la pantalla de prueba se aplica a las pantallas de la
app. Se retiraron esa pantalla, su ruta y sus archivos experimentales.

La paleta vive en `src/styles/colors.ts`. `globalStyles.ts` centraliza los
estilos de campos y botones, el feedback de presión y las constantes de animación:

- Principal: ácido `#CCEB6C` y texto verde oscuro `#024C42` en ambos temas.
- Secundario y botones de Volver, Perfil y Sincronización: verde `#296860` en
  claro y azul grisáceo `#35475D` en oscuro, con texto/iconos ácido.
- Crítico: rojo `#BA3024` con texto blanco. Los textos de error mantienen su
  propio color para conservar contraste.
- Cancelar: fondo gris y texto normal. Bloqueado: gris y texto deshabilitado.
- Selector Ingresos/Egresos: usa el color secundario aprobado y texto ácido.
- Campos: borde de 1 punto en reposo y foco. En claro, relleno `#F8F8F8`, borde
  gris neutro `#A0A0A0` y relleno blanco al enfocar; en oscuro, relleno
  `#29323F`, borde `#7D8B9E` y relleno `#343E4B` al enfocar. El borde y
  el icono activos usan el foco del tema. No hay relleno verde de foco.

`ActionButton.tsx` comparte la interacción, `ActionContent.tsx` el cambio
vertical de dos filas sincronizadas (texto e icono) con una sola animación nativa,
sin callbacks intermedios de JavaScript. El contenedor queda fijo y recorta solo
la salida y entrada de las filas. `LoadingDots.tsx` muestra los tres puntos. La carga dice
«Procesando», sin puntos suspensivos escritos. Las animaciones respetan Reducir
movimiento y se detienen al desmontar. Los pulsables conservan feedback nativo.

Cargando impide nuevos envíos, conservando el color de la acción. Un botón
bloqueado por requisitos incumplidos usa gris. «Listo» solo se muestra tras un
éxito explícito; al cambiar de acción se libera esa confirmación. Un fallo o
una validación no muestran un éxito ficticio y permiten reintentar.

Los guardados financieros bloquean otras escrituras y los accesos incompatibles
hasta finalizar; la liberación también ocurre ante fallos. Los modales no se
cierran durante esas operaciones. Las solicitudes del historial muestran
Rechazar y Aceptar juntos, con texto y carga en la acción elegida.

Los encabezados principales y secundarios comparten una altura de `120` puntos.
Las descripciones se alinean a la izquierda y quedan centradas verticalmente
debajo de la fila del título.

Los encabezados existentes se alojan en `ScreenHeaderFrame.tsx`, fuera del
contenido desplazable. Al bajar con un gesto más de 144 puntos se pliegan
automáticamente; queda una barra del mismo color `tema.encabezado`, con una
flecha para volver al inicio a la izquierda y los íconos de sincronización,
notificaciones y perfil a la derecha. Todos conservan áreas táctiles de 44 puntos,
sin fondos individuales y sin superponerse a los registros. No hay un control
para desplegar o plegar manualmente el encabezado. Al llegar arriba se muestra
de nuevo el encabezado y desaparece la barra compacta.

Los accesos compactos conservan los íconos, colores y acciones del encabezado;
sincronización también mantiene sus estados e insignias. Al volver al inicio
se ocultan los accesos compactos para evitar duplicarlos.
La pantalla de Sincronización conserva su opción de no mostrar ese acceso.

El cambio de altura dura 280 ms, con aceleración y frenado suaves, y se desactiva
con reducir movimiento. Encabezado y barra compacta animan sus alturas al mismo
tiempo para evitar que la barra empuje primero el contenido. Durante la transición
se ignoran los cambios de offset producidos por el propio layout. Los gestos lentos
acumulan recorrido, sin exigir más de dos puntos en cada evento. Al volver arriba,
se exige intención de subida o la acción explícita para evitar oscilaciones. Volver
al inicio también respeta esa preferencia y cierra el teclado sin borrar los
campos. `HeaderScrollView.tsx` conecta el desplazamiento vertical principal y
la lista de Sincronización; conserva referencias, eventos y opciones existentes.
Los desplazamientos horizontales, listas flotantes y contenidos de modales
conservan su comportamiento. Los estilos viven en `ScreenHeaderFrameStyles.ts`
y el controlador de estado en `src/navigation/headerScrollController.ts`.

### Indicador de sincronización

`SyncStatus.tsx` usa la familia de nubes de Ionicons en los encabezados
completos y compactos, en lugar de la señal de wifi:

- Nube con check: sincronización completa, sin pendientes.
- Nube tachada: sin conexión con el servidor o modo solo local.
- Nube con pulsación suave: comprobando conexión, con un ciclo de 1,3 segundos.
- Nube con flecha de subida y desplazamiento vertical suave: sincronización en curso, sin indicador circular superpuesto.
- Nube con marca de error: conflicto, sesión requerida o instalación desvinculada.

Se conserva el contador de pendientes, los colores de ambos temas, la etiqueta
accesible con estado y cantidad, y el acceso a Sincronización al tocar el botón.
Con reducir movimiento se desactivan la pulsación y el desplazamiento; la nube
con flecha permanece estática. No se interpreta una conexión
wifi como confirmación de que los datos llegaron al servidor.

Los encabezados comparten un contador por sesión. Se cuentan los registros
privados agrupados por tabla e identificador, los comandos de sala y las
solicitudes pendientes, incluidos los que requieren revisión. La primera nube
inicia la lectura y la última libera la suscripción. Al cambiar de cuenta se
descarta el resultado anterior, incluso si seguía en curso.

La pantalla de Sincronización consulta sus pendientes al entrar y al recibir
avisos. Las actualizaciones de fondo conservan el contenido sin mostrar otra
carga; si llegan varios avisos durante una consulta se agrupan en una lectura
posterior. Tocar la nube abre la pantalla; «Sincronizar ahora» sí inicia el envío.

## Tema claro y oscuro

Los dos temas están definidos en `src/styles/colors.ts` dentro de `TEMAS.claro`
y `TEMAS.oscuro`. `crearEstilosGlobales(tema)` recibe uno de estos objetos y
genera el `StyleSheet` correspondiente.

Todas las pantallas consumen la preferencia de apariencia compartida por AHRE.
`Modo del sistema` sigue el modo claro u oscuro del dispositivo; `Modo claro` y
`Modo oscuro` aplican el tema elegido a fondos, texto, encabezados, controles y
navegación inferior. Si SecureStore conserva el identificador recordado, AHRE
lee la apariencia de ese usuario desde SQLite antes de mostrar Inicio, sin
validar la sesión en ese momento. Sin una sesión recordada, se usa el modo del
dispositivo. `app.json` declara
`userInterfaceStyle: "automatic"` y define fondos de splash para ambos modos.
`App.tsx` actualiza el fondo nativo y el contraste de los controles Android según
el tema activo. `AppNavigator.tsx` aplica los mismos colores al tema de React
Navigation. El Native Stack comparte el fondo del tema para evitar destellos
blancos durante las transiciones.

En las rutas que muestran la barra inferior, `BottomTabBar.tsx` usa el fondo de
pantalla en el exterior de las esquinas superiores redondeadas y la superficie
del tema dentro de la barra y en su inset inferior. `AppNavigator.tsx` reconoce
la ruta superior `PRINCIPAL` y dibuja una capa no interactiva en el área segura
inferior de Android: usa la superficie cuando están las pestañas y el fondo
general en Inicio, Login, Registro y pantallas secundarias. El tamaño de esta
capa viene de `useSafeAreaInsets()`; no bloquea toques ni altera el contenido.
El plugin `expo-navigation-bar` declara `enforceContrast: false` para permitir
que la interfaz pinte esa zona sin un velo de contraste de Android.

### Tema claro

- Fondo general: `#F4F4F4`.
- Tarjetas y formularios: `#FFFFFF`.
- Texto principal: `#111111`.
- Texto secundario: `#686868`.
- Encabezado: `#024C42` con texto blanco.
- Acción principal: `#CCEB6C` con texto `#024C42`.
- Acción secundaria: `#296860` con texto `#CCEB6C`.

### Tema oscuro

- Fondo general azul grafito: `#141A23`.
- Tarjetas: `#202833`.
- Encabezado y barra compacta: azul grafito `#1B222D` con texto blanco.
- Navegación inferior y zona segura inferior: azul grafito `#1B222D`, mediante
  `tema.navegacion`, independiente de las superficies de las pantallas.
  Usa textos `#B9C3D0` y bordes `#536174`,
  mediante `navegacionTexto` y `navegacionBorde`.
- Superficie elevada (avatares, iconos y avisos): `#303C4C`.
- Texto principal blanco suave: `#F1F4F8`.
- Texto secundario gris claro: `#B9C3D0`.
- Bordes: `#536174`; bordes de campos: `#7D8B9E`.
- Controles deshabilitados: fondo `#2B3543` y texto `#8794A6`.
- Selección de filtros y categorías: verde `#024C42` con texto blanco.
- Enfoque: verde claro `#CCEB6C`.
- Acción principal: `#CCEB6C` con texto `#024C42`.
- Acción secundaria: `#35475D` con texto `#CCEB6C`.

El tema oscuro usa grises con matiz azul, sin fondos negros puros. Los tokens
`superficieElevada` y `superficieElevadaTexto` describen los contenedores;
`seleccion` y `seleccionTexto` conservan el verde de los controles activos sin
vincularlo al color del encabezado. Los botones, el foco y los indicadores de
éxito mantienen sus verdes. Los colores de categorías, depósitos, gráficos y
errores conservan su significado. El tema claro mantiene su paleta.
El fondo nativo de arranque oscuro coincide con `#141A23`; requiere recompilar
la APK para reflejar ese cambio anterior a la carga de JavaScript.

Los avatares con iniciales comparten `avatarFondo` y `avatarTexto` en Perfil,
agenda, detalles de personas/deudas y participantes de salas. En oscuro usan
el verde ácido `#CCEB6C` para las letras y ese mismo verde al 9,4 % de opacidad
para el círculo, como en la lista de Personas. Las fotos de perfil se conservan.

Las acciones destructivas usan `botonPeligro` (`#BA3024` en ambos temas) y texto
blanco `botonPeligroTexto`. Este rojo cálido se separa de `error`
(`#FF8A80`), que sigue reservado para textos, iconos y validaciones legibles
sobre fondos oscuros. Los textos de error en claro conservan `#C62828`.

## Tipografía

Se utiliza la fuente del sistema del dispositivo. No se carga una fuente
externa por ahora, aunque `expo-font` queda disponible para una decisión futura
si el diseño lo requiere.

Los valores tipográficos están definidos dentro de `src/styles/globalStyles.ts`:

| Uso | Tamaño |
| --- | ---: |
| Título principal | `28` |
| Subtítulo | `22` |
| Encabezado | `18` |
| Texto normal | `16` |
| Texto secundario | `14` |
| Texto auxiliar | `12` |
| Monto | `24` |
| Botón | `16` |
| Etiqueta | `14` |

## Espaciado

Los valores están centralizados dentro de `src/styles/globalStyles.ts`:

| Nombre | Valor |
| --- | ---: |
| Mínimo | `4` |
| Pequeño | `8` |
| Medio | `12` |
| Grande | `16` |
| Extra grande | `24` |
| Enorme | `32` |
| Padding de pantalla | `24` |
| Separación entre secciones | `24` |
| Separación de formularios | `16` |

## Bordes

Los radios y anchos están definidos dentro de `src/styles/globalStyles.ts`:

| Elemento | Valor |
| --- | ---: |
| Radio pequeño | `8` |
| Campo | `10` |
| Botón | `12` |
| Tarjeta | `16` |
| Contenedor | `20` |
| Circular | `999` |
| Borde fino | `1` |
| Borde normal | `2` |

## Estilos globales disponibles

`src/styles/globalStyles.ts` contiene estilos reutilizables para:

- pantallas y contenido;
- encabezados;
- títulos, subtítulos, texto, etiquetas y montos;
- tarjetas;
- botón principal, secundario, de texto y deshabilitado;
- campos de entrada normales, enfocados, con error y deshabilitados;
- mensajes de ayuda y error;
- separadores;
- iconos de detalle;
- navegación inferior y sección activa.

Los estilos globales son consumidos por las pantallas y componentes existentes.
Las reglas exclusivas de Login y Registro permanecen en `authStyles.ts` para no
duplicar tokens globales ni mezclar sus layouts con los de otras pantallas.

## Criterios de accesibilidad

- El color no es la única forma de comunicar ingresos, egresos, errores o
  selección.
- Los movimientos deben incluir texto, signo, etiqueta o icono.
- Los controles interactivos deben mantener una zona táctil apropiada; la base
  utiliza como referencia `48` unidades para botones.
- Los textos principales deben conservar contraste suficiente con su fondo.
- Los estados de los campos de entrada deben comunicarse mediante borde y
  mensaje textual.
- Debe probarse el diseño con el escalado de texto del sistema.
- Los iconos deben acompañar una etiqueta cuando la acción no sea evidente.

## Verificación

- La pantalla inicial importa `crearEstilosGlobales()` y utiliza sus estilos sin
  copiar valores visuales.
- La pantalla inicial importa los estilos globales para comprobar que pueden
  reutilizarse desde una pantalla de Expo.
- Expo compila el bundle Android sin errores de importación.
- Los estilos permanecen en archivos `.ts` y los componentes con JSX en `.tsx`; no se usa CSS web.

### Selector compartido de depósitos

Ingreso, Egreso, OCR, filtros de Movimientos y Estadísticas y formularios de
Social usan exclusivamente `src/components/DepositSelector.tsx`. Sus estilos
propios están en `src/styles/DepositSelectorStyles.ts`, con ambos temas. El
campo conserva el aspecto de los formularios: altura mínima de 64 puntos,
radio de 10 puntos, nombre de 16 puntos y dato secundario de 14. Muestra el
ícono real del depósito sin recuadro de color, como los otros campos, con borde neutro fino y verde
al abrir. La lista flotante se ancla
al control, tiene scroll limitado, esquinas recortadas y selección por relleno.
Se coloca debajo del borde inferior del campo, con altura limitada y scroll.
La selección individual cierra al elegir; la múltiple permite marcar varias,
seleccionar Todos y cerrar con Listo. `impedirSeleccionVacia` conserva la
restricción del último depósito de los filtros. Ya no se usa una lista inline
ni el cuadro centrado anterior; la presentación está definida en el componente,
sin depender de los estilos específicos de cada formulario.

Los modales de selección de categorías, depósito, fecha, hora y personas
conservan el comportamiento edge-to-edge de Android mediante
`statusBarTranslucent` y `navigationBarTranslucent`, evitando que la ventana
del selector imponga otro fondo a la barra de navegación del sistema. El
desplegable de depósitos espera `keyboardDidHide` antes de abrir si había
teclado visible y no presenta la lista hasta medirla con la ventana abierta.

El anclaje del depósito usa `measure` con `pageX/pageY` y la altura completa
del campo. Las dimensiones disponibles provienen de `onLayout` de la capa
flotante; no se resta el origen de otra ventana medido con `measureInWindow`.
La lista no se reposiciona arriba al abrir, evitando que tape parte del campo.

Los iconos de sincronización, notificaciones y perfil de la barra compacta
se muestran al finalizar el plegado completo del encabezado y de la barra.
Se ocultan en cuanto comienza una expansión; una transición interrumpida no
puede volver a mostrarlos por un callback anterior. Con Reducir movimiento
el cambio es inmediato, sin temporizadores ni duplicación de accesos.

Una única máscara exterior contiene el encabezado y la barra compacta con
radio inferior constante. El recorte sigue la altura combinada durante toda
la animación: ninguna capa rectangular tapa las esquinas al plegar o desplegar.

En el encabezado plegado, las insignias de notificaciones y sincronización se
ubican seis puntos debajo del borde superior de sus controles para evitar
el recorte por la máscara. El encabezado desplegado conserva su posición.

### Respuesta de pulsación y navegación

La navegación, los selectores y las aperturas responden al toque sin pausas artificiales. Los botones recién montados no animan una pulsación ni desplazan su texto.

Las acciones que guardan muestran «Procesando» y tres puntos durante la
operación real, con un mínimo de 2 segundos también para escrituras locales
rápidas. Solo tras el éxito muestran «Listo» durante otro segundo antes de
cerrar el formulario o navegar. Si una solicitud online tarda más de 2 segundos,
los puntos continúan hasta terminar la respuesta y sincronización necesarias;
recién entonces comienza el tiempo de «Listo». Los errores permiten reintentar
sin mostrar éxito. El bloqueo de interacción se mantiene durante toda la
secuencia. Los tiempos se definen en `ANIMACION_ACCION`, dentro de
`src/styles/globalStyles.ts`, y se coordinan con `useActionCompletion.ts`;
no se agregan esperas a la navegación ni a las selecciones.

La acción «Enviar solicitud» de una sala muestra «Listo» al terminar el envío
y la actualización de la sala, sin completar el mínimo de carga. Conserva el
segundo de confirmación y el bloqueo contra los toques repetidos.

Los estilos globales se reutilizan por tema y Reducir movimiento comparte una
consulta/suscripción nativa. Las pestañas principales programan su carga tras
dos fotogramas de dibujo y cancelan ese inicio si se sale antes, sin temporizadores de navegación. El selector de apariencia
deja dibujar el cierre del modal antes de aplicar el tema. La fluidez final debe
comprobarse también en el teléfono.

La pulsación no agrega una capa ni un marco gris sobre los controles. Los
botones de encabezado, opciones, interruptores y navegación usan un cambio
sutil de opacidad; las operaciones muestran la carga de tres puntos. Las animaciones de carga y
transición no crean interacciones que bloqueen otras tareas de la interfaz.


Las decisiones de Social (aceptar o rechazar solicitudes, registrar personas,
enviar o cancelar vínculos, invitaciones, archivar o desarchivar y guardar accesos)
usan el mismo botón que los formularios financieros. `useConfirmedAction.ts`
coordina estas operaciones con los tiempos de `useActionCompletion.ts`. Las
recargas de la pantalla y de vínculos o salas conservan su contenido hasta que
termine la confirmación: una respuesta local o de demo no puede quitar el botón
antes de mostrar «Listo». Los errores liberan el bloqueo sin confirmar éxito.
Las confirmaciones de movimientos y desvinculación de Mercado Pago y de corrección de correo
se muestran en los modales existentes, con el mismo componente y los mismos tiempos.

Al pasar de «Procesando» a «Listo», se conserva la identidad de la fila saliente:
la palabra y los puntos salen juntos y estos siguen animados hasta completar la
transición. Un único ciclo nativo mueve los tres puntos; no depende de combinar
bucles nativos con secuencias de JavaScript. Reducir movimiento evita los
desplazamientos, manteniendo los tiempos de confirmación.


Los pasos de un mismo diálogo de Social conservan una única ventana nativa:
opciones de persona y vínculos/archivo, opciones de salas e ingreso,
compartir sala y configuración, y confirmación y selección financiera.
Los contenidos admiten `sinVentana` cuando la ventana pertenece al recorrido
contenedor. Guardar no cambia `visible` ni vuelve a presentar el modal para
mostrar la animación. La ventana permanece montada durante «Procesando»,
«Listo» y los errores recuperables; solo se cierra al finalizar o cancelar.


### Ajustes locales de continuidad · 17/11/2026

Editar persona desde su menú conserva la misma ventana nativa durante la
edición, el guardado y la confirmación. Agregar integrantes online recibe
también el estado de éxito. Las decisiones compactas vuelven a usar tick y cruz,
con etiquetas de accesibilidad y los mismos estados de carga y bloqueo del
botón compartido; el historial de solicitudes de sala comparte los símbolos.

El header oscuro usa un contorno fino del color de borde del navbar, superpuesto
sin modificar su altura ni el plegado. En los modales de Perfil, el fondo que
cierra y la tarjeta son hermanos: tocar un control dentro de la tarjeta no
pertenece al área pulsable que cierra.


### Continuidad de Social y recordatorios dirigidos · 17/11/2026

El contenedor de Social conserva una vista nativa (collapsable=false) y bloquea
nuevos gestos mediante captura, sin alternar pointerEvents de la vista que aloja
los modales. Evita cambiar la jerarquía nativa al iniciar o terminar una acción.
Archivar y desarchivar cierran todos los estados del menú tras confirmar; los
toasts del modal no se vuelven a presentar al cerrarlo. La invitación muestra
la animación de su acción únicamente en el botón, sin otra carga en la tarjeta.

Las decisiones compactas son símbolos sin relleno, con marco fino; rechazar conserva puntos y confirmación, aceptar abre la
selección/confirmación, también para personas conocidas en las salas. El selector
de persona de una deuda reutiliza el modal de participantes de sala en modo
individual, con búsqueda, archivadas y confirmación explícita.

En salas online abiertas, el administrador dispone de Recordar registros pendientes.
El servidor calcula destinatarios con cuenta y selección financiera pendiente o
inválida; excluye invitados, al administrador y a quienes ya enlazaron sus gastos.
Se evita repetir el aviso para la misma cuenta, revisión de sala y hora. La demo
solo simula el resultado. Requiere desplegar el nuevo endpoint del servidor;
los cambios locales no despliegan servicios.

Verificación local de estos ajustes: tipos de app/herramientas correctos;
615 casos de app, 566 aprobados y 49 integraciones MySQL omitidas. Tras ajustar
el momento de envío de la propuesta de deuda, las 27 regresiones de Social y
toasts pasaron de nuevo. El servidor pasó tipos y 57 pruebas; 60 integraciones
se omitieron por falta de MySQL. La estabilidad visual nativa queda por confirmar
en el teléfono. No se hicieron commits, push, merge ni despliegues.

Confirmación manual del 17/11/2026: el usuario comprobó los recorridos y el
recordatorio tras actualizar el servidor e indicó que todo funciona. Esta
confirmación complementa las pruebas automatizadas; no agrega una ejecución
de las integraciones MySQL omitidas.


### Ayudas de formularios · 17/11/2026

FormNotice.tsx presenta una mini tarjeta pulsable con information-circle-outline,
título contextual y flecha. Icono y título usan el acento ácido en oscuro y el
verde oscuro en claro. Una superficie del tema y un borde sutil distinguen el
acceso; el texto completo queda en un modal de lectura, con título e icono en
el mismo acento y cuerpo secundario de 15 puntos con interlineado 23. El modal
permite desplazamiento y cierre por X, fondo y Atrás, conservando el formulario.
Los tokens de presentación viven en globalStyles.ts y sirven en claro y oscuro.
Se utiliza en movimientos, depósitos, formularios de Social, ajustes de avisos
y revisión OCR. Los errores conservan su presentación propia, y los valores,
contadores y etiquetas de campos no se convierten en avisos.

En Ingreso/Egreso la explicación de movimientos anteriores al depósito se
identifica como Cómo afecta al saldo. En OCR se separan revisión, comercio
sugerido, total a completar, descripción, fechas sugeridas y efecto sobre el
saldo. La explicación del comercio se abre directamente en su modal de información. No cambian las
reglas de interpretación del comprobante ni los datos que se guardan.


### Acción activa y bloqueo de controles vecinos

El estado de interacción no se comparte como carga: el cierre de sesión y la
desvinculación identifican la acción elegida y bloquean ambos controles. Solo
el elegido muestra Procesando y Listo. Los botones bloqueados actualizan su
texto sin transición ni sombreado de pulsación; conservan su geometría.
Los formularios que abren una confirmación conservan el bloqueo de su botón
principal, pero muestran la animación únicamente dentro del modal activo.
Las simulaciones de respuesta usan también el identificador de solicitud,
evitan animar otras filas y separan revisión de salidas de registros demo.
