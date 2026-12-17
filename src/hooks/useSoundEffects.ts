import { useCallback, useEffect, useRef } from 'react';

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export interface SoundEffectsApi {
  unlockAudio: () => void;
  playCardFlip: () => void;
  playCountdownBeep: (accent?: boolean) => void;
  playFinishChime: () => void;
  playSoftClick: () => void;
  vibrateShort: () => void;
  vibrateFinish: () => void;
}

/**
 * Pure Web Audio API synthesizer + feature-detected Vibration API.
 * Never throws when blocked/unsupported, never mutates game state,
 * always stops and disconnects audio nodes cleanly.
 */
export function useSoundEffects(
  soundEnabled: boolean,
  vibrationEnabled: boolean,
): SoundEffectsApi {
  const ctxRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const vibrationEnabledRef = useRef(vibrationEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    vibrationEnabledRef.current = vibrationEnabled;
  }, [vibrationEnabled]);

  useEffect(() => {
    return () => {
      const ctx = ctxRef.current;
      ctxRef.current = null;
      if (ctx && ctx.state !== 'closed') {
        void ctx.close().catch(() => {});
      }
    };
  }, []);

  const ensureContext = useCallback((): AudioContext | null => {
    if (!soundEnabledRef.current) return null;
    if (typeof window === 'undefined') return null;
    try {
      if (!ctxRef.current) {
        const AudioCtor =
          window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
        if (!AudioCtor) return null;
        ctxRef.current = new AudioCtor();
      }
      if (ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  const unlockAudio = useCallback(() => {
    void ensureContext();
  }, [ensureContext]);

  const playCardFlip = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Soft tactile card swish (short filtered white noise)
      const duration = 0.085;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        const env = Math.sin((i / sampleCount) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.28;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + duration);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.onended = () => {
        noise.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      noise.start(now);
      noise.stop(now + duration);
    } catch {
      // Safe no-op if browser blocks playback
    }
  }, [ensureContext]);

  const playCountdownBeep = useCallback(
    (accent = false) => {
      const ctx = ensureContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(accent ? 880 : 620, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(accent ? 0.16 : 0.11, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
        osc.start(now);
        osc.stop(now + 0.12);
      } catch {
        // Safe no-op
      }
    },
    [ensureContext],
  );

  const playFinishChime = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [587.33, 880]; // D5 -> A5 warm chime
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.15, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
        osc.start(start);
        osc.stop(start + 0.38);
      });
    } catch {
      // Safe no-op
    }
  }, [ensureContext]);

  const playSoftClick = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + 0.055);
    } catch {
      // Safe no-op
    }
  }, [ensureContext]);

  const vibrateShort = useCallback(() => {
    if (!vibrationEnabledRef.current) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(20);
      }
    } catch {
      // ignore
    }
  }, []);

  const vibrateFinish = useCallback(() => {
    if (!vibrationEnabledRef.current) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([75, 40, 100]);
      }
    } catch {
      // ignore
    }
  }, []);

  return {
    unlockAudio,
    playCardFlip,
    playCountdownBeep,
    playFinishChime,
    playSoftClick,
    vibrateShort,
    vibrateFinish,
  };
}
