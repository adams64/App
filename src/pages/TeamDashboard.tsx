import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { formatDate } from '../utils/helpers';
import { Plus, BarChart2, Play, Trash2, ChevronLeft, Settings, Users } from 'lucide-react';

export function TeamDashboard() {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();

  const teams = useAppStore((s) => s.teams);
  const matches = useAppStore((s) => s.matches);
  const addPlayer = useAppStore((s) => s.addPlayer);
  const removePlayer = useAppStore((s) => s.removePlayer);
  const createMatch = useAppStore((s) => s.createMatch);
  const setActiveMatch = useAppStore((s) => s.setActiveMatch);

  const team = teams.find((t) => t.id === teamId);
  const teamMatches = matches.filter((m) => m.teamId === teamId);
  const activeMatch = teamMatches.find((m) => m.status === 'live' || m.status === 'setup' || m.status === 'halftime');

  const [tab, setTab] = useState<'matches' | 'squad'>('matches');
  const [showNewMatch, setShowNewMatch] = useState(false);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [opponent, setOpponent] = useState('');
  const [venue, setVenue] = useState<'home' | 'away'>('home');
  const [playerName, setPlayerName] = useState('');
  const [playerNumber, setPlayerNumber] = useState('');

  if (!team) return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-slate-400">Team not found</p>
    </div>
  );

  const isPro = team.subscription === 'coach' || team.subscription === 'club';

  const handleCreateMatch = () => {
    if (!opponent.trim() || !teamId) return;
    const match = createMatch(teamId, opponent.trim(), venue);
    setShowNewMatch(false);
    setOpponent('');
    navigate(`/match/${match.id}`);
  };

  const handleAddPlayer = () => {
    const num = parseInt(playerNumber);
    if (!playerName.trim() || isNaN(num) || !teamId) return;
    addPlayer(teamId, playerName.trim(), num);
    setPlayerName('');
    setPlayerNumber('');
    setShowAddPlayer(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 pt-4 pb-0">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigate('/')} className="p-1.5 rounded-lg hover:bg-slate-800">
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(`/team/${teamId}/settings`)} className="p-1.5 rounded-lg hover:bg-slate-800">
              <Settings size={18} />
            </button>
            <button onClick={() => navigate(`/team/${teamId}/stats`)} className="p-1.5 rounded-lg hover:bg-slate-800">
              <BarChart2 size={18} />
            </button>
          </div>
        </div>
        <div className="mb-4">
          <h1 className="text-2xl font-black text-white leading-tight">{team.name}</h1>
          <p className="text-slate-400 text-sm">
            {team.players.length} players · {isPro ? '⭐ ' + (team.subscription === 'club' ? 'Club' : 'Coach') : 'Free plan'}
          </p>
        </div>
        {/* Active match banner */}
        {activeMatch && (
          <button
            onClick={() => { setActiveMatch(activeMatch.id); navigate(`/match/${activeMatch.id}`); }}
            className="w-full mb-4 bg-green-700/30 border border-green-700/60 rounded-xl px-4 py-3 flex items-center justify-between hover:bg-green-700/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm font-semibold text-green-300">
                {activeMatch.status === 'setup' ? 'Match ready' : 'Live match'} vs {activeMatch.opponent}
              </span>
            </div>
            <Play size={16} className="text-green-400" />
          </button>
        )}
        {/* Tabs */}
        <div className="flex gap-4 border-b border-slate-800">
          {(['matches', 'squad'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
                tab === t ? 'border-green-500 text-white' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {t === 'matches' ? 'Matches' : 'Squad'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tab === 'matches' && (
          <>
            <button onClick={() => setShowNewMatch(true)} className="btn-primary w-full flex items-center justify-center gap-2">
              <Plus size={16} /> New Match
            </button>

            {teamMatches.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <Play size={32} className="mx-auto mb-2 opacity-30" />
                <p>No matches yet</p>
              </div>
            )}

            {[...teamMatches].reverse().map((m) => {
              const r = m.status === 'finished'
                ? (m.scoreUs > m.scoreThem ? 'W' : m.scoreUs < m.scoreThem ? 'L' : 'D')
                : m.status === 'live' ? '▶' : m.status === 'halftime' ? '⏸' : '—';
              const rc = r === 'W' ? 'text-green-400' : r === 'L' ? 'text-red-400' : r === 'D' ? 'text-yellow-400' : 'text-slate-400';
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setActiveMatch(m.id);
                    navigate(m.status === 'finished' ? `/match/${m.id}/summary` : `/match/${m.id}`);
                  }}
                  className="w-full flex items-center gap-3 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-3 text-left transition-colors"
                >
                  <span className={`text-lg font-black w-6 text-center ${rc}`}>{r}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">vs {m.opponent}</p>
                    <p className="text-xs text-slate-400">{formatDate(m.date)} · {m.venue}</p>
                  </div>
                  {m.status === 'finished' && (
                    <span className="text-sm font-bold text-slate-300">{m.scoreUs}–{m.scoreThem}</span>
                  )}
                  {(m.status === 'live' || m.status === 'halftime' || m.status === 'setup') && (
                    <span className="text-xs text-green-400 font-semibold bg-green-900/30 px-2 py-1 rounded-full">
                      {m.status === 'setup' ? 'Ready' : m.status === 'live' ? 'LIVE' : 'Half Time'}
                    </span>
                  )}
                </button>
              );
            })}
          </>
        )}

        {tab === 'squad' && (
          <>
            <button onClick={() => setShowAddPlayer(true)} className="btn-primary w-full flex items-center justify-center gap-2">
              <Plus size={16} /> Add Player
            </button>

            {team.players.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <Users size={32} className="mx-auto mb-2 opacity-30" />
                <p>No players added yet</p>
              </div>
            )}

            <div className="space-y-2">
              {team.players.map((p) => (
                <div key={p.id} className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
                  <PlayerAvatar player={p} size="md" showNumber />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{p.name}</p>
                    <p className="text-xs text-slate-400">#{p.number}</p>
                  </div>
                  <button
                    onClick={() => { if (confirm(`Remove ${p.name}?`) && teamId) removePlayer(teamId, p.id); }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-900/20"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* New Match Modal */}
      {showNewMatch && (
        <div className="fixed inset-0 bg-black/70 flex items-end z-50" onClick={() => setShowNewMatch(false)}>
          <div className="bg-slate-900 border-t border-slate-700 w-full p-5 rounded-t-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">New Match</h3>
            <div className="space-y-3">
              <input
                autoFocus
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-green-500"
                placeholder="Opponent name"
                value={opponent}
                onChange={(e) => setOpponent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateMatch()}
              />
              <div className="flex gap-2">
                {(['home', 'away'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setVenue(v)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-colors ${
                      venue === v ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {v === 'home' ? '🏠 Home' : '✈️ Away'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowNewMatch(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleCreateMatch} className="btn-primary flex-1" disabled={!opponent.trim()}>
                Create Match
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Player Modal */}
      {showAddPlayer && (
        <div className="fixed inset-0 bg-black/70 flex items-end z-50" onClick={() => setShowAddPlayer(false)}>
          <div className="bg-slate-900 border-t border-slate-700 w-full p-5 rounded-t-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">Add Player</h3>
            <div className="space-y-3">
              <input
                autoFocus
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-green-500"
                placeholder="Player name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
              />
              <input
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-green-500"
                placeholder="Squad number"
                type="number"
                min="1"
                max="99"
                value={playerNumber}
                onChange={(e) => setPlayerNumber(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
              />
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowAddPlayer(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleAddPlayer} className="btn-primary flex-1" disabled={!playerName.trim() || !playerNumber}>
                Add Player
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
