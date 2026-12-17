import {
  SESSION_SCHEMA_VERSION,
  type Card,
  type GameConfig,
  type GameSession,
  type HeatLevel,
  type Player,
  type TimerState,
} from '../types/game';
import { assignPlayersForCard } from '../engine/playerBag';
import { assignmentOptions, createInitialTimerState } from '../engine/sessionReducer';

export const ACTIVE_SESSION_KEY = 'card_party_active_session';
export const RECENT_PLAYERS_KEY = 'card_party_recent_players_v1';
export const PREFERENCES_KEY = 'card_party_preferences_v1';
export const LAST_RECAP_KEY = 'card_party_last_recap_v1';

export interface StoredPreferences {
  schemaVersion: 1;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  wakeLockPreferred: boolean;
  lastConfig?: Omit<GameConfig, 'soundEnabled' | 'vibrationEnabled'>;
}

export interface StorageWriteResult {
  ok: boolean;
  error?: string;
}

export interface StorageLoadResult<T> {
  data: T | null;
  corrupted: boolean;
  migrated?: boolean;
  storageUnavailable?: boolean;
}

function getLocalStorageSafe(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isValidCardShape(v: unknown): v is Card {
  if (!isObject(v)) return false;
  return (
    typeof v.id === 'string' &&
    v.id.length > 0 &&
    typeof v.deckId === 'string' &&
    v.deckId.length > 0 &&
    typeof v.text === 'string' &&
    v.text.length > 0 &&
    (v.level === 1 || v.level === 2 || v.level === 3) &&
    (v.requiresPlayers === 0 || v.requiresPlayers === 1 || v.requiresPlayers === 2) &&
    typeof v.type === 'string' &&
    ['dare', 'truth', 'vote', 'speed', 'rule', 'action'].includes(v.type)
  );
}

function isValidPlayerShape(v: unknown): v is Player {
  if (!isObject(v)) return false;
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.completedCount === 'number' &&
    typeof v.penaltyCount === 'number' &&
    typeof v.skipCount === 'number' &&
    typeof v.votedCount === 'number' &&
    typeof v.turnsCount === 'number'
    && (v.gender === undefined || ['male', 'female', 'other', 'unspecified'].includes(v.gender as string))
    && (v.pairingConsent === undefined || typeof v.pairingConsent === 'boolean')
  );
}

function isValidConfigShape(v: unknown): v is GameConfig {
  if (!isObject(v)) return false;
  if (!Array.isArray(v.selectedDeckIds) || !Array.isArray(v.heatLevels)) return false;
  const levelsValid = v.heatLevels.every((l) => l === 1 || l === 2 || l === 3);
  return (
    levelsValid &&
    typeof v.includeWildcards === 'boolean' &&
    typeof v.progressiveDeepTalk === 'boolean' &&
    typeof v.soundEnabled === 'boolean' &&
    typeof v.vibrationEnabled === 'boolean'
    && (v.truthOrDareMode === undefined || typeof v.truthOrDareMode === 'boolean')
    && (v.pairingMode === undefined || ['off', 'any', 'opposite'].includes(v.pairingMode as string))
  );
}

function sanitizeTimerState(raw: unknown, currentCard: Card | undefined): TimerState {
  const fallback = createInitialTimerState(currentCard);
  if (!currentCard || !isObject(raw)) return fallback;
  if (raw.cardId !== currentCard.id) return fallback;
  const phase = raw.phase;
  const kind = raw.kind;
  if (
    (phase !== 'ready' &&
      phase !== 'running' &&
      phase !== 'resolved' &&
      phase !== 'readyForOutcome') ||
    (kind !== 'none' && kind !== 'speed' && kind !== 'vote')
  ) {
    return fallback;
  }
  return {
    cardId: currentCard.id,
    kind,
    phase,
    startedAt: typeof raw.startedAt === 'number' ? raw.startedAt : undefined,
    deadline: typeof raw.deadline === 'number' ? raw.deadline : undefined,
    durationMs: typeof raw.durationMs === 'number' ? raw.durationMs : fallback.durationMs,
  };
}

/**
 * Validates and migrates (v1 -> v2) a parsed GameSession object.
 * Never re-shuffles deckQueue or changes currentDraw/playerBag on valid v2 snapshots.
 */
