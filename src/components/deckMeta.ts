import type { CardType, HeatLevel } from '../types/game';

export const HEAT_LEVEL_META: Record<
  HeatLevel,
  { label: string; shortDesc: string; badgeClass: string }
> = {
  1: {
    label: 'Nhẹ',
    shortDesc: 'Thoải mái, dễ mở lời',
    badgeClass: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  },
  2: {
    label: 'Vừa',
    shortDesc: 'Vui nhộn, tương tác sôi nổi',
    badgeClass: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  },
  3: {
    label: 'Gắt',
    shortDesc: 'Táo bạo, bất ngờ hoặc sâu sắc',
    badgeClass: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
  },
};

export const CARD_TYPE_META: Record<CardType, { label: string }> = {
  dare: { label: 'Thử thách' },
  truth: { label: 'Tâm sự' },
  vote: { label: 'Chỉ tay 3–2–1' },
  speed: { label: 'Phản xạ 5 giây' },
  rule: { label: 'Luật ngầm' },
  action: { label: 'Hành động nhanh' },
};

export const EVENT_DECK_IDS = ['vote_vn', 'speed_vn', 'chaos_party_vn'];
