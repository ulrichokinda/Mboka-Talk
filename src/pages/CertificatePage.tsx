// Écran « Mon certificat de niveau » (fiche §13.17.8, V1.5) : le niveau vient
// du test existant, le code est calculé localement, la carte-image est dessinée
// sur l'appareil. Aucun envoi, aucun compte, aucun backend — le partage passe
// par le partage système ou WhatsApp, comme le parrainage (§7.3).

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Check,
  Copy,
  Download,
  Info,
  Share2,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  DEFAULT_CERTIFICATE_NAME,
  buildCertificate,
  certificateExpiry,
  certificateMatches,
  certificateParams,
  certificateShareMessage,
  certificateVerifyUrl,
  formatCertificateCode,
  loadCertificate,
  saveCertificate,
  type Certificate,
} from '../lib/certificate';
import { certificateCard, certificateCardBlob, formatCertificateDay } from '../lib/certificateCard';
import { whatsappShareUrl } from '../lib/referrals';
import { store, useMboka } from '../lib/store';

export default function CertificatePage() {
  useMboka();
  const placement = store.progress.placement;

  const [cert, setCert] = useState<Certificate | null>(null);
  const [name, setName] = useState(DEFAULT_CERTIFICATE_NAME);
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  // Un seul certificat par passage de test : on réutilise celui de l'appareil
  // s'il correspond encore, sinon on en émet un nouveau.
  useEffect(() => {
    let alive = true;
    void loadCertificate().then((saved) => {
      if (!alive || !placement) return;
      const next = certificateMatches(saved, placement)
        ? (saved as Certificate)
        : buildCertificate(placement);
      setCert(next);
      setName(next.name);
      if (!certificateMatches(saved, placement)) void saveCertificate(next);
    });
    return () => {
      alive = false;
    };
  }, [placement]);

  // Aperçu : le même dessin que l'image partagée (pas de divergence écran/image).
  useEffect(() => {
    if (!cert) {
      setPreview(null);
      return;
    }
    try {
      setPreview(certificateCard(cert).toDataURL('image/png'));
    } catch {
      setPreview(null);
      setNote('Cet appareil ne peut pas dessiner la carte : le code reste vérifiable.');
    }
  }, [cert]);

  const verifyLink = useMemo(() => (cert ? certificateVerifyUrl(cert) : ''), [cert]);

  if (!placement) {
    return (
      <div className="space-y-5 p-4 pt-6">
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
          <ArrowLeft size={14} /> Accueil
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
          <Award size={22} className="text-brand-600" /> Mon certificat
        </h1>
        <div className="card space-y-3">
          <p className="text-sm text-stone-500">
            Le certificat reprend le résultat du <strong>petit test de niveau</strong> (4 minutes,
            12 questions). Tu n'en as pas encore passé : le certificat n'aurait rien à certifier.
          </p>
          <Link to="/placement" className="btn-primary w-full">
            <Target size={16} /> Passer le test de niveau
          </Link>
          <p className="text-xs text-stone-400">
            Le test est optionnel et ne bloque rien : il sert seulement à situer ton départ.
          </p>
        </div>
      </div>
    );
  }

  if (!cert) {
    return (
      <div className="space-y-4 p-4 pt-6">
        <h1 className="text-2xl font-extrabold text-stone-900">Mon certificat</h1>
        <p className="text-sm text-stone-500">Préparation du certificat…</p>
      </div>
    );
  }

  const applyName = () => {
    const next = buildCertificate(placement, name);
    setCert(next);
    setName(next.name);
    setNote(next.name === DEFAULT_CERTIFICATE_NAME ? 'Pseudo conservé : rien d’obligatoire.' : null);
    void saveCertificate(next);
  };

  const download = async () => {
    try {
      const blob = await certificateCardBlob(cert);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `certificat-mboka-${cert.id}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setNote('Image enregistrée dans tes téléchargements.');
    } catch {
      setNote('Téléchargement impossible sur cet appareil — essaie « Partager ».');
    }
  };

  const share = async () => {
    const message = certificateShareMessage(cert, verifyLink);
    try {
      const blob = await certificateCardBlob(cert);
      const file = new File([blob], `certificat-mboka-${cert.id}.png`, { type: 'image/png' });
      const payload = { files: [file], text: message, title: 'Mon certificat Mboka Talk' };
      if (typeof navigator.canShare === 'function' && navigator.canShare(payload)) {
        await navigator.share(payload);
        setNote('Partage ouvert : choisis WhatsApp.');
        return;
      }
    } catch {
      /* partage annulé ou indisponible : on retombe sur le téléchargement */
    }
    await download();
    window.open(whatsappShareUrl(message), '_blank', 'noopener');
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(formatCertificateCode(cert.id));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setNote('Copie indisponible : le code reste affiché à l’écran.');
    }
  };

  return (
    <div className="space-y-5 p-4 pt-6">
      <header className="space-y-2">
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
          <ArrowLeft size={14} /> Accueil
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
          <Award size={22} className="text-brand-600" /> Mon certificat de niveau
        </h1>
        <p className="text-sm text-stone-500">
          Ton niveau <strong>{cert.level.toUpperCase()}</strong> du{' '}
          {formatCertificateDay(cert.date)} — une carte à montrer à un employeur ou à partager sur
          WhatsApp. Valable jusqu'au {formatCertificateDay(certificateExpiry(cert))}.
        </p>
      </header>

      {preview ? (
        <div className="overflow-hidden rounded-3xl ring-1 ring-sand-200 shadow-xl shadow-black/40">
          <img
            src={preview}
            alt={`Certificat de niveau ${cert.level.toUpperCase()} au nom de ${cert.name}`}
            className="block w-full"
          />
        </div>
      ) : (
        <div className="card space-y-2 text-center">
          <Award size={28} className="mx-auto text-brand-600" />
          <p className="text-sm text-stone-500">
            Aperçu indisponible sur cet appareil : le code et le lien restent utilisables.
          </p>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn-primary" onClick={() => void share()}>
          <Share2 size={16} /> Partager
        </button>
        <button type="button" className="btn-outline" onClick={() => void download()}>
          <Download size={16} /> Enregistrer l'image
        </button>
      </div>

      <div className="card space-y-3">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Nom affiché sur la carte
        </p>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder={DEFAULT_CERTIFICATE_NAME}
            className="min-w-0 flex-1 rounded-xl border-2 border-sand-300 bg-sand-50 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500"
          />
          <button type="button" className="btn-outline !px-3" onClick={applyName}>
            <Check size={16} /> Mettre à jour
          </button>
        </div>
        <p className="text-xs leading-snug text-stone-400">
          Pseudo par défaut, jamais obligatoire. Changer le nom change le code : repartage la carte
          ensuite. Une image partagée ne se reprend pas — n'y mets que ce que tu acceptes de rendre
          public.
        </p>
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
              Code de vérification
            </p>
            <p className="font-mono text-2xl font-extrabold tracking-widest text-brand-800">
              {formatCertificateCode(cert.id)}
            </p>
          </div>
          <button
            type="button"
            className="btn-outline !p-2.5"
            onClick={() => void copyCode()}
            aria-label="Copier le code"
          >
            {copied ? <Check size={18} className="text-success-600" /> : <Copy size={18} />}
          </button>
        </div>
        <Link
          to={`/certificat/${cert.id}?${certificateParams(cert).toString()}`}
          className="btn-outline w-full !justify-start !py-2.5 text-xs"
        >
          <ShieldCheck size={16} className="shrink-0" /> Voir la page de vérification
        </Link>
        <p className="break-all text-[11px] leading-snug text-stone-400">{verifyLink}</p>
      </div>

      {note && (
        <p className="rounded-xl bg-sand-100 px-3 py-2 text-xs font-semibold text-stone-600 ring-1 ring-sand-200">
          {note}
        </p>
      )}

      <div className="card border-dashed !border-amber-700/70 !bg-amber-950/40">
        <p className="flex items-center gap-2 text-sm font-semibold text-amber-200">
          <Info size={15} /> Ce que ce certificat est — et n'est pas
        </p>
        <ul className="mt-2 space-y-1.5 text-xs leading-snug text-amber-100/80">
          <li>
            ✅ Un <strong>niveau estimé</strong> par Mboka Talk, à partir de {cert.asked} questions
            d'écoute, de vocabulaire et de lecture.
          </li>
          <li>
            ✅ Un code <strong>vérifiable</strong> : toute retouche du niveau, de la date, du score
            ou du nom invalide le lien.
          </li>
          <li>
            ❌ Pas un diplôme, pas un score CEFR officiel, pas une preuve d'identité — un employeur
            reste libre de tester à l'oral.
          </li>
        </ul>
      </div>

      <p className="pb-2 text-center text-[11px] text-stone-400">
        Tout est calculé sur ton téléphone : aucune donnée n'est envoyée.
      </p>
    </div>
  );
}
