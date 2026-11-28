import { describe, expect, it } from 'vitest';
import { SONG_BY_ID, SONGS } from '../data/songs';
import { resolveLines } from './songs';
import {
  accuracy,
  activeWordIndex,
  blankChoices,
  blankSeed,
  blankTokenIndexes,
  buildKaraoke,
  checkBlank,
  DEFAULT_SONG_DIFFICULTY,
  difficultyDef,
  initialKaraokeScore,
  lineHits,
  lineSolved,
  lineSpan,
  normalizeAnswer,
  normalizeSongDifficulty,
  scoreFail,
  scoreHit,
  scoreReplay,
  SONG_DIFFICULTIES,
  songWords,
  tokenizeLine,
  tokenStartAt,
} from './karaoke';

const song = SONG_BY_ID['sg-way-maker'];
const lines = resolveLines(song);

describe('chansons — paliers de difficulté (choix de l’utilisateur)', () => {
  it('4 paliers, du plus simple au plus exigeant, ids uniques', () => {
    expect(SONG_DIFFICULTIES).toHaveLength(4);
    const ids = SONG_DIFFICULTIES.map((d) => d.id);
    expect(new Set(ids).size).toBe(4);
    expect(ids[0]).toBe(DEFAULT_SONG_DIFFICULTY);
  });

  it('le nombre de blancs augmente avec le palier (sauf expert, qui change de nature)', () => {
    const blanks = SONG_DIFFICULTIES.map((d) => d.blanks);
    expect(blanks[0]).toBe(1);
    expect(blanks[1]).toBeGreaterThan(blanks[0]);
    expect(blanks[2]).toBeGreaterThan(blanks[1]);
    expect(SONG_DIFFICULTIES[3].mode).toBe('translate');
  });

  it('chaque palier a un libellé et une explication affichables', () => {
    for (const d of SONG_DIFFICULTIES) {
      expect(d.label.length, d.id).toBeGreaterThan(3);
      expect(d.hint.length, d.id).toBeGreaterThan(10);
    }
  });

  it('normalizeSongDifficulty replie sur le palier par défaut si la valeur est inconnue', () => {
    expect(normalizeSongDifficulty('expert')).toBe('expert');
    expect(normalizeSongDifficulty(undefined)).toBe(DEFAULT_SONG_DIFFICULTY);
    expect(normalizeSongDifficulty('facile')).toBe(DEFAULT_SONG_DIFFICULTY);
    expect(normalizeSongDifficulty(3)).toBe(DEFAULT_SONG_DIFFICULTY);
    expect(difficultyDef('avance').blanks).toBe(3);
  });
});

