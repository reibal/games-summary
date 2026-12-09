# AGENTS.md

Instrucciones para trabajar en este repositorio.

## Qué es este proyecto

Web estática en español con resúmenes de videojuegos por bloques, pensada para evitar spoilers accidentales. Sin backend, sin cuentas, sin comentarios y sin i18n.

Stack:

- Astro 7 con salida estática.
- Tailwind CSS 4 mediante `@tailwindcss/vite`.
- `@astrojs/mdx` + Content Layer (`src/content.config.ts`).
- `astro:assets` para imágenes y `astro:transitions` para navegación.
- Fuse.js sobre un índice JSON generado en build para la búsqueda.

## Decisiones vigentes

Estas reglas resumen el estado actual del proyecto. Si un resumen de conversación o un documento antiguo dice lo contrario, manda este archivo y `docs/`.

- Todo el contenido cuelga de `src/content/sagas/<saga>/`: saga, arcos, juegos, partes y personajes. No hay carpetas de primer nivel para juegos, partes, arcos ni personajes.
- Todo juego y todo personaje tiene `saga`. Cada juego sin continuidad propia crea su propia saga de tipo `independent`, aunque solo exista ese juego.
- Las sagas viven en `/sagas/<saga>/`. Los juegos y sus partes viven en `/juegos/<juego>/...`, sin la saga en la URL. El slug del juego debe ser único en todo el sitio.
- El listado `/sagas/` solo muestra sagas de continuidad y antologías. Las sagas `independent` siguen existiendo, pero se alcanzan desde la ficha de su juego y no aparecen como saga suelta.
- Etiquetas de saga: `continuity` → «Saga en curso»; `anthology` → «Antología»; `independent` → «Saga independiente».
- El gating se calcula en cliente con `localStorage`, grupos y `requires`. La primera parte de cada grupo está disponible; el resto depende de la anterior o de sus dependencias explícitas.
- Un personaje tiene un bloque por juego en el que aparece, con descripción propia para ese juego. Los bloques solo se muestran con progreso en su juego, y un bloque con `revealAfter` no aparece antes de que alguna de esas partes esté leída. No hay revelado manual.
- Solo hay dos capas de resumen: TL;DR del juego y partes. Los títulos reales solo se muestran al completar la parte.
- La búsqueda indexa juegos, sagas y personajes; nunca partes ni sus títulos reales.
- Los personajes no tienen rol ni ficha detallada: imagen y una descripción breve por juego.
- La fuente de verdad ampliada está en `docs/modelo-de-datos.md`, `docs/guia-de-contenido.md` y la skill `escribir-resumen`.

## Comandos

```bash
npm run dev      # servidor de desarrollo
npm run build    # build estático en dist/
npm run preview  # previsualizar el build
npm run check    # astro check (tipos y diagnóstico)
```

Antes de dar por terminado un cambio de código o contenido:

```bash
npm run check
npm run build
```

## Estructura

```text
src/content/sagas/<saga>/saga.mdx                        una saga por carpeta
src/content/sagas/<saga>/arcs/<arco>.mdx                 arcos opcionales de la saga
src/content/sagas/<saga>/games/<juego>/game.mdx          un juego por carpeta
src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx partes del juego
src/content/sagas/<saga>/characters/<personaje>.mdx      personajes de la saga
src/assets/               imágenes referenciadas desde el frontmatter
src/lib/                  helpers de URLs, contenido, progreso, assets y validación
src/pages/                rutas estáticas
src/components/           UI reutilizable
src/scripts/              lógica cliente (gating y progreso)
docs/                     guía de datos y de contenido
```

Los ids no son la ruta completa: los loaders de `src/content.config.ts` los generan con `generateId` y omiten los segmentos intermedios (`arcs`, `games`, `parts`, `characters`) y los nombres de archivo fijos.

- `src/content/sagas/kh/saga.mdx` → `kh`
- `src/content/sagas/kh/arcs/trilogia-xehanort.mdx` → `kh/trilogia-xehanort`
- `src/content/sagas/kh/games/kh-bbs/game.mdx` → `kh/kh-bbs`
- `src/content/sagas/kh/games/kh-bbs/parts/terra-1.mdx` → `kh/kh-bbs/terra-1`
- `src/content/sagas/kh/characters/sora.mdx` → `kh/sora`
- `src/content/sagas/hollow-knight/games/hollow-knight/game.mdx` → `hollow-knight/hollow-knight`

Los nombres `saga.mdx` y `game.mdx` son fijos, igual que las carpetas `arcs`, `games`, `parts` y `characters`: los patrones de los loaders solo recogen esos archivos y el build falla si un archivo no encaja.

Cada juego sin continuidad propia tiene su propia saga `independent`; por ejemplo, `hollow-knight`. Los arcos viven en `src/content/sagas/<saga>/arcs/`.

## Rutas públicas

```text
/juegos/                       todos los juegos
/juegos/<juego>/               hub del juego
/juegos/<juego>/<parte>/       página de una parte
/sagas/                        sagas de continuidad y antologías
/sagas/<saga>/                 página de saga
/arcos/ y /arcos/<arco>/       arcos
/personajes/ y /personajes/<personaje>/
/search-index.json             índice de búsqueda
```

