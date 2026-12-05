// Annonce du concours de la semaine, affichée DANS l'app.
//
// C'est le mécanisme garanti : pas de permission, pas d'alarme système, pas de
// réseau. À la première ouverture de la semaine, l'accueil propose le concours
// une fois ; une fois vue (ou « plus tard »), elle ne revient pas avant lundi
// suivant. Utile même quand la notification Android est refusée.

/** Lundi (00:00 locale) de la semaine qui contient `now`. */
export function mondayOf(now: Date = new Date()): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  const sinceMonday = (d.getDay() + 6) % 7; // lundi = 0, dimanche = 6
  d.setDate(d.getDate() - sinceMonday);
  return d;
}

/** Clé stable de la semaine : date du lundi, `YYYY-MM-DD` (heure locale). */
export function mondayKeyOf(now: Date = new Date()): string {
  const d = mondayOf(now);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/** Le jour même est-il un lundi ? */
export function isMonday(now: Date = new Date()): boolean {
  return now.getDay() === 1;
}

/**
 * Faut-il montrer l'annonce à cette ouverture ? Oui si le réglage n'est pas
 * coupé et si l'annonce de la semaine en cours n'a pas encore été vue.
 */
export function shouldAnnounceWeekly(
  options: { enabled?: boolean; seenWeek?: string; now?: Date } = {},
): boolean {
  if (options.enabled === false) return false;
  return options.seenWeek !== mondayKeyOf(options.now ?? new Date());
}

/** Libellé court pour l'annonce : « semaine du 13 janvier ». */
export function weekLabel(now: Date = new Date()): string {
  const d = mondayOf(now);
  return `semaine du ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`;
}
