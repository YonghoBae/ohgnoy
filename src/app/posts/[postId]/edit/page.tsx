'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { postApi, type PostResponse } from '@/lib/api/post';
import { userInfo } from '@/lib/user/token';
import { loginPath } from '@/lib/user/loginNext';
import PostForm from '../../PostForm';

type State =
  | { kind: 'loading' }
  // login: 로그인이 만료됐다(다시 로그인 링크를 같이 보여준다)
  | { kind: 'error'; message: string; login?: boolean }
  | { kind: 'ok'; post: PostResponse };

const EditPost = () => {
  const router = useRouter();
  const { postId } = useParams<{ postId: string }>();
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace(loginPath(`/posts/${postId}/edit`));
      return;
    }
    const fail = (message: string, login?: boolean) =>
      setState({ kind: 'error', message, login });
    Promise.all([postApi.get(postId), userInfo(token).catch(() => null)])
      .then(([post, me]) => {
        if (!('postId' in post)) {
          return fail(
            post.code === 4041
              ? '게시글을 찾을 수 없습니다.'
              : '게시글을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.',
          );
        }
        if (!me) {
          return fail('로그인이 만료되었을 수 있습니다.', true);
        }
        if (me.userId !== post.author.userId) {
          return fail('작성자만 수정할 수 있습니다.');
        }
        setState({ kind: 'ok', post });
      })
      .catch(() =>
        fail(
          '게시글을 불러오지 못했습니다. 서버에 연결할 수 없어요. 잠시 후 다시 시도해주세요.',
        ),
      );
  }, [postId, router]);

  if (state.kind === 'ok') {
    const { post } = state;
    return (
      <PostForm
        heading="게시글 수정"
        submitLabel="수정 완료"
        initial={{
          title: post.title,
          excerpt: post.excerpt ?? '',
          tags: post.tags ?? [],
          hasCover: !!post.coverImage,
        }}
        save={(formData, token) => postApi.update(postId, formData, token)}
        cancelHref={`/posts/${postId}`}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 text-text-base">
      <Link
        href={`/posts/${postId}`}
        className="text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
      >
        <span aria-hidden="true">←</span> 게시글로 돌아가기
      </Link>
      <p className="mt-8 text-text-muted" role="status">
        {state.kind === 'loading' ? '불러오는 중…' : state.message}
        {state.kind === 'error' && state.login && (
          <>
            {' '}
            <Link
              href={loginPath(`/posts/${postId}/edit`)}
              className="font-semibold text-primary underline hover:text-primary-hover"
            >
              다시 로그인
            </Link>
          </>
        )}
      </p>
    </div>
  );
};

export default EditPost;
