import { describe, expect, it } from 'vitest';
import {
  CERTIFICATE_CODE_LENGTH,
  DEFAULT_CERTIFICATE_NAME,
  buildCertificate,
  buildChapterCertificate,
  chapterCertificateCode,
  chapterCertificateExpiry,
  chapterCertificateFromParams,
  chapterCertificateParams,
  chapterCertificateShareMessage,
  chapterCertificateVerifyUrl,
  chapterLevelTitle,
  isChapterCertificateParams,
  verifyChapterCertificate,
  certificateCode,
  certificateExpiry,
  certificateFromParams,
  certificateMatches,
  certificateParams,
  certificateShareMessage,
  certificateVerifyUrl,
  formatCertificateCode,
  isCertificateExpired,
  isValidCertificateCode,
  normalizeCertificateCode,
  verifyCertificate,
} from './certificate';
import type { PlacementResult } from '../types';

const RESULT: PlacementResult = {
  level: 'a2',
  date: '2026-11-28T09:15:00.000Z',
  score: 8,
  asked: 10,
};

const at = (day: string) => new Date(`${day}T12:00:00`);

describe('code du certificat (fiche §13.17.8)', () => {
  it('fait 8 caractères, tous dictables', () => {
    const cert = buildCertificate(RESULT, 'Ulrich Okinda');
    expect(cert.id.length).toBe(CERTIFICATE_CODE_LENGTH);
    expect(cert.id).toMatch(/^[2-9A-HJKMNP-Z]{8}$/);
    expect(isValidCertificateCode(cert.id)).toBe(true);
  });

  it('est déterministe pour les mêmes données', () => {
    expect(buildCertificate(RESULT, 'Koutou').id).toBe(buildCertificate(RESULT, 'Koutou').id);
  });

  it('change dès qu’un champ change (niveau, date, score, nom)', () => {
    const base = buildCertificate(RESULT, 'Koutou').id;
    expect(buildCertificate({ ...RESULT, level: 'b1' }, 'Koutou').id).not.toBe(base);
    expect(buildCertificate({ ...RESULT, date: '2026-11-27T09:15:00.000Z' }, 'Koutou').id).not.toBe(
      base,
    );
    expect(buildCertificate({ ...RESULT, score: 9 }, 'Koutou').id).not.toBe(base);
    expect(buildCertificate(RESULT, 'Koutou B.').id).not.toBe(base);
  });

  it('s’affiche groupé par quatre et se normalise sans séparateurs', () => {
    const cert = buildCertificate(RESULT, 'Tania');
    const pretty = formatCertificateCode(cert.id);
    expect(pretty).toBe(`${cert.id.slice(0, 4)}-${cert.id.slice(4)}`);
    expect(normalizeCertificateCode(pretty.toLowerCase())).toBe(cert.id);
  });

  it('refuse un code trop court ou avec caractères ambigus', () => {
    expect(isValidCertificateCode('ABC')).toBe(false);
    expect(isValidCertificateCode('OOOOOOOO')).toBe(false);
    expect(isValidCertificateCode('11111111')).toBe(false);
  });
});

describe('émission du certificat', () => {
  it('retient le jour du test et borne le score', () => {
    const cert = buildCertificate(RESULT, 'Nora');
    expect(cert.date).toBe('2026-11-28');
    expect(cert.score).toBe(8);
    expect(cert.asked).toBe(10);
    expect(certificateCode(cert)).toBe(cert.id);
  });

  it('ne laisse pas un score dépasser le nombre de questions', () => {
    const cert = buildCertificate({ ...RESULT, score: 99, asked: 12 }, 'Issa');
    expect(cert.score).toBe(12);
  });

  it('replie sur le pseudo quand le nom est vide ou trop court', () => {
    expect(buildCertificate(RESULT, '   ').name).toBe(DEFAULT_CERTIFICATE_NAME);
    expect(buildCertificate(RESULT, ' A ').name).toBe(DEFAULT_CERTIFICATE_NAME);
    expect(buildCertificate(RESULT, '  Divine   Wamba ').name).toBe('Divine Wamba');
  });

  it('borne la longueur du nom', () => {
    const long = 'A'.repeat(80);
    expect(buildCertificate(RESULT, long).name.length).toBe(40);
  });

  it('périme 12 mois après le test', () => {
    const cert = buildCertificate(RESULT, 'Christ');
    expect(certificateExpiry(cert)).toBe('2027-11-28');
    expect(isCertificateExpired(cert, at('2027-11-28'))).toBe(false);
    expect(isCertificateExpired(cert, at('2027-11-29'))).toBe(true);
  });
});

