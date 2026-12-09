export const releaseStatusLabels: Record<string, string> = {
  anunciado: 'Anunciado',
  confirmado: 'Confirmado',
  lanzado: 'Lanzado',
  cancelado: 'Cancelado',
  descontinuado: 'Descontinuado',
};

export const sagaTypeLabels: Record<string, string> = {
  continuity: 'Saga en curso',
  anthology: 'Antología',
  independent: 'Saga independiente',
};

export function sagaTypeLabel(type: string): string {
  return sagaTypeLabels[type] ?? type;
}

/**
 * Texto seguro que explica cómo se desbloquea un personaje oculto. Nombra los
 * juegos, nunca la parte concreta ni nada del argumento.
 */
export function revealHint(gameTitles: string[]): string {
  const titles = [...new Set(gameTitles)];
  if (titles.length === 0) return '';

  const list = titles.map((title) => `«${title}»`).join(' o ');
  return `Se revela al avanzar en la historia de ${list}.`;
}

export function formatReleaseDate(value?: string): string | undefined {
  if (!value) return undefined;

  const [year, month, day] = value.split('-').map(Number);
  if (!year) return value;
  if (!month) return String(year);

  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: day ? 'short' : 'long',
    ...(day ? { day: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day ?? 1)));
}

export function releaseLabel(status: string, releaseDate?: string): string {
  const date = formatReleaseDate(releaseDate);

  switch (status) {
    case 'lanzado':
      return date ? `Lanzado el ${date}` : 'Lanzado';
    case 'confirmado':
      return date ? `Confirmado para ${date}` : 'Confirmado';
    case 'anunciado':
      return 'Anunciado';
    case 'cancelado':
      return 'Cancelado';
    case 'descontinuado':
      return 'Descontinuado';
    default:
      return status;
  }
}
