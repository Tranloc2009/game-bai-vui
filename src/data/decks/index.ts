import type { Deck } from '../../types/game';
import { DRINKING_DECK } from './drinking';
import { VOTE_DECK } from './vote';
import { SPEED_DECK } from './speed';
import { DEEPTALK_DECK } from './deeptalk';
import { COUPLE_DECK } from './couple';
import { WILDCARDS_DECK } from './wildcards';
import { TRUTH_PARTY_DECK } from './truthParty';
import { DARE_PARTY_DECK } from './dareParty';
import { PAIR_PARTY_DECK } from './pairParty';
import { CHAOS_PARTY_DECK } from './chaosParty';
import { V5_DECKS } from './v5Catalog';

export {
  DRINKING_DECK,
  VOTE_DECK,
  SPEED_DECK,
  DEEPTALK_DECK,
  COUPLE_DECK,
  WILDCARDS_DECK,
  TRUTH_PARTY_DECK,
  DARE_PARTY_DECK,
  PAIR_PARTY_DECK,
  CHAOS_PARTY_DECK,
};

export const LEGACY_THEMATIC_DECKS: readonly Deck[] = [
  DRINKING_DECK,
  VOTE_DECK,
  SPEED_DECK,
  DEEPTALK_DECK,
  COUPLE_DECK,
  TRUTH_PARTY_DECK,
  DARE_PARTY_DECK,
  PAIR_PARTY_DECK,
  CHAOS_PARTY_DECK,
];

export const WILDCARD_DECK: Deck = WILDCARDS_DECK;

export const LEGACY_ALL_DECKS: readonly Deck[] = [
  ...LEGACY_THEMATIC_DECKS,
  WILDCARDS_DECK,
];

// V5 has no event deck. Legacy exports are retained for historical audits.
export const ALL_DECKS: readonly Deck[] = V5_DECKS;
export const THEMATIC_DECKS: readonly Deck[] = V5_DECKS;
