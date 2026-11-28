// Conjugueur (fiche §9) : consultation des 8 temps utiles (tableau compact,
// contractions d'emblée, formes négative/question) + entraînement (QCM et
// transformations) alimentant le SRS existant. Chaque fiche renvoie vers sa
// leçon-mère de la grammaire progressive (§5.2).

import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Table2,
  X,
} from 'lucide-react';
import {
  CONJUGATION_TENSES,
  CONJ_TENSE_BY_ID,
  IRREGULAR_VERBS,
} from '../data/conjugaison';
import {
  buildConjugSession,
  checkTransform,
  conjCardId,
  type ConjugQuestion,
} from '../lib/conjugQuiz';
import { store, useMboka } from '../lib/store';
import AudioButton from '../components/AudioButton';

export default function ConjugationPage() {
  useMboka();
  const { id } = useParams();
  const tense = id ? CONJ_TENSE_BY_ID[id] : undefined;

  if (!tense) {
    return <TenseList />;
  }
  return <TenseDetail tenseId={tense.id} />;
}

/** Liste des temps (§9.4 : rubrique « Conjugueur » de l'onglet Grammaire). */
function TenseList() {
  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/grammar" className="inline-flex items-center gap-1 text-sm font-semibold text-stone-500">
        <ArrowLeft size={16} /> Grammaire
      </Link>
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
        <Table2 size={24} className="text-brand-700" /> Conjugueur
      </h1>
      <p className="text-sm text-stone-500">
        Les 8 temps qui servent vraiment — au travail et au quotidien. Chaque fiche : règle,
        tableau, exemples de l'app, entraînement.
      </p>

      <div className="card divide-y divide-stone-100">
        {CONJUGATION_TENSES.map((t) => (
          <Link
            key={t.id}
            to={`/conjugaison/${t.id}`}
            className="flex items-center gap-3 py-3 transition hover:bg-sand-100"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-700">
              {t.level.toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-stone-900">{t.title}</span>
              <span className="block truncate text-xs text-stone-400">{t.usage}</span>
            </span>
            <span className="shrink-0 text-xs tracking-widest text-orange-400">
              {'★'.repeat(t.priority)}
            </span>
          </Link>
        ))}
      </div>

      {/* Verbes irréguliers (§9.1 : les 20 du corpus) */}
      <div className="card">
        <p className="mb-2 text-sm font-bold text-stone-900">
          Les 20 verbes irréguliers à connaître
        </p>
        <div className="overflow-hidden rounded-xl ring-1 ring-sand-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-sand-100 text-left text-xs uppercase tracking-wide text-stone-400">
                <th className="px-3 py-2">Verbe</th>
                <th className="px-3 py-2">Passé</th>
                <th className="px-3 py-2">Participe</th>
                <th className="px-3 py-2">FR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {IRREGULAR_VERBS.map((v) => (
                <tr key={v.base}>
                  <td className="px-3 py-1.5 font-semibold text-stone-900">{v.base}</td>
                  <td className="px-3 py-1.5 text-brand-800">{v.past}</td>
                  <td className="px-3 py-1.5 text-stone-600">{v.participle}</td>
                  <td className="px-3 py-1.5 text-stone-400">{v.fr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/** Fiche d'un temps + entraînement. */
function TenseDetail({ tenseId }: { tenseId: string }) {
  useMboka();
  const tense = CONJ_TENSE_BY_ID[tenseId];
  const [mode, setMode] = useState<'fiche' | 'train'>('fiche');

  if (!tense) {
    return (
      <div className="p-4 pt-6">
        <p className="text-sm text-stone-500">Temps introuvable.</p>
        <Link to="/conjugaison" className="btn-outline mt-4">Retour au conjugueur</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/conjugaison" className="inline-flex items-center gap-1 text-sm font-semibold text-stone-500">
        <ArrowLeft size={16} /> Conjugueur
      </Link>
      <div className="flex items-start justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-stone-900">{tense.title}</h1>
        <span className="chip shrink-0">{tense.level.toUpperCase()}</span>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('fiche')}
          className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
            mode === 'fiche' ? 'bg-brand-700 text-white' : 'bg-stone-100 text-stone-500'
          }`}
        >
          La fiche
        </button>
        <button
          type="button"
          onClick={() => setMode('train')}
          className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
            mode === 'train' ? 'bg-brand-700 text-white' : 'bg-stone-100 text-stone-500'
          }`}
        >
          S'entraîner
        </button>
      </div>

      {mode === 'fiche' ? (
        <TenseFiche tenseId={tenseId} />
      ) : (
        <TenseTraining tenseId={tenseId} />
      )}
    </div>
  );
}

/** La fiche : règle, tableau (contractions), négatif/question, exemples, renvoi leçon. */
function TenseFiche({ tenseId }: { tenseId: string }) {
  const tense = CONJ_TENSE_BY_ID[tenseId];
  if (!tense) return null;

  const addToSrs = () => {
    void store.addConjugCard({
      id: conjCardId(tense.id),
      en: tense.srsFront,
      fr: tense.srsBack,
    });
  };

  return (
    <div className="space-y-4">
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">La règle</p>
        <p className="mt-1 text-sm text-stone-800">{tense.rule}</p>
        <p className="mt-2 rounded-xl bg-amber-950/40 p-3 text-xs text-amber-300">
          ⚠️ {tense.exception}
        </p>
        <p className="mt-2 text-xs text-stone-500">
          <strong>À quoi ça sert :</strong> {tense.usage}
        </p>
      </div>

      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Tableau — affirmatif (contractions affichées)
        </p>
        <div className="mt-2 divide-y divide-stone-100">
          {tense.table.forms.map((f) => (
            <div key={f.en} className="flex items-center justify-between gap-2 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-stone-900">
                  {f.en}
                  {f.short && (
                    <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                      {f.short}
                    </span>
                  )}
                </p>
                <p className="text-xs text-stone-400">{f.fr}</p>
              </div>
              <AudioButton text={f.short ?? f.en} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">Négatif</p>
          <p className="mt-1 text-xs text-stone-600">{tense.table.negative.rule}</p>
          {tense.table.negative.examples.map((e) => (
            <p key={e} className="mt-1 text-sm font-medium text-stone-800">{e}</p>
          ))}
        </div>
        <div className="card">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">Question</p>
          <p className="mt-1 text-xs text-stone-600">{tense.table.question.rule}</p>
          {tense.table.question.examples.map((e) => (
            <p key={e} className="mt-1 text-sm font-medium text-stone-800">{e}</p>
          ))}
        </div>
      </div>

      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Exemples de l'app
        </p>
        <div className="mt-2 space-y-2">
          {tense.examples.map((ex) => (
            <div key={ex.en} className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-stone-900">{ex.en}</p>
                <p className="text-xs text-stone-500">{ex.fr}</p>
                {ex.source && (
                  <p className="text-xs uppercase tracking-wide text-stone-300">{ex.source}</p>
                )}
              </div>
              <AudioButton text={ex.en} />
            </div>
          ))}
        </div>
      </div>

      {tense.lessonId && (
        <Link to={`/lesson/${tense.lessonId}`} className="card flex items-center gap-3 !border-brand-200 !bg-brand-50/50">
          <BookOpen size={20} className="shrink-0 text-brand-700" />
          <p className="flex-1 text-sm font-semibold text-stone-800">
            À approfondir : la leçon de grammaire sur ce temps
          </p>
          <ArrowRight size={18} className="text-brand-400" />
        </Link>
      )}

      <button type="button" onClick={addToSrs} className="btn-outline w-full">
        <CheckCircle2 size={16} /> Ajouter cette règle à ma révision
      </button>
    </div>
  );
}

/** Entraînement : QCM + transformations entrelacés, carte SRS renforcée à l'échec. */
function TenseTraining({ tenseId }: { tenseId: string }) {
  const questions = useMemo(() => buildConjugSession({ tenseId }), [tenseId]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const srsUpdated = useRef(false);
  const finished = index >= questions.length;

  const q: ConjugQuestion | undefined = questions[index];

  const record = (ok: boolean) => {
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
    // SRS (§9.3) : un échec sur un temps (re)met la carte de la fiche dans la file.
    if (!ok && !srsUpdated.current) {
      const tense = CONJ_TENSE_BY_ID[tenseId];
      if (tense) {
        void store.addConjugCard({
          id: conjCardId(tense.id),
          en: tense.srsFront,
          fr: tense.srsBack,
        });
        srsUpdated.current = true;
      }
    }
  };

  const next = () => {
    setPicked(null);
    setInput('');
    setChecked(false);
    setIndex((i) => i + 1);
  };

  if (finished) {
    const ratio = score.total > 0 ? score.ok / score.total : 0;
    return (
      <div className="card flex flex-col items-center gap-3 py-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <CheckCircle2 size={34} />
        </span>
        <h2 className="text-xl font-extrabold text-stone-900">
          {score.ok}/{score.total}
        </h2>
        <p className="text-sm text-stone-500">
          {ratio >= 0.8
            ? 'Maîtrisé ! Ce temps tient la route.'
            : 'Les points manquants rejoignent ta révision — la fiche reviendra au bon moment.'}
        </p>
        <div className="mt-2 flex w-full gap-2">
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setScore({ ok: 0, total: 0 });
              setPicked(null);
              setChecked(false);
              setInput('');
            }}
            className="btn-outline flex-1"
          >
            <RotateCcw size={16} /> Recommencer
          </button>
          <Link to="/conjugaison" className="btn-primary flex-1">
            Autres temps
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-stone-400">
        <span>{q?.task ?? 'Complète'}</span>
        <span>
          {index + 1}/{questions.length} · {score.ok} ✓
        </span>
      </div>

      <div className="card">
        <p className="text-base font-semibold text-stone-900">{q?.prompt}</p>

        {q?.kind === 'quiz' ? (
          <div className="mt-3 grid gap-2">
            {q.options?.map((opt) => {
              const isAnswer = opt === q.answer;
              const isPicked = opt === picked;
              const show = picked !== null;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={show}
                  onClick={() => {
                    setPicked(opt);
                    record(isAnswer);
                  }}
                  className={`btn-outline !justify-start !py-3 text-left ${
                    show && isAnswer
                      ? '!border-success-500 !bg-success-50 !text-success-700'
                      : show && isPicked
                        ? '!border-red-400 !bg-red-950/40 !text-red-300'
                        : ''
                  }`}
                >
                  {show && isAnswer && <CheckCircle2 size={16} className="shrink-0" />}
                  {show && isPicked && !isAnswer && <X size={16} className="shrink-0" />}
                  {opt}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Écris la phrase complète…"
              className="w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-3 text-sm font-medium text-stone-900 outline-none focus:border-brand-500"
            />
            <button
              type="button"
              disabled={checked || !input.trim()}
              onClick={() => {
                if (!q) return;
                const ok = checkTransform(q, input);
                setChecked(true);
                record(ok);
              }}
              className="btn-primary mt-2 w-full disabled:opacity-40"
            >
              Vérifier
            </button>
            {checked && q && (
              <div
                className={`mt-3 rounded-xl p-3 text-sm ${
                  checkTransform(q, input) ? 'bg-success-50 text-success-700' : 'bg-red-950/40 text-red-300'
                }`}
              >
                {checkTransform(q, input) ? '✅ Exact ! ' : '❌ La réponse : '}
                {checkTransform(q, input) ? '' : `« ${q.answer} » — `}
                {q.explain}
              </div>
            )}
          </div>
        )}

        {q?.kind === 'quiz' && picked !== null && (
          <div
            className={`mt-3 rounded-xl p-3 text-sm ${
              picked === q.answer ? 'bg-success-50 text-success-700' : 'bg-red-950/40 text-red-300'
            }`}
          >
            {picked === q.answer ? '✅ ' : '❌ '}
            {q.explain}
            <button type="button" className="btn-primary mt-3 w-full" onClick={next}>
              Suivant <ArrowRight size={16} />
            </button>
          </div>
        )}
        {q?.kind === 'transform' && checked && (
          <button type="button" className="btn-primary mt-3 w-full" onClick={next}>
            Suivant <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
