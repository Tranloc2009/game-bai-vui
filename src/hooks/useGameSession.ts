import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type Card,
  type CardOutcome,
  type Deck,
  type GameConfig,
  type GameSession,
  type PlayerProfile,
  type SessionEventNotice,
  type TruthDareChoice,
} from '../types/game';
import { createGameSession, reduceGameSession, getAvailableChoiceTypes, canRedrawCurrentCard } from '../engine/sessionReducer';
import {
  ACTIVE_SESSION_KEY,
  clearActiveSession,
  deserializeGameSession,
  loadActiveSession,
  loadLastRecapSession,
  saveActiveSession,
  saveLastRecapSession,
} from '../storage/sessionStorage';

export interface UseGameSessionResult {
  session: GameSession | null;
  lastRecapSession: GameSession | null;
  hasResumableSession: boolean;
  storageWarning: string | null;
  multiTabConflict: boolean;
  notices: SessionEventNotice[];
  dismissNotice: (id: string) => void;
  clearNotices: () => void;
  startNewSession: (params: {
    config: GameConfig;
    allDecks: readonly Deck[];
    playerNames: readonly string[];
    playerProfiles?: readonly PlayerProfile[];
    customCards?: readonly Card[];
  }) => GameSession;
  discardActiveSession: () => void;
  reloadFromAnotherTab: () => void;
  dismissMultiTabConflict: () => void;
  startTimer: (expectedCardId: string) => boolean;
  expireTimer: (expectedCardId: string) => boolean;
  /** Current unseen choice types, and one optional same-type redraw. */
  availableChoiceTypes: TruthDareChoice[];
  canRedraw: boolean;
  chooseCard: (expectedCardId: string, expectedIndex: number, type: TruthDareChoice) => boolean;
  redrawCard: (expectedCardId: string, expectedIndex: number) => boolean;
  advanceCard: (params: {
    expectedCardId: string;
    expectedIndex: number;
    outcome: CardOutcome;
    votedPlayerId?: string;
    voteTie?: boolean;
    penaltyChoice?: string;
  }) => boolean;
  undoLast: () => boolean;
  toggleBookmark: (cardId: string) => void;
  endSessionEarly: () => void;
  updateSessionPrefs: (prefs: { soundEnabled?: boolean; vibrationEnabled?: boolean }) => void;
}

