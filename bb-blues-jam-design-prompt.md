# Prompt de diseño — App BB Blues Jam

> Pegá todo lo que sigue en Claude Design, Sketch AI o la herramienta que uses.

---

## Contexto

Diseñá las pantallas de una app Android para organizar una jam de blues mensual que se hace en
un bar de Bahía Blanca, Argentina. La app la usan los músicos que van a tocar y la persona que
organiza la jam.

No es un producto comercial ni una app de streaming. Es una herramienta chica, para una comunidad
de entre 20 y 60 personas que se juntan una vez por mes. El tono debe sentirse cercano y de club
nocturno, no corporativo.

**Todos los textos de la interfaz van en español rioplatense.** Usá "vos", no "tú".

---

## Usuarios y roles

**Músico** (la mayoría). Entra para responder dos preguntas: *¿qué se toca?* y *¿dónde hay lugar
para mí?*. Solo lectura. La mitad de las veces abre la app parado en el bar, con poca luz y una
mano ocupada.

**Admin** (una o dos personas). Arma la lista de temas antes de la jam, asigna tonalidades, anota
músicos en los cupos, reordena temas y decide cuándo publicar la lista.

**Solo el admin anota músicos.** El músico no se anota desde la app: mira dónde hay lugar y se lo
pide al admin. No diseñes flujos de auto-anotación, ni registro, ni perfiles.

El admin ve exactamente las mismas pantallas que el músico, más los controles de edición. **No
diseñes dos apps distintas**: una sola app, con controles que aparecen cuando hay sesión de admin.
Mostrá ambos estados de las pantallas que cambian.

---

## Dirección visual

- **Tema oscuro únicamente.** No hace falta variante clara.
- **Paleta:** fondo índigo muy oscuro, casi negro, con capas de superficie apenas más claras para
  separar contenido. Acento en ámbar neón, usado con moderación: solo para la acción principal, el
  estado activo y los datos que más importan (tonalidad, cupo libre, estado "publicado").
- La sensación es luz de neón en un bar oscuro. Que el ámbar respire; si todo brilla, nada resalta.
- **Tipografía:** una sans serif condensada o con carácter para títulos, una neutra y muy legible
  para datos y listas. Títulos de temas y tonalidades tienen que leerse de un vistazo en penumbra.
- **Contraste alto de verdad.** Se usa en un bar oscuro y en un escenario. Nada de gris sobre gris.
- Material 3 como base, pero no un tema Material genérico. Debe tener identidad propia.
- **Sin fotos de stock.** Ilustración mínima o nada.

---

## Modelo de cupos (leer antes de diseñar la lista)

Cada tema define una formación: una lista de puestos por instrumento. Por defecto:

| Instrumento | Cupos |
|---|---|
| Guitarra | 2 |
| Bajo | 1 |
| Batería | 1 |
| Voz | 1 |
| Armónica | 1 |
| Teclados | 1 |

El admin puede ajustar esta formación por tema. Un **cupo libre** es un puesto sin nadie asignado.

Este modelo es la base de toda la pantalla principal: la vista colapsada, el filtro y el orden
de los cupos en el detalle del tema dependen de él (enmienda del 11 de octubre de 2026).

---

## Estructura

Tres pestañas en una barra de navegación inferior:

1. **Próxima jam**
2. **Jams** (antes Anteriores: para los músicos sigue siendo la lista de jams anteriores; el admin ve arriba las jams que vienen y puede editarlas o borrarlas con dos iconos al final de la fecha, y cambia el estado con tres chips de selección única (Borrador, Creada, Publicada), `admin-jams-tab`, `admin-edit-delete-jam`, `jam-status-chips`, D-27, D-28)
3. **Info**

---

## Pantallas a diseñar

### 1. Próxima jam — vista de músico

La pantalla más importante de la app. Es la que se abre 90% de las veces. Tiene que responder
"¿dónde puedo tocar?" sin que el usuario tenga que abrir nada.

**Encabezado:**
- Fecha de la jam, destacada
- Nombre y dirección del lugar
- Cuánto falta, en lenguaje natural ("en 5 días", "esta noche")

