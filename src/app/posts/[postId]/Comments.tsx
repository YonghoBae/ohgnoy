'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import DateFormatter from '@/app/_components/date-formatter';
import {
  ApiError,
  needsLogin,
  postApi,
  type CommentResponse,
} from '@/lib/api/post';

const MAX_LENGTH = 1000; // backend rejects longer with 4003

const Comments = ({ postId }: { postId: string }) => {
  const [comments, setComments] = useState<CommentResponse[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    setToken(localStorage.getItem('token'));
    postApi
      .comments(postId)
      .then(setComments)
      .catch(() => setLoadError('댓글을 불러오지 못했습니다.'));
  }, [postId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !content.trim()) return;
    setBusy(true);
    setSubmitError('');
    try {
      const created = await postApi.addComment(postId, content, token);
      setComments((prev) => [...(prev ?? []), created]);
      setContent('');
    } catch (err) {
      setSubmitError(
        err instanceof ApiError && err.code === 4003
          ? `댓글은 1자 이상 ${MAX_LENGTH}자 이하로 써 주세요.`
          : needsLogin(err)
            ? '로그인이 만료되었을 수 있습니다. 다시 로그인한 뒤 시도하세요.'
            : '댓글을 등록하지 못했습니다. 잠시 후 다시 시도해주세요.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="comments-heading" className="mt-10">
      <h2 id="comments-heading" className="text-lg font-semibold">
        댓글{comments && comments.length > 0 && ` ${comments.length}`}
      </h2>

      <div className="mt-4" aria-live="polite">
        {loadError && <p className="text-text-muted">{loadError}</p>}
        {!loadError && !comments && (
          <p className="text-text-muted">댓글을 불러오는 중…</p>
        )}
        {comments?.length === 0 && (
          <p className="text-text-muted">첫 댓글을 남겨 주세요</p>
        )}
        {comments && comments.length > 0 && (
          <ul className="divide-y divide-border">
            {comments.map((c) => (
              <li key={c.commentId} className="py-4">
                <p className="text-sm text-text-muted">
                  <span className="font-semibold text-text-base">
                    {c.author.nickname}
                  </span>
                  {' · '}
                  <DateFormatter dateString={c.regDate} />
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words leading-7">
                  {c.content}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {token ? (
        <form onSubmit={submit} className="mt-6">
          <label htmlFor="comment-content" className="sr-only">
            댓글 내용
          </label>
          <textarea
            id="comment-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={MAX_LENGTH}
            rows={3}
            placeholder="댓글을 입력하세요"
            className="block w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-text-base placeholder:text-text-muted focus:border-primary focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-end gap-3">
            {submitError && (
              <p className="mr-auto text-sm text-text-muted" role="alert">
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || !content.trim()}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
            >
              {busy ? '등록 중…' : '등록'}
            </button>
          </div>
        </form>
      ) : (
        <Link
          href="/auth/login"
          className="mt-6 inline-block text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          로그인하고 댓글 쓰기
        </Link>
      )}
    </section>
  );
};

export default Comments;
