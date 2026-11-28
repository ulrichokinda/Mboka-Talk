// Tests de la file d'attente hors connexion (fiche §13.17.10) : rien ne se perd,
// rien ne part deux fois en double, et tout repart au retour du réseau.

import { describe, expect, it } from 'vitest';
import {
  clearEntry,
  flushOutbox,
  pendingCount,
  pendingLabel,
  queueEntry,
  type Outbox,
} from './outbox';
import {
  appendMessage,
  createCircle,
  createMessage,
  mergeCircle,
  type Circle,
} from './circle';

const NOW = '2026-11-28T10:00:00.000Z';
const LATER = '2026-11-28T10:05:00.000Z';

function circleOf(): Circle {
  return createCircle({ myName: 'Ulrich', name: 'Bacongo', now: NOW, code: 'KX49RT', memberId: 'me' });
}

describe('file d’attente hors connexion', () => {
  it('met en attente un message écrit sans réseau', () => {
    const outbox = queueEntry([], 'KX49RT', { messages: ['msg_1'] }, NOW);
    expect(outbox).toHaveLength(1);
    expect(outbox[0]).toMatchObject({ code: 'KX49RT', messages: ['msg_1'], members: [], attempts: 0 });
    expect(pendingCount(outbox)).toBe(1);
  });

  it('cumule les messages sans jamais dupliquer un identifiant', () => {
    let outbox: Outbox = [];
    outbox = queueEntry(outbox, 'KX49RT', { messages: ['msg_1'] }, NOW);
    outbox = queueEntry(outbox, 'KX49RT', { messages: ['msg_1', 'msg_2'] }, LATER);
    expect(outbox).toHaveLength(1);
    expect(outbox[0].messages).toEqual(['msg_1', 'msg_2']);
    // La date de mise en attente ne bouge pas : c'est l'ancienneté du plus vieux.
    expect(outbox[0].queuedAt).toBe(NOW);
  });

  it('garde les cercles séparés', () => {
    let outbox: Outbox = [];
    outbox = queueEntry(outbox, 'KX49RT', { messages: ['a'] }, NOW);
    outbox = queueEntry(outbox, 'AB23CD', { messages: ['b'] }, NOW);
    expect(pendingCount(outbox)).toBe(2);
    expect(pendingCount(outbox, 'KX49RT')).toBe(1);
    expect(clearEntry(outbox, 'KX49RT').map((e) => e.code)).toEqual(['AB23CD']);
  });

  it('compte séparément messages et adhésions', () => {
    let outbox: Outbox = [];
    outbox = queueEntry(outbox, 'KX49RT', { messages: ['a', 'b'], members: ['k'] }, NOW);
    expect(pendingLabel(outbox)).toBe('2 messages et 1 adhésion en attente d’envoi');
    expect(pendingLabel([])).toBe('');
  });

  it('vide l’entrée quand le serveur accepte', async () => {
    const outbox = queueEntry([], 'KX49RT', { messages: ['msg_1'] }, NOW);
    const res = await flushOutbox(outbox, async () => true, LATER);
    expect(res.sent).toBe(1);
    expect(res.outbox).toEqual([]);
  });

  it('garde l’entrée et compte la tentative quand le réseau est encore coupé', async () => {
    const outbox = queueEntry([], 'KX49RT', { messages: ['msg_1'] }, NOW);
    const res = await flushOutbox(outbox, async () => false, LATER);
    expect(res.sent).toBe(0);
    expect(res.outbox[0]).toMatchObject({ messages: ['msg_1'], attempts: 1, lastAttemptAt: LATER });
  });

  it('ne bloque pas les autres cercles si une écriture échoue', async () => {
    let outbox: Outbox = [];
    outbox = queueEntry(outbox, 'KX49RT', { messages: ['a'] }, NOW);
    outbox = queueEntry(outbox, 'AB23CD', { messages: ['b'] }, NOW);
    const res = await flushOutbox(
      outbox,
      async (entry) => entry.code === 'AB23CD',
      LATER,
    );
    expect(res.sent).toBe(1);
    expect(res.outbox.map((e) => e.code)).toEqual(['KX49RT']);
  });

  it('survit à un envoi qui lève une exception', async () => {
    const outbox = queueEntry([], 'KX49RT', { messages: ['msg_1'] }, NOW);
    const res = await flushOutbox(
      outbox,
      async () => {
        throw new Error('réseau coupé');
      },
      LATER,
    );
    expect(res.remaining).toBe(1);
    expect(res.outbox[0].messages).toEqual(['msg_1']);
  });
});

describe('scénario deux téléphones, l’un hors connexion', () => {
  it('le message écrit hors ligne arrive après le retour du réseau, sans doublon', async () => {
    // Téléphone A (hors ligne) écrit « je suis dans le car ».
    const base = circleOf();
    const mine = createMessage({
      authorId: 'me',
      authorName: 'Ulrich',
      text: 'je suis dans le car, réseau nul',
      now: NOW,
      id: 'msg_a',
    });
    if (!mine) throw new Error('message vide');
    const phoneA = appendMessage(base, mine);
    let outbox = queueEntry([], 'KX49RT', { messages: [mine.id] }, NOW);
    let remote = base; // ce que le serveur connaît

    // Téléphone B, lui connecté, écrit et son message part tout de suite.
    const fromB = createMessage({
      authorId: 'k',
      authorName: 'Koutou',
      text: 'ok, écris quand tu arrives',
      now: LATER,
      id: 'msg_b',
    });
    if (!fromB) throw new Error('message vide');
    remote = appendMessage(remote, fromB);

    // A retrouve le réseau : la file se vide, l'écriture est une fusion.
    const res = await flushOutbox(outbox, async () => true, LATER);
    outbox = res.outbox;
    remote = mergeCircle(remote, phoneA);

    expect(outbox).toEqual([]);
    expect(pendingCount(outbox)).toBe(0);
    expect(remote.messages.map((m) => m.id)).toEqual(['msg_a', 'msg_b']);

    // A re-synchronise : il voit les deux messages, une seule fois chacun.
    const phoneAAfter = mergeCircle(phoneA, remote);
    expect(phoneAAfter.messages.map((m) => m.id)).toEqual(['msg_a', 'msg_b']);
    expect(mergeCircle(phoneAAfter, remote).messages).toHaveLength(2);
  });

  it('un renvoi après un envoi déjà accepté ne crée pas de doublon', async () => {
    // Cas réel : l'écriture a été acceptée mais la réponse s'est perdue.
    const base = circleOf();
    const msg = createMessage({ authorId: 'me', authorName: 'Ulrich', text: 'salut', now: NOW, id: 'msg_x' });
    if (!msg) throw new Error('message vide');
    const local = appendMessage(base, msg);
    const remote = appendMessage(base, msg);
    expect(mergeCircle(local, remote).messages).toHaveLength(1);
  });
});
