// Page « Écrire en vrai » (fiche §6.2) : les 18 missions de messages réels,
// groupées par canal. Chaque mission = 3-5 min, 3 niveaux d'autonomie.

import { Link } from 'react-router-dom';
import { Check, ChevronRight, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { WRITING_TASKS } from '../data/writing';
import { store, useMboka } from '../lib/store';

const LEVEL_LABEL: Record<string, string> = { a1: 'A1', a2: 'A2', b1: 'B1' };

const CHANNELS: {
  id: 'sms' | 'whatsapp' | 'email';
  label: string;
  icon: typeof Mail;
  color: string;
  desc: string;
}[] = [
  { id: 'sms', label: 'SMS', icon: Smartphone, color: 'text-emerald-300', desc: 'Court, direct : prévenir, confirmer, donner une info.' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare, color: 'text-green-300', desc: 'Le canal du terrain : prix, livraison, disponibilité.' },
  { id: 'email', label: 'E-mail', icon: Mail, color: 'text-sky-300', desc: 'Un peu plus formel : réclamation, devis, entretien.' },
];

export default function WritingPage() {
  useMboka();
  const doneCount = WRITING_TASKS.filter((t) => store.isWritingDone(t.id)).length;

  return (
    <div className="space-y-6 p-4 pt-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
          <MessageSquare size={22} className="text-emerald-300" /> Écrire en vrai
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Des messages que tu enverras vraiment : SMS, WhatsApp, e-mail. Guidé d'abord, libre à la
          fin — corrigé sur ton téléphone, sans internet.
        </p>
        <p className="mt-1 text-xs font-semibold text-emerald-300">
          {doneCount}/{WRITING_TASKS.length} missions complétées
        </p>
      </div>

      {CHANNELS.map((ch) => {
        const items = WRITING_TASKS.filter((t) => t.channel === ch.id);
        const Icon = ch.icon;
        return (
          <section key={ch.id} className="space-y-2">
            <h2 className={`flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide ${ch.color}`}>
              <Icon size={15} /> {ch.label} — {items.length} missions
            </h2>
            <p className="px-1 text-xs text-stone-400">{ch.desc}</p>
            <div className="card divide-y divide-stone-100 !p-0">
              {items.map((t) => {
                const done = store.isWritingDone(t.id);
                return (
                  <Link
                    key={t.id}
                    to={`/writing/${t.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition hover:bg-sand-100"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        done ? 'bg-success-600 text-white' : 'bg-emerald-950/40 text-emerald-300'
                      }`}
                    >
                      {done ? <Check size={16} /> : <Icon size={16} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-stone-900">{t.title}</p>
                      <p className="truncate text-xs text-stone-400">{t.brief}</p>
                    </div>
                    <span className="chip shrink-0 !bg-stone-100 !text-stone-500">
                      {LEVEL_LABEL[t.level]}
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-stone-300" />
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="card border-dashed !border-emerald-800/60 !bg-emerald-950/50">
        <p className="text-sm font-semibold text-emerald-300">💡 Comment ça marche</p>
        <p className="mt-1 text-sm text-emerald-300/80">
          1. Assemble les fragments. 2. Complète le message à trous. 3. Écris le message entier au
          clavier : la checklist vérifie l'essentiel et les pièges classiques du francophone sont
          expliqués. Le message modèle reste ta référence.
        </p>
      </div>
    </div>
  );
}
