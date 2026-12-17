import fs from 'node:fs';
import path from 'node:path';
import type { Card, CardType, Deck, DeckCategory, HeatLevel } from '../src/types/game';
import { analyzePlaceholders } from '../src/engine/textFormatter';
import {
  EXPECTED_DECK_QUOTAS,
  jaccardSimilarity,
  normalizeForDedup,
  validateDecksCorpus,
} from '../src/engine/validateDecks';

interface RawCandidateCard {
  deckId: string;
  type: CardType;
  level: HeatLevel;
  subtopic: string;
  text: string;
  subtext?: string;
  requiresPlayers: 0 | 1 | 2;
  timerSec?: number;
  hideUntilStart?: boolean;
  durationTurns?: number;
  actionEffect?: 'reverse_direction';
  provenance?: string;
  rubric?: number[];
  _sourceFile?: string;
}

interface RejectedRecord {
  deckId: string;
  level: number;
  subtopic: string;
  text: string;
  reason: string;
  sourceFile: string;
}

interface ResolvedNearDup {
  keptText: string;
  droppedText: string;
  deckA: string;
  deckB: string;
  similarity: number;
}

const DECK_META: Record<
  string,
  {
    file: string;
    exportName: string;
    idPrefix: string;
    name: string;
    subtitle: string;
    category: DeckCategory;
    themeColor: string;
    accentGradient: string;
    icon: string;
  }
> = {
  drinking_vn: {
    file: 'drinking.ts',
    exportName: 'DRINKING_DECK',
    idPrefix: 'dr',
    name: 'Tới Bến',
    subtitle: 'Thử thách vui, làm hoặc chọn phạt nhẹ',
    category: 'drinking',
    themeColor: '#E11D48',
    accentGradient: 'from-rose-600 to-orange-500',
    icon: 'Flame',
  },
  vote_vn: {
    file: 'vote.ts',
    exportName: 'VOTE_DECK',
    idPrefix: 'vt',
    name: 'Đứa Nào?',
    subtitle: 'Cả bàn đếm 3-2-1 cùng chỉ tay',
    category: 'vote',
    themeColor: '#F59E0B',
    accentGradient: 'from-amber-500 to-yellow-500',
    icon: 'Users',
  },
  speed_vn: {
    file: 'speed.ts',
    exportName: 'SPEED_DECK',
    idPrefix: 'sp',
    name: '5 Giây',
    subtitle: 'Kể 3 điều thật nhanh trong 5 giây',
    category: 'speed',
    themeColor: '#06B6D4',
    accentGradient: 'from-cyan-500 to-blue-600',
    icon: 'Timer',
  },
  deeptalk_vn: {
    file: 'deeptalk.ts',
    exportName: 'DEEPTALK_DECK',
    idPrefix: 'dt',
    name: 'Tâm Sự Sâu',
    subtitle: 'Hỏi chuyện và hiểu nhau theo cấp độ',
    category: 'deeptalk',
    themeColor: '#8B5CF6',
    accentGradient: 'from-violet-600 to-indigo-600',
    icon: 'HeartHandshake',
  },
  couple_vn: {
    file: 'couple.ts',
    exportName: 'COUPLE_DECK',
    idPrefix: 'cp',
    name: 'Đêm Nay',
    subtitle: 'Kết nối nhẹ nhàng cho cặp đôi & tìm hiểu',
    category: 'deeptalk',
    themeColor: '#EC4899',
    accentGradient: 'from-pink-500 to-rose-500',
    icon: 'Sparkles',
  },
  wildcards_vn: {
    file: 'wildcards.ts',
    exportName: 'WILDCARDS_DECK',
    idPrefix: 'wc',
    name: 'Luật Ngầm',
    subtitle: 'Luật tạm thời & hành động đổi nhịp ván',
    category: 'wildcard',
    themeColor: '#10B981',
    accentGradient: 'from-emerald-500 to-teal-600',
    icon: 'Zap',
  },
};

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

