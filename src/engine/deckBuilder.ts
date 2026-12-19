import {
  type Card,
  type Deck,
  type GameConfig,
  type GameLengthOption,
  type HeatLevel,
  type RngFn,
} from '../types/game';
import { fisherYatesShuffle } from './playerBag';

export const WILDCARD_DECK_ID = 'wildcards_vn';
export const DEEPTALK_DECK_ID = 'deeptalk_vn';
const TARGET_WILDCARD_SHARE = 0.13; // Midpoint of 12% - 15%

export interface DeckBuildMetrics {
  baseCardCount: number;
  customCardIncludedCount: number;
  customCardExcludedBecauseLevel2Off: number;
  wildcardPoolCount: number;
  wildcardIncludedCount: number;
  totalBeforeLengthCap: number;
  finalCardCount: number;
  countsByDeck: Record<string, number>;
  countsByLevel: Record<HeatLevel, number>;
  isProgressiveDeepTalk: boolean;
}

export interface DeckBuildResult {
  queue: Card[];
  metrics: DeckBuildMetrics;
}

export function isProgressiveDeepTalkEligible(config: Pick<GameConfig, 'selectedDeckIds'>): boolean {
  const uniqueSelected = Array.from(new Set(config.selectedDeckIds)).filter(
    (id) => id !== WILDCARD_DECK_ID,
  );
  return uniqueSelected.length === 1 && uniqueSelected[0] === DEEPTALK_DECK_ID;
}

/**
 * Computes desired wildcard count W so W / (B + W) is closest to 13% (target 12-15%),
 * strictly bounded by available eligible wildcards and never making wildcards the entire deck.
 */
export function computeWildcardCount(baseCount: number, availableWildcards: number): number {
  if (baseCount <= 0 || availableWildcards <= 0) return 0;
  const ideal = Math.round((baseCount * TARGET_WILDCARD_SHARE) / (1 - TARGET_WILDCARD_SHARE));
  // Ensure at least 1 wildcard when baseCount >= 4 and wildcards exist
  const desired = ideal === 0 && baseCount >= 4 ? 1 : ideal;
  return Math.min(desired, availableWildcards);
}

function assertUniqueCardIds(cards: readonly Card[], context: string): void {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const card of cards) {
    if (seen.has(card.id)) {
      duplicates.push(card.id);
    } else {
      seen.add(card.id);
    }
  }
  if (duplicates.length > 0) {
    throw new Error(
      `Duplicate card IDs detected in ${context}: ${duplicates.slice(0, 5).join(', ')}`,
    );
  }
}

function sampleWithoutReplacementBalanced(
  baseCards: readonly Card[],
  wildcardCards: readonly Card[],
  limit: number,
  heatLevels: readonly HeatLevel[],
  rng: RngFn,
): Card[] {
  const totalAvailable = baseCards.length + wildcardCards.length;
  if (limit >= totalAvailable) {
    return fisherYatesShuffle([...baseCards, ...wildcardCards], rng);
  }

  // Reserve balanced wildcard share within capped session
  const desiredW =
    wildcardCards.length > 0
      ? Math.min(wildcardCards.length, Math.max(1, Math.round(limit * TARGET_WILDCARD_SHARE)))
      : 0;
  const targetB = Math.max(1, limit - desiredW);

  // Stratified sampling across selected heat levels so level proportions stay fair
  const pickedBase: Card[] = [];
  const levels = Array.from(new Set(heatLevels)).sort((a, b) => a - b);
  const byLevel = new Map<HeatLevel, Card[]>();
  for (const lvl of levels) {
    byLevel.set(
      lvl,
      fisherYatesShuffle(
        baseCards.filter((c) => c.level === lvl),
        rng,
      ),
    );
  }

  const totalBase = baseCards.length;
  let remainingBase = targetB;
  const quotas = new Map<HeatLevel, number>();
  for (const lvl of levels) {
    const pool = byLevel.get(lvl) ?? [];
    const q = Math.min(pool.length, Math.floor((pool.length / totalBase) * targetB));
    quotas.set(lvl, q);
    remainingBase -= q;
  }

  // Distribute remainder slots across levels that still have spare cards
  const shuffledLevels = fisherYatesShuffle(levels, rng);
  while (remainingBase > 0) {
    let progressed = false;
    for (const lvl of shuffledLevels) {
      if (remainingBase <= 0) break;
      const pool = byLevel.get(lvl) ?? [];
      const cur = quotas.get(lvl) ?? 0;
      if (cur < pool.length) {
        quotas.set(lvl, cur + 1);
        remainingBase -= 1;
        progressed = true;
      }
    }
    if (!progressed) break;
  }

  for (const lvl of levels) {
    const pool = byLevel.get(lvl) ?? [];
    const q = quotas.get(lvl) ?? 0;
    pickedBase.push(...pool.slice(0, q));
  }

  const pickedWildcards = fisherYatesShuffle(wildcardCards, rng).slice(0, desiredW);
  return fisherYatesShuffle([...pickedBase, ...pickedWildcards], rng);
}

