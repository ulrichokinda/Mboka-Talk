// Intégration YouTube (fiche §11.1) — ⚠️ SEUL module de l'app qui nécessite
// une connexion. La vidéo est un flux : rien n'est téléchargé ni stocké.
//
// - Lecture : YouTube IFrame Player API officielle (chargée à la demande).
// - Association : YouTube Data API v3 (`search.list`) avec une clé de build
//   `VITE_YOUTUBE_API_KEY` ; le résultat est mis en cache par l'appelant.
// - Repli : sans clé (ou vidéo introuvable), l'app propose une recherche
//   externe ou l'association manuelle d'un id/url — mémorisés hors-ligne.

/** Événements du lecteur IFrame (sous-ensemble utile). */
export const YT_STATE = {
  unstarted: -1,
  ended: 0,
  playing: 1,
  paused: 2,
  buffering: 3,
  cued: 5,
} as const;

export interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number, allowSeekAhead?: boolean): void;
  setPlaybackRate(rate: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  destroy(): void;
  addEventListener(event: string, cb: (e: { data: number }) => void): void;
}

interface YTPlayerOptions {
  videoId?: string;
  host?: string;
  playerVars?: Record<string, number | string>;
  events?: {
    onReady?: () => void;
    onStateChange?: (e: { data: number }) => void;
    onError?: () => void;
  };
}

interface YTNamespace {
  Player: new (el: HTMLElement | string, opts: YTPlayerOptions) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<void> | null = null;

/** Charge une seule fois https://www.youtube.com/iframe_api. */
export function loadYouTubeIframeApi(): Promise<void> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<void>((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('navigateur indisponible'));
      return;
    }
    if (window.YT?.Player) {
      resolve();
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    if (!document.querySelector('script[data-mboka-yt]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.dataset.mbokaYt = '1';
      script.onerror = () => reject(new Error('api YouTube inaccessible (connexion ?)'));
      document.head.appendChild(script);
    }
  });
  return apiPromise;
}

/** Crée un lecteur dans l'élément hôte (après loadYouTubeIframeApi). */
export function createYouTubePlayer(
  host: HTMLElement,
  videoId: string,
  events: YTPlayerOptions['events'] = {},
): YTPlayer {
  const YT = window.YT;
  if (!YT) throw new Error('YouTube IFrame API non chargée');
  return new YT.Player(host, {
    videoId,
    playerVars: {
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      origin: window.location.origin,
    },
    events,
  });
}

/** Clé Data API v3 injectée au build (vide = recherche automatique désactivée). */
export function youtubeApiKey(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  return (env.VITE_YOUTUBE_API_KEY ?? '').trim();
}

/**
 * Cherche l'id de la 1re vidéo pour « titre artiste » (Data API v3, §11.1).
 * Renvoie null si la clé manque, si le réseau échoue ou si rien n'est trouvé.
 */
export async function searchYouTubeVideoId(
  query: string,
  apiKey = youtubeApiKey(),
): Promise<string | null> {
  if (!apiKey || !query.trim()) return null;
  const url = new URL('https://www.googleapis.com/youtube/v3/search');
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('type', 'video');
  url.searchParams.set('maxResults', '1');
  url.searchParams.set('videoEmbeddable', 'true');
  url.searchParams.set('q', query);
  url.searchParams.set('key', apiKey);
  try {
    const res = await fetch(url.toString());
    if (!res.ok) return null;
    const data = (await res.json()) as { items?: { id?: { videoId?: string } }[] };
    return data.items?.[0]?.id?.videoId ?? null;
  } catch {
    return null;
  }
}
