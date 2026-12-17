import { useEffect, useRef, useState } from 'react';
import type { TimerState } from '../types/game';

export interface CountdownView {
  remainingMs: number;
  progress: number; // 1 -> 0
  wholeSecondsLeft: number;
  isExpired: boolean;
}

export interface UseCountdownOptions {
  timerState: TimerState;
  onTickSecond?: (wholeSecondsLeft: number, cardId: string) => void;
  onExpire?: (cardId: string) => void;
}

/**
 * Deadline-accurate countdown hook.
 * Never subtracts fixed ticks; always computes `Math.max(0, deadline - Date.now())`,
 * recovers accurately after background throttling / tab hide / page reload,
 * guards callbacks by cardId, and never replays stale missed ticks.
 */
export function useCountdown({
  timerState,
  onTickSecond,
  onExpire,
}: UseCountdownOptions): CountdownView {
  const durationMs = timerState.durationMs ?? 5000;
  const isRunning = timerState.phase === 'running' && typeof timerState.deadline === 'number';
  const deadline = timerState.deadline;
  const cardId = timerState.cardId;

  const computeRemaining = (): number => {
    if (timerState.phase === 'ready') return durationMs;
    if (timerState.phase === 'resolved' || timerState.phase === 'readyForOutcome') return 0;
    if (typeof deadline !== 'number') return 0;
    return Math.max(0, deadline - Date.now());
  };

  const [remainingMs, setRemainingMs] = useState<number>(() => computeRemaining());

  const onTickRef = useRef(onTickSecond);
  const onExpireRef = useRef(onExpire);
  onTickRef.current = onTickSecond;
  onExpireRef.current = onExpire;

  const expiredCardRef = useRef<string | null>(null);
  const lastAnnouncedSecondRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning || typeof deadline !== 'number') {
      expiredCardRef.current = null;
      lastAnnouncedSecondRef.current = null;
      setRemainingMs(computeRemaining());
      return;
    }

    const initialLeft = Math.max(0, deadline - Date.now());
    setRemainingMs(initialLeft);

    // If deadline ALREADY passed (e.g. reload after 5s), immediately expire without firing old beeps
    if (initialLeft <= 0) {
      if (expiredCardRef.current !== cardId) {
        expiredCardRef.current = cardId;
        onExpireRef.current?.(cardId);
      }
      return;
    }

    // Initialize last announced second so we announce the starting second once cleanly,
    // and never burst missed seconds after visibility resume
    const initialWhole = Math.ceil(initialLeft / 1000);
    lastAnnouncedSecondRef.current = initialWhole;
    onTickRef.current?.(initialWhole, cardId);

    let active = true;

    const update = () => {
      if (!active) return;
      const left = Math.max(0, deadline - Date.now());
      setRemainingMs(left);

      if (left <= 0) {
        if (expiredCardRef.current !== cardId) {
          expiredCardRef.current = cardId;
          onExpireRef.current?.(cardId);
        }
        return;
      }

      const whole = Math.ceil(left / 1000);
      if (
        lastAnnouncedSecondRef.current !== null &&
        whole < lastAnnouncedSecondRef.current
      ) {
        lastAnnouncedSecondRef.current = whole;
        onTickRef.current?.(whole, cardId);
      }
    };

    const intervalId = window.setInterval(update, 50);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        update();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, deadline, cardId, timerState.phase, durationMs]);

  const progress = durationMs > 0 ? Math.max(0, Math.min(1, remainingMs / durationMs)) : 0;
  const wholeSecondsLeft = Math.ceil(remainingMs / 1000);
  const isExpired =
    timerState.phase === 'resolved' || (isRunning && remainingMs <= 0);

  return {
    remainingMs,
    progress,
    wholeSecondsLeft,
    isExpired,
  };
}
