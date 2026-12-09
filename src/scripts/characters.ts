import {
  blockVisible,
  characterVisible,
  PROGRESS_EVENT,
  type CharacterBlockMeta,
} from '../lib/gating';
import { getProgress } from '../lib/progress';

function parseJson<T>(value: string | undefined): T {
  try {
    return JSON.parse(value ?? '[]') as T;
  } catch {
    return [] as unknown as T;
  }
}

function readBlock(element: HTMLElement): CharacterBlockMeta {
  return {
    gameId: element.dataset.blockGame ?? '',
    revealAfter: parseJson<string[]>(element.dataset.blockRevealAfter),
  };
}

function setLinkEnabled(link: HTMLElement, enabled: boolean): void {
  link.setAttribute('aria-disabled', enabled ? 'false' : 'true');
  if (enabled) {
    link.removeAttribute('tabindex');
  } else {
    link.tabIndex = -1;
  }
}

/** Tarjetas de personaje: estado y enlace según sus bloques. */
function renderCards(): void {
  document.querySelectorAll<HTMLElement>('[data-character]').forEach((root) => {
    const blocks = parseJson<CharacterBlockMeta[]>(root.dataset.characterBlocks);
    const visible = characterVisible(blocks, getProgress);
    root.dataset.state = visible ? 'unlocked' : 'locked';

    const link =
      root instanceof HTMLAnchorElement
        ? root
        : root.querySelector<HTMLElement>('[data-character-link]');
    if (link) setLinkEnabled(link, visible);
  });
}

/** Página de un personaje: bloques visibles según el progreso de cada juego. */
let pageTitle: string | null = null;

function renderPage(): void {
  const root = document.querySelector<HTMLElement>('[data-character-page]');
  if (!root) return;

  let anyVisible = false;

  root.querySelectorAll<HTMLElement>('[data-character-block]').forEach((block) => {
    const visible = blockVisible(readBlock(block), getProgress);
    block.dataset.state = visible ? 'visible' : 'hidden';
    anyVisible ||= visible;
  });

  root.dataset.state = anyVisible ? 'unlocked' : 'locked';

  pageTitle ??= document.title;
  document.title =
    anyVisible ? pageTitle : 'Personaje por descubrir · Games Summary';
}

let subscribed = false;

function subscribe(): void {
  if (subscribed) return;
  subscribed = true;

  const refresh = (): void => {
    renderCards();
    renderPage();
  };

  document.addEventListener(PROGRESS_EVENT, refresh);
  window.addEventListener('storage', refresh);
}

export function initCharacterCards(): void {
  subscribe();

  document.querySelectorAll<HTMLElement>('[data-character]').forEach((root) => {
    if (root.dataset.bound === 'true') return;
    root.dataset.bound = 'true';

    root.addEventListener('click', (event) => {
      if (root.dataset.state === 'locked') event.preventDefault();
    });
  });

  renderCards();
}

export function initCharacterPage(): void {
  subscribe();
  renderPage();
}
