'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { FaRegUser } from 'react-icons/fa';
import DateFormatter from '@/app/_components/date-formatter';
import PixelButton from '@/app/_components/ui/pixel/PixelButton';
import PixelCard from '@/app/_components/ui/pixel/PixelCard';
import { meApi, type MyComment, type MyProfile } from '@/lib/api/me';
import { ApiError, needsLogin, type PostResponse } from '@/lib/api/post';
import { userApi } from '@/lib/api/user';
import { cn, inputClass } from '@/lib/utils';
import { loginPath } from '@/lib/user/loginNext';

// Spec: docs/api/favorites-mypage.md. Until the backend ships /users/me the
// page falls back to /users/token (nickname + email) and hides editing.
type Profile =
  | { state: 'loading' }
  | { state: 'loggedOut' }
  | { state: 'expired' }
  | { state: 'error' }
  | { state: 'ready'; data: MyProfile }
  | { state: 'fallback'; data: { nickname: string; email: string } };

// null while loading, 'error' when it failed.
type ListState<T> = T[] | null | 'error';

const NICKNAME_MAX = 20;
const SUMMARY_MAX = 200;

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <PixelCard className="p-4">
    <h2 className="mb-3 text-sm font-bold">{title}</h2>
    {children}
  </PixelCard>
);

const Muted = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-text-muted">{children}</p>
);

function listBody<T>(
  list: ListState<T>,
  empty: string,
  render: (items: T[]) => ReactNode,
) {
  if (list === null) return <Muted>불러오는 중…</Muted>;
  if (list === 'error')
    return <Muted>불러오지 못했어요. 잠시 후 새로고침해 주세요.</Muted>;
  if (list.length === 0) return <Muted>{empty}</Muted>;
  return render(list);
}

