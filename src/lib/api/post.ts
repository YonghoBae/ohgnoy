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
};
