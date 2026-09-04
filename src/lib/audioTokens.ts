// Slug de nom de fichier audio : partagé entre l'app et le générateur
// (scripts/gen-audio.mjs), pour que les URLs construites côté app correspondent
// toujours aux fichiers produits.

/** Transforme un token (mot ou phrase) en nom de fichier stable et lisible. */
export function tokenSlug(token: string): string {
  const slug = token
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // diacritiques
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'token';
}

/** Chemin public (relatif à la racine du site) de l'audio d'un token. */
export function soundAudioPath(focusId: string, token: string): string {
  return `audio/sounds/${focusId}/${tokenSlug(token)}.mp3`;
}
