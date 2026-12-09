import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Todo el contenido cuelga de `src/content/sagas/<saga>/`:
 *
 *   saga.mdx                         -> id `<saga>`
 *   arcs/<arco>.mdx                  -> id `<saga>/<arco>`
 *   games/<juego>/game.mdx           -> id `<saga>/<juego>`
 *   games/<juego>/parts/<parte>.mdx  -> id `<saga>/<juego>/<parte>`
 *   characters/<personaje>.mdx       -> id `<saga>/<personaje>`
 *
 * Los ids no incluyen los segmentos intermedios (`arcs`, `games`, `parts`,
 * `characters`) ni el nombre de archivo fijo, para que las referencias del
 * frontmatter sigan siendo `saga: kh`, `game: kh/kh-bbs`, etc.
 */
const CONTENT_BASE = './src/content/sagas';

/** Normaliza separadores: tinyglobby puede devolver rutas con `\` en Windows. */
function normalize(entry: string): string {
  return entry.replace(/\\/g, '/');
}

function matchOrThrow(entry: string, pattern: RegExp, label: string): RegExpMatchArray {
  const match = normalize(entry).match(pattern);
  if (!match) {
    throw new Error(`Ruta de ${label} no reconocida: "${entry}"`);
  }
  return match;
}

const sagas = defineCollection({
  loader: glob({
    pattern: '*/saga.mdx',
    base: CONTENT_BASE,
    generateId: ({ entry }) => matchOrThrow(entry, /^([^/]+)\/saga\.mdx$/, 'saga')[1],
  }),
  schema: z.object({
    title: z.string(),
    type: z.enum(['continuity', 'anthology', 'independent']),
    description: z.string(),
    cover: z.string().optional(),
  }),
});

const arcs = defineCollection({
  loader: glob({
    pattern: '*/arcs/*.mdx',
    base: CONTENT_BASE,
    generateId: ({ entry }) => {
      const [, saga, arc] = matchOrThrow(entry, /^([^/]+)\/arcs\/([^/]+)\.mdx$/, 'arco');
      return `${saga}/${arc}`;
    },
  }),
  schema: z.object({
    title: z.string(),
    saga: reference('sagas'),
    description: z.string().optional(),
  }),
});

const games = defineCollection({
  loader: glob({
    pattern: '*/games/*/game.mdx',
    base: CONTENT_BASE,
    generateId: ({ entry }) => {
      const [, saga, game] = matchOrThrow(
        entry,
        /^([^/]+)\/games\/([^/]+)\/game\.mdx$/,
        'juego',
      );
      return `${saga}/${game}`;
    },
  }),
  schema: z.object({
    title: z.string(),
    saga: reference('sagas'),
    arc: reference('arcs').optional(),
    releaseStatus: z.enum([
      'anunciado',
      'confirmado',
      'lanzado',
      'cancelado',
      'descontinuado',
    ]),
    releaseDate: z.string().optional(),
    releaseOrder: z.number(),
    chronoOrder: z.number().optional(),
    chronoNote: z.string().optional(),
    cover: z.string().optional(),
    tldr: z.string(),
  }),
});

const parts = defineCollection({
  loader: glob({
    pattern: '*/games/*/parts/*.mdx',
    base: CONTENT_BASE,
    generateId: ({ entry }) => {
      const [, saga, game, part] = matchOrThrow(
        entry,
        /^([^/]+)\/games\/([^/]+)\/parts\/([^/]+)\.mdx$/,
        'parte',
      );
      return `${saga}/${game}/${part}`;
    },
  }),
  schema: z.object({
    game: reference('games'),
    group: z.string().default('General'),
    order: z.number(),
    title: z.string(),
    safeTitle: z.string(),
    requires: z.array(reference('parts')).default([]),
  }),
});

const characters = defineCollection({
  loader: glob({
    pattern: '*/characters/*.mdx',
    base: CONTENT_BASE,
    generateId: ({ entry }) => {
      const [, saga, character] = matchOrThrow(
        entry,
        /^([^/]+)\/characters\/([^/]+)\.mdx$/,
        'personaje',
      );
      return `${saga}/${character}`;
    },
  }),
  schema: z.object({
    name: z.string(),
    saga: reference('sagas'),
    portrait: z.string().optional(),
    /**
     * Un bloque por juego en el que aparece el personaje. La descripción solo
     * tiene que ser segura para ese juego. El bloque se muestra cuando hay
     * progreso en su juego, y con `revealAfter` no antes de que alguna de
     * esas partes esté marcada como leída (o «Revelar todo» activo).
     */
    blocks: z
      .array(
        z.object({
          game: reference('games'),
          description: z.string(),
          revealAfter: z.array(reference('parts')).optional(),
        }),
      )
      .min(1),
  }),
});

export const collections = { sagas, arcs, games, parts, characters };
