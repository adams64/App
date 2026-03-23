import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Team, Match, Player, MatchPlayer, Card, CardColor, SubscriptionTier } from '../types';
import { generateId, defaultTeamSettings, avatarColors } from '../utils/helpers';

interface AppState {
  teams: Team[];
  matches: Match[];
  activeMatchId: string | null;
  activeTeamId: string | null;

  // Team actions
  createTeam: (name: string) => Team;
  updateTeam: (teamId: string, updates: Partial<Team>) => void;
  deleteTeam: (teamId: string) => void;
  setActiveTeam: (teamId: string) => void;

  // Player actions
  addPlayer: (teamId: string, name: string, number: number) => void;
  updatePlayer: (teamId: string, playerId: string, updates: Partial<Player>) => void;
  removePlayer: (teamId: string, playerId: string) => void;

  // Match actions
  createMatch: (teamId: string, opponent: string, venue: 'home' | 'away') => Match;
  setActiveMatch: (matchId: string) => void;
  startMatch: (matchId: string) => void;
  pauseMatch: (matchId: string) => void;
  resumeMatch: (matchId: string) => void;
  endHalf: (matchId: string) => void;
  endMatch: (matchId: string) => void;
  updateScore: (matchId: string, side: 'us' | 'them', delta: number) => void;

  // Player on pitch actions
  movePlayerToPitch: (matchId: string, playerId: string) => void;
  movePlayerToBench: (matchId: string, playerId: string) => void;
  swapPlayers: (matchId: string, onPitchId: string, benchId: string) => void;
  addCardToPlayer: (matchId: string, playerId: string, color: CardColor) => void;

  // Subscription
  setSubscription: (teamId: string, tier: SubscriptionTier) => void;

  // Helpers
  getActiveMatch: () => Match | undefined;
  getActiveTeam: () => Team | undefined;
  getMatchElapsed: (matchId: string) => number;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      teams: [],
      matches: [],
      activeMatchId: null,
      activeTeamId: null,

      createTeam: (name) => {
        const team: Team = {
          id: generateId(),
          name,
          players: [],
          settings: defaultTeamSettings(),
          subscription: 'free',
          seasonStartDate: new Date().toISOString().split('T')[0],
        };
        set((s) => ({ teams: [...s.teams, team] }));
        return team;
      },

      updateTeam: (teamId, updates) =>
        set((s) => ({
          teams: s.teams.map((t) => (t.id === teamId ? { ...t, ...updates } : t)),
        })),

      deleteTeam: (teamId) =>
        set((s) => ({
          teams: s.teams.filter((t) => t.id !== teamId),
          activeTeamId: s.activeTeamId === teamId ? null : s.activeTeamId,
        })),

      setActiveTeam: (teamId) => set({ activeTeamId: teamId }),

      addPlayer: (teamId, name, number) => {
        const player: Player = {
          id: generateId(),
          name,
          number,
          avatarColor: avatarColors[Math.floor(Math.random() * avatarColors.length)],
        };
        set((s) => ({
          teams: s.teams.map((t) =>
            t.id === teamId ? { ...t, players: [...t.players, player] } : t
          ),
        }));
      },

      updatePlayer: (teamId, playerId, updates) =>
        set((s) => ({
          teams: s.teams.map((t) =>
            t.id === teamId
              ? { ...t, players: t.players.map((p) => (p.id === playerId ? { ...p, ...updates } : p)) }
              : t
          ),
        })),

      removePlayer: (teamId, playerId) =>
        set((s) => ({
          teams: s.teams.map((t) =>
            t.id === teamId ? { ...t, players: t.players.filter((p) => p.id !== playerId) } : t
          ),
        })),

      createMatch: (teamId, opponent, venue) => {
        const team = get().teams.find((t) => t.id === teamId);
        if (!team) throw new Error('Team not found');

        const matchPlayers: MatchPlayer[] = team.players.map((p) => ({
          ...p,
          isOnPitch: false,
          session: { onAt: null, totalSeconds: 0, stints: [] },
          cards: [],
        }));

        const match: Match = {
          id: generateId(),
          teamId,
          opponent,
          date: new Date().toISOString(),
          venue,
          status: 'setup',
          elapsedSeconds: 0,
          timerStartedAt: null,
          currentHalf: 1,
          players: matchPlayers,
          scoreUs: 0,
          scoreThem: 0,
          notes: '',
        };
        set((s) => ({ matches: [...s.matches, match], activeMatchId: match.id }));
        return match;
      },

      setActiveMatch: (matchId) => set({ activeMatchId: matchId }),

