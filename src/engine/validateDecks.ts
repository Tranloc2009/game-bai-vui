import { z } from 'zod';
import type { Card, Deck, HeatLevel } from '../types/game';
import { analyzePlaceholders } from './textFormatter';

export const EXPECTED_DECK_QUOTAS: Record<
  string,
  { total: number; levels: Record<HeatLevel, number>; allowedTypes: readonly string[] }
> = {
  drinking_vn: {
    total: 500,
    levels: { 1: 200, 2: 180, 3: 120 },
    allowedTypes: ['dare', 'action'],
  },
  vote_vn: {
    total: 500,
    levels: { 1: 200, 2: 180, 3: 120 },
    allowedTypes: ['vote'],
  },
  speed_vn: {
    total: 500,
    levels: { 1: 200, 2: 180, 3: 120 },
    allowedTypes: ['speed'],
  },
  deeptalk_vn: {
    total: 500,
    levels: { 1: 200, 2: 180, 3: 120 },
    allowedTypes: ['truth'],
  },
  couple_vn: {
    total: 500,
    levels: { 1: 200, 2: 180, 3: 120 },
    allowedTypes: ['truth', 'dare', 'action'],
  },
  wildcards_vn: {
    total: 200,
    levels: { 1: 80, 2: 70, 3: 50 },
    allowedTypes: ['rule', 'action'],
  },
  truth_party_vn: { total: 575, levels: { 1: 200, 2: 215, 3: 160 }, allowedTypes: ['truth'] },
  dare_party_vn: { total: 575, levels: { 1: 200, 2: 215, 3: 160 }, allowedTypes: ['dare'] },
  pair_party_vn: { total: 575, levels: { 1: 200, 2: 215, 3: 160 }, allowedTypes: ['truth', 'dare'] },
  chaos_party_vn: { total: 575, levels: { 1: 200, 2: 215, 3: 160 }, allowedTypes: ['dare', 'truth', 'vote', 'speed', 'rule', 'action'] },
};

export const EXPECTED_TOTAL_CARDS = 5000;

export const V5_TOPIC_QUOTAS: Record<string, { truth: number; dare: number }> = {
  nyc_vn: { truth: 500, dare: 400 },
  crush_vn: { truth: 650, dare: 550 },
  pair_party_vn: { truth: 400, dare: 650 },
  friends_vn: { truth: 600, dare: 550 },
  chaos_party_vn: { truth: 350, dare: 350 },
};

const CardSchema = z.object({
  id: z.string().min(3).max(40).regex(/^[a-z0-9_]+$/),
  deckId: z.string().min(3),
  type: z.enum(['dare', 'truth', 'vote', 'speed', 'rule', 'action']),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  text: z.string().min(10).max(240),
  subtext: z.string().min(2).max(160).optional(),
  requiresPlayers: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  romanticPair: z.boolean().optional(),
  timerSec: z.number().int().positive().optional(),
  hideUntilStart: z.boolean().optional(),
  durationTurns: z.number().int().min(1).max(12).optional(),
  actionEffect: z.enum(['reverse_direction']).optional(),
  isCustom: z.boolean().optional(),
});

const DeckSchema = z.object({
  id: z.string().min(3),
  name: z.string().min(2),
  subtitle: z.string().min(4),
  category: z.enum(['drinking', 'vote', 'speed', 'deeptalk', 'wildcard']),
  themeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  accentGradient: z.string().min(5),
  icon: z.string().min(2),
  cards: z.array(CardSchema),
});

export interface HardGateViolation {
  cardId: string;
  rule: string;
  excerpt: string;
}

