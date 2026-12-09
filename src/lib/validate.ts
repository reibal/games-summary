import { getCollection } from 'astro:content';

let validation: Promise<void> | null = null;

export function validateContent(): Promise<void> {
  validation ??= runValidation();
  return validation;
}

async function runValidation(): Promise<void> {
  const [sagas, games, arcs, parts, characters] = await Promise.all([
    getCollection('sagas'),
    getCollection('games'),
    getCollection('arcs'),
    getCollection('parts'),
    getCollection('characters'),
  ]);

  const sagaById = new Map(sagas.map((saga) => [saga.id, saga]));
  const sagaIds = new Set(sagaById.keys());
  const gameIds = new Set(games.map((game) => game.id));
  const arcById = new Map(arcs.map((arc) => [arc.id, arc]));
  const partById = new Map(parts.map((part) => [part.id, part]));

  const gameSlugs = new Map<string, string>();
  const gameById = new Map(games.map((game) => [game.id, game]));

  for (const game of games) {
    const folder = game.id.split('/')[0];
    const slug = game.id.split('/').pop() ?? game.id;
    const sagaId = game.data.saga.id;
    const saga = sagaById.get(sagaId);

    if (!saga) {
      throw new Error(
        `El juego "${game.id}" referencia una saga inexistente: "${sagaId}".`,
      );
    }

    if (folder !== sagaId) {
      throw new Error(
        `El juego "${game.id}" está en la carpeta "${folder}" pero su saga es "${sagaId}".`,
      );
    }

    if (game.data.releaseOrder == null) {
      throw new Error(`El juego "${game.id}" necesita releaseOrder.`);
    }

    if (saga.data.type === 'continuity' && game.data.chronoOrder == null) {
      throw new Error(
        `El juego "${game.id}" necesita chronoOrder porque su saga es de tipo continuity.`,
      );
    }

    if (game.data.arc) {
      const arc = arcById.get(game.data.arc.id);
      if (!arc) {
        throw new Error(`El juego "${game.id}" referencia un arc inexistente.`);
      }
      if (arc.data.saga.id !== sagaId) {
        throw new Error(
          `El arc "${arc.id}" no pertenece a la saga "${sagaId}".`,
        );
      }
    }

    if (game.data.releaseStatus === 'lanzado' && !game.data.releaseDate) {
      throw new Error(`El juego lanzado "${game.id}" necesita releaseDate.`);
    }

    const previous = gameSlugs.get(slug);
    if (previous) {
      throw new Error(
        `Slug de juego duplicado: "${previous}" y "${game.id}" usan "${slug}". La URL de un juego es /juegos/${slug}/ y debe ser única.`,
      );
    }
    gameSlugs.set(slug, game.id);
  }

  for (const arc of arcs) {
    const folder = arc.id.split('/')[0];

    if (!sagaIds.has(arc.data.saga.id)) {
      throw new Error(
        `El arc "${arc.id}" referencia una saga inexistente: "${arc.data.saga.id}".`,
      );
    }

    if (folder !== arc.data.saga.id) {
      throw new Error(
        `El arc "${arc.id}" está en la carpeta "${folder}" pero su saga es "${arc.data.saga.id}".`,
      );
    }
  }

  const partSlugs = new Map<string, string>();
  const partOrders = new Map<string, Map<number, string>>();

  for (const part of parts) {
    if (!gameIds.has(part.data.game.id)) {
      throw new Error(
        `La parte "${part.id}" referencia un juego inexistente.`,
      );
    }

    const folder = part.id.split('/').slice(0, -1).join('/');
    if (folder !== part.data.game.id) {
      throw new Error(
        `La parte "${part.id}" está en la carpeta "${folder}" pero su juego es "${part.data.game.id}".`,
      );
    }

    for (const requirement of part.data.requires) {
      const requiredPart = partById.get(requirement.id);
      if (!requiredPart) {
        throw new Error(
          `La parte "${part.id}" requiere una parte inexistente: "${requirement.id}".`,
        );
      }
      if (requiredPart.data.game.id !== part.data.game.id) {
        throw new Error(
          `La parte "${part.id}" requiere "${requirement.id}", que pertenece a otro juego.`,
        );
      }
    }

    const key = `${part.data.game.id}::${part.id.split('/').pop()}`;
    const previous = partSlugs.get(key);
    if (previous) {
      throw new Error(
        `Slug de parte duplicado en "${part.data.game.id}": "${previous}" y "${part.id}".`,
      );
    }
    partSlugs.set(key, part.id);

    const orders = partOrders.get(part.data.game.id) ?? new Map<number, string>();
    const previousOrder = orders.get(part.data.order);
    if (previousOrder) {
      throw new Error(
        `Order duplicado en "${part.data.game.id}": "${previousOrder}" y "${part.id}" usan ${part.data.order}.`,
      );
    }
    orders.set(part.data.order, part.id);
    partOrders.set(part.data.game.id, orders);
  }

  for (const character of characters) {
    const folder = character.id.split('/')[0];
    const sagaId = character.data.saga.id;

    if (!sagaIds.has(sagaId)) {
      throw new Error(
        `El personaje "${character.id}" referencia una saga inexistente: "${sagaId}".`,
      );
    }

    if (folder !== sagaId) {
      throw new Error(
        `El personaje "${character.id}" está en la carpeta "${folder}" pero su saga es "${sagaId}".`,
      );
    }

    for (const block of character.data.blocks) {
      const game = gameById.get(block.game.id);
      if (!game) {
        throw new Error(
          `El personaje "${character.id}" tiene un bloque del juego inexistente: "${block.game.id}".`,
        );
      }

      if (game.data.saga.id !== sagaId) {
        throw new Error(
          `El bloque de "${block.game.id}" del personaje "${character.id}" pertenece a la saga "${game.data.saga.id}", no a "${sagaId}".`,
        );
      }

      for (const requirement of block.revealAfter ?? []) {
        const part = partById.get(requirement.id);
        if (!part) {
          throw new Error(
            `El bloque de "${block.game.id}" del personaje "${character.id}" tiene un revealAfter que apunta a una parte inexistente: "${requirement.id}".`,
          );
        }

        if (part.data.game.id !== block.game.id) {
          throw new Error(
            `El bloque de "${block.game.id}" del personaje "${character.id}" se revela con "${requirement.id}", que pertenece al juego "${part.data.game.id}".`,
          );
        }
      }
    }
  }
}
