import {
  SESSION_SCHEMA_VERSION,
  type ActiveRule,
  type Card,
  type CardOutcome,
  type CurrentDraw,
  type Deck,
  type GameConfig,
  type GameSession,
  type HistoryEntry,
  type Player,
  type RngFn,
  type SessionEventNotice,
  type TimerState,
  type UndoCheckpoint,
} from '../types/game';
import { advanceActiveRules } from './activeRules';
import { buildDeck } from './deckBuilder';
import { assignPlayersForCard, createPlayerBag } from './playerBag';

export const VOTE_COUNTDOWN_MS = 3200; // 3 (1000ms) -> 2 (1000ms) -> 1 (1000ms) -> reveal burst (200ms)
export const DEFAULT_SPEED_TIMER_SEC = 5;

export function generateSafeId(prefix: string, rng: RngFn = Math.random): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  const part = Math.floor(rng() * 1e9).toString(36);
  return `${prefix}_${Date.now().toString(36)}_${part}`;
}

export function createInitialTimerState(card: Card | undefined): TimerState {
  if (!card) {
    return { cardId: '', kind: 'none', phase: 'readyForOutcome' };
  }
  if (card.type === 'speed') {
    const sec = card.timerSec && card.timerSec > 0 ? card.timerSec : DEFAULT_SPEED_TIMER_SEC;
    return {
      cardId: card.id,
      kind: 'speed',
      phase: card.hideUntilStart === false ? 'readyForOutcome' : 'ready',
      durationMs: sec * 1000,
    };
  }
  if (card.type === 'vote') {
    return {
      cardId: card.id,
      kind: 'vote',
      phase: 'ready',
      durationMs: VOTE_COUNTDOWN_MS,
    };
  }
  return {
    cardId: card.id,
    kind: 'none',
    phase: 'readyForOutcome',
  };
}

function clonePlayers(players: readonly Player[]): Player[] {
  return players.map((p) => ({ ...p }));
}

function cloneRules(rules: readonly ActiveRule[]): ActiveRule[] {
  return rules.map((r) => ({ ...r }));
}

function cloneDraw(draw: CurrentDraw | null): CurrentDraw | null {
  return draw ? { ...draw } : null;
}

function cloneHistory(history: readonly HistoryEntry[]): HistoryEntry[] {
  return history.map((h) => ({ ...h }));
}

export function createGameSession(params: {
  config: GameConfig;
  allDecks: readonly Deck[];
  playerNames: readonly string[];
  customCards?: readonly Card[];
  now?: number;
  rng?: RngFn;
}): GameSession {
  const now = params.now ?? Date.now();
  const rng = params.rng ?? Math.random;
  const customCards = (params.customCards ?? []).map((c) => ({ ...c }));

  const built = buildDeck(params.config, params.allDecks, customCards, rng);
  if (built.queue.length === 0) {
    throw new Error('Cannot create an empty game session with 0 eligible cards.');
  }

  const players: Player[] = params.playerNames.map((name) => ({
    id: generateSafeId('pl', rng),
    name,
    completedCount: 0,
    penaltyCount: 0,
    skipCount: 0,
    votedCount: 0,
    turnsCount: 0,
  }));

  const initialBag = createPlayerBag(players, null, rng);
  const firstCard = built.queue[0]!;
  const assigned = assignPlayersForCard(firstCard, players, initialBag, null, {}, rng);

  // Increment turnsCount ONLY for primary player A when assigned on initial draw?
  // Wait: turnsCount should reflect turns actually played/assigned. Let's count turnsCount
  // when a card turn is committed (advance) so Undo cleanly reverses it and unfinished final cards
  // when ending early don't inflate player turn counters!
  // Let's verify: Section 3.4: "End game giữa chừng: hoàn thành ván với lịch sử thực tế, không đếm card hiện tại nếu chưa submit outcome."
  // Counting turnsCount on advance guarantees 100% consistency with history and Undo!

  return {
    schemaVersion: SESSION_SCHEMA_VERSION,
    id: generateSafeId('sess', rng),
    startedAt: now,
    finishedAt: null,
    updatedAt: now,
    status: 'playing',
    config: {
      ...params.config,
      selectedDeckIds: [...params.config.selectedDeckIds],
      heatLevels: [...params.config.heatLevels],
    },
    players,
    playerBag: assigned.nextBag,
    lastPrimaryPlayerId: assigned.nextLastPrimaryPlayerId,
    secondaryAppearances: assigned.nextSecondaryAppearances,
    customCards,
    deckQueue: built.queue,
    currentIndex: 0,
    currentDraw: assigned.draw,
    timerState: createInitialTimerState(firstCard),
    activeRules: [],
    bookmarkedCardIds: [],
    bookmarkedSnapshots: {},
    history: [],
    undoCheckpoint: null,
    turnDirection: 'clockwise',
  };
}

