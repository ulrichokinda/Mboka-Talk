// Extraction des horodatages réels des lignes clés (fiche §11.2).
//
// Les `at` de src/data/songs.ts sont des estimations : ce script les vérifie
// en alignant chaque ligne clé sur les sous-titres (timedtext publics) de la
// vidéo officielle. Sans clé API, sans téléchargement de média.
//
// ⚠️ YouTube bloque certaines IP par anti-bot (HTTP 429, page « sorry », ou
// réponses dégradées InnerTube) — depuis une machine flaggée, aucune voie ne
// passe, miroirs Invidious/Piped compris (octobre 2026). Relancer depuis un
// réseau « propre » (mobile, VPN) :  node scripts/extract-song-times.mjs
// En attendant, le recalage manuel dans l'app (§11.2) fait le travail hors-ligne.

/* global fetch */
// Usage : node scripts/extract-song-times.mjs

const SONGS = [
  {
    id: 'sg-way-maker',
    video: 'QM8jQHE5AAk',
    current: [62, 70, 90, 118],
    lines: [
      'You are here, moving in our midst',
      'I worship You, I worship You',
      'You are here, working in this place',
      'Way maker, miracle worker',
    ],
  },
  {
    id: 'sg-oceans',
    video: 'eLqTZ07ja7g',
    current: [45, 78, 96, 110],
    lines: [
      'You call me out upon the waters',
      'Your grace abounds in deepest waters',
      'Your sovereign hand will be my guide',
      'Where feet may fail and fear surrounds me',
    ],
  },
  {
    id: 'sg-lose-yourself',
    video: 'xFYQQPAOz7Y',
    current: [24, 29, 34, 40],
    lines: [
      'His palms are sweaty, knees weak, arms are heavy',
      "There's vomit on his sweater already, mom's spaghetti",
      "He's nervous, but on the surface he looks calm and ready",
      'To drop bombs, but he keeps on forgetting',
    ],
  },
  {
    id: 'sg-peru',
    video: 'kj17SUdIkeo',
    current: [40, 47, 54],
    lines: ["I'm in love with you", "Anywhere you go, I'll follow you", 'Peru, Peru'],
  },
  {
    id: 'sg-waka-waka',
    video: 'pRpeEdMmmQ0',
    current: [55, 70, 96, 108],
    lines: [
      "You're a good soldier, choosing your battles",
      'Pick yourself up and dust yourself off and back in the saddle',
      "You're on the frontline, everyone's watching",
      "The pressure's on, you feel it",
    ],
  },
  {
    id: 'sg-hakuna-matata',
    video: '0MxulhivCvI',
    current: [30, 44, 58],
    lines: [
      'It means no worries for the rest of your days',
      "It's our problem-free philosophy",
      'Hakuna Matata, what a wonderful phrase',
    ],
  },
];

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokens = (s) => norm(s).split(' ').filter(Boolean);

const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function captionTracks(videoId) {
  // 1) InnerTube (endpoint player public, client Android) : évite les 429
  // de la page watch sur certaines IP.
  try {
    const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'user-agent': UA },
      body: JSON.stringify({
        videoId,
        context: {
          client: { clientName: 'ANDROID', clientVersion: '19.09.37', androidSdkVersion: 30, hl: 'en' },
        },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const tracks = data?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
      if (Array.isArray(tracks) && tracks.length > 0) return tracks;
    }
  } catch {
    /* repli : page watch */
  }
  // 2) Page watch publique.
  const html = await fetchText(
    `https://www.youtube.com/watch?v=${videoId}&hl=en&bpctr=9999999999&has_verified=1`,
  );
  const m = html.match(/"captionTracks":(\[.*?\])/s);
  if (!m) return [];
  return JSON.parse(m[1].replaceAll('\\u0026', '&'));
}

async function captionTokens(track) {
  const raw = await fetchText(`${track.baseUrl}&fmt=json3`);
  const data = JSON.parse(raw);
  const flat = [];
  for (const ev of data.events ?? []) {
    if (!ev.segs || ev.tStartMs === undefined) continue;
    const at = ev.tStartMs / 1000;
    for (const w of tokens(ev.segs.map((s) => s.utf8 ?? '').join(''))) {
      flat.push({ at, w });
    }
  }
  return flat;
}

/** Aligne les lignes (dans l'ordre) sur le flux de tokens ; renvoie les instants (null si absent). */
function alignLines(flat, lines) {
  const times = [];
  let cursor = 0;
  for (const line of lines) {
    const want = tokens(line);
    let found = -1;
    for (let i = cursor; i + want.length <= flat.length; i += 1) {
      let ok = 0;
      for (let j = 0; j < want.length; j += 1) {
        if (flat[i + j].w === want[j]) ok += 1;
      }
      if (ok / want.length >= 0.75) {
        found = i;
        break;
      }
    }
    if (found === -1) {
      times.push(null);
    } else {
      times.push(flat[found].at);
      cursor = found + want.length;
    }
  }
  return times;
}

for (const song of SONGS) {
  console.log(`\n=== ${song.id} (${song.video}) ===`);
  try {
    const tracks = await captionTracks(song.video);
    const track =
      tracks.find((t) => t.languageCode === 'en' && t.kind !== 'asr') ??
      tracks.find((t) => t.languageCode === 'en') ??
      tracks[0];
    if (!track) {
      console.log('  aucun sous-titre disponible');
      continue;
    }
    console.log(
      `  piste: ${track.languageCode}${track.kind ? ` (${track.kind})` : ''} « ${track.name?.simpleText ?? ''} »`,
    );
    const flat = await captionTokens(track);
    const times = alignLines(flat, song.lines);
    song.lines.forEach((line, i) => {
      const t = times[i];
      const found = t === null ? 'INTROUVABLE' : fmt(t);
      const cur = fmt(song.current[i]);
      const drift = t === null ? '' : ` (Δ ${Math.round(t - song.current[i])}s)`;
      console.log(`  actuel ${cur} → trouvé ${found}${drift}  | ${line}`);
    });
  } catch (e) {
    console.log(`  erreur: ${e.message}`);
  }
}
