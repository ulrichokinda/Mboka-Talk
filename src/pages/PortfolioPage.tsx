// Écran « Portfolio de preuves » (fiche §13.16 rang 11) : un récapitulatif
// exportable de ce que l'apprenant sait faire. Calculé sur l'appareil, prêt à
// partager sur WhatsApp ou à enregistrer en .txt.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Download, FileText, Share2 } from 'lucide-react';
import { loadCommunityState, type CommunityState } from '../lib/community';
import { buildPortfolio, portfolioFilename, portfolioText, type Portfolio } from '../lib/portfolio';
import { whatsappShareUrl } from '../lib/referrals';
import { useMboka } from '../lib/store';

export default function PortfolioPage() {
  const store = useMboka();
  const [community, setCommunity] = useState<CommunityState | null>(null);
  const [text, setText] = useState('');
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const saved = await loadCommunityState();
      if (!alive) return;
      setCommunity(saved);
      const built = buildPortfolio({ progress: store.progress, community: saved });
      setPortfolio(built);
      setText(portfolioText(built));
    })();
    return () => {
      alive = false;
    };
  }, [store.progress]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice('Portfolio copié. Tu peux le coller où tu veux.');
    } catch {
      setNotice('Copie impossible sur cet appareil : utilise le téléchargement.');
    }
  };

  const download = () => {
    if (!portfolio) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = portfolioFilename(portfolio);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setNotice('Fichier .txt enregistré.');
  };

  const share = () => {
    if (!text) return;
    window.open(whatsappShareUrl(text), '_blank', 'noopener');
  };

  return (
    <div className="space-y-4 p-4 pt-6">
      <header className="flex items-center gap-3">
        <Link
          to="/profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-100 text-stone-600"
          aria-label="Retour au profil"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-stone-900">Mon portfolio</h1>
          <p className="text-xs text-stone-500">Ce que tu sais faire, à montrer ou à envoyer.</p>
        </div>
      </header>

      {notice && (
        <p className="flex items-center gap-1.5 rounded-xl bg-emerald-950/40 px-3 py-2 text-[11px] font-semibold text-emerald-200">
          <Check size={13} /> {notice}
        </p>
      )}

      {!portfolio ? (
        <p className="text-center text-sm text-stone-400">Chargement…</p>
      ) : (
        <>
          <div className="card space-y-2 !p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <FileText size={16} className="text-brand-700" /> {portfolio.name} · niveau {portfolio.level}
            </p>
            <ul className="space-y-1 text-xs leading-relaxed text-stone-600">
              <li>• {portfolio.lessonsDone}/{portfolio.lessonsTotal} leçons terminées</li>
              <li>
                • {portfolio.soundsMastered}/{portfolio.soundsTotal} fiches « Sons difficiles »
                maîtrisées
              </li>
              <li>
                • {portfolio.writingDone} messages écrits · {portfolio.listeningDone} écoutes ·{' '}
                {portfolio.storiesDone} histoires
              </li>
              <li>• {portfolio.conversationsDone} conversations guidées terminées</li>
              <li>• {portfolio.chaptersPassed} test(s) de chapitre réussi(s)</li>
              <li>
                • Communauté : {portfolio.postsWritten} phrase(s) écrite(s),{' '}
                {portfolio.correctionsProposed} correction(s) proposée(s),{' '}
                {portfolio.correctionsAccepted} acceptée(s)
              </li>
              <li>
                • {portfolio.xp} XP · série de {portfolio.streak} jour(s)
              </li>
            </ul>
            <p className="text-[11px] text-stone-400">
              {community?.profile
                ? 'Calculé sur cet appareil à partir de ta progression réelle.'
                : 'Crée ton pseudo dans la communauté pour signer ton portfolio.'}
            </p>
          </div>

          <div className="card !p-3">
            <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-stone-600">
              {text}
            </pre>
          </div>

          <div className="grid gap-2">
            <button type="button" onClick={share} className="btn-primary w-full !py-2.5 text-sm">
              <Share2 size={15} /> Partager sur WhatsApp
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={copy} className="btn-outline flex-1 !py-2 text-xs">
                <Copy size={14} /> Copier
              </button>
              <button type="button" onClick={download} className="btn-outline flex-1 !py-2 text-xs">
                <Download size={14} /> Télécharger .txt
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