/** Preserve both Truth and Dare choice paths in capped V3 queues, without
 * replacing surprise cards (vote/speed/rule/action) or exceeding the cap. */
function balanceTruthDareChoices(queue: Card[], basePool: readonly Card[], rng: RngFn): Card[] {
  const out = queue.slice();
  const chosenIds = new Set(out.map((card) => card.id));
  for (const type of ['truth', 'dare'] as const) {
    const candidates = basePool.filter((card) => card.type === type && !chosenIds.has(card.id));
    const count = out.filter((card) => card.type === type).length;
    const opposite = type === 'truth' ? 'dare' : 'truth';
    const oppositeCount = out.filter((card) => card.type === opposite).length;
    const target = Math.min(Math.max(1, Math.floor((count + oppositeCount) * 0.3)), count + candidates.length);
    const swaps = Math.min(target - count, Math.max(0, oppositeCount - 1));
    if (swaps <= 0) continue;
    const available = fisherYatesShuffle(candidates, rng);
    for (let i = 0; i < swaps; i++) {
      // A same-heat replacement keeps the original level distribution when possible.
      const replacement = available[i]!;
      let index = out.findIndex((c) => c.type === opposite && c.level === replacement.level);
      if (index < 0) index = out.findIndex((c) => c.type === opposite);
      if (index < 0) break;
      chosenIds.delete(out[index]!.id);
      chosenIds.add(replacement.id);
      out[index] = replacement;
    }
  }
  return out;
}

/**
 * Pure deterministic (given rng) deck builder used identically by Lobby estimation and Session start.
 */
