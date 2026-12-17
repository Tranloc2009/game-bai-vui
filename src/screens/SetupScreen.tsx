import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  History,
  HeartHandshake,
  Play,
  Plus,
  Shuffle,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  MAX_CUSTOM_CARDS,
  MAX_CUSTOM_CARD_LENGTH,
  MAX_PLAYERS,
  MAX_PLAYER_NAME_LENGTH,
  type Card,
  type Deck,
  type GameConfig,
} from '../types/game';
import { estimateDeckBuild } from '../engine/deckBuilder';
import { generateSafeId } from '../engine/sessionReducer';
import { validateCustomPrompt, validatePlayerName } from '../engine/textFormatter';
import { ConfirmDialog } from '../components/ConfirmDialog';

export interface PlayerDraftProfile {
  gender?: 'male' | 'female' | 'other' | 'unspecified';
  pairingConsent?: boolean;
}

export interface SetupScreenProps {
  allDecks: readonly Deck[];
  config: GameConfig;
  playerNamesDraft: readonly string[];
  customCardsDraft: readonly Card[];
  playerProfiles?: Readonly<Record<string, PlayerDraftProfile>>;
  onChangePlayerProfile?: (name: string, profile: PlayerDraftProfile) => void;
  onChangePairingMode?: (mode: 'off' | 'any' | 'opposite') => void;
  recentPlayers: readonly string[];
  hasExistingActiveSession: boolean;
  onChangePlayerNames: (names: string[]) => void;
  onChangeCustomCards: (cards: Card[]) => void;
  onBackToLobby: () => void;
  onStartSkipNames: () => void;
  onStartWithSetup: () => void;
}