**Barra de filtro**, debajo del encabezado:
- Chips por instrumento: Guitarra, Bajo, Batería, Voz, Armónica, Teclados
- Al activar un chip, la lista muestra solo los temas con cupo libre de ese instrumento
- Un chip para limpiar el filtro
- Cuando hay filtro activo, indicá cuántos temas quedan de cuántos
- Diseñá el estado en que el filtro no devuelve ningún tema

**Lista de temas, colapsada por defecto.** Cada fila muestra, en una sola línea si se puede:
- Número de orden
- Título del tema
- **Tonalidad** — dato destacado, siempre visible aunque esté colapsado
- **Tira compacta de instrumentos:** un ícono chico por instrumento de la formación, apagado si
  hay cupo libre y encendido si está cubierto

Esa tira es lo que hace que la lista sirva sin expandir nada y que el filtro sea legible de un
vistazo. Resolvela para que entre en poco espacio y se entienda sin leyenda.

**Al tocar una fila, se abre el detalle del tema** (enmienda del 11 de octubre de 2026): la fila ya no se expande en el
lugar. El detalle muestra los cupos en este orden:

1. **Primero los cupos libres**, presentados como algo disponible
2. **Después los cupos cubiertos**, con nombre del músico e instrumento

Lo accionable va arriba. Al volver, la lista queda igual: misma pestaña, mismo filtro, mismo
scroll.

**Estado sin publicar:** si la lista todavía no fue publicada, el músico ve la fecha y el lugar,
pero en lugar de temas ve un mensaje de que la lista se está armando.

### 2. Próxima jam — vista de admin

La misma pantalla, con:
- Distintivo de estado: **Borrador** o **Publicada**
- Acción para publicar, prominente cuando está en borrador
- Botón para agregar tema
- Manija de arrastre en cada fila para reordenar (como se construyó: **Subir** y **Bajar**)
- En la fila quedan solo las acciones de la lista: **Subir**, **Bajar** y **Quitar de la lista**,
  en una barra compacta bajo la fila (enmienda del 11 de octubre de 2026)
- Los cupos (anotar y liberar), la formación, los Otros y la tonalidad se editan en el detalle del
  tema (enmienda del 11 de octubre de 2026)

Mostrá el detalle de un tema en modo admin y el mismo en modo músico, lado a lado.

### 3. Detalle del tema

Se abre al tocar una fila de la lista y tiene todo lo que no entra en ella (enmienda del 11 de octubre de 2026).

- Título, artista, artwork si hay
- **Tonalidad, bien grande.** Es el dato principal de esta pantalla.
- Formación completa: primero los cupos libres, después los cubiertos, después Otros; la misma
  vista para músicos y admin (enmienda del 11 de octubre de 2026), en lugar de agrupar por instrumento
- Por ahora sin etiquetas, tempo, dificultad ni botón de tablatura (D-20)
- En modo admin: tocar la tonalidad abre el selector (sin un botón aparte «Cambiar tonalidad»),
  anotar y liberar cupos, dejar visible siempre la formación con sus controles, mostrar al final de
  «Cupos libres» la fila «+ Otro» / «Agregar» (abre el diálogo existente), y editar Otros

### 4. Jams anteriores — lista

Lista cronológica inversa. Cada fila: fecha, lugar, cantidad de temas, y algún dato que dé ganas
de entrar (los primeros temas, cuánta gente tocó).

### 5. Jam anterior — detalle

La misma estructura que la próxima jam, pero solo lectura, sin filtro y con tratamiento visual de
archivo: más apagada, sin ámbar salvo en las tonalidades. Los cupos se muestran cubiertos, sin
noción de libre.

### 6. Info

- Quién la organiza (Bahía Blanca Blues) y qué es la jam, en un párrafo
- Que es mensual. Sin lugar ni dirección: el lugar puede cambiar y se muestra en cada jam (D-19)
- El programa de radio Hideaway
- Enlaces a redes sociales
- Cómo sumarse como músico
- Acceso oculto al modo admin: 5 toques en el logo (entrar y salir), sin texto en pantalla

### 7. Ingreso de admin

Pantalla mínima: campo de frase de acceso y un botón. Sin registro, sin recuperar contraseña, sin
email. Mostrá el estado de error.

### 8. Asignar músico a un cupo (solo admin)