export type SessionAction =
  | {
      type: 'START_TIMER';
      expectedCardId: string;
      now: number;
    }
  | {
      type: 'EXPIRE_TIMER';
      expectedCardId: string;
      now: number;
    }
  | {
      type: 'ADVANCE_CARD';
      expectedCardId: string;
      expectedIndex: number;
      outcome: CardOutcome;
      votedPlayerId?: string;
      voteTie?: boolean;
      penaltyChoice?: string;
      now: number;
    }
  | {
      type: 'UNDO_LAST';
      now: number;
    }
  | {
      type: 'TOGGLE_BOOKMARK';
      cardId: string;
      now: number;
    }
  | {
      type: 'END_SESSION_EARLY';
      now: number;
    }
  | {
      type: 'UPDATE_CONFIG_PREFS';
      soundEnabled?: boolean;
      vibrationEnabled?: boolean;
      now: number;
    };

export interface SessionTransitionOutput {
  session: GameSession;
  notices: SessionEventNotice[];
  didChange: boolean;
}

function makeNotice(
  kind: SessionEventNotice['kind'],
  message: string,
  now: number,
  salt: string,
): SessionEventNotice {
  return {
    id: `${kind}_${now}_${salt}`,
    kind,
    message,
  };
}

/**
 * Pure session state machine reducer.
 * Every transition enforces strict cardId/index/phase guards so double-taps, swipe+click races,
 * stale timer callbacks, or repeated events can NEVER corrupt state or double-record history.
 */
