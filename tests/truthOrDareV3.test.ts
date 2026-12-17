import { describe, expect, it } from 'vitest';
import type { Card, Deck, GameConfig, GameSession, PlayerProfile } from '../src/types/game';
import {
  canRedrawCurrentCard,
  createGameSession,
  getAvailableChoiceTypes,
  reduceGameSession,
} from '../src/engine/sessionReducer';
import { deserializeGameSession, serializeGameSession } from '../src/storage/sessionStorage';

function seedRng(seed = 99): () => number {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function deck(id: string, type: Card['type'], amount: number, requiresPlayers: 0 | 1 | 2 = 1): Deck {
  return {
    id, category: 'deeptalk', name: id, subtitle: 'Fixture', themeColor: '#AA00AA', accentGradient: 'test-gradient', icon: 'Heart',
    cards: Array.from({ length: amount }, (_, idx) => ({
      id: `${id}_${idx}`, deckId: id, type, level: 1,
      text: requiresPlayers === 2 ? '{A} and {B} play.' : requiresPlayers === 1 ? '{A} plays.' : 'Group plays.',
      requiresPlayers,
      ...(type === 'speed' ? { timerSec: 5, hideUntilStart: true } : {}),
    })),
  };
}

const truth = deck('truth_party_vn', 'truth', 40, 0);
const dare = deck('dare_party_vn', 'dare', 40);
const pair = deck('pair_party_vn', 'dare', 40, 2);
const speed = deck('speed_vn', 'speed', 40);
const profiles: PlayerProfile[] = [
  { name: 'An', gender: 'male', pairingConsent: true },
  { name: 'Binh', gender: 'female', pairingConsent: true },
  { name: 'Chi', gender: 'female', pairingConsent: false },
  { name: 'Dung', gender: 'unspecified', pairingConsent: true },
];

function makeSession(decks: Deck[], config: Partial<GameConfig> = {}, ps = profiles): GameSession {
  return createGameSession({
    config: { selectedDeckIds: decks.map((d) => d.id), heatLevels: [1], includeWildcards: false,
      progressiveDeepTalk: false, soundEnabled: false, vibrationEnabled: false, truthOrDareMode: true,
      gameLength: 30, ...config },
    allDecks: decks,
    playerNames: ps.map((p) => p.name), playerProfiles: ps,
    now: 100, rng: seedRng(),
  });
}

function choose(s: GameSession, choice: 'truth' | 'dare') {
  return reduceGameSession(s, { type: 'CHOOSE_CARD', expectedCardId: s.currentDraw!.cardId,
    expectedIndex: s.currentIndex, choice, now: 200 }, seedRng());
}
function advance(s: GameSession, outcome: 'done' | 'skip' = 'done') {
  return reduceGameSession(s, { type: 'ADVANCE_CARD', expectedCardId: s.currentDraw!.cardId,
    expectedIndex: s.currentIndex, outcome, now: 300 }, seedRng());
}

describe('V3 Truth or Dare state machine', () => {
  it('conceals pending choice, preserves player A, and swaps with an unseen card only', () => {
    const s = makeSession([truth, dare]);
    expect(s.choicePending).toBe(true);
    expect(getAvailableChoiceTypes(s)).toEqual(['truth', 'dare']);
    expect(s.currentDraw?.playerAId).toBeDefined();
    expect(advance(s).didChange).toBe(false);
    const other = s.deckQueue[0]?.type === 'truth' ? 'dare' : 'truth';
    const result = choose(s, other);
    expect(result.didChange).toBe(true);
    const next = result.session;
    expect(next.deckQueue[0]?.type).toBe(other);
    expect(next.currentDraw?.playerAId).toBe(s.currentDraw?.playerAId);
    expect(next.playerBag).toEqual(s.playerBag);
    expect(next.history).toEqual([]);
    expect(next.choicePending).toBe(false);
    expect(new Set(next.deckQueue.map((c) => c.id))).toEqual(new Set(s.deckQueue.map((c) => c.id)));
    // A stale double tap cannot choose or advance a different card.
    expect(choose(next, other).didChange).toBe(false);
    const committed = advance(next).session;
    expect(committed.history).toHaveLength(1);
    expect(committed.choicePending).toBe(true);
    const undone = reduceGameSession(committed, { type: 'UNDO_LAST', now: 400 }).session;
    expect(undone.currentDraw).toEqual(next.currentDraw);
    expect(undone.choicePending).toBe(false);
    expect(undone.history).toEqual([]);
  });

  it('redraw discards the revealed card forever and only charges one redraw per turn', () => {
    let s = makeSession([truth, dare]);
    s = choose(s, 'truth').session;
    expect(canRedrawCurrentCard(s)).toBe(true);
    const old = s.currentDraw!.cardId;
    const a = s.currentDraw!.playerAId;
    const oldCount = s.deckQueue.length;
    const res = reduceGameSession(s, { type: 'REDRAW_CARD', expectedCardId: old,
      expectedIndex: 0, now: 300 }, seedRng());
    expect(res.didChange).toBe(true);
    expect(res.session.currentDraw?.playerAId).toBe(a);
    expect(res.session.deckQueue.some((c) => c.id === old)).toBe(false);
    expect(res.session.deckQueue).toHaveLength(oldCount - 1);
    expect(res.session.history).toEqual([]);
    expect(res.session.redrawUsed).toBe(true);
    expect(canRedrawCurrentCard(res.session)).toBe(false);
    expect(deserializeGameSession(serializeGameSession(res.session)).data).toEqual(res.session);
    const committed = advance(res.session).session;
    expect(committed.history).toHaveLength(1);
    const undone = reduceGameSession(committed, { type: 'UNDO_LAST', now: 400 }).session;
    expect(undone.redrawUsed).toBe(true);
    expect(undone.currentDraw).toEqual(res.session.currentDraw);
    expect(undone.history).toHaveLength(0);
    let remaining = undone;
    while (remaining.status === 'playing') {
      if (remaining.choicePending) remaining = choose(remaining, getAvailableChoiceTypes(remaining)[0]!).session;
      remaining = advance(remaining, 'skip').session;
    }
    expect(remaining.history.some((h) => h.cardId === old)).toBe(false);
    expect(new Set(remaining.history.map((h) => h.cardId)).size).toBe(oldCount - 1);
  });

  it('preserves speed events and choice availability in a capped 30-card game', () => {
    const s = makeSession([truth, dare, speed]);
    expect(s.deckQueue).toHaveLength(30);
    for (const t of ['truth', 'dare', 'speed']) expect(s.deckQueue.some((c) => c.type === t)).toBe(true);
    let state = s;
    while (state.status === 'playing') {
      if (state.choicePending) state = choose(state, getAvailableChoiceTypes(state)[0]!).session;
      else if (state.deckQueue[state.currentIndex]?.type === 'speed') expect(state.choicePending).toBe(false);
      state = advance(state, 'skip').session;
    }
    expect(state.history).toHaveLength(30);
    expect(new Set(state.history.map((h) => h.cardId)).size).toBe(30);
  });

  it('undoing the previous result after a next-turn redraw restores its exact draw and stats, not discarded suffix cards', () => {
    const first = choose(makeSession([truth, dare]), 'truth').session;
    const second = choose(advance(first).session, 'dare').session;
    const rejectedId = second.currentDraw!.cardId;
    const redrawn = reduceGameSession(second, { type: 'REDRAW_CARD', expectedCardId: rejectedId,
      expectedIndex: second.currentIndex, now: 400 }, seedRng()).session;
    const undone = reduceGameSession(redrawn, { type: 'UNDO_LAST', now: 500 }).session;
    expect(undone.currentIndex).toBe(first.currentIndex);
    expect(undone.currentDraw).toEqual(first.currentDraw);
    expect(undone.players).toEqual(first.players);
    expect(undone.playerBag).toEqual(first.playerBag);
    expect(undone.history).toEqual(first.history);
    expect(undone.deckQueue.some((c) => c.id === rejectedId)).toBe(false);
    expect(undone.deckQueue).toHaveLength(first.deckQueue.length - 1);
    const replayed = advance(undone).session;
    expect(replayed.currentDraw?.cardId).toBe(redrawn.currentDraw?.cardId);
    expect(replayed.history).toHaveLength(1);
  });
});

describe('Consent-aware romantic pairs', () => {
  it('requires mutual opt-in, opposite male/female preference, and rotates only eligible players', () => {
    let s = makeSession([pair], { pairingMode: 'opposite' });
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      const { playerAName, playerBName } = s.currentDraw!;
      expect(new Set([playerAName, playerBName])).toEqual(new Set(['An', 'Binh']));
      seen.add(playerAName);
      s = choose(s, 'dare').session;
      s = advance(s).session;
    }
    expect(seen.size).toBe(2);
  });

  it('filters pair cards when nobody compatible opts in, keeping ordinary choices', () => {
    const s = makeSession([truth, dare, pair], { pairingMode: 'opposite' }, [
      { name: 'An', gender: 'male', pairingConsent: true },
      { name: 'Binh', gender: 'female', pairingConsent: false },
      { name: 'Chi', gender: 'male', pairingConsent: true },
    ]);
    expect(s.deckQueue.every((c) => c.deckId !== pair.id)).toBe(true);
    expect(getAvailableChoiceTypes(s)).toEqual(['truth', 'dare']);
    expect(deserializeGameSession(serializeGameSession(s)).data).toEqual(s);
  });

  it('defaults V3 to no romantic pair when preference is not supplied', () => {
    expect(makeSession([truth, pair]).deckQueue.some((c) => c.deckId === pair.id)).toBe(false);
  });

  it('preserves a compatible pending A on choosing a paired dare, rather than silently reselecting', () => {
    let s = makeSession([truth, pair], { pairingMode: 'opposite' }, profiles.slice(0, 2));
    while (s.deckQueue[s.currentIndex]?.type === 'dare' && s.status === 'playing') {
      s = advance(choose(s, 'dare').session).session;
    }
    const before = s.currentDraw!.playerAId;
    expect(s.deckQueue[s.currentIndex]?.type).toBe('truth');
    expect(getAvailableChoiceTypes(s)).toContain('dare');
    const r = choose(s, 'dare');
    expect(r.didChange).toBe(true);
    expect(r.session.currentDraw?.playerAId).toBe(before);
    expect(r.session.currentDraw?.playerBId).not.toBe(before);
    expect(r.session.currentDraw?.playerBId).toBeDefined();
  });

  it('does not offer a romance-only opposite choice to a non-opt-in pending A', () => {
    let s = makeSession([truth, pair], { pairingMode: 'opposite' });
    let inspected = false;
    while (s.status === 'playing') {
      if (s.currentDraw?.playerAName === 'Chi' || s.currentDraw?.playerAName === 'Dung') {
        expect(s.deckQueue[s.currentIndex]?.type).toBe('truth');
        expect(getAvailableChoiceTypes(s)).toEqual(['truth']);
        expect(choose(s, 'dare').didChange).toBe(false);
        inspected = true;
      }
      s = choose(s, s.deckQueue[s.currentIndex]!.type as 'truth' | 'dare').session;
      s = advance(s).session;
    }
    expect(inspected).toBe(true);
  });
});
