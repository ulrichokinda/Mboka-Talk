import { afterEach, describe, expect, it } from 'vitest';
import {
  normalizeSpeechSpeed,
  setSpeechSpeed,
  speechRate,
  speechSpeed,
  speedLabel,
} from './speechRate';
import { normalizeForSpeech, speechChunks } from './tts';

afterEach(() => setSpeechSpeed(1));

describe('vitesse de la prononciation', () => {
  it('accepte 0,5× / 1× / 2× et retombe sur 1× sinon', () => {
    expect(normalizeSpeechSpeed(0.5)).toBe(0.5);
    expect(normalizeSpeechSpeed(2)).toBe(2);
    expect(normalizeSpeechSpeed(1)).toBe(1);
    expect(normalizeSpeechSpeed(undefined)).toBe(1);
    expect(normalizeSpeechSpeed(3)).toBe(1);
  });

  it('applique la vitesse au débit de base', () => {
    setSpeechSpeed(1);
    expect(speechSpeed()).toBe(1);
    expect(speechRate(1)).toBe(1);
    setSpeechSpeed(0.5);
    expect(speechRate(1)).toBe(0.5);
    setSpeechSpeed(2);
    expect(speechRate(0.9)).toBe(1.8);
  });

  it('borne le débit à ce que les moteurs supportent', () => {
    setSpeechSpeed(2);
    expect(speechRate(1.3)).toBe(2);
    setSpeechSpeed(0.5);
    expect(speechRate(0.4)).toBe(0.4);
  });

  it('libellés lisibles', () => {
    expect(speedLabel(0.5)).toBe('0,5×');
    expect(speedLabel(1)).toBe('1×');
    expect(speedLabel(2)).toBe('2×');
  });
});

describe('préparation du texte pour la voix', () => {
  it('retire emoji et markdown, remplace & et ajoute la ponctuation finale', () => {
    expect(normalizeForSpeech('  🇨🇬 **Hello** & welcome  ')).toBe('Hello and welcome.');
    expect(normalizeForSpeech('I’m fine!')).toBe('I’m fine!');
    expect(normalizeForSpeech('   ')).toBe('');
  });

  it('garde l’ordre des phrases (groupées si elles restent courtes)', () => {
    const chunks = speechChunks('I am a driver. She is a nurse. They are clients.');
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toBe('I am a driver. She is a nurse. They are clients.');
    // Une limite basse force la séparation, phrase par phrase.
    const short = speechChunks('I am a driver. She is a nurse. They are clients.', 16);
    expect(short.length).toBeGreaterThan(1);
    short.forEach((chunk) => expect(chunk.length).toBeLessThanOrEqual(16));
  });

  it('regroupe les phrases courtes sans dépasser la limite', () => {
    const chunks = speechChunks('Yes. No. Maybe.', 20);
    expect(chunks.length).toBeGreaterThan(0);
    chunks.forEach((c) => expect(c.length).toBeLessThanOrEqual(20));
    expect(chunks.join(' ')).toContain('Maybe.');
  });

  it('coupe une phrase trop longue sans perdre de mots', () => {
    const long = `${'word '.repeat(60)}end`;
    const chunks = speechChunks(long, 80);
    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach((c) => expect(c.length).toBeLessThanOrEqual(80));
    expect(chunks.join(' ').replace(/\s+/g, ' ').trim()).toContain('end');
  });

  it('un texte vide ne produit aucun énoncé', () => {
    expect(speechChunks('')).toEqual([]);
    expect(speechChunks('   **  ')).toEqual([]);
  });
});
