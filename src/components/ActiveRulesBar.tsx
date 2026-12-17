import { useState } from 'react';
import { ChevronRight, Zap } from 'lucide-react';
import type { ActiveRule } from '../types/game';
import { ConfirmDialog } from './ConfirmDialog';

export interface ActiveRulesBarProps {
  rules: readonly ActiveRule[];
}

/**
 * Compact active rules strip pinned right beneath Top Bar.
 * Renders nothing when 0 rules are active (zero wasted vertical space).
 * Tap any rule to inspect full text without obscuring the playing card.
 */
export function ActiveRulesBar({ rules }: ActiveRulesBarProps) {
  const [selectedRule, setSelectedRule] = useState<ActiveRule | null>(null);

  if (rules.length === 0) {
    return null;
  }

  return (
    <>
      <div
        className="mx-auto w-full max-w-xl px-4 pb-1"
        aria-label="Các luật ngầm đang hiệu lực"
      >
        <div className="flex flex-col gap-1.5">
          {rules.slice(0, 2).map((rule) => (
            <button
              key={rule.cardId}
              type="button"
              onClick={() => setSelectedRule(rule)}
              className="group flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-950/60 px-3.5 py-2 text-left transition hover:border-emerald-400/60 hover:bg-emerald-950/80"
              aria-label={`Xem luật ngầm: ${rule.text}. Còn ${rule.remainingTurns} lượt`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Zap className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span className="truncate text-xs font-medium text-emerald-50 sm:text-sm">
                  {rule.text}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <span className="rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-emerald-200">
                  Còn {rule.remainingTurns} lượt
                </span>
                <ChevronRight
                  className="h-4 w-4 text-emerald-300 transition group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(selectedRule)}
        title="Luật ngầm đang hiệu lực"
        onClose={() => setSelectedRule(null)}
        actions={[
          {
            label: 'Đã hiểu',
            variant: 'primary',
            onClick: () => setSelectedRule(null),
          },
        ]}
      >
        {selectedRule && (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Còn {selectedRule.remainingTurns} lượt nữa
            </div>
            <p className="text-base leading-relaxed font-medium text-white">
              {selectedRule.text}
            </p>
            <p className="text-xs text-slate-400">
              Luật hoàn toàn tự nguyện — ai muốn bỏ qua vẫn có thể bấm Bỏ qua như bình thường.
            </p>
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
