import { apiClient } from './client';
import {
  unwrap,
  type CommentResponse,
  type PostResponse,
  type Wrapped,
} from './post';

// The signed-in user's own data. Spec: docs/api/favorites-mypage.md.
// Every call needs the token; errors surface as ApiError from unwrap.

export type MyProfile = {
  userId: number;
  email: string;
  nickname: string;
  summary: string | null;
  photo: string | null;
  regDate: string;
};

// Same shapes as the public post/comment DTOs; a comment also names its post.
export type MyComment = CommentResponse & { postId: number; postTitle: string };

export type FavoriteStatus = { pokemonId: number; favorited: boolean };

export const meApi = {
  profile: (token: string) =>
    apiClient.get<Wrapped<MyProfile>>('/users/me', { token }).then(unwrap),

  updateProfile: (
    body: { nickname?: string; summary?: string },
    token: string,
  ) =>
    apiClient
      .patch<Wrapped<MyProfile>>('/users/me', body, { token })
      .then(unwrap),

  posts: (token: string) =>
    apiClient
      .get<Wrapped<PostResponse[]>>('/users/me/posts', { token })
      .then(unwrap),

  comments: (token: string) =>
    apiClient
      .get<Wrapped<MyComment[]>>('/users/me/comments', { token })
      .then(unwrap),

  favorites: (token: string) =>
    apiClient
      .get<Wrapped<number[]>>('/users/me/favorites', { token })
      .then(unwrap),

  toggleFavorite: (pokemonId: number, token: string) =>
    apiClient
      .post<Wrapped<FavoriteStatus>>(
        `/users/me/favorites/${pokemonId}`,
        undefined,
        { token },
      )
      .then(unwrap),
};
