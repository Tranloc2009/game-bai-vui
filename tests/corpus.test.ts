import { describe, expect, it } from 'vitest';
import { ALL_DECKS, THEMATIC_DECKS, WILDCARD_DECK } from '../src/data/decks';
import { EXPECTED_TOTAL_CARDS, validateDecksCorpus } from '../src/engine/validateDecks';

describe('Party Card Intelligence Dataset V1 (2,700 original Vietnamese cards)', () => {
  it('passes full schema, quota (2,700), placeholder, Hard Gate, exact-dup, and near-dup (<0.70) validation', () => {
    expect(THEMATIC_DECKS).toHaveLength(5);
    expect(WILDCARD_DECK.id).toBe('wildcards_vn');
    expect(ALL_DECKS).toHaveLength(6);

    const report = validateDecksCorpus(ALL_DECKS, {
      enforceQuotas: true,
      nearDuplicateThreshold: 0.7,
      failOnNearDuplicates: true,
    });

    expect(report.totalCards).toBe(EXPECTED_TOTAL_CARDS);
    expect(report.hardGateViolations).toHaveLength(0);
    expect(report.exactDuplicates).toHaveLength(0);
    expect(report.nearDuplicatePairs).toHaveLength(0);
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);
  });
});