export function SetupScreen({
  allDecks,
  config,
  playerNamesDraft,
  customCardsDraft,
  playerProfiles = {},
  onChangePlayerProfile = () => {},
  onChangePairingMode = () => {},
  recentPlayers,
  hasExistingActiveSession,
  onChangePlayerNames,
  onChangeCustomCards,
  onBackToLobby,
  onStartSkipNames,
  onStartWithSetup,
}: SetupScreenProps) {
  const [nameInput, setNameInput] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [customOpen, setCustomOpen] = useState(customCardsDraft.length > 0);
  const [customInput, setCustomInput] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  const [pendingStartAction, setPendingStartAction] = useState<'skip' | 'full' | null>(null);

  const metricsWithCustom = useMemo(
    () => estimateDeckBuild(config, allDecks, customCardsDraft),
    [config, allDecks, customCardsDraft],
  );
  const metricsSkip = useMemo(
    () => estimateDeckBuild(config, allDecks, []),
    [config, allDecks],
  );

  const level2Enabled = config.heatLevels.includes(2);

  const handleAddPlayer = (e?: FormEvent) => {
    e?.preventDefault();
    if (playerNamesDraft.length >= MAX_PLAYERS) {
      setNameError(`Tối đa ${MAX_PLAYERS} người chơi trong một bàn.`);
      return;
    }
    const res = validatePlayerName(nameInput, playerNamesDraft);
    if (!res.ok) {
      setNameError(res.error ?? 'Tên không hợp lệ.');
      return;
    }
    setNameError(null);
    onChangePlayerNames([...playerNamesDraft, res.value]);
    setNameInput('');
  };

  const handleRemovePlayer = (index: number) => {
    setNameError(null);
    onChangePlayerNames(playerNamesDraft.filter((_, i) => i !== index));
  };

  const handleReuseRecent = () => {
    setNameError(null);
    onChangePlayerNames(recentPlayers.slice(0, MAX_PLAYERS));
  };

  const handleAddCustomCard = (e?: FormEvent) => {
    e?.preventDefault();
    if (customCardsDraft.length >= MAX_CUSTOM_CARDS) {
      setCustomError(`Tối đa ${MAX_CUSTOM_CARDS} câu hỏi nội bộ mỗi ván.`);
      return;
    }
    const res = validateCustomPrompt(customInput);
    if (!res.ok) {
      setCustomError(res.error ?? 'Câu hỏi không hợp lệ.');
      return;
    }
    setCustomError(null);
    const newCard: Card = {
      id: generateSafeId('custom'),
      deckId: 'custom_local',
      type: 'dare',
      level: 2,
      text: res.value,
      requiresPlayers: res.requiresPlayers,
      isCustom: true,
    };
    onChangeCustomCards([...customCardsDraft, newCard]);
    setCustomInput('');
  };

  const handleRemoveCustomCard = (id: string) => {
    setCustomError(null);
    onChangeCustomCards(customCardsDraft.filter((c) => c.id !== id));
  };

  const requestStart = (mode: 'skip' | 'full') => {
    if (hasExistingActiveSession) {
      setPendingStartAction(mode);
      return;
    }
    if (mode === 'skip') {
      onStartSkipNames();
    } else {
      onStartWithSetup();
    }
  };

  const pairingMode = config.pairingMode ?? 'off';
  const optedIn = playerNamesDraft.filter((name) => playerProfiles[name]?.pairingConsent);
  const pairingReady = pairingMode === 'any' ? optedIn.length >= 2 : optedIn.some((name) => playerProfiles[name]?.gender === 'male') && optedIn.some((name) => playerProfiles[name]?.gender === 'female');
  const canStartFull = metricsWithCustom.finalCardCount > 0;
  const canStartSkip = metricsSkip.finalCardCount > 0;

  return (
    <div className="app-shell-height flex flex-col">
      <main className="party-setup-main mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 pt-4 pb-44 safe-top">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToLobby}
            data-testid="setup-back-btn"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/12 bg-white/5 px-3.5 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Cài đặt
          </button>

          <span className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-bold text-slate-200">
            {metricsWithCustom.finalCardCount} lá sẵn sàng
          </span>
        </header>

        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Ai tham gia?
          </h1>
          <p className="text-sm text-slate-300">
            Nhập tên (biệt danh vui cũng được) để thẻ tự gọi tên công bằng, hoặc bỏ qua để chơi ngay.
          </p>
        </div>

        {/* Players Section */}
        <section
          aria-labelledby="players-section-title"
          className="space-y-3 rounded-3xl border border-white/12 bg-[#111827]/80 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="players-section-title"
              className="inline-flex items-center gap-2 text-sm font-bold text-white"
            >
              <Users className="h-4 w-4 text-rose-400" aria-hidden="true" />
              Danh sách người chơi ({playerNamesDraft.length}/{MAX_PLAYERS})
            </h2>

            {recentPlayers.length > 0 && (
              <button
                type="button"
                onClick={handleReuseRecent}
                data-testid="reuse-recent-players-btn"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/12"
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Dùng lại nhóm gần nhất ({recentPlayers.length})
              </button>
            )}
          </div>

          <form onSubmit={handleAddPlayer} className="flex gap-2">
            <label htmlFor="player-name-input" className="sr-only">
              Tên người chơi
            </label>
            <input
              id="player-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (nameError) setNameError(null);
              }}
              maxLength={MAX_PLAYER_NAME_LENGTH}
              placeholder="Nhập tên hoặc biệt danh..."
              data-testid="player-name-input"
              className="min-h-[48px] min-w-0 flex-1 rounded-2xl border border-white/15 bg-zinc-950/90 px-4 text-base text-white placeholder:text-slate-500 focus:border-rose-400"
            />
            <button
              type="submit"
              disabled={playerNamesDraft.length >= MAX_PLAYERS}
              data-testid="add-player-btn"
              className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-2xl bg-rose-500 px-4 text-sm font-bold text-white transition hover:bg-rose-400 disabled:bg-zinc-700 disabled:text-zinc-400"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Thêm
            </button>
          </form>

          {nameError && (
            <p className="text-xs font-medium text-rose-300" role="alert">
              {nameError}
            </p>
          )}

          {playerNamesDraft.length > 0 ? (
            <div
              className="card-scroll-area flex max-h-44 flex-wrap gap-2 overflow-y-auto pt-1"
              data-testid="player-chips-list"
            >
              {playerNamesDraft.map((name, idx) => (
                <span
                  key={`${name}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 py-1 pr-1 pl-3.5 text-sm font-semibold text-white"
                >
                  <span className="max-w-[180px] truncate">{name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(idx)}
                    aria-label={`Xóa người chơi ${name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Chưa nhập tên nào — ván vẫn chơi bình thường với cách gọi “Người tới lượt”.
            </p>
          )}
        </section>

        {/* Optional consensual pair selection */}
        <section className="party-pair-section" aria-labelledby="pairing-title">
          <div className="party-pair-heading">
            <span className="party-pair-icon"><HeartHandshake size={23}/></span>
            <div><h2 id="pairing-title">Thử thách tình cảm</h2><p>Ghép cặp khi cả hai muốn tham gia.</p></div>
          </div>
          <div className="party-pair-mode">
            {([{mode:'off',label:'Tắt'},{mode:'opposite',label:'Nam – nữ'},{mode:'any',label:'Bất kỳ'}] as const).map((item) => (
              <button key={item.mode} type="button" aria-pressed={pairingMode === item.mode} data-testid={`pair-mode-${item.mode}`} className={pairingMode === item.mode ? 'is-active' : ''} onClick={() => onChangePairingMode(item.mode)}>{item.label}</button>
            ))}
          </div>
          {pairingMode !== 'off' && (
            <div className="party-pair-profiles">
              <p className="party-pair-hint">Chỉ đánh dấu đồng ý sau khi từng người xác nhận trực tiếp. Danh sách không được chia sẻ ra ngoài thiết bị.</p>
              {playerNamesDraft.map((name, index) => {
                const profile = playerProfiles[name] ?? {};
                return <div key={name} className="party-pair-profile">
                  <strong>{name}</strong>
                  <select aria-label={`Giới tính tự chọn của ${name}`} value={profile.gender ?? 'unspecified'} onChange={(e) => onChangePlayerProfile(name, {...profile, gender: e.target.value as PlayerDraftProfile['gender']})} data-testid={`player-gender-${index}`}>
                    <option value="unspecified">Không chọn</option><option value="male">Nam</option><option value="female">Nữ</option><option value="other">Khác</option>
                  </select>
                  <label><input type="checkbox" checked={profile.pairingConsent ?? false} onChange={(e) => onChangePlayerProfile(name,{...profile,pairingConsent:e.target.checked})} data-testid={`player-consent-${index}`}/> Đồng ý</label>
                </div>;
              })}
              <p role="status" className="party-pair-hint">{pairingReady ? 'Đã có cặp phù hợp. Có thể bỏ qua bất kỳ thử thách nào.' : 'Chưa có đủ người đồng ý phù hợp. Ván vẫn chơi bình thường, không ép ghép cặp.'}</p>
            </div>
          )}
        </section>

        {/* Custom Inside Jokes Accordion */}
        <section
          aria-labelledby="custom-section-title"
          className="overflow-hidden rounded-3xl border border-white/12 bg-[#111827]/80"
        >
          <button
            type="button"
            onClick={() => setCustomOpen((o) => !o)}
            aria-expanded={customOpen}
            data-testid="custom-accordion-toggle"
            className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-white/5"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <div>
                <h2 id="custom-section-title" className="text-sm font-bold text-white">
                  Thêm câu hỏi nội bộ ({customCardsDraft.length}/{MAX_CUSTOM_CARDS})
                </h2>
                <p className="text-xs text-slate-400">
                  Câu “chỉ hội mình hiểu”, mặc định thử thách mức Vừa (2)
                </p>
              </div>
            </div>
            {customOpen ? (
              <ChevronUp className="h-5 w-5 text-slate-300" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-5 w-5 text-slate-300" aria-hidden="true" />
            )}
          </button>

          {customOpen && (
            <div className="space-y-3 border-t border-white/10 p-4">
              {!level2Enabled && (
                <div
                  role="status"
                  data-testid="custom-level2-warning"
                  className="flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                  <span>
                    Mức <strong>Vừa (2)</strong> đang tắt ở Lobby nên câu hỏi nội bộ sẽ không được
                    trộn vào ván này. Quay lại Lobby bật mức Vừa nếu bạn muốn xào chung.
                  </span>
                </div>
              )}

              <p className="text-xs leading-relaxed text-slate-300">
                Mẹo: dùng <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">{'{A}'}</code>{' '}
                cho người tới lượt và{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">{'{B}'}</code>{' '}
                cho người thứ hai (tối đa {MAX_CUSTOM_CARD_LENGTH} ký tự).
              </p>

              <form onSubmit={handleAddCustomCard} className="space-y-2">
                <label htmlFor="custom-card-input" className="sr-only">
                  Nội dung câu hỏi nội bộ
                </label>
                <textarea
                  id="custom-card-input"
                  rows={2}
                  value={customInput}
                  onChange={(e) => {
                    setCustomInput(e.target.value);
                    if (customError) setCustomError(null);
                  }}
                  maxLength={MAX_CUSTOM_CARD_LENGTH}
                  placeholder="VD: {A} kể lại pha đi ăn khuya nhớ đời cùng {B}."
                  data-testid="custom-prompt-input"
                  className="w-full rounded-2xl border border-white/15 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    {customInput.trim().length}/{MAX_CUSTOM_CARD_LENGTH} ký tự
                  </span>
                  <button
                    type="submit"
                    disabled={customCardsDraft.length >= MAX_CUSTOM_CARDS}
                    data-testid="add-custom-prompt-btn"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-4 text-xs font-extrabold text-zinc-950 transition hover:bg-amber-300 disabled:bg-zinc-700 disabled:text-zinc-400"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Thêm câu này
                  </button>
                </div>
              </form>

              {customError && (
                <p className="text-xs font-medium text-rose-300" role="alert" data-testid="custom-prompt-error">
                  {customError}
                </p>
              )}

              {customCardsDraft.length > 0 && (
                <ul className="space-y-2" data-testid="custom-cards-list">
                  {customCardsDraft.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-start justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-slate-100"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="break-words text-sm leading-snug text-white">{c.text}</p>
                        <span className="inline-block rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-300">
                          {c.requiresPlayers === 2
                            ? 'Gọi 2 người ({A} & {B})'
                            : c.requiresPlayers === 1
                              ? 'Gọi 1 người ({A})'
                              : 'Cả bàn'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomCard(c.id)}
                        aria-label="Xóa câu hỏi nội bộ này"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Sticky Bottom Dual CTAs */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#09090B]/94 backdrop-blur-md safe-bottom">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 px-4 pt-3 pb-1 sm:flex-row">
          <button
            type="button"
            disabled={!canStartSkip}
            onClick={() => requestStart('skip')}
            data-testid="setup-skip-play-btn"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm font-bold text-slate-100 transition hover:bg-white/14 disabled:opacity-50"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Bỏ qua &amp; Chơi ngay ({metricsSkip.finalCardCount} lá)
          </button>

          <button
            type="button"
            disabled={!canStartFull}
            onClick={() => requestStart('full')}
            data-testid="setup-start-game-btn"
            className="inline-flex min-h-[52px] flex-[1.3] items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-zinc-950 shadow-lg transition hover:bg-slate-200 disabled:bg-zinc-700 disabled:text-zinc-400"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            Xào bài &amp; Bắt đầu ({metricsWithCustom.finalCardCount} lá)
          </button>
        </div>
      </footer>

      <ConfirmDialog
        open={pendingStartAction !== null}
        title="Bắt đầu ván mới?"
        description="Hiện đang có một ván chơi dở trên máy. Bắt đầu ván mới sẽ thay thế ván cũ đó."
        onClose={() => setPendingStartAction(null)}
        actions={[
          {
            label: 'Hủy',
            variant: 'secondary',
            onClick: () => setPendingStartAction(null),
          },
          {
            label: 'Tạo ván mới',
            variant: 'primary',
            onClick: () => {
              const mode = pendingStartAction;
              setPendingStartAction(null);
              if (mode === 'skip') onStartSkipNames();
              else onStartWithSetup();
            },
          },
        ]}
      />
    </div>
  );
}
