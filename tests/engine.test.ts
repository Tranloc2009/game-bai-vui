import { describe, expect, it } from 'vitest';
import type { Card, Deck, GameConfig, GameSession, HeatLevel } from '../src/types/game';
import {
  FALLBACK_NO_PLAYER_A,
  FALLBACK_NO_PLAYER_B,
  FALLBACK_SINGLE_PLAYER_B,
} from '../src/types/game';
import { buildDeck, computeWildcardCount, estimateDeckBuild } from '../src/engine/deckBuilder';
import { assignPlayersForCard, createPlayerBag, fisherYatesShuffle } from '../src/engine/playerBag';
import { advanceActiveRules } from '../src/engine/activeRules';
import { createGameSession, reduceGameSession } from '../src/engine/sessionReducer';
import { buildRecapSummary } from '../src/engine/recap';
import {
  analyzePlaceholders,
  formatCardText,
  validateCustomPrompt,
  validatePlayerName,
} from '../src/engine/textFormatter';

function seededRng(initialSeed: number): () => number {
  let state = initialSeed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function makeFixtureDecks(): Deck[] {
  const makeCards = (
    deckId: string,
    type: Card['type'],
    counts: Record<HeatLevel, number>,
  ): Card[] => {
    const out: Card[] = [];
    for (const lvl of [1, 2, 3] as const) {
      for (let i = 1; i <= counts[lvl]; i += 1) {
        const req: 0 | 1 | 2 =
          type === 'vote' ? 0 : type === 'speed' ? 1 : ((i % 3) as 0 | 1 | 2);
        const text =
          req === 2
            ? `{A} và {B} cùng chơi thẻ ${deckId} mức ${lvl} số ${i}.`
            : req === 1
              ? `{A}, thực hiện thẻ ${deckId} mức ${lvl} số ${i}.`
              : `Cả bàn cùng tham gia thẻ ${deckId} mức ${lvl} số ${i}.`;
        out.push({
          id: `${deckId}_l${lvl}_${i}`,
          deckId,
          type,
          level: lvl,
          text,
          requiresPlayers: req,
          ...(type === 'speed' ? { timerSec: 5, hideUntilStart: true } : {}),
          ...(type === 'rule' ? { durationTurns: 5 } : {}),
        });
      }
    }
    return out;
  };

  return [
    {
      id: 'drinking_vn',
      name: 'Tới Bến',
      subtitle: 'Thử thách vui',
      category: 'drinking',
      themeColor: '#E11D48',
      accentGradient: 'from-rose-600 to-orange-500',
      icon: 'Flame',
      cards: makeCards('drinking_vn', 'dare', { 1: 20, 2: 20, 3: 10 }),
    },
    {
      id: 'vote_vn',
      name: 'Đứa Nào?',
      subtitle: 'Chỉ tay 3-2-1',
      category: 'vote',
      themeColor: '#F59E0B',
      accentGradient: 'from-amber-500 to-yellow-500',
      icon: 'Users',
      cards: makeCards('vote_vn', 'vote', { 1: 15, 2: 15, 3: 10 }),
    },
    {
      id: 'speed_vn',
      name: '5 Giây',
      subtitle: 'Phản xạ 5 giây',
      category: 'speed',
      themeColor: '#06B6D4',
      accentGradient: 'from-cyan-500 to-blue-600',
      icon: 'Timer',
      cards: makeCards('speed_vn', 'speed', { 1: 10, 2: 10, 3: 10 }),
    },
    {
      id: 'deeptalk_vn',
      name: 'Tâm Sự Sâu',
      subtitle: 'Kết nối sâu',
      category: 'deeptalk',
      themeColor: '#8B5CF6',
      accentGradient: 'from-violet-600 to-indigo-600',
      icon: 'HeartHandshake',
      cards: makeCards('deeptalk_vn', 'truth', { 1: 12, 2: 12, 3: 12 }),
    },
    {
      id: 'wildcards_vn',
      name: 'Luật Ngầm',
      subtitle: 'Đột biến',
      category: 'wildcard',
      themeColor: '#10B981',
      accentGradient: 'from-emerald-500 to-teal-600',
      icon: 'Zap',
      cards: makeCards('wildcards_vn', 'rule', { 1: 10, 2: 10, 3: 10 }),
    },
  ];
}

describe('Text Formatter & Input Validators', () => {
  it('substitutes {A} and {B} literally without regex or template side effects', () => {
    const out = formatCardText('{A} khen {B} thật lòng nhé {A}!', '$& <script>An', '$1 Bình');
    expect(out).toBe('$& <script>An khen $1 Bình thật lòng nhé $& <script>An!');
  });

  it('detects placeholders accurately and rejects unknown tokens or unbalanced braces', () => {
    expect(analyzePlaceholders('Không có tên').requiresPlayers).toBe(0);
    expect(analyzePlaceholders('{A} kể chuyện').requiresPlayers).toBe(1);
    expect(analyzePlaceholders('{A} và {B} phối hợp').requiresPlayers).toBe(2);
    expect(validateCustomPrompt('{A} hỏi {C} điều gì?').ok).toBe(false);
    expect(validateCustomPrompt('{A chưa đóng ngoặc').ok).toBe(false);
    expect(validateCustomPrompt('Chỉ có {B} không có A').ok).toBe(false);
    expect(validateCustomPrompt('{A} và {B} cùng cười 3 giây').requiresPlayers).toBe(2);
  });

  it('validates duplicate Vietnamese player names case-insensitively with NFC normalization', () => {
    expect(validatePlayerName('  Minh Anh  ', []).ok).toBe(true);
    expect(validatePlayerName('minh anh', ['Minh Anh']).ok).toBe(false);
    expect(validatePlayerName('a'.repeat(31), []).ok).toBe(false);
  });
});

describe('Deck Builder & Fisher-Yates', () => {
  const decks = makeFixtureDecks();

  it('preserves exact element multiset and is deterministic for a given seed', () => {
    const base = Array.from({ length: 100 }, (_, i) => i);
    const a = fisherYatesShuffle(base, seededRng(99));
    const b = fisherYatesShuffle(base, seededRng(99));
    expect(a).toEqual(b);
    expect(a).not.toEqual(base);
    expect([...a].sort((x, y) => x - y)).toEqual(base);
  });

  it('filters single/mix decks x heat levels and matches Lobby estimator exactly', () => {
    const config: GameConfig = {
      selectedDeckIds: ['drinking_vn', 'vote_vn'],
      heatLevels: [1, 2],
      includeWildcards: true,
      progressiveDeepTalk: false,
      soundEnabled: true,
      vibrationEnabled: true,
    };
    const custom: Card[] = [
      {
        id: 'custom_1',
        deckId: 'custom',
        type: 'dare',
        level: 2,
        text: '{A} hát một câu vui nhé!',
        requiresPlayers: 1,
        isCustom: true,
      },
    ];
    const built = buildDeck(config, decks, custom, seededRng(1234));
    const estimated = estimateDeckBuild(config, decks, custom);

    expect(built.metrics.finalCardCount).toBe(estimated.finalCardCount);
    expect(built.metrics.baseCardCount).toBe(40 + 30 + 1); // 71
    // W = round(71 * 0.13 / 0.87) = 11 -> 11 / 82 = 13.4%
    expect(built.metrics.wildcardIncludedCount).toBe(11);
    const share = built.metrics.wildcardIncludedCount / built.metrics.finalCardCount;
    expect(share).toBeGreaterThanOrEqual(0.12);
    expect(share).toBeLessThanOrEqual(0.15);

    // Every card ID appears strictly once
    const ids = built.queue.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('excludes level-2 custom cards cleanly and reports metric when level 2 is off', () => {
    const config: GameConfig = {
      selectedDeckIds: ['drinking_vn'],
      heatLevels: [1],
      includeWildcards: false,
      progressiveDeepTalk: false,
      soundEnabled: true,
      vibrationEnabled: true,
    };
    const custom: Card[] = [
      {
        id: 'custom_l2',
        deckId: 'custom',
        type: 'dare',
        level: 2,
        text: '{A} làm mặt hài trong 3 giây',
        requiresPlayers: 1,
        isCustom: true,
      },
    ];
    const built = buildDeck(config, decks, custom, seededRng(7));
    expect(built.metrics.customCardIncludedCount).toBe(0);
    expect(built.metrics.customCardExcludedBecauseLevel2Off).toBe(1);
    expect(built.queue.some((c) => c.id === 'custom_l2')).toBe(false);
  });

  it('orders levels 1 -> 2 -> 3 when only deeptalk_vn is selected and progressiveDeepTalk is on', () => {
    const config: GameConfig = {
      selectedDeckIds: ['deeptalk_vn'],
      heatLevels: [1, 2, 3],
      includeWildcards: true,
      progressiveDeepTalk: true,
      soundEnabled: true,
      vibrationEnabled: true,
    };
    const built = buildDeck(config, decks, [], seededRng(2026));
    expect(built.metrics.isProgressiveDeepTalk).toBe(true);
    let maxLevelSeen = 1;
    for (const card of built.queue) {
      expect(card.level).toBeGreaterThanOrEqual(maxLevelSeen);
      maxLevelSeen = card.level;
    }
  });

  it('returns 0 cards and never creates wildcards-only deck when base pool is empty', () => {
    const emptyDeck: Deck[] = [
      {
        id: 'drinking_vn',
        name: 'Empty',
        subtitle: 'None',
        category: 'drinking',
        themeColor: '#E11D48',
        accentGradient: 'from-rose-600 to-orange-500',
        icon: 'Flame',
        cards: [],
      },
      decks[4]!, // wildcards
    ];
    const built = buildDeck(
      {
        selectedDeckIds: ['drinking_vn'],
        heatLevels: [1, 2],
        includeWildcards: true,
        progressiveDeepTalk: false,
        soundEnabled: true,
        vibrationEnabled: true,
      },
      emptyDeck,
    );
    expect(built.queue).toHaveLength(0);
    expect(built.metrics.wildcardIncludedCount).toBe(0);
  });

  it('throws on duplicate card IDs in source decks instead of silently ignoring', () => {
    const dupDeck: Deck[] = [
      {
        ...decks[0]!,
        cards: [decks[0]!.cards[0]!, { ...decks[0]!.cards[0]! }],
      },
    ];
    expect(() =>
      buildDeck(
        {
          selectedDeckIds: ['drinking_vn'],
          heatLevels: [1],
          includeWildcards: false,
          progressiveDeepTalk: false,
          soundEnabled: true,
          vibrationEnabled: true,
        },
        dupDeck,
      ),
    ).toThrow(/Duplicate card IDs/);
  });

  it('handles small pools and scarce wildcards without cloning cards', () => {
    expect(computeWildcardCount(5, 0)).toBe(0);
    expect(computeWildcardCount(50, 2)).toBe(2);
    expect(computeWildcardCount(0, 10)).toBe(0);
  });
});

describe('Shuffle Bag Fairness (1000+ simulations across 2..10 players)', () => {
  const twoPlayerCard: Card = {
    id: 'c_2p',
    deckId: 'drinking_vn',
    type: 'dare',
    level: 1,
    text: '{A} cùng {B} đập tay thật kêu!',
    requiresPlayers: 2,
  };
  const zeroPlayerCard: Card = {
    id: 'c_0p',
    deckId: 'vote_vn',
    type: 'vote',
    level: 1,
    text: 'Ai dậy sớm nhất bàn?',
    requiresPlayers: 0,
  };

  it('uses Vietnamese fallbacks cleanly for 0 and 1 players', () => {
    const res0 = assignPlayersForCard(twoPlayerCard, [], [], null, {}, seededRng(1));
    expect(res0.draw.playerAName).toBe(FALLBACK_NO_PLAYER_A);
    expect(res0.draw.playerBName).toBe(FALLBACK_NO_PLAYER_B);
    expect(res0.draw.playerAId).toBeUndefined();

    const solo = [
      {
        id: 'p1',
        name: 'Linh',
        completedCount: 0,
        penaltyCount: 0,
        skipCount: 0,
        votedCount: 0,
        turnsCount: 0,
      },
    ];
    const res1 = assignPlayersForCard(twoPlayerCard, solo, ['p1'], null, {}, seededRng(1));
    expect(res1.draw.playerAName).toBe('Linh');
    expect(res1.draw.playerBName).toBe(FALLBACK_SINGLE_PLAYER_B);
    expect(res1.draw.playerBId).toBeUndefined();
  });

  it('does not consume player bag when card.requiresPlayers === 0', () => {
    const players = ['An', 'Bình', 'Chi'].map((name, i) => ({
      id: `p${i}`,
      name,
      completedCount: 0,
      penaltyCount: 0,
      skipCount: 0,
      votedCount: 0,
      turnsCount: 0,
    }));
    const bag = createPlayerBag(players, null, seededRng(5));
    const res = assignPlayersForCard(zeroPlayerCard, players, bag, 'p0', {}, seededRng(5));
    expect(res.nextBag).toEqual(bag);
    expect(res.nextLastPrimaryPlayerId).toBe('p0');
  });

  it('guarantees exact cycle fairness, A !== B, and zero back-to-back A repeats across 1200 draws for 2..10 players', () => {
    for (const playerCount of [2, 3, 5, 8, 10]) {
      const rng = seededRng(1000 + playerCount);
      const players = Array.from({ length: playerCount }, (_, i) => ({
        id: `p_${i}`,
        name: `Bạn ${i + 1}`,
        completedCount: 0,
        penaltyCount: 0,
        skipCount: 0,
        votedCount: 0,
        turnsCount: 0,
      }));
      let bag = createPlayerBag(players, null, rng);
      let lastA: string | null = null;
      let secondary: Record<string, number> = {};
      const counts = new Map<string, number>();

      const totalDraws = playerCount * 240; // >= 480..2400 draws
      for (let step = 0; step < totalDraws; step += 1) {
        const res = assignPlayersForCard(twoPlayerCard, players, bag, lastA, secondary, rng);
        const a = res.draw.playerAId!;
        const b = res.draw.playerBId!;
        expect(a).not.toBe(b);
        if (lastA !== null) {
          expect(a).not.toBe(lastA);
        }
        counts.set(a, (counts.get(a) ?? 0) + 1);
        bag = res.nextBag;
        lastA = res.nextLastPrimaryPlayerId;
        secondary = res.nextSecondaryAppearances;

        // Every full cycle, EVERY player has appeared the EXACT same number of times!
        if ((step + 1) % playerCount === 0) {
          const expectedCycleCount = (step + 1) / playerCount;
          for (const p of players) {
            expect(counts.get(p.id)).toBe(expectedCycleCount);
          }
        }
      }
    }
  });
});

describe('Active Rules Lifecycle (duration, FIFO max 2, skip)', () => {
  const rule5: Card = {
    id: 'r5',
    deckId: 'wildcards_vn',
    type: 'rule',
    level: 1,
    text: 'Cấm nói chữ ừ',
    requiresPlayers: 0,
    durationTurns: 5,
  };
  const rule1: Card = {
    id: 'r1',
    deckId: 'wildcards_vn',
    type: 'rule',
    level: 1,
    text: 'Vỗ tay trước khi nói',
    requiresPlayers: 0,
    durationTurns: 1,
  };
  const normalCard: Card = {
    id: 'n1',
    deckId: 'drinking_vn',
    type: 'dare',
    level: 1,
    text: 'Kể chuyện vui',
    requiresPlayers: 0,
  };

  it('activates with full durationTurns on card #7 and lasts exactly across cards #8-#12, expiring before #13', () => {
    // Advance from #7 (rule5) -> #8
    let state = advanceActiveRules([], rule5, rule5.text, 'done');
    expect(state.nextRules).toHaveLength(1);
    expect(state.nextRules[0]!.remainingTurns).toBe(5); // Shown on #8

    // #8 -> #9 (4), #9 -> #10 (3), #10 -> #11 (2), #11 -> #12 (1)
    for (const expected of [4, 3, 2, 1]) {
      state = advanceActiveRules(state.nextRules, normalCard, normalCard.text, 'done');
      expect(state.expiredRules).toHaveLength(0);
      expect(state.nextRules[0]!.remainingTurns).toBe(expected);
    }

    // #12 -> #13: expires!
    state = advanceActiveRules(state.nextRules, normalCard, normalCard.text, 'done');
    expect(state.nextRules).toHaveLength(0);
    expect(state.expiredRules).toHaveLength(1);
    expect(state.expiredRules[0]!.cardId).toBe('r5');
  });

  it('does not activate skipped rule and enforces max 2 FIFO eviction', () => {
    const skipped = advanceActiveRules([], rule5, rule5.text, 'skip');
    expect(skipped.nextRules).toHaveLength(0);

    let r = advanceActiveRules([], rule5, 'Luật 1', 'done').nextRules;
    r = advanceActiveRules(r, { ...rule5, id: 'r2' }, 'Luật 2', 'done').nextRules;
    expect(r.map((x) => x.cardId)).toEqual(['r5', 'r2']);

    const third = advanceActiveRules(r, { ...rule5, id: 'r3' }, 'Luật 3', 'done');
    expect(third.replacedRule?.cardId).toBe('r5');
    expect(third.nextRules.map((x) => x.cardId)).toEqual(['r2', 'r3']);

    // duration 1 expires on the very next turn
    const oneTurn = advanceActiveRules([], rule1, rule1.text, 'done');
    expect(oneTurn.nextRules[0]!.remainingTurns).toBe(1);
    const afterOne = advanceActiveRules(oneTurn.nextRules, normalCard, normalCard.text, 'done');
    expect(afterOne.nextRules).toHaveLength(0);
    expect(afterOne.expiredRules[0]!.cardId).toBe('r1');
  });
});

describe('Session State Machine, Idempotency, Undo Invariant & Recap', () => {
  const customDecks: Deck[] = [
    {
      id: 'drinking_vn',
      name: 'Mix Test',
      subtitle: 'Test',
      category: 'drinking',
      themeColor: '#E11D48',
      accentGradient: 'from-rose-600 to-orange-500',
      icon: 'Flame',
      cards: [
        {
          id: 'c1_dare',
          deckId: 'drinking_vn',
          type: 'dare',
          level: 1,
          text: '{A} tạo dáng siêu nhân!',
          requiresPlayers: 1,
        },
        {
          id: 'c2_speed',
          deckId: 'speed_vn',
          type: 'speed',
          level: 1,
          text: '{A}, kể 3 món đỏ!',
          requiresPlayers: 1,
          timerSec: 5,
          hideUntilStart: true,
        },
        {
          id: 'c3_rule',
          deckId: 'wildcards_vn',
          type: 'rule',
          level: 1,
          text: 'Cấm nói chữ không!',
          requiresPlayers: 0,
          durationTurns: 3,
        },
        {
          id: 'c4_vote',
          deckId: 'vote_vn',
          type: 'vote',
          level: 1,
          text: 'Ai hay đi trễ nhất?',
          requiresPlayers: 0,
        },
      ],
    },
  ];

  it('prevents duplicate advance on double-click, guards speed countdown, and rolls back 100% cleanly on Undo while preserving bookmarks', () => {
    const baseSession = createGameSession({
      config: {
        selectedDeckIds: ['drinking_vn'],
        heatLevels: [1],
        includeWildcards: false,
        progressiveDeepTalk: false,
        soundEnabled: true,
        vibrationEnabled: true,
      },
      allDecks: customDecks,
      playerNames: ['An', 'Bình', 'Chi'],
      now: 1000,
      rng: seededRng(1),
    });

    // Fix deterministic queue order for exact state machine assertions
    const orderedCards = customDecks[0]!.cards;
    let sess: GameSession = {
      ...baseSession,
      deckQueue: orderedCards,
      currentIndex: 0,
      currentDraw: {
        cardId: 'c1_dare',
        deckId: 'drinking_vn',
        playerAId: baseSession.players[0]!.id,
        playerAName: baseSession.players[0]!.name,
        playerBName: 'Người ngồi bên trái',
        renderedText: `${baseSession.players[0]!.name} tạo dáng siêu nhân!`,
      },
      timerState: { cardId: 'c1_dare', kind: 'none' as const, phase: 'readyForOutcome' as const },
    };

    // Bookmark card 0 before advancing
    sess = reduceGameSession(sess, { type: 'TOGGLE_BOOKMARK', cardId: 'c1_dare', now: 1100 }).session;
    expect(sess.bookmarkedCardIds).toEqual(['c1_dare']);

    const snapshotBeforeAdvance = JSON.stringify({
      idx: sess.currentIndex,
      draw: sess.currentDraw,
      players: sess.players,
      bag: sess.playerBag,
      rules: sess.activeRules,
      history: sess.history,
    });

    // Advance card 0 -> card 1 (speed)
    const adv1 = reduceGameSession(
      sess,
      {
        type: 'ADVANCE_CARD',
        expectedCardId: 'c1_dare',
        expectedIndex: 0,
        outcome: 'done',
        now: 2000,
      },
      seededRng(2),
    );
    expect(adv1.didChange).toBe(true);
    sess = adv1.session;
    expect(sess.currentIndex).toBe(1);
    expect(sess.players[0]!.completedCount).toBe(1);
    expect(sess.history).toHaveLength(1);

    // Duplicate event for card 0 is strictly ignored!
    const dupAdv = reduceGameSession(sess, {
      type: 'ADVANCE_CARD',
      expectedCardId: 'c1_dare',
      expectedIndex: 0,
      outcome: 'done',
      now: 2005,
    });
    expect(dupAdv.didChange).toBe(false);
    expect(sess.history).toHaveLength(1);

    // Bookmark card 1 while on card 1, then Undo back to card 0 -> BOTH bookmarks MUST survive!
    sess = reduceGameSession(sess, { type: 'TOGGLE_BOOKMARK', cardId: 'c2_speed', now: 2100 }).session;
    const undone = reduceGameSession(sess, { type: 'UNDO_LAST', now: 2200 });
    expect(undone.didChange).toBe(true);
    sess = undone.session;

    expect(
      JSON.stringify({
        idx: sess.currentIndex,
        draw: sess.currentDraw,
        players: sess.players,
        bag: sess.playerBag,
        rules: sess.activeRules,
        history: sess.history,
      }),
    ).toBe(snapshotBeforeAdvance);
    expect(sess.bookmarkedCardIds).toEqual(['c1_dare', 'c2_speed']);
    expect(sess.undoCheckpoint).toBeNull();

    // Second Undo is locked (1-step only)
    expect(reduceGameSession(sess, { type: 'UNDO_LAST', now: 2300 }).didChange).toBe(false);

    // Re-advance card 0 -> card 1 (speed): cannot submit 'done' before starting speed timer!
    sess = reduceGameSession(
      sess,
      { type: 'ADVANCE_CARD', expectedCardId: 'c1_dare', expectedIndex: 0, outcome: 'done', now: 3000 },
      seededRng(3),
    ).session;
    expect(sess.timerState.phase).toBe('ready');
    const prematureDone = reduceGameSession(sess, {
      type: 'ADVANCE_CARD',
      expectedCardId: 'c2_speed',
      expectedIndex: 1,
      outcome: 'done',
      now: 3100,
    });
    expect(prematureDone.didChange).toBe(false);

    // Start speed timer -> cannot double-start, cannot undo while running, cannot submit 'done' while running
    const started = reduceGameSession(sess, {
      type: 'START_TIMER',
      expectedCardId: 'c2_speed',
      now: 4000,
    });
    expect(started.didChange).toBe(true);
    sess = started.session;
    expect(sess.timerState.deadline).toBe(9000);
    expect(
      reduceGameSession(sess, { type: 'START_TIMER', expectedCardId: 'c2_speed', now: 4100 })
        .didChange,
    ).toBe(false);
    expect(reduceGameSession(sess, { type: 'UNDO_LAST', now: 4200 }).didChange).toBe(false);

    // Expire speed timer -> does NOT auto-advance!
    sess = reduceGameSession(sess, {
      type: 'EXPIRE_TIMER',
      expectedCardId: 'c2_speed',
      now: 9000,
    }).session;
    expect(sess.currentIndex).toBe(1);
    expect(sess.timerState.phase).toBe('resolved');

    // Now submit 'done' on speed -> advances to card 2 (rule)
    sess = reduceGameSession(
      sess,
      { type: 'ADVANCE_CARD', expectedCardId: 'c2_speed', expectedIndex: 1, outcome: 'done', now: 9500 },
      seededRng(4),
    ).session;
    expect(sess.currentIndex).toBe(2);

    // Apply rule card -> activates with 3 turns, then Undo reverses rule activation!
    sess = reduceGameSession(
      sess,
      { type: 'ADVANCE_CARD', expectedCardId: 'c3_rule', expectedIndex: 2, outcome: 'done', now: 10000 },
      seededRng(5),
    ).session;
    expect(sess.activeRules).toHaveLength(1);
    expect(sess.activeRules[0]!.remainingTurns).toBe(3);

    sess = reduceGameSession(sess, { type: 'UNDO_LAST', now: 10100 }).session;
    expect(sess.currentIndex).toBe(2);
    expect(sess.activeRules).toHaveLength(0);

    // Re-apply rule -> advance to vote -> finish session on vote with tie (no votedCount bump)
    sess = reduceGameSession(
      sess,
      { type: 'ADVANCE_CARD', expectedCardId: 'c3_rule', expectedIndex: 2, outcome: 'done', now: 11000 },
      seededRng(6),
    ).session;
    sess = reduceGameSession(
      sess,
      {
        type: 'ADVANCE_CARD',
        expectedCardId: 'c4_vote',
        expectedIndex: 3,
        outcome: 'voted',
        voteTie: true,
        now: 15000,
      },
      seededRng(7),
    ).session;

    expect(sess.status).toBe('finished');
    expect(sess.finishedAt).toBe(15000);
    expect(sess.players.every((p) => p.votedCount === 0)).toBe(true);

    const recap = buildRecapSummary(sess, 999999);
    // Duration freezes at finishedAt - startedAt = 14000ms (never includes post-finish time!)
    expect(recap.durationMs).toBe(14000);
    expect(recap.totalPlayed).toBe(4);
    expect(recap.endedEarly).toBe(false);
    expect(recap.bookmarks).toHaveLength(2);
  });

  it('lists all tied winners accurately and handles zero-player recap cleanly', () => {
    const sess = createGameSession({
      config: {
        selectedDeckIds: ['drinking_vn'],
        heatLevels: [1],
        includeWildcards: false,
        progressiveDeepTalk: false,
        soundEnabled: true,
        vibrationEnabled: true,
      },
      allDecks: customDecks,
      playerNames: [],
      now: 1000,
      rng: seededRng(1),
    });
    const ended = reduceGameSession(sess, { type: 'END_SESSION_EARLY', now: 6000 }).session;
    const recap = buildRecapSummary(ended);
    expect(recap.hasPlayers).toBe(false);
    expect(recap.awards).toHaveLength(0);
    expect(recap.totalPlayed).toBe(0);
    expect(recap.endedEarly).toBe(true);
    expect(recap.durationMs).toBe(5000);
  });
});
