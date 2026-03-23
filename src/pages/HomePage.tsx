import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Plus, Zap, ChevronRight } from 'lucide-react';

export function HomePage() {
  const navigate = useNavigate();
  const teams = useAppStore((s) => s.teams);
  const createTeam = useAppStore((s) => s.createTeam);
  const setActiveTeam = useAppStore((s) => s.setActiveTeam);
  const matches = useAppStore((s) => s.matches);

  const [showCreate, setShowCreate] = useState(false);
  const [teamName, setTeamName] = useState('');

  const handleCreate = () => {
    if (!teamName.trim()) return;
    const team = createTeam(teamName.trim());
    setActiveTeam(team.id);
    setShowCreate(false);
    setTeamName('');
    navigate(`/team/${team.id}`);
  };

  const liveMatch = matches.find((m) => m.status === 'live' || m.status === 'halftime');

  return (
    <div className="flex flex-col min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-700 rounded-xl flex items-center justify-center">
            <Zap size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white leading-tight">SubTracker</h1>
            <p className="text-xs text-slate-400">Grassroots Hockey · Fair Play</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Live match banner */}
        {liveMatch && (
          <button
            onClick={() => navigate(`/match/${liveMatch.id}`)}
            className="w-full bg-green-700/25 border-2 border-green-600/60 rounded-2xl px-4 py-4 flex items-center justify-between hover:bg-green-700/35 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
              <div className="text-left">
                <p className="text-sm text-green-300 font-bold">Live Match</p>
                <p className="text-xs text-slate-400">
                  vs {liveMatch.opponent} · {liveMatch.scoreUs}–{liveMatch.scoreThem}
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-green-400" />
          </button>
        )}

        {/* Teams */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">My Teams</h2>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-1 text-green-400 text-sm font-semibold hover:text-green-300"
            >
              <Plus size={16} /> New Team
            </button>
          </div>

          {teams.length === 0 ? (
            <div
              className="bg-slate-900/60 border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center cursor-pointer hover:border-green-700 transition-colors"
              onClick={() => setShowCreate(true)}
            >
              <div className="w-14 h-14 bg-green-900/40 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Plus size={24} className="text-green-400" />
              </div>
              <p className="font-bold text-white mb-1">Create Your First Team</p>
              <p className="text-sm text-slate-400">
                Start tracking subs, cards, and playing time
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {teams.map((team) => {
                const teamMatches = matches.filter((m) => m.teamId === team.id);
                const activeM = teamMatches.find((m) => m.status === 'live' || m.status === 'setup' || m.status === 'halftime');
                return (
                  <button
                    key={team.id}
                    onClick={() => { setActiveTeam(team.id); navigate(`/team/${team.id}`); }}
                    className="w-full bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-2xl px-4 py-4 text-left flex items-center gap-4 transition-colors"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-green-700 to-green-900 rounded-xl flex items-center justify-center shrink-0">
                      <span className="text-xl font-black text-white">
                        {team.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white truncate">{team.name}</p>
                      <p className="text-xs text-slate-400">
                        {team.players.length} players · {teamMatches.filter((m) => m.status === 'finished').length} matches
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {activeM && (
                        <span className="text-xs bg-green-700/40 text-green-400 font-bold px-2 py-0.5 rounded-full">
                          {activeM.status === 'setup' ? 'Ready' : 'LIVE'}
                        </span>
                      )}
                      <ChevronRight size={16} className="text-slate-600" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Feature highlights */}
        {teams.length === 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">Features</h2>
            {[
              { emoji: '⏱', title: 'Big match timer', desc: 'Timed halves with beep alerts for subs' },
              { emoji: '↔️', title: 'Drag & drop subs', desc: 'Move players on/off pitch instantly' },
              { emoji: '🟩🟨🟥', title: 'Card tracking', desc: 'Issue green, yellow and red cards in-game' },
              { emoji: '📊', title: 'Fairness stats', desc: 'Season & monthly playing time breakdowns' },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3 bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3">
                <span className="text-xl">{f.emoji}</span>
                <div>
                  <p className="font-semibold text-sm text-white">{f.title}</p>
                  <p className="text-xs text-slate-400">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create team modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 flex items-end z-50" onClick={() => setShowCreate(false)}>
          <div className="bg-slate-900 border-t border-slate-700 w-full p-5 rounded-t-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">New Team</h3>
            <input
              autoFocus
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-green-500"
              placeholder="e.g. Westfield U14s"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowCreate(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleCreate} className="btn-primary flex-1" disabled={!teamName.trim()}>
                Create Team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
