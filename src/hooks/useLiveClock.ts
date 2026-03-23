import { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

/** Returns live elapsed seconds, updating every second */
export function useLiveClock(matchId: string | null): number {
  const getMatchElapsed = useAppStore((s) => s.getMatchElapsed);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!matchId) return;
    const tick = () => setElapsed(getMatchElapsed(matchId));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [matchId, getMatchElapsed]);

  return elapsed;
}

/** Returns live seconds a player has been on pitch this stint */
export function usePlayerLiveTime(onAt: number | null, baseSecs: number): number {
  const [secs, setSecs] = useState(baseSecs);

  useEffect(() => {
    if (!onAt) {
      setSecs(baseSecs);
      return;
    }
    const tick = () => setSecs(baseSecs + Math.floor((Date.now() - onAt) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [onAt, baseSecs]);

  return secs;
}
