# Modelo de datos

Este documento describe las colecciones de contenido, sus relaciones, las URLs resultantes y el funcionamiento del progreso y la búsqueda.

## Colecciones

Todas las colecciones usan MDX y Content Layer con `glob`. La carpeta raíz de todo el contenido es `src/content/sagas/`: cada saga tiene su propia carpeta y dentro cuelgan sus arcos, juegos, partes y personajes.

```text
src/content/sagas/<saga>/saga.mdx                        -> id <saga>
src/content/sagas/<saga>/arcs/<arco>.mdx                 -> id <saga>/<arco>
src/content/sagas/<saga>/games/<juego>/game.mdx          -> id <saga>/<juego>
src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx -> id <saga>/<juego>/<parte>
src/content/sagas/<saga>/characters/<personaje>.mdx      -> id <saga>/<personaje>
```

Los nombres `saga.mdx` y `game.mdx` y las carpetas `arcs`, `games`, `parts` y `characters` son fijos: cada loader de `src/content.config.ts` usa un patrón que solo recoge esos archivos. El id lo genera el `generateId` de cada loader, que quita los segmentos intermedios y el nombre de archivo fijo. Si un archivo no encaja en el patrón, el `generateId` lanza un error y el build falla.

### `sagas`

Archivo: `src/content/sagas/<saga>/saga.mdx`

```yaml
---
title: "Kingdom Hearts"
type: continuity # continuity | anthology | independent
description: "Una saga sobre corazones, mundos conectados y el equilibrio entre la luz y la oscuridad."
cover: sagas/kh/cover.jpg # opcional, relativo a src/assets/
---
```

`type` distingue tres modelos:

- `continuity`: juegos con una historia compartida que sigue avanzando. En la UI se muestra como **Saga en curso**.
- `anthology`: juegos independientes agrupados por marca o colección. En la UI se muestra como **Antología**.
- `independent`: un juego autocontenido con su propia saga. En la UI se muestra como **Saga independiente**.

Todo juego sin continuidad propia tiene su propia saga de tipo `independent`, aunque de momento solo exista ese juego. Por ejemplo, un juego como Hollow Knight tendría su propia saga `hollow-knight`.

El cuerpo MDX es la introducción de la saga.

### `arcs`

Archivo: `src/content/sagas/<saga>/arcs/<arco>.mdx`

```yaml
---
title: "Trilogía de Xehanort"
saga: kh
description: "El arco que conecta varias entregas a través de Xehanort."
---
```

Un arco siempre pertenece a una saga. La carpeta de la saga debe coincidir con `saga`. El id es `<saga>/<arco>`: `kh/trilogia-xehanort`.

### `games`

Archivo: `src/content/sagas/<saga>/games/<juego>/game.mdx`

```yaml
---
title: "Kingdom Hearts: Birth by Sleep"
saga: kh
arc: kh/trilogia-xehanort # opcional
releaseStatus: lanzado # anunciado | confirmado | lanzado | cancelado | descontinuado
releaseDate: "2010-01-09" # "2026", "2026-03" o "2026-03-14"
releaseOrder: 6
chronoOrder: 3
chronoNote: "Ocurre antes de Kingdom Hearts."
cover: juegos/kh-bbs/cover.jpg # opcional
tldr: "Tres aprendices de Keyblade descubren que su maestro oculta algo."
---
```

Reglas:

- `saga` es obligatoria y la carpeta de la saga debe coincidir con su id.
- El slug del juego es el nombre de su carpeta dentro de `games/` y también su URL pública (`/juegos/<slug>/`), así que debe ser único en todo el sitio aunque las sagas sean distintas. El archivo se llama siempre `game.mdx`.
- `releaseOrder` es obligatorio en todos los juegos.
- `chronoOrder` es obligatorio en sagas de tipo `continuity`. En sagas `anthology` o `independent` no hay cronología compartida y puede omitirse.
- Un juego con `arc` debe pertenecer a la saga del arco.
- Un juego `lanzado` debe tener `releaseDate`.
- El cuerpo MDX es la introducción del juego; el TL;DR va en `tldr`.

Un juego sin continuidad propia crea su propia saga `independent`: `src/content/sagas/hollow-knight/games/hollow-knight/game.mdx` con `saga: hollow-knight`.

### `parts`

Archivo: `src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx`

```yaml
---
game: kh/kh-bbs
group: "Historia de Terra"
order: 1
title: "El examen del Maestro"
safeTitle: "Historia de Terra — Parte 1"
requires: [] # opcional; ids de parts
---
```

Reglas:

- `group` agrupa partes dentro de un juego. Si falta, es `General`.
- `order` ordena todas las partes del juego.
- `title` es el título real, que solo se muestra cuando la parte está completada.
- `safeTitle` es obligatorio: es el título seguro que se muestra antes. Debe ser seguro respecto a su propio contenido.
- `requires` solo se usa cuando la dependencia no es la parte anterior del grupo.
- El slug es el nombre del archivo y debe ser neutro. El id es `<saga>/<juego>/<parte>`.

