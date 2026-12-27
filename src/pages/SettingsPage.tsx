import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Eye,
  Gauge,
  Info,
  Volume2,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  UserRound,
  Wifi,
} from 'lucide-react';
import { store, useMboka } from '../lib/store';
import { auth } from '../lib/auth';
import { planReminder, usualHourLabel, WEEKLY_REMINDER_HOUR } from '../lib/reminders';
import { SPEECH_SPEEDS, normalizeSpeechSpeed, speedLabel } from '../lib/speechRate';
import { nativeNotificationsAvailable } from '../lib/notifications';
import { speak } from '../lib/tts';
import { LANGUAGES } from '../lib/i18n';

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
          className={`block h-5 w-5 rounded-full bg-sand-50 shadow transition ${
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
  // État de permission lu au montage (et re-rendu via useMboka après accord).
  const [permission, setPermission] = useState<'granted' | 'denied' | 'default' | 'unsupported'>('default');
  useEffect(() => {
    if (typeof Notification === 'undefined') {
      setPermission('unsupported');
    } else {
      setPermission(Notification.permission);
    }
  }, []);
  const plan = planReminder(store.progress, permission);
  // Sur Android, les rappels passent par le plugin natif (AlarmManager) : ils
  // fonctionnent même quand l'API Notification du WebView refusé/absent.
  const native = nativeNotificationsAvailable();

  return (
    <div className="space-y-4 p-4 pt-6">
      <h1 className="text-2xl font-extrabold text-stone-900">Réglages</h1>

      {/* Compte (fiche §12.1) : entrée vers connexion ou profil */}
      {store.isSignedIn() ? (
        <Link to="/profile" className="card flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <UserRound size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-stone-900">
              {store.account?.displayName || store.account?.email || store.account?.phone}
            </span>
            <span className="block truncate text-xs text-stone-400">
              Mon compte · mes packs et mes achats
            </span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-stone-300" />
        </Link>
      ) : (
        <div className="card">
          <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
            <UserRound size={16} className="text-brand-700" /> Compte
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Crée un compte pour retrouver tes packs payés sur un autre téléphone. Sans compte, tout
            fonctionne déjà hors-ligne.
          </p>
          <Link
            to="/auth"
            state={{ from: '/profile' }}
            className="btn-primary mt-3 w-full"
          >
            <ShieldCheck size={16} /> Se connecter ou m'inscrire
          </Link>
          {!auth.firebaseEnabled && (
            <p className="mt-2 text-center text-xs text-amber-300">
              Mode démonstration local (Firebase non configuré).
            </p>
          )}
        </div>
      )}

      {/* Langue de l'interface (fiche §8.1) */}
      <div className="card">
        <p className="text-sm font-bold text-stone-900">Langue de l'application</p>
        <p className="mt-0.5 text-xs text-stone-500">
          L'interface s'affiche dans ta langue. Le contenu anglais reste le même.
        </p>
        <div className="mt-3 grid gap-2">
          {LANGUAGES.map((lang) => {
            const active = (store.settings.uiLang ?? 'fr') === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => void store.setSettings({ uiLang: lang.code })}
                className={`flex items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-brand-600 bg-brand-50'
                    : 'border-sand-200 bg-sand-50 hover:border-brand-300'
                }`}
              >
                <span>
                  <span className="block text-sm font-semibold text-stone-900">{lang.name}</span>
                  <span className="block text-xs text-stone-400">{lang.countries}</span>
                </span>
                {active && (
                  <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">
                    actif
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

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
        {/* Vitesse de la prononciation : 0,5× / 1× / 2×, appliquée partout */}
        <div className="py-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <Gauge size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-stone-900">Vitesse de la voix</p>
              <p className="text-xs text-stone-500">
                Ralentis pour saisir les sons, accélère quand tu révises. S'applique à toute la
                prononciation de l'app.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {SPEECH_SPEEDS.map((speed) => {
                  const active = normalizeSpeechSpeed(s.speechSpeed) === speed;
                  return (
                    <button
                      key={speed}
                      type="button"
                      aria-pressed={active}
                      onClick={() => void store.setSettings({ speechSpeed: speed })}
                      className={`rounded-xl border px-3 py-1.5 text-sm font-bold transition ${
                        active
                          ? 'border-brand-600 bg-brand-50 text-brand-800'
                          : 'border-sand-200 bg-sand-100 text-stone-600 hover:border-brand-300'
                      }`}
                    >
                      {speedLabel(speed)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => speak("Hello! Let's practise English together.")}
                  aria-label="Écouter un exemple à cette vitesse"
                  title="Écouter un exemple"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-800 transition hover:bg-brand-200 active:scale-90"
                >
                  <Volume2 size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
        <ToggleRow
          icon={Eye}
          label="Transcriptions des écoutes"
          value={s.showTranscripts}
          onChange={(v) => void store.setSettings({ showTranscripts: v })}
          desc="Affiche le texte EN/FR des dialogues d'écoute. Caché par défaut : ton oreille d'abord."
        />
        {(permission !== 'unsupported' || native) && (
          <ToggleRow
            icon={Bell}
            label="Rappel quotidien intelligent"
            value={Boolean(s.remindersEnabled) && (native || permission === 'granted')}
            onChange={(v) => (v ? void store.enableReminders() : void store.disableReminders())}
            desc={
              plan.reliable && plan.hour !== null
                ? `Une notification à ton heure habituelle (${usualHourLabel(plan.hour)}) — jamais si tu as déjà révisé.`
                : 'Une notification à ton heure habituelle, apprise tout seul. Reviens quelques jours et on la calera.'
            }
          />
        )}
        <ToggleRow
          icon={CalendarDays}
          label="Annonce du concours le lundi"
          value={s.weeklyReminderEnabled !== false}
          onChange={(v) => void store.setWeeklyReminder(v)}
          desc={
            native
              ? `Notification chaque lundi à ${WEEKLY_REMINDER_HOUR} h, et annonce à la première ouverture de la semaine.`
              : "Annonce à la première ouverture de la semaine (et notification le lundi dans l'app Android)."
          }
        />
      </div>

      {/* Mode économie de données (fiche §8.3) */}
      <div className="card divide-y divide-sand-200">
        <ToggleRow
          icon={Wifi}
          label="Mode économie de données"
          value={Boolean(s.dataSaver)}
          onChange={(v) => void store.setSettings({ dataSaver: v })}
          desc="Utilise la voix du téléphone au lieu des fichiers audio — ton forfait data n'est pas consommé."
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

      {/* Console du modérateur (fiche §13.16 rang 5) */}
      <Link to="/moderation" className="card flex items-center justify-between !p-4">
        <span>
          <span className="block text-sm font-semibold text-stone-900">Console de modération</span>
          <span className="block text-xs text-stone-500">
            Signalements, actions d’un tap, journal et interrupteur de la communauté.
          </span>
        </span>
        <ShieldCheck size={16} className="shrink-0 text-brand-700" />
      </Link>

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
