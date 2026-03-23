import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { MatchPlayer } from '../types';
import { PlayerAvatar } from './PlayerAvatar';
import { CardBadge } from './CardBadge';
import { formatMinutes } from '../utils/helpers';

interface Props {
  player: MatchPlayer;
  elapsed: number; // current live time on pitch in seconds (0 if bench)
  onCard?: (color: 'green' | 'yellow' | 'red') => void;
  disabled?: boolean;
}

export function PlayerChip({ player, elapsed, onCard, disabled }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: player.id,
    disabled,
    data: { player },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 100 : undefined,
  };

  const totalSecs = player.session.totalSeconds + elapsed;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`player-chip ${player.isOnPitch ? 'player-chip-on' : 'player-chip-off'} w-full`}
    >
      <PlayerAvatar player={player} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate leading-tight">
          {player.name}
        </p>
        <p className="text-xs text-slate-400 leading-tight">
          {formatMinutes(totalSecs)} on pitch
        </p>
      </div>
      {/* Cards */}
      <div className="flex gap-0.5 items-center shrink-0">
        {player.cards.map((c) => (
          <CardBadge key={c.id} color={c.color} />
        ))}
      </div>
      {/* Card issue buttons */}
      {onCard && (
        <div className="flex gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            className="w-5 h-6 bg-green-500 rounded-[2px] hover:brightness-110 active:scale-95"
            title="Green card"
            onClick={() => onCard('green')}
          />
          <button
            className="w-5 h-6 bg-yellow-400 rounded-[2px] hover:brightness-110 active:scale-95"
            title="Yellow card"
            onClick={() => onCard('yellow')}
          />
          <button
            className="w-5 h-6 bg-red-500 rounded-[2px] hover:brightness-110 active:scale-95"
            title="Red card"
            onClick={() => onCard('red')}
          />
        </div>
      )}
    </div>
  );
}
