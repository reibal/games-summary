import { getCollection, type CollectionEntry } from 'astro:content';

export async function getGameParts(
  gameId: string,
): Promise<CollectionEntry<'parts'>[]> {
  const parts = await getCollection('parts', (part) => part.data.game.id === gameId);
  return parts.sort((a, b) => a.data.order - b.data.order);
}

export async function getGameCharacters(
  gameId: string,
): Promise<CollectionEntry<'characters'>[]> {
  const characters = await getCollection('characters', (character) =>
    character.data.blocks.some((block) => block.game.id === gameId),
  );
  return characters.sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getSagaGames(
  sagaId: string,
): Promise<CollectionEntry<'games'>[]> {
  return getCollection('games', (game) => game.data.saga.id === sagaId);
}

export function groupParts(parts: CollectionEntry<'parts'>[]) {
  const groups = new Map<string, CollectionEntry<'parts'>[]>();

  for (const part of parts) {
    const group = part.data.group;
    const items = groups.get(group) ?? [];
    items.push(part);
    groups.set(group, items);
  }

  return [...groups.entries()]
    .map(([name, items]) => ({
      name,
      items: items.sort((a, b) => a.data.order - b.data.order),
      order: Math.min(...items.map((part) => part.data.order)),
    }))
    .sort((a, b) => a.order - b.order);
}

export function sortByRelease(games: CollectionEntry<'games'>[]) {
  return [...games].sort((a, b) => a.data.releaseOrder - b.data.releaseOrder);
}

export function sortByChrono(games: CollectionEntry<'games'>[]) {
  return [...games].sort(
    (a, b) => (a.data.chronoOrder ?? 0) - (b.data.chronoOrder ?? 0),
  );
}

/**
 * Orden cronológico para listados sin selector. Usa `chronoOrder` y, en sagas
 * sin cronología compartida (antologías e independientes), cae a `releaseOrder`.
 */
export function sortByChronology(games: CollectionEntry<'games'>[]) {
  return [...games].sort(
    (a, b) =>
      (a.data.chronoOrder ?? a.data.releaseOrder) -
      (b.data.chronoOrder ?? b.data.releaseOrder),
  );
}
