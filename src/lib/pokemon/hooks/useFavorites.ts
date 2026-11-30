'use client';

import { useCallback, useEffect, useState } from 'react';
import { meApi } from '@/lib/api/me';
import { needsLogin } from '@/lib/api/post';

// loggedOut: no token. expired: the backend rejected the token.
// unavailable: the endpoint is missing (404 until the backend ships it),
// the server is down, or the reply isn't the expected shape.
export type FavoritesStatus =
  'loading' | 'loggedOut' | 'expired' | 'unavailable' | 'ready';

export default function useFavorites() {
  const [status, setStatus] = useState<FavoritesStatus>('loading');
  const [ids, setIds] = useState<number[]>([]);
  const [pending, setPending] = useState<number[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setStatus('loggedOut');
      return;
    }
    meApi
      .favorites(token)
      .then((list) => {
        if (!Array.isArray(list))
          throw new Error('unexpected favorites response');
        setIds(list);
        setStatus('ready');
      })
      .catch((err) => setStatus(needsLogin(err) ? 'expired' : 'unavailable'));
  }, []);

  // No optimistic update: the heart shows what the server returned.
  const toggle = useCallback(async (pokemonId: number) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setPending((p) => [...p, pokemonId]);
    setError('');
    try {
      const { favorited } = await meApi.toggleFavorite(pokemonId, token);
      setIds((prev) =>
        favorited
          ? prev.includes(pokemonId)
            ? prev
            : [...prev, pokemonId]
          : prev.filter((id) => id !== pokemonId),
      );
    } catch (err) {
      setError(
        needsLogin(err)
          ? '로그인이 만료되었을 수 있습니다. 다시 로그인한 뒤 시도하세요.'
          : '즐겨찾기를 바꾸지 못했습니다. 잠시 후 다시 시도해주세요.',
      );
    } finally {
      setPending((p) => p.filter((id) => id !== pokemonId));
    }
  }, []);

  return { status, ids, pending, error, toggle };
}
