import { partState, PROGRESS_EVENT, type PartMeta } from '../lib/gating';
import { getProgress, markSeen, revealPart } from '../lib/progress';

/** Avisa a otras vistas (por ejemplo, los personajes) de que el progreso cambió. */
function notifyProgress(): void {
  document.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
}

export function initPartPage(): void {
  const root = document.querySelector<HTMLElement>('[data-part-page]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';

  const gameId = root.dataset.gameId;
  const partId = root.dataset.partId;
  const json = document.querySelector<HTMLScriptElement>('[data-game-parts-json]');
  if (!gameId || !partId || !json?.textContent) return;

  const parts = JSON.parse(json.textContent) as PartMeta[];
  const current = parts.find((part) => part.id === partId);
  if (!current) return;

  const heading = root.querySelector<HTMLElement>('[data-part-heading]');
  const status = root.querySelector<HTMLElement>('[data-part-status]');
  const markButton = root.querySelector<HTMLButtonElement>('[data-mark-seen]');
  const unlockButton = root.querySelector<HTMLButtonElement>('[data-unlock-anyway]');
  const nextLink = root.querySelector<HTMLAnchorElement>('[data-next-link]');
  const prevLink = root.querySelector<HTMLAnchorElement>('[data-prev-link]');

  const sorted = [...parts].sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((part) => part.id === partId);
  const next = index >= 0 ? sorted[index + 1] : undefined;

  const update = (): void => {
    const progress = getProgress(gameId);
    const state = partState(current, parts, progress);

    root.dataset.gate =
      state === 'locked' ? 'locked' : 'open';
    root.dataset.state = state;

    if (heading) {
      heading.textContent =
        state === 'completed' || progress.revealAll ? current.title : current.safeTitle;
    }

    if (markButton) {
      markButton.textContent =
        state === 'completed' ? 'Desmarcar como leída' : 'Marcar como leída';
      markButton.dataset.seen = state === 'completed' ? 'true' : 'false';
    }

    if (status) {
      if (state === 'completed') {
        status.textContent = 'Bloque completado.';
      } else if (progress.revealAll) {
        status.textContent =
          'Títulos revelados. Este bloque no está marcado como leído.';
      } else if (state === 'locked') {
        status.textContent =
          'Este bloque aún no está desbloqueado en tu progreso. Puedes marcarlo si ya lo has jugado.';
      } else {
        status.textContent = 'Bloque desbloqueado.';
      }
    }

    if (nextLink && next) {
      const nextState = partState(next, parts, progress);
      const showRealTitle = nextState === 'completed' || progress.revealAll;

      nextLink.hidden = false;
      nextLink.href = next.url ?? '#';
      nextLink.textContent = `Siguiente: ${showRealTitle ? next.title : next.safeTitle}`;

      const disabled = nextState === 'locked';
      nextLink.setAttribute('aria-disabled', disabled ? 'true' : 'false');
      nextLink.classList.toggle('opacity-40', disabled);
      nextLink.classList.toggle('pointer-events-none', disabled);
    }

    if (prevLink) {
      prevLink.classList.remove('opacity-40', 'pointer-events-none');
    }
  };

  markButton?.addEventListener('click', () => {
    const progress = getProgress(gameId);
    const seen = progress.seen.includes(partId);
    markSeen(gameId, partId, !seen);
    update();
    notifyProgress();
  });

  unlockButton?.addEventListener('click', () => {
    revealPart(gameId, partId);
    update();
    notifyProgress();
  });

  nextLink?.addEventListener('click', (event) => {
    if (nextLink.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();
    }
  });

  update();
}
