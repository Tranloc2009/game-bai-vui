import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  LogOut,
  Play,
  Pointer,
  SkipForward,
  Smile,
  Sun,
  SunDim,
  Undo2,
  Vibrate,
  Volume2,
  VolumeX,
  Zap,
  Shuffle,
} from 'lucide-react';
import {
  HARMLESS_FUN_PENALTIES,
  type CardOutcome,
  type Deck,
  type GameSession,
  type SessionEventNotice,
} from '../types/game';
import { useCountdown } from '../hooks/useCountdown';
import type { SoundEffectsApi } from '../hooks/useSoundEffects';
import type { WakeLockState } from '../hooks/useWakeLock';
import { ActiveRulesBar } from '../components/ActiveRulesBar';
import { CardView } from '../components/CardView';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CountdownOverlay } from '../components/CountdownOverlay';
import { TurnPicker } from '../components/TurnPicker';

export interface TableScreenProps {
  session: GameSession;
  allDecks: readonly Deck[];
  notices: readonly SessionEventNotice[];
  storageWarning: string | null;
  sound: SoundEffectsApi;
  wakeLock: WakeLockState;
  onDismissNotice: (id: string) => void;
  onStartTimer: (cardId: string) => boolean;
  onExpireTimer: (cardId: string) => boolean;
  onAdvanceCard: (params: {
    expectedCardId: string;
    expectedIndex: number;
    outcome: CardOutcome;
    votedPlayerId?: string;
    voteTie?: boolean;
    penaltyChoice?: string;
  }) => boolean;
  onUndoLast: () => boolean;
  onChooseCard: (expectedCardId: string, expectedIndex: number, type: 'truth' | 'dare') => boolean;
  availableChoiceTypes: readonly ('truth' | 'dare')[];
  onRedrawCard: (expectedCardId: string, expectedIndex: number) => boolean;
  canRedraw: boolean;
  onToggleBookmark: (cardId: string) => void;
  onToggleSound: () => void;
  onToggleVibration: () => void;
  onPauseToLobby: () => void;
  onEndSessionEarly: () => void;
}

