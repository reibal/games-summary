---
name: escribir-resumen
description: Crear o editar contenido de games-summary (sagas, arcos, juegos, partes y personajes) respetando el modelo de datos, el gating y las reglas anti-spoiler.
---

# Skill: escribir resumen

Flujo para añadir o modificar contenido en este proyecto. Lee también `references/plantillas.md` cuando necesites copiar frontmatter.

## Antes de escribir

1. Lee `docs/guia-de-contenido.md` si no lo tienes ya en contexto.
2. Consulta `docs/modelo-de-datos.md` para el esquema exacto.
3. Comprueba si la saga, el arco y el juego ya existen. Todo el contenido cuelga de `src/content/sagas/<saga>/`:

```bash
ls src/content/sagas
ls src/content/sagas/<saga>/arcs
ls src/content/sagas/<saga>/games
```

4. Identifica el id del juego (`<saga>/<juego>`) y decide los grupos de partes. Si no tiene continuidad propia, crea una saga `independent` para ese juego.

## Flujo

Los nombres `saga.mdx` y `game.mdx` y las carpetas `arcs`, `games`, `parts` y `characters` son fijos: los loaders de `src/content.config.ts` solo los reconocen con esos nombres y generan los ids sin los segmentos intermedios.

### 1. Saga (si no existe)

Crea `src/content/sagas/<saga>/saga.mdx` con:

- `title`
- `type`: `continuity`, `anthology` o `independent`
- `description`
- Cuerpo MDX con una introducción breve.

`continuity` se muestra como «Saga en curso»; `anthology`, como «Antología»; `independent`, como «Saga independiente». Un juego sin continuidad propia tiene su propia saga `independent`; esa saga no aparece en el listado `/sagas/`, se llega a ella desde la ficha del juego.

No añadas `displayOrder`. Las sagas se ordenan alfabéticamente.

### 2. Arco (opcional)

Crea `src/content/sagas/<saga>/arcs/<arco>.mdx` con `title`, `saga` y `description`. La carpeta de la saga debe coincidir con `saga` y los juegos del arco deben pertenecer a esa misma saga. El id del arco es `<saga>/<arco>`.

### 3. Juego

Crea `src/content/sagas/<saga>/games/<juego>/game.mdx`. El nombre de la carpeta `<juego>` es la URL pública (`/juegos/<juego>/`) y debe ser único en todo el sitio.

Obligatorio:

- `title`
- `saga` (la carpeta de la saga debe coincidir con su id; si no hay continuidad propia, crea una saga `independent` para el juego)
- `releaseStatus`
- `releaseOrder`
- `tldr`
- Cuerpo MDX con la introducción.

Obligatorio solo en sagas `continuity`:

- `chronoOrder`

Obligatorio si el estado es `lanzado`:

- `releaseDate`

Opcional:

- `arc`, `cover`.

### 4. Partes

Crea `src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx`.

Para cada parte:

- `game`: id completo del juego.
- `group`: nombre visible; debe ser seguro.
- `order`: número único dentro del juego.
- `title`: título real, visible solo al completar.
- `safeTitle`: obligatorio; título seguro, visible antes.
- `requires`: vacío salvo que la dependencia no sea la parte anterior del grupo.

Slug neutro: `terra-1`, `parte-2`, `final`. Nunca eventos del argumento.

Si el juego tiene rutas paralelas, crea un grupo por ruta y ordena las partes de forma que la primera de cada grupo quede accesible.

Para un final que dependa de varias rutas, usa `requires` con los ids de las últimas partes de cada ruta.

### 5. Personajes

Crea o actualiza `src/content/sagas/<saga>/characters/<personaje>.mdx`.

- `name`
- `saga` obligatoria (la de sus juegos; si el juego es independiente, usa la saga de ese juego)
- `portrait` opcional
- `blocks`: un bloque por juego en el que aparece, con `game` y `description`

No añadas `role`. La descripción de un bloque son 1-3 frases seguras **para ese juego**: sin etiquetas de bando ni detalles que revelen acontecimientos. No hay cuerpo MDX: la ficha son los bloques.

Un bloque se muestra en cuanto hay progreso en su juego (una parte marcada o «Revelar todo»), y con progreso en ninguno de sus juegos el personaje queda oculto. Si su existencia en un juego ya es un spoiler, añade `revealAfter` al bloque con las partes donde aparece por primera vez: no se mostrará antes de que alguna esté leída. Las partes deben pertenecer al juego del bloque, y el requisito se indica al lector nombrando solo los juegos.

Para enlazar un personaje dentro de un resumen, usa un enlace Markdown manual a su ficha: `[Terra](/personajes/kh/terra/)`. No lo enlaces antes de que aparezca en esa parte.

### 6. Imágenes (opcional)

Guarda las imágenes en `src/assets/` y referencia la ruta relativa desde el frontmatter (`cover`, `portrait`) o con `Figure` en el cuerpo MDX. Si la ruta no existe, el build falla.

## Reglas que no se negocian

- Dos capas: TL;DR + partes. Nada de subpartes.
- `safeTitle` y el nombre del grupo no pueden revelar eventos de la parte.
- El slug de la parte es visible en la URL: debe ser neutro.
- El `<title>` de una parte usa `safeTitle`.
- No indexar partes en el buscador.
- No añadir estado de usuario al contenido: el progreso va a `localStorage`.
- No añadir `displayOrder`.
- No añadir `role` a los personajes ni descripciones que revelen su papel o acontecimientos.
- Un personaje tiene un bloque por juego; si su existencia en un juego es un spoiler, el bloque lleva `revealAfter` y el texto del requisito solo nombra los juegos.
- Cada parte cuenta lo que el jugador sabe en ese momento de su ruta: sin retcons, sin datos de otras rutas y sin guiños al futuro.

## Validación

Ejecuta:

```bash
npm run check
npm run build
```

Además, revisa manualmente:

- El hub muestra solo la primera parte de cada grupo como disponible.
- Marcar una parte desbloquea la siguiente de su grupo, no las de otros grupos.
- El final con `requires` se desbloquea al completar todas las dependencias.
- `requires` solo apunta a partes del mismo juego y cada `order` es único dentro del juego.
- Cada parte tiene URL propia y `<title>` seguro.
- El buscador encuentra el juego, la saga y los personajes, pero no las partes.
- Los personajes solo se muestran con progreso en su juego; los bloques con `revealAfter` esperan además a que alguna de sus partes esté marcada como leída.
- Las sagas están en `/sagas/<saga>/`; los juegos y partes, en `/juegos/<juego>/...`, también para juegos independientes.
- Los archivos siguen la estructura fija: `src/content/sagas/<saga>/saga.mdx`, `arcs/`, `games/<juego>/game.mdx`, `games/<juego>/parts/` y `characters/`.

Si algo falla, corrige el contenido. No desactives `src/lib/validate.ts` ni las comprobaciones de tipos.

## Plantillas

Copia el frontmatter desde `references/plantillas.md`.