      startMatch: (matchId) =>
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? { ...m, status: 'live', timerStartedAt: Date.now() }
              : m
          ),
        })),

      pauseMatch: (matchId) => {
        const match = get().matches.find((m) => m.id === matchId);
        if (!match || !match.timerStartedAt) return;
        const now = Date.now();
        const added = Math.floor((now - match.timerStartedAt) / 1000);
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  elapsedSeconds: m.elapsedSeconds + added,
                  timerStartedAt: null,
                  players: m.players.map((p) => {
                    if (!p.isOnPitch || !p.session.onAt) return p;
                    const stint = p.session.stints[p.session.stints.length - 1];
                    return {
                      ...p,
                      session: {
                        ...p.session,
                        totalSeconds: p.session.totalSeconds + Math.floor((now - p.session.onAt) / 1000),
                        onAt: now,
                        stints: stint
                          ? [...p.session.stints.slice(0, -1), { ...stint, off: now }]
                          : p.session.stints,
                      },
                    };
                  }),
                }
              : m
          ),
        }));
      },

      resumeMatch: (matchId) =>
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  status: 'live',
                  timerStartedAt: Date.now(),
                  players: m.players.map((p) =>
                    p.isOnPitch
                      ? { ...p, session: { ...p.session, onAt: Date.now() } }
                      : p
                  ),
                }
              : m
          ),
        })),

      endHalf: (matchId) => {
        const store = get();
        store.pauseMatch(matchId);
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? { ...m, status: 'halftime', currentHalf: m.currentHalf + 1 }
              : m
          ),
        }));
      },

      endMatch: (matchId) => {
        const store = get();
        store.pauseMatch(matchId);
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId ? { ...m, status: 'finished' } : m
          ),
        }));
      },

      updateScore: (matchId, side, delta) =>
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? side === 'us'
                ? { ...m, scoreUs: Math.max(0, m.scoreUs + delta) }
                : { ...m, scoreThem: Math.max(0, m.scoreThem + delta) }
              : m
          ),
        })),

      movePlayerToPitch: (matchId, playerId) => {
        const now = Date.now();
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  players: m.players.map((p) =>
                    p.id === playerId
                      ? {
                          ...p,
                          isOnPitch: true,
                          session: {
                            ...p.session,
                            onAt: now,
                            stints: [...p.session.stints, { on: now, off: null }],
                          },
                        }
                      : p
                  ),
                }
              : m
          ),
        }));
      },

      movePlayerToBench: (matchId, playerId) => {
        const now = Date.now();
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  players: m.players.map((p) => {
                    if (p.id !== playerId) return p;
                    const elapsed = p.session.onAt
                      ? Math.floor((now - p.session.onAt) / 1000)
                      : 0;
                    const stints = p.session.stints.map((st, i) =>
                      i === p.session.stints.length - 1 && st.off === null
                        ? { ...st, off: now }
                        : st
                    );
                    return {
                      ...p,
                      isOnPitch: false,
                      session: {
                        ...p.session,
                        onAt: null,
                        totalSeconds: p.session.totalSeconds + elapsed,
                        stints,
                      },
                    };
                  }),
                }
              : m
          ),
        }));
      },

      swapPlayers: (matchId, onPitchId, benchId) => {
        const store = get();
        store.movePlayerToBench(matchId, onPitchId);
        store.movePlayerToPitch(matchId, benchId);
      },

      addCardToPlayer: (matchId, playerId, color) => {
        const match = get().matches.find((m) => m.id === matchId);
        const elapsed = match ? get().getMatchElapsed(matchId) : 0;
        const card: Card = {
          id: generateId(),
          color,
          minute: Math.floor(elapsed / 60),
          timestamp: Date.now(),
        };
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  players: m.players.map((p) =>
                    p.id === playerId ? { ...p, cards: [...p.cards, card] } : p
                  ),
                }
              : m
          ),
        }));
        // Auto-bench on red card
        if (color === 'red') {
          get().movePlayerToBench(matchId, playerId);
        }
      },

      setSubscription: (teamId, tier) =>
        set((s) => ({
          teams: s.teams.map((t) => (t.id === teamId ? { ...t, subscription: tier } : t)),
        })),

      getActiveMatch: () => {
        const { matches, activeMatchId } = get();
        return matches.find((m) => m.id === activeMatchId);
      },

      getActiveTeam: () => {
        const { teams, activeTeamId } = get();
        return teams.find((t) => t.id === activeTeamId);
      },

      getMatchElapsed: (matchId) => {
        const match = get().matches.find((m) => m.id === matchId);
        if (!match) return 0;
        const base = match.elapsedSeconds;
        if (!match.timerStartedAt) return base;
        return base + Math.floor((Date.now() - match.timerStartedAt) / 1000);
      },
    }),
    { name: 'hockey-sub-tracker' }
  )
);
