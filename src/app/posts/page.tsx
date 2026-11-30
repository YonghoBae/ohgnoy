'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import DateFormatter from '@/app/_components/date-formatter';
import { postApi, type PostResponse } from '@/lib/api/post';
import TagChips from './TagChips';
import { loginPath } from '@/lib/user/loginNext';

const PostList = () => {
  const tag = useSearchParams().get('tag') ?? '';
  const [posts, setPosts] = useState<PostResponse[] | null>(null);
  const [error, setError] = useState(false);
  // null: 아직 모름(서버 렌더). 로그인 여부는 브라우저에서만 안다.
  const [canWrite, setCanWrite] = useState<boolean | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setCanWrite(!!localStorage.getItem('token'));
    setPosts(null);
    setError(false);
    postApi
      .list(tag || undefined)
      .then(setPosts)
      .catch((err) => {
        console.error('게시글 목록 조회 실패', err);
        setError(true);
      });
  }, [tag, reload]);

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 text-text-base">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-balance text-2xl font-bold leading-9">게시글</h1>
        {canWrite === true && (
          <Link
            href="/posts/create"
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            글쓰기
          </Link>
        )}
        {canWrite === false && (
          <Link
            href={loginPath('/posts/create')}
            className="text-sm font-semibold text-primary hover:text-primary-hover hover:underline"
          >
            로그인하고 글쓰기
          </Link>
        )}
      </div>

      {tag && (
        <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-text-muted">
          <span>
            <span className="font-semibold text-text-base">#{tag}</span> 태그 글
          </span>
          <Link
            href="/posts"
            className="font-semibold text-primary transition-colors hover:text-primary-hover"
          >
            전체 보기
          </Link>
        </p>
      )}

      {/* aria-live를 목록 전체에 걸면 불러올 때마다 글 전부를 읽어서, 상태 문구에만 role=status */}
      <div className="mt-8">
        {error ? (
          <p className="text-text-muted" role="status">
            게시글을 불러오지 못했습니다. 서버에 연결할 수 없어요.{' '}
            <button
              type="button"
              onClick={() => setReload((n) => n + 1)}
              className="font-semibold text-primary underline hover:text-primary-hover"
            >
              다시 시도
            </button>
          </p>
        ) : posts === null ? (
          <p className="text-text-muted" role="status">
            불러오는 중…
          </p>
        ) : posts.length === 0 ? (
          <p className="text-text-muted">
            {tag
              ? '이 태그가 달린 게시글이 없습니다.'
              : '아직 게시글이 없습니다.'}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {posts.map((post) => (
              <li key={post.postId} className="py-5">
                <Link
                  href={`/posts/${post.postId}`}
                  className="group flex gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {post.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element -- backend host isn't in next.config images
                    <img
                      src={post.coverImage}
                      alt=""
                      width={112}
                      height={80}
                      loading="lazy"
                      className="h-20 w-28 flex-none rounded-md bg-surface-2 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-semibold group-hover:text-primary">
                      {post.title}
                    </h2>
                    <p className="mt-1 text-sm text-text-muted">
                      {post.author.nickname}
                      {' · '}
                      <DateFormatter dateString={post.date} />
                      {post.viewCnt != null &&
                        ` · 조회 ${post.viewCnt.toLocaleString('ko-KR')}`}
                    </p>
                    {post.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm text-text-muted">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
                {/* Outside the post link: a link can't nest another link. */}
                <TagChips tags={post.tags} className="mt-3" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

// useSearchParams needs a Suspense boundary for the static build.
const PostsPage = () => (
  <Suspense>
    <PostList />
  </Suspense>
);

export default PostsPage;
