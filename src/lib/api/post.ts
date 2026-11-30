import { apiClient } from './client';

export type PostResponse = {
  postId: number;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  date: string;
  author: { userId: number; nickname: string };
  // Optional until the backend sends them (docs/api/posts-extras.md);
  // the UI hides whatever is missing.
  viewCnt?: number;
  tags?: string[];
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

// Spring's own errors (no handler, auth, bad multipart) have no code, only
// { status, error } — or an empty body, which apiClient turns into { status }.
type SpringError = { code?: undefined; status?: number; message?: string };

export class ApiError extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
  }
}

export const unwrap = <T>(res: Wrapped<T> | PostError | SpringError): T => {
  if (res.code === 2000 && 'data' in res) return res.data;
  throw new ApiError(
    res.code ?? (res as SpringError).status ?? 0,
    res.message ?? '',
  );
};

// POST/PUT /posts answer with the bare PostResponse.
const expectPost = (res: PostResponse | PostError | SpringError) => {
  if ('postId' in res && res.postId != null) return res;
  const err = res as PostError | SpringError;
  throw new ApiError(err.code ?? err.status ?? 0, err.message ?? '');
};

// The token is missing, expired or rejected: only logging in again helps.
export const needsLogin = (err: unknown) =>
  err instanceof ApiError && [4011, 401, 403].includes(err.code);

// Korean message for a failed write. `action` is the verb stem, e.g. '삭제'.
// 404/405 without a backend code means the endpoint isn't built yet.
export const writeErrorMessage = (err: unknown, action: string) => {
  if (!(err instanceof ApiError)) {
    return `${action}하지 못했습니다. 서버에 연결할 수 없어요. 잠시 후 다시 시도해주세요.`;
  }
  if (needsLogin(err)) {
    return '로그인이 만료되었을 수 있습니다. 다시 로그인한 뒤 시도하세요.';
  }
  switch (err.code) {
    case 4031:
    case 4032:
      return `작성자만 ${action}할 수 있습니다.`;
    case 4041:
      return '게시글을 찾을 수 없습니다. 이미 삭제되었을 수 있어요.';
    case 4042:
      return '댓글을 찾을 수 없습니다. 이미 삭제되었을 수 있어요.';
    case 4004:
      return `태그는 ${MAX_TAGS}개까지, 각 ${MAX_TAG_LENGTH}자 이하로 입력해주세요.`;
    case 400:
      return '제목과 본문을 확인해주세요.';
    case 404:
    case 405:
      return `서버가 아직 ${action} 기능을 지원하지 않습니다.`;
    default:
      return `${action}하지 못했습니다. 잠시 후 다시 시도해주세요.`;
  }
};

export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 20;
// Same rule the backend applies: trim, drop leading '#'.
export const normalizeTag = (raw: string) =>
  raw.trim().replace(/^#+/, '').trim();

export const postApi = {
  create: (formData: FormData, token: string) =>
    apiClient
      .post<PostResponse | PostError>('/posts', formData, { token })
      .then(expectPost),

  // `data` part may carry `tags`; a missing coverImage keeps the old one.
  update: (postId: string | number, formData: FormData, token: string) =>
    apiClient
      .put<PostResponse | PostError>(`/posts/${postId}`, formData, { token })
      .then(expectPost),

  remove: (postId: string | number, token: string) =>
    apiClient
      .delete<Wrapped<null>>(`/posts/${postId}`, undefined, { token })
      .then(unwrap),

  list: (tag?: string) =>
    apiClient
      .get<PostResponse[]>(
        tag ? `/posts?tag=${encodeURIComponent(tag)}` : '/posts',
      )
      .then((res) => {
        if (!Array.isArray(res)) throw new Error('unexpected /posts response');
        // A backend without ?tag= support returns everything; filter here too.
        return tag ? res.filter((p) => p.tags?.includes(tag)) : res;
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

  removeComment: (postId: string | number, commentId: number, token: string) =>
    apiClient
      .delete<Wrapped<null>>(
        `/posts/${postId}/comments/${commentId}`,
        undefined,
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
