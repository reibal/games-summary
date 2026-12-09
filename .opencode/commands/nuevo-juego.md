---
description: Crear un juego completo con sus partes y personajes
---

Crea o completa el contenido del juego: $ARGUMENTS

Antes de escribir, carga las skills `escribir-resumen` (reglas del contenido) e `investigar-juego` (búsqueda y verificación de la historia) y sigue sus flujos. Después:

1. Inspecciona `src/content/` para ver si la saga, el arco y el juego ya existen.
2. Si falta información imprescindible (saga —propia si el juego es independiente—, estado y fecha de lanzamiento, división en partes, personajes con un bloque por juego), pregúntala antes de inventarla.
3. Crea o actualiza los archivos MDX necesarios con frontmatter válido.
4. Usa slugs neutros y `safeTitle` seguros.
5. Ejecuta `npm run check` y `npm run build`.
6. Resume los archivos creados, los grupos de partes y el gating resultante.
