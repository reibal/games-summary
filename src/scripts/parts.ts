import { partState, PROGRESS_EVENT, type PartMeta } from '../lib/gating';
import { getProgress, resetGame, setRevealAll } from '../lib/progress';

/** Avisa a otras vistas (por ejemplo, los personajes) de que el progreso cambió. */
function notifyProgress(): void {
  document.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
}

function readParts(root: HTMLElement): PartMeta[] {
  return [...root.querySelectorAll<HTMLElement>('[data-part]')].map((element) => ({
    id: element.dataset.partId ?? '',
    title: element.dataset.partTitle ?? '',
    safeTitle: element.dataset.partSafeTitle ?? '',
    group: element.dataset.partGroup ?? 'General',
    order: Number(element.dataset.partOrder ?? 0),
    requires: JSON.parse(element.dataset.partRequires ?? '[]') as string[],
  }));
}

function render(root: HTMLElement): void {
  const gameId = root.dataset.gameId;
  if (!gameId) return;

  const elements = [...root.querySelectorAll<HTMLElement>('[data-part]')];
  const parts = readParts(root);
  const progress = getProgress(gameId);

  let seen = 0;

  parts.forEach((part, index) => {
    const element = elements[index];
    if (!element) return;

    const state = partState(part, parts, progress);
    element.dataset.state = state;

    if (state === 'completed') seen += 1;

    const name = element.querySelector<HTMLElement>('[data-part-name]');
    if (name) {
      name.textContent =
        state === 'completed' || progress.revealAll ? part.title : part.safeTitle;
    }

    const stateIcon = element.querySelector<HTMLElement>('[data-part-state]');
    if (stateIcon) {
      stateIcon.textContent = state === 'completed' ? '✓' : state === 'locked' ? '🔒' : '○';
    }

    const link = element.querySelector<HTMLAnchorElement>('[data-part-link]');
    if (link) {
      link.setAttribute('aria-disabled', state === 'locked' ? 'true' : 'false');
      link.tabIndex = state === 'locked' ? -1 : 0;
    }
  });

  const label = root.querySelector<HTMLElement>('[data-progress-label]');
  if (label) {
    label.textContent = `${seen} / ${parts.length} bloques`;
  }

  const bar = root.querySelector<HTMLElement>('[data-progress-bar]');
  if (bar) {
    bar.style.width = `${parts.length === 0 ? 0 : (seen / parts.length) * 100}%`;
  }

  const revealButton = root.querySelector<HTMLButtonElement>('[data-reveal-all]');
  if (revealButton) {
    revealButton.textContent = progress.revealAll ? 'Volver a ocultar' : 'Revelar todo';
    revealButton.setAttribute('aria-pressed', progress.revealAll ? 'true' : 'false');
  }
}

export function initPartLists(): void {
  document.querySelectorAll<HTMLElement>('[data-part-list]').forEach((root) => {
    const gameId = root.dataset.gameId;
    if (!gameId) return;

    if (root.dataset.bound !== 'true') {
      root.dataset.bound = 'true';

      root.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const link = target.closest<HTMLAnchorElement>('[data-part-link]');
        if (link && link.getAttribute('aria-disabled') === 'true') {
          event.preventDefault();
          return;
        }

        if (target.closest('[data-reveal-all]')) {
          const { revealAll } = getProgress(gameId);

          // Revelar pide confirmación porque destapa spoilers; ocultar es reversible y no la necesita.
          if (
            !revealAll &&
            !window.confirm(
              'Esto mostrará todos los títulos y bloques de este juego. ¿Continuar?',
            )
          ) {
            return;
          }

          setRevealAll(gameId, !revealAll);
          render(root);
          notifyProgress();
          return;
        }

        if (target.closest('[data-reset]')) {
          if (!window.confirm('Se borrará tu progreso de este juego. ¿Continuar?')) {
            return;
          }
          resetGame(gameId);
          render(root);
          notifyProgress();
        }
      });
    }

    render(root);
  });
}
