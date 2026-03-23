import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';

/**
 * Returns live elapsed seconds for a match, ticking every second.
 * Also fires sub-alert beeps based on team settings.
 */
export function useMatchTimer(matchId: string | null) {
  const matches = useAppStore((s) => s.matches);
  const teams = useAppStore((s) => s.teams);
  const getMatchElapsed = useAppStore((s) => s.getMatchElapsed);

  const lastBeepAt = useRef<number>(-1);
  const audioCtx = useRef<AudioContext | null>(null);

  const beep = useCallback((freq = 880, duration = 0.2, count = 2) => {
    try {
      if (!audioCtx.current) {
        audioCtx.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      const ctx = audioCtx.current;
      const play = (offset: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + duration);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + duration + 0.01);
      };
      for (let i = 0; i < count; i++) play(i * (duration + 0.08));
    } catch {
      // Audio not available in this environment
    }
  }, []);

  useEffect(() => {
    if (!matchId) return;

    const tick = () => {
      const match = matches.find((m) => m.id === matchId);
      if (!match || match.status !== 'live') return;

      const team = teams.find((t) => t.id === match.teamId);
      if (!team?.settings.subAlertEnabled) return;

      const elapsed = getMatchElapsed(matchId);
      const alertInterval = team.settings.subAlertMinutes * 60;
      const bucket = Math.floor(elapsed / alertInterval);

      if (bucket > lastBeepAt.current && elapsed > 0) {
        lastBeepAt.current = bucket;
        beep(880, 0.15, 3);
      }
    };

    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [matchId, matches, teams, getMatchElapsed, beep]);

  return { beep };
}
