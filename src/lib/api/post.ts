import { apiClient } from './client';

type CreatePostResponse = {
  postId?: number;
  code?: number;
  message?: string;
};

export type PostResponse = {
  postId: number;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  date: string;
  author: { userId: number; nickname: string };
};

// A missing post comes back as { code: 4041, message } with a 404.
export type PostError = { code: number; message: string };

export type CommentResponse = {
  commentId: number;
  content: string;
  regDate: string;
  author: { userId: number; nickname: string };
};

export type LikeStatus = { count: number; liked: boolean };

// Comments and likes come wrapped as { code: 2000, message, data }; errors are
// the bare PostError (4041 missing post, 4003 bad comment, 4011 login).
export type Wrapped<T> = { code: number; message: string; data: T };

export class ApiError extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
  }
}

export const unwrap = <T>(res: Wrapped<T> | PostError): T => {
  if (res.code === 2000 && 'data' in res) return res.data;
  // Spring Security's own 401/403 (missing or expired token) has no code,
  // only Spring's default { status, error } body.
  throw new ApiError(res.code ?? (res as { status?: number }).status, res.message);
};

// The token is missing, expired or rejected: only logging in again helps.
export const needsLogin = (err: unknown) =>
  err instanceof ApiError && [4011, 401, 403].includes(err.code);

export const postApi = {
  create: (formData: FormData, token: string) =>
    apiClient.post<CreatePostResponse>('/posts', formData, { token }),

  list: () =>
    apiClient.get<PostResponse[]>('/posts').then((res) => {
      if (!Array.isArray(res)) throw new Error('unexpected /posts response');
      return res;
    }),

  get: (postId: string | number) =>
    apiClient.get<PostResponse | PostError>(`/posts/${postId}`),

  comments: (postId: string | number) =>
    apiClient
      .get<Wrapped<CommentResponse[]>>(`/posts/${postId}/comments`)
      .then(unwrap),

  addComment: (postId: string | number, content: string, token: string) =>
    apiClient
      .post<Wrapped<CommentResponse>>(
        `/posts/${postId}/comments`,
        { content },
        { token },
      )
      .then(unwrap),

  // Without a token `liked` is always false.
  likes: (postId: string | number, token?: string) =>
    apiClient
      .get<Wrapped<LikeStatus>>(`/posts/${postId}/likes`, { token })
      .then(unwrap),

  toggleLike: (postId: string | number, token: string) =>
    apiClient
      .post<Wrapped<LikeStatus>>(`/posts/${postId}/likes`, undefined, { token })
      .then(unwrap),
};
