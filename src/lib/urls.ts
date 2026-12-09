import type { CollectionEntry } from 'astro:content';

export function lastSegment(id: string): string {
  return id.split('/').pop() ?? id;
}

export function sagaUrl(saga: CollectionEntry<'sagas'>): string {
  return `/sagas/${saga.id}/`;
}

export function gameSlug(game: CollectionEntry<'games'>): string {
  return lastSegment(game.id);
}

export function gameUrl(game: CollectionEntry<'games'>): string {
  return `/juegos/${gameSlug(game)}/`;
}

export function partUrl(
  part: CollectionEntry<'parts'>,
  game: CollectionEntry<'games'>,
): string {
  return `/juegos/${gameSlug(game)}/${lastSegment(part.id)}/`;
}

export function characterUrl(character: CollectionEntry<'characters'>): string {
  return `/personajes/${character.id}/`;
}

export function arcUrl(arc: CollectionEntry<'arcs'>): string {
  return `/arcos/${arc.id}/`;
}
