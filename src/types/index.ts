export type CardColor = 'green' | 'yellow' | 'red';

export interface Card {
  id: string;
  color: CardColor;
  minute: number; // match minute when issued
  timestamp: number;
}

export interface PlayerSession {
  /** ISO timestamp when player went ON the pitch */
  onAt: number | null;
  /** Total seconds played in this match so far */
  totalSeconds: number;
  /** History of stints: [onTimestamp, offTimestamp | null] */
  stints: Array<{ on: number; off: number | null }>;
}

export interface Player {
  id: string;
  name: string;
  number: number;
  /** hex color for avatar */
  avatarColor: string;
}

export interface MatchPlayer extends Player {
  isOnPitch: boolean;
  session: PlayerSession;
  cards: Card[];
  position?: string;
}

export type SubscriptionTier = 'free' | 'coach' | 'club';

export interface TeamSettings {
  subAlertMinutes: number; // beep after N minutes
  subAlertEnabled: boolean;
  halfDurationMinutes: number;
  numHalves: number;
  maxOnPitch: number; // e.g. 11 for full field, 7 for small-sided
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  settings: TeamSettings;
  subscription: SubscriptionTier;
  seasonStartDate: string; // ISO
}

export type MatchStatus = 'setup' | 'live' | 'halftime' | 'finished';

export interface Match {
  id: string;
  teamId: string;
  opponent: string;
  date: string; // ISO
  venue: 'home' | 'away';
  status: MatchStatus;
  /** Elapsed seconds at point of last start/pause */
  elapsedSeconds: number;
  /** Timestamp when timer was last started (null if paused) */
  timerStartedAt: number | null;
  currentHalf: number;
  players: MatchPlayer[];
  scoreUs: number;
  scoreThem: number;
  notes: string;
}

export interface SeasonStats {
  playerId: string;
  totalMinutes: number;
  matchesPlayed: number;
  greenCards: number;
  yellowCards: number;
  redCards: number;
  goals?: number;
}
