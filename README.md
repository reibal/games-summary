# Games Summary

Web estática en español con resúmenes de videojuegos por bloques y revelado progresivo para evitar spoilers. Buscador de juegos, sagas y personajes, sagas con arcos opcionales y progreso guardado en `localStorage`.

Todo juego y todo personaje pertenece a una saga. Los juegos sin continuidad propia crean su propia saga `independent`, aunque de momento solo exista ese juego.

## Stack

- [Astro](https://astro.build/) con salida estática.
- Tailwind CSS 4.
- MDX + Content Layer.
- `astro:assets` y `astro:transitions`.
- Fuse.js para búsqueda en cliente.

## Desarrollo

```bash
npm install
npm run dev
```

Comprobaciones antes de publicar:

```bash
npm run check
npm run build
```

El build genera `dist/`.

## Contenido

Todo el contenido cuelga de `src/content/sagas/<saga>/`:

- `saga.mdx`: la saga.
- `arcs/`: arcos opcionales de la saga.
- `games/<juego>/game.mdx`: el juego.
- `games/<juego>/parts/`: partes del juego.
- `characters/`: personajes de la saga.
- `src/assets/`: imágenes.

Los ids los generan los loaders de `src/content.config.ts` a partir de la ruta, sin los segmentos intermedios: `src/content/sagas/kh/games/kh-bbs/game.mdx` → `kh/kh-bbs`.

Las sagas viven en `/sagas/<saga>/`. Los juegos y sus partes, en `/juegos/<juego>/...`, sin la saga en la URL; por eso el slug del juego es único en todo el sitio.

Los personajes son fichas con un bloque por juego: una imagen y una descripción breve, específica y segura para ese juego. No llevan rol ni detalles que puedan revelar acontecimientos.

Antes de crear contenido, carga la skill `escribir-resumen` o lee `docs/guia-de-contenido.md`. El modelo de datos está en `docs/modelo-de-datos.md`.

## Etiquetas de saga

- `type: continuity` → **Saga en curso** (historia compartida que sigue avanzando).
- `type: anthology` → **Antología** (juegos independientes agrupados).
- `type: independent` → **Saga independiente** (un juego autocontenido con su propia saga).

El listado `/sagas/` solo muestra sagas de continuidad y antologías. Las sagas independientes se alcanzan desde la ficha de su juego y no aparecen como saga suelta.

## Cómo funciona el gating

Cada juego tiene partes agrupadas. La primera parte de cada grupo está disponible; el resto depende de la parte anterior del grupo o de las dependencias explícitas (`requires`). Los títulos reales solo aparecen cuando el lector marca la parte como completada. Todo el progreso vive en el navegador.

Un personaje tiene un bloque por juego, con descripción propia para ese juego. Los bloques solo se muestran cuando hay progreso en su juego, con el enlace desactivado y el requisito indicado mientras tanto, y un bloque con `revealAfter` no aparece antes de que alguna de esas partes esté leída. No hay revelado manual.

## Despliegue

Pensado para Netlify con integración de Git:

- Build command: `npm run build`
- Publish directory: `dist`

No hay adapter de Astro ni backend. `public/_redirects` mantiene vivas las URLs antiguas de juegos y partes: `/sagas/<saga>/<juego>/...` redirige a `/juegos/<juego>/...`.