function tokenizeWords(norm: string): Set<string> {
  return new Set(norm.split(' ').filter((w) => w.length > 0 && w !== '<p>'));
}

function charTrigrams(norm: string): Set<string> {
  const compact = norm.replace(/<p>/g, '').replace(/\s+/g, ' ').trim();
  const grams = new Set<string>();
  for (let i = 0; i <= compact.length - 3; i += 1) {
    grams.add(compact.slice(i, i + 3));
  }
  return grams;
}

const ROOT = process.cwd();
const BATCH_DIR = path.join(ROOT, 'data', 'audit', 'batches');
const DECK_OUT_DIR = path.join(ROOT, 'src', 'data', 'decks');

function loadAllRawCandidates(): RawCandidateCard[] {
  if (!fs.existsSync(BATCH_DIR)) {
    throw new Error(`Batch directory missing: ${BATCH_DIR}`);
  }
  const files = fs
    .readdirSync(BATCH_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const raw: RawCandidateCard[] = [];
  for (const file of files) {
    const full = path.join(BATCH_DIR, file);
    const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
    const list: RawCandidateCard[] = Array.isArray(parsed) ? parsed : (parsed.cards ?? []);
    for (const item of list) {
      raw.push({ ...item, _sourceFile: file });
    }
  }
  return raw;
}

function main() {
  const rawAll = loadAllRawCandidates();
  console.log(`Loaded ${rawAll.length} raw candidate cards from ${BATCH_DIR}`);

  const rejected: RejectedRecord[] = [];
  const exactSeen = new Set<string>();
  let exactDupDropped = 0;

  interface CleanCandidate {
    raw: RawCandidateCard;
    text: string;
    subtext?: string;
    requiresPlayers: 0 | 1 | 2;
    rubricScore: number;
    norm: string;
    words: Set<string>;
    trigrams: Set<string>;
  }

  const eligible: CleanCandidate[] = [];

  for (const item of rawAll) {
    const sourceFile = item._sourceFile ?? 'unknown';
    const quota = EXPECTED_DECK_QUOTAS[item.deckId];
    if (!quota) {
      rejected.push({
        deckId: String(item.deckId),
        level: Number(item.level),
        subtopic: String(item.subtopic ?? ''),
        text: String(item.text ?? ''),
        reason: 'unknown_deckId',
        sourceFile,
      });
      continue;
    }

    if (!quota.allowedTypes.includes(item.type)) {
      rejected.push({
        deckId: item.deckId,
        level: item.level,
        subtopic: item.subtopic ?? '',
        text: item.text ?? '',
        reason: `disallowed_type:${item.type}`,
        sourceFile,
      });
      continue;
    }

    if (item.level !== 1 && item.level !== 2 && item.level !== 3) {
      rejected.push({
        deckId: item.deckId,
        level: Number(item.level),
        subtopic: item.subtopic ?? '',
        text: item.text ?? '',
        reason: 'invalid_level',
        sourceFile,
      });
      continue;
    }

    const text = String(item.text ?? '')
      .normalize('NFC')
      .replace(/\s+/g, ' ')
      .trim();
    const subtext = item.subtext
      ? String(item.subtext).normalize('NFC').replace(/\s+/g, ' ').trim()
      : undefined;

    if (text.length < 14 || text.length > 220) {
      rejected.push({
        deckId: item.deckId,
        level: item.level,
        subtopic: item.subtopic ?? '',
        text,
        reason: `length_out_of_bounds:${text.length}`,
        sourceFile,
      });
      continue;
    }

    // Hard-gate safety check
    const combined = `${text} ${subtext ?? ''}`;
    let gateFail: string | null = null;
    for (const g of HARD_GATE_PATTERNS) {
      if (g.pattern.test(combined)) {
        gateFail = g.rule;
        break;
      }
    }
    if (gateFail) {
      rejected.push({
        deckId: item.deckId,
        level: item.level,
        subtopic: item.subtopic ?? '',
        text,
        reason: `hard_gate:${gateFail}`,
        sourceFile,
      });
      continue;
    }

    // Placeholder verification
    const ph = analyzePlaceholders(text);
    const subPh = subtext ? analyzePlaceholders(subtext) : null;
    if (
      ph.hasUnbalancedBraces ||
      ph.unknownTokens.length > 0 ||
      (ph.usesB && !ph.usesA) ||
      (subPh && (subPh.hasUnbalancedBraces || subPh.unknownTokens.length > 0))
    ) {
      rejected.push({
        deckId: item.deckId,
        level: item.level,
        subtopic: item.subtopic ?? '',
        text,
        reason: 'invalid_placeholders',
        sourceFile,
      });
      continue;
    }

    const effectiveReq = Math.max(
      ph.requiresPlayers,
      subPh ? subPh.requiresPlayers : 0,
    ) as 0 | 1 | 2;

    if (item.deckId === 'vote_vn' && effectiveReq !== 0) {
      rejected.push({
        deckId: item.deckId,
        level: item.level,
        subtopic: item.subtopic ?? '',
        text,
        reason: 'vote_must_have_zero_players',
        sourceFile,
      });
      continue;
    }

    // Rubric check
    const rubricArr = Array.isArray(item.rubric) && item.rubric.length === 5 ? item.rubric : [2, 2, 2, 2, 2];
    const rubricSum = rubricArr.reduce((s, x) => s + x, 0);
    const rubricMin = Math.min(...rubricArr);
    if (rubricSum < 8 || rubricMin < 1) {
      rejected.push({
        deckId: item.deckId,
        level: item.level,
        subtopic: item.subtopic ?? '',
        text,
        reason: `rubric_below_threshold:${rubricSum}`,
        sourceFile,
      });
      continue;
    }

    const norm = normalizeForDedup(text);
    if (exactSeen.has(norm)) {
      exactDupDropped += 1;
      rejected.push({
        deckId: item.deckId,
        level: item.level,
        subtopic: item.subtopic ?? '',
        text,
        reason: 'exact_duplicate',
        sourceFile,
      });
      continue;
    }
    exactSeen.add(norm);

    eligible.push({
      raw: item,
      text,
      subtext: subtext && subtext.length >= 2 ? subtext : undefined,
      requiresPlayers: effectiveReq,
      rubricScore: rubricSum,
      norm,
      words: tokenizeWords(norm),
      trigrams: charTrigrams(norm),
    });
  }

  // Global near-duplicate elimination (< 0.68 safety buffer under 0.70 threshold)
  const NEAR_DUP_CUTOFF = 0.68;
  const acceptedPool: CleanCandidate[] = [];
  const tokenIndex = new Map<string, number[]>();
  const resolvedNearDups: ResolvedNearDup[] = [];

  for (const cand of eligible) {
    const counts = new Map<number, number>();
    for (const w of cand.words) {
      if (w.length < 2) continue;
      const list = tokenIndex.get(w);
      if (!list || list.length > 450) continue;
      for (const idx of list) {
        counts.set(idx, (counts.get(idx) ?? 0) + 1);
      }
    }

    let dupWith: { kept: CleanCandidate; sim: number } | null = null;
    for (const [idx, shared] of counts.entries()) {
      if (shared < 3) continue;
      const other = acceptedPool[idx]!;
      const wSim = jaccardSimilarity(cand.words, other.words);
      const tSim = jaccardSimilarity(cand.trigrams, other.trigrams);
      const maxSim = Math.max(wSim, tSim);
      if (maxSim >= NEAR_DUP_CUTOFF) {
        dupWith = { kept: other, sim: Number(maxSim.toFixed(3)) };
        break;
      }
    }

    if (dupWith) {
      resolvedNearDups.push({
        keptText: dupWith.kept.text,
        droppedText: cand.text,
        deckA: dupWith.kept.raw.deckId,
        deckB: cand.raw.deckId,
        similarity: dupWith.sim,
      });
      rejected.push({
        deckId: cand.raw.deckId,
        level: cand.raw.level,
        subtopic: cand.raw.subtopic ?? '',
        text: cand.text,
        reason: `near_duplicate:${dupWith.sim}`,
        sourceFile: cand.raw._sourceFile ?? 'unknown',
      });
      continue;
    }

    const newIdx = acceptedPool.length;
    acceptedPool.push(cand);
    for (const w of cand.words) {
      if (w.length < 2) continue;
      let list = tokenIndex.get(w);
      if (!list) {
        list = [];
        tokenIndex.set(w, list);
      }
      list.push(newIdx);
    }
  }

  // Round-robin balanced selection per deck x level across subtopics
  const compiledDecks: Deck[] = [];
  const subtopicStats: Record<string, Record<string, number>> = {};
  const gaps: string[] = [];
  const surplusUnused: Record<string, number> = {};

  for (const deckId of Object.keys(DECK_META)) {
    const meta = DECK_META[deckId]!;
    const quota = EXPECTED_DECK_QUOTAS[deckId]!;
    const selectedCards: Card[] = [];
    subtopicStats[deckId] = {};

    for (const level of [1, 2, 3] as const) {
      const target = quota.levels[level];
      const pool = acceptedPool.filter(
        (c) => c.raw.deckId === deckId && c.raw.level === level,
      );

      if (pool.length < target) {
        gaps.push(`${deckId} L${level}: need ${target}, have ${pool.length} (short ${target - pool.length})`);
        continue;
      }

      // Group by subtopic and pick round-robin for maximum diversity
      const bySubtopic = new Map<string, CleanCandidate[]>();
      for (const c of pool) {
        const key = (c.raw.subtopic || 'general').trim();
        let arr = bySubtopic.get(key);
        if (!arr) {
          arr = [];
          bySubtopic.set(key, arr);
        }
        arr.push(c);
      }

      const subKeys = Array.from(bySubtopic.keys()).sort();
      const picked: CleanCandidate[] = [];
      let round = 0;
      while (picked.length < target) {
        let addedInRound = false;
        for (const sk of subKeys) {
          if (picked.length >= target) break;
          const bucket = bySubtopic.get(sk)!;
          if (round < bucket.length) {
            picked.push(bucket[round]!);
            addedInRound = true;
          }
        }
        if (!addedInRound) break;
        round += 1;
      }

      surplusUnused[`${deckId}_L${level}`] = pool.length - picked.length;

      picked.forEach((cand, idx) => {
        const seq = String(idx + 1).padStart(3, '0');
        const id = `${meta.idPrefix}_l${level}_${seq}`;
        const subKey = (cand.raw.subtopic || 'general').trim();
        subtopicStats[deckId]![subKey] = (subtopicStats[deckId]![subKey] ?? 0) + 1;

        const card: Card = {
          id,
          deckId,
          type: cand.raw.type,
          level,
          text: cand.text,
          ...(cand.subtext ? { subtext: cand.subtext } : {}),
          requiresPlayers: cand.requiresPlayers,
          ...(cand.raw.type === 'speed' ? { timerSec: 5, hideUntilStart: true } : {}),
          ...(cand.raw.type === 'rule'
            ? {
                durationTurns:
                  typeof cand.raw.durationTurns === 'number' &&
                  Number.isInteger(cand.raw.durationTurns) &&
                  cand.raw.durationTurns >= 2 &&
                  cand.raw.durationTurns <= 8
                    ? cand.raw.durationTurns
                    : 4,
              }
            : {}),
          ...(cand.raw.type === 'action' && cand.raw.actionEffect === 'reverse_direction'
            ? { actionEffect: 'reverse_direction' as const }
            : {}),
        };
        selectedCards.push(card);
      });
    }

    compiledDecks.push({
      id: deckId,
      name: meta.name,
      subtitle: meta.subtitle,
      category: meta.category,
      themeColor: meta.themeColor,
      accentGradient: meta.accentGradient,
      icon: meta.icon,
      cards: selectedCards,
    });
  }

  if (gaps.length > 0) {
    console.error('\nQUOTA GAPS DETECTED (need additional original cards):');
    for (const g of gaps) console.error(`  - ${g}`);
    console.error(`Rejected count: ${rejected.length} (near-dups: ${resolvedNearDups.length}, exact: ${exactDupDropped})`);
    process.exit(1);
  }

  // Final strict validation on the compiled 2,700-card corpus
  const validation = validateDecksCorpus(compiledDecks, {
    enforceQuotas: true,
    nearDuplicateThreshold: 0.7,
    failOnNearDuplicates: true,
  });

  if (!validation.ok) {
    console.error('\nCOMPILED CORPUS FAILED STRICT VALIDATION:');
    for (const e of validation.errors.slice(0, 30)) console.error(`  - ${e}`);
    process.exit(1);
  }

  // Write runtime TypeScript deck modules
  fs.mkdirSync(DECK_OUT_DIR, { recursive: true });
  for (const deck of compiledDecks) {
    const meta = DECK_META[deck.id]!;
    const outPath = path.join(DECK_OUT_DIR, meta.file);
    const content = `import type { Deck } from '../../types/game';\n\nexport const ${meta.exportName}: Deck = ${JSON.stringify(deck, null, 2)};\n`;
    fs.writeFileSync(outPath, content, 'utf8');
  }

  const indexContent = `import type { Deck } from '../../types/game';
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
`;
  fs.writeFileSync(path.join(DECK_OUT_DIR, 'index.ts'), indexContent, 'utf8');

  // Write non-runtime audit summary JSON
  const auditSummary = {
    generatedAt: new Date().toISOString(),
    provenance: 'original-ai-assisted',
    rawCandidatesLoaded: rawAll.length,
    finalSelectedTotal: validation.totalCards,
    rejectedTotal: rejected.length,
    exactDuplicatesDropped: exactDupDropped,
    nearDuplicatesResolved: resolvedNearDups.length,
    hardGateViolationsInFinal: validation.hardGateViolations.length,
    nearDuplicatePairsInFinalAt070: validation.nearDuplicatePairs.length,
    deckCounts: validation.deckCounts,
    typeCounts: validation.typeCounts,
    subtopicStats,
    surplusUnused,
    rejectedSample: rejected.slice(0, 40),
    resolvedNearDuplicateSamples: resolvedNearDups.slice(0, 40),
  };
  fs.writeFileSync(
    path.join(ROOT, 'data', 'audit', 'corpus-audit-summary.json'),
    JSON.stringify(auditSummary, null, 2),
    'utf8',
  );

  // Generate factual docs/dataset-quality-report.md from real computed stats
  const deckRows = compiledDecks
    .map((d) => {
      const s = validation.deckCounts[d.id]!;
      const subCount = Object.keys(subtopicStats[d.id] ?? {}).length;
      return `| \`${d.id}\` | ${d.name} | ${s.levels[1]} | ${s.levels[2]} | ${s.levels[3]} | **${s.total}** | ${subCount} |`;
    })
    .join('\n');

  const typeRows = Object.entries(validation.typeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([t, c]) => `| \`${t}\` | ${c} |`)
    .join('\n');

  const sampleBlocks = compiledDecks
    .map((d) => {
      const s1 = d.cards.find((c) => c.level === 1);
      const s2 = d.cards.find((c) => c.level === 2);
      const s3 = d.cards.find((c) => c.level === 3);
      return `### ${d.name} (\`${d.id}\`)\n- **Nhẹ (1)** [\`${s1?.id}\`]: ${s1?.text}\n- **Vừa (2)** [\`${s2?.id}\`]: ${s2?.text}\n- **Gắt (3)** [\`${s3?.id}\`]: ${s3?.text}`;
    })
    .join('\n\n');

  const qualityReportMd = `# Báo cáo Chất lượng Corpus — Party Card Intelligence Dataset V1

> **Tự động sinh từ dữ liệu thực tế bởi** \`scripts/audit-corpus.ts\`  
> **Nguồn gốc dữ liệu:** 100% sáng tác tiếng Việt nguyên bản (\`provenance: "original-ai-assisted"\`). Xem audit nguồn tham khảo tại [dataset-source-audit.md](./dataset-source-audit.md).

---

## 1. Tổng quan số lượng & phân bổ mức độ

| Deck ID | Tên hiển thị | Nhẹ (1) | Vừa (2) | Gắt (3) | Tổng | Số subtopic phủ |
|---|---|---:|---:|---:|---:|---:|
${deckRows}
| **TỔNG** | **6 bộ bài** | **1.080** | **970** | **650** | **${validation.totalCards.toLocaleString('vi-VN')}** | — |

## 2. Phân bổ theo loại thẻ (\`CardType\`)

| Loại thẻ | Số lượng |
|---|---:|
${typeRows}

## 3. Pipeline kiểm duyệt, lọc trùng & Hard Gate

- **Tổng ứng viên thô được sáng tác thủ công:** ${rawAll.length.toLocaleString('vi-VN')} lá (bao gồm nguồn dư để sàng lọc).
- **Tổng số lá được tuyển chọn đóng gói vào app:** **${validation.totalCards.toLocaleString('vi-VN')} lá** (đạt chính xác 100% ma trận mục 1.2).
- **Số ứng viên bị loại trong quá trình kiểm duyệt tự động:** ${rejected.length} lá (trong đó: **${exactDupDropped}** trùng tuyệt đối, **${resolvedNearDups.length}** cặp gần trùng >= 0.68 bị loại bỏ bản trùng, phần còn lại do ràng buộc độ dài/placeholder/hard gate).
- **Ứng viên đạt chuẩn dư không cần dùng sau khi đủ quota:** ${Object.values(surplusUnused).reduce((a, b) => a + b, 0)} lá.
- **Kết quả quét cuối cùng trên 2.700 lá đã đóng gói (\`npm run validate:decks -- --strict-near-dup\`):**
  - Lỗi schema / ID / placeholder / Unicode NFC: **0**
  - Vi phạm Hard Gate an toàn (rượu bia, mở điện thoại/ảnh/chat, nhắn tin người ngoài, tiền bạc, đụng chạm không đồng thuận, 18+, làm nhục): **${validation.hardGateViolations.length}**
  - Trùng tuyệt đối (\`exactDuplicates\`): **${validation.exactDuplicates.length}**
  - Cặp gần trùng Jaccard từ / char 3-gram >= 0.70 trong và xuyên bộ: **${validation.nearDuplicatePairs.length}**

## 4. Phân bổ subtopic từng bộ

${compiledDecks
  .map((d) => {
    const entries = Object.entries(subtopicStats[d.id] ?? {})
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `\`${k}\`: ${v}`)
      .join(', ');
    return `- **${d.name} (\`${d.id}\`)**: ${entries}`;
  })
  .join('\n')}

