'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import DateFormatter from '@/app/_components/date-formatter';
import {
  ApiError,
  needsLogin,
  postApi,
  writeErrorMessage,
  type CommentResponse,
} from '@/lib/api/post';
import { loginPath } from '@/lib/user/loginNext';

const MAX_LENGTH = 1000; // backend rejects longer with 4003

const Comments = ({
  postId,
  viewerId,
}: {
  postId: string;
  viewerId: number | null;
}) => {
  const [comments, setComments] = useState<CommentResponse[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [content, setContent] = useState('');
  // 「다시 로그인」으로 갔다 오면 쓰던 댓글을 되살린다(링크를 누를 때 저장한다)
  const draftKey = `comment-draft:${postId}`;
  useEffect(() => {
    try {
      const draft = sessionStorage.getItem(draftKey);
      if (draft) setContent(draft);
      sessionStorage.removeItem(draftKey);
    } catch {}
  }, [draftKey]);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');
  // 로그인이 만료돼 실패했다(다시 로그인 링크를 같이 보여준다)
  const [relogin, setRelogin] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');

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
    setRelogin(false);
    try {
      const created = await postApi.addComment(postId, content, token);
      setComments((prev) => [...(prev ?? []), created]);
      setContent('');
    } catch (err) {
      setRelogin(needsLogin(err));
      setSubmitError(
        err instanceof ApiError && err.code === 4003
          ? `댓글은 1자 이상 ${MAX_LENGTH}자 이하로 써 주세요.`
          : needsLogin(err)
            ? '로그인이 만료되었을 수 있습니다. 쓴 댓글은 그대로 있어요.'
            : '댓글을 등록하지 못했습니다. 잠시 후 다시 시도해주세요.',
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = async (commentId: number) => {
    if (!token || !window.confirm('이 댓글을 삭제할까요?')) return;
    setDeletingId(commentId);
    setDeleteError('');
    try {
      await postApi.removeComment(postId, commentId, token);
      setComments(
        (prev) => prev?.filter((c) => c.commentId !== commentId) ?? null,
      );
    } catch (err) {
      setDeleteError(writeErrorMessage(err, '삭제'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section aria-labelledby="comments-heading" className="mt-10">
      <h2 id="comments-heading" className="text-lg font-semibold">
        댓글{comments && comments.length > 0 && ` ${comments.length}`}
      </h2>

      {/* aria-live를 댓글 목록 전체에 걸면 불러올 때 전부 읽어서, 상태 문구에만 role=status */}
      <div className="mt-4">
        {loadError && (
          <p className="text-text-muted" role="status">
            {loadError}
          </p>
        )}
        {deleteError && (
          <p className="mb-2 text-sm text-text-muted" role="alert">
            {deleteError}
          </p>
        )}
        {!loadError && !comments && (
          <p className="text-text-muted" role="status">
            댓글을 불러오는 중…
          </p>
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
                  {viewerId != null && viewerId === c.author.userId && (
                    <>
                      {' · '}
                      <button
                        type="button"
                        onClick={() => remove(c.commentId)}
                        aria-label="내 댓글 삭제"
                        disabled={deletingId === c.commentId}
                        className="text-text-muted underline-offset-2 hover:text-red-500 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
                      >
                        {deletingId === c.commentId ? '삭제 중…' : '삭제'}
                      </button>
                    </>
                  )}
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
            name="content"
            autoComplete="off"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={MAX_LENGTH}
            rows={3}
            placeholder="댓글을 입력하세요…"
            aria-describedby="comment-count"
            // 초점 표시는 전역 :focus-visible 링을 쓴다(outline-none으로 지우면 1px 테두리 색만 남았다)
            className="block w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-text-base placeholder:text-text-muted focus:border-primary"
          />
          <div className="mt-2 flex items-center justify-end gap-3">
            {submitError && (
              <p className="mr-auto text-sm text-text-muted" role="alert">
                {submitError}
                {relogin && (
                  <>
                    {' '}
                    <Link
                      href={loginPath(`/posts/${postId}`)}
                      onClick={() => {
                        try {
                          sessionStorage.setItem(draftKey, content);
                        } catch {}
                      }}
                      className="font-semibold text-primary underline hover:text-primary-hover"
                    >
                      다시 로그인
                    </Link>
                  </>
                )}
              </p>
            )}
            {/* 붙여 넣은 글이 말없이 잘리지 않게 글자 수를 보여준다 */}
            <span
              id="comment-count"
              className={`text-xs tabular-nums ${content.length >= MAX_LENGTH ? 'font-semibold text-text-base' : 'text-text-muted'}`}
            >
              {content.length.toLocaleString('ko-KR')}/
              {MAX_LENGTH.toLocaleString('ko-KR')}
            </span>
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
          href={loginPath(`/posts/${postId}`)}
          className="mt-6 inline-block text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          로그인하고 댓글 쓰기
        </Link>
      )}
    </section>
  );
};

export default Comments;
