'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DateFormatter from '@/app/_components/date-formatter';
import { postApi, writeErrorMessage, type PostResponse } from '@/lib/api/post';
import { userInfo } from '@/lib/user/token';
import TagChips from '../TagChips';
import Comments from './Comments';
import LikeButton from './LikeButton';

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ok'; post: PostResponse };

const PostDetail = () => {
  const router = useRouter();
  const { postId } = useParams<{ postId: string }>();
  const [state, setState] = useState<State>({ kind: 'loading' });
  // Logged-in viewer's id; null for guests or an expired token.
  const [viewerId, setViewerId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      userInfo(token)
        .then((me) => setViewerId(me.userId))
        .catch(() => setViewerId(null));
    }
  }, []);

  const deletePost = async () => {
    const token = localStorage.getItem('token');
    if (!token || !window.confirm('이 게시글을 삭제할까요?')) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await postApi.remove(postId, token);
      router.push('/posts');
    } catch (err) {
      setDeleteError(writeErrorMessage(err, '삭제'));
      setDeleting(false);
    }
  };

  useEffect(() => {
    postApi
      .get(postId)
      .then((res) => {
        if ('postId' in res) {
          setState({ kind: 'ok', post: res });
          document.title = `${res.title} | Ohgnoy`;
        } else {
          setState({
            kind: 'error',
            message:
              res.code === 4041
                ? '게시글을 찾을 수 없습니다.'
                : '게시글을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.',
          });
        }
      })
      .catch((err) => {
        console.error('게시글 조회 실패', err);
        setState({
          kind: 'error',
          message:
            '게시글을 불러오지 못했습니다. 서버에 연결할 수 없어요. 잠시 후 다시 시도해주세요.',
        });
      });
  }, [postId]);

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 text-text-base">
      <Link
        href="/posts"
        className="text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
      >
        <span aria-hidden="true">←</span> 게시글 목록
      </Link>

      {/* aria-live를 글 전체에 걸면 제목·본문·댓글을 다 읽어서, 상태 문구에만 role=status */}
      <div className="mt-8">
        {state.kind === 'loading' && (
          <p className="text-text-muted" role="status">
            불러오는 중…
          </p>
        )}
        {state.kind === 'error' && (
          <p className="text-text-muted" role="status">
            {state.message}
          </p>
        )}
        {state.kind === 'ok' && (
          <article>
            <h1 className="text-balance break-words text-3xl font-bold leading-tight">
              {state.post.title}
            </h1>
            <p className="mt-2 text-sm text-text-muted">
              {state.post.author.nickname}
              {' · '}
              <DateFormatter dateString={state.post.date} />
              {state.post.viewCnt != null &&
                ` · 조회 ${state.post.viewCnt.toLocaleString('ko-KR')}`}
            </p>
            <TagChips tags={state.post.tags} className="mt-3" />
            {viewerId != null && viewerId === state.post.author.userId && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/posts/${postId}/edit`}
                  className="rounded-md border border-border bg-surface-2 px-3 py-1 text-sm font-semibold transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  수정
                </Link>
                <button
                  type="button"
                  onClick={deletePost}
                  disabled={deleting}
                  className="rounded-md border border-border bg-surface-2 px-3 py-1 text-sm font-semibold transition-colors hover:border-red-500 hover:text-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
                >
                  {deleting ? '삭제 중…' : '삭제'}
                </button>
                {deleteError && (
                  <p className="text-sm text-text-muted" role="alert">
                    {deleteError}
                  </p>
                )}
              </div>
            )}
            {state.post.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element -- backend host isn't in next.config images
              // 크기를 미리 잡아 둔다(불러오면서 본문·좋아요 버튼이 아래로 밀리지 않게)
              <img
                src={state.post.coverImage}
                alt=""
                width={1200}
                height={630}
                className="mt-6 aspect-[1200/630] max-h-[28rem] w-full rounded-md bg-surface-2 object-cover"
              />
            )}
            {state.post.excerpt && (
              <p className="mt-6 whitespace-pre-wrap break-words leading-7">
                {state.post.excerpt}
              </p>
            )}
            <div className="mt-8">
              <LikeButton postId={postId} />
            </div>
            <Comments postId={postId} viewerId={viewerId} />
          </article>
        )}
      </div>
    </div>
  );
};

export default PostDetail;
