// Écran « Modération » (fiche §13.8, §13.16 rang 5) : la console unique du
// modérateur. Une file de signalements, quatre actions d'un tap, un journal de
// 6 mois et l'interrupteur général de la communauté.
//
// Elle vit sur l'appareil du modérateur (comme le reste : rien n'est envoyé) et
// lit le drapeau distant `config/community.enabled` quand il est accessible.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Ban,
  Check,
  EyeOff,
  Flag,
  Info,
  Power,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  isCommunityEnabled,
  loadModerationState,
  openReports,
  resolveReport,
  saveModerationState,
  type ModerationAction,
  type ModerationState,
  type ReportEntry,
} from '../lib/moderation';
import { fetchRemoteCommunitySwitch } from '../lib/communitySync';
import { communityDayKey } from '../lib/communityDaily';

const ACTION_LABEL: Record<ModerationAction, string> = {
  hide: 'Contenu masqué',
  restore: 'Contenu restauré',
  ban: 'Pseudo banni',
  ignore: 'Signalement ignoré',
};

const STATUS_LABEL: Record<ReportEntry['status'], string> = {
  open: 'À traiter',
  hidden: 'Masqué',
  restored: 'Restauré',
  banned: 'Pseudo banni',
  ignored: 'Ignoré',
};

function shortDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${communityDayKey(d)} ${`${d.getHours()}`.padStart(2, '0')}:${`${d.getMinutes()}`.padStart(2, '0')}`;
}

export default function ModerationPage() {
  const [mod, setMod] = useState<ModerationState | null>(null);
  const [remoteEnabled, setRemoteEnabled] = useState<boolean | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const saved = await loadModerationState();
      if (!alive) return;
      setMod(saved);
      const remote = await fetchRemoteCommunitySwitch();
      if (alive) setRemoteEnabled(remote);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!mod) {
    return (
      <div className="p-6 text-center text-sm text-stone-400">Chargement…</div>
    );
  }

  const enabled = isCommunityEnabled(mod, remoteEnabled);
  const pending = openReports(mod);

  const apply = (next: ModerationState, message: string) => {
    setMod(next);
    setNotice(message);
    void saveModerationState(next);
  };

  const act = (report: ReportEntry, action: ModerationAction) => {
    apply(resolveReport(mod, report.id, action), `${ACTION_LABEL[action]} : ${report.pseudo}.`);
  };

  const togglePause = () => {
    const next = { ...mod, pausedLocally: !mod.pausedLocally };
    apply(
      next,
      next.pausedLocally
        ? 'Communauté en pause sur cet appareil.'
        : 'Communauté réactivée sur cet appareil.',
    );
  };

  return (
    <div className="space-y-4 p-4 pt-6">
      <header className="flex items-center gap-3">
        <Link
          to="/communaute"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-100 text-stone-600"
          aria-label="Retour à la communauté"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-stone-900">Modération</h1>
          <p className="text-xs text-stone-500">Une file, quatre actions, un journal.</p>
        </div>
      </header>

      {notice && (
        <p className="flex items-center gap-1.5 rounded-xl bg-emerald-950/40 px-3 py-2 text-[11px] font-semibold text-emerald-200">
          <Check size={13} /> {notice}
        </p>
      )}

      {/* Interrupteur général */}
      <div className="card space-y-2 !p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
          <Power size={16} className="text-brand-700" /> Interrupteur général
        </p>
        <p className="text-xs text-stone-500">
          État :{' '}
          <span className={enabled ? 'font-bold text-emerald-300' : 'font-bold text-amber-300'}>
            {enabled ? 'communauté active' : 'communauté en pause'}
          </span>
          {remoteEnabled === false ? ' · pause décidée côté serveur' : ''}.
        </p>
        <button
          type="button"
          onClick={togglePause}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
            mod.pausedLocally ? 'bg-emerald-700 text-white' : 'bg-amber-700 text-white'
          }`}
        >
          <Power size={13} /> {mod.pausedLocally ? 'Réactiver sur cet appareil' : 'Mettre en pause sur cet appareil'}
        </button>
        <p className="text-[11px] leading-relaxed text-stone-500">
          Pour couper la communauté pour tout le monde, l’admin passe{' '}
          <span className="font-mono">config/community.enabled</span> à <span className="font-mono">false</span>{' '}
          : tous les appareils lisent ce drapeau, sans publier de version.
        </p>
      </div>

      {/* File des signalements */}
      <div className="card space-y-3 !p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
          <Flag size={16} className="text-brand-700" /> Signalements à traiter ({pending.length})
        </p>
        {pending.length === 0 && (
          <p className="text-xs text-stone-400">Aucun signalement en attente.</p>
        )}
        {pending.map((report) => (
          <div key={report.id} className="space-y-2 rounded-xl bg-sand-100 p-3 ring-1 ring-sand-200">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <p className="font-bold text-brand-800">
                {report.pseudo}
                <span className="ml-1.5 font-normal text-stone-400">salon {report.salonId}</span>
              </p>
              <span className="text-stone-400">{shortDateTime(report.reportedAt)}</span>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm text-stone-900">{report.text}</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => act(report, 'hide')}
                className="flex items-center gap-1 rounded-lg bg-stone-700 px-2 py-1 text-[11px] font-bold text-white"
              >
                <EyeOff size={12} /> Masquer
              </button>
              <button
                type="button"
                onClick={() => act(report, 'restore')}
                className="flex items-center gap-1 rounded-lg bg-emerald-700 px-2 py-1 text-[11px] font-bold text-white"
              >
                <RotateCcw size={12} /> Restaurer
              </button>
              <button
                type="button"
                onClick={() => act(report, 'ban')}
                className="flex items-center gap-1 rounded-lg bg-red-800 px-2 py-1 text-[11px] font-bold text-white"
              >
                <Ban size={12} /> Bannir le pseudo
              </button>
              <button
                type="button"
                onClick={() => act(report, 'ignore')}
                className="flex items-center gap-1 rounded-lg bg-sand-200 px-2 py-1 text-[11px] font-bold text-stone-600"
              >
                <Check size={12} /> Ignorer
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pseudos masqués */}
      {mod.mutedPseudos.length > 0 && (
        <div className="card space-y-1.5 !p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-400">
            <Ban size={13} /> Pseudos masqués
          </p>
          <p className="text-xs text-stone-500">{mod.mutedPseudos.join(', ')}</p>
        </div>
      )}

      {/* Journal */}
      <div className="card space-y-2 !p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
          <ShieldCheck size={16} className="text-brand-700" /> Journal (6 mois)
        </p>
        {mod.log.length === 0 ? (
          <p className="text-xs text-stone-400">Aucune action pour le moment.</p>
        ) : (
          <ul className="space-y-1.5">
            {[...mod.log]
              .reverse()
              .slice(0, 30)
              .map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                  <span>
                    <span className="font-semibold text-stone-700">{ACTION_LABEL[entry.action]}</span> ·{' '}
                    {entry.pseudo}
                  </span>
                  <span className="text-stone-400">{shortDateTime(entry.at)}</span>
                </li>
              ))}
          </ul>
        )}
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-stone-500">
          <Info size={12} className="mt-0.5 shrink-0" /> Les signalements traités restent listés
          plus bas dans l’historique local.
        </p>
      </div>

      {/* Historique des signalements traités */}
      {mod.reports.some((r) => r.status !== 'open') && (
        <div className="card space-y-2 !p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
            Signalements traités
          </p>
          <ul className="space-y-1.5">
            {mod.reports
              .filter((r) => r.status !== 'open')
              .slice(0, 20)
              .map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                  <span className="truncate">
                    {r.pseudo} · <span className="text-stone-400">{STATUS_LABEL[r.status]}</span>
                  </span>
                  <span className="shrink-0 text-stone-400">{r.handledAt ? shortDateTime(r.handledAt) : ''}</span>
                </li>
              ))}
          </ul>
        </div>
      )}

      {/* Rappel si l'utilisateur ouvre la console sans donnée */}
      {mod.reports.length === 0 && mod.log.length === 0 && (
        <p className="px-1 text-[11px] text-stone-400">
          Les signalements faits depuis l’écran Communauté arrivent ici automatiquement.
        </p>
      )}
    </div>
  );
}
