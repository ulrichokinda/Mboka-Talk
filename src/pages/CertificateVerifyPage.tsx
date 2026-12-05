// Page de vérification d'un certificat (fiche §13.17.8) : le code est recalculé
// **sur l'appareil** à partir des données du lien. Aucun serveur, donc aucune
// panne possible — et une limite affichée clairement : on vérifie que le code
// correspond aux données, pas l'identité de la personne ni un niveau CEFR.
//
// Deux périmètres partagent la même page : le certificat de niveau (test de
// placement) et le certificat de chapitre (parcours). Le paramètre `k=chapter`
// départage les deux jeux de données ; le code, lui, se recalcule pareil.

import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Award, CheckCircle2, Info, ShieldAlert, ShieldX, TimerOff } from 'lucide-react';
import {
  certificateLevelHint,
  certificateLevelTitle,
  chapterLevelTitle,
  formatCertificateCode,
  verifyCertificate,
  verifyChapterCertificate,
  type CertificateCheck,
} from '../lib/certificate';
import { formatCertificateDay } from '../lib/certificateCard';

const STATUS: Record<
  CertificateCheck,
  { title: string; tone: string; icon: typeof CheckCircle2; body: string }
> = {
  ok: {
    title: 'Code vérifié',
    tone: 'bg-success-50 !ring-success-200 text-success-700',
    icon: CheckCircle2,
    body: 'Le code correspond exactement au niveau, à la date, au score et au nom affichés.',
  },
  expired: {
    title: 'Certificat périmé',
    tone: 'bg-amber-950/50 !ring-amber-800/70 text-amber-200',
    icon: TimerOff,
    body: 'Le code est authentique, mais le certificat a dépassé ses 12 mois de validité. Un nouveau test en émet un autre.',
  },
  mismatch: {
    title: 'Code incohérent',
    tone: 'bg-red-950/50 !ring-red-800/70 text-red-300',
    icon: ShieldX,
    body: 'Ces informations ne correspondent pas au code du lien : la carte a probablement été retouchée. Demande la carte d’origine.',
  },
  incomplete: {
    title: 'Lien incomplet',
    tone: 'bg-sand-100 !ring-sand-200 text-stone-600',
    icon: ShieldAlert,
    body: 'Le code seul ne suffit pas : il faut le lien complet imprimé sous le code sur la carte (il contient le niveau, la date, le score et le nom).',
  },
};

/** Corps du message pour un certificat de chapitre (mêmes statuts, autre périmètre). */
const CHAPTER_BODY: Record<CertificateCheck, string> = {
  ok: 'Le code correspond exactement au chapitre, au niveau, aux unités validées, à la date et au nom affichés.',
  expired:
    'Le code est authentique, mais ce certificat de chapitre a dépassé ses 12 mois de validité. Repasser le test en émet un autre.',
  mismatch:
    'Ces informations ne correspondent pas au code du lien : le certificat a probablement été retouché. Demande la carte d’origine.',
  incomplete:
    'Le code seul ne suffit pas : il faut le lien complet imprimé sous le code (chapitre, niveau, unités validées, date et nom).',
};