export default function MyPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({ state: 'loading' });
  const [posts, setPosts] = useState<ListState<PostResponse>>(null);
  const [comments, setComments] = useState<ListState<MyComment>>(null);
  const [editing, setEditing] = useState(false);
  // 편집을 닫으면 「프로필 수정」 버튼으로 초점을 돌려준다(누른 버튼이 사라졌다 다시 생겨서 초점이 body로 빠졌다)
  const wasEditing = useRef(false);
  useEffect(() => {
    if (wasEditing.current && !editing)
      document.getElementById('profile-edit')?.focus();
    wasEditing.current = editing;
  }, [editing]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setProfile({ state: 'loggedOut' });
      return;
    }
    meApi
      .profile(token)
      .then((data) => setProfile({ state: 'ready', data }))
      .catch((err) => {
        if (needsLogin(err)) return setProfile({ state: 'expired' });
        // /users/me isn't there yet: show what /users/token knows.
        userApi
          .getInfo(token)
          .then((u) => setProfile({ state: 'fallback', data: u }))
          .catch((e) =>
            setProfile({ state: needsLogin(e) ? 'expired' : 'error' }),
          );
      });
    const asList = <T,>(p: Promise<T[]>, set: (v: ListState<T>) => void) =>
      p
        .then((v) => set(Array.isArray(v) ? v : 'error'))
        .catch(() => set('error'));
    asList(meApi.posts(token), setPosts);
    asList(meApi.comments(token), setComments);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    router.push('/');
  };

  if (profile.state === 'loggedOut' || profile.state === 'expired') {
    return (
      <div className="mx-auto w-full max-w-2xl px-6 py-12 text-text-base">
        <h1 className="text-2xl font-bold">마이페이지</h1>
        <p className="mt-4 text-text-muted">
          {profile.state === 'expired'
            ? '로그인이 만료되었습니다.'
            : '로그인하면 내 정보와 글을 볼 수 있어요.'}{' '}
          <Link
            href={loginPath('/me')}
            className="text-primary underline hover:text-primary-hover"
          >
            로그인하기
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-6 py-12 text-text-base">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-balance text-2xl font-bold">마이페이지</h1>
        <PixelButton
          variant="ghost"
          onClick={logout}
          className="px-3 py-1 text-xs"
        >
          로그아웃
        </PixelButton>
      </div>

      <Section title="프로필">
        <div>
          {profile.state === 'loading' ? (
            <Muted>불러오는 중…</Muted>
          ) : profile.state === 'error' ? (
            <Muted>
              내 정보를 불러오지 못했어요. 서버에 연결할 수 없어요. 잠시 후
              새로고침해 주세요.
            </Muted>
          ) : editing && profile.state === 'ready' ? (
            <ProfileForm
              profile={profile.data}
              onCancel={() => setEditing(false)}
              onSaved={(data) => {
                setProfile({ state: 'ready', data });
                setEditing(false);
              }}
            />
          ) : (
            <ProfileView
              profile={profile}
              onEdit={
                profile.state === 'ready' ? () => setEditing(true) : undefined
              }
            />
          )}
        </div>
      </Section>

      <Section title="내가 쓴 글">
        {listBody(posts, '아직 쓴 글이 없습니다.', (items) => (
          <ul className="divide-y divide-border">
            {items.map((post) => (
              <li key={post.postId}>
                <Link
                  href={`/posts/${post.postId}`}
                  className="block py-2 hover:text-primary"
                >
                  <span className="break-words font-semibold">
                    {post.title}
                  </span>
                  <span className="ml-2 text-xs text-text-muted">
                    <DateFormatter dateString={post.date} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </Section>

      <Section title="내가 쓴 댓글">
        {listBody(comments, '아직 쓴 댓글이 없습니다.', (items) => (
          <ul className="divide-y divide-border">
            {items.map((c) => (
              <li key={c.commentId}>
                <Link
                  href={`/posts/${c.postId}`}
                  className="block py-2 hover:text-primary"
                >
                  <span className="line-clamp-2 whitespace-pre-wrap text-sm">
                    {c.content}
                  </span>
                  <span className="text-xs text-text-muted">
                    {c.postTitle} · <DateFormatter dateString={c.regDate} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </Section>
    </div>
  );
}

function ProfileView({
  profile,
  onEdit,
}: {
  profile: Extract<Profile, { state: 'ready' | 'fallback' }>;
  onEdit?: () => void;
}) {
  const full = profile.state === 'ready' ? profile.data : null;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        {full?.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- backend host isn't in next.config images
          <img
            src={full.photo}
            alt=""
            className="h-16 w-16 flex-none bg-surface-2 object-cover"
          />
        ) : (
          <span className="inline-flex h-16 w-16 flex-none items-center justify-center bg-surface-2 text-text-muted">
            <FaRegUser size={28} aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{profile.data.nickname}</p>
          <p className="truncate text-sm text-text-muted">
            {profile.data.email}
          </p>
        </div>
      </div>
      {full && (
        <p className="whitespace-pre-wrap text-sm">
          {full.summary || (
            <span className="text-text-muted">소개가 없습니다.</span>
          )}
        </p>
      )}
      {profile.state === 'fallback' && (
        <Muted>
          지금은 기본 정보만 볼 수 있어요. 프로필 수정은 잠시 막아 두었어요.
        </Muted>
      )}
      {onEdit && (
        <PixelButton
          id="profile-edit"
          variant="ghost"
          onClick={onEdit}
          className="self-start px-3 py-1 text-xs"
        >
          프로필 수정
        </PixelButton>
      )}
    </div>
  );
}

function ProfileForm({
  profile,
  onCancel,
  onSaved,
}: {
  profile: MyProfile;
  onCancel: () => void;
  onSaved: (p: MyProfile) => void;
}) {
  const [nickname, setNickname] = useState(profile.nickname);
  const [summary, setSummary] = useState(profile.summary ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    // Only send what changed; the backend treats a missing field as "keep".
    const body: { nickname?: string; summary?: string } = {};
    if (nickname.trim() !== profile.nickname) body.nickname = nickname.trim();
    if (summary !== (profile.summary ?? '')) body.summary = summary;
    if (!Object.keys(body).length) return onCancel();
    setBusy(true);
    setError('');
    try {
      onSaved(await meApi.updateProfile(body, token));
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 0;
      setError(
        code === 4091
          ? '이미 사용 중인 닉네임입니다.'
          : code === 4060
            ? `닉네임은 1~${NICKNAME_MAX}자, 소개는 ${SUMMARY_MAX}자까지 쓸 수 있어요.`
            : needsLogin(err)
              ? '로그인이 만료되었을 수 있습니다. 다시 로그인한 뒤 시도하세요.'
              : '저장하지 못했습니다. 잠시 후 다시 시도해주세요.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        닉네임
        <input
          className={cn(inputClass, 'rounded-none')}
          name="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          required
          maxLength={NICKNAME_MAX}
          autoComplete="nickname"
          spellCheck={false}
          // 「프로필 수정」을 막 눌러 연 폼이라 첫 칸에 바로 초점을 둔다
          autoFocus
          aria-describedby={error ? 'profile-error' : undefined}
        />
      </label>
      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor="profile-summary">소개</label>
        <textarea
          id="profile-summary"
          className={cn(inputClass, 'rounded-none')}
          name="summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          maxLength={SUMMARY_MAX}
          rows={3}
          aria-describedby="summary-count"
        />
        {/* 글자 수는 라벨 밖에 둔다(라벨 안이면 칸 이름에 숫자까지 읽힌다) */}
        <span
          id="summary-count"
          className="self-end text-xs tabular-nums text-text-muted"
        >
          {summary.length}/{SUMMARY_MAX}
        </span>
      </div>
      {error && (
        <p id="profile-error" role="alert" className="text-sm text-text-muted">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <PixelButton
          type="submit"
          disabled={busy}
          className="px-3 py-1 text-xs"
        >
          {busy ? '저장 중…' : '저장'}
        </PixelButton>
        <PixelButton
          variant="ghost"
          onClick={onCancel}
          disabled={busy}
          className="px-3 py-1 text-xs"
        >
          취소
        </PixelButton>
      </div>
    </form>
  );
}
