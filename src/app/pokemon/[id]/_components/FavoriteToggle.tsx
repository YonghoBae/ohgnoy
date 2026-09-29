'use client';

import Link from 'next/link';
import FavoriteButton from '@/app/pokemon/_components/FavoriteButton';
import useFavorites from '@/lib/pokemon/hooks/useFavorites';

export default function FavoriteToggle({
  id,
  name,
}: {
  id: number;
  name: string;
}) {
  const { status, ids, pending, error, toggle } = useFavorites();

  if (status === 'loading') return null;
  if (status === 'loggedOut' || status === 'expired') {
    return (
      <Link
        href="/auth/login"
        className="text-xs text-text-muted underline hover:text-primary"
      >
        {status === 'expired'
          ? '다시 로그인하고 즐겨찾기'
          : '♡ 로그인하고 즐겨찾기'}
      </Link>
    );
  }
  if (status === 'unavailable') {
    return (
      <p className="text-xs text-text-muted">즐겨찾기는 아직 준비 중입니다.</p>
    );
  }

  const on = ids.includes(id);
  return (
    <div className="flex flex-col items-center gap-1 text-xs text-text-muted">
      <div className="flex items-center gap-2">
        <FavoriteButton
          on={on}
          busy={pending.includes(id)}
          name={name}
          onToggle={() => void toggle(id)}
        />
        <span aria-hidden>{on ? '즐겨찾기함' : '즐겨찾기'}</span>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