export function deserializeGameSession(rawJson: string): StorageLoadResult<GameSession> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { data: null, corrupted: true };
  }

  if (!isObject(parsed)) {
    return { data: null, corrupted: true };
  }

  if (
    typeof parsed.id !== 'string' ||
    !parsed.id ||
    typeof parsed.startedAt !== 'number' ||
    !Number.isFinite(parsed.startedAt) ||
    !isValidConfigShape(parsed.config) ||
    !Array.isArray(parsed.deckQueue) ||
    parsed.deckQueue.length === 0 ||
    !parsed.deckQueue.every(isValidCardShape) ||
    !Array.isArray(parsed.players) ||
    !parsed.players.every(isValidPlayerShape) ||
    !Array.isArray(parsed.playerBag) ||
    !parsed.playerBag.every((id) => typeof id === 'string') ||
    typeof parsed.currentIndex !== 'number' ||
    !Number.isInteger(parsed.currentIndex) ||
    parsed.currentIndex < 0 ||
    parsed.currentIndex > parsed.deckQueue.length
  ) {
    return { data: null, corrupted: true };
  }

  const isLegacyV1 = parsed.schemaVersion !== SESSION_SCHEMA_VERSION;
  const deckQueue = parsed.deckQueue as Card[];
  const players = parsed.players as Player[];
  const currentIndex = parsed.currentIndex;
  const currentCard = currentIndex < deckQueue.length ? deckQueue[currentIndex] : undefined;

  const status: 'playing' | 'finished' =
    parsed.status === 'finished' || currentIndex >= deckQueue.length ? 'finished' : 'playing';

  const activeRules = Array.isArray(parsed.activeRules)
    ? parsed.activeRules
        .filter(
          (r): r is { cardId: string; text: string; remainingTurns: number } =>
            isObject(r) &&
            typeof r.cardId === 'string' &&
            typeof r.text === 'string' &&
            typeof r.remainingTurns === 'number' &&
            r.remainingTurns > 0,
        )
        .slice(0, 2)
    : [];

  const bookmarkedCardIds = Array.isArray(parsed.bookmarkedCardIds)
    ? parsed.bookmarkedCardIds.filter((id): id is string => typeof id === 'string')
    : [];

  const history = Array.isArray(parsed.history)
    ? parsed.history
        .filter((h) => isObject(h) && typeof h.cardId === 'string')
        .map((h) => {
          const cardObj = deckQueue.find((c) => c.id === h.cardId);
          return {
            cardId: h.cardId as string,
            deckId: typeof h.deckId === 'string' ? h.deckId : (cardObj?.deckId ?? 'unknown'),
            cardType:
              typeof h.cardType === 'string' &&
              ['dare', 'truth', 'vote', 'speed', 'rule', 'action'].includes(h.cardType)
                ? (h.cardType as Card['type'])
                : (cardObj?.type ?? 'dare'),
            renderedText:
              typeof h.renderedText === 'string' ? h.renderedText : (cardObj?.text ?? ''),
            playerAId: typeof h.playerAId === 'string' ? h.playerAId : undefined,
            playerBId: typeof h.playerBId === 'string' ? h.playerBId : undefined,
            outcome:
              h.outcome === 'done' ||
              h.outcome === 'penalty' ||
              h.outcome === 'skip' ||
              h.outcome === 'voted'
                ? h.outcome
                : ('done' as const),
            votedPlayerId: typeof h.votedPlayerId === 'string' ? h.votedPlayerId : undefined,
            voteTie: typeof h.voteTie === 'boolean' ? h.voteTie : undefined,
            penaltyChoice: typeof h.penaltyChoice === 'string' ? h.penaltyChoice : undefined,
            timestamp: typeof h.timestamp === 'number' ? h.timestamp : parsed.startedAt as number,
          };
        })
    : [];

  const rawSnapshots = isObject(parsed.bookmarkedSnapshots) ? parsed.bookmarkedSnapshots : {};
  const bookmarkedSnapshots: GameSession['bookmarkedSnapshots'] = {};
  for (const bid of bookmarkedCardIds) {
    const snap = rawSnapshots[bid];
    if (
      isObject(snap) &&
      typeof snap.cardId === 'string' &&
      typeof snap.renderedText === 'string'
    ) {
      bookmarkedSnapshots[bid] = {
        cardId: snap.cardId,
        deckId: typeof snap.deckId === 'string' ? snap.deckId : 'unknown',
        type:
          typeof snap.type === 'string' &&
          ['dare', 'truth', 'vote', 'speed', 'rule', 'action'].includes(snap.type)
            ? (snap.type as Card['type'])
            : 'truth',
        level:
          snap.level === 1 || snap.level === 2 || snap.level === 3
            ? (snap.level as HeatLevel)
            : 1,
        renderedText: snap.renderedText,
        renderedSubtext:
          typeof snap.renderedSubtext === 'string' ? snap.renderedSubtext : undefined,
        bookmarkedAt:
          typeof snap.bookmarkedAt === 'number' ? snap.bookmarkedAt : (parsed.startedAt as number),
      };
    } else {
      const cardObj = deckQueue.find((c) => c.id === bid);
      if (cardObj) {
        bookmarkedSnapshots[bid] = {
          cardId: cardObj.id,
          deckId: cardObj.deckId,
          type: cardObj.type,
          level: cardObj.level,
          renderedText: cardObj.text,
          renderedSubtext: cardObj.subtext,
          bookmarkedAt: parsed.startedAt as number,
        };
      }
    }
  }

  let currentDraw: GameSession['currentDraw'] = null;
  let playerBag = parsed.playerBag as string[];
  let lastPrimaryPlayerId =
    typeof parsed.lastPrimaryPlayerId === 'string' ? parsed.lastPrimaryPlayerId : null;
  let secondaryAppearances: Record<string, number> = isObject(parsed.secondaryAppearances)
    ? Object.fromEntries(
        Object.entries(parsed.secondaryAppearances).filter(
          (entry): entry is [string, number] => typeof entry[1] === 'number',
        ),
      )
    : {};

  if (status === 'playing' && currentCard) {
    const rawDraw = parsed.currentDraw;
    if (
      isObject(rawDraw) &&
      rawDraw.cardId === currentCard.id &&
      typeof rawDraw.renderedText === 'string' &&
      typeof rawDraw.playerAName === 'string' &&
      typeof rawDraw.playerBName === 'string'
    ) {
      currentDraw = {
        cardId: rawDraw.cardId,
        deckId: typeof rawDraw.deckId === 'string' ? rawDraw.deckId : currentCard.deckId,
        playerAId: typeof rawDraw.playerAId === 'string' ? rawDraw.playerAId : undefined,
        playerBId: typeof rawDraw.playerBId === 'string' ? rawDraw.playerBId : undefined,
        playerAName: rawDraw.playerAName,
        playerBName: rawDraw.playerBName,
        renderedText: rawDraw.renderedText,
        renderedSubtext:
          typeof rawDraw.renderedSubtext === 'string' ? rawDraw.renderedSubtext : undefined,
      };
    } else {
      // Legacy v1 migration: deterministically assign draw for current card
      let seed = 4242;
      const detRng = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const assigned = assignPlayersForCard(
        currentCard,
        players,
        playerBag,
        lastPrimaryPlayerId,
        secondaryAppearances,
        detRng,
        assignmentOptions(parsed.config as GameConfig, currentCard),
      );
      currentDraw = assigned.draw;
      playerBag = assigned.nextBag;
      lastPrimaryPlayerId = assigned.nextLastPrimaryPlayerId;
      secondaryAppearances = assigned.nextSecondaryAppearances;
    }
  }

  const timerState = sanitizeTimerState(parsed.timerState, currentCard);
  const finishedAt =
    typeof parsed.finishedAt === 'number'
      ? parsed.finishedAt
      : status === 'finished'
        ? (typeof parsed.updatedAt === 'number' ? parsed.updatedAt : (parsed.startedAt as number))
        : null;

  const customCards = Array.isArray(parsed.customCards)
    ? parsed.customCards.filter(isValidCardShape)
    : deckQueue.filter((c) => c.isCustom);

  const undoCheckpoint =
    isObject(parsed.undoCheckpoint) &&
    typeof parsed.undoCheckpoint.currentIndex === 'number' &&
    Array.isArray(parsed.undoCheckpoint.players)
      ? (parsed.undoCheckpoint as unknown as GameSession['undoCheckpoint'])
      : null;

  const session: GameSession = {
    schemaVersion: SESSION_SCHEMA_VERSION,
    id: parsed.id,
    startedAt: parsed.startedAt,
    finishedAt,
    updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : parsed.startedAt,
    status,
    config: parsed.config as GameConfig,
    players,
    playerBag,
    lastPrimaryPlayerId,
    secondaryAppearances,
    customCards,
    deckQueue,
    currentIndex,
    currentDraw,
    timerState,
    activeRules,
    bookmarkedCardIds,
    bookmarkedSnapshots,
    history,
    undoCheckpoint,
    turnDirection:
      parsed.turnDirection === 'counterclockwise' ? 'counterclockwise' : 'clockwise',
    ...((parsed.config as GameConfig).truthOrDareMode ? {
      choicePending: parsed.choicePending === true && (currentCard?.type === 'truth' || currentCard?.type === 'dare'),
      redrawUsed: parsed.redrawUsed === true,
    } : {}),
  };

  return { data: session, corrupted: false, migrated: isLegacyV1 };
}

