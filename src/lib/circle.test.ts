// Tests du cercle d'échange (fiche §13.17.10) : plafond de 5 membres, code
// dicible, messages bornés, fusion sans doublon ni perte.

import { describe, expect, it } from 'vitest';
import {
  CIRCLE_ALPHABET,
  MAX_HISTORY,
  MAX_MEMBERS,
  MAX_MESSAGE,
  appendMessage,
  circleCode,
  circleInviteText,
  circleIsFull,
  cleanName,
  createCircle,
  createMessage,
  formatCircleCode,
  isValidCircleCode,
  joinCircle,
  memberCountLabel,
  mergeCircle,
  messageTimeLabel,
  normalizeCircleCode,
  removeMember,
  sanitizeMessage,
  type Circle,
} from './circle';

const NOW = '2026-11-28T10:00:00.000Z';

function baseCircle(): Circle {
  return createCircle({ myName: 'Ulrich', name: 'Bacongo', now: NOW, code: 'KX49RT', memberId: 'me' });
}

describe('code de cercle (fiche §13.17.10)', () => {
  it('fait six caractères, tous dans l’alphabet non ambigu', () => {
    for (let i = 0; i < 200; i++) {
      const code = circleCode();
      expect(code).toHaveLength(6);
      for (const ch of code) expect(CIRCLE_ALPHABET).toContain(ch);
      // Jamais de 0/O ni 1/I/L : le code se dicte au téléphone.
      expect(code).not.toMatch(/[01OIL]/);
    }
  });

  it('accepte un générateur injecté (testable sans hasard)', () => {
    expect(circleCode(() => 0)).toBe('222222');
    expect(circleCode(() => 0.999999)).toBe('ZZZZZZ');
  });

  it('normalise la saisie (minuscules, espaces, tirets)', () => {
    expect(normalizeCircleCode(' kx4-9rt ')).toBe('KX49RT');
    expect(isValidCircleCode('kx4-9rt')).toBe(true);
    expect(formatCircleCode('KX49RT')).toBe('KX4-9RT');
  });

  it('refuse les codes incomplets ou avec caractères ambigus', () => {
    expect(isValidCircleCode('KX49R')).toBe(false);
    expect(isValidCircleCode('KX49RTO')).toBe(false); // O exclu
    expect(isValidCircleCode('KX49RT1')).toBe(false);
    expect(isValidCircleCode('')).toBe(false);
  });
});

