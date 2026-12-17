import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Layers,
  Play,
  Shuffle,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import type {
  Card,
  Deck,
  GameConfig,
  GameLengthOption,
  GameSession,
  HeatLevel,
} from '../types/game';
import {
  countMatchingCardsInDeck,
  estimateDeckBuild,
  isProgressiveDeepTalkEligible,
  WILDCARD_DECK_ID,
} from '../engine/deckBuilder';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DeckIcon } from '../components/DeckIcon';
import { HEAT_LEVEL_META } from '../components/deckMeta';

export interface LobbyScreenProps {
  thematicDecks: readonly Deck[];
  wildcardDeck: Deck | undefined;
  allDecks: readonly Deck[];
  config: GameConfig;
  customCardsDraft: readonly Card[];
  resumableSession: GameSession | null;
  onChangeConfig: (next: GameConfig) => void;
  onProceedToSetup: () => void;
  onResumeSession: () => void;
  onDiscardSession: () => void;
}

const LENGTH_OPTIONS: { value: GameLengthOption; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 30, label: '30 lá' },
  { value: 60, label: '60 lá' },
  { value: 100, label: '100 lá' },
];

export function LobbyScreen({
  thematicDecks,
  wildcardDeck,
  allDecks,
  config,
  customCardsDraft,
  resumableSession,
  onChangeConfig,
  onProceedToSetup,
  onResumeSession,
  onDiscardSession,
}: LobbyScreenProps) {
  const [mixMode, setMixMode] = useState<boolean>(config.selectedDeckIds.length > 1);
  const [lastSelectedDeckId, setLastSelectedDeckId] = useState<string>(
    config.selectedDeckIds[config.selectedDeckIds.length - 1] ?? thematicDecks[0]?.id ?? 'drinking_vn',
  );
  const [mixNotice, setMixNotice] = useState<string | null>(null);
  const [heatHint, setHeatHint] = useState<string | null>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const metrics = useMemo(
    () => estimateDeckBuild(config, allDecks, customCardsDraft),
    [config, allDecks, customCardsDraft],
  );

  const wildcardEligibleCount = useMemo(
    () => (wildcardDeck ? countMatchingCardsInDeck(wildcardDeck, config.heatLevels) : 0),
    [wildcardDeck, config.heatLevels],
  );

  const showProgressiveToggle = isProgressiveDeepTalkEligible(config);

  const handleToggleMixMode = () => {
    const nextMix = !mixMode;
    setMixMode(nextMix);
    if (!nextMix && config.selectedDeckIds.length > 1) {
      // Deterministic single-deck retention: keep the most recently picked valid deck
      const retained = config.selectedDeckIds.includes(lastSelectedDeckId)
        ? lastSelectedDeckId
        : config.selectedDeckIds[config.selectedDeckIds.length - 1]!;
      const retainedDeck = thematicDecks.find((d) => d.id === retained);
      onChangeConfig({
        ...config,
        selectedDeckIds: [retained],
      });
      setMixNotice(`Đã tắt trộn bộ — giữ lại bộ "${retainedDeck?.name ?? retained}".`);
    } else {
      setMixNotice(null);
    }
  };

  const handleSelectDeck = (deckId: string) => {
    setMixNotice(null);
    if (!mixMode) {
      setLastSelectedDeckId(deckId);
      onChangeConfig({
        ...config,
        selectedDeckIds: [deckId],
      });
      return;
    }

    const already = config.selectedDeckIds.includes(deckId);
    if (already) {
      const remaining = config.selectedDeckIds.filter((id) => id !== deckId);
      onChangeConfig({
        ...config,
        selectedDeckIds: remaining,
      });
    } else {
      setLastSelectedDeckId(deckId);
      onChangeConfig({
        ...config,
        selectedDeckIds: [...config.selectedDeckIds, deckId],
      });
    }
  };

  const handleToggleHeat = (level: HeatLevel) => {
    const exists = config.heatLevels.includes(level);
    if (exists) {
      if (config.heatLevels.length <= 1) {
        setHeatHint('Cần chọn ít nhất 1 mức độ để tạo xấp bài.');
        return;
      }
      setHeatHint(null);
      onChangeConfig({
        ...config,
        heatLevels: config.heatLevels.filter((l) => l !== level),
      });
    } else {
      setHeatHint(null);
      onChangeConfig({
        ...config,
        heatLevels: [...config.heatLevels, level].sort((a, b) => a - b),
      });
    }
  };

  const totalCatalogCards = useMemo(
    () => allDecks.reduce((sum, d) => sum + d.cards.length, 0),
    [allDecks],
  );

  const canContinue = metrics.finalCardCount > 0 && config.selectedDeckIds.length > 0;
  const disableReason =
    config.selectedDeckIds.length === 0
      ? 'Hãy chọn ít nhất 1 bộ bài chủ đề.'
      : metrics.finalCardCount === 0
        ? 'Không có lá bài nào khớp mức độ đã chọn — hãy mở rộng mức độ.'
        : null;

  return (
    <div className="app-shell-height flex flex-col">
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 pt-6 pb-36 safe-top">
        {/* Clean Brand Wordmark */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/15 shadow-lg shadow-rose-500/10">
              <Layers className="h-5 w-5 text-rose-400" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Bốc Bài
              </h1>
              <p className="text-xs font-medium text-slate-400">
                Table Mode • {totalCatalogCards.toLocaleString('vi-VN')} lá nguyên bản
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={mixMode}
            onClick={handleToggleMixMode}
            data-testid="mix-mode-toggle"
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-bold whitespace-nowrap transition sm:text-sm ${
              mixMode
                ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                : 'border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>Trộn bộ</span>
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                mixMode ? 'bg-rose-400' : 'bg-slate-500'
              }`}
            />
          </button>
        </header>

        {/* Active Session Resume Banner */}
        {resumableSession && (
          <section
            aria-label="Tiếp tục ván đang chơi"
            data-testid="resume-session-banner"
            className="rounded-3xl border border-amber-400/35 bg-amber-500/10 p-4 shadow-lg"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-amber-200">
                  Tiếp tục ván đang chơi (Lá {resumableSession.currentIndex + 1}/
                  {resumableSession.deckQueue.length})
                </p>
                <p className="text-xs text-slate-300">
                  {resumableSession.players.length > 0
                    ? `${resumableSession.players.length} người chơi • Đã lưu tự động trên máy`
                    : 'Chơi nhanh không nhập tên • Đã lưu tự động trên máy'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onResumeSession}
                  data-testid="resume-continue-btn"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-zinc-950 transition hover:bg-amber-300 sm:flex-none"
                >
                  <Play className="h-4 w-4 fill-zinc-950" aria-hidden="true" />
                  Chơi tiếp
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDiscardOpen(true)}
                  data-testid="resume-discard-btn"
                  aria-label="Bỏ qua ván đang chơi"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-3.5 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/15"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Bỏ qua
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Thematic 5-Deck Grid (2 cols on mobile, Wildcards strictly separated!) */}
        <section aria-labelledby="decks-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="decks-heading" className="text-sm font-bold tracking-wide text-slate-200 uppercase">
              Chọn bộ bài ({mixMode ? 'chọn nhiều bộ' : 'chọn 1 bộ'})
            </h2>
            <span className="text-xs text-slate-400">
              {config.selectedDeckIds.length}/5 bộ
            </span>
          </div>

          {mixNotice && (
            <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
              {mixNotice}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {thematicDecks
              .filter((d) => d.id !== WILDCARD_DECK_ID)
              .map((deck) => {
                const isSelected = config.selectedDeckIds.includes(deck.id);
                const matchingCount = countMatchingCardsInDeck(deck, config.heatLevels);

                return (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => handleSelectDeck(deck.id)}
                    aria-pressed={isSelected}
                    data-testid={`deck-card-${deck.id}`}
                    style={{
                      borderColor: isSelected ? deck.themeColor : 'rgba(255,255,255,0.1)',
                      boxShadow: isSelected
                        ? `0 0 0 1px ${deck.themeColor}88, 0 14px 30px -12px ${deck.themeColor}55`
                        : undefined,
                    }}
                    className={`card-stock-surface group relative flex min-h-[146px] flex-col justify-between rounded-3xl border-2 p-4 text-left transition active:scale-[0.98] ${
                      isSelected ? 'bg-[#151A28]' : 'opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-2xl border"
                        style={{
                          borderColor: `${deck.themeColor}55`,
                          backgroundColor: `${deck.themeColor}22`,
                          color: deck.themeColor,
                        }}
                      >
                        <DeckIcon name={deck.icon} className="h-5 w-5" />
                      </span>

                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                          isSelected
                            ? 'border-white bg-white text-zinc-950'
                            : 'border-white/20 bg-white/5 text-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    </div>

                    <div className="mt-3 space-y-1">
                      <h3 className="text-base font-extrabold tracking-tight text-white">
                        {deck.name}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-snug text-slate-300">
                        {deck.subtitle}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2 text-[11px] font-semibold">
                      <span className="text-slate-300" data-testid={`deck-count-${deck.id}`}>
                        {matchingCount} lá phù hợp
                      </span>
                      <span className="text-slate-500">/{deck.cards.length}</span>
                    </div>
                  </button>
                );
              })}
          </div>
        </section>

        {/* Heat Levels Multi-Select */}
        <section aria-labelledby="heat-heading" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 id="heat-heading" className="text-sm font-bold tracking-wide text-slate-200 uppercase">
              Mức độ câu hỏi
            </h2>
            <span className="text-xs text-slate-400">Chọn nhiều mức</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {([1, 2, 3] as const).map((lvl) => {
              const active = config.heatLevels.includes(lvl);
              const meta = HEAT_LEVEL_META[lvl];
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleToggleHeat(lvl)}
                  aria-pressed={active}
                  data-testid={`heat-pill-${lvl}`}
                  className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl border px-3 py-2 text-center transition ${
                    active
                      ? 'border-white/70 bg-white/14 text-white shadow-sm'
                      : 'border-white/10 bg-white/4 text-slate-400 hover:bg-white/8 hover:text-slate-200'
                  }`}
                >
                  <span className="text-sm font-extrabold">{meta.label}</span>
                  <span className="text-[11px] text-slate-300">{meta.shortDesc}</span>
                </button>
              );
            })}
          </div>

          {heatHint && (
            <p className="text-xs font-medium text-amber-300" role="status">
              {heatHint}
            </p>
          )}
        </section>

        {/* Wildcards, Progressive Deep Talk & Session Length */}
        <section className="space-y-3" aria-label="Tùy chọn ván chơi">
          {/* Wildcards separate toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={config.includeWildcards}
            onClick={() =>
              onChangeConfig({
                ...config,
                includeWildcards: !config.includeWildcards,
              })
            }
            data-testid="wildcards-toggle"
            className={`flex min-h-[64px] w-full items-center justify-between gap-3 rounded-3xl border px-4 py-3 text-left transition ${
              config.includeWildcards
                ? 'border-emerald-400/55 bg-emerald-500/12'
                : 'border-white/10 bg-[#111827]/80 hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">
                  Trộn Luật Ngầm (Wildcards)
                </p>
                <p className="text-xs text-slate-300">
                  Thêm ~13% luật tạm thời &amp; mini action ({wildcardEligibleCount} lá sẵn có)
                </p>
              </div>
            </div>
            <span
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition ${
                config.includeWildcards ? 'bg-emerald-500' : 'bg-zinc-700'
              }`}
              aria-hidden="true"
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  config.includeWildcards ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          {/* Progressive Deep Talk toggle — visible ONLY when single deeptalk_vn is selected */}
          {showProgressiveToggle && (
            <button
              type="button"
              role="switch"
              aria-checked={config.progressiveDeepTalk}
              onClick={() =>
                onChangeConfig({
                  ...config,
                  progressiveDeepTalk: !config.progressiveDeepTalk,
                })
              }
              data-testid="progressive-deeptalk-toggle"
              className={`flex min-h-[64px] w-full items-center justify-between gap-3 rounded-3xl border px-4 py-3 text-left transition ${
                config.progressiveDeepTalk
                  ? 'border-violet-400/55 bg-violet-500/12'
                  : 'border-white/10 bg-[#111827]/80 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-violet-400/35 bg-violet-500/15 text-violet-300">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">
                    Tăng dần chiều sâu (Nhẹ → Vừa → Gắt)
                  </p>
                  <p className="text-xs text-slate-300">
                    Xếp thẻ từ làm quen thoải mái đến câu chuyện sâu hơn
                  </p>
                </div>
              </div>
              <span
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition ${
                  config.progressiveDeepTalk ? 'bg-violet-500' : 'bg-zinc-700'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    config.progressiveDeepTalk ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          )}

          {/* Optional Compact Game Length Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-white/10 bg-[#111827]/70 px-4 py-3">
            <span className="text-xs font-bold tracking-wide text-slate-300 uppercase">
              Độ dài xấp bài
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LENGTH_OPTIONS.map((opt) => {
                const active = (config.gameLength ?? 'all') === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, gameLength: opt.value })}
                    aria-pressed={active}
                    data-testid={`length-opt-${opt.value}`}
                    className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'border-white bg-white text-zinc-950'
                        : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Summary + CTA */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#09090B]/92 backdrop-blur-md safe-bottom">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 pt-3 pb-1">
          <div className="min-w-0">
            <p className="text-base font-extrabold text-white" data-testid="lobby-estimated-total">
              {metrics.finalCardCount} lá trong ván
            </p>
            <p className="truncate text-xs text-slate-300">
              {disableReason
                ? disableReason
                : config.includeWildcards && metrics.wildcardIncludedCount > 0
                  ? `Gồm ${metrics.wildcardIncludedCount} Luật Ngầm • Có thể kết thúc sớm`
                  : 'Xào không lặp • Chơi offline 100%'}
            </p>
          </div>

          <button
            type="button"
            disabled={!canContinue}
            onClick={onProceedToSetup}
            data-testid="lobby-continue-btn"
            className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200 disabled:bg-zinc-700 disabled:text-zinc-400"
          >
            Tiếp tục
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </footer>

      <ConfirmDialog
        open={confirmDiscardOpen}
        title="Bỏ qua ván đang chơi?"
        description="Ván cũ đang lưu trên máy sẽ bị xóa để nhường chỗ cho ván mới."
        onClose={() => setConfirmDiscardOpen(false)}
        actions={[
          {
            label: 'Giữ lại',
            variant: 'secondary',
            onClick: () => setConfirmDiscardOpen(false),
          },
          {
            label: 'Xóa ván cũ',
            variant: 'danger',
            onClick: () => {
              setConfirmDiscardOpen(false);
              onDiscardSession();
            },
          },
        ]}
      />
    </div>
  );
}