export function reduceGameSession(
  session: GameSession,
  action: SessionAction,
  rng: RngFn = Math.random,
): SessionTransitionOutput {
  switch (action.type) {
    case 'UPDATE_CONFIG_PREFS': {
      const nextSound = action.soundEnabled ?? session.config.soundEnabled;
      const nextVib = action.vibrationEnabled ?? session.config.vibrationEnabled;
      if (
        nextSound === session.config.soundEnabled &&
        nextVib === session.config.vibrationEnabled
      ) {
        return { session, notices: [], didChange: false };
      }
      // Strictly preserves currentDraw, playerBag, timerState, index — zero re-randomization!
      return {
        session: {
          ...session,
          updatedAt: action.now,
          config: {
            ...session.config,
            soundEnabled: nextSound,
            vibrationEnabled: nextVib,
          },
        },
        notices: [],
        didChange: true,
      };
    }

    case 'TOGGLE_BOOKMARK': {
      const card = session.deckQueue.find((c) => c.id === action.cardId);
      if (!card) {
        return { session, notices: [], didChange: false };
      }
      const exists = session.bookmarkedCardIds.includes(action.cardId);
      if (exists) {
        const nextIds = session.bookmarkedCardIds.filter((id) => id !== action.cardId);
        const nextSnapshots = { ...session.bookmarkedSnapshots };
        delete nextSnapshots[action.cardId];
        return {
          session: {
            ...session,
            updatedAt: action.now,
            bookmarkedCardIds: nextIds,
            bookmarkedSnapshots: nextSnapshots,
          },
          notices: [],
          didChange: true,
        };
      }

      // Preserve exact rendered text from currentDraw (or history if bookmarked later)
      const matchingCurrent =
        session.currentDraw && session.currentDraw.cardId === action.cardId
          ? session.currentDraw
          : null;
      const matchingHistory = session.history.find((h) => h.cardId === action.cardId);
      const renderedText =
        matchingCurrent?.renderedText ?? matchingHistory?.renderedText ?? card.text;
      const renderedSubtext = matchingCurrent?.renderedSubtext ?? card.subtext;

      return {
        session: {
          ...session,
          updatedAt: action.now,
          bookmarkedCardIds: [...session.bookmarkedCardIds, action.cardId],
          bookmarkedSnapshots: {
            ...session.bookmarkedSnapshots,
            [action.cardId]: {
              cardId: card.id,
              deckId: card.deckId,
              type: card.type,
              level: card.level,
              renderedText,
              renderedSubtext,
              bookmarkedAt: action.now,
            },
          },
        },
        notices: [],
        didChange: true,
      };
    }

    case 'START_TIMER': {
      if (session.status !== 'playing') {
        return { session, notices: [], didChange: false };
      }
      const currentCard = session.deckQueue[session.currentIndex];
      if (!currentCard || currentCard.id !== action.expectedCardId) {
        return { session, notices: [], didChange: false };
      }
      if (session.timerState.cardId !== currentCard.id) {
        return { session, notices: [], didChange: false };
      }
      // Guard: only start once from 'ready' phase (prevents double-tap restart on speed/vote)
      if (session.timerState.phase !== 'ready') {
        return { session, notices: [], didChange: false };
      }
      if (session.timerState.kind !== 'speed' && session.timerState.kind !== 'vote') {
        return { session, notices: [], didChange: false };
      }

      const durationMs =
        session.timerState.durationMs ??
        (session.timerState.kind === 'speed'
          ? (currentCard.timerSec ?? DEFAULT_SPEED_TIMER_SEC) * 1000
          : VOTE_COUNTDOWN_MS);

      return {
        session: {
          ...session,
          updatedAt: action.now,
          timerState: {
            ...session.timerState,
            phase: 'running',
            startedAt: action.now,
            deadline: action.now + durationMs,
            durationMs,
          },
        },
        notices: [],
        didChange: true,
      };
    }

    case 'EXPIRE_TIMER': {
      if (session.status !== 'playing') {
        return { session, notices: [], didChange: false };
      }
      if (
        session.timerState.cardId !== action.expectedCardId ||
        session.timerState.phase !== 'running'
      ) {
        return { session, notices: [], didChange: false };
      }
      // Resolve timer without auto-advancing so players can see result and pick outcome
      return {
        session: {
          ...session,
          updatedAt: action.now,
          timerState: {
            ...session.timerState,
            phase: 'resolved',
          },
        },
        notices: [],
        didChange: true,
      };
    }

    case 'ADVANCE_CARD': {
      if (session.status !== 'playing') {
        return { session, notices: [], didChange: false };
      }
      const currentCard = session.deckQueue[session.currentIndex];
      if (
        !currentCard ||
        !session.currentDraw ||
        currentCard.id !== action.expectedCardId ||
        session.currentIndex !== action.expectedIndex
      ) {
        // Idempotency guard: ignore stale/duplicate advance events
        return { session, notices: [], didChange: false };
      }

      // Guard: Speed / Vote must finish countdown if running, UNLESS explicitly skipping
      if (
        (session.timerState.kind === 'speed' || session.timerState.kind === 'vote') &&
        session.timerState.phase === 'running' &&
        action.outcome !== 'skip'
      ) {
        return { session, notices: [], didChange: false };
      }

      // Guard: Speed card must be started & finished before submitting 'done' or 'penalty'
      if (
        session.timerState.kind === 'speed' &&
        session.timerState.phase === 'ready' &&
        action.outcome !== 'skip'
      ) {
        return { session, notices: [], didChange: false };
      }

      // Guard: Prevent duplicate history record for same cardId
      if (session.history.some((h) => h.cardId === currentCard.id)) {
        return { session, notices: [], didChange: false };
      }

      // Save full reversible checkpoint for 1-step Undo BEFORE mutating anything.
      // If skipping a speed/vote card while timer was running, normalize checkpoint phase to 'resolved'
      // only if already revealed; if speed was skipped while 'ready', keep 'ready' (never accidentally reveal!).
      const checkpointTimerState: TimerState =
        session.timerState.phase === 'running'
          ? { ...session.timerState, phase: 'resolved' }
          : { ...session.timerState };

      const undoCheckpoint: UndoCheckpoint = {
        currentIndex: session.currentIndex,
        currentDraw: cloneDraw(session.currentDraw),
        playerBag: session.playerBag.slice(),
        lastPrimaryPlayerId: session.lastPrimaryPlayerId,
        secondaryAppearances: { ...session.secondaryAppearances },
        players: clonePlayers(session.players),
        activeRules: cloneRules(session.activeRules),
        history: cloneHistory(session.history),
        timerState: checkpointTimerState,
        status: session.status,
        finishedAt: session.finishedAt,
        turnDirection: session.turnDirection,
      };

      // Update player stats cleanly
      const nextPlayers = clonePlayers(session.players);
      const primaryPlayer = session.currentDraw.playerAId
        ? nextPlayers.find((p) => p.id === session.currentDraw!.playerAId)
        : undefined;

      if (primaryPlayer) {
        primaryPlayer.turnsCount += 1;
        if (action.outcome === 'done') {
          // Only increment completedCount for challenge/speed cards, not passive truth/rule/action
          if (currentCard.type === 'dare' || currentCard.type === 'speed') {
            primaryPlayer.completedCount += 1;
          }
        } else if (action.outcome === 'penalty') {
          primaryPlayer.penaltyCount += 1;
        } else if (action.outcome === 'skip') {
          primaryPlayer.skipCount += 1;
        }
      }

      // Vote tally (only when a valid player is chosen and NOT a tie)
      let validVotedPlayerId: string | undefined;
      if (action.outcome === 'voted' && action.votedPlayerId && !action.voteTie) {
        const votedPlayer = nextPlayers.find((p) => p.id === action.votedPlayerId);
        if (votedPlayer) {
          votedPlayer.votedCount += 1;
          validVotedPlayerId = votedPlayer.id;
        }
      }

      // Advance active rules lifecycle
      const ruleTransition = advanceActiveRules(
        session.activeRules,
        currentCard,
        session.currentDraw.renderedText,
        action.outcome,
      );

      const notices: SessionEventNotice[] = [];
      for (const expired of ruleTransition.expiredRules) {
        notices.push(
          makeNotice(
            'rule_expired',
            `Luật ngầm đã hết hiệu lực: "${expired.text.slice(0, 48)}${expired.text.length > 48 ? '…' : ''}"`,
            action.now,
            expired.cardId,
          ),
        );
      }
      if (ruleTransition.replacedRule) {
        notices.push(
          makeNotice(
            'rule_replaced',
            'Luật cũ nhất đã được thay thế (tối đa 2 luật song song).',
            action.now,
            ruleTransition.replacedRule.cardId,
          ),
        );
      }
      if (ruleTransition.activatedRule) {
        notices.push(
          makeNotice(
            'rule_activated',
            `Đã kích hoạt Luật ngầm (${ruleTransition.activatedRule.remainingTurns} lượt).`,
            action.now,
            ruleTransition.activatedRule.cardId,
          ),
        );
      }

      // Handle explicit turn-direction reversal action
      let nextDirection = session.turnDirection;
      if (
        currentCard.type === 'action' &&
        currentCard.actionEffect === 'reverse_direction' &&
        action.outcome !== 'skip'
      ) {
        nextDirection =
          session.turnDirection === 'clockwise' ? 'counterclockwise' : 'clockwise';
        notices.push(
          makeNotice(
            'direction_reversed',
            nextDirection === 'counterclockwise'
              ? 'Đã đổi chiều vòng bàn sang ngược chiều kim đồng hồ!'
              : 'Đã đổi chiều vòng bàn về xuôi chiều kim đồng hồ!',
            action.now,
            currentCard.id,
          ),
        );
      }

      // Push immutable history entry
      const entry: HistoryEntry = {
        cardId: currentCard.id,
        deckId: currentCard.deckId,
        cardType: currentCard.type,
        renderedText: session.currentDraw.renderedText,
        playerAId: session.currentDraw.playerAId,
        playerBId: session.currentDraw.playerBId,
        outcome: action.outcome,
        votedPlayerId: validVotedPlayerId,
        voteTie: action.voteTie,
        penaltyChoice: action.penaltyChoice,
        timestamp: action.now,
      };
      const nextHistory = [...session.history, entry];

      const nextIndex = session.currentIndex + 1;
      const isFinished = nextIndex >= session.deckQueue.length;

      if (isFinished) {
        return {
          session: {
            ...session,
            updatedAt: action.now,
            status: 'finished',
            finishedAt: action.now,
            players: nextPlayers,
            activeRules: ruleTransition.nextRules,
            history: nextHistory,
            currentIndex: session.deckQueue.length,
            currentDraw: null,
            timerState: { cardId: '', kind: 'none', phase: 'readyForOutcome' },
            undoCheckpoint,
            turnDirection: nextDirection,
          },
          notices,
          didChange: true,
        };
      }

      // Draw & freeze assignment for the next card
      const nextCard = session.deckQueue[nextIndex]!;
      const nextAssigned = assignPlayersForCard(
        nextCard,
        nextPlayers,
        session.playerBag,
        session.lastPrimaryPlayerId,
        session.secondaryAppearances,
        rng,
      );

      return {
        session: {
          ...session,
          updatedAt: action.now,
          players: nextPlayers,
          playerBag: nextAssigned.nextBag,
          lastPrimaryPlayerId: nextAssigned.nextLastPrimaryPlayerId,
          secondaryAppearances: nextAssigned.nextSecondaryAppearances,
          activeRules: ruleTransition.nextRules,
          history: nextHistory,
          currentIndex: nextIndex,
          currentDraw: nextAssigned.draw,
          timerState: createInitialTimerState(nextCard),
          undoCheckpoint,
          turnDirection: nextDirection,
        },
        notices,
        didChange: true,
      };
    }

    case 'UNDO_LAST': {
      if (!session.undoCheckpoint) {
        return { session, notices: [], didChange: false };
      }
      // Block Undo while a timer/countdown is actively running
      if (session.timerState.phase === 'running') {
        return {
          session,
          notices: [
            makeNotice(
              'warning',
              'Đang đếm giờ — chờ hết giờ hoặc bỏ qua trước khi quay lại.',
              action.now,
              'undo_blocked',
            ),
          ],
          didChange: false,
        };
      }

      const cp = session.undoCheckpoint;
      // Preserve independent bookmarks untouched!
      return {
        session: {
          ...session,
          updatedAt: action.now,
          status: cp.status,
          finishedAt: cp.finishedAt,
          currentIndex: cp.currentIndex,
          currentDraw: cloneDraw(cp.currentDraw),
          playerBag: cp.playerBag.slice(),
          lastPrimaryPlayerId: cp.lastPrimaryPlayerId,
          secondaryAppearances: { ...cp.secondaryAppearances },
          players: clonePlayers(cp.players),
          activeRules: cloneRules(cp.activeRules),
          history: cloneHistory(cp.history),
          timerState: { ...cp.timerState },
          turnDirection: cp.turnDirection,
          // Strictly 1-step undo: lock until next advance
          undoCheckpoint: null,
        },
        notices: [
          makeNotice('info', 'Đã quay lại đúng lá trước đó.', action.now, 'undo_ok'),
        ],
        didChange: true,
      };
    }

    case 'END_SESSION_EARLY': {
      if (session.status === 'finished') {
        return { session, notices: [], didChange: false };
      }
      // Do NOT add current unsubmitted card to history!
      return {
        session: {
          ...session,
          updatedAt: action.now,
          status: 'finished',
          finishedAt: action.now,
          timerState:
            session.timerState.phase === 'running'
              ? { ...session.timerState, phase: 'resolved' }
              : session.timerState,
          undoCheckpoint: null,
        },
        notices: [],
        didChange: true,
      };
    }
  }
}
