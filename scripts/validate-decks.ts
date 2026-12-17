import { ALL_DECKS } from '../src/data/decks';
import { validateDecksCorpus } from '../src/engine/validateDecks';

const strictNearDup = process.argv.includes('--strict-near-dup');
const report = validateDecksCorpus(ALL_DECKS, {
  enforceQuotas: true,
  nearDuplicateThreshold: 0.7,
  failOnNearDuplicates: strictNearDup,
});

console.log('=== PARTY CARD CORPUS VALIDATION ===');
console.log(`Total cards: ${report.totalCards}`);
for (const [deckId, stats] of Object.entries(report.deckCounts)) {
  console.log(
    `  ${deckId.padEnd(14)} total=${String(stats.total).padStart(3)} | L1=${stats.levels[1]} L2=${stats.levels[2]} L3=${stats.levels[3]}`,
  );
}
console.log('Type counts:', report.typeCounts);
console.log(`Hard-gate violations: ${report.hardGateViolations.length}`);
console.log(`Exact duplicates: ${report.exactDuplicates.length}`);
console.log(`Near-duplicate pairs (>=0.70): ${report.nearDuplicatePairs.length}`);

if (report.hardGateViolations.length > 0) {
  console.error('\nHard-gate violations (first 20):');
  for (const v of report.hardGateViolations.slice(0, 20)) {
    console.error(`  [${v.cardId}] ${v.rule}: "${v.excerpt}"`);
  }
}

if (report.nearDuplicatePairs.length > 0) {
  console.log('\nTop near-duplicate candidates (first 20):');
  for (const p of report.nearDuplicatePairs.slice(0, 20)) {
    console.log(
      `  sim=${p.maxSimilarity} (w=${p.wordJaccard}, 3g=${p.trigramJaccard}) | ${p.cardIdA} <-> ${p.cardIdB}`,
    );
    console.log(`    A: ${p.textA}`);
    console.log(`    B: ${p.textB}`);
  }
}

if (!report.ok) {
  console.error(`\nFAILED with ${report.errors.length} error(s):`);
  for (const err of report.errors.slice(0, 40)) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('\nPASS: All corpus validation checks passed.');
