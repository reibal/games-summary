# Plantillas de frontmatter

Todo el contenido cuelga de `src/content/sagas/<saga>/`. Los nombres `saga.mdx` y `game.mdx` y las carpetas `arcs`, `games`, `parts` y `characters` son fijos.

## Saga

`src/content/sagas/<saga>/saga.mdx`

```yaml
---
title: "Nombre de la saga"
type: continuity # continuity = «Saga en curso» | anthology = «Antología» | independent = «Saga independiente»
description: "Una frase que explique qué comparten sus juegos."
---
```

## Arco

`src/content/sagas/<saga>/arcs/<arco>.mdx`

```yaml
---
title: "Nombre del arco"
saga: kh
description: "Qué conecta a los juegos del arco."
---
```

## Juego con saga

`src/content/sagas/<saga>/games/<juego>/game.mdx`

```yaml
---
title: "Nombre del juego"
saga: kh
releaseStatus: lanzado
releaseDate: "2010-01-09"
releaseOrder: 1
chronoOrder: 1
chronoNote: "Aclaración opcional sobre el orden cronológico."
tldr: "Una o dos frases que resuman el juego sin reventar el final."
---
```

## Juego independiente

Crea una saga `independent` para el juego.

`src/content/sagas/hollow-knight/saga.mdx`

```yaml
---
title: "Hollow Knight"
type: independent
description: "Juego independiente de exploración y combate."
---
```

`src/content/sagas/hollow-knight/games/hollow-knight/game.mdx`

```yaml
---
title: "Hollow Knight"
saga: hollow-knight
releaseStatus: lanzado
releaseDate: "2017-02-24"
releaseOrder: 1
tldr: "Una o dos frases que resuman el juego sin reventar el final."
---
```

Los juegos de sagas `independent` no necesitan `chronoOrder`.

## Parte

`src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx`

```yaml
---
game: kh/kh-bbs
group: "Historia de Terra"
order: 1
title: "Título real, visible al completar"
safeTitle: "Historia de Terra — Parte 1"
---
```

## Parte con dependencias explícitas

`src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx`

```yaml
---
game: kh/kh-bbs
group: "Final"
order: 7
title: "Título real del final"
safeTitle: "Final del juego"
requires: [kh/kh-bbs/terra-2, kh/kh-bbs/ventus-2, kh/kh-bbs/aqua-2]
---
```

## Personaje

`src/content/sagas/<saga>/characters/<personaje>.mdx`

```yaml
---
name: "Nombre del personaje"
saga: kh
blocks:
  - game: kh/kh-bbs
    description: "Una o dos frases seguras para ese juego, tres como mucho."
---
```

No añadas `role`. No hay cuerpo MDX: la ficha son los bloques, uno por juego en el que aparece. Si solo aparece en un juego independiente, usa la saga de ese juego.

## Personaje con bloque oculto

`src/content/sagas/<saga>/characters/<personaje>.mdx`

```yaml
---
name: "Vanitas"
saga: kh
blocks:
  - game: kh/kh-bbs
    description: "Joven portador de la llave espada al servicio del Maestro Xehanort. Cruel y burlón."
    revealAfter: [kh/kh-bbs/terra-6, kh/kh-bbs/ventus-6, kh/kh-bbs/aqua-5]
---
```

El bloque no se muestra hasta que alguna de esas partes esté marcada como leída, o el juego tenga «Revelar todo» activo. Las partes deben pertenecer al juego del bloque.

## Figura en MDX

```mdx
import Figure from '../../../../../../components/Figure.astro';

<Figure
  src="juegos/kh-bbs/capturas/terra-01.jpg"
  alt="Descripción de la imagen"
  caption="Pie de foto opcional."
/>
```

Profundidad del import:

| Archivo | Import |
|---|---|
| `sagas/<saga>/saga.mdx` | `../../../components/Figure.astro` |
| `sagas/<saga>/arcs/<arco>.mdx` | `../../../../components/Figure.astro` |
| `sagas/<saga>/games/<juego>/game.mdx` | `../../../../../components/Figure.astro` |
| `sagas/<saga>/games/<juego>/parts/<parte>.mdx` | `../../../../../../components/Figure.astro` |
| `sagas/<saga>/characters/<personaje>.mdx` | `../../../../components/Figure.astro` |