describe('karaoké — découpage et synchronisation mot à mot', () => {
  it('tokenizeLine garde les mots, les espaces et la ponctuation, avec une forme comparable', () => {
    const tokens = tokenizeLine("I'm in love with you");
    expect(tokens.filter((t) => !t.space).map((t) => t.norm)).toEqual([
      "i'm",
      'in',
      'love',
      'with',
      'you',
    ]);
    // Les espaces existent (affichage fidèle) mais ne sont jamais masquées.
    expect(tokens.filter((t) => t.space).length).toBe(4);
    // Apostrophe typographique et apostrophe droite donnent la même forme.
    expect(tokenizeLine('don’t').find((t) => !t.space)?.norm).toBe("don't");
  });

  it('la ponctuation n’est jamais un mot masquable', () => {
    const tokens = tokenizeLine('Way maker, miracle worker!');
    const words = tokens.filter((t) => !t.space).map((t) => t.text);
    expect(words).toEqual(['Way', 'maker', 'miracle', 'worker']);
    // Ponctuation et espace forment des tokens à part, jamais des mots.
    expect(tokens.some((t) => t.text.includes(','))).toBe(true);
    expect(tokens.every((t) => t.space || /[\p{L}\p{N}]/u.test(t.text))).toBe(true);
  });

  it('lineSpan va du début de la ligne au début de la suivante', () => {
    expect(lineSpan(lines, 0)).toEqual([lines[0].at, lines[1].at]);
    // Dernière ligne : repli borné, jamais d'intervalle nul.
    const last = lines.length - 1;
    const [start, end] = lineSpan(lines, last, 6);
    expect(start).toBe(lines[last].at);
    expect(end).toBe(lines[last].at + 6);
  });

  it('les mots sont répartis dans l’intervalle, dans l’ordre de la ligne', () => {
    const tokens = tokenizeLine(lines[0].en);
    const span = lineSpan(lines, 0);
    const times = tokens.map((_, i) => tokenStartAt(tokens, i, span));
    expect(times[0]).toBe(span[0]);
    for (let i = 1; i < times.length; i++) {
      expect(times[i], `token ${i}`).toBeGreaterThanOrEqual(times[i - 1]);
    }
    expect(times[times.length - 1]).toBeLessThan(span[1]);
  });

  it('activeWordIndex suit le temps qui passe (-1 avant la ligne)', () => {
    const tokens = tokenizeLine(lines[0].en);
    const span = lineSpan(lines, 0);
    expect(activeWordIndex(tokens, span[0] - 1, span)).toBe(-1);
    expect(activeWordIndex(tokens, span[0], span)).toBe(0);
    expect(activeWordIndex(tokens, span[1] + 5, span)).toBe(tokens.length - 1);
  });

  it('le karaoké d’une chanson suit exactement ses lignes résolues', () => {
    const karaoke = buildKaraoke(song, lines, 'debutant');
    expect(karaoke).toHaveLength(lines.length);
    karaoke.forEach((k, i) => {
      expect(k.lineIndex).toBe(i);
      expect(k.line.en).toBe(lines[i].en);
      expect(k.span).toEqual(lineSpan(lines, i));
      expect(k.full).toBe(lines[i].en);
      expect(k.fr).toBe(lines[i].fr);
    });
  });
});

describe('karaoké — blancs déterministes par palier', () => {
  it('le nombre de mots masqués suit le palier', () => {
    for (const d of SONG_DIFFICULTIES) {
      for (const k of buildKaraoke(song, lines, d.id)) {
        // Un mot répété n'est masqué qu'une fois : le palier est un plafond.
        const distinct = new Set(
          k.tokens.filter((t) => !t.space && t.norm.length > 1).map((t) => t.norm),
        ).size;
        expect(k.blanks.length, `${d.id} · ${k.full}`).toBe(Math.min(d.blanks, distinct));
        expect(k.answers).toHaveLength(k.blanks.length);
      }
    }
  });

  it('les mots masqués ne sont ni des espaces ni des mots d’une lettre', () => {
    for (const k of buildKaraoke(song, lines, 'avance')) {
      for (const i of k.blanks) {
        const token = k.tokens[i];
        expect(token.space).toBe(false);
        expect(token.norm.length).toBeGreaterThan(1);
      }
    }
  });

  it('une même partie rejouée masque exactement les mêmes mots (graine stable)', () => {
    const a = buildKaraoke(song, lines, 'intermediaire').map((k) => k.blanks);
    const b = buildKaraoke(song, lines, 'intermediaire').map((k) => k.blanks);
    expect(a).toEqual(b);
    expect(blankSeed(song.id, 0, 'intermediaire')).toBe(blankSeed(song.id, 0, 'intermediaire'));
    expect(blankSeed(song.id, 0, 'intermediaire')).not.toBe(blankSeed(song.id, 1, 'intermediaire'));
    expect(blankSeed(song.id, 0, 'intermediaire')).not.toBe(blankSeed(song.id, 0, 'avance'));
  });

  it('jamais deux fois le même mot dans une même ligne, même répété dans la chanson', () => {
    const repeat = 'I worship You, I worship You';
    const indexes = blankTokenIndexes({ at: 0, en: repeat, fr: '' }, 3, blankSeed(song.id, 0, 'avance'));
    const norms = indexes.map((i) => tokenizeLine(repeat)[i].norm);
    expect(new Set(norms).size).toBe(norms.length);
  });

  it('une ligne trop courte ne demande pas plus de blancs que de mots', () => {
    const short = { at: 0, en: 'Peru, Peru', fr: '' };
    const indexes = blankTokenIndexes(short, 3, 1);
    expect(indexes).toHaveLength(1); // « Peru » est répété : un seul mot distinct
  });

  it('les leurres du palier débutant viennent de la même chanson, jamais du mot attendu', () => {
    const karaoke = buildKaraoke(song, lines, 'debutant');
    const words = songWords(song, lines);
    for (const k of karaoke) {
      const options = blankChoices(k, 0, words, blankSeed(song.id, k.lineIndex, 'debutant'));
      expect(options).toContain(k.answers[0]);
      expect(new Set(options.map(normalizeAnswer)).size).toBe(options.length);
      for (const opt of options) {
        expect(words.map(normalizeAnswer)).toContain(normalizeAnswer(opt));
      }
    }
  });

  it('les leurres sont mélangés (le bon mot n’est pas toujours en tête)', () => {
    const words = songWords(song, lines);
    const positions = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const line = { at: 0, en: `line ${i} of the song`, fr: '' };
      const k = buildKaraoke(song, [line], 'debutant')[0];
      const options = blankChoices(k, 0, words, i);
      positions.add(options.indexOf(k.answers[0]));
    }
    expect(positions.size).toBeGreaterThan(1);
  });
});

