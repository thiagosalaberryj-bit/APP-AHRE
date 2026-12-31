# Estadísticas con movimientos locales

## Fuentes de datos y funcionamiento sin conexión

Las pantallas `StatisticsScreen` y `CategoryDetailScreen` consultan movimientos
guardados en la base SQLite local. El flujo es pantalla → `statisticsService`
→ `movimientosRepositorio` → SQLite. La pantalla no ejecuta SQL. Las
consultas unen `movimientos` con `depositos` y limitan cada resultado al usuario
de la sesión activa.

No se consulta backend ni servicios de Internet. Los filtros, agrupaciones,
sumatorias y detalles funcionan offline. Al volver a Estadísticas se valida
la sesión y la revisión local para detectar cambios ocurridos en otra pantalla.

## Filtro por tipo

Cada consulta recibe un solo tipo: `ingreso` o `egreso`. SQLite filtra por
`m.tipo = ?` y excluye movimientos con `m.anulado = 1`. Las transferencias no
forman parte de las estadísticas de ingresos y egresos. Al cambiar el selector,
la pantalla vuelve a consultar y actualiza los dos gráficos y el resumen.

## Período mensual y anual

El gráfico circular conserva las opciones existentes Día, Semana, Mes y Año.
Las fechas seleccionadas se convierten en límites locales de inicio inclusivo y
fin exclusivo (`fecha_hora >= inicio AND fecha_hora < fin`). Mes consulta
únicamente el mes y año seleccionados; Año consulta únicamente el año elegido.
Día y Semana siguen el mismo criterio con su fecha o semana seleccionada.
Al abrir Estadísticas, el resumen inicia en Mes y el gráfico de columnas en
Año; ambos selectores siguen permitiendo cambiar el período.

El gráfico de columnas semanal agrupa por día local, desde el lunes hasta el
domingo. La vista anual agrupa por mes local. La interfaz construye siete días
o doce meses, respectivamente, y completa con cero los períodos que no
aparecieron en el resultado SQL. Así se conserva la continuidad temporal. Si
todo el rango carece de movimientos, se muestra el estado vacío y no se dibuja
un gráfico de ceros.

## Categorías, totales y porcentajes

La preparación para la interfaz está en
`src/statistics/statisticsPresentation.ts`: conserva los límites locales de
período, las series de siete días o doce meses, los formatos y la geometría
del gráfico circular. `calcularResumenVisible` limita y suma las categorías
seleccionadas; `obtenerDetalleColumna` prepara la columna activa y su desglose.
Estas funciones no consultan ni modifican SQLite. Las consultas permanecen
en `statisticsService.ts` y el repositorio existente.

SQLite agrupa por `categoria` y devuelve `ROUND(SUM(m.monto), 2)` y
`COUNT(m.id)`. El total general se calcula sumando los totales agrupados del
tipo y período actuales, aplicando primero el rango de importe a cada movimiento.
La pantalla suma únicamente las categorías seleccionadas para el total visible.
Para cada categoría visible:

```text
participación = total de categoría / total general × 100
```

Si el total general es cero no se calcula una división. El filtro de categorías
actualiza series, filas y denominador: el centro y los porcentajes representan
únicamente la selección visible. El rango monetario se aplica en SQL mediante
límites inclusivos y parámetros enlazados, antes de `SUM` y `COUNT`; se conserva
en las columnas, la evolución anual y los movimientos del detalle de categoría.
La consulta admite además búsqueda literal en la descripción y una selección
de depósitos. Ambos criterios se enlazan como parámetros y se combinan con
usuario, tipo, período, categoría e importe. Una selección vacía de depósitos
produce cero resultados. La búsqueda escapa comodines SQL igual que Movimientos.
El resumen muestra categoría, importe, participación y cantidad de movimientos.

## Detalle y evolución de categoría

Al abrir una categoría se envían su identificador, tipo, año y mes seleccionados.
Una consulta local obtiene los doce totales mensuales de esa categoría y tipo;
la interfaz crea también las posiciones sin resultados con total cero. Otra
consulta obtiene el total y la cantidad de todo el mes filtrado y las primeras
50 filas con el nombre del depósito. Las filas conservan descripción,
fecha, hora e importe y abren el detalle existente del movimiento.

Cada página siguiente usa la fecha y el ID de la última fila, ambos en orden
descendente. SQLite vuelve a aplicar los filtros de cuenta, tipo, categoría,
período, búsqueda, depósitos e importe. El avance evita recalcular el resumen
mensual y la evolución anual. Al cambiar de período o perder el foco se
descartan respuestas pendientes. Al volver se consulta la primera página.

El selector de año termina en el actual y no ofrece futuros. Su primer año es
el de creación de la cuenta, con la excepción del año previo cuando la cuenta
se creó durante el actual.
La tarjeta del detalle presenta el icono, el nombre de la categoría y su
descripción. El resultado mensual muestra la cantidad de movimientos y el importe
total. La evolución anual conserva las doce barras, muestra sus importes y
permite tocar un mes para consultar sus movimientos. Cada barra también expone
su importe y la acción mediante su etiqueta de accesibilidad.

Cuando el mes no tiene movimientos, la lista informa «Sin movimientos este mes».
La evolución anual conserva los doce meses disponibles para elegir otro período.

## Estrategia monetaria

La columna local `monto` se conserva como `REAL`, de acuerdo con el esquema
actual. Los movimientos se normalizan a dos decimales al guardarse mediante
`convertirMontoMovimiento`. SQLite redondea a dos decimales las sumatorias y la
capa de servicio normaliza los resultados a dos decimales; no se convierten
montos a enteros ni se redondea cada fila antes de sumar. La presentación
formatea los importes con hasta dos decimales.

## Consultas locales

`movimientosRepositorio` ofrece consultas específicas para:

- agrupar el período del resumen por categoría, con total y cantidad;
- agrupar la semana por día/categoría o el año por mes/categoría;
- consultar la evolución anual de una categoría;
- consultar el total y las filas reales de una categoría en un mes.

Todas usan parámetros enlazados para usuario, tipo, fechas y categoría. Las
fechas se guardan en ISO 8601 UTC; los límites se generan con fechas locales de
inicio de día y fin exclusivo, y las expresiones SQLite `strftime(...,
'localtime')` asignan día o mes según la zona local del dispositivo. Los índices
de fecha, tipo y categoría del esquema inicial incluyen el ID como desempate.

Estadísticas mantiene una consulta para los dos gráficos mientras la revisión local siga vigente.
El último resultado de cada gráfico se identifica por usuario, tipo,
filtros comunes y rango. Las columnas incluyen también la agrupación.
Cambiar únicamente el período del resumen conserva las columnas y viceversa.
Cambiar los filtros comunes o la revisión local obliga a consultar ambos.
Recuperar el foco con los mismos datos y filtros conserva los dos gráficos.
La selección de categorías se aplica en la presentación. Los resultados
atrasados no reemplazan la última consulta.