describe('vérification sans serveur', () => {
  const cert = buildCertificate(RESULT, 'Kestia');
  const link = (c = cert) => certificateParams(c);

  it('accepte un lien intact', () => {
    const check = verifyCertificate(cert.id, link(), at('2026-12-01'));
    expect(check.status).toBe('ok');
    expect(check.certificate?.name).toBe('Kestia');
  });

  it('recalcule exactement le même certificat depuis le lien', () => {
    const parsed = certificateFromParams(link());
    expect(parsed.incomplete).toBe(false);
    expect(parsed.certificate).toEqual(cert);
  });

  it('détecte un niveau retouché', () => {
    const params = link();
    params.set('n', 'b1');
    expect(verifyCertificate(cert.id, params).status).toBe('mismatch');
  });

  it('détecte un score ou une date retouchés', () => {
    const score = link();
    score.set('s', '10');
    expect(verifyCertificate(cert.id, score).status).toBe('mismatch');

    const date = link();
    date.set('d', '2026-11-29');
    expect(verifyCertificate(cert.id, date).status).toBe('mismatch');
  });

  it('détecte un nom retouché', () => {
    const params = link();
    params.set('m', 'Quelqu’un d’autre');
    expect(verifyCertificate(cert.id, params).status).toBe('mismatch');
  });

  it('signale un code substitué', () => {
    expect(verifyCertificate('ZZZZZZZZ', link()).status).toBe('mismatch');
  });

  it('signale un certificat périmé tout en l’affichant', () => {
    const check = verifyCertificate(cert.id, link(), at('2028-01-05'));
    expect(check.status).toBe('expired');
    expect(check.certificate?.level).toBe('a2');
  });

  it('signale un lien incomplet ou mal formé', () => {
    expect(verifyCertificate(cert.id, new URLSearchParams()).status).toBe('incomplete');
    expect(verifyCertificate(cert.id, new URLSearchParams('n=a2&d=hier&s=1&q=10&m=X')).status).toBe(
      'incomplete',
    );
    const tooMany = link();
    tooMany.set('s', '40');
    expect(verifyCertificate(cert.id, tooMany).status).toBe('incomplete');
  });
});

