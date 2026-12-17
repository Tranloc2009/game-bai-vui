import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export interface PwaUpdateBannerProps {
  /** Never interrupt an active gameplay session on TableScreen */
  canPromptUpdate: boolean;
}

/**
 * Safe PWA Service Worker registration & manual update prompt.
 * Never force-reloads mid-game; only shows banner on Lobby/Recap when a new SW waits.
 */
export function PwaUpdateBanner({ canPromptUpdate }: PwaUpdateBannerProps) {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError() {
      // Silently ignore SW registration error in unsupported / non-HTTPS dev environments
    },
  });

  if (!needRefresh || !canPromptUpdate) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-20 left-4 z-40 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-[#111827]/95 px-4 py-3 text-sm text-slate-100 shadow-2xl backdrop-blur"
    >
      <div className="min-w-0">
        <p className="font-bold text-white">Đã có bản cập nhật mới</p>
        <p className="text-xs text-slate-300">Tải lại ngay để cập nhật offline cache mới nhất.</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-cyan-300"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Cập nhật
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          aria-label="Đóng thông báo cập nhật"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
