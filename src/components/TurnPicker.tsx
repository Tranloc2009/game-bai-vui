import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CircleHelp, RotateCw, Sparkles, Zap } from 'lucide-react';
import type { Player } from '../types/game';

type Choice = 'truth' | 'dare';
interface TurnPickerProps {
  players: readonly Player[];
  playerAId?: string;
  playerAName: string;
  availableChoices: readonly Choice[];
  onChoose: (choice: Choice) => void;
}
const WHEEL_COLORS = ['#5748d5', '#78468d', '#e76c81', '#554ac4', '#30adae', '#e0a146'];

export function TurnPicker({ players, playerAId, playerAName, availableChoices, onChoose }: TurnPickerProps) {
  const reduceMotion = useReducedMotion();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const timeoutRef = useRef<number | undefined>(undefined);
  const count = players.length;
  const entries = players.map((player, index) => ({
    ...player, angle: (index + .5) * 360 / count,
    color: WHEEL_COLORS[index % WHEEL_COLORS.length]!,
  }));
  const background = count > 0 ? `conic-gradient(${entries.map((entry, index) => `${entry.color} ${index * 100 / count}% ${(index + 1) * 100 / count}%`).join(', ')})` : 'linear-gradient(130deg,#5340b1,#70dfe0)';

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const handleSpin = () => {
    if (spinning || revealed || count === 0) return;
    const target = entries.find((entry) => entry.id === playerAId);
    const stopAt = target ? (360 - target.angle) % 360 : 0;
    const duration = reduceMotion ? 0 : 920;
    setSpinning(true);
    setRotation(720 + stopAt);
    timeoutRef.current = window.setTimeout(() => { setSpinning(false); setRevealed(true); }, duration);
  };

  return (
    <div className="party-turn-picker" data-testid="truth-dare-choice">
      <div className="party-turn-heading">
        <p className="party-kicker"><span/> LƯỢT CHƠI</p>
        <h1>{count > 0 && !revealed ? 'Ai là người tiếp theo?' : playerAName || 'Người tới lượt'}</h1>
        <p>{count > 0 && !revealed ? 'Quay vòng tên, hoặc chọn luôn một lá bài.' : 'Sẵn sàng chọn sự thật hay thử thách?'}</p>
      </div>
      {count > 0 && (
        <div className="party-wheel-area">
          <div className="party-wheel-frame">
            <span className="party-wheel-pointer" aria-hidden="true"/>
            <motion.div className="party-wheel-disc" style={{background}} animate={{rotate:rotation}} transition={{duration:reduceMotion ? 0 : .92,ease:[.12,.72,.19,1]}} aria-hidden="true">
              {entries.map((entry) => <span key={entry.id} className="party-wheel-name" style={{transform:`rotate(${entry.angle}deg) translateY(-49px) rotate(${-entry.angle}deg)`}}>{entry.name.trim().slice(0, 2).toUpperCase()}</span>)}
              <span className="party-wheel-hub"><Sparkles size={24}/></span>
            </motion.div>
          </div>
          <button type="button" onClick={handleSpin} data-testid="turn-spin-btn" disabled={spinning || revealed} className="party-spin-button"><RotateCw size={15}/> {spinning ? 'Đang quay…' : revealed ? 'Đã chọn lượt' : 'Quay chọn lượt'}</button>
        </div>
      )}
      <div className="party-choice-grid">
        <button type="button" className="party-choice-card party-choice-truth" data-testid="choose-truth-btn" disabled={spinning || !availableChoices.includes('truth')} onClick={() => onChoose('truth')}>
          <span className="party-choice-corner">T<span>✦</span></span><CircleHelp className="party-choice-icon" strokeWidth={1.5}/>
          <strong>TRUTH</strong><span>Sự thật</span><small>Trả lời thật lòng</small>
        </button>
        <button type="button" className="party-choice-card party-choice-dare" data-testid="choose-dare-btn" disabled={spinning || !availableChoices.includes('dare')} onClick={() => onChoose('dare')}>
          <span className="party-choice-corner">D<span>✷</span></span><Zap className="party-choice-icon" strokeWidth={1.5}/>
          <strong>DARE</strong><span>Thử thách</span><small>Dám chơi không?</small>
        </button>
      </div>
      {availableChoices.length < 2 && <p role="status" className="party-choice-note">Một loại bài đã hết trong ván này.</p>}
    </div>
  );
}
