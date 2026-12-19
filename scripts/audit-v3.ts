import fs from 'node:fs';
import path from 'node:path';
import { LEGACY_ALL_DECKS as ALL_DECKS } from '../src/data/decks';
import { validateDecksCorpus } from '../src/engine/validateDecks';

const report = validateDecksCorpus(ALL_DECKS, {
  enforceQuotas: true,
  nearDuplicateThreshold: 0.7,
  failOnNearDuplicates: true,
});
const lines = [
  '# Party Card V3 - corpus audit',
  '',
  'Generated from the actual bundled cards. This is an automated schema and similarity audit, not a human playtest.',
  'The original six decks were retained. Four additional decks were independently authored by four AI agent passes; all used the same underlying model, not four independently verified vendors.',
  '',
  `Total: ${report.totalCards} cards; ${ALL_DECKS.length} decks.`,
  '',
  '| Deck | L1 | L2 | L3 | Total |',
  '|---|---:|---:|---:|---:|',
  ...Object.entries(report.deckCounts).map(([id, { total, levels }]) => `| ${id} | ${levels[1]} | ${levels[2]} | ${levels[3]} | ${total} |`),
  '',
  '## Automated checks',
  `- Result: ${report.ok ? 'PASS' : 'FAIL'}`,
  `- Hard gate matches: ${report.hardGateViolations.length}`,
  `- Exact duplicates: ${report.exactDuplicates.length}`,
  `- Near-duplicate candidates (threshold 0.70, heuristic scan): ${report.nearDuplicatePairs.length}`,
  `- Errors: ${report.errors.length}`,
  ...report.errors.map((e) => `  - ${e}`),
  '',
  '## Limitations',
  'A regex-based safety gate and lexical similarity screen do not guarantee safety or semantic novelty. Real group playtest and content feedback are still required. The expansion uses original AI-written content, not copied commercial card decks.',
  '',
];
fs.writeFileSync(path.join(process.cwd(), 'docs', 'dataset-v3-audit.md'), lines.join('\n'), 'utf8');
console.log(lines.join('\n'));
if (!report.ok) process.exitCode = 1;
