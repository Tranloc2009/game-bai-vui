import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pointer, SkipForward } from 'lucide-react';
import type { CountdownView } from '../hooks/useCountdown';

export interface CountdownOverlayProps {
  visible: boolean;
  countdown: CountdownView;
  promptText: string;
  onSkip: () => void;
}

/**
 * Full-screen 3 -> 2 -> 1 -> "Chỉ tay!" overlay for Vote cards.
 * Uses calm scale pulse (no harsh strobe/flashing) and respects prefers-reduced-motion.
 */
export function CountdownOverlay({
  visible,
  countdown,
  promptText,
  onSkip,
}: CountdownOverlayProps) {
  const prefersReduced = useReducedMotion();

  if (!visible) return null;

  // Map 3200ms -> >2200ms: "3", >1200ms: "2", >200ms: "1", <=200ms: "CHỈ TAY!"
  const ms = countdown.remainingMs;
  let stageLabel = 'CHỈ TAY!';
  let stageKey = 'point';
  if (ms > 2200) {
    stageLabel = '3';
    stageKey = '3';
  } else if (ms > 1200) {
    stageLabel = '2';
    stageKey = '2';
  } else if (ms > 200) {
    stageLabel = '1';
    stageKey = '1';
  }

  const isBurst = stageKey === 'point';

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-between bg-[#09090B]/95 px-6 py-8 backdrop-blur-md"
      role="status"
      aria-live="assertive"
      aria-label={`Đếm ngược chỉ tay: ${stageLabel}`}
      data-testid="vote-countdown-overlay"
    >
      <div className="flex w-full max-w-lg items-center justify-end">
        <button
          type="button"
          onClick={onSkip}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/15"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
          Bỏ qua lá này
        </button>
      </div>

      <div className="flex max-w-lg flex-col items-center text-center">
        <p className="mb-8 text-base font-medium leading-relaxed text-slate-300 sm:text-lg">
          {promptText}
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={stageKey}
            initial={prefersReduced ? { opacity: 0.85 } : { opacity: 0.7, scale: 0.84 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.12 }}
            transition={{ duration: prefersReduced ? 0.08 : 0.18, ease: 'easeOut' }}
            className="flex flex-col items-center"
          >
            {isBurst ? (
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-500/20 shadow-[0_0_48px_rgba(245,158,11,0.35)]">
                  <Pointer className="h-12 w-12 text-amber-300" aria-hidden="true" />
                </div>
                <span className="text-4xl font-black tracking-tight text-amber-300 sm:text-6xl">
                  CHỈ TAY!
                </span>
              </div>
            ) : (
              <span className="text-[7rem] leading-none font-black tracking-tighter text-amber-300 drop-shadow-[0_0_32px_rgba(245,158,11,0.35)] sm:text-[9rem]">
                {stageLabel}
              </span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="text-sm font-medium text-slate-400">
        Chuẩn bị tay — cùng chỉ về một người trong bàn!
      </p>
    </div>
  );
}