describe('karaoké — correction et score', () => {
  it('checkBlank ignore casse, ponctuation et espaces superflus', () => {
    expect(checkBlank('worship', 'Worship')).toBe(true);
    expect(checkBlank("don't", 'don’t')).toBe(true);
    expect(checkBlank('worship', '  worship  ')).toBe(true);
    expect(checkBlank('worship', 'worships')).toBe(false);
    expect(checkBlank('worship', '')).toBe(false);
  });

  it('lineSolved / lineHits comptent les mots trouvés', () => {
    const k = buildKaraoke(song, [lines[0]], 'intermediaire')[0];
    const answers = k.answers;
    expect(lineHits(k, [])).toBe(0);
    expect(lineSolved(k, [])).toBe(false);
    expect(lineHits(k, answers)).toBe(answers.length);
    expect(lineSolved(k, answers)).toBe(true);
    expect(lineSolved(k, [answers[0], 'faux'])).toBe(false);
  });

  it('le score récompense les réussites et coûte sur les erreurs et les écoutes', () => {
    let s = initialKaraokeScore();
    expect(s).toEqual({ score: 0, hits: 0, fails: 0, replays: 0 });
    s = scoreHit(s, 2);
    expect(s.score).toBe(20);
    expect(s.hits).toBe(1);
    s = scoreReplay(s);
    expect(s.score).toBe(18);
    s = scoreFail(s);
    expect(s.score).toBe(15);
    expect(s.fails).toBe(1);
    expect(accuracy(s)).toBe(0.5);
  });

  it('le score ne descend jamais sous zéro', () => {
    let s = initialKaraokeScore();
    for (let i = 0; i < 5; i++) s = scoreFail(s);
    expect(s.score).toBe(0);
    expect(accuracy(s)).toBe(0);
  });
});

describe('karaoké — toutes les chansons du corpus sont jouables à tous les paliers', () => {
  it('chaque chanson a au moins un mot masquable par ligne, à tous les paliers', () => {
    for (const s of SONGS) {
      const resolved = resolveLines(s);
      for (const d of SONG_DIFFICULTIES) {
        const karaoke = buildKaraoke(s, resolved, d.id);
        expect(karaoke, `${s.id} · ${d.id}`).toHaveLength(resolved.length);
        for (const k of karaoke) {
          expect(k.answers.length, `${s.id} · ${k.full}`).toBeGreaterThan(0);
          for (const answer of k.answers) expect(answer.trim().length).toBeGreaterThan(1);
        }
      }
    }
  });
});
