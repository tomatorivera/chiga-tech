# Diseño de Chiga Tech

Guía para diseñar cualquier pantalla del sistema. Sale de lo que ya está construido (login, tokens en `frontend/src/index.css`) y de la dirección elegida para el resto: un panel de regiones claras separadas por **líneas finas**, espaciado y fácil de leer. Si una pantalla nueva contradice esta guía, se corrige la pantalla o se actualiza la guía en el mismo cambio, no se deja la diferencia.

## 1. Para quién diseñamos

Quien usa el sistema atiende un mostrador: puede tener 20 o 70 años, puede usar la computadora todos los días o solo para esto, y casi siempre tiene un cliente esperando. De ahí salen cinco principios, ordenados por prioridad:

1. **Se entiende leyendo, sin probar.** Cada dato lleva su etiqueta en palabras comunes ("Quedan 11", "Debe $ 32.500"), cada botón dice qué hace ("Cobrar venta", no "Confirmar"). Nada depende de saber qué significa un ícono o un color (RNF-04, RNF-14).
2. **Todo lo necesario para decidir está a la vista.** Lo que hace falta para la tarea del momento se ve en la misma pantalla sin abrir otro panel: en una venta, el stock, el precio, el saldo del cliente y el total están juntos. Lo que no se usa en esa tarea no aparece.
3. **Una acción principal por pantalla.** Un solo botón primario visible; el resto es secundario o queda en un menú.
4. **Líneas finas que ordenan, sin apretar.** Las regiones y las filas se separan con una línea fina, y el espacio no se achica por tenerla (sección 3).
5. **Se usa con teclado, lector de código de barras o mouse**, con la misma facilidad (RNF-03, RNF-15).

### Pantalla de referencia

