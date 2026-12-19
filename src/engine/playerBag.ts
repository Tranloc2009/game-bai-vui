import {
  FALLBACK_NO_PLAYER_A,
  FALLBACK_NO_PLAYER_B,
  FALLBACK_SINGLE_PLAYER_B,
  type Card,
  type CurrentDraw,
  type PairingMode,
  type Player,
  type RngFn,
} from '../types/game';
import { formatCardText } from './textFormatter';

/**
 * Pure Fisher–Yates shuffle returning a new array.
 */
export function fisherYatesShuffle<T>(items: readonly T[], rng: RngFn = Math.random): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i]!;
    result[i] = result[j]!;
    result[j] = tmp;
  }
  return result;
}

/**
 * Creates a fresh shuffled player bag, guaranteeing that when there are >= 2 players,
 * the first ID does not repeat `lastPrimaryPlayerId`.
 */
export function createPlayerBag(
  players: readonly Player[],
  lastPrimaryPlayerId: string | null = null,
  rng: RngFn = Math.random,
): string[] {
  if (players.length === 0) return [];
  const bag = fisherYatesShuffle(
    players.map((p) => p.id),
    rng,
  );
  if (bag.length >= 2 && lastPrimaryPlayerId && bag[0] === lastPrimaryPlayerId) {
    const swapIdx = 1 + Math.floor(rng() * (bag.length - 1));
    const tmp = bag[0]!;
    bag[0] = bag[swapIdx]!;
    bag[swapIdx] = tmp;
  }
  return bag;
}

export interface PlayerAssignmentResult {
  draw: CurrentDraw;
  nextBag: string[];
  nextLastPrimaryPlayerId: string | null;
  nextSecondaryAppearances: Record<string, number>;
}

/** Only explicitly romantic packs require romantic-pair consent. */
export function isRomanticPairCard(card: Card): boolean {
  return card.requiresPlayers === 2 && (card.romanticPair === true || ['pair_party_vn', 'couple_vn', 'crush_vn', 'nyc_vn'].includes(card.deckId));
}

export function getCompatiblePartners(
  player: Player,
  players: readonly Player[],
  mode: PairingMode,
): Player[] {
  if (mode === 'off' || player.pairingConsent !== true) return [];
  return players.filter((candidate) => {
    if (candidate.id === player.id || candidate.pairingConsent !== true) return false;
    if (mode === 'any') return true;
    return (
      (player.gender === 'male' && candidate.gender === 'female') ||
      (player.gender === 'female' && candidate.gender === 'male')
    );
  });
}

export function hasCompatiblePair(players: readonly Player[], mode: PairingMode): boolean {
  return players.some((p) => getCompatiblePartners(p, players, mode).length > 0);
}

interface AssignmentOptions {
  forcePrimary?: boolean;
  pairingMode?: PairingMode;
  preferredSecondaryId?: string;
}

/**
 * Assigns {A} and {B} fairly using the Shuffle Bag for primary player A,
 * and least-appeared selection (randomized among ties) for secondary player B.
 * Does NOT consume the bag when card.requiresPlayers === 0.
 */
