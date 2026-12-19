import fs from 'node:fs';
import path from 'node:path';
import type { Card, Deck, HeatLevel } from '../src/types/game';
import { DRINKING_DECK } from '../src/data/decks/drinking';
import { DEEPTALK_DECK } from '../src/data/decks/deeptalk';
import { COUPLE_DECK } from '../src/data/decks/couple';
import { TRUTH_PARTY_DECK } from '../src/data/decks/truthParty';
import { DARE_PARTY_DECK } from '../src/data/decks/dareParty';
import { PAIR_PARTY_DECK } from '../src/data/decks/pairParty';
import { CHAOS_PARTY_DECK } from '../src/data/decks/chaosParty';

type Choice = 'truth' | 'dare';
const root = path.join(process.cwd(), 'src/data/v5');
const old = [DRINKING_DECK, DEEPTALK_DECK, COUPLE_DECK, TRUTH_PARTY_DECK, DARE_PARTY_DECK, PAIR_PARTY_DECK, CHAOS_PARTY_DECK]
  .flatMap(d => d.cards.filter(c => c.type === 'truth' || c.type === 'dare'));

function read(name: string, which?: Choice): Card[] {
  const lines = fs.readFileSync(path.join(root, `${name}.txt`), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  return lines.map((line, i) => {
    const fields = line.split('|');
    const [type, levelRaw, ...content] = which ? [which, ...fields] : fields;
    const text = content.join('|').trim().normalize('NFC');
    const level = Number(levelRaw) as HeatLevel;
    if ((type !== 'truth' && type !== 'dare') || ![1, 2, 3].includes(level) || text.length < 10 || !text.includes('{A}')) throw new Error(`Invalid ${name} line ${i + 1}: ${line}`);
    return { id: `v5_${name.toLowerCase()}_${String(i+1).padStart(3, '0')}`, deckId: name, type, level, text, requiresPlayers: text.includes('{B}') ? 2 : 1 };
  });
}
const ex = [...read('exTruthMemory', 'truth'), ...read('exTruthChoices', 'truth'), ...read('exDareComedy', 'dare'), ...read('exDareDrama', 'dare')];
const pool = [...old, ...read('freshCrush'), ...read('freshFriends')];

const metadata: Omit<Deck, 'cards'>[] = [
  { id: 'nyc_vn', name: 'Người yêu cũ', subtitle: 'Chuyện cũ, gặp lại, lỡ còn nhớ', category: 'deeptalk', themeColor: '#A855F7', accentGradient: 'from-purple-500 to-rose-500', icon: 'Heart' },
  { id: 'crush_vn', name: 'Crush & mập mờ', subtitle: 'Hint, rung động và những pha ngại', category: 'deeptalk', themeColor: '#EC4899', accentGradient: 'from-pink-500 to-rose-500', icon: 'Heart' },
  { id: 'pair_party_vn', name: 'Ghép đôi', subtitle: 'Hai người, cùng tự nguyện', category: 'deeptalk', themeColor: '#F43F5E', accentGradient: 'from-rose-500 to-orange-500', icon: 'Heart' },
  { id: 'friends_vn', name: 'Hội bạn', subtitle: 'Tuổi học trò, hội thân, kỷ niệm', category: 'deeptalk', themeColor: '#0EA5E9', accentGradient: 'from-sky-500 to-cyan-500', icon: 'Users' },
  { id: 'chaos_party_vn', name: 'Lầy hết nấc', subtitle: 'Pha quê, diễn sâu, ứng biến', category: 'drinking', themeColor: '#F59E0B', accentGradient: 'from-amber-500 to-orange-500', icon: 'Flame' },
];
const selected = new Map<string, Card[]>();
selected.set('nyc_vn', ex);
const loveWords = /crush|mập mờ|tình cảm|thích ai|thích người|người mình thích|người thương|hẹn hò|tỏ tình|rung động|thả thính|người yêu|mối quan hệ|trái tim|đèn xanh|yêu nhau|cặp đôi|hẹn riêng/i;
const schoolWords = /hội bạn|bạn thân|cả lớp|đi học|giờ học|giáo viên|căn tin|bài kiểm tra|đi chơi|hội mình|tốt nghiệp|group chat|lớp học|sân trường|học sinh|kiểm tra|kỷ niệm/i;
function score(c: Card, topic: string): number {
  const love = loveWords.test(c.text) ? 6 : 0;
  const school = schoolWords.test(c.text) ? 6 : 0;
  if (topic === 'pair_party_vn') return (c.requiresPlayers === 2 ? 100 : -100) + (c.deckId === 'pair_party_vn' ? 16 : 0) + (c.deckId === 'couple_vn' ? 10 : 0) + (c.deckId === 'freshCrush' ? 20 : 0) + love;
  if (topic === 'crush_vn') return (c.deckId === 'freshCrush' ? 20 : 0) + (c.deckId === 'couple_vn' ? 8 : 0) + love - school / 4;
  if (topic === 'friends_vn') return (c.deckId === 'freshFriends' ? 20 : 0) + school + (c.deckId === 'deeptalk_vn' || c.deckId === 'truth_party_vn' ? 4 : 0) - love;
  return 0;
}
const used = new Set<string>();
for (const [topic, truth, dare] of [['pair_party_vn',400,650],['crush_vn',650,550],['friends_vn',600,550],['chaos_party_vn',350,350]] as const) {
  const list: Card[] = [];
  for (const [type, amount] of [['truth', truth], ['dare', dare]] as const) {
    const candidates = pool.filter(c => c.type === type && !used.has(c.id)).sort((a,b) => score(b,topic)-score(a,topic));
    if (candidates.length < amount) throw new Error(`${topic} missing ${type}: ${candidates.length}/${amount}`);
    const chosen = candidates.slice(0, amount);
    chosen.forEach(c => used.add(c.id));
    list.push(...chosen);
  }
  selected.set(topic, list);
}

const catalog: Deck[] = metadata.map(meta => ({ ...meta, cards: selected.get(meta.id)!.map(c => ({
  id: c.id, deckId: meta.id, type: c.type, level: c.level, text: c.text, ...(c.subtext ? { subtext: c.subtext } : {}), requiresPlayers: c.requiresPlayers,
  ...(c.requiresPlayers === 2 && (['pair_party_vn','couple_vn','freshCrush','exDareComedy','exDareDrama'].includes(c.deckId) || ['pair_party_vn','crush_vn','nyc_vn'].includes(meta.id)) ? { romanticPair: true } : {}),
})) }));
const total = catalog.flatMap(d => d.cards);
if (ex.length !== 900 || total.length !== 5000 || used.size !== pool.length || total.filter(c=>c.type==='truth').length !== 2500 || total.filter(c=>c.type==='dare').length !== 2500) throw new Error('V5 exact quota mismatch');
const output = `import type { Deck } from '../../types/game';\n\n// Generated by scripts/build-v5-catalog.ts; only Truth/Dare.\nexport const V5_DECKS: readonly Deck[] = [\n${catalog.map(d => { const {cards,...meta}=d; return `  { ...${JSON.stringify(meta)}, cards: [\n${cards.map(c=>'    '+JSON.stringify(c)+',').join('\n')}\n  ] },`; }).join('\n')}\n];\n`;
fs.writeFileSync(path.join(process.cwd(),'src/data/decks/v5Catalog.ts'), output, 'utf8');
console.table(catalog.map(d=>({id:d.id,total:d.cards.length,truth:d.cards.filter(c=>c.type==='truth').length,dare:d.cards.filter(c=>c.type==='dare').length,pair:d.cards.filter(c=>c.requiresPlayers===2).length})));
