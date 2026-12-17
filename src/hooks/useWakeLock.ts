import { useCallback, useEffect, useRef, useState } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
  removeEventListener: (type: 'release', listener: () => void) => void;
}

type NavigatorWithWakeLock = Omit<Navigator, 'wakeLock'> & {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
};

export interface WakeLockState {
  isSupported: boolean;
  isRequested: boolean;
  isActive: boolean;
  errorReason: string | null;
  toggle: () => void;
  setRequested: (next: boolean) => void;
}

function checkWakeLockSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const nav = navigator as NavigatorWithWakeLock;
  return Boolean(
    window.isSecureContext &&
      nav.wakeLock &&
      typeof nav.wakeLock.request === 'function',
  );
}

/**
 * Manages Screen Wake Lock API strictly when inside Table Mode and document is visible.
 * Handles async promise races, visibility re-acquisition, unsupported browsers, and honest state reporting.
 */
export function useWakeLock(
  isTableActive: boolean,
  initialRequested = true,
  onPreferenceChange?: (requested: boolean) => void,
): WakeLockState {
  const [isSupported] = useState<boolean>(() => checkWakeLockSupported());
  const [isRequested, setIsRequestedState] = useState<boolean>(initialRequested);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [errorReason, setErrorReason] = useState<string | null>(null);

  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const seqRef = useRef<number>(0);

  const releaseLock = useCallback(async () => {
    seqRef.current += 1;
    const current = sentinelRef.current;
    sentinelRef.current = null;
    setIsActive(false);
    if (current && !current.released) {
      try {
        await current.release();
      } catch {
        // Ignore release errors when browser already revoked lock
      }
    }
  }, []);

  const acquireLock = useCallback(async () => {
    if (!isSupported) {
      setIsActive(false);
      setErrorReason('Trình duyệt không hỗ trợ giữ sáng màn hình.');
      return;
    }
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      setIsActive(false);
      return;
    }
    if (sentinelRef.current && !sentinelRef.current.released) {
      setIsActive(true);
      setErrorReason(null);
      return;
    }

    const requestSeq = ++seqRef.current;
    try {
      const nav = navigator as NavigatorWithWakeLock;
      const sentinel = await nav.wakeLock!.request('screen');

      // Guard against race: user disabled or left Table Mode while awaiting promise
      if (requestSeq !== seqRef.current) {
        try {
          await sentinel.release();
        } catch {
          // ignore
        }
        return;
      }

      const handleReleased = () => {
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
          setIsActive(false);
        }
      };
      sentinel.addEventListener('release', handleReleased);
      sentinelRef.current = sentinel;
      setIsActive(true);
      setErrorReason(null);
    } catch (err) {
      if (requestSeq !== seqRef.current) return;
      setIsActive(false);
      const name = err instanceof Error ? err.name : 'Error';
      setErrorReason(
        name === 'NotAllowedError'
          ? 'Thiết bị tạm từ chối giữ sáng (tiết kiệm pin hoặc thiếu quyền).'
          : 'Không thể giữ sáng màn hình trên thiết bị này.',
      );
    }
  }, [isSupported]);

  useEffect(() => {
    if (!isTableActive || !isRequested) {
      void releaseLock();
      if (!isRequested) {
        setErrorReason(null);
      }
      return;
    }

    void acquireLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void acquireLock();
      } else {
        setIsActive(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      void releaseLock();
    };
  }, [isTableActive, isRequested, acquireLock, releaseLock]);

  const setRequested = useCallback(
    (next: boolean) => {
      setIsRequestedState(next);
      onPreferenceChange?.(next);
    },
    [onPreferenceChange],
  );

  const toggle = useCallback(() => {
    setIsRequestedState((prev) => {
      const next = !prev;
      onPreferenceChange?.(next);
      return next;
    });
  }, [onPreferenceChange]);

  return {
    isSupported,
    isRequested,
    isActive,
    errorReason,
    toggle,
    setRequested,
  };
}
