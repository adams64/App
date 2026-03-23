import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { CardBadge } from '../components/CardBadge';
import { formatMinutes, formatTime, formatDate } from '../utils/helpers';
import { ChevronLeft, Trophy } from 'lucide-react';

export function MatchSummary() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const matches = useAppStore((s) => s.matches);
  const teams = useAppStore((s) => s.teams);

  const match = matches.find((m) => m.id === matchId);
  const team = match ? teams.find((t) => t.id === match.teamId) : undefined;

  if (!match || !team) return null;

  const sorted = [...match.players].sort(
    (a, b) => b.session.totalSeconds - a.session.totalSeconds
  );

  const totalMatchSecs = match.elapsedSeconds;
  const result = match.scoreUs > match.scoreThem ? 'W' : match.scoreUs < match.scoreThem ? 'L' : 'D';
  const resultColor = result === 'W' ? 'text-green-400' : result === 'L' ? 'text-red-400' : 'text-yellow-400';

  return (
    <div className="flex flex-col min-h-screen bg-gray-950">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 bg-slate-900 border-b border-slate-800">
        <button onClick={() => navigate(`/team/${match.teamId}`)} className="p-1.5 rounded-lg hover:bg-slate-800">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-xs text-slate-400">{formatDate(match.date)}</p>
          <p className="text-sm font-bold">Match Summary</p>
        </div>
        <div className="w-8" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Result card */}
        <div className="card text-center">
          <div className="flex items-center justify-center gap-4 mb-2">
            <Trophy size={20} className={resultColor} />
            <span className={`text-4xl font-black ${resultColor}`}>{result}</span>
            <Trophy size={20} className={resultColor} />
          </div>
          <p className="text-2xl font-bold">
            {team.name} <span className="text-green-400">{match.scoreUs}</span>
            <span className="text-slate-500 mx-2">–</span>
            <span className="text-red-400">{match.scoreThem}</span> {match.opponent}
          </p>
          <p className="text-slate-400 text-sm mt-1">
            {match.venue === 'home' ? '🏠 Home' : '✈️ Away'} · {formatTime(totalMatchSecs)}
          </p>
        </div>

        {/* Player time table */}
        <div className="card">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3">
            Playing Time
          </h2>
          <div className="space-y-2">
            {sorted.map((p) => {
              const pct = totalMatchSecs > 0 ? (p.session.totalSeconds / totalMatchSecs) * 100 : 0;
              return (
                <div key={p.id} className="flex items-center gap-3">
                  <PlayerAvatar player={p} size="sm" showNumber />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-medium truncate">{p.name}</span>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        {p.cards.map((c) => <CardBadge key={c.id} color={c.color} />)}
                        <span className="text-xs text-slate-400 font-mono">
                          {formatMinutes(p.session.totalSeconds)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-600 rounded-full transition-all"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cards summary */}
        {match.players.some((p) => p.cards.length > 0) && (
          <div className="card">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3">Cards</h2>
            <div className="space-y-2">
              {match.players.filter((p) => p.cards.length > 0).map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <PlayerAvatar player={p} size="sm" showNumber />
                  <span className="text-sm font-medium flex-1">{p.name}</span>
                  <div className="flex gap-1">
                    {p.cards.map((c) => (
                      <div key={c.id} className="flex flex-col items-center">
                        <CardBadge color={c.color} size="md" />
                        <span className="text-[9px] text-slate-500">{c.minute}'</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={() => navigate(`/team/${match.teamId}`)}
          className="btn-primary w-full"
        >
          Back to Team
        </button>
      </div>
    </div>
  );
}
