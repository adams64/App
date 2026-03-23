import type { CardColor } from '../types';

interface Props {
  color: CardColor;
  size?: 'sm' | 'md';
}

const colors: Record<CardColor, string> = {
  green: 'bg-green-500',
  yellow: 'bg-yellow-400',
  red: 'bg-red-500',
};

const sizeCls = { sm: 'w-3 h-4', md: 'w-4 h-5' };

export function CardBadge({ color, size = 'sm' }: Props) {
  return (
    <span
      className={`${colors[color]} ${sizeCls[size]} rounded-[2px] inline-block shrink-0`}
      title={`${color} card`}
    />
  );
}
