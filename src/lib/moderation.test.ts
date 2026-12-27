import { describe, expect, it } from 'vitest';
import {
  addReport,
  emptyModeration,
  isCommunityEnabled,
  isPseudoMuted,
  openReports,
  parseCommunitySwitch,
  pruneModeration,
  resolveReport,
} from './moderation';

const POST = {
  id: 'p_abcdef12',
  salonId: 'corrige',
  pseudo: 'Koutou',
  authorId: 'u1',
  text: 'I am agree.',
};
const NOW = '2026-12-27T10:00:00.000Z';

describe('console de modération', () => {
  it('enregistre un signalement une seule fois', () => {
    let state = addReport(emptyModeration(), POST, NOW);
    state = addReport(state, POST, NOW);
    expect(state.reports).toHaveLength(1);
    expect(openReports(state)).toHaveLength(1);
  });

  it('masque, ignore, bannit et restaure, avec journal', () => {
    let state = addReport(emptyModeration(), POST, NOW);
    const id = state.reports[0].id;

    state = resolveReport(state, id, 'ignore', NOW);
    expect(state.reports[0].status).toBe('ignored');

    state = resolveReport(state, id, 'ban', NOW);
    expect(state.reports[0].status).toBe('banned');
    expect(isPseudoMuted(state, 'koutou')).toBe(true);
    expect(state.log.map((l) => l.action)).toEqual(['ignore', 'ban']);

    state = resolveReport(state, id, 'restore', NOW);
    expect(state.reports[0].status).toBe('restored');
    expect(isPseudoMuted(state, 'Koutou')).toBe(false);
  });

  it('bannir un pseudo ferme aussi ses autres signalements ouverts', () => {
    let state = addReport(emptyModeration(), POST, NOW);
    state = addReport(state, { ...POST, id: 'p_abcdef13', text: 'Second.' }, NOW);
    const first = state.reports.find((r) => r.postId === POST.id)!;
    state = resolveReport(state, first.id, 'ban', NOW);
    expect(openReports(state)).toHaveLength(0);
  });

  it('garde un journal de 6 mois et coupe le reste', () => {
    let state = addReport(emptyModeration(), POST, NOW);
    const id = state.reports[0].id;
    state = resolveReport(state, id, 'hide', '2026-01-01T00:00:00.000Z');
    state = resolveReport(state, id, 'hide', NOW);
    expect(state.log).toHaveLength(1);
    expect(pruneModeration(state, '2028-01-01T00:00:00.000Z').log).toHaveLength(0);
  });

  it('interrupteur : drapeau distant prioritaire, pause locale toujours valable', () => {
    expect(parseCommunitySwitch(undefined)).toBe(true);
    expect(parseCommunitySwitch({ enabled: false })).toBe(false);
    const active = emptyModeration();
    expect(isCommunityEnabled(active, null)).toBe(true);
    expect(isCommunityEnabled(active, false)).toBe(false);
    expect(isCommunityEnabled({ ...active, pausedLocally: true }, true)).toBe(false);
  });
});
