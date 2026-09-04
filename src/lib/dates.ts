// Petits utilitaires de dates (fuseau local, format YYYY-MM-DD).

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function addDaysKey(days: number, from = new Date()): string {
  return todayKey(addDays(from, days));
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Affichage français d'une date courte, ex. « 12 août » */
export function formatShortDate(key: string): string {
  const d = parseDay(key);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