export function serializeGameSession(session: GameSession): string {
  return JSON.stringify(session);
}

export function saveActiveSession(session: GameSession): StorageWriteResult {
  const storage = getLocalStorageSafe();
  if (!storage) {
    return { ok: false, error: 'storage_unavailable' };
  }
  try {
    storage.setItem(ACTIVE_SESSION_KEY, serializeGameSession(session));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.name : 'storage_write_failed',
    };
  }
}

export function loadActiveSession(): StorageLoadResult<GameSession> {
  const storage = getLocalStorageSafe();
  if (!storage) {
    return { data: null, corrupted: false, storageUnavailable: true };
  }
  try {
    const raw = storage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) {
      return { data: null, corrupted: false };
    }
    return deserializeGameSession(raw);
  } catch {
    return { data: null, corrupted: false, storageUnavailable: true };
  }
}

export function clearActiveSession(): StorageWriteResult {
  const storage = getLocalStorageSafe();
  if (!storage) {
    return { ok: false, error: 'storage_unavailable' };
  }
  try {
    storage.removeItem(ACTIVE_SESSION_KEY);
    return { ok: true };
  } catch {
    return { ok: false, error: 'storage_clear_failed' };
  }
}

export function saveLastRecapSession(session: GameSession): StorageWriteResult {
  const storage = getLocalStorageSafe();
  if (!storage) return { ok: false, error: 'storage_unavailable' };
  try {
    storage.setItem(LAST_RECAP_KEY, serializeGameSession(session));
    return { ok: true };
  } catch {
    return { ok: false, error: 'storage_write_failed' };
  }
}