Cómo el admin llena un cupo libre: escribir un nombre, con sugerencias de gente que ya tocó antes.
El instrumento ya está determinado por el cupo que tocó, así que no hace falta elegirlo. Puede ser
una hoja inferior o una pantalla completa — elegí y justificá brevemente.

---

## Estados que hay que diseñar

- **Cargando** — esqueletos, no un spinner centrado
- **Vacío** — con una invitación concreta, no "No hay nada todavía"
- **Filtro sin resultados** — distinto del vacío: indicá qué filtro está activo y ofrecé limpiarlo
- **Error** — mensaje más botón de reintentar
- **Sin conexión** — la app muestra los últimos datos guardados; indicá que están desactualizados

---

## Reglas de diseño

- Prioridad de lectura en la fila colapsada: **cupos libres > tonalidad > título > artista**
- El ámbar no se usa para decorar. Si un elemento es ámbar, es porque el usuario lo necesita ahora.
  Un cupo libre es un buen candidato a ámbar; un cupo cubierto no.
- Expandir y colapsar no debe mover el resto de la lista de forma desorientadora. Pensá la
  transición. (enmienda del 11 de octubre de 2026): las filas ya no se expanden; la regla vale para la confirmación de quitar un
  tema, que reemplaza la barra de la fila.
- Áreas táctiles de 48dp como mínimo. Se usa parado, con poca luz.
- Los controles de admin no deben reorganizar la pantalla al aparecer. La disposición es la misma;
  se suman controles.
- Nada de scroll horizontal en la lista. Nada de gestos ocultos sin alternativa visible.
- Sin modo claro, sin onboarding, sin pantalla de bienvenida.

---

## Qué entregar

1. Las ocho pantallas listadas, tamaño teléfono
2. Próxima jam en cuatro variantes: colapsada, con filtro activo, en modo admin, y el detalle del
   tema en modo admin (enmienda del 11 de octubre de 2026), en lugar de una fila expandida
3. Los cinco estados de lista
4. Una hoja de estilo: colores con su rol, escala tipográfica, la tira de instrumentos como
   componente, y la fila de tema (un solo estado (enmienda del 11 de octubre de 2026))

---

## Fuera de alcance

No diseñes: auto-anotación de músicos, tablaturas renderizadas dentro de la app, perfiles de
usuario, chat entre músicos, notificaciones, ni pantalla de asistente de IA. Van en una versión
posterior.

## Temas (solo admin, `admin-catalog-tab`, D-30)

Quinta pestaña del admin, entre Jams e Info (los músicos ven tres pestañas, nunca esta). Título `Temas`, la cantidad de temas,
un botón ancho `Agregar tema` (neutro, nunca ámbar), un buscador por título o artista y una fila por tema con el título, el
artista, la tonalidad por defecto (el único ámbar) y dos iconos de 48dp para editar y borrar. Agregar y editar abren un diálogo
con Título, Artista y Tonalidad; borrar pide confirmación, y si el tema está en la lista de la próxima jam o de una jam en
espera explica en qué jam está y no manda nada. El tempo, las etiquetas y la dificultad se cargan en la planilla. Los
estados de carga, error, vacío y sin conexión son los de las otras listas.


### Cierre manual de la jam (3 de diciembre de 2026)

La jam actual no pasa a Anteriores por la fecha: se mantiene hasta que el admin confirme `Finalizar jam`.
El botón tiene fondo y ocupa todo el ancho disponible, respetando los márgenes de la pantalla.
Va debajo del estado en la pestaña principal, solo para el admin. Pide confirmación y avisa que
la lista pasa al historial y deja de ser editable. Mientras envía muestra `Finalizando…`; un error no
anticipa el cierre y permite volver a intentar. Si ya pasó la fecha, el encabezado dice `Jam actual`.
Se mantienen Borrador/Creada/Publicada como estados de publicación independientes del cierre.

Si no hay ninguna jam actual, el admin puede tocar `Marcar como actual` debajo de una jam anterior.
Pide confirmación, conserva fecha/lista/publicación y vuelve a habilitar la edición. Si ya hay otra
actual, incluso en Borrador, no se ofrece la acción y el servidor también la rechaza.
