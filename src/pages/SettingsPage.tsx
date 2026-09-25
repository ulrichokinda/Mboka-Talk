import { Eye, Info, Volume2, PlayCircle, RotateCcw } from 'lucide-react';
import { store, useMboka } from '../lib/store';

/** Ligne réglage : libellé + description + interrupteur accessible. */
function ToggleRow({
  icon: Icon,
  label,
  desc,
  value,
  onChange,
}: {
  icon: typeof Volume2;
  label: string;
  desc: string;
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <Icon size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-stone-900">{label}</p>
          <p className="text-xs text-stone-500">{desc}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => onChange(!value)}
        className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition ${
          value ? 'bg-brand-600' : 'bg-stone-300'
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow transition ${
            value ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  useMboka();
  const s = store.settings;

  return (
    <div className="space-y-4 p-4 pt-6">
      <h1 className="text-2xl font-extrabold text-stone-900">Réglages</h1>

      {/* Son & audio */}
      <div className="card divide-y divide-sand-200">
        <ToggleRow
          icon={Volume2}
          label="Son"
          value={s.soundEnabled}
          onChange={(v) => void store.setSettings({ soundEnabled: v })}
          desc="Joue automatiquement la prononciation dans les leçons, les exercices d'écoute et la révision."
        />
        <ToggleRow
          icon={PlayCircle}
          label="Lecture automatique des leçons"
          value={s.autoPlay}
          onChange={(v) => void store.setSettings({ autoPlay: v })}
          desc="Déclenche l'audio dès qu'une étape s'affiche, sans appuyer sur « écouter »."
        />
        <ToggleRow
          icon={Eye}
          label="Transcriptions des écoutes"
          value={s.showTranscripts}
          onChange={(v) => void store.setSettings({ showTranscripts: v })}
          desc="Affiche le texte EN/FR des dialogues d'écoute. Caché par défaut : ton oreille d'abord."
        />
      </div>
      <p className="px-1 text-xs text-stone-400">
        💡 Les boutons « écouter » restent disponibles pour relire une phrase à la demande, même si
        l'audio automatique est coupé.
      </p>

      {/* Données */}
      <div className="card">
        <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
          <Info size={16} className="text-brand-700" /> Vie privée & données
        </p>
        <p className="mt-1.5 text-sm text-stone-500">
          Ta progression, tes cartes et tes réglages sont stockés uniquement sur cet appareil
          (IndexedDB). Rien n'est envoyé sur internet : l'app fonctionne 100 % hors-ligne.
        </p>
        <p className="mt-2 text-xs text-stone-400">
          Pour tout effacer (XP, leçons, révision) : ouvre l'onglet Progrès → « Réinitialiser ma
          progression ».
        </p>
      </div>

      {/* À propos */}
      <div className="card flex items-center justify-between">
        <p className="text-sm text-stone-500">Mboka Talk — prototype V1</p>
        <span className="chip">
          <RotateCcw size={12} /> offline-first
        </span>
      </div>
    </div>
  );
}
