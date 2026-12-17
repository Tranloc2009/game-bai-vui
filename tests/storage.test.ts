import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Deck } from '../src/types/game';
import { createGameSession, reduceGameSession } from '../src/engine/sessionReducer';
import {
  ACTIVE_SESSION_KEY,
  deserializeGameSession,
  loadActiveSession,
  saveActiveSession,
  serializeGameSession,
} from '../src/storage/sessionStorage';

const sampleDeck: Deck[] = [
  {
    id: 'drinking_vn',
    name: 'Tới Bến',
    subtitle: 'Thử thách vui',
    category: 'drinking',
    themeColor: '#E11D48',
    accentGradient: 'from-rose-600 to-orange-500',
    icon: 'Flame',
    cards: [
      {
        id: 't1',
        deckId: 'drinking_vn',
        type: 'speed',
        level: 1,
        text: '{A}, kể 3 món ăn sáng!',
        requiresPlayers: 1,
        timerSec: 5,
        hideUntilStart: true,
      },
      {
        id: 't2',
        deckId: 'drinking_vn',
        type: 'dare',
        level: 1,
        text: '{A} và {B} cùng cười 3 giây.',
        requiresPlayers: 2,
      },
    ],
  },
];

describe('Session Storage & Migration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('round-trips full session without altering queue, currentDraw, bag, or running timer deadline', () => {
    let sess = createGameSession({
      config: {
        selectedDeckIds: ['drinking_vn'],
        heatLevels: [1],
        includeWildcards: false,
        progressiveDeepTalk: false,
        soundEnabled: true,
        vibrationEnabled: true,
      },
      allDecks: sampleDeck,
      playerNames: ['An', 'Bình'],
      now: 10000,
    });
    if (sess.deckQueue[0]!.type === 'speed') {
      sess = reduceGameSession(sess, {
        type: 'START_TIMER',
        expectedCardId: sess.deckQueue[0]!.id,
        now: 11000,
      }).session;
    }

    const write = saveActiveSession(sess);
    expect(write.ok).toBe(true);
    const loaded = loadActiveSession();
    expect(loaded.corrupted).toBe(false);
    expect(loaded.data).toEqual(sess);
  });

  it('handles corrupted JSON and invalid shapes safely without crashing', () => {
    window.localStorage.setItem(ACTIVE_SESSION_KEY, '{broken_json');
    expect(loadActiveSession().corrupted).toBe(true);

    expect(deserializeGameSession(JSON.stringify({ id: 'x', deckQueue: [] })).corrupted).toBe(
      true,
    );
    expect(
      deserializeGameSession(
        JSON.stringify({
          id: 'x',
          startedAt: 1,
          config: {},
          deckQueue: [{ id: 'bad' }],
          players: [],
          playerBag: [],
          currentIndex: 99,
        }),
      ).corrupted,
    ).toBe(true);
  });

  it('migrates legacy v1 session cleanly without reshuffling deckQueue', () => {
    const legacyV1 = {
      id: 'legacy_1',
      startedAt: 5000,
      config: {
        selectedDeckIds: ['drinking_vn'],
        heatLevels: [1],
        includeWildcards: false,
        progressiveDeepTalk: false,
        soundEnabled: true,
        vibrationEnabled: true,
      },
      players: [
        {
          id: 'p1',
          name: 'Lan',
          completedCount: 1,
          penaltyCount: 0,
          skipCount: 0,
          votedCount: 0,
          turnsCount: 1,
        },
        {
          id: 'p2',
          name: 'Nam',
          completedCount: 0,
          penaltyCount: 0,
          skipCount: 0,
          votedCount: 0,
          turnsCount: 0,
        },
      ],
      playerBag: ['p2', 'p1'],
      deckQueue: sampleDeck[0]!.cards,
      currentIndex: 1,
      activeRules: [],
      bookmarkedCardIds: ['t1'],
      history: [{ cardId: 't1', playerAId: 'p1', outcome: 'done' }],
    };

    const res = deserializeGameSession(JSON.stringify(legacyV1));
    expect(res.corrupted).toBe(false);
    expect(res.migrated).toBe(true);
    expect(res.data?.schemaVersion).toBe(2);
    expect(res.data?.deckQueue.map((c) => c.id)).toEqual(['t1', 't2']);
    expect(res.data?.currentIndex).toBe(1);
    expect(res.data?.currentDraw?.cardId).toBe('t2');
    expect(res.data?.bookmarkedSnapshots['t1']?.renderedText).toBe('{A}, kể 3 món ăn sáng!');
  });

  it('returns error cleanly when localStorage throws QuotaExceededError', () => {
    const spy = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      const err = new Error('Quota exceeded');
      err.name = 'QuotaExceededError';
      throw err;
    });
    const sess = createGameSession({
      config: {
        selectedDeckIds: ['drinking_vn'],
        heatLevels: [1],
        includeWildcards: false,
        progressiveDeepTalk: false,
        soundEnabled: true,
        vibrationEnabled: true,
      },
      allDecks: sampleDeck,
      playerNames: [],
      now: 1000,
    });
    const res = saveActiveSession(sess);
    expect(res.ok).toBe(false);
    expect(res.error).toBe('QuotaExceededError');
    expect(serializeGameSession(sess)).toContain(sess.id);
    spy.mockRestore();
  });
});