const HARD_GATE_PATTERNS: readonly { rule: string; pattern: RegExp }[] = [
  {
    rule: 'no_alcohol_promotion',
    pattern:
      /(?:uống\s+(?:\d+|một|hai|ba|nửa|cạn|hết|ly|chén|bia|rượu|cồn)|nốc\s+(?:bia|rượu|cạn)|cạn\s+ly|ép\s+uống|phạt\s+uống|nhậu\s+say|rượu\s+mạnh|bia\s+hơi|say\s+xỉn)/i,
  },
  {
    rule: 'no_private_phone_or_outsider_contact',
    pattern:
      /(?:mở\s+(?:thư\s+viện\s+ảnh|album\s+ảnh|điện\s+thoại|tin\s+nhắn|zalo|messenger|facebook|instagram|lịch\s+sử)|cho\s+.*xem\s+.*(?:ảnh\s+gần\s+nhất|tin\s+nhắn|điện\s+thoại|chat)|nhắn\s+tin\s+cho|gọi\s+điện\s+cho|gửi\s+tin\s+nhắn|đăng\s+(?:story|status|bài\s+lên)|đưa\s+điện\s+thoại\s+cho)/i,
  },
  {
    rule: 'no_financial_or_secret_coercion',
    pattern:
      /(?:số\s+dư\s+tài\s+khoản|chuyển\s+khoản|trả\s+tiền\s+bàn|khao\s+cả\s+bàn|tiền\s+lương\s+chính\s+xác|mật\s+khẩu|mã\s+pin|khai\s+bí\s+mật\s+động\s+trời|bí\s+mật\s+chưa\s+từng\s+kể\s+cho\s+ai)/i,
  },
  {
    rule: 'no_unsafe_physical_or_nonconsensual_contact',
    pattern:
      /(?:hôn\s+(?:môi|má|cổ|nhau)|cởi\s+(?:áo|quần|đồ)|ngồi\s+lên\s+đùi|tát\s+nhẹ|đấm\s+nhẹ|nhéo\s+má|đánh\s+vào|nhảy\s+từ\s+trên\s+cao|ăn\s+ớt\s+nguyên|uống\s+nước\s+mắm|liếm)/i,
  },
  {
    rule: 'no_explicit_sexual_or_humiliation',
    pattern:
      /(?:làm\s+tình|quan\s+hệ\s+tình\s+dục|18\+|body\s*shaming|xấu\s+xí\s+nhất|ngu\s+ngốc\s+nhất|béo\s+nhất|thất\s+bại\s+nhất|nhục\s+nhã|đồ\s+ngốc)/i,
  },
];

