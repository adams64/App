import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { useLiveClock } from '../hooks/useLiveClock';
import { useMatchTimer } from '../hooks/useMatchTimer';
import { PlayerChip } from '../components/PlayerChip';
import { DropZone } from '../components/DropZone';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { formatTime } from '../utils/helpers';
import type { MatchPlayer, CardColor } from '../types';
import { Play, Pause, SkipForward, CheckSquare, ChevronLeft, Settings } from 'lucide-react';

export function MatchScreen() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();

  const matches = useAppStore((s) => s.matches);
  const teams = useAppStore((s) => s.teams);
  const startMatch = useAppStore((s) => s.startMatch);
  const pauseMatch = useAppStore((s) => s.pauseMatch);
  const resumeMatch = useAppStore((s) => s.resumeMatch);
  const endHalf = useAppStore((s) => s.endHalf);
  const endMatch = useAppStore((s) => s.endMatch);
  const movePlayerToPitch = useAppStore((s) => s.movePlayerToPitch);
  const movePlayerToBench = useAppStore((s) => s.movePlayerToBench);
  const addCardToPlayer = useAppStore((s) => s.addCardToPlayer);
  const updateScore = useAppStore((s) => s.updateScore);

  const match = matches.find((m) => m.id === matchId);
  const team = match ? teams.find((t) => t.id === match.teamId) : undefined;

  const elapsed = useLiveClock(matchId ?? null);
  useMatchTimer(matchId ?? null);

  const [draggingPlayer, setDraggingPlayer] = useState<MatchPlayer | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );

  useEffect(() => {
    if (match?.status === 'finished') {
      navigate(`/match/${matchId}/summary`);
    }
  }, [match?.status, matchId, navigate]);

  if (!match || !team) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-slate-400">Match not found</p>
      </div>
    );
  }

  const onPitch = match.players.filter((p) => p.isOnPitch);
  const onBench = match.players.filter((p) => !p.isOnPitch);
  const isLive = match.status === 'live';
  const isPaused = match.timerStartedAt === null && match.status !== 'setup' && match.status !== 'halftime' && match.status !== 'finished';
  const maxOnPitch = team.settings.maxOnPitch;

  const handleDragStart = (event: DragStartEvent) => {
    const player = match.players.find((p) => p.id === event.active.id);
    setDraggingPlayer(player ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggingPlayer(null);
    if (!over || !matchId) return;

    const draggedPlayer = match.players.find((p) => p.id === active.id);
    if (!draggedPlayer) return;

    if (over.id === 'pitch' && !draggedPlayer.isOnPitch) {
      if (onPitch.length >= maxOnPitch) {
        alert(`Max ${maxOnPitch} players on pitch`);
        return;
      }
      movePlayerToPitch(matchId, draggedPlayer.id);
    } else if (over.id === 'bench' && draggedPlayer.isOnPitch) {
      movePlayerToBench(matchId, draggedPlayer.id);
    } else if (over.id !== 'pitch' && over.id !== 'bench') {
      // Dropped onto another player chip — swap
      const targetPlayer = match.players.find((p) => p.id === over.id);
      if (!targetPlayer) return;
      if (draggedPlayer.isOnPitch && !targetPlayer.isOnPitch) {
        movePlayerToBench(matchId, draggedPlayer.id);
        movePlayerToPitch(matchId, targetPlayer.id);
      } else if (!draggedPlayer.isOnPitch && targetPlayer.isOnPitch) {
        movePlayerToBench(matchId, targetPlayer.id);
        movePlayerToPitch(matchId, draggedPlayer.id);
      }
    }
  };

  const handleCard = (playerId: string, color: CardColor) => {
    if (matchId) addCardToPlayer(matchId, playerId, color);
  };

  const getPlayerElapsed = (player: MatchPlayer) => {
    if (!player.isOnPitch || !player.session.onAt) return 0;
    return Math.floor((Date.now() - player.session.onAt) / 1000);
  };

  const halfLabel = `Half ${match.currentHalf}`;
  const alertMins = team.settings.subAlertMinutes;
  const nextAlert = alertMins > 0
    ? (Math.floor(elapsed / (alertMins * 60)) + 1) * alertMins * 60
    : null;
  const timeToAlert = nextAlert ? nextAlert - elapsed : null;

  return (
    <div className="flex flex-col h-screen bg-gray-950 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-slate-800 shrink-0">
        <button onClick={() => navigate('/')} className="p-1.5 rounded-lg hover:bg-slate-800">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-xs text-slate-400 leading-none">{team.name}</p>
          <p className="text-sm font-bold leading-tight">vs {match.opponent}</p>
        </div>
        <button onClick={() => setShowSettings(!showSettings)} className="p-1.5 rounded-lg hover:bg-slate-800">
          <Settings size={18} />
        </button>
      </div>

      {/* Timer Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 shrink-0">
        <div className="flex items-center justify-between">
          {/* Score */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-400 uppercase tracking-wide">Us</span>
              <div className="flex items-center gap-2">
                <button onClick={() => matchId && updateScore(matchId, 'us', -1)} className="w-7 h-7 rounded-full bg-slate-700 hover:bg-slate-600 text-sm font-bold flex items-center justify-center">-</button>
                <span className="text-2xl font-black w-8 text-center">{match.scoreUs}</span>
                <button onClick={() => matchId && updateScore(matchId, 'us', 1)} className="w-7 h-7 rounded-full bg-green-700 hover:bg-green-600 text-sm font-bold flex items-center justify-center">+</button>
              </div>
            </div>
            <span className="text-slate-600 text-xl font-bold">:</span>
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-400 uppercase tracking-wide">Them</span>
              <div className="flex items-center gap-2">
                <button onClick={() => matchId && updateScore(matchId, 'them', -1)} className="w-7 h-7 rounded-full bg-slate-700 hover:bg-slate-600 text-sm font-bold flex items-center justify-center">-</button>
                <span className="text-2xl font-black w-8 text-center">{match.scoreThem}</span>
                <button onClick={() => matchId && updateScore(matchId, 'them', 1)} className="w-7 h-7 rounded-full bg-red-800 hover:bg-red-700 text-sm font-bold flex items-center justify-center">+</button>
              </div>
            </div>
          </div>

          {/* Big Timer */}
          <div className="text-center">
            <div className="font-mono font-black text-5xl text-white leading-none tabular-nums">
              {formatTime(elapsed)}
            </div>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                match.status === 'live' ? 'bg-green-700 text-green-200' :
                match.status === 'halftime' ? 'bg-yellow-700 text-yellow-200' :
                'bg-slate-700 text-slate-300'
              }`}>{halfLabel}</span>
              {timeToAlert !== null && isLive && (
                <span className={`text-xs font-mono ${timeToAlert < 60 ? 'text-orange-400 animate-pulse' : 'text-slate-500'}`}>
                  sub in {formatTime(timeToAlert)}
                </span>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-1.5 items-end">
            {match.status === 'setup' && (
              <button onClick={() => matchId && startMatch(matchId)} className="btn-primary text-sm px-3 py-1.5 flex items-center gap-1">
                <Play size={14} /> Start
              </button>
            )}
            {isLive && (
              <button onClick={() => matchId && pauseMatch(matchId)} className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1">
                <Pause size={14} /> Pause
              </button>
            )}
            {(isPaused || match.status === 'halftime') && (
              <button onClick={() => matchId && resumeMatch(matchId)} className="btn-primary text-sm px-3 py-1.5 flex items-center gap-1">
                <Play size={14} /> Resume
              </button>
            )}
            {isLive && match.currentHalf < (team.settings.numHalves) && (
              <button onClick={() => matchId && endHalf(matchId)} className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1">
                <SkipForward size={14} /> Half
              </button>
            )}
            {(isLive || isPaused || match.status === 'halftime') && (
              <button onClick={() => { if (confirm('End match?') && matchId) endMatch(matchId); }} className="btn-danger text-sm px-3 py-1.5 flex items-center gap-1">
                <CheckSquare size={14} /> End
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main DnD Area */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 overflow-hidden gap-2 p-2">
          {/* ON PITCH */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <DropZone
              id="pitch"
              label="On Pitch"
              count={onPitch.length}
              maxCount={maxOnPitch}
              className="flex-1 bg-green-950/40 border-2 border-dashed border-green-900/60 rounded-xl p-2 overflow-y-auto"
            >
              {onPitch.map((p) => (
                <PlayerChip
                  key={p.id}
                  player={p}
                  elapsed={getPlayerElapsed(p)}
                  onCard={isLive ? (color) => handleCard(p.id, color) : undefined}
                  disabled={match.status === 'setup' || match.status === 'finished'}
                />
              ))}
              {onPitch.length === 0 && (
                <div className="flex items-center justify-center h-20 text-green-900/60 text-sm">
                  Drag players here
                </div>
              )}
            </DropZone>
          </div>

          {/* BENCH */}
          <div className="w-44 flex flex-col overflow-hidden">
            <DropZone
              id="bench"
              label="Bench"
              count={onBench.length}
              className="flex-1 bg-slate-900/60 border-2 border-dashed border-slate-700/60 rounded-xl p-2 overflow-y-auto"
            >
              {onBench.map((p) => (
                <PlayerChip
                  key={p.id}
                  player={p}
                  elapsed={0}
                  disabled={match.status === 'setup' || match.status === 'finished'}
                />
              ))}
              {onBench.length === 0 && (
                <div className="flex items-center justify-center h-20 text-slate-700 text-sm">
                  All on pitch
                </div>
              )}
            </DropZone>
          </div>
        </div>

        {/* Drag overlay */}
        <DragOverlay>
          {draggingPlayer && (
            <div className="player-chip w-44 shadow-2xl rotate-2 scale-105 opacity-90">
              <PlayerAvatar player={draggingPlayer} size="sm" />
              <span className="text-sm font-semibold">{draggingPlayer.name}</span>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {/* Settings Panel */}
      {showSettings && (
        <SettingsPanel
          team={team}
          onClose={() => setShowSettings(false)}
          matchId={matchId!}
        />
      )}
    </div>
  );
}

// Inline settings panel for sub alert config
function SettingsPanel({ team, onClose, matchId: _matchId }: {
  team: ReturnType<typeof useAppStore.getState>['teams'][0];
  onClose: () => void;
  matchId: string;
}) {
  const updateTeam = useAppStore((s) => s.updateTeam);
  const [alertMins, setAlertMins] = useState(team.settings.subAlertMinutes);
  const [alertEnabled, setAlertEnabled] = useState(team.settings.subAlertEnabled);

  const save = () => {
    updateTeam(team.id, {
      settings: { ...team.settings, subAlertMinutes: alertMins, subAlertEnabled: alertEnabled },
    });
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-black/70 flex items-end z-50" onClick={onClose}>
      <div className="bg-slate-900 border-t border-slate-700 w-full p-5 rounded-t-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold mb-4">Match Settings</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Sub alert enabled</span>
            <button
              onClick={() => setAlertEnabled(!alertEnabled)}
              className={`w-12 h-6 rounded-full transition-colors ${alertEnabled ? 'bg-green-600' : 'bg-slate-600'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform mx-0.5 ${alertEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </label>
          <label className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Sub alert every (mins)</span>
            <div className="flex items-center gap-2">
              {[4, 5, 6, 7, 8, 10].map((m) => (
                <button
                  key={m}
                  onClick={() => setAlertMins(m)}
                  className={`w-8 h-8 rounded-lg text-sm font-bold ${alertMins === m ? 'bg-green-600' : 'bg-slate-700 hover:bg-slate-600'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </label>
        </div>
        <div className="flex gap-2 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={save} className="btn-primary flex-1">Save</button>
        </div>
      </div>
    </div>
  );
}
