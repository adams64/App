import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { CardBadge } from '../components/CardBadge';
import { formatMinutes, formatDate } from '../utils/helpers';
import { ChevronLeft } from 'lucide-react';
import type { Match } from '../types';

type Period = 'all' | 'month' | 'season';

export function StatsPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const teams = useAppStore((s) => s.teams);
  const matches = useAppStore((s) => s.matches);

  const team = teams.find((t) => t.id === teamId);
  const [period, setPeriod] = useState<Period>('season');

  if (!team) return null;

  const now = new Date();
  const seasonStart = new Date(team.seasonStartDate);

  const filterMatches = (m: Match): boolean => {
    if (m.teamId !== teamId || m.status !== 'finished') return false;
    const d = new Date(m.date);
    if (period === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    if (period === 'season') {
      return d >= seasonStart;
    }
    return true;
  };

  const relevantMatches = matches.filter(filterMatches);

  // Aggregate per player
  const stats: Record<string, {
    name: string; number: number; avatarColor: string;
    totalSeconds: number; matchesPlayed: number;
    greenCards: number; yellowCards: number; redCards: number;
  }> = {};

  for (const p of team.players) {
    stats[p.id] = {
      name: p.name, number: p.number, avatarColor: p.avatarColor,
      totalSeconds: 0, matchesPlayed: 0,
      greenCards: 0, yellowCards: 0, redCards: 0,
    };
  }

  for (const m of relevantMatches) {
    for (const mp of m.players) {
      if (!stats[mp.id]) continue;
      if (mp.session.totalSeconds > 0 || mp.isOnPitch) {
        stats[mp.id].matchesPlayed++;
      }
      stats[mp.id].totalSeconds += mp.session.totalSeconds;
      for (const c of mp.cards) {
        if (c.color === 'green') stats[mp.id].greenCards++;
        else if (c.color === 'yellow') stats[mp.id].yellowCards++;
        else stats[mp.id].redCards++;
      }
    }
  }

  const sorted = Object.entries(stats).sort(
    ([, a], [, b]) => b.totalSeconds - a.totalSeconds
  );

  const maxSecs = Math.max(...sorted.map(([, s]) => s.totalSeconds), 1);

  const periodLabel = {
    all: 'All Time',
    month: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
    season: `Season ${seasonStart.getFullYear()}/${(seasonStart.getFullYear() + 1).toString().slice(2)}`,
  }[period];

  const wins = relevantMatches.filter((m) => m.scoreUs > m.scoreThem).length;
  const draws = relevantMatches.filter((m) => m.scoreUs === m.scoreThem).length;
  const losses = relevantMatches.filter((m) => m.scoreUs < m.scoreThem).length;
  const goalsFor = relevantMatches.reduce((s, m) => s + m.scoreUs, 0);
  const goalsAgainst = relevantMatches.reduce((s, m) => s + m.scoreThem, 0);

  return (
    <div className="flex flex-col min-h-screen bg-gray-950">
      <div className="flex items-center justify-between px-3 py-3 bg-slate-900 border-b border-slate-800">
        <button onClick={() => navigate(`/team/${teamId}`)} className="p-1.5 rounded-lg hover:bg-slate-800">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-sm font-bold">{team.name}</p>
          <p className="text-xs text-slate-400">{periodLabel}</p>
        </div>
        <div className="w-8" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Period selector */}
        <div className="flex gap-2 bg-slate-900 p-1 rounded-xl">
          {(['month', 'season', 'all'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                period === p ? 'bg-green-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {p === 'month' ? 'This Month' : p === 'season' ? 'Season' : 'All Time'}
            </button>
          ))}
        </div>

        {/* Team record */}
        <div className="card">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Team Record</h2>
          <div className="grid grid-cols-5 gap-2 text-center">
            <div>
              <p className="text-2xl font-black text-white">{relevantMatches.length}</p>
              <p className="text-xs text-slate-400">Played</p>
            </div>
            <div>
              <p className="text-2xl font-black text-green-400">{wins}</p>
              <p className="text-xs text-slate-400">Won</p>
            </div>
            <div>
              <p className="text-2xl font-black text-yellow-400">{draws}</p>
              <p className="text-xs text-slate-400">Draw</p>
            </div>
            <div>
              <p className="text-2xl font-black text-red-400">{losses}</p>
              <p className="text-xs text-slate-400">Lost</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">{goalsFor}<span className="text-slate-500">–</span>{goalsAgainst}</p>
              <p className="text-xs text-slate-400">Goals</p>
            </div>
          </div>
        </div>

        {/* Playing time fairness */}
        <div className="card">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
            Playing Time Fairness
          </h2>
          {sorted.length === 0 && (
            <p className="text-slate-500 text-sm text-center py-4">No matches played yet</p>
          )}
          <div className="space-y-3">
            {sorted.map(([id, s]) => (
              <div key={id} className="flex items-center gap-3">
                <PlayerAvatar
                  player={{ name: s.name, number: s.number, avatarColor: s.avatarColor }}
                  size="sm"
                  showNumber
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate">{s.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {s.greenCards > 0 && <><CardBadge color="green" /><span className="text-xs text-slate-500">{s.greenCards}</span></>}
                      {s.yellowCards > 0 && <><CardBadge color="yellow" /><span className="text-xs text-slate-500">{s.yellowCards}</span></>}
                      {s.redCards > 0 && <><CardBadge color="red" /><span className="text-xs text-slate-500">{s.redCards}</span></>}
                      <span className="text-xs text-slate-300 font-mono ml-1">{formatMinutes(s.totalSeconds)}</span>
                    </div>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(s.totalSeconds / maxSecs) * 100}%`,
                        backgroundColor: s.avatarColor,
                      }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{s.matchesPlayed} matches</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Match history */}
        <div className="card">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Match History</h2>
          {relevantMatches.length === 0 && (
            <p className="text-slate-500 text-sm text-center py-4">No matches in this period</p>
          )}
          <div className="space-y-2">
            {[...relevantMatches].reverse().map((m) => {
              const r = m.scoreUs > m.scoreThem ? 'W' : m.scoreUs < m.scoreThem ? 'L' : 'D';
              const rc = r === 'W' ? 'text-green-400 bg-green-900/40' : r === 'L' ? 'text-red-400 bg-red-900/40' : 'text-yellow-400 bg-yellow-900/40';
              return (
                <button
                  key={m.id}
                  onClick={() => navigate(`/match/${m.id}/summary`)}
                  className="w-full flex items-center gap-3 bg-slate-800/60 hover:bg-slate-800 rounded-lg px-3 py-2.5 text-left transition-colors"
                >
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-black shrink-0 ${rc}`}>{r}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">vs {m.opponent}</p>
                    <p className="text-xs text-slate-400">{formatDate(m.date)} · {m.venue}</p>
                  </div>
                  <span className="text-sm font-bold text-slate-300">
                    {m.scoreUs}–{m.scoreThem}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