### `characters`

Archivo: `src/content/sagas/<saga>/characters/<personaje>.mdx`

```yaml
---
name: "Terra"
saga: kh
portrait: characters/kh/terra.jpg # opcional
blocks:
  - game: kh/kh-bbs # id de game
    description: "Aprendiz del Maestro Eraqus y el mayor del trío." # 1-3 frases
    revealAfter: [kh/kh-bbs/terra-2] # opcional; ids de parts del mismo juego
---
```

Reglas:

- `saga` es obligatoria y la carpeta de la saga debe coincidir con su id.
- `blocks` tiene al menos un bloque, uno por juego en el que aparece. La descripción solo tiene que ser segura para su juego: 1-3 frases, sin bando ni acontecimientos.
- `revealAfter` es por bloque: oculta ese bloque hasta que alguna de esas partes esté leída (o el juego tenga «Revelar todo» activo). Las partes deben pertenecer al juego del bloque.
- Un personaje de un juego independiente usa la saga de ese juego. Por ejemplo, `saga: hollow-knight`.
- La ficha no incluye rol ni detalles que revelen acontecimientos. No hay cuerpo MDX: la ficha son los bloques.

## Relaciones

`reference()` de Astro convierte una referencia en un objeto `{ collection, id }`. Por eso se usa `game.data.saga.id`, `part.data.game.id`, etc.

- Saga → juegos: por `game.data.saga`.
- Saga → personajes: por `character.data.saga`.
- Arco → saga: por `arc.data.saga`.
- Juego → arco: por `game.data.arc`.
- Parte → juego: por `part.data.game`.
- Parte → partes: por `part.data.requires`.
- Personaje → juegos: por `character.data.blocks`.

## IDs y URLs

Rutas de archivo relativas a `src/content/`:

| Contenido | Archivo | Id | URL |
|---|---|---|---|
| Saga | `sagas/kh/saga.mdx` | `kh` | `/sagas/kh/` |
| Saga independiente | `sagas/hollow-knight/saga.mdx` | `hollow-knight` | `/sagas/hollow-knight/` |
| Arco | `sagas/kh/arcs/trilogia-xehanort.mdx` | `kh/trilogia-xehanort` | `/arcos/kh/trilogia-xehanort/` |
| Juego | `sagas/kh/games/kh-bbs/game.mdx` | `kh/kh-bbs` | `/juegos/kh-bbs/` |
| Juego independiente | `sagas/hollow-knight/games/hollow-knight/game.mdx` | `hollow-knight/hollow-knight` | `/juegos/hollow-knight/` |
| Parte | `sagas/kh/games/kh-bbs/parts/terra-1.mdx` | `kh/kh-bbs/terra-1` | `/juegos/kh-bbs/terra-1/` |
| Parte de un juego independiente | `sagas/hollow-knight/games/hollow-knight/parts/parte-1.mdx` | `hollow-knight/hollow-knight/parte-1` | `/juegos/hollow-knight/parte-1/` |
| Personaje | `sagas/kh/characters/sora.mdx` | `kh/sora` | `/personajes/kh/sora/` |
| Personaje de un juego independiente | `sagas/hollow-knight/characters/el-caballero.mdx` | `hollow-knight/el-caballero` | `/personajes/hollow-knight/el-caballero/` |

El id interno del juego sigue siendo `<saga>/<juego>`, pero la URL pública usa solo el slug del juego. Los helpers de `src/lib/urls.ts` generan estas rutas. No construyas URLs a mano en componentes o páginas.

El listado `/sagas/` filtra las sagas de tipo `independent`: no se muestran como saga suelta. Su página sigue existiendo y se enlaza desde la ficha del juego y desde los personajes.

Las URLs antiguas `/sagas/<saga>/<juego>/...` redirigen a `/juegos/<juego>/...` mediante `public/_redirects` (Netlify).

## Rutas

```text
/                                   Home
/sagas/                             Listado de sagas (continuidad y antologías)
/sagas/[saga]/                      Página de saga
/juegos/                            Listado de todos los juegos
/juegos/[game]/                     Hub del juego
/juegos/[game]/[part]/              Página de una parte
/arcos/                             Listado de arcos
/arcos/[arc]/                       Página de arco
/personajes/                        Listado de personajes
/personajes/[character]/            Página de personaje
/search-index.json                  Índice de búsqueda
/404
```

## Gating de partes

El estado de una parte depende de `localStorage` y de las reglas de dependencia.

Requisitos efectivos:

1. Si `requires` tiene elementos, se usan esos ids.
2. Si `requires` está vacío y la parte es la primera de su grupo, no tiene requisitos.
3. Si `requires` está vacío y no es la primera de su grupo, depende de la parte anterior del mismo grupo, ordenada por `order`.

