# Carga local del Dashboard

## Fuente de datos

El Dashboard usa `obtenerSesionActual()` para consultar al usuario asociado a la
sesión local. Si no se encuentra un usuario activo, la pantalla retira los
datos anteriores y permite reintentar. Inicio y Autenticación resuelven las
sesiones inconsistentes.

Con el usuario disponible, `depositosRepositorio` consulta sus depósitos en
SQLite. Cada depósito entrega el identificador, nombre, tipo, icono, color,
descripción y `saldo_actual` que utiliza la interfaz. No se generan registros de
ejemplo automáticamente.

## Balance general

El balance se calcula sumando el campo `saldo_actual` de los depósitos
consultados. No se guarda un saldo separado en el Dashboard. Cuando no hay
depósitos, el resultado es cero. El saldo mostrado por cada fila también procede
de `saldo_actual`.

La visibilidad de los saldos se guarda por usuario en SecureStore y se comparte
entre el balance general, los saldos de la lista y el detalle de cada depósito.
Al ocultarlos, la comparación mensual del detalle también deja de mostrar montos.

### Comparación con el cierre anterior

El resumen consulta `movimientosRepositorio.consultarSaldoCierreAnterior` con
el comienzo del mes actual en la zona horaria local, convertido a ISO. La
consulta serializada reconstruye el saldo al cierre del mes anterior de los
depósitos que siguen activos y ya existían entonces: resta del saldo actual
el impacto posterior de movimientos y ajustes manuales registrados en el
historial de saldos. Respeta las reversiones de movimientos y transferencias;
los registros históricos anteriores al alta del depósito no afectan su saldo.
Los depósitos creados durante el mes no aportan saldo al cierre anterior.

Si la base es positiva, el porcentaje es
`(saldo actual - saldo al cierre) / saldo al cierre × 100`, redondeado a una
decimal. Si no hay base, es cero o es negativa, se informa que no hay saldo
anterior para comparar. Cero por ciento se presenta como «Sin cambios».
Este dato compara saldos de los depósitos actualmente activos: incluye el
dinero incorporado en depósitos nuevos y no representa ingresos, gastos ni
rentabilidad. No es una instantánea histórica inmutable: cambios retroactivos
de los registros pueden modificar la referencia.

La comparación se actualiza junto con el resto del Dashboard al recuperar el
foco. Al ocultar el saldo, tampoco se muestra el porcentaje ni su dirección.

## Movimientos recientes

Se consultan los movimientos asociados a los identificadores de los depósitos
del usuario. La consulta excluye los registros con `anulado = 1`, ordena por
`fecha_hora` descendente y limita el resultado a **cinco movimientos**. La
pantalla completa de Movimientos conserva la responsabilidad de mostrar el
historial.

La pantalla convierte las categorías conocidas en sus nombres e iconos de
presentación y muestra el nombre del depósito asociado. Los tipos
`transferencia_entrada` y `transferencia_salida` se representan como
transferencias recibidas y enviadas, respectivamente.

Si no hay movimientos, se muestra el estado vacío maquetado. Una consulta vacía
no se considera un error; el estado incluye un icono y explica dónde aparecerán
los ingresos y egresos.

## Actualización y estados

Al tomar el foco, el Dashboard valida la sesión y comprueba si cambió la base local.
Tras validar la huella, [Inicio](inicio.md) inicia la consulta financiera.
[El servicio del Panel](../../src/dashboard/dashboardData.ts) entrega esa
consulta una sola vez a la misma cuenta. Una vuelta sin cambios conserva el
resultado. Una escritura, un cambio de día, un error o una revisión de SQLite
desconocida exigen volver a leer los datos. Las lecturas interrumpidas de
Mercado Pago se reintentan por separado. El Panel conserva los datos visibles
mientras consulta la información actualizada. No se muestran esqueletos, tampoco
en la carga inicial ni al reintentar. El balance indica «—» hasta disponer de datos;
los estados vacíos solo aparecen después de completar la consulta.

Si falla la lectura financiera de la misma cuenta, se mantienen saldo,
comparación, depósitos y movimientos con la fecha de lectura local y
«Reintentar». El mensaje aparece una sola vez en la vista. Si la cuenta cambia
o la sesión no se puede confirmar, se retira la información anterior.
Los datos financieros vacíos se presentan con los estados vacíos existentes.
El estado sin depósitos incluye el botón «Crear depósito», que conserva la ruta
de navegación ya definida.

## Desarrollo y pruebas manuales

Para observar el Dashboard con información, insertar registros de prueba a
través de la capa local de datos y asociarlos al usuario autenticado. No se
incluye una carga automática de ejemplo en AHRE. La información sin depósitos
debe mostrar balance cero y estados vacíos; con registros, el resumen debe
actualizarse al volver a enfocar el Dashboard.

## Funcionamiento sin conexión

La sesión, los depósitos y los movimientos se consultan en la base SQLite local.
Esta pantalla no realiza solicitudes HTTP ni depende de Wi-Fi o datos móviles.