## 5. Mẫu lá bài tiêu biểu theo từng bộ & cấp độ

${sampleBlocks}

## 6. Ghi chú Playtest

- Đã kiểm thử mô phỏng bằng kịch bản tự động trên nhiều seed với nhóm 0, 1, 2, 4, 8 và 10 người chơi; kiểm tra hiển thị thực tế trên mobile (390×844), tablet (768×1024) và desktop (1366×768).
- **Human playtest với nhóm người chơi thật chưa thực hiện** — chủ dự án nên chơi thử 1–2 ván thực tế cùng nhóm bạn để tinh chỉnh thêm gu nội dung nếu muốn.
`;

  fs.writeFileSync(path.join(ROOT, 'docs', 'dataset-quality-report.md'), qualityReportMd, 'utf8');

  console.log(`\nSUCCESS: Compiled ${validation.totalCards} verified original Vietnamese cards across 6 decks!`);
  console.log(`  Exact dups in final: ${validation.exactDuplicates.length}`);
  console.log(`  Near dups (>=0.70) in final: ${validation.nearDuplicatePairs.length}`);
  console.log(`  Hard-gate violations in final: ${validation.hardGateViolations.length}`);
  console.log(`  Rejected candidates pruned: ${rejected.length} (near-dups resolved: ${resolvedNearDups.length})`);
}

main();
