// Carte-image du certificat (fiche §13.17.8) : 1080 × 1350 px (format statut
// WhatsApp), dessinée en `<canvas>` — aucune dépendance, aucun serveur, aucun
// envoi de données. Le rendu est volontairement sombre, comme l'app, avec un
// filet terracotta : lisible en petit dans une conversation.

import {
  certificateExpiry,
  certificateLevelTitle,
  certificateVerifyUrl,
  formatCertificateCode,
  type Certificate,
} from './certificate';

const W = 1080;
const H = 1350;
const INK = '#f3f1ec';
const MUTED = '#8d939d';
const SOFT = '#c3c8d0';
const FAINT = '#646b75';
const ACCENT = '#e18e5a';
const ACCENT_SOFT = '#f0b48f';
const FONT =
  'system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, Cantarell, "Noto Sans", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

export const CERTIFICATE_CARD_WIDTH = W;
export const CERTIFICATE_CARD_HEIGHT = H;

/** Lien lisible : sans schéma, accents décodés (« Ulrich Okinda », pas « Ulrich%20Okinda »). */
function readableUrl(url: string): string {
  try {
    return decodeURIComponent(url.replace(/^https?:\/\//, '')).replace(/\+/g, ' ');
  } catch {
    return url.replace(/^https?:\/\//, '');
  }
}

/** Date lisible : « 28 novembre 2026 ». */
export function formatCertificateDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  if (!y || !m || !d) return day;
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function spaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
): void {
  const chars = [...text];
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + spacing * (chars.length - 1);
  let cursor = x - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((char, i) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[i] + spacing;
  });
  ctx.textAlign = 'center';
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth || !current) {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${kept[maxLines - 1]}…`;
  return kept;
}

/** Nom : réduit la taille puis passe sur deux lignes si nécessaire. */
function drawName(ctx: CanvasRenderingContext2D, name: string): void {
  const maxWidth = 840;
  let size = 62;
  while (size > 30) {
    ctx.font = `bold ${size}px ${FONT}`;
    if (ctx.measureText(name).width <= maxWidth) break;
    size -= 2;
  }
  ctx.font = `bold ${size}px ${FONT}`;
  const lines = wrap(ctx, name, maxWidth, 2);
  ctx.fillStyle = INK;
  if (lines.length === 1) {
    ctx.fillText(lines[0], W / 2, 742);
  } else {
    ctx.fillText(lines[0], W / 2, 714);
    ctx.fillText(lines[1], W / 2, 714 + size + 8);
  }
}

export function certificateCard(cert: Certificate): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible sur cet appareil');

  // Fond + halo
  const bg = ctx.createLinearGradient(0, 0, W * 0.5, H);
  bg.addColorStop(0, '#1d2027');
  bg.addColorStop(1, '#111318');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 90, 30, W / 2, 90, 760);
  glow.addColorStop(0, 'rgba(212, 112, 58, 0.26)');
  glow.addColorStop(1, 'rgba(212, 112, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Cadre double
  ctx.strokeStyle = 'rgba(212, 112, 58, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, W - 112, H - 112);
  ctx.strokeStyle = 'rgba(212, 112, 58, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(78, 78, W - 156, H - 156);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // En-tête
  ctx.fillStyle = ACCENT;
  ctx.font = `bold 32px ${FONT}`;
  spaced(ctx, 'MBOKA TALK', W / 2, 168, 12);

  ctx.fillStyle = MUTED;
  ctx.font = `600 20px ${FONT}`;
  spaced(ctx, 'CERTIFICAT DE NIVEAU', W / 2, 210, 7);

  ctx.fillStyle = 'rgba(212, 112, 58, 0.4)';
  ctx.fillRect(W / 2 - 60, 244, 120, 2);

  // Niveau
  ctx.fillStyle = ACCENT;
  ctx.font = `bold 250px ${FONT}`;
  ctx.fillText(cert.level.toUpperCase(), W / 2, 500);

  ctx.fillStyle = INK;
  ctx.font = `600 42px ${FONT}`;
  ctx.fillText(certificateLevelTitle(cert.level), W / 2, 572);

  // Bénéficiaire
  ctx.fillStyle = MUTED;
  ctx.font = `600 20px ${FONT}`;
  spaced(ctx, 'DÉCERNÉ À', W / 2, 650, 6);

  drawName(ctx, cert.name);

  // Détails du test
  ctx.fillStyle = SOFT;
  ctx.font = `500 30px ${FONT}`;
  ctx.fillText(
    `Test du ${formatCertificateDay(cert.date)} · ${cert.score}/${cert.asked} réponses justes`,
    W / 2,
    846,
  );

  ctx.fillStyle = MUTED;
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText('Écoute · vocabulaire · lecture', W / 2, 890);

  // Code de vérification
  const boxX = 180;
  const boxY = 942;
  const boxW = W - 360;
  const boxH = 156;
  roundRect(ctx, boxX, boxY, boxW, boxH, 26);
  ctx.fillStyle = 'rgba(212, 112, 58, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 112, 58, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = MUTED;
  ctx.font = `600 18px ${FONT}`;
  spaced(ctx, 'CODE DE VÉRIFICATION', W / 2, boxY + 46, 5);

  ctx.fillStyle = ACCENT_SOFT;
  ctx.font = `bold 54px ${MONO}`;
  ctx.fillText(formatCertificateCode(cert.id), W / 2, boxY + 114);

  // Lien de vérification (lisible, sans QR : rien à installer)
  ctx.fillStyle = MUTED;
  ctx.font = `500 20px ${FONT}`;
  const url = readableUrl(certificateVerifyUrl(cert));
  wrap(ctx, url, 860, 2).forEach((line, i) => ctx.fillText(line, W / 2, 1150 + i * 30));

  // Mentions
  ctx.fillStyle = FAINT;
  ctx.font = `500 20px ${FONT}`;
  ctx.fillText(
    'Niveau estimé par Mboka Talk — ni CEFR officiel, ni certification d’État.',
    W / 2,
    1232,
  );
  ctx.fillText(
    `Valable jusqu’au ${formatCertificateDay(certificateExpiry(cert))} · vérifiable dans l’app`,
    W / 2,
    1264,
  );

  return canvas;
}

export function certificateCardDataUrl(cert: Certificate): string {
  return certificateCard(cert).toDataURL('image/png');
}

export function certificateCardBlob(cert: Certificate): Promise<Blob> {
  const canvas = certificateCard(cert);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Export PNG impossible'))),
      'image/png',
    );
  });
}
