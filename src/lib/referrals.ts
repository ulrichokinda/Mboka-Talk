// Parrainage WhatsApp (fiche §7.3) : un lien wa.me prérempli, un code court
// dictable, une récompense symétrique (parrain + filleul) — zéro serveur en V1.
//
// - code : 6 chars base36 (sans ambiguïté à l'oral : pas de 0/O, 1/I),
//   généré une fois par installation (crypto.getRandomValues) ;
// - partage : https://wa.me/?text=… (pas de SDK WhatsApp) ;
// - récompense filleul : déblocage immédiat du pack Voyage & Entretien ;
// - récompense parrain : heuristique locale (48 h après le partage, un code
//   filleul a eu le temps d'être saisi) — vérification exacte en Phase 3 ;
// - anti-abus : un seul code saisissable par installation, et seulement après
//   la fin de la 1re leçon.

/** Lien public de l'appli (PWA ; Play Store à terme). */
export const APP_SHARE_URL = 'https://ulrichokinda.github.io/Mboka-Talk/';
export const REFERRAL_PACK_ID = 'pack-voyage';
const REFERRAL_SPONSOR_DELAY_MS = 48 * 60 * 60 * 1000; // 48 h

/** Alphabet base36 sans caractères ambigus (0/O, 1/I/L). */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** Code de parrain lisible et dictable : 6 chars. */
export function generateReferralCode(random: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[Math.floor(random() * ALPHABET.length)];
  }
  return code;
}

/** Le code saisi est-il bien formé ? (insensible à la casse/espaces) */
export function isValidReferralCode(input: string): boolean {
  return /^[2-9A-HJKMNP-Z]{6}$/.test(input.trim().toUpperCase().replace(/\s/g, ''));
}

/** Normalise une saisie (majuscules, sans espaces). */
export function normalizeReferralCode(input: string): string {
  return input.trim().toUpperCase().replace(/\s/g, '');
}

/** Message WhatsApp prérempli (français, amical, pas publicitaire). */
export function referralMessage(appUrl: string): string {
  return (
    'Je progresse en anglais sur Mboka Talk 🇨🇬 — 5 min par jour, même sans internet. ' +
    `Télécharge-la ici : ${appUrl}`
  );
}

/**
 * Message « duel » après le concours : le score de l'apprenant + un lien pour
 * que son ami refasse le concours de la semaine et essaie de le battre.
 */
export function duelMessage(score: number, total: number, appUrl: string): string {
  const safeScore = Math.max(0, Math.min(total, Math.round(score)));
  return (
    `J’ai fait ${safeScore}/${total} au concours d’anglais Mboka Talk cette semaine 💪 ` +
    `Refais le concours de la semaine et bats mon score : ${appUrl}`
  );
}

/** URL de partage WhatsApp (wa.me, pas de SDK). */
export function whatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/** Le filleul peut-il saisir un code ? (après la 1re leçon, une seule fois) */
export function canEnterReferralCode(progress: {
  completedLessons: Record<string, string>;
  referralUsed?: string;
  referralCode?: string;
}): boolean {
  if (progress.referralUsed) return false;
  if (!progress.referralCode) return false;
  return Object.keys(progress.completedLessons).length > 0;
}

/**
 * Récompense parrain : débloquée à la première ouverture suivant le délai de
 * grâce de 48 h après le partage (heuristique V1 sans serveur).
 */
export function sponsorRewardDue(
  progress: { referralSharedAt?: string; referralRewarded?: string },
  now = Date.now(),
): boolean {
  if (progress.referralRewarded || !progress.referralSharedAt) return false;
  const shared = new Date(progress.referralSharedAt).getTime();
  return Number.isFinite(shared) && now - shared >= REFERRAL_SPONSOR_DELAY_MS;
}
