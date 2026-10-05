'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { needsLogin, postApi, type LikeStatus } from '@/lib/api/post';
import { loginPath } from '@/lib/user/loginNext';

const LikeButton = ({ postId }: { postId: string }) => {
  const router = useRouter();
  const [status, setStatus] = useState<LikeStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [relogin, setRelogin] = useState(false);

  useEffect(() => {
    postApi
      .likes(postId, localStorage.getItem('token') ?? undefined)
      .then(setStatus)
      .catch(() => setError('좋아요 정보를 불러오지 못했습니다.'));
  }, [postId]);

  const toggle = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      // 로그인 뒤 이 글로 돌아온다
      router.push(loginPath(`/posts/${postId}`));
      return;
    }
    setBusy(true);
    setError('');
    setRelogin(false);
    try {
      setStatus(await postApi.toggleLike(postId, token));
    } catch (err) {
      setRelogin(needsLogin(err));
      setError(
        needsLogin(err)
          ? '로그인이 만료되었을 수 있습니다.'
          : '좋아요를 처리하지 못했습니다. 잠시 후 다시 시도해주세요.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        disabled={!status || busy}
        aria-pressed={status?.liked ?? false}
        className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 ${
          status?.liked
            ? 'border-primary bg-primary text-on-primary hover:bg-primary-hover'
            : 'border-border bg-surface-2 text-text-base hover:border-primary'
        }`}
      >
        <span aria-hidden="true">{status?.liked ? '♥' : '♡'}</span>
        좋아요
        <span className="tabular-nums">{status?.count ?? '–'}</span>
      </button>
      {error && (
        <p className="text-sm text-text-muted" role="alert">
          {error}
          {relogin && (
            <>
              {' '}
              <Link
                href={loginPath(`/posts/${postId}`)}
                className="font-semibold text-primary underline hover:text-primary-hover"
              >
                다시 로그인
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
};

export default LikeButton;
