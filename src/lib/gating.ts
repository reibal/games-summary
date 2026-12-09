export type GameProgress = {
  seen: string[];
  revealed: string[];
  revealAll: boolean;
};

export type PartMeta = {
  id: string;
  title: string;
  safeTitle: string;
  group: string;
  order: number;
  requires: string[];
  url?: string;
};

export type PartState = 'locked' | 'unlocked' | 'completed';

/** Evento que se emite cuando cambia el progreso, para refrescar vistas dependientes. */
export const PROGRESS_EVENT = 'games-summary:progress';

export function effectiveRequires(part: PartMeta, allParts: PartMeta[]): string[] {
  if (part.requires.length > 0) return part.requires;

  const siblings = allParts
    .filter((p) => p.group === part.group)
    .sort((a, b) => a.order - b.order);

  const index = siblings.findIndex((p) => p.id === part.id);
  return index <= 0 ? [] : [siblings[index - 1].id];
}

export function partState(
  part: PartMeta,
  allParts: PartMeta[],
  progress: GameProgress,
): PartState {
  if (progress.seen.includes(part.id)) return 'completed';
  if (progress.revealAll) return 'unlocked';
  if (progress.revealed.includes(part.id)) return 'unlocked';

  const requires = effectiveRequires(part, allParts);
  return requires.every((id) => progress.seen.includes(id)) ? 'unlocked' : 'locked';
}

export type CharacterBlockMeta = {
  gameId: string;
  revealAfter: string[];
};

/**
 * Un bloque de personaje se muestra cuando hay progreso en su juego (alguna
 * parte marcada o «Revelar todo») y, si declara partes, cuando alguna de ellas
 * está leída.
 */
export function blockVisible(
  block: CharacterBlockMeta,
  getProgressForGame: (gameId: string) => GameProgress,
): boolean {
  const progress = getProgressForGame(block.gameId);

  if (!progress.revealAll && progress.seen.length === 0) return false;
  if (block.revealAfter.length === 0) return true;

  return (
    progress.revealAll || block.revealAfter.some((id) => progress.seen.includes(id))
  );
}

/** Un personaje se muestra cuando al menos uno de sus bloques es visible. */
export function characterVisible(
  blocks: CharacterBlockMeta[],
  getProgressForGame: (gameId: string) => GameProgress,
): boolean {
  return blocks.some((block) => blockVisible(block, getProgressForGame));
}
