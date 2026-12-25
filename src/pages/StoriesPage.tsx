// Histoires courtes (fiche §10) : liste avec déblocage progressif doux
// (§10.5), lecteur paragraphe par paragraphe (audio voix africaine §8.2),
// mots du glossaire surlignés cliquables, traduction FR révélable, questions
// de compréhension, carte SRS à l'issue.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Volume2,
  X,
} from 'lucide-react';
import { STORIES, STORY_BY_ID, storyUnlockThreshold } from '../data/stories';
import { loadStoryManifest, playStoryParagraph, stopStoryAudio } from '../lib/storyAudio';
import { store, useMboka } from '../lib/store';
import { ArtStory } from '../components/Illustrations';
import type { Story, StoryQuestion } from '../types';

const LEVEL_BADGE: Record<Story['level'], string> = {
  a1: 'A1',
  a2: 'A2',
  b1: 'B1',
};

/** Libellé d'origine affiché sur chaque carte de la liste (§10.1). */
function originLabel(story: Story): string {
  if (story.origin.kind === 'sourced') {
    const a = story.attribution;
    return a ? `${a.sourceName} · ${a.license}` : 'Texte sous licence libre';
  }
  return story.origin.kind === 'folktale'
    ? 'Conte traditionnel · adaptation libre'
    : 'Original Mboka Talk';
}

/**
 * Crédit auteur/licence obligatoire en pied de chaque histoire importée
 * (CC BY 4.0, fiche §10.1.4). N'affiche rien pour les histoires maison.
 */
