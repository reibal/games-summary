# Guía de contenido

Cómo añadir sagas, arcos, juegos, partes y personajes sin romper el modelo ni filtrar spoilers.

Antes de empezar, ten claro esto:

- Solo hay dos capas de resumen: el TL;DR del juego y los bloques (partes). No hay una tercera capa de detalle.
- Cada parte asume que ya has jugado esa parte. Solo encontrarás un aviso si la parte aún está bloqueada en tu progreso; el resto se lee sin cartel.
- El progreso es del lector y vive en `localStorage`; no se guarda en el contenido.
- Todo el contenido cuelga de `src/content/sagas/<saga>/`. Los nombres `saga.mdx` y `game.mdx` y las carpetas `arcs`, `games`, `parts` y `characters` son fijos.

```text
src/content/sagas/<saga>/saga.mdx                        la saga
src/content/sagas/<saga>/arcs/<arco>.mdx                 arcos opcionales
src/content/sagas/<saga>/games/<juego>/game.mdx          el juego
src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx partes del juego
src/content/sagas/<saga>/characters/<personaje>.mdx      personajes
```

## Flujo para añadir un juego

1. **Decide la saga.**
   - Con continuidad propia: crea el juego en `src/content/sagas/<saga>/games/<slug>/game.mdx`.
   - Sin continuidad propia: crea una saga `independent` para ese juego. Por ejemplo, un juego como Hollow Knight tendría su saga en `src/content/sagas/hollow-knight/saga.mdx` y su ficha en `src/content/sagas/hollow-knight/games/hollow-knight/game.mdx`.
2. **Comprueba que la saga existe.** Si no, créala primero en `src/content/sagas/<saga>/saga.mdx`.
3. **Crea el juego** con su TL;DR, `saga` y sus metadatos de lanzamiento.
4. **Divide la historia en partes.** Cada parte es un archivo en `src/content/sagas/<saga>/games/<juego>/parts/<slug>.mdx`.
5. **Asigna grupos y orden.** Usa grupos cuando la historia tenga rutas paralelas (por ejemplo, un personaje por ruta).
6. **Añade o actualiza personajes** en `src/content/sagas/<saga>/characters/<personaje>.mdx`.
7. **Valida:** `npm run check` y `npm run build`.
8. **Revisa el resultado** en `/juegos/<juego>/`, en cada parte y en el buscador.

## Plantillas

### Saga

`src/content/sagas/kh/saga.mdx`

```yaml
---
title: "Kingdom Hearts"
type: continuity
description: "Una saga sobre corazones, mundos conectados y el equilibrio entre la luz y la oscuridad."
---

Introducción de la saga. Qué la hace especial y cómo se relacionan sus entregas.
```

`type` solo admite `continuity`, `anthology` o `independent`:

- `continuity`: la historia continúa en más juegos. En la UI se muestra como **Saga en curso**.
- `anthology`: juegos independientes agrupados por marca o colección. En la UI se muestra como **Antología**.
- `independent`: un juego autocontenido con su propia saga. En la UI se muestra como **Saga independiente**.

### Arco

`src/content/sagas/kh/arcs/trilogia-xehanort.mdx`

```yaml
---
title: "Trilogía de Xehanort"
saga: kh
description: "El arco que conecta varias entregas a través de Xehanort."
---

Qué comparten los juegos del arco y por qué se agrupan.
```

La carpeta de la saga debe coincidir con `saga`. El id del arco es `<saga>/<arco>`.

### Juego

`src/content/sagas/kh/games/kh-bbs/game.mdx`

```yaml
---
title: "Kingdom Hearts: Birth by Sleep"
saga: kh
releaseStatus: lanzado
releaseDate: "2010-01-09"
releaseOrder: 6
chronoOrder: 3
tldr: "Tres aprendices de Keyblade descubren que su maestro oculta algo y que la oscuridad no es el único peligro."
---

Introducción del juego: contexto, estructura y qué debe saber el lector antes de abrir las partes.
```

Notas:

- `saga` es obligatoria en todos los juegos y la carpeta de la saga debe coincidir con el id de la saga.
- El slug del juego es el nombre de su carpeta dentro de `games/` y también su URL pública (`/juegos/<slug>/`), así que debe ser único en todo el sitio, no solo dentro de su saga. El archivo se llama siempre `game.mdx`.
- `releaseOrder`: posición por fecha de lanzamiento dentro de la saga. Obligatorio.
- `chronoOrder`: posición cronológica dentro de la saga. Obligatorio solo en sagas de tipo `continuity`.
- Un juego `lanzado` necesita `releaseDate`. Formatos válidos: `"2026"`, `"2026-03"`, `"2026-03-14"`.
- Un juego `anunciado` o `confirmado` puede no tener fecha.
- Un juego independiente usa su propia saga `independent` y no necesita `chronoOrder`.

### Parte

`src/content/sagas/kh/games/kh-bbs/parts/terra-1.mdx`

