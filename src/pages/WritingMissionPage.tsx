// Mission d'écrit (fiche §6.2) : 3 niveaux d'autonomie —
// 1. fragments à assembler (correction d'ordre immédiate),
// 2. message à trous (vérification exacte, insensible à la casse),
// 3. clavier libre (checklist par regex + pièges du francophone + modèle).
// Correction 100 % locale, sans IA. XP + carte SRS « write: » à la complétion.

import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { WRITING_BY_ID } from '../data/writing';
import {
  analyzeWriting,
  checkFragmentOrder,
  similarityToModel,
} from '../lib/writingCheck';
import { speak } from '../lib/tts';
import { store, useMboka } from '../lib/store';
import type { WritingTask } from '../types';

type Mode = 'fragments' | 'gaps' | 'free';

const CHANNEL_LABEL: Record<WritingTask['channel'], string> = {
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  email: 'E-mail',
};

/** Étape 1 : fragments à assembler dans l'ordre. */
function FragmentsMode({ task, onDone }: { task: WritingTask; onDone: () => void }) {
  const shuffled = useMemo(() => {
    const arr = [...task.fragments];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [task]);

  const [selected, setSelected] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const remaining = shuffled.filter((f) => !selected.includes(f.text));
  const check = checkFragmentOrder(selected, task);

  const pick = (text: string) => {
    const candidate = [...selected, text];
    const c = checkFragmentOrder(candidate, task);
    if (c.correctCount === candidate.length) {
      setSelected(candidate);
      if (c.complete) onDone();
    } else {
      setWrongFlash(true);
      window.setTimeout(() => setWrongFlash(false), 700);
    }
  };

  return (
    <div className="space-y-4">
      <div className={`card space-y-3 ${wrongFlash ? 'ring-2 ring-red-800/70' : ''}`}>
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Ton message (appuie sur les blocs dans l'ordre)
        </p>
        <div className="min-h-16 rounded-xl bg-sand-100 p-3">
          {selected.length === 0 ? (
            <p className="text-sm text-stone-400">…</p>
          ) : (
            <p className="whitespace-pre-line text-sm font-medium text-stone-800">
              {selected.join('')}
            </p>
          )}
        </div>
        {wrongFlash && <p className="text-xs font-semibold text-red-500">Ce bloc ne va pas ici — regarde bien le modèle.</p>}
        <div className="flex flex-wrap gap-2">
          {remaining.map((f) => (
            <button
              key={f.text}
              type="button"
              onClick={() => pick(f.text)}
              className={`rounded-xl px-3 py-2 text-sm font-medium transition active:scale-95 ${
                f.ok
                  ? 'bg-emerald-950/40 text-emerald-300 ring-1 ring-emerald-800/70'
                  : 'bg-stone-100 text-stone-700 ring-1 ring-stone-200'
              }`}
            >
              {f.text.trim() || '⏎'}
            </button>
          ))}
        </div>
        {selected.length > 0 && (
          <button
            type="button"
            className="w-full py-1.5 text-xs font-semibold text-stone-400"
            onClick={() => setSelected([])}
          >
            <RotateCcw size={12} className="mr-1 inline" /> Recommencer
          </button>
        )}
      </div>
      {check.complete && (
        <div className="card bg-success-50 !ring-success-200">
          <p className="flex items-center gap-2 font-bold text-success-700">
            <CheckCircle2 size={18} /> Parfait, les blocs sont dans le bon ordre !
          </p>
          <button type="button" className="btn-primary mt-3 w-full" onClick={onDone}>
            Continuer <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

/** Étape 2 : message à trous (les mots essentiels manquent). */
function GapsMode({ task, onDone }: { task: WritingTask; onDone: () => void }) {
  const gap = useMemo(() => buildGap(task), [task]);
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  const ok = normalizeText(value) === normalizeText(gap.answer);

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Complète le message du modèle
        </p>
        <p className="rounded-xl bg-sand-100 p-3 text-sm leading-relaxed text-stone-800">
          {gap.before}
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setChecked(false);
            }}
            placeholder="…"
            aria-label="Mot manquant"
            className="mx-1 w-28 rounded-lg border-2 border-brand-300 bg-sand-50 px-2 py-1 text-sm font-bold text-brand-800 outline-none focus:border-brand-600"
          />
          {gap.after}
        </p>
        <button
          type="button"
          className="btn-primary w-full"
          onClick={() => {
            setChecked(true);
            if (normalizeText(value) === normalizeText(gap.answer)) onDone();
          }}
        >
          Vérifier
        </button>
        {checked && (
          <p className={`flex items-center gap-2 text-sm font-semibold ${ok ? 'text-success-700' : 'text-red-300'}`}>
            {ok ? <CheckCircle2 size={16} /> : <X size={16} />}
            {ok ? 'Exact !' : `La réponse : « ${gap.answer} »`}
          </p>
        )}
      </div>
    </div>
  );
}

interface Gap {
  before: string;
  answer: string;
  after: string;
}

/** Troue la partie la plus « informatrice » du modèle : un nombre ou un mot-clé requis. */
function buildGap(task: WritingTask): Gap {
  const text = task.model.en;
  // Cherche un nombre (avec séparateurs) d'abord.
  const numMatch = text.match(/\d[\d,\s]*(?=\s*(francs|pieces|:|th\b))|francs|am|pm|the \d+th/i);
  const numberMatch = text.match(/\b[\d,]+\b/);
  if (numberMatch) {
    const idx = text.indexOf(numberMatch[0]);
    return {
      before: text.slice(0, idx),
      answer: numberMatch[0],
      after: text.slice(idx + numberMatch[0].length),
    };
  }
  const anchor =
    numMatch ?? task.required.map((r) => r.label).find((lbl) => text.includes(lbl)) ?? 'thank you';
  const anchorText = String(anchor).toLowerCase();
  const lower = text.toLowerCase();
  const idx = lower.indexOf(anchorText);
  const safeIdx = idx >= 0 ? idx : Math.floor(text.length / 2);
  return {
    before: text.slice(0, safeIdx),
    answer: text.slice(safeIdx).split(' ')[0] ?? '',
    after: text.slice(safeIdx + ((text.slice(safeIdx).split(' ')[0] ?? '').length + 1)),
  };
}

function normalizeText(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.,!?]/g, '');
}

/** Étape 3 : clavier libre avec correcteur local. */
function FreeMode({ task, onDone }: { task: WritingTask; onDone: () => void }) {
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(false);
  const analysis = useMemo(() => analyzeWriting(text, task), [text, task]);
  const similarity = similarityToModel(text, task);
  const finalized = useRef(false);

  const canFinish = analysis.allRequiredOk && analysis.traps.length === 0 && text.trim().split(/\s+/).filter(Boolean).length >= 3;

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Écris ton message (au moins 3 mots)
        </p>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setChecked(false);
          }}
          rows={5}
          placeholder="Tape ton message ici…"
          className="w-full rounded-xl border-2 border-sand-300 bg-sand-50 p-3 text-sm text-stone-800 outline-none focus:border-brand-500"
        />
        <div className="flex items-center justify-between text-xs text-stone-400">
          <span>{analysis.words} mot{analysis.words > 1 ? 's' : ''}</span>
          {task.channel === 'email' && <span>Forme conseillée : salutation → message → « Best regards »</span>}
        </div>
        <button type="button" className="btn-primary w-full" onClick={() => setChecked(true)}>
          Vérifier mon message
        </button>
      </div>

      {checked && (
        <div className="step-in space-y-3">
          {/* Checklist */}
          <div className="card space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
              Ta checklist
            </p>
            {analysis.checklist.map((c) => (
              <p key={c.key} className={`flex items-center gap-2 text-sm ${c.ok ? 'text-success-700' : 'text-red-300'}`}>
                {c.ok ? <CheckCircle2 size={15} className="shrink-0" /> : <X size={15} className="shrink-0" />}
                {c.label}
              </p>
            ))}
            {analysis.traps.map((t, i) => (
              <p key={i} className="rounded-lg bg-orange-950/40 p-2 text-xs text-orange-300">
                ⚠️ <b>{t.fix}</b> — {t.note}
              </p>
            ))}
          </div>

          {/* Modèle côte à côte */}
          <div className="card space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
                Le message modèle
              </p>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700"
                onClick={() => speak(task.model.en)}
                aria-label="Écouter le modèle"
              >
                <Volume2 size={15} />
              </button>
            </div>
            <p className="whitespace-pre-line rounded-xl bg-sand-100 p-3 text-sm font-medium text-stone-800">
              {task.model.en}
            </p>
            <p className="text-xs italic text-stone-500">{task.model.fr}</p>
            {similarity > 0.55 && (
              <p className="flex items-center gap-1.5 text-sm font-semibold text-success-700">
                <Check size={15} /> Très proche du modèle — bien joué !
              </p>
            )}
          </div>

          <button
            type="button"
            className="btn-primary w-full"
            disabled={!canFinish}
            onClick={() => {
              if (finalized.current) return;
              finalized.current = true;
              onDone();
            }}
          >
            {canFinish ? 'Terminer la mission' : 'Complète la checklist pour finir'}
          </button>
          {!canFinish && (
            <button
              type="button"
              className="w-full py-1 text-xs font-semibold text-stone-400"
              onClick={onDone}
            >
              <Eye size={12} className="mr-1 inline" /> Je reviendrai plus tard (quitter)
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function WritingMissionPage() {
  useMboka();
  const { id } = useParams();
  const task = id ? WRITING_BY_ID[id] : undefined;
  const [mode, setMode] = useState<Mode>('fragments');
  const [stage, setStage] = useState(0); // 0 = fragments, 1 = gaps, 2 = free
  const [done, setDone] = useState(false);

  if (!task) {
    return (
      <div className="p-4 pt-6">
        <p className="text-sm text-stone-500">Mission introuvable.</p>
        <Link to="/writing" className="btn-outline mt-4">Retour aux missions</Link>
      </div>
    );
  }

  const finish = async () => {
    setDone(true);
    await store.completeWriting(task);
  };

  if (done) {
    return (
      <div className="flex min-h-dvh flex-col">
        <MissionHeader task={task} subtitle="Mission réussie" />
        <div className="flex-1 p-4">
          <div className="step-in flex flex-col items-center gap-4 pt-6 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-900/50 text-emerald-300">
              <Check size={40} />
            </span>
            <h2 className="text-2xl font-extrabold text-stone-900">Message prêt à envoyer !</h2>
            <div className="card w-full text-left">
              <p className="text-sm font-semibold text-emerald-300">+10 XP</p>
              <p className="mt-1 text-sm text-stone-500">
                Le message modèle rejoint ta révision : tu vas l'ancrer pour la prochaine fois.
              </p>
              <p className="mt-2 whitespace-pre-line rounded-xl bg-sand-100 p-3 text-sm font-medium text-stone-800">
                {task.model.en}
              </p>
            </div>
            <div className="flex w-full gap-2">
              <Link to="/writing" className="btn-outline flex-1">Autres missions</Link>
              <Link to="/" className="btn-primary flex-1">Accueil</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <MissionHeader task={task} subtitle={`Étape ${stage + 1} / 3 — ${mode === 'fragments' ? 'blocs' : mode === 'gaps' ? 'trous' : 'clavier libre'}`} />
      <div className="flex-1 space-y-4 p-4 pb-8">
        {/* Consigne */}
        <div className="card !bg-brand-50/60 !ring-brand-200">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
            ✍️ {CHANNEL_LABEL[task.channel]} · {task.title}
          </p>
          <p className="mt-1 text-sm text-stone-700">{task.brief}</p>
        </div>

        {stage === 0 && <FragmentsMode task={task} onDone={() => { setStage(1); setMode('gaps'); }} />}
        {stage === 1 && <GapsMode key={task.id} task={task} onDone={() => { setStage(2); setMode('free'); }} />}
        {stage === 2 && <FreeMode task={task} onDone={() => void finish()} />}
      </div>
    </div>
  );
}

function MissionHeader({ task, subtitle }: { task: WritingTask; subtitle: string }) {
  return (
    <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
      <div className="flex items-center gap-3 px-4 pb-2 pt-4">
        <Link
          to="/writing"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
          aria-label="Retour aux missions"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-stone-900">{task.title}</p>
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-300">{subtitle}</p>
        </div>
      </div>
      <div className="h-1.5 bg-stone-200">
        <div
          className="h-full rounded-r bg-emerald-600"
          style={{ width: subtitle.startsWith('Mission') ? '100%' : subtitle.includes('1') ? '33%' : subtitle.includes('2') ? '66%' : '99%' }}
        />
      </div>
    </div>
  );
}
