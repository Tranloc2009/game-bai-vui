export type DeckCategory =
  | 'drinking'
  | 'vote'
  | 'speed'
  | 'deeptalk'
  | 'wildcard';

export type CardType =
  | 'dare'
  | 'truth'
  | 'vote'
  | 'speed'
  | 'rule'
  | 'action';

export type HeatLevel = 1 | 2 | 3;

export type TruthDareChoice = 'truth' | 'dare';
export type PlayerGender = 'male' | 'female' | 'other' | 'unspecified';
export type PairingMode = 'off' | 'any' | 'opposite';

/** Optional, local-only preference supplied by each participating player. */
export interface PlayerProfile {
  name: string;
  gender?: PlayerGender;
  pairingConsent?: boolean;
}

export type GameLengthOption = 'all' | 30 | 60 | 100;

export interface Card {
  id: string;
  deckId: string;
  type: CardType;
  level: HeatLevel;
  /** Nội dung hỗ trợ placeholder: {A}, {B} */
  text: string;
  /** Ghi chú phụ hoặc gợi ý tự nguyện không ép buộc */
  subtext?: string;
  /** Số lượng người chơi cần thay vào text (0, 1, hoặc 2) */
  requiresPlayers: 0 | 1 | 2;
  /** Romantic two-player content always requires explicit compatible pairing consent. */
  romanticPair?: boolean;
  /** Thời gian đếm ngược (giây). VD: 5 cho bài phản xạ */
  timerSec?: number;
  /** Che nội dung cho đến khi bấm "Bắt đầu" (dùng cho bài phản xạ 5s) */
  hideUntilStart?: boolean;
  /** Số lượt duy trì nếu là thẻ 'rule' (VD: 5 lượt) */
  durationTurns?: number;
  /** Hiệu ứng cơ chế cho thẻ action (tùy chọn, chỉ khai báo khi engine xử lý thực) */
  actionEffect?: 'reverse_direction';
  /** Có phải câu hỏi do người chơi tự thêm không */
  isCustom?: boolean;
}

export interface Deck {
  id: string;
  name: string;
  subtitle: string;
  category: DeckCategory;
  themeColor: string;
  accentGradient: string;
  icon: string;
  cards: Card[];
}

export interface Player extends PlayerProfile {
  id: string;
  name: string;
  completedCount: number;
  penaltyCount: number;
  skipCount: number;
  votedCount: number;
  turnsCount: number;
}

export interface ActiveRule {
  cardId: string;
  text: string;
  remainingTurns: number;
}

export interface GameConfig {
  catalogVersion?: 5;
  selectedDeckIds: string[];
  heatLevels: HeatLevel[];
  includeWildcards: boolean;
  progressiveDeepTalk: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  gameLength?: GameLengthOption;
  truthOrDareMode?: boolean;
  pairingMode?: PairingMode;
}

export type CardPhase = 'ready' | 'running' | 'resolved' | 'readyForOutcome';

export type TimerKind = 'none' | 'speed' | 'vote';

export interface TimerState {
  cardId: string;
  kind: TimerKind;
  phase: CardPhase;
  startedAt?: number;
  deadline?: number;
  durationMs?: number;
}

export interface CurrentDraw {
  cardId: string;
  deckId: string;
  playerAId?: string;
  playerBId?: string;
  playerAName: string;
  playerBName: string;
  renderedText: string;
  renderedSubtext?: string;
}

export type CardOutcome = 'done' | 'penalty' | 'skip' | 'voted';

export interface HistoryEntry {
  cardId: string;
  deckId: string;
  cardType: CardType;
  renderedText: string;
  playerAId?: string;
  playerBId?: string;
  outcome: CardOutcome;
  votedPlayerId?: string;
  voteTie?: boolean;
  penaltyChoice?: string;
  timestamp: number;
}

export interface BookmarkedCardSnapshot {
  cardId: string;
  deckId: string;
  type: CardType;
  level: HeatLevel;
  renderedText: string;
  renderedSubtext?: string;
  bookmarkedAt: number;
}

export type TurnDirection = 'clockwise' | 'counterclockwise';

export interface UndoCheckpoint {
  currentIndex: number;
  currentDraw: CurrentDraw | null;
  playerBag: string[];
  lastPrimaryPlayerId: string | null;
  secondaryAppearances: Record<string, number>;
  players: Player[];
  activeRules: ActiveRule[];
  history: HistoryEntry[];
  timerState: TimerState;
  status: 'playing' | 'finished';
  finishedAt: number | null;
  turnDirection: TurnDirection;
  choicePending?: boolean;
  redrawUsed?: boolean;
}

export const SESSION_SCHEMA_VERSION = 2 as const;

export interface GameSession {
  schemaVersion: typeof SESSION_SCHEMA_VERSION;
  id: string;
  startedAt: number;
  finishedAt: number | null;
  updatedAt: number;
  status: 'playing' | 'finished';
  config: GameConfig;
  players: Player[];
  playerBag: string[];
  lastPrimaryPlayerId: string | null;
  secondaryAppearances: Record<string, number>;
  customCards: Card[];
  deckQueue: Card[];
  currentIndex: number;
  currentDraw: CurrentDraw | null;
  timerState: TimerState;
  activeRules: ActiveRule[];
  bookmarkedCardIds: string[];
  bookmarkedSnapshots: Record<string, BookmarkedCardSnapshot>;
  history: HistoryEntry[];
  undoCheckpoint: UndoCheckpoint | null;
  turnDirection: TurnDirection;
  /** While true, reveal only the player name, never the assigned card text. */
  choicePending?: boolean;
  /** Each revealed truth/dare turn permits at most one redraw. */
  redrawUsed?: boolean;
}

export interface SessionEventNotice {
  id: string;
  kind: 'rule_activated' | 'rule_expired' | 'rule_replaced' | 'direction_reversed' | 'info' | 'warning';
  message: string;
}

export type RngFn = () => number;

export const MAX_PLAYERS = 20;
export const MAX_PLAYER_NAME_LENGTH = 30;
export const MAX_CUSTOM_CARDS = 10;
export const MAX_CUSTOM_CARD_LENGTH = 180;
export const MAX_ACTIVE_RULES = 2;

export const FALLBACK_NO_PLAYER_A = 'Người tới lượt';
export const FALLBACK_NO_PLAYER_B = 'Người ngồi bên trái';
export const FALLBACK_SINGLE_PLAYER_B = 'Người ngồi kế bên';

export const HARMLESS_FUN_PENALTIES: readonly string[] = [
  'Tạo dáng như ảnh bìa album solo đầu tay trong 5 giây',
  'Kể một câu joke nhạt với vẻ mặt cực kỳ nghiêm túc',
  'Khen người bên phải như đang trao cúp MVP',
  'Hát ngân nga 5 giây như đang diễn concert cháy vé',
  'Nhường quyền làm DJ hoặc chốt món cho cả hội',
] as const;
