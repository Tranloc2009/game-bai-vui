import { useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import {
  ArrowLeftRight,
  Bookmark,
  EyeOff,
  Pointer,
  Sparkles,
  User,
  Users,
  Zap,
} from 'lucide-react';
import type {
  Card,
  CurrentDraw,
  Deck,
  Player,
  TimerState,
} from '../types/game';
import type { CountdownView } from '../hooks/useCountdown';
import { DeckIcon } from './DeckIcon';
import { CARD_TYPE_META, HEAT_LEVEL_META } from './deckMeta';
import { SpeedTimer } from './SpeedTimer';

export interface CardViewProps {
  card: Card;
  draw: CurrentDraw;
  deck: Deck | undefined;
  timerState: TimerState;
  countdown: CountdownView;
  isBookmarked: boolean;
  remainingCardsAfterCurrent: number;
  players: readonly Player[];
  onToggleBookmark: () => void;
  onSwipeSkip: () => void;
  onVoteSelectPlayer: (playerId: string) => void;
  onVoteTieOrSkipScore: () => void;
  disableSwipe?: boolean;
}

function getAdaptiveTextClass(textLength: number): string {
  if (textLength <= 68) {
    return 'text-[26px] leading-[1.32] sm:text-[32px] sm:leading-[1.28]';
  }
  if (textLength <= 118) {
    return 'text-[24px] leading-[1.36] sm:text-[28px] sm:leading-[1.32]';
  }
  return 'text-[21px] leading-[1.42] sm:text-[25px] sm:leading-[1.36]';
}

export function CardView({
  card,
  draw,
  deck,
  timerState,
  countdown,
  isBookmarked,
  remainingCardsAfterCurrent,
  players,
  onToggleBookmark,
  onSwipeSkip,
  onVoteSelectPlayer,
  onVoteTieOrSkipScore,
  disableSwipe = false,
}: CardViewProps) {
  const prefersReduced = useReducedMotion();
  const dragX = useMotionValue(0);
  const rotateZ = useTransform(dragX, [-180, 0, 180], [-6, 0, 6]);
  const skipBadgeOpacity = useTransform(dragX, [-130, -55, 0, 55, 130], [1, 0.35, 0, 0.35, 1]);
  const [isDragging, setIsDragging] = useState(false);

  const themeColor = card.type === 'truth' ? '#61dccf' : card.type === 'dare' ? '#fb8379' : deck?.themeColor ?? '#eac86a';
  const deckName = card.isCustom ? 'Câu nội bộ' : (deck?.name ?? 'Bốc Bài');
  const deckIcon = card.isCustom ? 'Sparkles' : (deck?.icon ?? 'Sparkles');
  const levelMeta = HEAT_LEVEL_META[card.level];
  const typeMeta = CARD_TYPE_META[card.type];

  const isSpeedMasked = card.type === 'speed' && timerState.phase === 'ready';
  const isTimerRunning = timerState.phase === 'running';
  const isVoteResolved = card.type === 'vote' && timerState.phase === 'resolved';
  const canSwipe = !disableSwipe && !isTimerRunning;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    if (!canSwipe) return;
    const swipedFarEnough = Math.abs(info.offset.x) >= 110;
    const flickedFast = Math.abs(info.velocity.x) >= 750 && Math.abs(info.offset.x) >= 60;
    if (swipedFarEnough || flickedFast) {
      onSwipeSkip();
    }
  };

  const stackLayers = Math.min(2, remainingCardsAfterCurrent);

  return (
    <div className="perspective-card-stage relative mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-2">
      {/* Dynamic subtle ambient glow tied to current deck color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-1/2 -z-10 h-64 -translate-y-1/2 rounded-full opacity-20 blur-3xl transition-colors duration-500"
        style={{ backgroundColor: themeColor }}
      />

      <div className="relative w-full">
        {/* Physical card stack depth layers behind active card */}
        {stackLayers >= 2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 -bottom-3.5 h-full rounded-[28px] border border-white/8 bg-[#0E111A] opacity-55 shadow-lg"
          />
        )}
        {stackLayers >= 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 -bottom-2 h-full rounded-[28px] border border-white/10 bg-[#101420] opacity-80 shadow-xl"
          />
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={card.id}
            data-testid="active-card"
            data-card-id={card.id}
            data-card-type={card.type}
            drag={canSwipe ? 'x' : false}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.42}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={handleDragEnd}
            style={{
              x: canSwipe ? dragX : 0,
              rotate: canSwipe && !prefersReduced ? rotateZ : 0,
              borderColor: `${themeColor}55`,
            }}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, rotateY: 18, scale: 0.96, y: 8 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, rotateY: 0, scale: 1, y: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, rotateY: -16, scale: 0.96, y: -6 }
            }
            transition={{
              duration: prefersReduced ? 0.12 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`preserve-3d card-stock-surface party-live-card relative flex max-h-[min(62dvh,520px)] min-h-[min(46dvh,340px)] w-full flex-col overflow-hidden rounded-[28px] border-2 ${
              isDragging ? 'cursor-grabbing' : canSwipe ? 'cursor-grab' : ''
            }`}
          >
            {/* Top accent hairline */}
            <div
              aria-hidden="true"
              className="h-1.5 w-full shrink-0"
              style={{
                background: `linear-gradient(90deg, ${themeColor}, ${themeColor}88)`,
              }}
            />

            {/* Swipe-to-skip visual pill hint */}
            {canSwipe && (
              <motion.div
                style={{ opacity: skipBadgeOpacity }}
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/25 bg-zinc-950/90 px-3.5 py-1 text-xs font-bold tracking-wide text-slate-100 uppercase shadow-lg"
              >
                Thả để bỏ qua lá này
              </motion.div>
            )}

            {/* Card Header Row */}
            <header className="flex shrink-0 items-center justify-between gap-2 px-5 pt-4 pb-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide"
                  style={{
                    borderColor: `${themeColor}55`,
                    backgroundColor: `${themeColor}1F`,
                    color: '#F8FAFC',
                  }}
                >
                  <DeckIcon name={deckIcon} className="h-3.5 w-3.5" style={{ color: themeColor }} />
                  <span className="truncate">{card.type === 'truth' ? 'TRUTH · Sự thật' : card.type === 'dare' ? 'DARE · Thử thách' : `Bất ngờ · ${deckName}`}</span>
                </span>

                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${levelMeta.badgeClass}`}
                >
                  {levelMeta.label}
                </span>

                {card.type === 'rule' && card.durationTurns && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-200">
                    <Zap className="h-3 w-3" aria-hidden="true" />
                    {card.durationTurns} lượt
                  </span>
                )}

                {card.type === 'action' && card.actionEffect === 'reverse_direction' && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-200">
                    <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                    Đảo chiều
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onToggleBookmark}
                aria-label={isBookmarked ? 'Bỏ lưu lá bài hay' : 'Lưu lá bài hay'}
                aria-pressed={isBookmarked}
                data-testid="bookmark-button"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition ${
                  isBookmarked
                    ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Bookmark
                  className={`h-5 w-5 ${isBookmarked ? 'fill-amber-300' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </header>

            {/* Assigned player banner (if card targets 1 or 2 players) */}
            {card.requiresPlayers > 0 && (
              <div className="flex shrink-0 flex-wrap items-center gap-2 px-5 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3 py-1 text-sm font-bold text-white">
                  {card.requiresPlayers === 2 ? (
                    <Users className="h-4 w-4 text-slate-200" aria-hidden="true" />
                  ) : (
                    <User className="h-4 w-4 text-slate-200" aria-hidden="true" />
                  )}
                  <span data-testid="player-a-label">{draw.playerAName}</span>
                  {card.requiresPlayers === 2 && (
                    <>
                      <span className="text-slate-400">&amp;</span>
                      <span data-testid="player-b-label">{draw.playerBName}</span>
                    </>
                  )}
                </span>
              </div>
            )}

            {/* Main Scrollable Card Body — never truncates or overlaps CTAs */}
            <div className="card-scroll-area flex flex-1 flex-col justify-center overflow-y-auto px-5 py-4">
              {isSpeedMasked ? (
                /* STRICT SECRECY: Prompt text is completely omitted from DOM until Start is clicked! */
                <div
                  className="flex flex-col items-center justify-center gap-4 py-4 text-center"
                  data-testid="speed-hidden-cover"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
                    <EyeOff className="h-8 w-8" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xl font-bold text-white sm:text-2xl">
                      Câu hỏi 5 giây đang được úp
                    </p>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {card.requiresPlayers > 0
                        ? `${draw.playerAName} sẵn sàng rồi hãy bấm “Bắt đầu ${card.timerSec ?? 5}s” bên dưới — câu hỏi hiện cùng lúc với đồng hồ!`
                        : `Sẵn sàng rồi hãy bấm “Bắt đầu ${card.timerSec ?? 5}s” bên dưới — câu hỏi hiện cùng lúc với đồng hồ!`}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {/* Speed live timer header once revealed */}
                  {card.type === 'speed' && (
                    <SpeedTimer
                      countdown={countdown}
                      phase={timerState.phase}
                      timerSec={card.timerSec ?? 5}
                    />
                  )}

                  {/* Main Card Prompt Text */}
                  <p
                    data-testid="card-prompt-text"
                    className={`font-bold tracking-tight text-slate-50 break-words whitespace-pre-line ${getAdaptiveTextClass(
                      draw.renderedText.length,
                    )}`}
                  >
                    {draw.renderedText}
                  </p>

                  {/* Optional harmless subtext */}
                  {draw.renderedSubtext && (
                    <p className="rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-slate-300">
                      {draw.renderedSubtext}
                    </p>
                  )}

                  {/* Vote resolved: quick optional player tally chips inside card */}
                  {isVoteResolved && (
                    <div
                      className="space-y-2.5 rounded-2xl border border-amber-400/25 bg-amber-500/8 p-3.5"
                      data-testid="vote-result-panel"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-amber-200 uppercase">
                        <Pointer className="h-4 w-4 text-amber-300" aria-hidden="true" />
                        <span>
                          {players.length > 0
                            ? 'Ai bị chỉ nhiều nhất? (Chạm để ghi điểm)'
                            : 'Cả bàn đã chỉ tay xong!'}
                        </span>
                      </div>

                      {players.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {players.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => onVoteSelectPlayer(p.id)}
                              data-testid={`vote-pick-${p.name}`}
                              className="min-h-[44px] rounded-xl border border-amber-300/35 bg-amber-500/15 px-3.5 py-2 text-sm font-bold text-amber-100 transition hover:bg-amber-400 hover:text-zinc-950"
                            >
                              {p.name}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={onVoteTieOrSkipScore}
                            data-testid="vote-tie-button"
                            className="min-h-[44px] rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/15"
                          >
                            Hòa / Không ghi điểm
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Subtle Card Footer */}
            <footer className="flex shrink-0 items-center justify-between border-t border-white/8 px-5 py-2.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Sparkles className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {typeMeta.label}
              </span>
              <span>
                {canSwipe ? 'Vuốt ngang để bỏ qua' : 'Chờ đếm giờ hoặc bấm Bỏ qua'}
              </span>
            </footer>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
