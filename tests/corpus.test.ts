import { describe, expect, it } from 'vitest';
import { ALL_DECKS, THEMATIC_DECKS } from '../src/data/decks';
import { EXPECTED_TOTAL_CARDS, validateDecksCorpus } from '../src/engine/validateDecks';

describe('V5 Truth or Dare catalog (5,000 original Vietnamese cards)', () => {
  it('passes full schema, quota (5,000), placeholder, Hard Gate, exact-dup, and near-dup (<0.70) validation', () => {
    expect(THEMATIC_DECKS).toHaveLength(5);
    expect(ALL_DECKS).toHaveLength(5);
    expect(ALL_DECKS.find(d => d.id === 'nyc_vn')?.cards).toHaveLength(900);

    const report = validateDecksCorpus(ALL_DECKS, {
      enforceQuotas: true,
      nearDuplicateThreshold: 0.7,
      failOnNearDuplicates: true,
    });

    expect(report.totalCards).toBe(EXPECTED_TOTAL_CARDS);
    expect(report.typeCounts).toEqual({ truth: 2500, dare: 2500 });
    expect(report.hardGateViolations).toHaveLength(0);
    expect(report.exactDuplicates).toHaveLength(0);
    expect(report.nearDuplicatePairs).toHaveLength(0);
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);
  });
});
