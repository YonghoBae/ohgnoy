'use client';

import { FaHeart, FaRegHeart } from 'react-icons/fa6';
import { cn } from '@/lib/utils';

export default function FavoriteButton({
  on,
  busy,
  name,
  onToggle,
  className,
}: {
  on: boolean;
  busy: boolean;
  name: string;
  onToggle: () => void;
  className?: string;
}) {
  const Icon = on ? FaHeart : FaRegHeart;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${name} 즐겨찾기`}
      disabled={busy}
      onClick={onToggle}
      className={cn('group -m-1 p-1 disabled:opacity-50', className)}
    >
      <Icon
        aria-hidden
        className={cn(
          'h-5 w-5 transition-transform duration-300 ease-in-out group-hover:scale-125',
          on ? 'text-red-500' : 'text-text-muted',
        )}
      />
    </button>
  );
}
