'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import DateFormatter from '@/app/_components/date-formatter';
import { postApi, type PostResponse } from '@/lib/api/post';

const PostList = () => {
  const [posts, setPosts] = useState<PostResponse[] | null>(null);
  const [error, setError] = useState(false);
  const [canWrite, setCanWrite] = useState(false);

  useEffect(() => {
    setCanWrite(!!localStorage.getItem('token'));
    postApi
      .list()
      .then(setPosts)
      .catch((err) => {
        console.error('게시글 목록 조회 실패', err);
        setError(true);
      });
  }, []);

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 text-text-base">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold leading-9">게시글</h1>
        {canWrite && (
          <Link
            href="/posts/create"
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            글쓰기
          </Link>
        )}
      </div>

      <div className="mt-8" aria-live="polite">
        {error ? (
          <p className="text-text-muted">
            게시글을 불러오지 못했습니다. 서버에 연결할 수 없어요. 잠시 후 다시
            시도해주세요.
          </p>
        ) : posts === null ? (
          <p className="text-text-muted">불러오는 중…</p>
        ) : posts.length === 0 ? (
          <p className="text-text-muted">아직 게시글이 없습니다.</p>
        ) : (
          <ul className="divide-y divide-border">
            {posts.map((post) => (
              <li key={post.postId}>
                <Link
                  href={`/posts/${post.postId}`}
                  className="group flex gap-4 py-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {post.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element -- backend host isn't in next.config images
                    <img
                      src={post.coverImage}
                      alt=""
                      className="h-20 w-28 flex-none rounded-md bg-surface-2 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold group-hover:text-primary">
                      {post.title}
                    </h2>
                    <p className="mt-1 text-sm text-text-muted">
                      {post.author.nickname}
                      {' · '}
                      <DateFormatter dateString={post.date} />
                    </p>
                    {post.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm text-text-muted">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default PostList;
