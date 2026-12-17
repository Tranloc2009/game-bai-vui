import { AlertCircle, Timer } from 'lucide-react';
import type { CountdownView } from '../hooks/useCountdown';

export interface SpeedTimerProps {
  countdown: CountdownView;
  phase: 'ready' | 'running' | 'resolved' | 'readyForOutcome';
  timerSec: number;
}

export function SpeedTimer({ countdown, phase, timerSec }: SpeedTimerProps) {
  const displaySeconds =
    phase === 'ready'
      ? timerSec.toFixed(1)
      : phase === 'resolved'
        ? '0.0'
        : (countdown.remainingMs / 1000).toFixed(1);

  const barPercent =
    phase === 'ready' ? 100 : phase === 'resolved' ? 0 : Math.round(countdown.progress * 100);

  const isUrgent = phase === 'running' && countdown.remainingMs <= 2000;
  const isFinished = phase === 'resolved';

  return (
    <div className="w-full space-y-2" aria-live="polite">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-cyan-200 uppercase">
          {isFinished ? (
            <>
              <AlertCircle className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span className="text-amber-300">Hết giờ! Chốt kết quả bên dưới</span>
            </>
          ) : (
            <>
              <Timer className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <span>{phase === 'running' ? 'Đang đếm ngược' : `Đồng hồ ${timerSec} giây`}</span>
            </>
          )}
        </span>
        <span
          className={`font-mono text-2xl font-extrabold tabular-nums ${
            isFinished
              ? 'text-amber-300'
              : isUrgent
                ? 'text-rose-300'
                : 'text-cyan-200'
          }`}
          data-testid="speed-timer-readout"
        >
          {displaySeconds}s
        </span>
      </div>

      <div
        className="h-3 w-full overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label="Tiến độ đồng hồ 5 giây"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={barPercent}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-75 ease-linear ${
            isFinished
              ? 'bg-amber-400'
              : isUrgent
                ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                : 'bg-gradient-to-r from-cyan-400 to-sky-500'
          }`}
          style={{ width: `${barPercent}%` }}
        />
      </div>
    </div>
  );
}
