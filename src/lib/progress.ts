import type { GameProgress } from './gating';

const KEY = 'games-summary:progress:v1';

type ProgressStore = Record<string, GameProgress>;

function emptyProgress(): GameProgress {
  return { seen: [], revealed: [], revealAll: false };
}

export function loadStore(): ProgressStore {
  if (typeof localStorage === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as ProgressStore;
  } catch {
    return {};
  }
}

function saveStore(store: ProgressStore): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function getProgress(gameId: string): GameProgress {
  return loadStore()[gameId] ?? emptyProgress();
}

function updateProgress(
  gameId: string,
  updater: (progress: GameProgress) => GameProgress,
): GameProgress {
  const store = loadStore();
  store[gameId] = updater(store[gameId] ?? emptyProgress());
  saveStore(store);
  return store[gameId];
}

export function markSeen(gameId: string, partId: string, seen = true): GameProgress {
  return updateProgress(gameId, (progress) => ({
    ...progress,
    seen: seen
      ? [...new Set([...progress.seen, partId])]
      : progress.seen.filter((id) => id !== partId),
  }));
}

export function revealPart(gameId: string, partId: string): GameProgress {
  return updateProgress(gameId, (progress) => ({
    ...progress,
    revealed: [...new Set([...progress.revealed, partId])],
  }));
}

export function setRevealAll(gameId: string, value: boolean): GameProgress {
  return updateProgress(gameId, (progress) => ({ ...progress, revealAll: value }));
}

export function resetGame(gameId: string): GameProgress {
  const store = loadStore();
  delete store[gameId];
  saveStore(store);
  return emptyProgress();
}