Se diseña primero para monitores de escritorio de **1366×768**, el caso más común en un local: son los monitores de 18,5" y 19" de los comercios (los de 19" también vienen en 1440×900). Tiene que verse bien de 1280 a 1920 de ancho. A 768 de alto el espacio vertical es escaso: lo importante va arriba y no se esconde abajo del pliegue.

También hay versión para celular, con 390px de ancho como referencia: es una adaptación de la de escritorio, no otra pantalla. Sus reglas están en la sección 4.

## 2. Tokens

Los tokens viven en `@theme` de `frontend/src/index.css` y se usan como clases de Tailwind (`bg-canvas`, `text-muted`). **No se escriben colores sueltos en los componentes**: si falta uno, se agrega como token.

### Color

| Token | Valor | Uso |
|---|---|---|
| `brand` | `#173b32` | Verde de la marca. Da peso: panel del login, indicador destacado, fondo de avisos destacados. No se usa como fondo de zonas que no tienen que llamar la atención, como el menú lateral. |
| `accent` | `#c7e77e` | Lima de acento. Ítem activo del menú, selección de texto, detalles de marca. Nunca como color de texto sobre blanco. |
| `canvas` | `#f8f9f5` | Fondo de la zona de contenido. |
| `surface` | `#ffffff` | Fondo de los bloques de contenido (tarjetas, tablas, paneles). |
| `ink` | `#1e3029` | Texto principal y cifras. |
| `ink-soft` | `#34463e` | Etiquetas de campos y texto secundario importante. |
| `muted` | `#636f68` | Descripciones, encabezados de tabla, metadatos. Contraste AA sobre `canvas` y `surface`. |
| `surface-sunken` | `#eef1ea` | Fondo del menú lateral, de las tarjetas de indicador, del control segmentado y del hover de los botones fantasma. |
| `band` | `#e3e8e0` | Sin uso en las listas nuevas, donde el encabezado de tabla lleva una línea. Se quita cuando ninguna pantalla lo use. |
| `selected` | `rgb(82 120 99 / .09)` | Fila seleccionada y opción elegida en las tarjetas de selección. |
| `accent-soft` | `rgb(199 231 126 / .5)` | Chip de filtro aplicado ("Mostrando 6 productos filtrados"), con texto `brand`. |
| `line` | `#dfe5de` | Líneas finas: borde de las regiones (lista, panel de detalle), separadores entre filas y entre las partes de un bloque, y borde de los botones secundarios. |
| `line-strong` | `#c6d2c8` | Separadores punteados de comprobantes. |
| `line-control` | `#86918a` | Borde de campos de formulario: contrasta 3:1 para que se vea el control. |
| `primary` / `primary-hover` | `#285644` / `#204b3a` | Botón principal y enlaces. |
| `focus` | `#527863` | Contorno de foco. |
| `danger` | `#c4604d` | Borde y contorno de un campo con error. No se usa como texto. |
| `danger-ink` / `danger-surface` / `danger-line` | `#c42b1c` / `#fde7e1` / `#f7cfc4` | Lo urgente: sin stock, stock negativo, límite de crédito superado, facturas vencidas. También errores y acciones destructivas. |
| `warning-ink` / `warning-surface` | `#9e5c00` / `#fff1cf` | Lo que pide atención: stock bajo (RF-20), cliente que debe o está cerca de su límite, cuenta por vencer, autorización pendiente. |
| `success-ink` / `success-surface` | `#2b6b4c` / `#eaf5ee` | Saldo a favor de un cliente y venta cobrada. |

Los textos `danger-ink` y `warning-ink` tienen contraste AA tanto sobre `surface` como sobre su propio fondo suave.

Reglas de color:

- Sin violeta ni lavanda. La paleta es verde, lima y neutros cálidos verdosos.
- El color nunca es la única señal: un estado lleva texto ("Stock bajo") y, si suma, un ícono.
- Lo normal no lleva color: el stock normal, el cliente al día y el elemento activo van en los colores del texto. El color queda para lo que pide atención (ámbar), lo urgente (rojo) y el saldo a favor (verde).
- El color indica estados, no clasifica: nada de puntos de color por categoría o por condición de IVA, ni avatares con inicial.
- Los degradados quedan para el panel de marca del login. Las pantallas de trabajo usan fondos planos.

### Tipografía

- **Atkinson Hyperlegible Next** para todo el texto de la interfaz: está hecha para baja visión y distingue `I l 1`, `0 O` y `rn m`.
- **Schibsted Grotesk** (`font-display`) para títulos de página, totales y cifras grandes.
- **Atkinson Hyperlegible Mono** (`font-mono`) solo para códigos que se comparan carácter por carácter: código de barras, número de comprobante, código de producto.
- Las cifras van siempre con `tabular-nums` para que las columnas de importes se alineen (las dos primeras lo admiten; la mono ya es de ancho fijo).

| Rol | Clases | Ejemplo |
|---|---|---|
| Título de página | `font-display text-[38px] font-bold tracking-[-0.03em] text-ink` | "Productos" |
| Título de grupo | `font-display text-[30px] font-bold tracking-[-0.025em] text-ink` | Una familia: "Hardware" |
| Título de subgrupo | `font-display text-[21px] font-semibold tracking-[-0.015em] text-ink` | Una categoría: "CPUs" |
| Título de panel de detalle | `font-display text-2xl font-semibold text-ink` | El nombre del producto elegido |
| Título de bloque o diálogo | `font-display text-lg font-semibold text-ink` (22px en diálogos) | "Venta en curso", "Ajustar stock" |
| Cifra de indicador (KPI) | `font-display text-[40px] font-bold tracking-[-0.03em] tabular-nums text-ink` | "24" |
| Cifra destacada (total) | `font-display text-[32px] font-semibold tabular-nums text-ink` | "$ 172.400" |
| Texto base | `text-base text-ink` (16px) | Celdas de tabla, valores de campos |
| Etiqueta | `text-sm font-semibold text-ink-soft` (14px) | "Cliente", "Medio de pago" |
| Secundario | `text-sm text-muted` | Descripciones, encabezados de tabla |
| Mínimo | `text-[13px]` | Solo ayudas y errores debajo de un campo, chips, contadores y teclas (`kbd`). Nada más chico. |

El texto base es de 16px en las pantallas frecuentes (venta, productos, clientes): se lee de lejos y sin anteojos. No se baja para "hacer entrar" más datos; se muestran menos.

### Espaciado

Escala de Tailwind (múltiplos de 4px). Valores fijos para que todas las pantallas respiren igual:

| Dónde | Valor |
|---|---|
| Margen de la zona de contenido | `px-8 py-6` |
| Separación entre bloques | `gap-6` (24px) |
| Relleno interior de un bloque | `p-6` |
| Entre etiqueta y campo | `mb-2` |
| Entre campos de un formulario | `space-y-5` |
| Alto de fila de tabla | 56px (`min-h-14`) como mínimo, con línea entre filas |
| Separación entre grupos de una lista (familias) | 56px |

### Forma y profundidad

- Radios: `rounded-lg` (8px) para campos y botones, `rounded-2xl` (16px) para bloques, `rounded-full` para chips de estado.
- Sombras: `shadow-control` en campos y `shadow-action` en el botón principal. Los bloques **no llevan sombra**: se distinguen por el fondo blanco y su línea sobre `canvas`. La excepción es el panel de detalle, que lleva la sombra suave de las capas que flotan.
- Las capas que flotan (menús desplegables, diálogos, avisos emergentes) llevan una sombra suave y difusa, como `shadow-[0_12px_32px_rgb(23_59_50/.12)]`.

### Movimiento

Con resortes, al estilo de la librería Motion: lo que entra o se desplaza se pasa apenas de su lugar y se asienta, y lo que cambia de tamaño empuja al resto suavemente en vez de hacerlo saltar. Todo se mueve con el mismo carácter.

| Curva | Valor | Para qué |
|---|---|---|
| Resorte | En Motion, `{ type: "spring", bounce: 0.15, visualDuration: 0.45 }`; en CSS, una curva `linear()` que se pasa un 4% y vuelve | Lo que entra o se desplaza: filas, el panel de detalle, el fondo del control segmentado, la flecha que gira, los resultados al filtrar. |
| Asentado | `cubic-bezier(.22, 1, .36, 1)` | Lo que cambia de tamaño: la altura de una sección que se pliega, el ancho del panel. Un rebote ahí hace temblar el resto de la página. |
| Corta | 160ms con `ease-out-quart` (por defecto en el tema) | Hover, foco y cambios de color. |

Duraciones de 420 a 620ms: las entradas un poco más largas que las salidas. Las filas que aparecen juntas entran escalonadas, 35ms una de otra, hasta la octava.

Patrones:

- **Plegar y desplegar:** la sección anima su altura y lo de abajo se desliza; el contenido no se desmonta al cerrar, se desvanece y deja de ser alcanzable con `Tab`. Al abrir, las filas caen escalonadas.
- **Panel de detalle:** su lugar crece y la lista se angosta deslizándose, mientras el panel entra desde la derecha. Al cerrar hace lo mismo al revés, mostrando el último elemento mientras sale. Al pasar de un elemento a otro, el contenido se renueva subiendo 10px.
- **Hoja desde abajo (celular):** sube con resorte y, cuando es modal, el fondo oscuro aparece de a poco. Debajo de la hoja hay blanco de sobra para que el rebote no deje un hueco.
- **Resultados al filtrar:** entran subiendo 14px; los contadores no se animan.

Siempre con `motion-safe:` (en Motion, `MotionConfig reducedMotion="user"`): con movimiento reducido, todo cambia directo. Nada se mueve por hacer scroll y nada parpadea.

## 3. Líneas finas y espacio

La jerarquía se arma con **fondos, líneas finas y espacio**:

- `canvas` es el piso, el fondo de la zona de contenido. El menú lateral va un escalón más abajo, sobre `surface-sunken`, sin borde: se distingue del piso por el tono y pesa menos que la lista y el panel, que son blancos.
- `surface` (blanco) es el bloque. Cada región de trabajo es un rectángulo blanco `rounded-2xl` con borde `line` de 1px: la lista, con sus pestañas y filtros, y el panel de detalle. Las regiones se separan 12px.
- Adentro de un bloque, las partes se separan con una línea `line` horizontal: las pestañas, los filtros, el encabezado de la tabla, cada fila, el encabezado y el pie del panel, y los pares etiqueta y valor del detalle.

Reglas de las líneas:

- **La línea no reemplaza al espacio.** Las filas miden lo mismo que sin línea (56px como mínimo) y los rellenos no se achican. La línea guía al ojo en listas largas; no es una excusa para apretar.
- **Solo líneas horizontales.** No van líneas verticales entre columnas ni recuadros alrededor de cada celda.
- **Un solo nivel de caja.** Un bloque con borde no lleva adentro tarjetas con borde; como mucho, un resumen sobre `canvas` (el precio del producto, los totales de la venta).

Los controles conservan su borde propio:

- Campos de texto, selects y casillas (`border-line-control`), porque una persona tiene que reconocer dónde escribir.
- Botones secundarios (`border-line`), para que se lean como botón y no como texto.

Si un bloque se siente apretado, se saca contenido; no se baja el tamaño del texto ni el alto de las filas.

## 4. Estructura de la pantalla

### Menú lateral

- Ancho de 256px, sobre `surface-sunken`, sin borde ni sombra: el menú tiene que pesar menos que la lista y el panel, que son blancos. Arriba, el logo (`Wordmark` en `brand`, con su punto `accent`) y, en la misma línea y alineado con él, el botón de 44px para contraer y expandir el menú (`PanelLeftClose` / `PanelLeftOpen`, con `aria-expanded`).
- Ítems en `text-ink-soft font-medium`, con sus íconos del mismo color; rótulos de grupo y rol en `text-muted`. Hover con `line` y foco con `outline-focus`, como en el resto de la interfaz.
- Cada ítem lleva **ícono y texto, siempre**: nunca solo ícono, ni siquiera colapsado. Alto de 44px, `rounded-lg`, `text-base`.
- Ítem activo: fondo lima suave (`accent/30`) con un borde interior de 1px en `accent`, texto `brand` en `font-semibold`, ícono `primary` y `aria-current="page"`.
- Agrupado por tarea, con un rótulo por grupo en `text-[13px] font-semibold text-muted`, alineado con el borde izquierdo de los ítems: "Mostrador" (Vender), "Ventas y clientes" (Ventas, Clientes), "Catálogo" (Productos, Categorías, Stock, Proveedores, Listas de precios) y "Administración" (Reportes, Usuarios, Auditoría, Configuración). Solo aparecen los ítems que el rol permite (RNF-05); un usuario con varios roles ve la unión.
- "Mostrador" reúne lo que usa quien atiende la caja; por ahora, solo "Vender". "Vender" va primero y se distingue con su ícono `brand` sobre un cuadro `accent`: es la tarea más frecuente.
- "Clientes" es un solo ítem: adentro están la gestión, la cuenta corriente, los cobros y las facturas vencidas.
- El pie de la barra queda fijo abajo, separado por una línea `line`, con el usuario (iniciales en un círculo `surface`, nombre y su rol más alto) y el botón "Cerrar sesión", secundario y de todo el ancho. Se muestra solo el rol más alto porque los roles son jerárquicos: ese rol ya dice qué puede hacer la persona (`docs/CONTEXT.md`). La acción peligrosa de la confirmación usa `danger-ink`. Si hay una venta sin cobrar, el pie pide confirmación en el lugar ("Volver a la venta" / "Cerrar sesión igual"), sin diálogo; `Esc` vuelve.
- El menú no muestra contadores, indicadores ni cifras: es igual en todas las pantallas.
- Los grupos hacen scroll entre el logo y el pie, con una sombra suave arriba o abajo solo cuando hay más contenido.
- Contraído mide 120px: cada ítem lleva el ícono arriba y el texto de 13px abajo, nunca el ícono solo. Los rótulos de grupo se mantienen completos, centrados y a 13px, aunque ocupen hasta tres líneas. Los textos largos se abrevian ("Listas de precios" → "Listas", nombre completo → nombre de pila) y "Cerrar sesión" pasa a ícono con "Salir" abajo. La confirmación de salida flota al costado.
- Se contrae y se expande a mano con el botón junto al logo; por debajo de 1024px arranca contraído.

### Encabezado de página

- Título de página y una bajada de una línea que dice qué se hace ahí ("Buscá un producto para ver su precio y stock").
- A la derecha, las acciones de la página: la principal (por ejemplo "Agregar producto") y, si hacen falta, las secundarias a su izquierda ("Exportar", "Importar"). Ninguna queda escondida en otro lado. Si no entran en una línea, bajan juntas debajo del título.
- El usuario y su rol van en el pie del menú lateral, no acá. Sin barra con borde inferior: el encabezado se apoya en `canvas`.

### Zona de contenido

- Arriba, a todo el ancho, los indicadores (KPI) si los hay. Debajo, la lista en su bloque: las pestañas de estado, la búsqueda con sus filtros, la línea de filtros aplicados y la tabla (sección 5, Filtros de una lista).
- Máximo cuatro indicadores por fila, en cualquier pantalla donde aporten un dato que sirva tener a mano para la tarea de esa vista; si solo decoran o repiten un contador que ya está a la vista, no van. Los indicadores miden todo el catálogo o todos los clientes, incluidos los dados de baja: no cambian con la búsqueda ni con los filtros.
  - Productos no lleva indicadores: las pestañas ya cuentan el stock bajo y el faltante.
  - Clientes lleva dos: "Deuda en cuentas corrientes", con la parte vencida en su línea de contexto ("**$ 1.060.000 vencidos** en 4 facturas", en `danger-ink`), y "Saldo a favor de clientes".
- Diseño de dos columnas cuando hay un elemento en curso (una venta, un producto o un cliente seleccionado): la lista a la izquierda (flexible) y el panel de detalle a la derecha, de 400px (sección 5, Panel de detalle). El detalle muestra todo lo necesario sin otra pantalla.
- El panel de detalle arranca a la altura de la lista, no de los indicadores, y queda fijo al hacer scroll, con su propio scroll adentro. Abrirlo angosta la lista, no los indicadores. Abierto desde una fila (clic o `Enter`), el foco va a su título.

### Celular

Por debajo de 1100px el panel de detalle pasa a ser una hoja modal que sube desde abajo, con fondo oscuro detrás (`role="dialog"` y `aria-modal`; entre 640 y 1099px no pasa de `max-w-xl` y va centrada): el resto de la pantalla queda inerte y sin scroll, el foco queda atrapado en la hoja y va a su título, `Esc` o el fondo la cierran y el foco vuelve al elemento que la abrió. Eso vale cuando se abre desde una fila; si se abre al leer un código de barras, la hoja se muestra sin fondo oscuro ni bloqueo y la búsqueda conserva el foco: la página reserva el alto de la hoja al final y sube la búsqueda para que no quede tapada. En escritorio el panel en línea no bloquea nada; por debajo de 640px la pantalla se adapta a celular. Se sacrifican detalles para ganar espacio, nunca datos: lo que se saca de la lista sigue en el detalle.

- Márgenes de 16px y separación entre bloques de 32px. El título de página baja a 30px y las acciones del encabezado se reparten el ancho.
- Los indicadores van de a dos por fila, más compactos.
- Las tablas conservan sus columnas y se desplazan de costado dentro de su bloque; la página nunca. Toda la fila abre el detalle, que sube como hoja desde abajo.
- En el encabezado de cada grupo, el total pasa a la línea de abajo.
- Las pestañas de estado se desplazan de costado; los selects de filtro ocupan todo el ancho, uno debajo del otro.
- El control segmentado ocupa todo el ancho, sin íconos ni cantidades.
- En los diálogos, las opciones y los campos van en una columna y los botones del pie se reparten el ancho.
- Los avisos emergentes ocupan el ancho con 16px de margen.

## 5. Componentes

### Botones

| Tipo | Uso | Clases base |
|---|---|---|
| Primario | La acción principal: una por pantalla | `rounded-lg bg-primary px-5 py-3 text-white shadow-action hover:bg-primary-hover hover:shadow-action-hover motion-safe:active:translate-y-px` |
| Secundario | Acciones de apoyo | `rounded-lg border border-line bg-surface px-4 py-2.5 text-ink-soft hover:border-line-strong hover:bg-canvas` |
| Fantasma | Acciones dentro de una fila, filtros, encabezados que se pliegan | `rounded-lg px-3 py-2 text-ink-soft hover:bg-surface-sunken` |
| Peligro | Dar de baja, rechazar, anular | Como el secundario, con `text-danger-ink hover:bg-danger-surface` |

- Todos: alto mínimo de 44px (36px solo en acciones dentro de filas de tabla), `cursor-pointer`, foco visible `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`.
- El texto es verbo y objeto: "Cobrar venta", "Guardar cliente", "Agregar producto". Nada de "Aceptar" u "OK".
- Mientras procesa: `LoaderCircle` girando, texto en gerundio ("Guardando…") y `disabled`. El botón no cambia de ancho bruscamente.
- Un botón de solo ícono lleva `aria-label` y tooltip, y queda solo para acciones obvias por contexto (cerrar, quitar ítem, anterior y siguiente).
- Si la acción tiene atajo, la tecla va adentro del botón como `kbd`, a la derecha del texto ("Editar **E**"), y en `aria-keyshortcuts`. En un botón de solo ícono, la tecla va en el tooltip ("Cerrar · Esc"). Sobre el botón primario, el `kbd` va en blanco translúcido.

### Campos de formulario

Siguen el patrón ya construido en `LoginForm.tsx`:

- Etiqueta visible arriba (`label` con `htmlFor`), nunca solo un placeholder.
- Campo `rounded-lg border border-line-control bg-surface py-3 px-4 shadow-control`, con ícono a la izquierda solo cuando ayuda a reconocerlo (búsqueda, usuario).
- Error debajo del campo, en `text-[13px] text-danger-ink`, con `aria-invalid` y `aria-describedby`. Al fallar el envío, el foco va al primer campo con error.
- Los importes se escriben en un campo alineado a la derecha, con el signo `$` fijo a la izquierda.
- Formularios en una columna, de `max-w-xl`. Dos campos en la misma fila solo si son un par natural (nombre y apellido; sector y estante).

### Búsqueda

- Es la entrada principal de casi todo el sistema. Ancho amplio, ícono `Search`, placeholder corto que dice qué se puede buscar ("Buscá nombre o código"). Con texto, un botón "Borrar búsqueda" de 44px (ícono `X`, `text-ink-soft`) limpia el campo y le devuelve el foco; la "×" nativa del navegador se oculta.
- Con el lector de códigos de barras, si el código coincide con un producto se abre su detalle sin sacar el foco de la búsqueda, también en la hoja de menos de 1100px, y el texto queda seleccionado, así la lectura siguiente lo reemplaza; `Enter` no hace nada.
- `F2` enfoca la búsqueda desde cualquier lugar de la pantalla. La tecla se ve adentro del campo, a la derecha (`kbd`), y el campo lleva `aria-keyshortcuts="F2"`.
- En la pantalla de venta recibe el foco al abrirla y vuelve a tenerlo después de agregar cada producto, para que el lector de código de barras funcione siempre.
- Busca mientras se escribe; sin resultados, lo dice en palabras y ofrece la siguiente acción ("No hay productos con 'ssd 2tb'. Probá con otro nombre").

### Filtros de una lista

Una lista se filtra con tres filas, siempre en este orden y con una sola forma para cada cosa:

```
[ Todos 11 ][ Stock bajo 3 ][ Sin stock 2 ]
─────────────────────────────────────────────────────────────────
[🔍 Nombre o código de barras          F2 ] [Familia: Todas ▾] [Estado: Todos ▾]
Mostrando 3 de 11 productos  (Stock bajo ×) (Familia: Hardware ×)  Limpiar filtros
─────────────────────────────────────────────────────────────────
```

1. **Pestañas de estado.** Botones de 44px con el nombre y su cantidad en un contador ("Stock bajo 3"). Son filtros, no pestañas: cada una es un botón con `aria-pressed` dentro de un `role="group"` con nombre. Si no entran, la fila se desplaza de costado con una barra fina; nunca bajan de línea. Llevan una línea debajo.
   - Productos: Todos · Stock bajo · Sin stock.
   - Clientes: Todos · Con cuenta corriente · Deben · Con deuda vencida · Cerca del límite.
   - Las pestañas no excluyen a los dados de baja: eso lo decide el filtro de estado.
2. **Búsqueda y selects de filtro.** La búsqueda ocupa el ancho que sobra; a su derecha, los selects. Cada select es una caja de 48px, como la búsqueda, que dice en palabras qué está aplicado ("Familia: Todas"). Toda la caja abre el select: el `select` nativo va encima, transparente y con `aria-label`.
   - Productos: Familia y Estado. Clientes: Condición IVA y Estado.
   - El estado arranca en "Todos" (Activos o Inactivos; Habilitados o Deshabilitados). Elegir otro valor es un filtro más, con su chip. Así el "Mostrando…" no miente y la deuda de un cliente deshabilitado se ve en la misma lista.
   - Desde 1280px van en una sola fila; por debajo, los selects bajan de línea.
3. **Filtros aplicados**, pegada a la fila anterior, sin línea entre las dos:
   - "Mostrando todos los productos" sin filtros; "Mostrando 3 de 11 productos" con alguno. Con `role="status"`.
   - Un chip por filtro aplicado, incluida la búsqueda ("Búsqueda: «ssd»"), con una × y `aria-label="Quitar el filtro …"`. Fondo `accent-soft`, texto `brand`, 36px de alto.
   - "Limpiar filtros", botón fantasma, solo cuando hay filtros.

No van: chips con "+" que esconden las opciones, vistas guardadas ni columnas configurables. Si a una lista le falta una columna, se suma para todos.

### Tablas

- La tabla vive adentro del bloque de su lista, debajo de los filtros, sin recuadro propio.
- Filas de 56px como mínimo, separadas por una línea `line`. Si el nombre ocupa dos líneas, la fila crece.
- Encabezado de 44px en `text-sm font-medium text-ink-soft`, sin mayúsculas sostenidas, con una línea debajo.
- Importes y cantidades alineados a la derecha con `tabular-nums`, sin partirse (`whitespace-nowrap`); texto a la izquierda.
- El nombre no se trunca: pasa a otra línea cuando la columna se angosta. Debajo, en `text-sm text-muted`, el dato que lo identifica: el código en `font-mono` (productos) o el documento (clientes).
- Fila al pasar el mouse: `bg-canvas`; fila elegida: `bg-selected`, sin marca en el borde. Toda la fila abre el detalle: el nombre es el botón y su área cubre la fila. El foco pinta la fila con un contorno `focus` de 2px por dentro.
- Pocas columnas: las que se necesitan para reconocer y decidir. Lo demás va en el detalle. Si una tabla pasa de seis columnas, sobra alguna. Cuando la lista mide menos de 768px (con el panel abierto), una consulta de contenedor oculta la columna menos necesaria, y ese dato sigue en el detalle.
- Las listas largas se paginan, con el total en palabras ("Mostrando 25 de 312 productos"); el control de paginación todavía no está diseñado. El catálogo de productos no se pagina (ADR-0007).
- Casillas de selección múltiple en la primera columna, para las acciones en lote (hoy, exportar lo elegido). No son paradas de `Tab`: con el foco en una fila, `Espacio` marca su casilla. La del encabezado elige todas las visibles.
- Con teclado, la tabla es una sola parada de `Tab` (sección 8).

### Lista agrupada

Para listas que se leen mejor por grupos, como productos por categoría o clientes por situación de cuenta:

- La lista está siempre desplegada: se ve todo de un vistazo, sin abrir grupos.
- Cada grupo empieza con una fila de encabezado sobre `canvas`, con una línea debajo: el nombre del grupo en semibold, la cantidad ("3 productos") en `text-muted` y, a la derecha, el total del grupo ("24 u. en stock"; en clientes, la suma de saldos en el color de la situación).
- Productos se agrupa por categoría. Columnas: casilla, nombre con su código, ubicación, stock y precio sin IVA. Con la lista angosta se oculta la ubicación.
- Clientes se agrupa por situación de cuenta, de la más urgente a la más tranquila ("Superaron el límite", "Cerca del límite", "Deben", "Al día"). Columnas: casilla, nombre con su documento, condición de IVA, límite y saldo. Con la lista angosta se oculta la condición de IVA. El saldo tiene un ancho mínimo de unos 140px para no partirse.
- La deuda vencida no va en la fila: está en su pestaña ("Con deuda vencida"), en el indicador de deuda y al principio del panel del cliente.

### Tarjeta de indicador (KPI)

```
┌─────────────────────────────┐
│ Total de productos  [ícono] │   etiqueta muted; ícono en cuadro surface de 36px
│                             │
│ 24                          │   cifra de indicador, 40px
│ 18 activos y 6 inactivos    │   contexto: lo destacado en negrita y en el color de su estado
└─────────────────────────────┘
```

- **Normal:** bloque `bg-surface-sunken rounded-2xl`, de hasta 300px de ancho, con relleno de 20 a 24px. La etiqueta en `text-[15px] text-muted`; el ícono de 19px en un cuadro `surface rounded-[10px]`, del color del estado que mide (`primary` para un total, `warning-ink` para alertas). La línea de contexto en `text-sm text-muted`, con su primera parte en `font-bold` y en el color del estado ("**11%** de los productos activos").
- **Destacado:** para el indicador que tiene que tomar más fuerza que el resto, el mismo bloque sobre `brand`: cifra blanca, etiqueta y contexto en blanco al 72–82%, ícono `accent` en un cuadro blanco al 10%.
- La línea de contexto dice contra qué se compara o de qué se compone el número; nunca una cifra sola.

### Panel de detalle

```
┌──────────────────────────────────────┐
│ 3 de 11                  [↑] [↓] [×] │   posición, anterior, siguiente, cerrar
├──────────────────────────────────────┤
│ Nombre del elemento                  │   título, foco al abrir
│ …datos, con scroll propio…           │
├──────────────────────────────────────┤
│ [       Registrar cobro       C ]    │   la acción más frecuente, a todo el ancho
│ [ Editar  E ]    [ Dar de baja ]     │   la destructiva a la derecha
└──────────────────────────────────────┘
```

- **Encabezado:** la posición en la lista ("3 de 11"), los botones de anterior y siguiente (`ChevronUp`, `ChevronDown`, deshabilitados en los extremos) y el de cerrar. Una línea lo separa del cuerpo.
- **Cuerpo:** título de panel (`h2` con `tabIndex={-1}`), los datos y, al principio, lo que pide atención (en clientes, "Deuda vencida: $ 820.000 en 2 facturas"). Los pares etiqueta y valor van separados por una línea `line`. Tiene su propio scroll; el encabezado y el pie quedan fijos.
- **Pie:** grilla de dos columnas.
  - La acción más frecuente ocupa todo el ancho arriba: "Registrar cobro" (primario) en clientes con cuenta corriente, "Ajustar stock" en productos.
  - Abajo, "Editar" y, a su derecha, "Dar de baja" o "Reactivar". La acción destructiva va en el extremo opuesto a la más usada, que es donde menos se toca por error. No se esconde en un menú de tres puntos: quien usa pocos sistemas no la encontraría.
  - Las acciones con atajo muestran su `kbd` (sección 5, Botones).

### Chips de estado

`rounded-md` de 28px de alto, con borde de su tono, `px-2.5 text-[13px] font-semibold`, fondo suave y texto oscuro del mismo tono. Siempre dicen algo en palabras:

| Estado | Estilo |
|---|---|
| Confirmada, Cobrada | `success-surface` / `success-ink` |
| Pendiente de autorización, stock bajo ("Quedan 3") | `warning-surface` / `warning-ink` |
| Rechazada, Vencida, sin stock ("Sin stock", "Faltan 2") | `danger-surface` / `danger-ink` |
| Neutro: Contado, Cuenta corriente, stock normal ("Quedan 24"), condición de IVA, moneda ("ARS") | `canvas` / `ink-soft`, borde `line` |
| Filtro aplicado ("Familia: Hardware ×") | `accent-soft` / `brand`, `rounded-full text-sm`, 36px (sección 5, Filtros de una lista) |

- El stock de una fila va en chip y en peso normal: el color y la palabra ya dicen el estado.
- La condición de IVA va abreviada como se dice en el mostrador: "Resp. Inscripto", "Resp. Monotributo", "Consumidor Final", "IVA Sujeto Exento". En el panel y en el filtro, completa.

**Inactivo o deshabilitado.** En una lista, un elemento dado de baja lleva un ícono `Ban` en `muted` delante del nombre (`role="img"` con `aria-label` "Inactivo" o "Deshabilitado"), y toda la fila pasa a `muted`, con el nombre en peso normal. No lleva fondo propio ni rojo: es un estado administrativo, no una alarma, y el rojo al lado de una deuda se lee como un juicio sobre el cliente. Lo que sigue pidiendo atención conserva su color, como la deuda de un cliente deshabilitado.

### Control segmentado

Para elegir entre pocas opciones que cambian cómo se muestra un dato ("Sin IVA · Con IVA"). Para filtrar una lista se usan las pestañas de estado (sección 5, Filtros de una lista).

- Fondo `surface-sunken` `rounded-[10px]` con 4px de relleno; opciones del mismo ancho, de 40px de alto, en texto regular, con la cantidad entre paréntesis.
- La opción elegida se marca con un fondo `surface` y sombra suave que se desliza hasta ella con resorte. El texto no cambia de grosor, para que nada salte.
- Si una opción es un estado, lleva su ícono en el color del estado.
- Cada opción es un botón con `aria-pressed`, dentro de un `role="group"` con etiqueta visible.

### Tarjetas de selección

Para elegir entre opciones que necesitan explicarse ("Ingreso / Ajuste", "PDF / CSV", "Todo el catálogo / Una familia / Una categoría"):

- Cada opción es un botón con `aria-pressed`, `rounded-xl`, borde `line` de 1px y relleno de 14px, con título semibold y una descripción breve en `text-sm text-ink-soft`.
- La elegida lleva borde `focus` de 2px (con 1px menos de relleno, para que no salte) y fondo `selected`; el hover oscurece el borde a `line-control`.
- Cuando las opciones son excluyentes y van una debajo de la otra, llevan a la izquierda un círculo de selección.
- Si una opción necesita un dato más (qué familia), el campo aparece debajo al elegirla.

### Avisos

- En línea, arriba del contenido que afectan: como el error del login (`rounded-lg border border-danger-line bg-danger-surface px-3.5 py-3 text-sm`, ícono `CircleAlert`, `role="alert"`).
- Confirmaciones breves ("Venta cobrada") como aviso emergente abajo a la derecha, con `role="status"`, que se va solo a los 5 segundos y con un enlace a lo creado ("Ver comprobante").

### Diálogos

- Para confirmar algo que no se puede deshacer (dar de baja, rechazar una venta) y para la **autorización con código de supervisor** (ADR-0003).
- También para tareas cortas que no justifican una pantalla, como ajustar stock o exportar.
- `<dialog>` nativo, `rounded-2xl p-6`, título que nombra la operación y texto que explica qué va a pasar con datos concretos ("La venta de $ 172.400 a Gómez supera su límite de crédito por $ 22.400"). Las confirmaciones miden `max-w-md`; los diálogos con formulario, de 520 a 560px.
- Los diálogos con formulario llevan arriba un ícono de 44px sobre `brand` y, antes de confirmar, un resumen sobre `canvas` que dice qué va a pasar ("Se exportan 7 productos de Hardware en «productos-hardware.pdf»"). El pie va sobre `canvas`, con el botón principal a la derecha.
- Foco al primer campo; `Esc` cierra; el botón que confirma dice la acción ("Autorizar venta", "Dar de baja").
- La autorización nunca saca a la persona de la venta: el diálogo se abre encima y al cerrarse la venta sigue donde estaba.

### Estados vacíos y de carga

- Vacío: una frase que dice por qué está vacío y la acción para salir de ahí ("Todavía no hay clientes. Agregá el primero").
- Carga: esqueletos con la forma del contenido (filas grises de la altura real), no un spinner a pantalla completa. `LoadingScreen` actual queda solo para la verificación de sesión inicial.

## 6. Pantalla de venta

Es la pantalla más usada y la que más se cuida (RF-37 a RF-42, RNF-03). Sigue el modelo de dos columnas de las referencias de punto de venta:

```
┌───────────────────────────────────────────┬────────────────────────┐
│ [🔍 Buscá o escaneá un producto      F2 ] │ Venta en curso         │
│                                           │ Cliente: Consumidor    │
│ Resultados o productos frecuentes         │ final        [Cambiar] │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐    │ ─────────────────────  │
│ │ SSD 1 TB │ │ Mouse    │ │ Teclado  │    │ SSD 1 TB     − 1 +  🗑 │
│ │$ 89.000  │ │$ 18.500  │ │$ 64.900  │    │ $ 89.000               │
│ │Quedan 11 │ │Quedan 3 ⚠│ │Sin stock │    │ Mouse        − 2 +  🗑 │
│ └──────────┘ └──────────┘ └──────────┘    │ $ 37.000               │
│                                           │ ─────────────────────  │
│                                           │ Subtotal     $ 126.000 │
│                                           │ Descuento    − $ 0     │
│                                           │ Total        $ 126.000 │
│                                           │ Contado · Efectivo  ▾  │
│                                           │ [  Cobrar $ 126.000  ] │
└───────────────────────────────────────────┴────────────────────────┘
```

- **Izquierda:** búsqueda arriba, siempre con foco. Debajo, resultados como lista o tarjetas grandes con nombre, precio y stock en palabras ("Quedan 3", "Sin stock"). Un clic, `Enter` o el lector agregan el producto.
- **Derecha:** la venta en curso, siempre visible. Cliente arriba con su saldo y límite si es cuenta corriente. Cada ítem con cantidad editable (`−`/`+` de 36px y campo numérico), precio y quitar. Abajo, el resumen sobre un fondo `canvas` y el total en cifra grande.
- **Cobrar** es el único botón primario: ancho completo, muestra el total en el texto y tiene atajo visible (`F12` o `Ctrl+Enter`).
- Las advertencias aparecen en el lugar del problema: stock bajo junto al ítem, límite de crédito junto al cliente, descuento mayor al 10% junto al descuento. Ninguna interrumpe con un diálogo salvo la autorización.
- El precio que se muestra y los totales vienen calculados por el backend; el frontend no hace cuentas con dinero.

## 7. Cómo se muestran los datos

- **Dinero:** `$ 18.500` con separador de miles de es-AR, sin decimales cuando son cero y con dos cuando no (`$ 18.500,50`). Saldos con palabra: "Debe $ 32.500", "A favor $ 4.000"; no un número negativo en rojo.
- **Fechas:** `5/11/2026` y `5/11/2026 14:32` en hora de Argentina (RNF-09). En listas recientes, "Hoy 14:32" y "Ayer 18:05".
- **Dinero, moneda:** junto al precio destacado del panel va el chip "ARS". En el rubro se cotiza mucho en dólares, y el chip aclara en qué moneda está el importe (todos los importes están en pesos, ADR-0001).
- **Cantidades y stock:** con su unidad o con una frase. En la lista, "Quedan 11", "Queda 1", "Sin stock" y, si es negativo, "Faltan 2" ("Falta 1" en singular). En el detalle, "11 unidades" y su mínimo ("mínimo 5 unidades").
- **Nombres completos** en lugar de códigos: "Juan Gómez", no "CLI-0042". El código aparece al lado, en `text-muted`, si hace falta para buscar.
- **Sin siglas ni jerga** en la interfaz: "Cuenta corriente", no "CC"; "Nota de crédito", no "NC". Los términos son los de `docs/CONTEXT.md`. La excepción es "Resp." en los chips de condición de IVA, que en el mostrador todos entienden.
- **Etiqueta y valor juntos:** una cifra nunca aparece sola sin decir qué es.

## 8. Accesibilidad y teclado

- Contraste AA en todo el texto; 3:1 en bordes de controles y en íconos que transmiten algo.
- Objetivos de clic de 44px (36px en acciones dentro de filas).
- Foco siempre visible con `outline-focus`; el orden de tabulación sigue el orden visual.
- Enlace "Saltar al contenido" en cada pantalla, como en el login. En las pantallas con menú lo pone `MainLayout`, que también es dueño del `main`: las páginas no lo repiten.
- Cada página titula la pestaña "Nombre de la página - Chiga Tech" con `useDocumentTitle`, y su `h1` lleva `tabIndex={-1}`: al navegar dentro de la app, el foco va a ese título para que el lector anuncie la página nueva.
- Etiquetas semánticas: `nav` para el menú, `main` para el contenido, `header` para el encabezado de página, `table` para las tablas, `dialog` para los diálogos.
- Los atajos de teclado se muestran junto al control que activan (`kbd` adentro del botón o del campo, o en el tooltip de un botón de solo ícono), llevan `aria-keyshortcuts` y no reemplazan una acción visible. No hay leyendas de atajos separadas de sus controles.
- Las listas se recorren con flechas:
  - `Tab` entra una sola vez, a la fila elegida o a la primera.
  - `↑` y `↓` mueven entre filas y el panel muestra la fila en la que está el foco, sin sacar el foco de la lista. `Inicio` y `Fin` van a la primera y a la última.
  - `Enter` abre la fila en el panel y lleva el foco a su título.
  - `Espacio` marca la casilla de la fila.
  - `Esc` cierra el panel y devuelve el foco a la fila.
  - Dentro del panel, las flechas desplazan su contenido.
- Los atajos de una sola letra (como `E` para editar) funcionan solo con el foco dentro del panel, y nunca con `Ctrl`, `Alt` o `Cmd`. El lector de códigos teclea como un teclado: con el foco en cualquier otro lado, una lectura con letras dispararía acciones. Las flechas, `Esc` y las teclas `F` no tienen ese riesgo.
- Ningún atajo actúa con el foco en un campo de texto o un select, salvo `F2`.
- Íconos decorativos con `aria-hidden="true"`; íconos de `lucide-react` en 18px junto al texto y 20px en el menú.

## 9. Textos

- Español rioplatense con voseo: "Buscá un producto", "Agregá el primer cliente".
- Frases cortas que dicen qué hacer, no qué falló técnicamente: "No se pudo guardar el cliente. Revisá tu conexión y probá de nuevo".
- Títulos que nombran la cosa ("Clientes", "Venta en curso"), no slogans.

## 10. Lo que no se hace

- Líneas verticales entre columnas, cajas con borde adentro de cajas con borde, o filas más bajas por tener línea.
- Indicadores o cifras en el menú lateral.
- Colores que clasifican en vez de indicar un estado: puntos de color, avatares con inicial.
- Nombres cortados con "…".
- Vistas guardadas, columnas configurables o filtros escondidos detrás de un "+".
- Más de un botón primario visible.
- Íconos sin texto en el menú o en acciones que no son obvias.
- Datos que solo se ven al pasar el mouse.
- Texto de menos de 13px, o letras grises claras para "despejar" la pantalla.
- Pantallas con más de cuatro KPI o tablas con más de seis columnas.
- Violeta, degradados en pantallas de trabajo, elementos rotados (la tarjeta inclinada del login es parte de la marca y queda ahí).
- Colores escritos a mano en vez de tokens (`LoadingScreen` y el encabezado de `Homepage` todavía los tienen y se migran cuando se toquen).

## 11. Antes de dar una pantalla por terminada

- [ ] Una persona que nunca la vio sabe qué hacer en ella leyendo los textos.
- [ ] Todo lo necesario para la tarea está a la vista sin abrir otro panel.
- [ ] Hay un solo botón primario y dice verbo y objeto.
- [ ] Las regiones y las filas se separan con líneas finas horizontales, sin achicar el espacio.
- [ ] Se ve completa en 1366×768 y no se rompe en 1280 ni en 1920.
- [ ] En un celular de 390px de ancho se lee y se usa sin scroll horizontal de la página (solo las tablas se desplazan de costado, dentro de su bloque).
- [ ] Con movimiento reducido no se anima nada.
- [ ] Se puede completar con teclado, con foco visible y en orden; las listas se recorren con flechas.
- [ ] Usa solo tokens del tema; las cifras con `tabular-nums` y formato es-AR.
- [ ] Ningún estado depende solo del color.