export function loadLastRecapSession(): GameSession | null {
  const storage = getLocalStorageSafe();
  if (!storage) return null;
  try {
    const raw = storage.getItem(LAST_RECAP_KEY);
    if (!raw) return null;
    const res = deserializeGameSession(raw);
    return res.data;
  } catch {
    return null;
  }
}

export function saveRecentPlayers(names: readonly string[]): StorageWriteResult {
  const storage = getLocalStorageSafe();
  if (!storage) return { ok: false, error: 'storage_unavailable' };
  try {
    const cleaned = names.map((n) => n.trim()).filter(Boolean).slice(0, 20);
    storage.setItem(
      RECENT_PLAYERS_KEY,
      JSON.stringify({ schemaVersion: 1, names: cleaned, updatedAt: Date.now() }),
    );
    return { ok: true };
  } catch {
    return { ok: false, error: 'storage_write_failed' };
  }
}

export function loadRecentPlayers(): string[] {
  const storage = getLocalStorageSafe();
  if (!storage) return [];
  try {
    const raw = storage.getItem(RECENT_PLAYERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || !Array.isArray(parsed.names)) return [];
    return parsed.names.filter((n): n is string => typeof n === 'string' && n.trim().length > 0);
  } catch {
    return [];
  }
}

export function savePreferences(prefs: Omit<StoredPreferences, 'schemaVersion'>): StorageWriteResult {
  const storage = getLocalStorageSafe();
  if (!storage) return { ok: false, error: 'storage_unavailable' };
  try {
    const payload: StoredPreferences = { schemaVersion: 1, ...prefs };
    storage.setItem(PREFERENCES_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch {
    return { ok: false, error: 'storage_write_failed' };
  }
}

export function loadPreferences(): StoredPreferences | null {
  const storage = getLocalStorageSafe();
  if (!storage) return null;
  try {
    const raw = storage.getItem(PREFERENCES_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return null;
    if (
      typeof parsed.soundEnabled !== 'boolean' ||
      typeof parsed.vibrationEnabled !== 'boolean'
    ) {
      return null;
    }
    return {
      schemaVersion: 1,
      soundEnabled: parsed.soundEnabled,
      vibrationEnabled: parsed.vibrationEnabled,
      wakeLockPreferred:
        typeof parsed.wakeLockPreferred === 'boolean' ? parsed.wakeLockPreferred : true,
      lastConfig: isObject(parsed.lastConfig)
        ? (parsed.lastConfig as StoredPreferences['lastConfig'])
        : undefined,
    };
  } catch {
    return null;
  }
}