export function assignPlayersForCard(
  card: Card,
  players: readonly Player[],
  currentBag: readonly string[],
  lastPrimaryPlayerId: string | null,
  secondaryAppearances: Readonly<Record<string, number>>,
  rng: RngFn = Math.random,
  options: AssignmentOptions = {},
): PlayerAssignmentResult {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const nextSecondary: Record<string, number> = { ...secondaryAppearances };

  // Card does not need players -> preserve bag & lastPrimary untouched
  if (card.requiresPlayers === 0 && !options.forcePrimary) {
    return {
      draw: {
        cardId: card.id,
        deckId: card.deckId,
        playerAName: FALLBACK_NO_PLAYER_A,
        playerBName: FALLBACK_NO_PLAYER_B,
        renderedText: formatCardText(card.text, FALLBACK_NO_PLAYER_A, FALLBACK_NO_PLAYER_B),
        renderedSubtext: card.subtext
          ? formatCardText(card.subtext, FALLBACK_NO_PLAYER_A, FALLBACK_NO_PLAYER_B)
          : undefined,
      },
      nextBag: currentBag.slice(),
      nextLastPrimaryPlayerId: lastPrimaryPlayerId,
      nextSecondaryAppearances: nextSecondary,
    };
  }

  // Zero-player mode: deterministic Vietnamese table fallback, no phantom players
  if (players.length === 0) {
    return {
      draw: {
        cardId: card.id,
        deckId: card.deckId,
        playerAName: FALLBACK_NO_PLAYER_A,
        playerBName: FALLBACK_NO_PLAYER_B,
        renderedText: formatCardText(card.text, FALLBACK_NO_PLAYER_A, FALLBACK_NO_PLAYER_B),
        renderedSubtext: card.subtext
          ? formatCardText(card.subtext, FALLBACK_NO_PLAYER_A, FALLBACK_NO_PLAYER_B)
          : undefined,
      },
      nextBag: [],
      nextLastPrimaryPlayerId: null,
      nextSecondaryAppearances: nextSecondary,
    };
  }

  // Filter any stale IDs from bag, refill if empty
  let workingBag = currentBag.filter((id) => playerMap.has(id));
  if (workingBag.length === 0) {
    workingBag = createPlayerBag(players, lastPrimaryPlayerId, rng);
  }

  const romantic = isRomanticPairCard(card) && options.pairingMode !== undefined;
  const mode = options.pairingMode ?? 'off';
  // Find a compatible consenting A without removing non-pairing players from the bag.
  // If everyone remaining in the bag is ineligible, draw an eligible player separately.
  const eligibleIndex = romantic
    ? workingBag.findIndex((id) => getCompatiblePartners(playerMap.get(id)!, players, mode).length > 0)
    : 0;
  const eligiblePrimary = romantic
    ? players.filter((p) => getCompatiblePartners(p, players, mode).length > 0)
    : [];
  const outsideBag = eligiblePrimary.length > 1
    ? eligiblePrimary.filter((p) => p.id !== lastPrimaryPlayerId)
    : eligiblePrimary;
  const outsidePrimary = outsideBag.length > 0 ? outsideBag[Math.floor(rng() * outsideBag.length)] : undefined;
  const playerAId = eligibleIndex >= 0
    ? workingBag[eligibleIndex]!
    : outsidePrimary?.id ?? workingBag[0]!;
  const remainingBag = workingBag.filter((id) => id !== playerAId);
  const playerA = playerMap.get(playerAId)!;

  let playerBId: string | undefined;
  let playerBName: string = FALLBACK_SINGLE_PLAYER_B;

  if (card.requiresPlayers === 2) {
    const candidates = romantic
      ? getCompatiblePartners(playerA, players, mode)
      : players.filter((p) => p.id !== playerAId);
    if (candidates.length > 0) {
      // Pick from least-appeared B candidates (randomized among ties) without mutating A's bag
      let minCount = Infinity;
      for (const candidate of candidates) {
        const count = nextSecondary[candidate.id] ?? 0;
        if (count < minCount) {
          minCount = count;
        }
      }
      const leastUsed = candidates.filter((c) => (nextSecondary[c.id] ?? 0) === minCount);
      const chosenB = candidates.find((p) => p.id === options.preferredSecondaryId) ??
        leastUsed[Math.floor(rng() * leastUsed.length)]!;
      playerBId = chosenB.id;
      playerBName = chosenB.name;
      nextSecondary[chosenB.id] = (nextSecondary[chosenB.id] ?? 0) + 1;
    } else {
      // Single-player mode: B must never equal A
      playerBId = undefined;
      playerBName = FALLBACK_SINGLE_PLAYER_B;
    }
  } else {
    playerBName = players.length === 1 ? FALLBACK_SINGLE_PLAYER_B : FALLBACK_NO_PLAYER_B;
  }

  const renderedText = formatCardText(card.text, playerA.name, playerBName);
  const renderedSubtext = card.subtext
    ? formatCardText(card.subtext, playerA.name, playerBName)
    : undefined;

  return {
    draw: {
      cardId: card.id,
      deckId: card.deckId,
      playerAId: playerA.id,
      playerBId,
      playerAName: playerA.name,
      playerBName,
      renderedText,
      renderedSubtext,
    },
    nextBag: remainingBag,
    nextLastPrimaryPlayerId: playerA.id,
    nextSecondaryAppearances: nextSecondary,
  };
}