function StoryCredit({ story }: { story: Story }) {
  const a = story.attribution;
  if (!a) return null;
  return (
    <div className="card text-xs text-stone-500">
      <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
        Auteur et licence
      </p>
      <p className="mt-1">
        Texte : <span className="font-semibold text-stone-700">{a.author}</span>
        {a.country ? ` — ${a.country}` : ''}
      </p>
      <p className="mt-1">
        Source :{' '}
        <a
          href={a.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-brand-700 underline"
        >
          {a.sourceName}
        </a>
        {' · '}
        Licence :{' '}
        <a
          href={a.licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-brand-700 underline"
        >
          {a.license}
        </a>
      </p>
      <p className="mt-1 text-xs text-stone-400">
        Adapté au format court de Mboka Talk. Réutilisable en citant l'auteur et la licence.
        Les liens s'ouvrent quand tu as du réseau.
      </p>
    </div>
  );
}

export default function StoriesPage() {
  useMboka();
  const { id } = useParams();
  const story = id ? STORY_BY_ID[id] : undefined;

  useEffect(() => {
    void loadStoryManifest();
    return () => stopStoryAudio();
  }, []);

  if (!story) return <StoryList />;
  return <StoryReader story={story} />;
}

/** Liste des histoires, groupées par niveau, avec déblocage progressif (§10.5). */
function StoryList() {
  useMboka();
  const lessonsDone = Object.keys(store.progress.completedLessons).length;
  const placementLevel = store.progress.placement?.level;
  // Filtre par niveau (§10.4) : « Toutes » par défaut, sinon un seul groupe.
  const [levelFilter, setLevelFilter] = useState<'all' | Story['level']>('all');

  const groups = (['a1', 'a2', 'b1'] as const)
    .filter((level) => levelFilter === 'all' || levelFilter === level)
    .map((level) => ({
      level,
      stories: STORIES.filter((s) => s.level === level),
    }));

  const isUnlocked = (story: Story): boolean => {
    const threshold = storyUnlockThreshold(story);
    if (threshold === null) return true;
    if (lessonsDone >= threshold) return true;
    if (placementLevel === 'b1') return true;
    if (placementLevel === 'a2' && story.level !== 'b1') return true;
    return false;
  };

  return (
    <div className="space-y-4 p-4 pt-6">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
            <BookOpen size={24} className="text-brand-600" /> Histoires courtes
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Des récits d'ici, écrits en anglais simple : le marché, le taxi, le village — et les
            contes que nos grands-mères racontent. 2 à 5 minutes par histoire.
          </p>
        </div>
        <ArtStory className="h-24 w-28 shrink-0 opacity-90" />
      </div>

      {/* Filtre de niveau : liste légère, un tap, aucun rechargement. */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', 'Toutes'],
            ['a1', 'A1'],
            ['a2', 'A2'],
            ['b1', 'B1'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setLevelFilter(value)}
            aria-pressed={levelFilter === value}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              levelFilter === value ? 'bg-brand-700 text-white' : 'bg-sand-100 text-stone-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {groups.map(({ level, stories }) => (
        <div key={level} className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
            {LEVEL_BADGE[level]}
          </p>
          {stories.map((story) => {
            const unlocked = isUnlocked(story);
            const done = store.isStoryDone(story.id);
            const card = (
              <Link
                key={story.id}
                to={unlocked ? `/stories/${story.id}` : '#'}
                className={`card flex items-start gap-3 transition ${
                  unlocked ? 'hover:shadow-md' : 'pointer-events-none opacity-60'
                }`}
              >
                {story.image ? (
                  <img
                    src={story.image}
                    alt={story.imageAlt ?? story.title.fr}
                    loading="lazy"
                    className="h-16 w-24 shrink-0 rounded-xl object-cover ring-1 ring-sand-200"
                  />
                ) : (
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      done ? 'bg-success-600 text-white' : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    {unlocked ? <BookOpen size={20} /> : <Lock size={18} />}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-stone-900">
                    {story.title.fr}{' '}
                    {done && <span className="text-xs font-bold text-success-600">— lu ✓</span>}
                  </p>
                  <p className="text-sm text-stone-500">{story.intro}</p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-stone-300">
                    {originLabel(story)}
                  </p>
                  {!unlocked && (
                    <p className="text-xs font-semibold text-stone-400">
                      S'ouvre après {storyUnlockThreshold(story)} leçons terminées — ou continue
                      ton chemin, il arrive vite.
                    </p>
                  )}
                </div>
              </Link>
            );
            return card;
          })}
        </div>
      ))}
    </div>
  );
}

/** Lecteur d'histoire : paragraphes audio, mots cliquables, FR révélé, questions. */
function StoryReader({ story }: { story: Story }) {
  useMboka();
  const [paraIndex, setParaIndex] = useState(0);
  const [showFr, setShowFr] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const [wordPopup, setWordPopup] = useState<{ word: string; fr: string } | null>(null);
  const [phase, setPhase] = useState<'read' | 'quiz' | 'done'>('read');
  const finalized = useRef(false);

  const glossaryByWord = useMemo(
    () => new Map(story.glossary.map((g) => [g.en.toLowerCase(), g.fr])),
    [story],
  );

  const play = (i: number) => {
    const ok = playStoryParagraph(story.id, i, story.paragraphs[i].en, {
      onEnd: () => setPlaying(null),
    });
    if (ok) setPlaying(i);
  };

  const finish = async () => {
    if (finalized.current) return;
    finalized.current = true;
    await store.completeStory(story, true);
  };

  // Rend un paragraphe EN avec les mots du glossaire soulignés cliquables.
  const renderEn = (text: string) => {
    const parts = text.split(/(\s+)/);
    return parts.map((part, i) => {
      const clean = part.toLowerCase().replace(/[^a-z' ]/gi, '').trim();
      const fr = clean ? glossaryByWord.get(clean) : undefined;
      if (!fr) return <span key={i}>{part}</span>;
      return (
        <button
          key={i}
          type="button"
          onClick={() => setWordPopup({ word: clean, fr })}
          className="underline decoration-brand-400 decoration-dotted underline-offset-4"
        >
          {part}
        </button>
      );
    });
  };

  if (phase === 'done') {
    return (
      <div className="p-4 pt-6">
        <div className="card flex flex-col items-center gap-3 py-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <CheckCircle2 size={34} />
          </span>
          <h2 className="text-xl font-extrabold text-stone-900">Histoire terminée !</h2>
          <p className="text-sm text-stone-500">
            « {story.title.fr} » entre dans ta mémoire : la carte d'ancrage est dans ta révision,
            les mots que tu as choisis aussi.
          </p>
          <Link to="/stories" className="btn-primary mt-2 w-full">
            Autres histoires
          </Link>
        </div>
        <div className="mt-3">
          <StoryCredit story={story} />
        </div>
      </div>
    );
  }

  if (phase === 'quiz') {
    return (
      <StoryQuiz
        story={story}
        onDone={() => {
          void finish();
          setPhase('done');
        }}
      />
    );
  }

  const para = story.paragraphs[paraIndex];
  const isLast = paraIndex === story.paragraphs.length - 1;

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/stories" className="inline-flex items-center gap-1 text-sm font-semibold text-stone-500">
        <ArrowLeft size={16} /> Histoires
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">{story.title.en}</h1>
        <p className="text-sm text-stone-500">{story.title.fr}</p>
        <p className="mt-1 text-xs uppercase tracking-wide text-stone-300">
          {story.origin.note} · {story.level.toUpperCase()} · {story.paragraphs.length} paragraphes
        </p>
      </div>

      {story.image && (
        <img
          src={story.image}
          alt={story.imageAlt ?? story.title.fr}
          className="w-full rounded-2xl object-cover ring-1 ring-sand-200"
        />
      )}

      {/* Paragraphe courant */}
      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-stone-400">
            Paragraphe {paraIndex + 1}/{story.paragraphs.length}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => play(paraIndex)}
              className="btn-outline !p-2"
              aria-label="Écouter ce paragraphe"
            >
              <Volume2 size={16} className={playing === paraIndex ? 'animate-pulse' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setShowFr((v) => !v)}
              className="btn-outline !p-2"
              aria-label="Afficher ou cacher la traduction"
            >
              {showFr ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <p className="text-base leading-relaxed text-stone-900">{renderEn(para.en)}</p>
        {showFr && <p className="rounded-xl bg-sand-100 p-3 text-sm text-stone-600">{para.fr}</p>}

        <div className="flex gap-2">
          {paraIndex > 0 && (
            <button
              type="button"
              onClick={() => {
                stopStoryAudio();
                setParaIndex((i) => i - 1);
              }}
              className="btn-outline flex-1"
            >
              Précédent
            </button>
          )}
          {!isLast ? (
            <button
              type="button"
              onClick={() => {
                stopStoryAudio();
                setParaIndex((i) => i + 1);
              }}
              className="btn-primary flex-1"
            >
              Suivant <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopStoryAudio();
                setPhase('quiz');
              }}
              className="btn-primary flex-1"
            >
              Questions <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Popup glossaire */}
      {wordPopup && (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-stone-900/40 p-4"
          onClick={() => setWordPopup(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="card w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <p className="text-lg font-extrabold text-brand-800">{wordPopup.word}</p>
              <button type="button" onClick={() => setWordPopup(null)} aria-label="Fermer">
                <X size={18} className="text-stone-400" />
              </button>
            </div>
            <p className="text-sm text-stone-700">{wordPopup.fr}</p>
            <button
              type="button"
              className="btn-outline mt-3 w-full !py-2 text-xs"
              onClick={() => {
                void store.addStoryKeyword(story.id, wordPopup.word, wordPopup.fr);
                setWordPopup(null);
              }}
            >
              <Plus size={14} /> Ajouter à ma révision
            </button>
          </div>
        </div>
      )}

      {/* Glossaire complet */}
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Les mots de cette histoire
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {story.glossary.map((g) => (
            <button
              key={g.en}
              type="button"
              onClick={() => setWordPopup({ word: g.en, fr: g.fr })}
              className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-stone-700"
            >
              {g.en}
            </button>
          ))}
        </div>
      </div>

      {/* Crédit obligatoire CC BY en bas de l'histoire (§10.1.4) */}
      <StoryCredit story={story} />
    </div>
  );
}

/** Questions de compréhension (QCM) — même rendu que les questions d'écoute. */
function StoryQuiz({ story, onDone }: { story: Story; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [okCount, setOkCount] = useState(0);
  const q: StoryQuestion | undefined = story.questions[index];
  const finished = index >= story.questions.length;

  if (finished) {
    return (
      <div className="card flex flex-col items-center gap-3 py-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success-100 text-success-700">
          <CheckCircle2 size={34} />
        </span>
        <h2 className="text-xl font-extrabold text-stone-900">
          {okCount}/{story.questions.length}
        </h2>
        <p className="text-sm text-stone-500">
          {okCount / story.questions.length >= 0.8
            ? 'Tu as tout suivi — l’histoire est à toi.'
            : 'Relis les passages manqués quand tu veux : l’histoire reste dans Histoires.'}
        </p>
        <button type="button" onClick={onDone} className="btn-primary mt-2 w-full">
          Terminer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 pt-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
        Compréhension · {index + 1}/{story.questions.length}
      </p>
      <div className="card">
        <p className="font-semibold text-stone-900">{q?.q}</p>
        <div className="mt-3 grid gap-2">
          {q?.options.map((opt) => {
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
                  if (isAnswer) setOkCount((c) => c + 1);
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
        {picked !== null && q && (
          <div
            className={`mt-3 rounded-xl p-3 text-sm ${
              picked === q.answer ? 'bg-success-50 text-success-700' : 'bg-red-950/40 text-red-300'
            }`}
          >
            {picked === q.answer ? '✅ ' : '❌ '}
            {q.explain}
            <button
              type="button"
              className="btn-primary mt-3 w-full"
              onClick={() => {
                setPicked(null);
                setIndex((i) => i + 1);
              }}
            >
              Suivant <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
