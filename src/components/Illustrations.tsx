/**
 * Illustrations SVG maison — aucune dépendance, aucun fichier image à charger.
 *
 * Elles servent de repère visuel avant la lecture : un enfant qui ne lit pas
 * encore bien le français comprend en un coup d'œil qu'une section parle du
 * marché, de l'écoute, de l'écriture… Les traits sont arrondis, les couleurs
 * viennent de la palette de l'app, et chaque scène a un mouvement très lent
 * (`anim-float`, `anim-sway`, `sound-wave`) désactivé si l'appareil demande
 * moins d'animation.
 */

const clay = '#e18e5a';
const clayDeep = '#c05830';
const cream = '#f3f1ec';
const slate = '#8d939d';
const sand = '#2f333b';
const leaf = '#a3c085';
const sky = '#7fb6d4';
const gold = '#f2c14e';

type ArtProps = { className?: string };

/** Marché : deux personnes se saluent — « se présenter, demander un prix ». */
export function ArtMarket({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Deux personnes discutent au marché">
      <ellipse cx="100" cy="106" rx="86" ry="8" fill="#000" opacity="0.18" />
      {/* étal */}
      <rect x="104" y="62" width="74" height="8" rx="4" fill={clayDeep} />
      <rect x="110" y="70" width="62" height="30" rx="4" fill={sand} />
      <path d="M104 62 L178 62 L170 46 L112 46 Z" fill={clay} />
      <path d="M120 46 L128 62 M138 46 L142 62 M156 46 L156 62" stroke="#8c3f22" strokeWidth="3" opacity="0.5" />
      <circle cx="124" cy="56" r="4" fill={leaf} />
      <circle cx="150" cy="54" r="5" fill={gold} />
      <circle cx="168" cy="56" r="4" fill={clayDeep} />
      {/* vendeuse */}
      <g className="anim-float-slow">
        <circle cx="86" cy="46" r="13" fill={clay} />
        <path d="M73 44a13 13 0 0 1 26 0c0-9-5-14-13-14s-13 5-13 14Z" fill="#3a241a" />
        <circle cx="82" cy="46" r="1.8" fill="#2a1a13" />
        <circle cx="91" cy="46" r="1.8" fill="#2a1a13" />
        <path d="M83 52q4 3 8 0" stroke="#2a1a13" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M70 78c0-12 7-18 16-18s16 6 16 18Z" fill={sky} />
      </g>
      {/* cliente */}
      <g className="anim-float">
        <circle cx="34" cy="52" r="12" fill="#c98a63" />
        <circle cx="30" cy="52" r="1.7" fill="#2a1a13" />
        <circle cx="38" cy="52" r="1.7" fill="#2a1a13" />
        <path d="M30 58q4 3 8 0" stroke="#2a1a13" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <path d="M20 82c0-11 6-17 14-17s14 6 14 17Z" fill={leaf} />
        <rect x="26" y="68" width="16" height="7" rx="3.5" fill={cream} opacity="0.9" />
      </g>
      {/* bulle de dialogue */}
      <g className="anim-float">
        <rect x="52" y="14" width="60" height="26" rx="13" fill={cream} />
        <path d="M62 40l-6 8 14-2Z" fill={cream} />
        <text x="82" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5b341f">
          Hello!
        </text>
      </g>
    </svg>
  );
}

/** Écoute : casque et ondes sonores. */
export function ArtListening({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Casque et ondes sonores">
      <circle cx="100" cy="60" r="34" fill={sand} />
      <g fill="none" stroke={sky} strokeWidth="3" strokeLinecap="round">
        <circle className="sound-wave" cx="100" cy="60" r="36" />
        <circle className="sound-wave sound-wave-2" cx="100" cy="60" r="44" />
        <circle className="sound-wave sound-wave-3" cx="100" cy="60" r="52" />
      </g>
      <path d="M74 66v-6a26 26 0 0 1 52 0v6" fill="none" stroke={cream} strokeWidth="6" strokeLinecap="round" />
      <rect x="64" y="62" width="14" height="24" rx="7" fill={clay} />
      <rect x="122" y="62" width="14" height="24" rx="7" fill={clay} />
      <path d="M100 34l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1Z" fill={gold} opacity="0.9" />
    </svg>
  );
}

/** Écriture : téléphone et bulles de message. */
export function ArtWriting({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Téléphone avec des messages">
      <rect x="66" y="12" width="68" height="98" rx="12" fill={sand} stroke="#3f4550" strokeWidth="2" />
      <rect x="74" y="26" width="52" height="62" rx="8" fill="#191c21" />
      <rect x="94" y="16" width="12" height="3" rx="1.5" fill="#4a5059" />
      <g className="anim-float">
        <rect x="79" y="34" width="34" height="13" rx="6.5" fill={sky} />
        <rect x="84" y="39" width="18" height="3" rx="1.5" fill="#0f1720" opacity="0.6" />
        <rect x="88" y="52" width="34" height="13" rx="6.5" fill={leaf} />
        <rect x="93" y="57" width="20" height="3" rx="1.5" fill="#0f1720" opacity="0.6" />
      </g>
      <rect x="79" y="70" width="26" height="12" rx="6" fill={clay} />
      <g className="anim-sway">
        <rect x="126" y="46" width="9" height="40" rx="4" fill={gold} transform="rotate(24 130 66)" />
        <path d="M141 82l6 6-6 3z" fill={cream} transform="rotate(24 144 86)" />
      </g>
      <circle cx="46" cy="42" r="4" fill={gold} opacity="0.85" />
      <circle cx="158" cy="34" r="3" fill={clay} opacity="0.85" />
    </svg>
  );
}

