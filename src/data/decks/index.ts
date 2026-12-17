import type { Deck } from '../../types/game';
import { DRINKING_DECK } from './drinking';
import { VOTE_DECK } from './vote';
import { SPEED_DECK } from './speed';
import { DEEPTALK_DECK } from './deeptalk';
import { COUPLE_DECK } from './couple';
import { WILDCARDS_DECK } from './wildcards';

export {
  DRINKING_DECK,
  VOTE_DECK,
  SPEED_DECK,
  DEEPTALK_DECK,
  COUPLE_DECK,
  WILDCARDS_DECK,
};

export const THEMATIC_DECKS: readonly Deck[] = [
  DRINKING_DECK,
  VOTE_DECK,
  SPEED_DECK,
  DEEPTALK_DECK,
  COUPLE_DECK,
];

export const WILDCARD_DECK: Deck = WILDCARDS_DECK;

export const ALL_DECKS: readonly Deck[] = [
  ...THEMATIC_DECKS,
  WILDCARDS_DECK,
];
