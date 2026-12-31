# Dashboard principal

## Alcance

El Dashboard presenta un resumen de la información financiera local y accesos a
las operaciones principales. Obtiene el usuario, los depósitos y los
movimientos desde SQLite; no utiliza datos de ejemplo como fuente normal ni
requiere conexión a Internet. La pantalla acompaña los temas claro y oscuro y
permite desplazarse verticalmente cuando el contenido supera la altura
disponible.

## Estructura

La pantalla se compone de:

1. encabezado con marca, bienvenida, descripción financiera y accesos a Notificaciones y Perfil;
2. tarjeta de balance con título «Balance», recuadro de saldo y variación mensual,
   control para ocultar el monto y acciones rápidas;
3. lista local de depósitos y acceso para crear uno;
4. hasta cinco movimientos recientes, con fecha dentro de cada card, y acceso a Movimientos.

No se muestra una sección de deudas en el Dashboard.

## Encabezado y balance

El encabezado reutiliza `MainHeader.tsx` y muestra «Tu balance, depósitos y
movimientos.» junto con los accesos a Notificaciones y Perfil. La tarjeta de
balance queda debajo del encabezado (verde en claro y azul grafito en oscuro), separada por 24 puntos como el
contenido de Deudas. El encabezado permanece fijo fuera del desplazamiento;
se desplaza el contenido inferior, sin márgenes negativos ni superposición.
El marco compartido permite plegarlo al bajar y ofrece las flechas de alternar
y volver al inicio. Al llegar arriba recupera la altura completa y oculta esos
controles, como en las demás pantallas con encabezado.
Su contenedor sigue las proporciones del resumen de deudas: radio de 12 puntos, relleno y
separaciones de 12. «Balance» aparece a la izquierda junto a un ícono y el
monto usa 24 puntos. Una línea fina separa el saldo de las acciones, que tienen
74 puntos de altura, íconos de 20 y etiquetas de 12, igual que en Social.
El saldo ocupa un recuadro con fondo del tema, radio de 10 y relleno de 12,
como los totales de deudas. Su etiqueta «Saldo disponible» comparte fila con
los controles de privacidad y acceso a Movimientos; el importe aparece debajo.

Debajo del importe se muestra la variación porcentual frente al cierre del mes
anterior, con flecha ascendente o descendente. La base se reconstruye para los
depósitos activos existentes al cierre, descontando los movimientos y ajustes
posteriores; los registros históricos anteriores al alta del depósito no afectan
el saldo. El porcentaje usa una decimal y solo se calcula con base positiva.
Sin base se informa que no hay saldo anterior para comparar; al ocultar el saldo
también se oculta la comparación. No es una comparación de ingresos mensuales.

El saldo general se calcula sumando `saldo_actual` de los depósitos consultados.
No se guarda un balance separado. Si no hay depósitos, el monto es cero. El
control de ojo oculta o muestra el balance y los saldos de las filas de
depósitos. La preferencia persiste por usuario y también se aplica en Detalle de
depósito; el balance y el detalle pueden cambiarla desde su propio control.

## Acciones rápidas

La tarjeta presenta tres accesos con ícono y etiqueta:

- **Ingreso:** abre la pantalla existente de ingreso.
- **Egreso:** abre la pantalla existente de egreso.
- **Escanear:** abre la pantalla existente para escanear comprobantes.

Estos accesos mantienen la navegación definida por la aplicación; sus
formularios y operaciones no forman parte de la carga del Dashboard. OCR también
está disponible en el menú inferior «Nuevo» bajo la etiqueta «Escanear».

## Depósitos

La lista se consulta para el usuario de la sesión local y representa cada fila
con su identificador, nombre, tipo, descripción, icono, color y saldo actual. El
icono y el color guardados se utilizan cuando están disponibles; se usan valores
predeterminados visuales si faltan.