/** Chansons : micro et notes. */
export function ArtSongs({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Microphone et notes de musique">
      <rect x="86" y="18" width="30" height="52" rx="15" fill={clay} />
      <path d="M88 30h26M88 42h26M88 54h26" stroke="#8c3f22" strokeWidth="2" opacity="0.45" />
      <path d="M70 56a31 31 0 0 0 62 0" fill="none" stroke={cream} strokeWidth="5" strokeLinecap="round" />
      <rect x="96" y="86" width="10" height="14" rx="5" fill={cream} />
      <rect x="84" y="100" width="34" height="6" rx="3" fill={cream} />
      <g className="anim-float" fill={gold}>
        <circle cx="46" cy="52" r="7" />
        <rect x="51" y="26" width="4" height="27" rx="2" />
        <circle cx="150" cy="42" r="6" />
        <rect x="154" y="20" width="3.5" height="23" rx="1.75" />
      </g>
      <g className="anim-sway" fill="#7fb6d4">
        <circle cx="158" cy="82" r="5" />
        <rect x="162" y="62" width="3" height="21" rx="1.5" />
      </g>
    </svg>
  );
}

/** Histoire : livre ouvert et étoiles. */
export function ArtStory({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Livre ouvert">
      <path d="M100 34C82 22 58 22 40 30v56c18-8 42-8 60 4 18-12 42-12 60-4V30c-18-8-42-8-60 4Z" fill={cream} />
      <path d="M100 38v58" stroke="#c9c4bb" strokeWidth="2" />
      <path d="M52 44c12-4 22-4 34 2M52 56c12-4 22-4 34 2M52 68c12-4 22-4 34 2" stroke="#b7b1a7" strokeWidth="3" strokeLinecap="round" />
      <path d="M116 46c12-6 22-6 34-2M116 58c12-6 22-6 34-2M116 70c12-6 22-6 34-2" stroke="#b7b1a7" strokeWidth="3" strokeLinecap="round" />
      <g className="anim-float" fill={gold}>
        <path d="M150 22l3 6 6 1-5 5 2 6-6-3-6 3 2-6-5-5 6-1Z" />
      </g>
      <circle cx="42" cy="20" r="3.5" fill={sky} className="anim-float-slow" />
      <circle cx="60" cy="12" r="2.5" fill={clay} className="anim-float" />
    </svg>
  );
}

/** Parcours : chemin en escalier jusqu'au drapeau. */
export function ArtPath({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Chemin qui monte vers un drapeau">
      <circle cx="160" cy="26" r="12" fill={gold} className="anim-halo" />
      <path d="M16 106h168" stroke="#3a3f47" strokeWidth="3" strokeLinecap="round" />
      <g stroke={clay} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M28 98v-12h26V74h26V56h26V38h28" />
      </g>
      <g className="anim-float">
        <rect x="146" y="14" width="3" height="26" rx="1.5" fill={cream} />
        <path d="M149 16l20 6-20 6Z" fill={clayDeep} />
      </g>
      <circle cx="41" cy="102" r="4" fill={cream} />
      <circle cx="80" cy="80" r="4" fill={leaf} />
      <circle cx="106" cy="62" r="4" fill={sky} />
    </svg>
  );
}

/** Révision : cartes empilées et flèche circulaire. */
export function ArtReview({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Cartes de révision">
      <g className="anim-float">
        <rect x="52" y="18" width="62" height="76" rx="8" fill={sand} stroke="#3f4550" strokeWidth="2" transform="rotate(-8 83 56)" />
        <rect x="74" y="20" width="62" height="76" rx="8" fill="#262a31" stroke="#4a5059" strokeWidth="2" />
        <rect x="86" y="34" width="36" height="4" rx="2" fill={slate} />
        <rect x="86" y="46" width="46" height="4" rx="2" fill="#5a606a" />
        <rect x="86" y="58" width="28" height="4" rx="2" fill="#5a606a" />
      </g>
      <g fill="none" stroke={leaf} strokeWidth="4" strokeLinecap="round">
        <path d="M144 40a22 22 0 1 1-6 30" />
        <path d="M140 34l4 8-9 1" />
      </g>
    </svg>
  );
}

/** Récompense : trophée et confettis. */
export function ArtTrophy({ className = '' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Trophée et confettis">
      <path d="M76 24h48v18a24 24 0 0 1-48 0Z" fill={gold} />
      <path d="M76 30H62a14 14 0 0 0 16 20M124 30h14a14 14 0 0 1-16 20" fill="none" stroke={gold} strokeWidth="4" />
      <rect x="94" y="66" width="12" height="18" rx="3" fill={clayDeep} />
      <rect x="78" y="84" width="44" height="9" rx="4.5" fill={cream} />
      <path d="M100 40l3.5 7 8 1-6 5.5 1.6 8-7.1-3.8-7.1 3.8L94 53.5 88 48l8-1Z" fill="#fff6d8" opacity="0.9" />
      <g className="anim-float" fill={clay}>
        <circle cx="152" cy="30" r="3.5" />
        <circle cx="44" cy="44" r="3" />
        <rect x="166" y="52" width="6" height="3" rx="1.5" />
      </g>
      <g className="anim-float-slow" fill={sky}>
        <circle cx="36" cy="22" r="2.5" />
        <rect x="60" y="14" width="5" height="3" rx="1.5" />
      </g>
    </svg>
  );
}
