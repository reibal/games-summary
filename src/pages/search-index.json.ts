import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { revealHint } from '../lib/format';
import { characterUrl, gameUrl, sagaUrl } from '../lib/urls';

export const GET: APIRoute = async () => {
  const [games, sagas, characters] = await Promise.all([
    getCollection('games'),
    getCollection('sagas'),
    getCollection('characters'),
  ]);

  const sagaById = new Map(sagas.map((saga) => [saga.id, saga]));
  const sagaTitle = (id: string): string => sagaById.get(id)?.data.title ?? id;
  const gameById = new Map(games.map((game) => [game.id, game]));

  const items = [
    ...games.map((game) => ({
      type: 'juego',
      title: game.data.title,
      subtitle: game.data.tldr,
      url: gameUrl(game),
    })),
    ...sagas
      .filter((saga) => saga.data.type !== 'independent')
      .map((saga) => ({
        type: 'saga',
        title: saga.data.title,
        subtitle: saga.data.description,
        url: sagaUrl(saga),
      })),
    ...characters.map((character) => {
      const blocks = character.data.blocks.map((block) => ({
        game: block.game.id,
        revealAfter: (block.revealAfter ?? []).map((part) => part.id),
      }));

      return {
        type: 'personaje',
        title: character.data.name,
        subtitle: sagaTitle(character.data.saga.id),
        url: characterUrl(character),
        // El cliente decide qué bloques son visibles según el progreso.
        blocks,
        hint: revealHint(
          character.data.blocks.map(
            (block) => gameById.get(block.game.id)?.data.title ?? block.game.id,
          ),
        ),
      };
    }),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
