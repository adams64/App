import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';

interface Props {
  id: string;
  children: ReactNode;
  className?: string;
  label?: string;
  count?: number;
  maxCount?: number;
  isOver?: boolean;
}

export function DropZone({ id, children, className = '', label, count, maxCount }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`
        ${className}
        transition-colors duration-150
        ${isOver ? 'ring-2 ring-green-400 bg-green-900/20' : ''}
      `}
    >
      {label && (
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">{label}</h3>
          {count !== undefined && (
            <span className={`text-xs font-mono ${maxCount && count > maxCount ? 'text-red-400' : 'text-slate-500'}`}>
              {count}{maxCount ? `/${maxCount}` : ''}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}
