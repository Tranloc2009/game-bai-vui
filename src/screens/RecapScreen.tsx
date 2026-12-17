import { useMemo, useState } from 'react';
import { Home, RotateCcw, Share2 } from 'lucide-react';
import type { Deck, GameSession } from '../types/game';
import { buildRecapSummary } from '../engine/recap';
import { RecapCard } from '../components/RecapCard';

export interface RecapScreenProps {
  session: GameSession;
  allDecks: readonly Deck[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function RecapScreen({
  session,
  allDecks,
  onPlayAgain,
  onGoHome,
}: RecapScreenProps) {
  const [shareNote, setShareNote] = useState<string | null>(null);

  const summary = useMemo(() => buildRecapSummary(session), [session]);

  const deckNames = useMemo(() => {
    const map = new Map(allDecks.map((d) => [d.id, d.name]));
    return session.config.selectedDeckIds
      .map((id) => map.get(id))
      .filter((n): n is string => Boolean(n));
  }, [allDecks, session.config.selectedDeckIds]);

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    if (!supportsNativeShare) return;
    try {
      const shareText = `Vừa xong ván Bốc Bài (${summary.totalPlayed}/${summary.totalDeckCards} lá trong ${summary.formattedDuration})!`;
      await navigator.share({
        title: 'Bốc Bài — Tổng kết ván chơi',
        text: shareText,
      });
      setShareNote(null);
    } catch {
      // User cancelled share sheet — safe no-op
      setShareNote(null);
    }
  };

  return (
    <div className="app-shell-height flex flex-col">
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-4 pt-6 pb-36 safe-top">
        <RecapCard summary={summary} deckNames={deckNames} />

        {supportsNativeShare && (
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            data-testid="recap-share-btn"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/15"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Chia sẻ nhanh kết quả
          </button>
        )}

        {shareNote && <p className="text-xs text-slate-400">{shareNote}</p>}
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#09090B]/94 backdrop-blur-md safe-bottom">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 px-4 pt-3 pb-1 sm:flex-row">
          <button
            type="button"
            onClick={onGoHome}
            data-testid="recap-home-btn"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm font-bold text-slate-100 transition hover:bg-white/15"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Về màn hình chính
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            data-testid="recap-play-again-btn"
            className="inline-flex min-h-[52px] flex-[1.3] items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Chơi ván mới
          </button>
        </div>
      </footer>
    </div>
  );
}
