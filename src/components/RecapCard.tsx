import { Award, Bookmark, Clock, Layers, Sparkles, Trophy, Users } from 'lucide-react';
import type { RecapSummary } from '../engine/recap';

export interface RecapCardProps {
  summary: RecapSummary;
  deckNames: readonly string[];
}

/**
 * 9:16 vertical screenshot-ready Recap Card.
 * Optimized for clean mobile & desktop rendering with positive non-shaming awards.
 */
export function RecapCard({ summary, deckNames }: RecapCardProps) {
  return (
    <section
      aria-label="Thẻ tổng kết ván chơi"
      data-testid="recap-card"
      className="card-stock-surface relative mx-auto flex w-full max-w-[400px] flex-col justify-between overflow-hidden rounded-[32px] border border-white/15 p-6 shadow-2xl sm:aspect-[9/16]"
    >
      {/* Top gradient ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-rose-500 via-amber-400 to-violet-500"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full bg-rose-500/15 blur-3xl"
      />

      {/* Header */}
      <div className="relative space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-bold tracking-wider text-slate-200 uppercase">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          Bốc Bài • Tổng Kết Ván
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white">
          {summary.endedEarly ? 'Tạm khép kèo vui!' : 'Phá đảo trọn xấp bài!'}
        </h1>
        {deckNames.length > 0 && (
          <p className="text-xs font-medium text-slate-300">
            {deckNames.join(' • ')}
          </p>
        )}
      </div>

      {/* Key Metrics */}
      <div className="relative my-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400">
            <Layers className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
            Đã hoàn thành
          </div>
          <p className="mt-1 text-2xl font-black text-white" data-testid="recap-played-count">
            {summary.totalPlayed}
            <span className="text-sm font-semibold text-slate-400">
              /{summary.totalDeckCards}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400">
            <Clock className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            Thời lượng
          </div>
          <p className="mt-1 text-2xl font-black text-white" data-testid="recap-duration">
            {summary.formattedDuration}
          </p>
        </div>
      </div>

      {/* Awards / Zero-player clean summary */}
      <div className="card-scroll-area relative flex-1 space-y-3 overflow-y-auto pr-0.5">
        {summary.hasPlayers ? (
          summary.awards.length > 0 ? (
            <div className="space-y-2.5">
              <h2 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
                <Trophy className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                Bảng vinh danh vui ({summary.playerCount} người)
              </h2>
              {summary.awards.map((award) => (
                <div
                  key={award.id}
                  data-testid={`award-${award.id}`}
                  className="rounded-2xl border border-white/10 bg-white/6 px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {award.title}
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                      {award.value} {award.unit}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-extrabold text-white">
                    {award.winners.length > 1
                      ? `Đồng hạng: ${award.winners.join(', ')}`
                      : award.winners[0]}
                  </p>
                  <p className="text-xs text-slate-400">{award.subtitle}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center text-sm text-slate-300">
              <Users className="mx-auto mb-2 h-6 w-6 text-slate-400" aria-hidden="true" />
              Cả bàn đã có một ván trò chuyện thoải mái cùng {summary.playerCount} người chơi.
            </div>
          )
        ) : (
          <div
            data-testid="recap-no-players-note"
            className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center text-sm leading-relaxed text-slate-300"
          >
            Chế độ chơi nhanh không nhập tên — trọn vẹn câu chuyện ngay giữa bàn, không giữ dữ liệu cá nhân.
          </div>
        )}

        {/* Bookmarks preview */}
        {summary.bookmarks.length > 0 && (
          <div className="space-y-2 pt-1">
            <h2 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
              <Bookmark className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              Câu hỏi hay đã lưu ({summary.bookmarks.length})
            </h2>
            <ul className="space-y-2">
              {summary.bookmarks.map((bm) => (
                <li
                  key={bm.cardId}
                  data-testid="recap-bookmark-item"
                  className="rounded-xl border border-amber-400/20 bg-amber-500/8 px-3 py-2 text-xs leading-relaxed text-slate-100"
                >
                  “{bm.renderedText}”
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer brand stamp */}
      <footer className="relative mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-medium text-slate-400">
        <span>Table Mode • Offline-First</span>
        <span>1 thiết bị giữa bàn</span>
      </footer>
    </section>
  );
}
