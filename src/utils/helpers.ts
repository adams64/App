import type { TeamSettings } from '../types';

export const generateId = () =>
  Math.random().toString(36).slice(2) + Date.now().toString(36);

export const defaultTeamSettings = (): TeamSettings => ({
  subAlertMinutes: 6,
  subAlertEnabled: true,
  halfDurationMinutes: 35,
  numHalves: 2,
  maxOnPitch: 11,
});

export const avatarColors = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899',
  '#06b6d4', '#f59e0b', '#10b981', '#6366f1',
];

export const formatTime = (totalSeconds: number): string => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const formatMinutes = (totalSeconds: number): string => {
  const m = Math.floor(totalSeconds / 60);
  return `${m}m`;
};

export const getPlayerInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

export const formatDate = (iso: string): string => {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