export function useGameSession(): UseGameSessionResult {
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [multiTabConflict, setMultiTabConflict] = useState<boolean>(false);
  const [notices, setNotices] = useState<SessionEventNotice[]>([]);

  const [session, setSession] = useState<GameSession | null>(() => {
    const loaded = loadActiveSession();
    if (loaded.storageUnavailable) {
      return null;
    }
    if (loaded.corrupted) {
      clearActiveSession();
      return null;
    }
    if (loaded.data && loaded.migrated) {
      saveActiveSession(loaded.data);
    }
    return loaded.data;
  });

  const [lastRecapSession, setLastRecapSession] = useState<GameSession | null>(() =>
    loadLastRecapSession(),
  );

  const sessionRef = useRef<GameSession | null>(session);
  sessionRef.current = session;

  const lastWrittenJsonRef = useRef<string | null>(null);

  const persistSession = useCallback((next: GameSession) => {
    const writeRes = saveActiveSession(next);
    if (!writeRes.ok) {
      setStorageWarning('Không lưu được ván trên thiết bị này — ván vẫn tiếp tục trong bộ nhớ tạm.');
    } else {
      setStorageWarning(null);
      try {
        lastWrittenJsonRef.current = JSON.stringify(next);
      } catch {
        // ignore
      }
    }
    if (next.status === 'finished') {
      saveLastRecapSession(next);
      setLastRecapSession(next);
    }
  }, []);

  // Multi-tab protection: detect external writes to card_party_active_session
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== ACTIVE_SESSION_KEY) return;
      if (event.newValue && event.newValue === lastWrittenJsonRef.current) return;
      setMultiTabConflict(true);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const pushNotices = useCallback((incoming: readonly SessionEventNotice[]) => {
    if (incoming.length === 0) return;
    setNotices((prev) => [...prev, ...incoming].slice(-4));
  }, []);

  const dismissNotice = useCallback((id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearNotices = useCallback(() => {
    setNotices([]);
  }, []);

  const startNewSession = useCallback(
    (params: {
      config: GameConfig;
      allDecks: readonly Deck[];
      playerNames: readonly string[];
      playerProfiles?: readonly PlayerProfile[];
      customCards?: readonly Card[];
    }): GameSession => {
      const created = createGameSession({
        config: params.config,
        allDecks: params.allDecks,
        playerNames: params.playerNames,
        playerProfiles: params.playerProfiles,
        customCards: params.customCards,
        now: Date.now(),
      });
      setSession(created);
      sessionRef.current = created;
      setNotices([]);
      setMultiTabConflict(false);
      persistSession(created);
      return created;
    },
    [persistSession],
  );

  const discardActiveSession = useCallback(() => {
    setSession(null);
    sessionRef.current = null;
    setNotices([]);
    setMultiTabConflict(false);
    clearActiveSession();
  }, []);

  const reloadFromAnotherTab = useCallback(() => {
    const loaded = loadActiveSession();
    if (loaded.data) {
      setSession(loaded.data);
      sessionRef.current = loaded.data;
    } else {
      setSession(null);
      sessionRef.current = null;
    }
    setMultiTabConflict(false);
  }, []);

  const dismissMultiTabConflict = useCallback(() => {
    setMultiTabConflict(false);
  }, []);

  const applyTransition = useCallback(
    (
      action: Parameters<typeof reduceGameSession>[1],
      shouldPersist = true,
    ): boolean => {
      const current = sessionRef.current;
      if (!current) return false;
      const result = reduceGameSession(current, action);
      if (result.notices.length > 0) {
        pushNotices(result.notices);
      }
      if (!result.didChange) return false;
      setSession(result.session);
      sessionRef.current = result.session;
      if (shouldPersist) {
        persistSession(result.session);
      }
      return true;
    },
    [persistSession, pushNotices],
  );

  const startTimer = useCallback(
    (expectedCardId: string) =>
      applyTransition({ type: 'START_TIMER', expectedCardId, now: Date.now() }, true),
    [applyTransition],
  );

  const expireTimer = useCallback(
    (expectedCardId: string) =>
      applyTransition({ type: 'EXPIRE_TIMER', expectedCardId, now: Date.now() }, true),
    [applyTransition],
  );

  const chooseCard = useCallback(
    (expectedCardId: string, expectedIndex: number, choice: TruthDareChoice) =>
      applyTransition({ type: 'CHOOSE_CARD', expectedCardId, expectedIndex, choice, now: Date.now() }, true),
    [applyTransition],
  );

  const redrawCard = useCallback(
    (expectedCardId: string, expectedIndex: number) =>
      applyTransition({ type: 'REDRAW_CARD', expectedCardId, expectedIndex, now: Date.now() }, true),
    [applyTransition],
  );

  const advanceCard = useCallback(
    (params: {
      expectedCardId: string;
      expectedIndex: number;
      outcome: CardOutcome;
      votedPlayerId?: string;
      voteTie?: boolean;
      penaltyChoice?: string;
    }) =>
      applyTransition(
        {
          type: 'ADVANCE_CARD',
          expectedCardId: params.expectedCardId,
          expectedIndex: params.expectedIndex,
          outcome: params.outcome,
          votedPlayerId: params.votedPlayerId,
          voteTie: params.voteTie,
          penaltyChoice: params.penaltyChoice,
          now: Date.now(),
        },
        true,
      ),
    [applyTransition],
  );

  const undoLast = useCallback(
    () => applyTransition({ type: 'UNDO_LAST', now: Date.now() }, true),
    [applyTransition],
  );

  const toggleBookmark = useCallback(
    (cardId: string) => {
      applyTransition({ type: 'TOGGLE_BOOKMARK', cardId, now: Date.now() }, true);
    },
    [applyTransition],
  );

  const endSessionEarly = useCallback(() => {
    applyTransition({ type: 'END_SESSION_EARLY', now: Date.now() }, true);
  }, [applyTransition]);

  const updateSessionPrefs = useCallback(
    (prefs: { soundEnabled?: boolean; vibrationEnabled?: boolean }) => {
      applyTransition(
        {
          type: 'UPDATE_CONFIG_PREFS',
          soundEnabled: prefs.soundEnabled,
          vibrationEnabled: prefs.vibrationEnabled,
          now: Date.now(),
        },
        true,
      );
    },
    [applyTransition],
  );

  const hasResumableSession = Boolean(
    session &&
      session.status === 'playing' &&
      session.currentIndex < session.deckQueue.length,
  );

  // Guard helper exported implicitly via deserializeGameSession import
  void deserializeGameSession;

  return {
    session,
    lastRecapSession,
    hasResumableSession,
    storageWarning,
    multiTabConflict,
    notices,
    dismissNotice,
    clearNotices,
    startNewSession,
    discardActiveSession,
    reloadFromAnotherTab,
    dismissMultiTabConflict,
    startTimer,
    expireTimer,
    chooseCard,
    redrawCard,
    availableChoiceTypes: getAvailableChoiceTypes(session),
    canRedraw: canRedrawCurrentCard(session),
    advanceCard,
    undoLast,
    toggleBookmark,
    endSessionEarly,
    updateSessionPrefs,
  };
}