export function normalizeForDedup(text: string): string {
  return text
    .normalize('NFC')
    .toLocaleLowerCase('vi')
    .replace(/\{[ab]\}/gi, ' <p> ')
    .replace(/[^\p{L}\p{N}<>\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeWords(normalized: string): Set<string> {
  return new Set(normalized.split(' ').filter((w) => w.length > 0 && w !== '<p>'));
}

function charTrigrams(normalized: string): Set<string> {
  const compact = normalized.replace(/<p>/g, '').replace(/\s+/g, ' ').trim();
  const grams = new Set<string>();
  if (compact.length < 3) {
    if (compact.length > 0) grams.add(compact);
    return grams;
  }
  for (let i = 0; i <= compact.length - 3; i += 1) {
    grams.add(compact.slice(i, i + 3));
  }
  return grams;
}

export function jaccardSimilarity(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of small) {
    if (large.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export interface NearDuplicatePair {
  cardIdA: string;
  deckIdA: string;
  textA: string;
  cardIdB: string;
  deckIdB: string;
  textB: string;
  wordJaccard: number;
  trigramJaccard: number;
  maxSimilarity: number;
}

export interface DeckValidationReport {
  ok: boolean;
  totalCards: number;
  deckCounts: Record<string, { total: number; levels: Record<HeatLevel, number> }>;
  typeCounts: Record<string, number>;
  errors: string[];
  hardGateViolations: HardGateViolation[];
  exactDuplicates: { normalized: string; cardIds: string[] }[];
  nearDuplicatePairs: NearDuplicatePair[];
}

export interface ValidateDecksOptions {
  enforceQuotas?: boolean;
  nearDuplicateThreshold?: number;
  failOnNearDuplicates?: boolean;
}

export function validateDecksCorpus(
  decks: readonly Deck[],
  options: ValidateDecksOptions = {},
): DeckValidationReport {
  const enforceQuotas = options.enforceQuotas ?? true;
  const nearDuplicateThreshold = options.nearDuplicateThreshold ?? 0.7;
  const failOnNearDuplicates = options.failOnNearDuplicates ?? false;

  const errors: string[] = [];
  const hardGateViolations: HardGateViolation[] = [];
  const deckCounts: Record<string, { total: number; levels: Record<HeatLevel, number> }> = {};
  const typeCounts: Record<string, number> = {};
  const globalCardIds = new Set<string>();
  const allCards: Card[] = [];
  const isV5 = decks.some(deck => deck.id === 'nyc_vn');

  for (const deck of decks) {
    const parsedDeck = DeckSchema.safeParse(deck);
    if (!parsedDeck.success) {
      errors.push(
        `Deck "${deck.id}" schema invalid: ${parsedDeck.error.issues
          .slice(0, 5)
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ')}`,
      );
    }

    const levelCounts: Record<HeatLevel, number> = { 1: 0, 2: 0, 3: 0 };
    const quota = isV5 ? undefined : EXPECTED_DECK_QUOTAS[deck.id];

    for (const card of deck.cards) {
      allCards.push(card);
      levelCounts[card.level] += 1;
      typeCounts[card.type] = (typeCounts[card.type] ?? 0) + 1;

      if (globalCardIds.has(card.id)) {
        errors.push(`Duplicate card ID across corpus: ${card.id}`);
      } else {
        globalCardIds.add(card.id);
      }

      if (card.deckId !== deck.id) {
        errors.push(`Card ${card.id} has deckId="${card.deckId}" inside deck "${deck.id}"`);
      }

      if (card.text !== card.text.normalize('NFC')) {
        errors.push(`Card ${card.id} text is not Unicode NFC normalized`);
      }
      if (card.text !== card.text.trim()) {
        errors.push(`Card ${card.id} text has leading/trailing whitespace`);
      }
      if (card.subtext && card.subtext !== card.subtext.normalize('NFC')) {
        errors.push(`Card ${card.id} subtext is not Unicode NFC normalized`);
      }

      if (quota && !quota.allowedTypes.includes(card.type)) {
        errors.push(
          `Card ${card.id} uses disallowed type "${card.type}" for deck "${deck.id}"`,
        );
      }
      if (isV5 && (card.type !== 'truth' && card.type !== 'dare')) errors.push(`V5 non-Truth/Dare card ${card.id}`);
      if (isV5 && (card.timerSec !== undefined || card.hideUntilStart !== undefined || card.durationTurns !== undefined || card.actionEffect !== undefined)) errors.push(`V5 event metadata on ${card.id}`);

      // Placeholder & requiresPlayers consistency
      const ph = analyzePlaceholders(card.text);
      const subPh = card.subtext ? analyzePlaceholders(card.subtext) : null;
      const unknownTokens = [
        ...ph.unknownTokens,
        ...(subPh ? subPh.unknownTokens : []),
      ];
      if (ph.hasUnbalancedBraces || (subPh && subPh.hasUnbalancedBraces)) {
        errors.push(`Card ${card.id} has unbalanced braces in text/subtext`);
      }
      if (unknownTokens.length > 0) {
        errors.push(`Card ${card.id} has unknown placeholders: ${unknownTokens.join(', ')}`);
      }
      if (ph.usesB && !ph.usesA) {
        errors.push(`Card ${card.id} uses {B} without {A}`);
      }
      const effectiveReq = Math.max(
        ph.requiresPlayers,
        subPh ? subPh.requiresPlayers : 0,
      ) as 0 | 1 | 2;
      if (card.requiresPlayers !== effectiveReq) {
        errors.push(
          `Card ${card.id} declares requiresPlayers=${card.requiresPlayers} but placeholders require ${effectiveReq}`,
        );
      }

      // Type-specific constraints
      if (card.type === 'speed') {
        if (card.timerSec !== 5) {
          errors.push(`Speed card ${card.id} must have timerSec=5 (got ${card.timerSec})`);
        }
        if (card.hideUntilStart !== true) {
          errors.push(`Speed card ${card.id} must have hideUntilStart=true`);
        }
      }
      if (card.type === 'rule') {
        if (
          typeof card.durationTurns !== 'number' ||
          !Number.isInteger(card.durationTurns) ||
          card.durationTurns <= 0
        ) {
          errors.push(`Rule card ${card.id} must have positive integer durationTurns`);
        }
      }
      if (card.type !== 'rule' && card.durationTurns !== undefined) {
        errors.push(`Non-rule card ${card.id} should not set durationTurns`);
      }

      // Hard gate safety scan
      const combinedText = `${card.text} ${card.subtext ?? ''}`;
      for (const gate of HARD_GATE_PATTERNS) {
        const match = combinedText.match(gate.pattern);
        if (match) {
          hardGateViolations.push({
            cardId: card.id,
            rule: gate.rule,
            excerpt: match[0],
          });
        }
      }
    }

    deckCounts[deck.id] = {
      total: deck.cards.length,
      levels: levelCounts,
    };

    if (enforceQuotas && quota) {
      if (deck.cards.length !== quota.total) {
        errors.push(
          `Deck "${deck.id}" count mismatch: expected ${quota.total}, got ${deck.cards.length}`,
        );
      }
      for (const lvl of [1, 2, 3] as const) {
        if (levelCounts[lvl] !== quota.levels[lvl]) {
          errors.push(
            `Deck "${deck.id}" level ${lvl} mismatch: expected ${quota.levels[lvl]}, got ${levelCounts[lvl]}`,
          );
        }
      }
    }
    if (enforceQuotas && isV5) {
      const target = V5_TOPIC_QUOTAS[deck.id];
      if (!target || deck.cards.length !== target.truth + target.dare || deck.cards.filter(c=>c.type==='truth').length !== target.truth || deck.cards.filter(c=>c.type==='dare').length !== target.dare) {
        errors.push(`V5 topic/type quota mismatch: ${deck.id}`);
      }
    }
  }

  if (enforceQuotas) {
    for (const expectedDeckId of Object.keys(isV5 ? V5_TOPIC_QUOTAS : EXPECTED_DECK_QUOTAS)) {
      if (!deckCounts[expectedDeckId]) {
        errors.push(`Missing required deck "${expectedDeckId}"`);
      }
    }
    if (allCards.length !== EXPECTED_TOTAL_CARDS) {
      errors.push(
        `Total corpus size mismatch: expected ${EXPECTED_TOTAL_CARDS}, got ${allCards.length}`,
      );
    }
  }

  // Exact duplicate detection
  const normMap = new Map<string, string[]>();
  const cardFeatures: {
    card: Card;
    words: Set<string>;
    trigrams: Set<string>;
  }[] = [];

  for (const card of allCards) {
    const norm = normalizeForDedup(card.text);
    const list = normMap.get(norm);
    if (list) {
      list.push(card.id);
    } else {
      normMap.set(norm, [card.id]);
    }
    cardFeatures.push({
      card,
      words: tokenizeWords(norm),
      trigrams: charTrigrams(norm),
    });
  }

  const exactDuplicates: { normalized: string; cardIds: string[] }[] = [];
  for (const [normalized, cardIds] of normMap.entries()) {
    if (cardIds.length > 1) {
      exactDuplicates.push({ normalized, cardIds });
      errors.push(`Exact duplicate cards (${cardIds.join(', ')}): "${normalized}"`);
    }
  }

  // Near-duplicate detection using inverted token index for fast O(N * avg_bucket) scan
  // across all 2,700 cards within & across decks
  const nearDuplicatePairs: NearDuplicatePair[] = [];
  const tokenToIndices = new Map<string, number[]>();

  for (let i = 0; i < cardFeatures.length; i += 1) {
    const f = cardFeatures[i]!;
    for (const w of f.words) {
      if (w.length < 2) continue;
      let bucket = tokenToIndices.get(w);
      if (!bucket) {
        bucket = [];
        tokenToIndices.set(w, bucket);
      }
      bucket.push(i);
    }
  }

  // Skip ultra-common Vietnamese function words from candidate seeding (still kept in Jaccard calculation!)
  const maxBucketSize = Math.max(250, Math.floor(allCards.length * 0.12));
  const checkedPairs = new Set<number>();

  for (let i = 0; i < cardFeatures.length; i += 1) {
    const fi = cardFeatures[i]!;
    const candidateCounts = new Map<number, number>();

    for (const w of fi.words) {
      if (w.length < 2) continue;
      const bucket = tokenToIndices.get(w);
      if (!bucket || bucket.length > maxBucketSize) continue;
      for (const j of bucket) {
        if (j <= i) continue;
        candidateCounts.set(j, (candidateCounts.get(j) ?? 0) + 1);
      }
    }

    for (const [j, shared] of candidateCounts.entries()) {
      if (shared < 3) continue;
      const pairKey = i * 100000 + j;
      if (checkedPairs.has(pairKey)) continue;
      checkedPairs.add(pairKey);

      const fj = cardFeatures[j]!;
      const wordSim = jaccardSimilarity(fi.words, fj.words);
      const triSim = jaccardSimilarity(fi.trigrams, fj.trigrams);
      const maxSim = Math.max(wordSim, triSim);

      if (maxSim >= nearDuplicateThreshold) {
        nearDuplicatePairs.push({
          cardIdA: fi.card.id,
          deckIdA: fi.card.deckId,
          textA: fi.card.text,
          cardIdB: fj.card.id,
          deckIdB: fj.card.deckId,
          textB: fj.card.text,
          wordJaccard: Number(wordSim.toFixed(3)),
          trigramJaccard: Number(triSim.toFixed(3)),
          maxSimilarity: Number(maxSim.toFixed(3)),
        });
      }
    }
  }

  nearDuplicatePairs.sort((a, b) => b.maxSimilarity - a.maxSimilarity);

  if (hardGateViolations.length > 0) {
    errors.push(`Hard-gate safety violations found: ${hardGateViolations.length}`);
  }
  if (failOnNearDuplicates && nearDuplicatePairs.length > 0) {
    errors.push(
      `Near-duplicate pairs >= ${nearDuplicateThreshold}: ${nearDuplicatePairs.length}`,
    );
  }

  return {
    ok: errors.length === 0,
    totalCards: allCards.length,
    deckCounts,
    typeCounts,
    errors,
    hardGateViolations,
    exactDuplicates,
    nearDuplicatePairs,
  };
}