El id interno de un juego es `<saga>/<juego>`, pero su URL pública es `/juegos/<juego>/`. Por eso el slug es único en todo el sitio. Las URLs antiguas `/sagas/<saga>/<juego>/...` redirigen a `/juegos/<juego>/...` con `public/_redirects`.

## Reglas de contenido

1. **Antes de crear o editar contenido, carga la skill `escribir-resumen`.** Contiene el flujo completo. Si además hay que investigar la historia de un juego, carga también `investigar-juego`.
2. La guía detallada está en `docs/guia-de-contenido.md` y el modelo en `docs/modelo-de-datos.md`.
3. Español de España, tono directo, sin relleno. Prioriza los hitos importantes del argumento.
4. Solo hay dos capas: TL;DR del juego y resumen por partes. No añadas una tercera capa de detalle.
5. Todo juego y todo personaje pertenece a una saga. Si no tiene continuidad propia, crea una saga `independent` para ese juego.
6. `type: continuity` se muestra como «Saga en curso»; `type: anthology` como «Antología»; `type: independent` como «Saga independiente».
7. Cada parte debe ser segura respecto a su propio contenido: `safeTitle` no puede revelar eventos.
8. Los slugs de partes deben ser neutros (`terra-1`, `parte-2`), nunca eventos (`muerte-de-aeris`).
9. Los títulos reales (`title`) solo se muestran al completar la parte. `safeTitle` es lo que se ve antes.
10. El `<title>` de una página de parte usa siempre `safeTitle`.
11. No indexar partes en el buscador: el índice solo incluye juegos, sagas y personajes.
12. El progreso vive en `localStorage`; no hay estado de usuario en el contenido.
13. Los personajes no llevan `role` ni descripciones que revelen su papel o acontecimientos.
14. Un personaje tiene un bloque por juego en el que aparece, con una descripción segura solo para ese juego. Si su existencia en un juego es un spoiler, el bloque lleva `revealAfter` con las partes donde aparece por primera vez. El texto del requisito solo puede nombrar los juegos, nunca la parte ni nada del argumento.
15. Cada parte narra lo que el jugador conoce llegado a ese punto de su ruta. La verdad completa (retcons, aclaraciones posteriores del creador, datos de otras rutas) no entra si el jugador aún no la conoce: narra la percepción de la escena.

## Reglas técnicas

- No añadas `displayOrder` editorial. Sagas y arcos se ordenan alfabéticamente; los juegos de una saga, por `releaseOrder` o `chronoOrder`.
- El contenido vive siempre bajo `src/content/sagas/<saga>/`. Los archivos `saga.mdx` y `game.mdx` y las carpetas `arcs`, `games`, `parts` y `characters` son obligatorios: los loaders de `src/content.config.ts` solo los reconocen con esos nombres.
- Todo juego y personaje necesita `saga`; la carpeta debe coincidir con el id de esa saga. Los juegos sin continuidad propia usan una saga `independent` propia.
- El slug de un juego es su URL pública (`/juegos/<slug>/`), así que no puede repetirse entre sagas distintas.
- Cada parte necesita `safeTitle`: el esquema lo exige y no hay título seguro generado automáticamente.
- Los juegos de sagas `continuity` necesitan `chronoOrder`; los de sagas `anthology` o `independent`, no.
- No añadas adapter de Netlify ni SSR: `astro build` genera `dist/` y Netlify sirve estático.
- Con `<ClientRouter />`, los scripts cliente se inicializan en `astro:page-load`, no en `DOMContentLoaded`.
- No rompas la degradación sin JS: el HTML servido debe seguir mostrando el contenido con etiquetas seguras.
- Cualquier cambio en el esquema debe reflejarse en `src/content.config.ts`, `src/lib/validate.ts` y `docs/modelo-de-datos.md`.
- Las imágenes se referencian desde el frontmatter con rutas relativas a `src/assets/`, por ejemplo `juegos/kh-bbs/cover.jpg`.

## Validación de contenido

`src/lib/validate.ts` se ejecuta en build y comprueba, entre otras cosas:

- Todo juego y personaje referencia una saga existente y su carpeta coincide con esa saga.
- Los juegos tienen `releaseOrder`; los de sagas `continuity` también tienen `chronoOrder`.
- Los juegos con `arc` pertenecen a la saga del arco.
- Los juegos con estado `lanzado` tienen `releaseDate`.
- Los arcos viven en `src/content/sagas/<saga>/arcs/`.
- Las partes viven en `src/content/sagas/<saga>/games/<juego>/parts/`, tienen `safeTitle`, referencian juegos y partes existentes y no repiten `order` dentro del juego.
- `requires` apunta a partes del mismo juego y no hay slugs de parte duplicados dentro de un juego.
- Los personajes tienen al menos un bloque por juego de su saga, y el `revealAfter` de cada bloque apunta a partes de ese juego.
- No hay slugs de juego duplicados en todo el sitio (la URL es `/juegos/<slug>/`).

Si el build falla por una de estas reglas, corrige el contenido; no desactives la validación.
