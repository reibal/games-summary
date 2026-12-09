---
name: investigar-juego
description: Buscar y verificar la historia de un videojuego (rutas, orden de mundos, puntos de revelado, nombres oficiales en español) antes de escribir su contenido en games-summary.
---

# Skill: investigar juego

Metodología para investigar un juego antes de darlo de alta. Las reglas del contenido en sí (frontmatter, gating, anti-spoilers) están en la skill `escribir-resumen`; esta skill cubre solo la búsqueda y verificación de datos.

## Fase 0: decisiones antes de investigar

Cierra con el usuario las decisiones estructurales antes de gastar tokens en búsquedas:

- Qué se borra o mantiene si la saga o el juego ya existen.
- Si hay episodios finales/secretos y si se incluyen como partes.
- Formato de `safeTitle` y `title` (por ejemplo, «Personaje - Mundo» y «Personaje - Mundo: Suceso»).
- Cómo se tratan los cierres de cada ruta (última parte de la historia vs. parte común).

Estas decisiones cambian el número de partes, los grupos y el gating: sin ellas, cualquier investigación se queda a medias.

## Fase 1: hechos estructurales

Datos que hay que fijar **antes** de escribir una sola parte, con fuente detrás:

1. Rutas o historias del juego y mundos visitados por cada una, **en orden**.
2. Episodios finales/secretos y sus requisitos de desbloqueo.
3. Puntos de revelado: en qué parte exacta se confirma el nombre o la presencia de cada personaje spoiler. Si aparece en varias historias, un punto por historia donde aparezca: todos van juntos en el `revealAfter` del bloque de ese juego.
4. Terminología oficial en español: mundos, personajes, enemigos, armas y conceptos de la saga.
5. Fecha y estado de lanzamiento, y su posición de lanzamiento y cronológica en la saga.

## Fase 2: fuentes que funcionaron

- **GameFAQs**: los índices de los walkthroughs dan la ruta exacta por personaje, capítulo a capítulo. Busca `gamefaqs <juego> walkthrough "<inicial> - <primer mundo>"`. La lista «Story» de los informes/diario del juego da el orden canónico, incluidas segundas visitas y mundos que se abren en paralelo.
- **Fandom wiki en inglés**: la página del juego resume el argumento macro; las páginas de villanos describen sus encuentros **por escenario**, que es justo lo que necesitas para decidir `revealAfter`; las páginas de mundos tienen secciones por historia.
- **Fandom wiki en español** (`...fandom.com/es/wiki/<juego>`): terminología oficial en español y su tabla de «Mundos» con los personajes de cada uno. Úsala para no inventar traducciones (en Kingdom Hearts, «llave espada», nunca «keyblade»).
- **Gaming Stack Exchange**: cronologías y órdenes de visita contrastados con el diario del juego.
- **Vídeos de recapitulación con transcripción**: buenos para confirmar el hilo causal entre escenas.

Advertencias:

- Los blogs con cronologías muy detalladas y tono seguro pueden ser texto generado y contradecir al juego (invertían órdenes de visita confirmados por dos fuentes más). **Cruza siempre dos fuentes para cada hecho estructural.**
- Las páginas de Fandom son enormes: `webfetch` las trunca y guarda el resto en un archivo local. Grepea ese archivo en lugar de volver a pedir la página.
- Muchos índices y listas aparecen completos en los resultados de `websearch`: prefíerelos antes de abrir páginas.

## Fase 3: disciplina de tokens

- Dos a cuatro `webfetch` por juego deberían bastar: página del juego, página del personaje spoiler y wiki en español. Si necesitas más, replantéate la búsqueda.
- Los datos que no consigas confirmar **no se inventan**: se escriben de forma genérica o se preguntan al usuario. Los mundos de relleno se resumen breves y neutros, sin detalles falsos.
- Si te atascas, para y pregunta al usuario antes de seguir quemando tokens.

## Fase 4: del dato al contenido

- Para mundos que se abren en paralelo, usa el orden del diario del juego; si hay niveles recomendados por zona y los tienes, úsalos para ordenar.
- Cada ficha de personaje se escribe con un bloque por juego: aprovecha para dar descripciones específicas y seguras **de ese juego**, en lugar de una genérica válida para toda la saga.
- El canon verificado no equivale a contenido publicable: cada parte solo narra lo que el jugador conoce en ese punto de su ruta. Retcons, entrevistas y aclaraciones del creador son material de fondo, no de las partes (la respuesta «oficial» de una escena puede llegar años después y no coincidir con lo que el jugador vio).
- En las partes anteriores al revelado, el personaje spoiler se nombra con una descripción neutra («el chico enmascarado») y **sin enlace a su ficha**. El enlace aparece desde la parte que confirma su nombre en esa historia.
- `game.mdx` y `saga.mdx` no mencionan ni enlazan personajes con bloques ocultos.
- Verifica en `dist/`: estados iniciales del hub, `requires` de los finales, los bloques y su `revealAfter` en el índice de búsqueda, y que ningún enlace destape a un personaje antes de su parte de revelado.
