import type {
  BookmarkedCardSnapshot,
  GameSession,
  Player,
} from '../types/game';

export interface RecapAward {
  id: 'carry' | 'spotlight' | 'speed_king' | 'playful_spirit' | 'skip_master';
  title: string;
  subtitle: string;
  winners: string[];
  value: number;
  unit: string;
}

export interface RecapSummary {
  totalPlayed: number;
  totalDeckCards: number;
  durationMs: number;
  formattedDuration: string;
  hasPlayers: boolean;
  playerCount: number;
  awards: RecapAward[];
  bookmarks: BookmarkedCardSnapshot[];
  endedEarly: boolean;
}

export function formatDurationVietnamese(durationMs: number): string {
  const safeMs = Math.max(0, durationMs);
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}g ${minutes}p`;
  }
  if (minutes > 0) {
    return `${minutes}p ${seconds}s`;
  }
  return `${seconds} giây`;
}

function findTopScorers(
  players: readonly Player[],
  getScore: (p: Player) => number,
): { winners: string[]; value: number } | null {
  let max = 0;
  for (const p of players) {
    const score = getScore(p);
    if (score > max) {
      max = score;
    }
  }
  if (max <= 0) return null;
  const winners = players.filter((p) => getScore(p) === max).map((p) => p.name);
  return { winners, value: max };
}

/**
 * Pure Recap computer.
 * - Freezes duration using `finishedAt - startedAt` (never keeps ticking post-finish).
 * - Handles zero-player mode cleanly without fake awards.
 * - Lists ALL tied winners transparently (never picks an arbitrary winner on a tie).
 * - Only positive, playful, non-shaming, non-alcohol awards.
 */
export function buildRecapSummary(session: GameSession, nowFallback?: number): RecapSummary {
  const endTs = session.finishedAt ?? nowFallback ?? session.updatedAt ?? session.startedAt;
  const durationMs = Math.max(0, endTs - session.startedAt);
  const totalPlayed = session.history.length;
  const totalDeckCards = session.deckQueue.length;
  const endedEarly = totalPlayed < totalDeckCards;

  const speedWinsByPlayer = new Map<string, number>();
  for (const entry of session.history) {
    if (entry.cardType === 'speed' && entry.outcome === 'done' && entry.playerAId) {
      speedWinsByPlayer.set(
        entry.playerAId,
        (speedWinsByPlayer.get(entry.playerAId) ?? 0) + 1,
      );
    }
  }

  const awards: RecapAward[] = [];

  if (session.players.length > 0) {
    const carry = findTopScorers(session.players, (p) => p.completedCount);
    if (carry) {
      awards.push({
        id: 'carry',
        title: 'Người gánh kèo',
        subtitle: 'Hoàn thành nhiều thử thách nhất bàn',
        winners: carry.winners,
        value: carry.value,
        unit: 'thử thách',
      });
    }

    const spotlight = findTopScorers(session.players, (p) => p.votedCount);
    if (spotlight) {
      awards.push({
        id: 'spotlight',
        title: 'Tâm điểm bóc phốt',
        subtitle: 'Được cả bàn chỉ tay gọi tên nhiều nhất',
        winners: spotlight.winners,
        value: spotlight.value,
        unit: 'lượt chỉ',
      });
    }

    const speedKing = findTopScorers(
      session.players,
      (p) => speedWinsByPlayer.get(p.id) ?? 0,
    );
    if (speedKing) {
      awards.push({
        id: 'speed_king',
        title: 'Vua phản xạ',
        subtitle: 'Chốt gọn nhiều thử thách 5 giây nhất',
        winners: speedKing.winners,
        value: speedKing.value,
        unit: 'vòng 5s',
      });
    }

    const playful = findTopScorers(session.players, (p) => p.penaltyCount);
    if (playful) {
      awards.push({
        id: 'playful_spirit',
        title: 'Cây hài chịu chơi',
        subtitle: 'Nhiệt tình nhận hình phạt vui nhiều nhất',
        winners: playful.winners,
        value: playful.value,
        unit: 'lần vui',
      });
    }

    const skipMaster = findTopScorers(session.players, (p) => p.skipCount);
    if (skipMaster) {
      awards.push({
        id: 'skip_master',
        title: 'Thánh giữ bí mật',
        subtitle: 'Chủ động bỏ qua nhiều thẻ nhất',
        winners: skipMaster.winners,
        value: skipMaster.value,
        unit: 'lượt bỏ qua',
      });
    }
  }

  const bookmarks: BookmarkedCardSnapshot[] = session.bookmarkedCardIds
    .map((id) => session.bookmarkedSnapshots[id])
    .filter((snap): snap is BookmarkedCardSnapshot => Boolean(snap));

  return {
    totalPlayed,
    totalDeckCards,
    durationMs,
    formattedDuration: formatDurationVietnamese(durationMs),
    hasPlayers: session.players.length > 0,
    playerCount: session.players.length,
    awards,
    bookmarks,
    endedEarly,
  };
}