Las tarjetas de depósitos usan un icono cuadrado de 40 puntos con el color
guardado y esquinas suaves. Nombre y descripción ocupan dos
líneas; el texto secundario usa 12 puntos. A la derecha, una columna de 112
puntos separada por una línea muestra «Saldo» y el importe, con la flecha de
acceso al detalle fuera de la columna. El saldo conserva su control de privacidad.
El radio exterior es de 10 puntos. El importe no usa el recuadro de los
movimientos, lo que permite distinguir ambos tipos de tarjeta.

Si no hay depósitos, el estado vacío muestra un icono de billetera, una
explicación y el botón «Crear depósito», que abre la ruta existente. Cuando hay
depósitos, «Agregar depósito» aparece en el encabezado de la sección. Al
seleccionar una fila, se abre Detalle de depósito y se envía el identificador
del depósito. La pantalla de detalle vuelve a consultar el registro local y sus
movimientos por ese ID. Solo se listan depósitos activos.

## Movimientos recientes

Se consultan y muestran hasta cinco movimientos asociados a los depósitos del
usuario, ordenados por `fecha_hora` descendente, sin encabezados diarios. Se
representan su categoría, descripción, hora, depósito, tipo, monto e icono de
categoría. Las transferencias entrantes se muestran como ingresos y las
salientes como egresos. Los movimientos anulados no se incluyen.

Inicio reutiliza `TarjetaMovimiento` (`src/components/MovementCard.tsx`), igual
que la pestaña Movimientos y los detalles de depósito y categoría. La tarjeta
ocupa dos renglones: descripción, día y tipo arriba; categoría, depósito, hora e
importe debajo. Tipo e importe se agrupan sobre un fondo suave a la derecha,
como en Deudas. Los importes conservan los centavos. Los estilos viven
en `src/styles/MovementCardStyles.ts`; las tarjetas de Inicio y Movimientos
abren el detalle existente. La franja del importe tiene 112 puntos de ancho,
incluye una flecha y recorta importes largos en una sola línea. Inicio conserva el límite de cinco movimientos recientes; la fecha aparece
en cada tarjeta, sin separadores por día.

Si la consulta no devuelve movimientos, se muestra un icono y un mensaje de
estado vacío. «Ver todos» y la flecha del balance abren la pestaña Movimientos.

## Carga, errores y actualización

Al abrir el Dashboard o cuando vuelve a tomar el foco, la pantalla valida
la sesión y solo vuelve a leer las cifras si la revisión local cambió o falta.
En la primera consulta muestra
el balance como «—» hasta obtenerlo y agrega las listas al recibir los datos,
sin esqueletos. Al volver a tomar el foco conserva los datos
visibles mientras espera la actualización. Si falla una lectura de la misma cuenta,
se conservan las cifras con un mensaje, la hora de la última lectura local y
«Reintentar». Si cambia la cuenta, se descartan los datos anteriores.

Las lecturas se hacen exclusivamente mediante la base local. Al volver a tomar
el foco, la pantalla conserva el contenido ya visible mientras actualiza la
consulta y solo muestra el estado de carga en la primera consulta o cuando se
reintenta sin datos disponibles. El Dashboard no consulta conectividad ni
realiza solicitudes HTTP, por lo que sus datos disponibles se pueden consultar
sin Wi-Fi ni datos móviles.

## Navegación inferior

La barra mantiene las cinco pestañas existentes: Inicio, Movimientos, Nuevo,
Estadísticas y Social. Al tocar «Nuevo», se oscurece el fondo y aparecen en
abanico Escanear, Ingreso y Egreso. Cada acción cierra el menú y abre su
ruta; tocar el fondo también lo cierra. Mantener presionado «Nuevo» no abre el
menú.

## Estilos y componentes

`DashboardScreen.tsx` reutiliza `MainHeader.tsx`, las paletas de `colors.ts` y los
estilos globales. Las reglas propias de layout se encuentran en
`src/styles/DashboardScreenStyles.ts`. Las filas y acciones que solo se usan en
esta pantalla se mantienen locales para no ampliar componentes compartidos.

La lógica de consultas, límites, datos vacíos, actualización y pruebas manuales
está descrita en [Dashboard local](../funcionalidades/dashboard.md).