Estados:

| Estado | Condición | Qué se muestra |
|---|---|---|
| `locked` | No cumple requisitos y no está revelada | Título borroso, enlace desactivado |
| `unlocked` | Cumple requisitos, está revelada o `revealAll` | `safeTitle` y enlace |
| `completed` | Está en `seen` | `title` real y check |

`revealAll` desbloquea todo y muestra los títulos reales.

Cada parte tiene URL propia. Si alguien entra directamente a una parte bloqueada, la página muestra un aviso y un botón para revelarla; el contenido no se pinta hasta pulsar el botón (salvo que JS esté desactivado, en cuyo caso se muestra para no romper la lectura).

## Gating de personajes

Un personaje tiene un bloque por juego en el que aparece, y cada bloque se muestra por separado según el progreso.

- Un bloque sin `revealAfter` se muestra en cuanto hay progreso en su juego: una parte marcada como leída (`seen`) o `revealAll` activo.
- Un bloque con `revealAfter` espera además a que **alguna** de esas partes esté leída. «Revelar todo» y «Reiniciar progreso» también afectan a los personajes.
- Si ningún bloque es visible, el personaje queda `locked`: nombre y retrato borrosos, enlace desactivado en los listados y en el buscador, y la ficha muestra un aviso en lugar del contenido. El `<title>` de la ficha pasa a ser «Personaje por descubrir». Con progreso en ninguno de sus juegos, todos los personajes quedan ocultos: la web asume que todavía no has jugado nada.
- No hay revelado manual: los bloques aparecen cuando el progreso los destapa.
- El requisito se indica con un texto seguro que solo nombra los juegos, nunca la parte: «Se revela al marcar como leída alguna parte de «Kingdom Hearts: Birth by Sleep»».
- En el buscador, los personajes ocultos salen borrosos, no se pueden seleccionar con las flechas y no navegan. Hay un único resultado por personaje, sea cual sea el número de juegos en los que aparezca.
- Sin JS se ven todos los bloques, igual que las partes.
- La URL y el slug del personaje siguen conteniendo su nombre; se acepta esa fuga porque el enlace solo se muestra cuando el personaje es visible.

La lógica está en `blockVisible()` de `src/lib/gating.ts` y en `src/scripts/characters.ts`.

## Progreso

Clave de `localStorage`: `games-summary:progress:v1`.

```ts
type GameProgress = {
  seen: string[];      // ids de partes completadas
  revealed: string[];  // ids reveladas a mano
  revealAll: boolean;
};

type ProgressStore = Record<string, GameProgress>;
```

Helpers en `src/lib/progress.ts`:

- `getProgress(gameId)`
- `markSeen(gameId, partId, seen)`
- `revealPart(gameId, partId)`
- `setRevealAll(gameId, value)`
- `resetGame(gameId)`

El progreso es por juego y se pierde si se borra el almacenamiento del navegador. Cuando cambia, las vistas dependientes (partes y personajes) se refrescan con el evento `games-summary:progress`, definido en `src/lib/gating.ts`.

## Búsqueda

`src/pages/search-index.json.ts` genera un array con:

- Juegos: título, TL;DR y URL.
- Sagas: título, descripción y URL. Las sagas `independent` no se indexan para no duplicar la ficha del juego.
- Personajes: nombre, saga y URL.

No se indexan partes: ni sus cuerpos ni sus títulos reales. El cliente carga el JSON y usa Fuse.js.

## Validación

`src/lib/validate.ts` se ejecuta al cargar el layout base y falla el build si:

- Un juego o personaje referencia una saga inexistente.
- El id de un juego, arco o personaje no empieza por el id de su saga, es decir, la carpeta de la saga no coincide.
- El id de una parte no empieza por el id de su juego, es decir, la parte no está en `games/<juego>/parts/` de su saga.
- Un juego no tiene `releaseOrder`.
- Una parte no tiene `safeTitle`.
- Un juego de una saga de tipo `continuity` no tiene `chronoOrder`.
- Un juego con `arc` referencia un arco inexistente o de otra saga.
- Un juego `lanzado` no tiene `releaseDate`.
- Hay slugs de juego duplicados en todo el sitio o slugs de parte duplicados dentro de un juego.
- Hay `order` duplicados dentro de un juego.
- Una parte o un personaje referencia ids inexistentes.
- `requires` apunta a una parte de otro juego.
- Un bloque de un personaje apunta a un juego inexistente o de otra saga, o su `revealAfter` apunta a una parte inexistente o de otro juego.

Aparte, los loaders de `src/content.config.ts` solo recogen los archivos con el nombre y la carpeta esperados (`saga.mdx`, `game.mdx`, `arcs/`, `games/`, `parts/`, `characters/`). Un MDX fuera de esa estructura no se carga en su colección, y si encaja en un patrón pero no en la forma exacta, el `generateId` lanza un error y el build falla.
