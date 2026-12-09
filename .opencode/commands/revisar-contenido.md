---
description: Validar contenido, spoilers y build
---

Revisa el contenido del proyecto $ARGUMENTS y comprueba:

1. `npm run check` y `npm run build` terminan sin errores.
2. Ningún `safeTitle`, nombre de grupo o slug de parte revela eventos del argumento.
3. El `<title>` de cada página de parte usa `safeTitle`.
4. `requires` apunta a partes existentes del mismo juego, no hay `order` duplicado y el gating por grupos es correcto.
5. El índice de búsqueda no contiene partes ni sus títulos reales.
6. Las sagas están en `/sagas/<saga>/` y los juegos y partes en `/juegos/<juego>/...`; los slugs de juego no se repiten.
7. Todo juego y personaje tiene `saga`, su carpeta coincide con ella y los juegos `lanzado` tienen `releaseDate`.
8. Ningún personaje tiene `role` ni una ficha que revele acontecimientos.
9. Los personajes solo se muestran con progreso en su juego; los bloques con `revealAfter` esperan además a sus partes, y ningún texto ni enlace les destapa antes de la parte que confirma su nombre en esa historia.
10. Las imágenes referenciadas existen en `src/assets/`.

Corrige lo que encuentres y explica los cambios. No desactives la validación para que el build pase.
