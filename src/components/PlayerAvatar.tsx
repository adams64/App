import { getPlayerInitials } from '../utils/helpers';
import type { MatchPlayer } from '../types';

interface Props {
  player: Pick<MatchPlayer, 'name' | 'number' | 'avatarColor'>;
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
}

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

export function PlayerAvatar({ player, size = 'md', showNumber = true }: Props) {
  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0 relative`}
      style={{ backgroundColor: player.avatarColor }}
    >
      {getPlayerInitials(player.name)}
      {showNumber && (
        <span className="absolute -bottom-1 -right-1 bg-slate-900 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-slate-700">
          {player.number}
        </span>
      )}
    </div>
  );
}
