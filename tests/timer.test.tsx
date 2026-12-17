import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCountdown } from '../src/hooks/useCountdown';
import type { TimerState } from '../src/types/game';

describe('useCountdown (deadline accuracy, visibility recovery, cross-card cleanup)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-17T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down by deadline and fires expire strictly once without stale bursts', () => {
    const onTick = vi.fn();
    const onExpire = vi.fn();
    const now = Date.now();
    const timerState: TimerState = {
      cardId: 'sp_1',
      kind: 'speed',
      phase: 'running',
      startedAt: now,
      deadline: now + 5000,
      durationMs: 5000,
    };

    const { result } = renderHook(() =>
      useCountdown({ timerState, onTickSecond: onTick, onExpire }),
    );

    expect(result.current.wholeSecondsLeft).toBe(5);
    expect(onTick).toHaveBeenCalledWith(5, 'sp_1');

    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(result.current.wholeSecondsLeft).toBe(2);

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.isExpired).toBe(true);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(onExpire).toHaveBeenCalledWith('sp_1');
  });

  it('immediately expires without replaying old beeps when restored after deadline passed', () => {
    const onTick = vi.fn();
    const onExpire = vi.fn();
    const now = Date.now();
    const expiredTimer: TimerState = {
      cardId: 'sp_stale',
      kind: 'speed',
      phase: 'running',
      startedAt: now - 10000,
      deadline: now - 5000,
      durationMs: 5000,
    };

    renderHook(() =>
      useCountdown({ timerState: expiredTimer, onTickSecond: onTick, onExpire }),
    );
    expect(onTick).not.toHaveBeenCalled();
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(onExpire).toHaveBeenCalledWith('sp_stale');
  });

  it('cleans up callbacks immediately when card changes mid-countdown', () => {
    const onExpire = vi.fn();
    const now = Date.now();
    const initial: TimerState = {
      cardId: 'sp_old',
      kind: 'speed',
      phase: 'running',
      startedAt: now,
      deadline: now + 5000,
      durationMs: 5000,
    };

    const { rerender } = renderHook(
      ({ state }) => useCountdown({ timerState: state, onExpire }),
      { initialProps: { state: initial } },
    );

    // User skips to next card at 2s
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    rerender({
      state: {
        cardId: 'dare_next',
        kind: 'none',
        phase: 'readyForOutcome',
      },
    });

    // Advance past old deadline: old card must NEVER trigger expire
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onExpire).not.toHaveBeenCalled();
  });
});