```yaml
---
game: kh/kh-bbs
group: "Historia de Terra"
order: 1
title: "El examen del Maestro"
safeTitle: "Historia de Terra — Parte 1"
---

Contenido del resumen.
```

Con dependencia explícita:

```yaml
---
game: kh/kh-bbs
group: "Final"
order: 7
title: "El desenlace de los tres caminos"
safeTitle: "Final del juego"
requires: [kh/kh-bbs/terra-2, kh/kh-bbs/ventus-2, kh/kh-bbs/aqua-2]
---
```

Reglas:

- `order` es único dentro del juego y ordena también la navegación anterior/siguiente.
- El slug es el nombre del archivo y debe ser neutro: la URL es `/juegos/<juego>/<slug>/`.
- La primera parte de cada grupo se desbloquea sola.
- El resto depende de la parte anterior del mismo grupo, salvo que uses `requires`.
- `requires` debe apuntar a partes del mismo juego.
- El nombre del grupo es visible aunque sus partes estén bloqueadas: también debe ser seguro.

### Personaje

`src/content/sagas/kh/characters/terra.mdx`

```yaml
---
name: "Terra"
saga: kh
blocks:
  - game: kh/kh-bbs
    description: "Aprendiz del Maestro Eraqus y el mayor del trío. Una o dos frases, tres como mucho."
---
```

`saga` es obligatoria y la carpeta de la saga debe coincidir con su id. Un personaje de un juego independiente usa la saga de ese juego. No añadas `role`: los personajes pueden cambiar de bando o esconder sus intenciones, y etiquetarlos revela información.

El personaje tiene un bloque por juego en el que aparece. La descripción de cada bloque solo tiene que ser segura para ese juego, y no hay cuerpo MDX: la ficha son los bloques.

### Ocultar un personaje que aparece más adelante

Cada bloque se muestra en cuanto hay progreso en su juego: una parte marcada como leída o «Revelar todo» activo. Si la existencia del personaje en ese juego ya es de por sí un spoiler, añade `revealAfter` al bloque:

```yaml
blocks:
  - game: kh/kh-bbs
    description: "Joven portador de la llave espada al servicio del Maestro Xehanort. Cruel y burlón."
    revealAfter: [kh/kh-bbs/terra-6, kh/kh-bbs/ventus-6, kh/kh-bbs/aqua-5]
```

- El bloque no se muestra hasta que **alguna** de esas partes esté marcada como leída, o el juego tenga «Revelar todo» activo.
- Mientras ningún bloque es visible, el personaje sale borroso y sin enlace en listados y buscador, y su ficha muestra un aviso.
- No hay revelado manual: o el progreso lo destapa, o sigue oculto.
- Las partes de `revealAfter` tienen que pertenecer al juego del bloque; si no, el build falla.
- El requisito se indica al lector nombrando solo los juegos, así que no escribas nada del argumento en el nombre ni en la descripción.
- En el buscador hay un único resultado por personaje, juegue en los juegos que juegue.

### Enlazar personajes en un resumen

La forma más sencilla y segura es un enlace Markdown normal:

```mdx
Cuando **Terra** llega al Castillo del Despertar, [Aqua](/personajes/kh/aqua/) aún no sabe lo que ha pasado.
```

El enlace usa la URL pública de la ficha (`/personajes/<saga>/<personaje>/`). No enlaces a un personaje antes de que aparezca en esa parte: el enlace también es una pista.

Si más adelante quieres automatizarlo, se puede añadir un plugin de remark que detecte nombres conocidos y los convierta en enlaces. Para no generar spoilers, conviene que ese plugin trabaje con una lista de personajes permitidos por parte, no con todos los personajes de la saga.

## Reglas de spoilers

Estas reglas son el corazón del proyecto:

1. **`safeTitle` debe ser seguro respecto a su propio contenido.** Si la parte revela una muerte, `safeTitle` no puede mencionarla.
2. **El nombre del grupo también se ve antes de desbloquear.** No uses grupos como "La muerte de X".
3. **Los slugs son visibles en la URL.** Usa `terra-1`, `parte-2`, `final`; nunca `muere-aqua`.
4. **El título real (`title`) solo aparece al completar la parte.** Puede ser más descriptivo, pero sigue siendo un título, no un resumen.
5. **El `<title>` de la página usa `safeTitle`.** No lo cambies a `title`.
6. **No indexar partes en el buscador.** El índice solo incluye juegos, sagas y personajes.
7. **El TL;DR no debe reventar el final.** Es una promesa de lo que trata el juego, no el desenlace.
8. **Un personaje que no debe existir todavía lleva `revealAfter` en su bloque.** Si su sola presencia en un listado ya destapa algo, ocúltalo con las partes donde aparece por primera vez en ese juego.
9. **Cada parte cuenta lo que el jugador sabe llegado a ese punto de su ruta**, no toda la verdad canónica. Retcons, entrevistas y aclaraciones posteriores del creador no entran en las partes, ni siquiera como guiño. Si una acción se percibe distinta de como es, narra la percepción del jugador.