describe('création et adhésion', () => {
  it('crée un cercle avec son auteur comme premier membre', () => {
    const circle = baseCircle();
    expect(circle.code).toBe('KX49RT');
    expect(circle.name).toBe('Bacongo');
    expect(circle.members).toHaveLength(1);
    expect(circle.messages).toEqual([]);
    expect(circleIsFull(circle)).toBe(false);
  });

  it('nomme le cercle par défaut à partir du prénom', () => {
    expect(createCircle({ myName: '  Koutou ', now: NOW }).name).toBe('Cercle de Koutou');
  });

  it('nettoie les noms (espaces multiples, longueur)', () => {
    expect(cleanName('  Divine    Wamba ')).toBe('Divine Wamba');
    expect(cleanName('a'.repeat(40))).toHaveLength(24);
  });

  it('ajoute jusqu’à cinq membres, puis refuse le sixième', () => {
    let circle = baseCircle();
    for (const name of ['Koutou', 'Kestia', 'Issa']) {
      const res = joinCircle(circle, { name, now: NOW });
      expect(res.ok).toBe(true);
      if (res.ok) circle = res.circle;
    }
    expect(circle.members).toHaveLength(4);
    expect(memberCountLabel(circle)).toBe('4/5 apprenants');

    const fifth = joinCircle(circle, { name: 'Tania', now: NOW });
    expect(fifth.ok).toBe(true);
    if (!fifth.ok) return;
    circle = fifth.circle;
    expect(circle.members).toHaveLength(MAX_MEMBERS);
    expect(circleIsFull(circle)).toBe(true);

    const sixth = joinCircle(circle, { name: 'Nora', now: NOW });
    expect(sixth).toEqual({ ok: false, reason: 'full' });
  });

  it('refuse un prénom vide ou déjà présent', () => {
    const circle = baseCircle();
    expect(joinCircle(circle, { name: '   ', now: NOW })).toEqual({
      ok: false,
      reason: 'invalid-name',
    });
    expect(joinCircle(circle, { name: 'ulrich', now: NOW })).toEqual({
      ok: false,
      reason: 'taken',
    });
  });

  it('retire un membre sans toucher aux autres', () => {
    const joined = joinCircle(baseCircle(), { name: 'Koutou', now: NOW, memberId: 'k' });
    if (!joined.ok) throw new Error('adhésion refusée');
    const after = removeMember(joined.circle, 'k');
    expect(after.members.map((m) => m.id)).toEqual(['me']);
  });

  it('produit un message d’invitation lisible, sans envoi automatique', () => {
    const text = circleInviteText(baseCircle());
    expect(text).toContain('KX4-9RT');
    expect(text).toContain('Bacongo');
    expect(text).not.toMatch(/https?:\/\//);
  });
});

describe('messages', () => {
  it('compacte les espaces et borne la longueur', () => {
    expect(sanitizeMessage('  salut   ça   va ?  ')).toBe('salut ça va ?');
    expect(sanitizeMessage('x'.repeat(500))).toHaveLength(MAX_MESSAGE);
  });

  it('refuse un message vide', () => {
    expect(createMessage({ authorId: 'me', authorName: 'Ulrich', text: '   ', now: NOW })).toBeNull();
    expect(
      createMessage({ authorId: 'me', authorName: 'Ulrich', text: 'Bonjour', now: NOW }),
    ).not.toBeNull();
  });

  it('trie par date et garde les derniers messages seulement', () => {
    let circle = baseCircle();
    for (let i = 0; i < MAX_HISTORY + 10; i++) {
      const msg = createMessage({
        authorId: 'me',
        authorName: 'Ulrich',
        text: `message ${i}`,
        now: new Date(Date.parse(NOW) + i * 1000).toISOString(),
        id: `m${i}`,
      });
      if (msg) circle = appendMessage(circle, msg);
    }
    expect(circle.messages).toHaveLength(MAX_HISTORY);
    expect(circle.messages[0].text).toBe('message 10');
  });

  it('fusionne les messages et membres distants sans doublon', () => {
    const local = appendMessage(
      baseCircle(),
      createMessage({ authorId: 'me', authorName: 'Ulrich', text: 'salut', now: NOW, id: 'm1' })!,
    );
    const remote: Circle = {
      ...local,
      members: [...local.members, { id: 'k', name: 'Koutou', joinedAt: NOW }],
      messages: [
        ...local.messages,
        { id: 'm2', authorId: 'k', authorName: 'Koutou', text: 'bonjour', at: NOW },
      ],
    };
    const merged = mergeCircle(local, remote);
    expect(merged.members.map((m) => m.id)).toEqual(['me', 'k']);
    expect(merged.messages.map((m) => m.id)).toEqual(['m1', 'm2']);
    // Deuxième fusion : aucun doublon.
    expect(mergeCircle(merged, remote).messages).toHaveLength(2);
  });

  it('ne dépasse jamais cinq membres à la fusion', () => {
    const local = baseCircle();
    const remote: Circle = {
      ...local,
      members: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, name: id, joinedAt: NOW })),
    };
    expect(mergeCircle(local, remote).members).toHaveLength(MAX_MEMBERS);
  });

  it('affiche une heure courte, « hier », ou une date', () => {
    const now = new Date('2026-11-28T18:00:00.000Z');
    expect(messageTimeLabel('2026-11-28T14:32:00.000Z', now)).toMatch(/^\d{2}:\d{2}$/);
    expect(messageTimeLabel('2026-11-27T14:32:00.000Z', now)).toMatch(/^hier \d{2}:\d{2}$/);
    expect(messageTimeLabel('2026-11-03T14:32:00.000Z', now)).toContain('nov.');
    expect(messageTimeLabel('pas une date', now)).toBe('');
  });
});
