// Génère les icônes PNG de Mboka Talk (aucune dépendance : zlib + CRC32 faits main).
// Logo : bulle de discussion stylisée sur fond terracotta dégradé (palette africaine).
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

// ---- CRC32 (norme PNG) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(size, rgba) {
  return encodeRgba(size, size, rgba);
}

/** Encodeur PNG RGBA en dimensions libres (écrans non carrés inclus). */
function encodeRgba(w, h, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0; // filtre "none"
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- Dessin ----
function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function drawIcon(size) {
  const px = Buffer.alloc(size * size * 4);
  const s = size;
  const cx = s / 2;
  const cy = s / 2;

  // Fond : dégradé terracotta (haut clair -> bas foncé)
  const top = [212, 112, 58]; // #d4703a
  const bottom = [126, 55, 32]; // #7e3720

  // Bulle : rectangle arrondi blanc, légèrement décalée vers le haut
  const bubbleW = s * 0.62;
  const bubbleH = s * 0.46;
  const bubbleR = s * 0.09;
  const bx = cx - bubbleW / 2;
  const by = cy - bubbleH / 2 - s * 0.05;

  // Queue de la bulle (triangle arrondi approximé par un cercle)
  const tailCx = cx + s * 0.08;
  const tailCy = cy + bubbleH / 2 - s * 0.04;
  const tailR = s * 0.09;

  // Point de suspension
  const dotR = s * 0.045;
  const dots = [
    [cx - s * 0.13, cy - s * 0.02],
    [cx, cy - s * 0.02],
    [cx + s * 0.13, cy - s * 0.02],
  ];
  const dotColor = [157, 69, 38]; // #9d4526

  for (let y = 0; y < s; y++) {
    const t = y / s;
    const bg = [lerp(top[0], bottom[0], t), lerp(top[1], bottom[1], t), lerp(top[2], bottom[2], t)];
    for (let x = 0; x < s; x++) {
      const i = (y * s + x) * 4;
      px[i] = bg[0];
      px[i + 1] = bg[1];
      px[i + 2] = bg[2];
      px[i + 3] = 255;

      // Rounded-rect SDF
      const qx = Math.abs(x - (bx + bubbleW / 2)) - (bubbleW / 2 - bubbleR);
      const qy = Math.abs(y - (by + bubbleH / 2)) - (bubbleH / 2 - bubbleR);
      const dist =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - bubbleR;
      if (dist <= 0) {
        px[i] = 255;
        px[i + 1] = 255;
        px[i + 2] = 255;
        px[i + 3] = 255;
      }

      // Queue de bulle
      const td = Math.hypot(x - tailCx, y - tailCy);
      if (td <= tailR && px[i + 3] === 0) {
        px[i] = 255;
        px[i + 1] = 255;
        px[i + 2] = 255;
        px[i + 3] = 255;
      }

      // Points de suspension (verts, au-dessus de la bulle blanche)
      for (const [dx, dy] of dots) {
        const d = Math.hypot(x - dx, y - dy);
        if (d <= dotR) {
          px[i] = dotColor[0];
          px[i + 1] = dotColor[1];
          px[i + 2] = dotColor[2];
          px[i + 3] = 255;
        }
      }
    }
  }
  return px;
}

export { encodePng, encodeRgba, drawIcon };

// Ce fichier sert aussi de bibliothèque pour `npm run android:icons`
// (mipmaps Android) : dans ce cas on ne régénère que les icônes web.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // 180 = taille exigée par iOS pour l'écran d'accueil (`apple-touch-icon`).
  for (const size of [180, 192, 512]) {
    const png = encodePng(size, drawIcon(size));
    const file = join(outDir, `icon-${size}.png`);
    writeFileSync(file, png);
    console.log(`✓ ${file} (${png.length} octets)`);
  }
}
