// Écran « La phrase du jour » (fiche §13.16, rang 2) : une phrase à produire
// chaque jour, une réponse écrite conservée sur l'appareil, et le modèle révélé
// ensuite. Rien n'est envoyé : c'est la version hors-ligne, utilisable seule,
// avant même que la communauté existe.

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Eye, Lightbulb, PenLine, RotateCcw } from 'lucide-react';
import {
  compareAnswer,
  loadAnswer,
  phraseForDay,
  saveAnswer,
  type AnswerVerdict,
  type DailyAnswer,
} from '../lib/dailyPhrase';
import { todayKey } from '../lib/dates';

const VERDICT: Record<Exclude<AnswerVerdict, 'empty'>, { label: string; className: string }> = {
  exact: { label: 'Exact, au mot près.', className: 'text-success-600' },
  close: {
    label: 'Très proche — compare les petits mots avec le modèle.',
    className: 'text-brand-800',
  },
  different: {
    label: 'Compare avec le modèle, puis réécris si tu veux.',
    className: 'text-stone-400',
  },
};

export default function DailyPhrasePage() {
  const phrase = useMemo(() => phraseForDay(new Date()), []);
  const [text, setText] = useState('');
  const [saved, setSaved] = useState<DailyAnswer | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const dayKey = todayKey();

  // Réponse déjà écrite aujourd'hui (elle survit à la fermeture de l'app).
  useEffect(() => {
    let alive = true;
    void loadAnswer(dayKey).then((answer) => {
      if (!alive || !answer) return;
      setText(answer.text);
      setSaved(answer);
      setRevealed(true);
    });
    return () => {
      alive = false;
    };
  }, [dayKey]);

  if (!phrase) {
    return (
      <div className="space-y-4 p-4 pt-6">
        <h1 className="text-2xl font-extrabold text-stone-900">La phrase du jour</h1>
        <p className="text-sm text-stone-500">
          Aucune phrase disponible pour le moment. Termine une leçon puis reviens : la banque se
          remplit avec le contenu des leçons.
        </p>
      </div>
    );
  }

  const answerText = saved?.text ?? text;
  const verdict = compareAnswer(answerText, phrase.model);
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  async function handleSave() {
    if (!phrase || wordCount === 0) return;
    setSaving(true);
    try {
      const answer = await saveAnswer(text, phrase, dayKey);
      setSaved(answer);
      setRevealed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 p-4 pt-6">
      <header className="space-y-2">
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
          <ArrowLeft size={14} /> Accueil
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
          <PenLine size={22} className="text-brand-600" /> La phrase du jour
        </h1>
        <p className="text-sm text-stone-500">
          Une phrase à écrire en anglais, chaque jour. Tu écris, l'app garde ta réponse sur ton
          téléphone, puis tu compares avec le modèle.
        </p>
        <p className="text-xs font-semibold capitalize text-brand-800">
          {new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </p>
      </header>

      <div className="card space-y-3">
        <span className="chip !bg-brand-50 !text-brand-800 !ring-brand-300">
          {phrase.lessonTitle}
        </span>
        <p className="text-base font-semibold leading-snug text-stone-900">{phrase.brief}</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={200}
          placeholder="Tape ta phrase en anglais…"
          className="w-full rounded-xl border-2 border-sand-300 bg-sand-50 p-3 text-sm text-stone-900 outline-none focus:border-brand-500"
        />
        <div className="flex items-center justify-between text-xs text-stone-400">
          <span>
            {wordCount} mot{wordCount > 1 ? 's' : ''}
          </span>
          {saved && (
            <span className="inline-flex items-center gap-1 text-success-600">
              <Check size={13} /> Enregistré à{' '}
              {new Date(saved.savedAt).toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
        <button
          type="button"
          className="btn-primary w-full"
          disabled={wordCount === 0 || saving}
          onClick={() => void handleSave()}
        >
          {saved ? (
            <>
              <RotateCcw size={16} /> Mettre à jour ma réponse
            </>
          ) : (
            <>
              <PenLine size={16} /> Enregistrer ma réponse
            </>
          )}
        </button>
      </div>

      {revealed && (
        <div className="card space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
            <Eye size={13} className="mr-1 inline" /> Le modèle
          </p>
          <p className="text-base font-bold leading-snug text-stone-950">{phrase.model}</p>
          <p className="text-sm text-stone-500">{phrase.fr}</p>
          {verdict !== 'empty' && (
            <p className={`text-sm font-semibold ${VERDICT[verdict].className}`}>
              {VERDICT[verdict].label}
            </p>
          )}
          {phrase.pitfall && (
            <div className="rounded-xl bg-amber-950/50 p-3 ring-1 ring-amber-800/60">
              <p className="text-sm font-semibold text-amber-200">Piège : {phrase.pitfall.fix}</p>
              <p className="mt-1 text-xs leading-snug text-amber-200/80">{phrase.pitfall.note}</p>
            </div>
          )}
          {phrase.tip && (
            <p className="flex gap-2 text-xs leading-snug text-stone-400">
              <Lightbulb size={14} className="mt-0.5 shrink-0 text-brand-600" />
              {phrase.tip}
            </p>
          )}
        </div>
      )}

      <div className="card border-dashed !border-brand-300/70 !bg-brand-50/60">
        <p className="text-sm font-semibold text-brand-900">📴 Sans réseau, sans compte</p>
        <p className="mt-1 text-sm text-stone-500">
          Ta réponse ne quitte pas ton téléphone. Demain, une autre phrase — et dans quelques
          semaines, la possibilité de la faire corriger par un autre apprenant.
        </p>
      </div>
    </div>
  );
}
