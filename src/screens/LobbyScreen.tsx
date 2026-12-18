import { useMemo, useState } from 'react';
import { ArrowRight, Check, CircleHelp, Flame, Layers, Play, Sparkles, Trash2, Users, WifiOff, Zap } from 'lucide-react';
import type { Card, Deck, GameConfig, GameLengthOption, GameSession, HeatLevel } from '../types/game';
import { estimateDeckBuild } from '../engine/deckBuilder';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EVENT_DECK_IDS } from '../components/deckMeta';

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
  { value: 30, label: '30' }, { value: 60, label: '60' }, { value: 100, label: '100' }, { value: 'all', label: 'Tất cả' },
];
const HEAT_OPTIONS: { levels: HeatLevel[]; label: string; caption: string; mark: string }[] = [
  { levels: [1], label: 'Chill thôi', caption: 'Khởi động nhẹ', mark: '✦' },
  { levels: [1, 2], label: 'Hơi lầy', caption: 'Hội bạn thân', mark: '✷' },
  { levels: [1, 2, 3], label: 'Lầy hết nấc', caption: 'Cả những câu khó đỡ', mark: '✺' },
];

export function LobbyScreen({
  thematicDecks, allDecks, config, customCardsDraft, resumableSession,
  onChangeConfig, onProceedToSetup, onResumeSession, onDiscardSession,
}: LobbyScreenProps) {
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const metrics = useMemo(() => estimateDeckBuild(config, allDecks, customCardsDraft), [config, allDecks, customCardsDraft]);
  const totalCatalog = useMemo(() => allDecks.reduce((sum, deck) => sum + deck.cards.length, 0), [allDecks]);
  const surpriseOn = config.includeWildcards;
  const canContinue = metrics.finalCardCount > 0;

  const changeSurprises = () => {
    const enabled = !surpriseOn;
    onChangeConfig({
      ...config,
      includeWildcards: enabled,
      selectedDeckIds: thematicDecks.map((deck) => deck.id).filter((id) => enabled || !EVENT_DECK_IDS.includes(id)),
    });
  };

  return (
    <div className="party-lobby app-shell-height">
      <main className="party-lobby-inner">
        <header className="party-nav">
          <div className="party-logo"><span className="party-logo-icon"><Layers size={22} strokeWidth={2.5} /></span><span>BỐC BÀI<span className="party-logo-dot">.</span></span></div>
          <span className="party-offline"><WifiOff size={14} /> Chơi offline</span>
        </header>
        {resumableSession && (
          <section aria-label="Tiếp tục ván đang chơi" data-testid="resume-session-banner" className="party-resume">
            <div><strong>Ván đang chờ bạn!</strong><p>Lá {resumableSession.currentIndex + 1} / {resumableSession.deckQueue.length} · {resumableSession.players.length || 'Không tên'} người chơi</p></div>
            <button type="button" onClick={onResumeSession} data-testid="resume-continue-btn"><Play size={16} fill="currentColor" /> Chơi tiếp</button>
            <button type="button" onClick={() => setConfirmDiscardOpen(true)} aria-label="Bỏ ván" className="party-icon-button" data-testid="resume-discard-btn"><Trash2 size={17} /></button>
          </section>
        )}
        <section className="party-hero">
          <div className="party-hero-copy">
            <p className="party-kicker"><span></span> Trò chơi nhóm · Truth or Dare</p>
            <h1>Thật lòng<br /><em>hay</em> thử thách<span className="party-logo-dot">?</span></h1>
            <p className="party-hero-description">Tụ tập đông đủ rồi thì bốc bài thôi. Từ chuyện crush, hội bạn đến mấy pha quê muốn độn thổ!</p>
            <div className="party-hero-facts"><span><Users size={17} /> 2–20 người</span><span><Layers size={17} /> {totalCatalog.toLocaleString('vi-VN')} lá</span></div>
          </div>
          <div className="party-hero-art" aria-hidden="true">
            <div className="party-orbit"></div>
            <div className="party-art-card party-art-dare">
              <div className="party-art-inset"><Zap className="party-art-symbol" strokeWidth={1.4}/><b>DARE</b><small>THỬ THÁCH</small><span>✷</span></div>
            </div>
            <div className="party-art-card party-art-truth">
              <div className="party-art-inset"><CircleHelp className="party-art-symbol" strokeWidth={1.4}/><b>TRUTH</b><small>SỰ THẬT</small><span>✦</span></div>
            </div>
            <div className="party-hero-ribbon"><Sparkles size={15}/> Chơi theo lượt</div>
          </div>
        </section>
        <section className="party-settings-grid">
          <div className="party-settings-block">
            <h2><Flame size={18}/> Mức độ</h2>
            <div className="party-heat-options">
              {HEAT_OPTIONS.map((option) => {
                const active = config.heatLevels.length === option.levels.length && option.levels.every((level) => config.heatLevels.includes(level));
                return <button type="button" key={option.label} aria-pressed={active} data-testid={`heat-level-${option.levels.length}`} onClick={() => onChangeConfig({...config, heatLevels: option.levels})} className={`party-heat-option ${active ? 'is-active' : ''}`}>
                  <span className="party-heat-mark">{option.mark}</span><span><strong>{option.label}</strong><small>{option.caption}</small></span>{active && <Check size={17} />}
                </button>;
              })}
            </div>
          </div>
          <div className="party-settings-block">
            <h2><Layers size={18}/> Số lượt chơi</h2>
            <div className="party-length-options">
              {LENGTH_OPTIONS.map((option) => <button type="button" key={option.value} aria-pressed={config.gameLength === option.value} data-testid={`game-length-${option.value}`} className={config.gameLength === option.value ? 'is-active' : ''} onClick={() => onChangeConfig({...config, gameLength: option.value})}>{option.label}</button>)}
            </div>
            <button type="button" role="switch" aria-checked={surpriseOn} data-testid="surprise-toggle" onClick={changeSurprises} className="party-surprise-toggle">
              <span className="party-surprise-icon"><Sparkles size={20}/></span>
              <span><strong>Thêm cú plot twist</strong><small>Chỉ tay, đấu phản xạ, luật bất ngờ</small></span>
              <span className={`party-switch ${surpriseOn ? 'is-on' : ''}`}><i></i></span>
            </button>
          </div>
        </section>
        <div className="party-start">
          <div><strong>{metrics.finalCardCount} lá sẵn sàng</strong><p>Không có câu trùng trong cùng ván.</p></div>
          <button type="button" disabled={!canContinue} onClick={onProceedToSetup} data-testid="lobby-continue-btn" className="party-primary-button">Vào kèo <ArrowRight size={20}/></button>
        </div>
        <p className="party-footnote">Vui là chính nha. Không thoải mái thì cứ bỏ qua, không ai ép ai.</p>
      </main>
      <ConfirmDialog open={confirmDiscardOpen} title="Bỏ ván đang chơi?" description="Ván cũ sẽ được xóa để tạo ván mới." onClose={() => setConfirmDiscardOpen(false)} actions={[
        {label:'Giữ lại',variant:'secondary',onClick:() => setConfirmDiscardOpen(false)},
        {label:'Xóa ván cũ',variant:'danger',onClick:() => {setConfirmDiscardOpen(false);onDiscardSession();}},
      ]}/>
    </div>
  );
}