export function TableScreen({
  session,
  allDecks,
  notices,
  storageWarning,
  sound,
  wakeLock,
  onDismissNotice,
  onStartTimer,
  onExpireTimer,
  onAdvanceCard,
  onUndoLast,
  onChooseCard,
  availableChoiceTypes,
  onRedrawCard,
  canRedraw,
  onToggleBookmark,
  onToggleSound,
  onToggleVibration,
  onPauseToLobby,
  onEndSessionEarly,
}: TableScreenProps) {
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [penaltyDialogOpen, setPenaltyDialogOpen] = useState(false);

  // Brief transition lock prevents accidental double-tap / swipe+click bursts across rapid interactions
  const transitionLockUntilRef = useRef<number>(0);

  const currentCard = session.deckQueue[session.currentIndex];
  const currentDraw = session.currentDraw;
  const isChoicePending = Boolean(session.choicePending);

  const deckMap = useMemo(() => new Map(allDecks.map((d) => [d.id, d])), [allDecks]);
  const currentDeck = currentCard ? deckMap.get(currentCard.deckId) : undefined;

  const isTimerRunning = session.timerState.phase === 'running';
  const isVoteOverlayOpen =
    currentCard?.type === 'vote' && session.timerState.phase === 'running';

  const handleTimerTick = useCallback(
    (wholeSec: number) => {
      sound.playCountdownBeep(wholeSec <= 1);
    },
    [sound],
  );

  const handleTimerExpire = useCallback(
    (cardId: string) => {
      const changed = onExpireTimer(cardId);
      if (changed) {
        sound.playFinishChime();
        sound.vibrateFinish();
      }
    },
    [onExpireTimer, sound],
  );

  const countdown = useCountdown({
    timerState: session.timerState,
    onTickSecond: handleTimerTick,
    onExpire: handleTimerExpire,
  });

  // Auto-dismiss transient info/rule toasts after 3.8s
  useEffect(() => {
    if (notices.length === 0) return;
    const latest = notices[notices.length - 1]!;
    const timer = window.setTimeout(() => {
      onDismissNotice(latest.id);
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [notices, onDismissNotice]);

  const tryAdvance = useCallback(
    (
      outcome: CardOutcome,
      extra?: { votedPlayerId?: string; voteTie?: boolean; penaltyChoice?: string },
    ) => {
      if (!currentCard) return;
      const now = Date.now();
      if (now < transitionLockUntilRef.current) return;

      sound.unlockAudio();
      const changed = onAdvanceCard({
        expectedCardId: currentCard.id,
        expectedIndex: session.currentIndex,
        outcome,
        votedPlayerId: extra?.votedPlayerId,
        voteTie: extra?.voteTie,
        penaltyChoice: extra?.penaltyChoice,
      });
      if (changed) {
        transitionLockUntilRef.current = now + 220;
        sound.playCardFlip();
        sound.vibrateShort();
      }
    },
    [currentCard, session.currentIndex, onAdvanceCard, sound],
  );

  const handleStartTimerClick = useCallback(() => {
    if (!currentCard) return;
    sound.unlockAudio();
    const changed = onStartTimer(currentCard.id);
    if (changed) {
      sound.playSoftClick();
      sound.vibrateShort();
    }
  }, [currentCard, onStartTimer, sound]);

  const handleUndoClick = useCallback(() => {
    sound.unlockAudio();
    const changed = onUndoLast();
    if (changed) {
      sound.playSoftClick();
    }
  }, [onUndoLast, sound]);

  // Safe scoped keyboard support: Space/Enter advances ONLY when no dialog/input is open and timer isn't mid-run
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (exitDialogOpen || penaltyDialogOpen || isChoicePending) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') {
        return;
      }
      if (e.key !== ' ' && e.key !== 'Enter') return;
      if (!currentCard) return;

      e.preventDefault();
      if (currentCard.type === 'speed' && session.timerState.phase === 'ready') {
        handleStartTimerClick();
      } else if (currentCard.type === 'vote' && session.timerState.phase === 'ready') {
        handleStartTimerClick();
      } else if (session.timerState.phase !== 'running') {
        if (currentCard.type === 'vote') {
          tryAdvance('voted', { voteTie: true });
        } else {
          tryAdvance('done');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentCard,
    exitDialogOpen,
    penaltyDialogOpen,
    isChoicePending,
    session.timerState.phase,
    handleStartTimerClick,
    tryAdvance,
  ]);

  if (!currentCard || !currentDraw) {
    return null;
  }

  const isBookmarked = session.bookmarkedCardIds.includes(currentCard.id);
  const canUndo = Boolean(session.undoCheckpoint) && !isTimerRunning;
  const remainingAfterCurrent = Math.max(0, session.deckQueue.length - session.currentIndex - 1);

  const wakeLockLabel = !wakeLock.isSupported
    ? 'Giữ sáng màn hình không khả dụng trên trình duyệt này'
    : wakeLock.isActive
      ? 'Đang giữ sáng màn hình (bấm để tắt)'
      : wakeLock.isRequested && wakeLock.errorReason
        ? `Giữ sáng chưa kích hoạt: ${wakeLock.errorReason}`
        : 'Bật giữ sáng màn hình';

  return (
    <div className="party-table table-stage-height relative flex flex-col overflow-hidden">
      {/* Compact Top Bar */}
      <header className="party-table-header mx-auto flex w-full max-w-xl shrink-0 items-center justify-between gap-2 px-4 pt-3 pb-2 safe-top">
        <button
          type="button"
          onClick={() => setExitDialogOpen(true)}
          aria-label="Thoát hoặc kết thúc ván"
          data-testid="table-exit-btn"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/12 bg-white/6 text-slate-200 transition hover:bg-white/12 hover:text-white"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2">
          <span
            data-testid="table-progress"
            className="rounded-full border border-white/12 bg-white/8 px-3.5 py-1.5 text-sm font-extrabold tabular-nums text-white"
          >
            {session.currentIndex + 1} / {session.deckQueue.length}
          </span>
          {session.turnDirection === 'counterclockwise' && (
            <span
              title="Vòng bàn đang đi ngược chiều"
              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-200"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              Ngược chiều
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              onToggleSound();
            }}
            aria-label={session.config.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            aria-pressed={session.config.soundEnabled}
            data-testid="toggle-sound-btn"
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
              session.config.soundEnabled
                ? 'border-white/15 bg-white/10 text-white'
                : 'border-white/8 bg-white/4 text-slate-400'
            }`}
          >
            {session.config.soundEnabled ? (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleVibration}
            aria-label={session.config.vibrationEnabled ? 'Tắt rung phản hồi' : 'Bật rung phản hồi'}
            aria-pressed={session.config.vibrationEnabled}
            data-testid="toggle-vibration-btn"
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
              session.config.vibrationEnabled
                ? 'border-white/15 bg-white/10 text-white'
                : 'border-white/8 bg-white/4 text-slate-400'
            }`}
          >
            <Vibrate className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={wakeLock.toggle}
            disabled={!wakeLock.isSupported}
            aria-label={wakeLockLabel}
            aria-pressed={wakeLock.isActive}
            title={wakeLockLabel}
            data-testid="toggle-wakelock-btn"
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
              wakeLock.isActive
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                : 'border-white/8 bg-white/4 text-slate-400 disabled:opacity-45'
            }`}
          >
            {wakeLock.isActive ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <SunDim className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Pinned Active Rules Banner (max 2, zero space when empty) */}
      <ActiveRulesBar rules={session.activeRules} />

      {/* Transient Event / Storage Warning Toast Strip */}
      {(storageWarning || notices.length > 0) && (
        <div
          aria-live="polite"
          className="pointer-events-none mx-auto flex w-full max-w-xl flex-col gap-1 px-4 pt-1"
        >
          {storageWarning && (
            <div className="rounded-xl border border-amber-400/35 bg-amber-950/85 px-3 py-1.5 text-center text-xs font-semibold text-amber-200">
              {storageWarning}
            </div>
          )}
          {notices.slice(-1).map((n) => (
            <div
              key={n.id}
              data-testid="table-notice-toast"
              className="rounded-xl border border-white/15 bg-zinc-900/95 px-3 py-1.5 text-center text-xs font-semibold text-slate-100 shadow-lg"
            >
              {n.message}
            </div>
          ))}
        </div>
      )}

      {/* Center 3D Card Stage */}
      <main className="party-table-main flex min-h-0 flex-1 flex-col justify-center">
        {isChoicePending ? <TurnPicker key={`${session.id}-${session.currentIndex}`} players={session.players} playerAId={currentDraw.playerAId} playerAName={currentDraw.playerAName} availableChoices={availableChoiceTypes} onChoose={(type) => {
          sound.unlockAudio();
          if (onChooseCard(currentCard.id, session.currentIndex, type)) { sound.playCardFlip(); sound.vibrateShort(); }
        }}/>
        : <CardView
          card={currentCard}
          draw={currentDraw}
          deck={currentDeck}
          timerState={session.timerState}
          countdown={countdown}
          isBookmarked={isBookmarked}
          remainingCardsAfterCurrent={remainingAfterCurrent}
          players={session.players}
          onToggleBookmark={() => {
            sound.unlockAudio();
            sound.playSoftClick();
            onToggleBookmark(currentCard.id);
          }}
          onSwipeSkip={() => tryAdvance('skip')}
          onVoteSelectPlayer={(playerId) => tryAdvance('voted', { votedPlayerId: playerId })}
          onVoteTieOrSkipScore={() => tryAdvance('voted', { voteTie: true })}
          disableSwipe={exitDialogOpen || penaltyDialogOpen || isVoteOverlayOpen}
        />}
      </main>

      {/* Bottom One-Handed Controls */}
      <footer className="mx-auto w-full max-w-xl shrink-0 space-y-2.5 px-4 pt-2 pb-3 safe-bottom">
        {/* Primary Type-Specific Action Row */}
        {!isChoicePending && <div className="flex gap-2.5">
          {currentCard.type === 'dare' && (
            <>
              <button
                type="button"
                onClick={() => setPenaltyDialogOpen(true)}
                data-testid="action-penalty-btn"
                className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm font-bold text-rose-100 transition hover:bg-rose-500/25 active:scale-[0.98]"
              >
                <Smile className="h-5 w-5 text-rose-300" aria-hidden="true" />
                Chọn phạt vui
              </button>
              <button
                type="button"
                onClick={() => tryAdvance('done')}
                data-testid="action-done-btn"
                className="inline-flex min-h-[54px] flex-[1.3] items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200 active:scale-[0.98]"
              >
                <Check className="h-5 w-5 stroke-[2.75]" aria-hidden="true" />
                Đã làm
              </button>
            </>
          )}

          {currentCard.type === 'vote' &&
            (session.timerState.phase === 'ready' ? (
              <button
                type="button"
                onClick={handleStartTimerClick}
                data-testid="vote-start-btn"
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300 active:scale-[0.98]"
              >
                <Pointer className="h-5 w-5" aria-hidden="true" />
                3 – 2 – 1 Chỉ tay!
              </button>
            ) : (
              <button
                type="button"
                disabled={isTimerRunning}
                onClick={() => tryAdvance('voted', { voteTie: true })}
                data-testid="vote-next-btn"
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200 disabled:bg-zinc-700 disabled:text-zinc-400"
              >
                {session.players.length > 0 ? 'Không ghi điểm • Lá tiếp theo' : 'Lá tiếp theo'}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ))}

          {currentCard.type === 'speed' &&
            (session.timerState.phase === 'ready' ? (
              <button
                type="button"
                onClick={handleStartTimerClick}
                data-testid="speed-start-button"
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 active:scale-[0.98]"
              >
                <Play className="h-5 w-5 fill-zinc-950" aria-hidden="true" />
                Sẵn sàng — Bắt đầu {currentCard.timerSec ?? 5}s
              </button>
            ) : session.timerState.phase === 'running' ? (
              <button
                type="button"
                disabled
                data-testid="speed-running-wait-btn"
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border border-cyan-400/35 bg-cyan-500/15 px-5 py-3 text-sm font-bold text-cyan-200"
              >
                Đang đếm ngược {(countdown.remainingMs / 1000).toFixed(1)}s…
              </button>
            ) : (
              <button
                type="button"
                onClick={() => tryAdvance('done')}
                data-testid="speed-done-btn"
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200 active:scale-[0.98]"
              >
                <Check className="h-5 w-5 stroke-[2.75]" aria-hidden="true" />
                Đã hoàn thành kịp giờ
              </button>
            ))}

          {currentCard.type === 'truth' && (
            <>
              <button type="button" onClick={() => setPenaltyDialogOpen(true)} data-testid="truth-penalty-btn" className="party-penalty-button"><Smile size={19}/> Phạt vui</button>
            <button
              type="button"
              onClick={() => tryAdvance('done')}
              data-testid="truth-next-btn"
              className="inline-flex min-h-[54px] flex-[1.3] items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200 active:scale-[0.98]"
            >
              Đã trả lời
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
            </>
          )}

          {currentCard.type === 'rule' && (
            <button
              type="button"
              onClick={() => tryAdvance('done')}
              data-testid="rule-apply-btn"
              className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 active:scale-[0.98]"
            >
              <Zap className="h-5 w-5" aria-hidden="true" />
              Áp dụng luật ({currentCard.durationTurns ?? 4} lượt) &amp; Tiếp
            </button>
          )}

          {currentCard.type === 'action' && (
            <button
              type="button"
              onClick={() => tryAdvance('done')}
              data-testid="action-next-btn"
              className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-base font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200 active:scale-[0.98]"
            >
              Tiếp theo
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>}

        {/* Utility Row: Always visible Undo + Skip */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!canUndo}
            onClick={handleUndoClick}
            data-testid="table-undo-btn"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-white/12 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/12 disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            Quay lại 1 bước
          </button>

          {session.config.truthOrDareMode && !isChoicePending && (currentCard.type === 'truth' || currentCard.type === 'dare') && (
            <button type="button" disabled={!canRedraw} data-testid="redraw-power-btn" onClick={() => {
              if (onRedrawCard(currentCard.id, session.currentIndex)) { sound.playCardFlip(); sound.vibrateShort(); }
            }} className="party-power-button">
              <Shuffle size={16}/> Đổi lá
            </button>
          )}
          <button
            type="button"
            onClick={() => tryAdvance('skip')}
            data-testid="table-skip-btn"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-white/12 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/12"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
            Bỏ qua miễn phí
          </button>
        </div>
      </footer>

      {/* Vote 3-2-1 Fullscreen Countdown Overlay */}
      <CountdownOverlay
        visible={isVoteOverlayOpen}
        countdown={countdown}
        promptText={currentDraw.renderedText}
        onSkip={() => tryAdvance('skip')}
      />

      {/* Harmless Fun Penalty Chooser (Zero Alcohol, 100% Voluntary) */}
      <ConfirmDialog
        open={penaltyDialogOpen}
        title="Chọn 1 hình phạt vui tự nguyện"
        description="Hoàn toàn vô hại — chọn một gợi ý vui bên dưới hoặc bỏ qua miễn phí nếu muốn."
        onClose={() => setPenaltyDialogOpen(false)}
        actions={[
          {
            label: 'Đóng',
            variant: 'secondary',
            onClick: () => setPenaltyDialogOpen(false),
          },
          {
            label: 'Bỏ qua miễn phí',
            variant: 'secondary',
            onClick: () => {
              setPenaltyDialogOpen(false);
              tryAdvance('skip');
            },
          },
        ]}
      >
        <div className="space-y-2">
          {HARMLESS_FUN_PENALTIES.map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => {
                setPenaltyDialogOpen(false);
                tryAdvance('penalty', { penaltyChoice: choice });
              }}
              className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-white/12 bg-white/6 px-3.5 py-2.5 text-left text-sm font-medium text-slate-100 transition hover:border-rose-400/50 hover:bg-rose-500/15"
            >
              <span>{choice}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            </button>
          ))}
        </div>
      </ConfirmDialog>

      {/* Exit / Pause / End Early Confirmation Dialog */}
      <ConfirmDialog
        open={exitDialogOpen}
        title="Tạm dừng hay kết thúc ván?"
        description="Bạn có thể về màn hình chính mà vẫn giữ nguyên ván để chơi tiếp, hoặc kết thúc ngay để xem thẻ tổng kết."
        onClose={() => setExitDialogOpen(false)}
        actions={[
          {
            label: 'Chơi tiếp',
            variant: 'secondary',
            onClick: () => setExitDialogOpen(false),
          },
          {
            label: 'Về Lobby (giữ ván)',
            variant: 'secondary',
            onClick: () => {
              setExitDialogOpen(false);
              onPauseToLobby();
            },
          },
          {
            label: 'Kết thúc & Tổng kết',
            variant: 'primary',
            onClick: () => {
              setExitDialogOpen(false);
              onEndSessionEarly();
            },
          },
        ]}
      />
    </div>
  );
}
