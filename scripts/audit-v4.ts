import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import type { Card, Deck } from '../src/types/game';
import { LEGACY_ALL_DECKS as ALL_DECKS } from '../src/data/decks';
import { validateDecksCorpus } from '../src/engine/validateDecks';

// Use the V3 commit, or pass a different locally available baseline.
const baselineRef = process.argv[2] ?? '0f72c0d40afe2c2fc70a2db308552cc0accc83b4';
const baselineRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'boc-bai-v3-'));
try {
  const files = execFileSync('git', ['ls-tree', '-r', '--name-only', baselineRef, 'src/data/decks'], { encoding: 'utf8' }).trim().split(/\r?\n/);
  for (const file of files) {
    const dest = path.join(baselineRoot, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, execFileSync('git', ['show', `${baselineRef}:${file}`]));
  }
  fs.writeFileSync(path.join(baselineRoot, 'package.json'), '{"type":"module"}');
  const previous = await import(pathToFileURL(path.join(baselineRoot, 'src/data/decks/index.ts')).href) as { ALL_DECKS: Deck[] };
  const oldCards = new Map(previous.ALL_DECKS.flatMap((deck) => deck.cards.map((card) => [card.id, card] as const)));
  const stripCopy = ({ text: _text, subtext: _subtext, ...metadata }: Card) => metadata;
  const formatMeta = (card: Card) => JSON.stringify(Object.entries(stripCopy(card)).sort(([a], [b]) => a.localeCompare(b)));
  const errors: string[] = [];
  const rows = ALL_DECKS.map((deck) => {
    let revised = 0;
    let subtextChanged = 0;
    for (const card of deck.cards) {
      const old = oldCards.get(card.id);
      if (!old) { errors.push(`New/unknown ID: ${card.id}`); continue; }
      if (formatMeta(old) !== formatMeta(card)) errors.push(`Metadata changed: ${card.id}`);
      if (old.text !== card.text) revised++;
      if (old.subtext !== card.subtext) subtextChanged++;
      oldCards.delete(card.id);
    }
    return { deck: deck.id, total: deck.cards.length, revised, subtextChanged };
  });
  for (const id of oldCards.keys()) errors.push(`Missing ID: ${id}`);
  const report = validateDecksCorpus(ALL_DECKS, { enforceQuotas: true, nearDuplicateThreshold: 0.7, failOnNearDuplicates: true });
  console.table(rows);
  console.log(`Updated primary text: ${rows.reduce((sum, row) => sum + row.revised, 0)}/${report.totalCards}`);
  console.log(`Metadata/ID differences: ${errors.length}`);
  console.log(`Corpus: ${report.ok ? 'PASS' : 'FAIL'}; hard gate ${report.hardGateViolations.length}; exact duplicates ${report.exactDuplicates.length}; near duplicates ${report.nearDuplicatePairs.length}`);
  if (errors.length || !report.ok) {
    console.error(errors.slice(0, 20), report.errors.slice(0, 20));
    process.exitCode = 1;
  }
} finally {
  // Remove only the mkdtemp directory created by this invocation.
  const absolute = path.resolve(baselineRoot);
  if (path.dirname(absolute) === path.resolve(os.tmpdir()) && path.basename(absolute).startsWith('boc-bai-v3-')) {
    fs.rmSync(absolute, { recursive: true, force: true });
  }
}