## Estilo de los resúmenes

- Español de España, tono directo y adulto. Sin humor forzado ni relleno.
- Prioriza lo que importa: motivaciones, giros, decisiones y consecuencias.
- No resumas cada nivel, jefe o mecánica. Si algo no cambia la historia, no va.
- Cada parte debería ocupar entre 3 y 6 párrafos cortos. Si necesita más, probablemente sean dos partes.
- Usa negritas para nombres y conceptos clave, no para frases enteras.
- Puedes cerrar con un bloque `> **Punto clave:** ...` cuando ayude a fijar la idea principal.
- No uses imágenes con spoilers en el TL;DR ni en partes bloqueadas.
- Evita "como todos sabemos" y explicaciones meta sobre el propio resumen.

## Imágenes

Las imágenes viven en `src/assets/` y se referencian desde el frontmatter con rutas relativas a esa carpeta:

```yaml
cover: juegos/kh-bbs/cover.jpg
portrait: characters/kh/terra.jpg
```

En el cuerpo MDX puedes usar el componente `Figure`:

```mdx
import Figure from '../../../../../../components/Figure.astro';

<Figure
  src="juegos/kh-bbs/capturas/terra-01.jpg"
  alt="Terra frente al Castillo del Despertar"
  caption="El punto de partida de su historia."
/>
```

Ajusta la profundidad del import según la ubicación del archivo:

- `src/content/sagas/<saga>/saga.mdx` → `../../../components/Figure.astro`
- `src/content/sagas/<saga>/arcs/<arco>.mdx` → `../../../../components/Figure.astro`
- `src/content/sagas/<saga>/games/<juego>/game.mdx` → `../../../../../components/Figure.astro`
- `src/content/sagas/<saga>/games/<juego>/parts/<parte>.mdx` → `../../../../../../components/Figure.astro`
- `src/content/sagas/<saga>/characters/<personaje>.mdx` → `../../../../components/Figure.astro`

Si la ruta no existe, el build falla. Es intencionado.

## Ejemplo completo: Kingdom Hearts: Birth by Sleep

Estructura:

```text
src/content/sagas/kh/games/kh-bbs/game.mdx
src/content/sagas/kh/games/kh-bbs/parts/terra-1.mdx
src/content/sagas/kh/games/kh-bbs/parts/terra-2.mdx
src/content/sagas/kh/games/kh-bbs/parts/ventus-1.mdx
src/content/sagas/kh/games/kh-bbs/parts/ventus-2.mdx
src/content/sagas/kh/games/kh-bbs/parts/aqua-1.mdx
src/content/sagas/kh/games/kh-bbs/parts/aqua-2.mdx
src/content/sagas/kh/games/kh-bbs/parts/final.mdx
src/content/sagas/kh/characters/terra.mdx
src/content/sagas/kh/characters/ventus.mdx
src/content/sagas/kh/characters/aqua.mdx
src/content/sagas/kh/characters/xehanort.mdx
```

Gating esperado:

- Al abrir el hub, solo la primera parte de cada ruta está desbloqueada.
- Marcar Terra 1 desbloquea Terra 2, sin tocar Ventus ni Aqua.
- Marcar las tres últimas partes desbloquea el Final.
- "Revelar todo" muestra todos los títulos y contenidos.
- "Reiniciar progreso" vuelve al estado inicial.

## Checklist antes de terminar

- [ ] `npm run check` sin errores.
- [ ] `npm run build` sin errores.
- [ ] Todo juego y personaje tiene `saga` y la carpeta de la saga coincide con ella.
- [ ] Los archivos siguen la estructura fija: `saga.mdx`, `games/<juego>/game.mdx`, `games/<juego>/parts/`, `arcs/`, `characters/`.
- [ ] Ningún slug de juego se repite: la URL es `/juegos/<slug>/` y debe ser única.
- [ ] `releaseOrder` existe en todos los juegos; `chronoOrder` existe en sagas de continuidad.
- [ ] `releaseDate` existe si el estado es `lanzado`.
- [ ] Cada parte tiene `safeTitle` seguro y un slug neutro.
- [ ] Los grupos no revelan eventos.
- [ ] `requires` apunta a partes del mismo juego y solo se usa cuando la dependencia no es la anterior del grupo.
- [ ] Las partes están en `parts/` dentro de la carpeta de su juego y no hay `order` duplicado dentro del juego.
- [ ] El personaje tiene un bloque por juego en el que aparece, con descripción segura para ese juego.
- [ ] Si un bloque lleva `revealAfter`, sus partes existen y son de ese mismo juego.
- [ ] Cada parte solo usa lo que el jugador conoce en ese momento de su ruta: sin retcons, sin datos de otras rutas y sin guiños al futuro.
- [ ] El buscador no muestra partes.
- [ ] La página de cada parte tiene URL propia y `<title>` seguro.
- [ ] Las sagas están en `/sagas/<saga>/` y los juegos y partes en `/juegos/<juego>/...`.
