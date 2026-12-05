import { Link } from 'react-router-dom';
import { ArrowLeft, Award, Compass, Share2, ShieldCheck } from 'lucide-react';
import { store, useMboka } from '../lib/store';
import {
  chapterCertificateExpiry,
  chapterCertificateParams,
  chapterCertificateShareMessage,
  chapterLevelTitle,
  formatCertificateCode,
} from '../lib/certificate';
import { formatCertificateDay } from '../lib/certificateCard';
import { whatsappShareUrl } from '../lib/referrals';

/**
 * « Mes certificats » : les certificats de chapitre émis sur cet appareil.
 * Ils sont calculés et conservés localement (aucun serveur) — un seul par
 * chapitre, le dernier émis. L'écran sert à retrouver la preuve, la revérifier
 * ou la repartager plus tard, sans refaire le test.
 */
export default function ChapterCertificatesPage() {
  useMboka();
  const certificates = store.chapterCertificates;

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/parcours" className="flex items-center gap-1 text-xs font-semibold text-stone-500">
        <ArrowLeft size={14} /> Parcours
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Mes certificats</h1>
        <p className="text-sm text-stone-500">
          Chaque chapitre validé laisse un certificat vérifiable sur cet appareil. Aucun envoi,
          aucun compte : tout reste sur ton téléphone.
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="card space-y-3 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <Award size={26} />
          </span>
          <p className="text-sm font-bold text-stone-900">Aucun certificat pour l’instant</p>
          <p className="text-sm text-stone-500">
            Réussis le test de passage d’un chapitre (7 bonnes réponses sur 8) pour en obtenir un.
          </p>
          <Link to="/parcours" className="btn-primary w-full">
            <Compass size={16} /> Aller au parcours
          </Link>
        </div>
      ) : (
        certificates.map((certificate) => {
          const verifyTo = `/certificat/${certificate.id}?${chapterCertificateParams(
            certificate,
          ).toString()}`;
          return (
            <div key={certificate.id} className="card space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                    Certificat de chapitre
                  </p>
                  <p className="text-sm font-bold text-stone-900">{certificate.chapterTitle}</p>
                  <p className="text-xs text-stone-500">
                    Niveau {certificate.level} · {chapterLevelTitle(certificate.level)}
                  </p>
                </div>
                <Award size={20} className="shrink-0 text-amber-600" />
              </div>

              <p className="text-xs text-stone-500">
                {certificate.unitsDone}/{certificate.unitsTotal} unités validées ·{' '}
                {formatCertificateDay(certificate.date)}
              </p>
              {certificate.unitsDone < certificate.unitsTotal && (
                <p className="text-[11px] text-stone-400">
                  Validé par le test de passage — les unités restantes restent ouvertes.
                </p>
              )}

              <p className="font-mono text-lg font-extrabold tracking-widest text-brand-800">
                {formatCertificateCode(certificate.id)}
              </p>
              <p className="text-[11px] text-stone-400">
                Valable jusqu’au {formatCertificateDay(chapterCertificateExpiry(certificate))}.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      whatsappShareUrl(chapterCertificateShareMessage(certificate)),
                      '_blank',
                      'noopener',
                    )
                  }
                  className="btn-outline flex-1 !py-2 text-xs"
                >
                  <Share2 size={14} /> WhatsApp
                </button>
                <Link to={verifyTo} className="btn-ghost flex-1 !py-2 text-xs">
                  <ShieldCheck size={14} /> Vérifier
                </Link>
              </div>
            </div>
          );
        })
      )}

      <p className="pb-2 text-center text-[11px] text-stone-400">
        Niveau estimé par Mboka Talk — ni CEFR officiel, ni certification d’État.
      </p>
    </div>
  );
}