export function buildDeck(
  config: GameConfig,
  allDecks: readonly Deck[],
  customCards: readonly Card[] = [],
  rng: RngFn = Math.random,
): DeckBuildResult {
  // Validate unique card IDs across source decks + custom cards
  const allSourceCards = [...allDecks.flatMap((d) => d.cards), ...customCards];
  assertUniqueCardIds(allSourceCards, 'source decks and custom cards');

  const deckMap = new Map(allDecks.map((d) => [d.id, d]));
  const heatSet = new Set<HeatLevel>(config.heatLevels);

  // Dedupe selected deck IDs, exclude wildcard deck from primary thematic selection
  const selectedIds = Array.from(new Set(config.selectedDeckIds)).filter(
    (id) => id !== WILDCARD_DECK_ID && deckMap.has(id),
  );

  const countsByDeck: Record<string, number> = {};
  const countsByLevel: Record<HeatLevel, number> = { 1: 0, 2: 0, 3: 0 };

  if (selectedIds.length === 0 || heatSet.size === 0) {
    return {
      queue: [],
      metrics: {
        baseCardCount: 0,
        customCardIncludedCount: 0,
        customCardExcludedBecauseLevel2Off: customCards.length,
        wildcardPoolCount: 0,
        wildcardIncludedCount: 0,
        totalBeforeLengthCap: 0,
        finalCardCount: 0,
        countsByDeck,
        countsByLevel,
        isProgressiveDeepTalk: false,
      },
    };
  }

  // Gather thematic base cards matching heatLevels
  const thematicCards: Card[] = [];
  for (const id of selectedIds) {
    const deck = deckMap.get(id)!;
    const filtered = deck.cards.filter((c) => heatSet.has(c.level) && (config.catalogVersion !== 5 || c.type === 'truth' || c.type === 'dare'));
    thematicCards.push(...filtered);
  }

  // Include custom cards (level 2) ONLY when level 2 is selected
  const level2Selected = heatSet.has(2);
  const includedCustom = level2Selected
    ? customCards.filter((c) => heatSet.has(c.level) && (config.catalogVersion !== 5 || c.type === 'truth' || c.type === 'dare'))
    : [];
  const excludedCustom = customCards.length - includedCustom.length;

  const baseCards: Card[] = [...thematicCards, ...includedCustom];

  // If 0 thematic/base cards match, do NOT build a wildcards-only deck!
  if (baseCards.length === 0) {
    return {
      queue: [],
      metrics: {
        baseCardCount: 0,
        customCardIncludedCount: includedCustom.length,
        customCardExcludedBecauseLevel2Off: excludedCustom,
        wildcardPoolCount: 0,
        wildcardIncludedCount: 0,
        totalBeforeLengthCap: 0,
        finalCardCount: 0,
        countsByDeck,
        countsByLevel,
        isProgressiveDeepTalk: false,
      },
    };
  }

  // Wildcards
  const wildcardDeck = deckMap.get(WILDCARD_DECK_ID);
  const eligibleWildcards =
    config.catalogVersion !== 5 && config.includeWildcards && wildcardDeck
      ? wildcardDeck.cards.filter((c) => heatSet.has(c.level))
      : [];

  const fullWildcardCount = computeWildcardCount(baseCards.length, eligibleWildcards.length);
  const chosenFullWildcards = fisherYatesShuffle(eligibleWildcards, rng).slice(
    0,
    fullWildcardCount,
  );
  const totalBeforeLengthCap = baseCards.length + chosenFullWildcards.length;

  // Optional session length cap (sampling without replacement, balanced across levels & wildcards)
  const gameLength: GameLengthOption = config.gameLength ?? 'all';
  let combined: Card[];
  if (typeof gameLength === 'number' && gameLength > 0 && gameLength < totalBeforeLengthCap) {
    combined = sampleWithoutReplacementBalanced(
      baseCards,
      eligibleWildcards,
      gameLength,
      config.heatLevels,
      rng,
    );
    if (config.truthOrDareMode) combined = balanceTruthDareChoices(combined, baseCards, rng);
  } else {
    combined = fisherYatesShuffle([...baseCards, ...chosenFullWildcards], rng);
  }

  // Deep Talk progression: only when single deeptalk_vn selected and toggle enabled
  const progressiveActive =
    config.progressiveDeepTalk && isProgressiveDeepTalkEligible(config);

  let finalQueue: Card[];
  if (progressiveActive) {
    const levelsOrdered: HeatLevel[] = [1, 2, 3];
    finalQueue = [];
    for (const lvl of levelsOrdered) {
      if (!heatSet.has(lvl)) continue;
      const tier = combined.filter((c) => c.level === lvl);
      finalQueue.push(...fisherYatesShuffle(tier, rng));
    }
  } else {
    finalQueue = combined;
  }

  // Compute exact final metrics
  let wildcardIncludedCount = 0;
  for (const card of finalQueue) {
    countsByDeck[card.deckId] = (countsByDeck[card.deckId] ?? 0) + 1;
    countsByLevel[card.level] += 1;
    if (card.deckId === WILDCARD_DECK_ID) {
      wildcardIncludedCount += 1;
    }
  }

  return {
    queue: finalQueue,
    metrics: {
      baseCardCount: baseCards.length,
      customCardIncludedCount: includedCustom.length,
      customCardExcludedBecauseLevel2Off: excludedCustom,
      wildcardPoolCount: eligibleWildcards.length,
      wildcardIncludedCount,
      totalBeforeLengthCap,
      finalCardCount: finalQueue.length,
      countsByDeck,
      countsByLevel,
      isProgressiveDeepTalk: progressiveActive,
    },
  };
}

/**
 * Exact Lobby preview estimator using the exact same filtering & wildcard count rules as buildDeck.
 */
export function estimateDeckBuild(
  config: GameConfig,
  allDecks: readonly Deck[],
  customCards: readonly Card[] = [],
): DeckBuildMetrics {
  // Deterministic stub rng for pure count estimation without mutating anything
  let seed = 1337;
  const deterministicRng: RngFn = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return buildDeck(config, allDecks, customCards, deterministicRng).metrics;
}

/**
 * Counts how many cards in a specific deck match the active heat levels.
 */
export function countMatchingCardsInDeck(
  deck: Deck,
  heatLevels: readonly HeatLevel[],
): number {
  const heatSet = new Set(heatLevels);
  let count = 0;
  for (const card of deck.cards) {
    if (heatSet.has(card.level)) {
      count += 1;
    }
  }
  return count;
}
