import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageSquare,
  Mic,
  RotateCcw,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import {
  CONVERSATIONS,
  CONVERSATION_LEVEL_LABEL,
  conversationById,
  type ConversationScenario,
} from '../data/conversations';
import { XP_CONVERSATION, store, useMboka } from '../lib/store';
import { playCoreAudio } from '../lib/coreAudio';
import PronounceCheck from '../components/PronounceCheck';

export default function ConversationsPage() {
  useMboka();
  const { id } = useParams();
  const scenario = conversationById(id);
  if (id) {
    if (!scenario) {
      return (
        <div className="space-y-4 p-4 pt-6">
          <p className="text-sm text-stone-500">Cette conversation n’existe pas.</p>
          <Link to="/conversations" className="btn-primary inline-flex">
            Toutes les conversations
          </Link>
        </div>
      );
    }
    return <ConversationPlay conversation={scenario} />;
  }
  return <ConversationList />;
}

function ConversationList() {
  const done = CONVERSATIONS.filter((c) => store.isConversationDone(c.id)).length;
  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
        <ArrowLeft size={14} /> Accueil
      </Link>
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
          <Mic size={22} className="text-brand-700" /> Parler
        </h1>
        <p className="mt-1 text-sm leading-snug text-stone-500">
          Des scènes de la vraie vie. Tu <strong>choisis</strong> quoi dire, tu entends la réponse,
          puis tu répètes à voix haute. {done}/{CONVERSATIONS.length} terminée{done > 1 ? 's' : ''}.
        </p>
      </header>

      {!store.isConversationDone('s1') && (
        <div className="card !bg-brand-50/70 !ring-brand-200">
          <p className="text-sm font-bold text-stone-900">🚀 Commence par « Se présenter »</p>
          <p className="mt-0.5 text-xs leading-snug text-stone-500">
            2 minutes, gratuite, sans compte : à la fin tu sais dire ton nom, ton pays et ce que tu
            fais.
          </p>
          <Link to="/conversations/s1" className="btn-primary mt-3 w-full !py-2 text-xs">
            <MessageSquare size={14} /> Ta première conversation
          </Link>
        </div>
      )}

      <ul className="space-y-2.5">
        {CONVERSATIONS.map((c) => {
          const ok = store.isConversationDone(c.id);
          return (
            <li key={c.id}>
              <Link
                to={`/conversations/${c.id}`}
                className="card flex items-center gap-3 !p-3.5 transition hover:-translate-y-0.5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-xl">
                  {c.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-stone-900">{c.title}</p>
                  <p className="text-[11px] text-stone-500">
                    {c.place} · {c.minutes} min · {CONVERSATION_LEVEL_LABEL[c.level]}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-stone-400">
                    {c.goal}
                  </p>
                </div>
                {ok ? (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700">
                    <Check size={11} /> Terminée
                  </span>
                ) : (
                  <ArrowRight size={16} className="shrink-0 text-stone-400" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ConversationPlay({ conversation }: { conversation: ConversationScenario }) {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [newlyDone, setNewlyDone] = useState(false);

  const step = conversation.steps[stepIndex];
  const total = conversation.steps.length;
  const chosenOption = chosen !== null ? step.options[chosen] : null;
  const isRight = chosenOption?.ok === true;

  useEffect(() => {
    setChosen(null);
    setWrong([]);
  }, [stepIndex]);

  // À la dernière bonne réponse : enregistre la conversation (XP une seule fois).
  useEffect(() => {
    if (!finished) return;
    const already = store.isConversationDone(conversation.id);
    setNewlyDone(!already);
    void store.completeConversation(conversation.id);
  }, [finished, conversation.id]);

  const choose = (index: number) => {
    if (chosenOption?.ok) return;
    const opt = step.options[index];
    setChosen(index);
    if (opt.ok) {
      playCoreAudio(opt.en);
    } else {
      setWrong((w) => (w.includes(index) ? w : [...w, index]));
    }
  };

  const next = () => {
    if (stepIndex + 1 >= total) setFinished(true);
    else setStepIndex((i) => i + 1);
  };

  const restart = () => {
    setStepIndex(0);
    setChosen(null);
    setWrong([]);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="space-y-4 p-4 pt-6">
        <div className="card space-y-2 !p-5 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-white">
            <Trophy size={26} />
          </span>
          <h1 className="text-xl font-extrabold text-stone-900">Conversation terminée !</h1>
          <p className="text-sm text-stone-500">{conversation.title}</p>
          <p className="text-xs font-bold text-brand-800">
            {newlyDone ? `+${XP_CONVERSATION} XP` : 'Déjà comptée — tu peux la rejouer librement.'}
          </p>
          <p className="mx-auto max-w-xs text-xs leading-snug text-stone-500">
            Rejoue-la quand tu veux : c’est en répétant les mêmes phrases qu’elles sortent toutes
            seules le jour J.
          </p>
        </div>
        <div className="grid gap-2">
          <Link to="/conversations" className="btn-primary w-full !py-2.5 text-sm">
            Choisir une autre scène
          </Link>
          <Link to="/parcours" className="btn-outline w-full !py-2.5 text-sm">
            Continuer le parcours
          </Link>
          <button
            type="button"
            onClick={restart}
            className="flex items-center justify-center gap-1.5 py-1 text-xs font-semibold text-stone-400"
          >
            <RotateCcw size={13} /> Rejouer cette conversation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4 pt-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/conversations')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400"
        >
          <ArrowLeft size={14} /> Scènes
        </button>
        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
          {conversation.emoji} {conversation.title}
        </p>
        <p className="text-[11px] font-bold text-brand-800">
          {stepIndex + 1} / {total}
        </p>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
        <div
          className="h-full rounded-full bg-brand-600 transition-all"
          style={{ width: `${Math.round((stepIndex / total) * 100)}%` }}
        />
      </div>

      {/* Ce que l'autre personne dit */}
      <div className="card !p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-200 text-base">
            🧑🏾
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-semibold leading-snug text-stone-900">{step.other.en}</p>
            <p className="mt-1 text-xs italic leading-snug text-stone-400">{step.other.fr}</p>
          </div>
          <button
            type="button"
            onClick={() => playCoreAudio(step.other.en)}
            aria-label="Écouter l’autre personne"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800 active:scale-90"
          >
            <Volume2 size={16} />
          </button>
        </div>
      </div>

      <p className="text-xs font-semibold text-stone-500">{step.prompt}</p>

      {/* Les réponses possibles */}
      <div className="space-y-2">
        {step.options.map((opt, i) => {
          const isChosen = chosen === i;
          const isWrongTried = wrong.includes(i);
          const revealed = isRight && (i === chosen || isWrongTried);
          const cls = opt.ok
            ? isChosen || isWrongTried
              ? 'bg-emerald-50 ring-emerald-500'
              : 'bg-sand-50 ring-sand-200'
            : isChosen
              ? 'bg-red-50 ring-red-400'
              : 'bg-sand-50 ring-sand-200';
          return (
            <button
              key={opt.en}
              type="button"
              disabled={isWrongTried || (isRight && isChosen) || (isRight && revealed)}
              onClick={() => choose(i)}
              className={`w-full rounded-2xl p-3 text-left ring-1 transition active:scale-[0.995] ${cls} ${
                isWrongTried ? 'opacity-50' : ''
              }`}
            >
              <span className="flex items-start gap-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-stone-900">{opt.en}</span>
                  <span className="mt-0.5 block text-[11px] text-stone-400">{opt.fr}</span>
                </span>
                {isRight && (isChosen || isWrongTried) && (
                  <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                )}
                {isChosen && !opt.ok && <X size={16} className="mt-0.5 shrink-0 text-red-500" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Retour après un choix */}
      {chosenOption && !chosenOption.ok && (
        <div className="rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-300">
          <p className="text-xs font-bold text-amber-800">Presque — essaie encore.</p>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">{chosenOption.feedback}</p>
        </div>
      )}

      {chosenOption?.ok && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-emerald-50 p-3 ring-1 ring-emerald-300">
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <Check size={13} /> Bonne réponse — c’est ce qu’on dirait vraiment.
            </p>
            <p className="mt-1 text-xs italic text-stone-500">{chosenOption.fr}</p>
          </div>
          <PronounceCheck expected={chosenOption.en} />
          <button type="button" onClick={next} className="btn-primary w-full !py-2.5 text-sm">
            {stepIndex + 1 >= total ? 'Terminer la conversation' : 'Continuer'} <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Indice discret quand l'apprenant hésite : la bonne réponse reste masquée */}
      {chosen === null && (
        <p className="text-center text-[11px] text-stone-400">
          Choisis la réponse la plus naturelle. Une erreur t’explique pourquoi, sans compter de
          point.
        </p>
      )}

    </div>
  );
}
