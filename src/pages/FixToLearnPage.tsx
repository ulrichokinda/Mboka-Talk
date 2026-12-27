// Écran « Corriger pour apprendre » (fiche §13.16 rang 6) : des phrases
// fautives anonymes à corriger, avec correction immédiate. Rien n'est publié,
// rien n'est envoyé : on forme son œil avant de corriger les vraies phrases.

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, RotateCcw, X } from 'lucide-react';
import { FIX_TO_LEARN } from '../data/fixToLearn';
import { checkFixAttempt, pickFixExercises, type FixAttemptResult } from '../lib/fixToLearn';
import { communityDayKey } from '../lib/communityDaily';
import { reasonLabel } from '../lib/community';

const PER_SESSION = 5;

export default function FixToLearnPage() {
  const exercises = useMemo(() => pickFixExercises(communityDayKey(), PER_SESSION, FIX_TO_LEARN), []);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [result, setResult] = useState<FixAttemptResult | null>(null);
  const [solved, setSolved] = useState(0);
  const [finished, setFinished] = useState(false);

  const item = exercises[index];
  const total = exercises.length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || result) return;
    const next = checkFixAttempt(item, input);
    setResult(next);
    if (next.ok) setSolved((n) => n + 1);
  };

  const next = () => {
    if (index + 1 >= total) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setInput('');
    setResult(null);
  };

  const restart = () => {
    setIndex(0);
    setInput('');
    setResult(null);
    setSolved(0);
    setFinished(false);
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
          <h1 className="text-xl font-extrabold tracking-tight text-stone-900">
            Corriger pour apprendre
          </h1>
          <p className="text-xs text-stone-500">Repère l’erreur, corrige-la — rien n’est publié.</p>
        </div>
      </header>

      {finished ? (
        <div className="card space-y-3 !p-5 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-white">
            <Check size={26} />
          </span>
          <p className="text-lg font-extrabold text-stone-900">
            {solved}/{total} corrigées
          </p>
          <p className="text-xs leading-relaxed text-stone-500">
            Repérer l’erreur d’un autre est le meilleur entraînement pour corriger sans se moquer —
            et pour écrire juste soi-même.
          </p>
          <button type="button" onClick={restart} className="btn-primary w-full">
            <RotateCcw size={15} /> Refaire la série
          </button>
          <Link to="/communaute" className="btn-outline w-full">
            Retour à la communauté
          </Link>
        </div>
      ) : item ? (
        <>
          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-400">
            <span>
              Exercice {index + 1} / {total}
            </span>
            <span>{solved} corrigée{solved > 1 ? 's' : ''}</span>
          </div>

          <div className="card space-y-2 !p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
              Phrase à corriger · {reasonLabel(item.reason)}
            </p>
            <p className="whitespace-pre-wrap break-words font-mono text-sm text-stone-900">
              {item.wrong}
            </p>
            <p className="text-[11px] text-stone-500">
              Écris la phrase correcte. Casse, ponctuation et espaces n’ont pas d’importance.
            </p>
          </div>

          <form onSubmit={submit} className="card space-y-2 !p-3">
            <label className="block text-[11px] font-semibold text-stone-500">
              Ta correction
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={2}
                disabled={Boolean(result)}
                placeholder={item.wrong}
                className="mt-1 w-full resize-none rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500 disabled:opacity-70"
              />
            </label>
            {!result && (
              <button
                type="submit"
                disabled={!input.trim()}
                className="btn-primary w-full !py-2 text-xs disabled:opacity-40"
              >
                Vérifier ma correction
              </button>
            )}
          </form>

          {result && (
            <div
              className={`card space-y-1.5 !p-4 ${
                result.ok ? '!bg-emerald-950/40 !ring-emerald-800/60' : '!bg-amber-950/40 !ring-amber-800/60'
              }`}
            >
              <p
                className={`flex items-center gap-1.5 text-sm font-bold ${
                  result.ok ? 'text-emerald-200' : 'text-amber-200'
                }`}
              >
                {result.ok ? <Check size={15} /> : <X size={15} />}
                {result.ok ? 'Bien vu !' : 'Pas encore.'}
              </p>
              <p className="text-xs text-stone-600">
                Correction : <span className="font-mono font-semibold text-stone-900">{result.fix}</span>
              </p>
              <p className="text-xs leading-relaxed text-stone-500">{result.note}</p>
              <button type="button" onClick={next} className="btn-primary !py-2 text-xs">
                {index + 1 >= total ? 'Voir mon résultat' : 'Exercice suivant'}
              </button>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