describe('certificat de chapitre', () => {
  const CHAPTER = {
    chapterId: 'c1',
    chapterTitle: 'Premiers pas',
    level: 'A1',
    unitsDone: 9,
    unitsTotal: 9,
    date: '2026-12-05',
    name: 'Awa Diallo',
  };
  const cert = buildChapterCertificate(CHAPTER);
  const link = (c = cert) => chapterCertificateParams(c);

  it('émet un code de 8 caractères dictables, déterministe', () => {
    expect(cert.id).toHaveLength(CERTIFICATE_CODE_LENGTH);
    expect(cert.id).toMatch(/^[2-9A-HJKMNP-Z]{8}$/);
    expect(buildChapterCertificate(CHAPTER).id).toBe(cert.id);
    expect(chapterCertificateCode(cert)).toBe(cert.id);
  });

  it('retient le niveau du chapitre, les unités validées et la date', () => {
    expect(cert.level).toBe('A1');
    expect(cert.unitsDone).toBe(9);
    expect(cert.unitsTotal).toBe(9);
    expect(cert.date).toBe('2026-12-05');
    expect(cert.name).toBe('Awa Diallo');
  });

  it('change de code si le chapitre, le niveau, les unités, la date ou le nom changent', () => {
    const base = cert.id;
    expect(buildChapterCertificate({ ...CHAPTER, chapterId: 'c2' }).id).not.toBe(base);
    expect(buildChapterCertificate({ ...CHAPTER, level: 'A2' }).id).not.toBe(base);
    expect(buildChapterCertificate({ ...CHAPTER, unitsDone: 8 }).id).not.toBe(base);
    expect(buildChapterCertificate({ ...CHAPTER, date: '2026-12-06' }).id).not.toBe(base);
    expect(buildChapterCertificate({ ...CHAPTER, name: 'Awa D.' }).id).not.toBe(base);
  });

  it('borne les unités validées au total du chapitre', () => {
    const overstated = buildChapterCertificate({ ...CHAPTER, unitsDone: 40 });
    expect(overstated.unitsDone).toBe(9);
  });

  it('périme 12 mois après la validation', () => {
    expect(chapterCertificateExpiry(cert)).toBe('2027-12-05');
  });

  it('voyage dans un lien identifiable et se reconstruit à l’identique', () => {
    const params = link();
    expect(isChapterCertificateParams(params)).toBe(true);
    expect(params.get('k')).toBe('chapter');
    expect(chapterCertificateFromParams(params).certificate).toEqual(cert);
  });

  it('accepte un lien intact et signale toute retouche', () => {
    expect(verifyChapterCertificate(cert.id, link(), at('2026-12-10')).status).toBe('ok');

    const units = link();
    units.set('u', '8');
    expect(verifyChapterCertificate(cert.id, units).status).toBe('mismatch');

    const level = link();
    level.set('n', 'B1');
    expect(verifyChapterCertificate(cert.id, level).status).toBe('mismatch');

    const title = link();
    title.set('ti', 'Autre chapitre');
    expect(verifyChapterCertificate(cert.id, title).status).toBe('mismatch');
  });

  it('signale un lien incomplet et un certificat périmé', () => {
    expect(verifyChapterCertificate(cert.id, new URLSearchParams('k=chapter')).status).toBe(
      'incomplete',
    );
    const expired = verifyChapterCertificate(cert.id, link(), at('2028-01-05'));
    expect(expired.status).toBe('expired');
    expect(expired.certificate?.chapterTitle).toBe('Premiers pas');
  });

  it('construit un lien et un message WhatsApp vérifiables', () => {
    const url = chapterCertificateVerifyUrl(cert);
    expect(url).toContain(`#/certificat/${cert.id}`);
    expect(url).toContain('k=chapter');

    const message = chapterCertificateShareMessage(cert);
    expect(message).toContain('Premiers pas');
    expect(message).toContain('9/9 unités');
    expect(message).toContain(formatCertificateCode(cert.id));
  });

  it('nomme les niveaux de chapitre', () => {
    expect(chapterLevelTitle('A1')).toBe('Débutant');
    expect(chapterLevelTitle('A1+')).toBe('Débutant avancé');
    expect(chapterLevelTitle('B1+')).toBe('Intermédiaire avancé');
  });
});

describe('usages annexes', () => {
  const cert = buildCertificate(RESULT, 'Tania');

  it('garde le certificat enregistré cohérent avec le test', () => {
    expect(certificateMatches(cert, RESULT)).toBe(true);
    expect(certificateMatches(cert, { ...RESULT, score: 9 })).toBe(false);
    expect(certificateMatches(null, RESULT)).toBe(false);
  });

  it('construit un lien de vérification qui contient le code et les données', () => {
    const url = certificateVerifyUrl(cert);
    expect(url).toContain(`#/certificat/${cert.id}`);
    expect(url).toContain('n=a2');
    expect(url).toContain('q=10');
  });

  it('partage un message court avec le code et le lien', () => {
    const message = certificateShareMessage(cert);
    expect(message).toContain('A2');
    expect(message).toContain(formatCertificateCode(cert.id));
    expect(message).toContain('certificat');
  });
});