export default function CertificateVerifyPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const search = params.toString();
  const isChapter = params.get('k') === 'chapter';

  const placementCheck = useMemo(
    () => (isChapter ? null : verifyCertificate(id, new URLSearchParams(search))),
    [id, search, isChapter],
  );
  const chapterCheck = useMemo(
    () => (isChapter ? verifyChapterCertificate(id, new URLSearchParams(search)) : null),
    [id, search, isChapter],
  );

  const status: CertificateCheck = chapterCheck?.status ?? placementCheck?.status ?? 'incomplete';
  const certificate = placementCheck?.certificate ?? null;
  const chapter = chapterCheck?.certificate ?? null;
  const view = STATUS[status];
  const Icon = view.icon;
  const body = chapter ? CHAPTER_BODY[status] : view.body;

  return (
    <div className="space-y-5 p-4 pt-6">
      <header className="space-y-2">
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
          <ArrowLeft size={14} /> Accueil
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
          <Award size={22} className="text-brand-600" /> Vérifier un certificat
        </h1>
        <p className="text-sm text-stone-500">
          Vérification faite sur cet appareil, sans réseau : le code est recalculé à partir du lien.
        </p>
      </header>

      <div className={`card space-y-2 !ring-2 ${view.tone}`}>
        <p className="flex items-center gap-2 text-base font-bold">
          <Icon size={20} /> {view.title}
        </p>
        <p className="text-sm opacity-90">{body}</p>
      </div>

      {certificate && (
        <div className="card space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">Niveau</p>
              <p className="text-3xl font-extrabold text-stone-900">
                {certificate.level.toUpperCase()}
              </p>
              <p className="text-sm font-semibold text-brand-800">
                {certificateLevelTitle(certificate.level)}
              </p>
            </div>
            <p className="font-mono text-sm font-bold tracking-widest text-stone-400">
              {formatCertificateCode(certificate.id)}
            </p>
          </div>

          <p className="text-sm text-stone-500">{certificateLevelHint(certificate.level)}</p>

          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Nom affiché</dt>
              <dd className="mt-0.5 font-bold text-stone-800">{certificate.name}</dd>
            </div>
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Test passé le</dt>
              <dd className="mt-0.5 font-bold text-stone-800">
                {formatCertificateDay(certificate.date)}
              </dd>
            </div>
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Score</dt>
              <dd className="mt-0.5 font-bold text-stone-800">
                {certificate.score}/{certificate.asked} réponses justes
              </dd>
            </div>
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Périmètre</dt>
              <dd className="mt-0.5 font-bold text-stone-800">Écoute · vocabulaire · lecture</dd>
            </div>
          </dl>
        </div>
      )}

      {chapter && (
        <div className="card space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
                Chapitre validé
              </p>
              <p className="text-xl font-extrabold text-stone-900">{chapter.chapterTitle}</p>
              <p className="text-sm font-semibold text-brand-800">
                Niveau {chapter.level} · {chapterLevelTitle(chapter.level)}
              </p>
            </div>
            <p className="shrink-0 font-mono text-sm font-bold tracking-widest text-stone-400">
              {formatCertificateCode(chapter.id)}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Nom affiché</dt>
              <dd className="mt-0.5 font-bold text-stone-800">{chapter.name}</dd>
            </div>
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Unités validées</dt>
              <dd className="mt-0.5 font-bold text-stone-800">
                {chapter.unitsDone}/{chapter.unitsTotal}
              </dd>
            </div>
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Chapitre validé le</dt>
              <dd className="mt-0.5 font-bold text-stone-800">
                {formatCertificateDay(chapter.date)}
              </dd>
            </div>
            <div className="rounded-xl bg-sand-100 px-3 py-2">
              <dt className="font-semibold text-stone-400">Périmètre</dt>
              <dd className="mt-0.5 font-bold text-stone-800">Parcours par chapitres</dd>
            </div>
          </dl>
        </div>
      )}

      {chapter ? (
        <div className="card border-dashed !border-brand-300/70 !bg-brand-50/60">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-900">
            <Info size={15} /> Ce que cette vérification prouve
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-snug text-stone-500">
            <li>
              ✅ Que le code correspond au chapitre, au niveau, au nombre d’unités validées, à la
              date et au nom. Retoucher un seul de ces champs casse le code.
            </li>
            <li>
              ✅ Que l’apprenant a réussi le test de passage du chapitre (7 bonnes réponses sur 8),
              sans serveur et sans transmission de données.
            </li>
            <li>
              ❌ Pas un diplôme, pas un niveau CEFR officiel, pas une preuve d’identité — un
              employeur reste libre de tester à l’oral.
            </li>
          </ul>
        </div>
      ) : (
        <div className="card border-dashed !border-brand-300/70 !bg-brand-50/60">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-900">
            <Info size={15} /> Ce que cette vérification prouve
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-snug text-stone-500">
            <li>
              ✅ Que le code correspond aux données affichées : il est calculé à partir du niveau, de
              la date, du score, du nombre de questions et du nom. Retoucher un seul de ces champs
              casse le code.
            </li>
            <li>
              ❌ Pas que la personne qui présente la carte est bien celle qui a passé le test : c'est
              un niveau <strong>estimé</strong>, sans vérification d'identité (fiche §13.9).
            </li>
            <li>
              ❌ Pas un niveau CEFR officiel : Mboka Talk n'est pas un centre d'examen agréé, et la
              carte le dit elle-même.
            </li>
          </ul>
        </div>
      )}

      {chapter ? (
        <Link to="/parcours" className="btn-outline w-full">
          <Award size={16} /> Retour au parcours
        </Link>
      ) : (
        <Link to="/certificat" className="btn-outline w-full">
          <Award size={16} /> Voir mon propre certificat
        </Link>
      )}
    </div>
  );
}
