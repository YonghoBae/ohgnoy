'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import FormAlert from '@/app/_components/formAlert';
import {
  MAX_TAG_LENGTH,
  MAX_TAGS,
  normalizeTag,
  writeErrorMessage,
  type PostResponse,
} from '@/lib/api/post';
import { inputClass, buttonPrimaryClass } from '@/lib/utils';

type Props = {
  heading: string;
  submitLabel: string;
  initial?: {
    title: string;
    excerpt: string;
    tags: string[];
    hasCover: boolean;
  };
  // Resolves with the saved post, throws ApiError otherwise.
  save: (formData: FormData, token: string) => Promise<PostResponse>;
};

// Create and edit share this form; each page only decides what `save` calls.
const PostForm = ({ heading, submitLabel, initial, save }: Props) => {
  const router = useRouter();

  const [title, setTitle] = useState(initial?.title ?? '');
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '');
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [tagDraft, setTagDraft] = useState('');
  const [tagErr, setTagErr] = useState('');

  const [titleErr, setTitleErr] = useState(false);
  const [excerptErr, setExcerptErr] = useState(false);
  const [submitErr, setSubmitErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const excerptRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      router.push('/auth/login');
    }
  }, [router]);

  const dirty = initial
    ? title !== initial.title ||
      excerpt !== initial.excerpt ||
      tags.join() !== initial.tags.join() ||
      !!coverImage
    : !!(title || excerpt || coverImage || tags.length);
  useEffect(() => {
    if (!dirty || pending || submitted) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, pending, submitted]);

  // Adds each raw piece; returns the resulting list (or null when one is invalid).
  const addTags = (raws: string[], current = tags) => {
    let next = current;
    for (const raw of raws) {
      const tag = normalizeTag(raw);
      if (!tag || next.includes(tag)) continue;
      if (tag.length > MAX_TAG_LENGTH) {
        setTagErr(`태그는 ${MAX_TAG_LENGTH}자 이하로 입력해주세요.`);
        return null;
      }
      if (next.length >= MAX_TAGS) {
        setTagErr(`태그는 ${MAX_TAGS}개까지 달 수 있습니다.`);
        return null;
      }
      next = [...next, tag];
    }
    setTagErr('');
    setTags(next);
    return next;
  };

  const changeTagDraft = (value: string) => {
    setTagErr('');
    if (!value.includes(',')) return setTagDraft(value);
    const parts = value.split(',');
    const rest = parts.pop() ?? '';
    if (addTags(parts)) setTagDraft(rest);
    else setTagDraft(value.replace(/,/g, ''));
  };

  const tagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // don't submit the form
      if (e.nativeEvent.isComposing) return; // Korean IME still composing
      if (addTags([tagDraft])) setTagDraft('');
    } else if (e.key === 'Backspace' && !tagDraft && tags.length) {
      setTags(tags.slice(0, -1));
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const noTitle = !title.trim();
    const noExcerpt = !excerpt.trim();
    setTitleErr(noTitle);
    setExcerptErr(noExcerpt);
    setSubmitErr(null);
    if (noTitle) return titleRef.current?.focus();
    if (noExcerpt) return excerptRef.current?.focus();
    // A tag still in the input counts as entered.
    const finalTags = tagDraft.trim() ? addTags([tagDraft]) : tags;
    if (!finalTags) return;
    setTagDraft('');

    const formData = new FormData();
    formData.append(
      'data',
      new Blob([JSON.stringify({ title, excerpt, tags: finalTags })], {
        type: 'application/json',
      }),
    );
    if (coverImage) formData.append('coverImage', coverImage);

    setPending(true);
    try {
      const saved = await save(formData, localStorage.getItem('token') ?? '');
      setSubmitted(true);
      router.push(`/posts/${saved.postId}`);
    } catch (err) {
      console.error('게시글 저장 실패', err);
      setSubmitErr(writeErrorMessage(err, '저장'));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8 text-text-base">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <h1 className="mt-10 text-center text-2xl font-bold leading-9">
          {heading}
        </h1>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form className="space-y-6" onSubmit={submit}>
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium leading-6"
            >
              제목
            </label>
            <div className="mt-2">
              <input
                ref={titleRef}
                id="title"
                name="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTitleErr(false);
                }}
                type="text"
                required
                maxLength={100}
                autoComplete="off"
                aria-invalid={titleErr || undefined}
                aria-describedby={titleErr ? 'title-error' : undefined}
                className={inputClass}
              />
              {titleErr && (
                <div id="title-error" className="mt-2">
                  <FormAlert
                    message="제목을 입력해주세요."
                    onClose={() => setTitleErr(false)}
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="excerpt"
              className="block text-sm font-medium leading-6"
            >
              본문
            </label>
            <div className="mt-2">
              <textarea
                ref={excerptRef}
                id="excerpt"
                name="excerpt"
                value={excerpt}
                onChange={(e) => {
                  setExcerpt(e.target.value);
                  setExcerptErr(false);
                }}
                required
                rows={14}
                aria-invalid={excerptErr || undefined}
                aria-describedby={excerptErr ? 'excerpt-error' : undefined}
                className={inputClass}
              />
              {excerptErr && (
                <div id="excerpt-error" className="mt-2">
                  <FormAlert
                    message="본문을 입력해주세요."
                    onClose={() => setExcerptErr(false)}
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="tags"
              className="block text-sm font-medium leading-6"
            >
              태그{' '}
              <span className="font-normal text-text-muted">
                ({tags.length}/{MAX_TAGS})
              </span>
            </label>
            {tags.length > 0 && (
              <ul
                className="mt-2 flex flex-wrap gap-2"
                aria-label="입력한 태그"
              >
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pl-2.5 pr-1 text-sm"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => {
                        setTags(tags.filter((t) => t !== tag));
                        setTagErr('');
                      }}
                      aria-label={`태그 ${tag} 삭제`}
                      className="rounded-full px-1.5 text-text-muted hover:text-text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-2">
              <input
                id="tags"
                value={tagDraft}
                onChange={(e) => changeTagDraft(e.target.value)}
                onKeyDown={tagKeyDown}
                disabled={tags.length >= MAX_TAGS}
                type="text"
                autoComplete="off"
                placeholder={
                  tags.length >= MAX_TAGS
                    ? `태그는 ${MAX_TAGS}개까지`
                    : '쉼표나 Enter로 추가'
                }
                aria-invalid={!!tagErr || undefined}
                aria-describedby="tags-hint"
                className={`${inputClass} disabled:opacity-60`}
              />
              <p
                id="tags-hint"
                className="mt-1 text-xs text-text-muted"
                aria-live="polite"
              >
                {tagErr || `최대 ${MAX_TAGS}개, 각 ${MAX_TAG_LENGTH}자 이하`}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="coverImage"
              className="block text-sm font-medium leading-6"
            >
              표지 이미지
            </label>
            <div className="mt-2">
              <input
                id="coverImage"
                name="coverImage"
                onChange={(e) => setCoverImage(e.target.files?.[0] ?? null)}
                type="file"
                accept="image/*"
                aria-describedby={initial?.hasCover ? 'cover-hint' : undefined}
                className={inputClass}
              />
              {initial?.hasCover && (
                <p id="cover-hint" className="mt-1 text-xs text-text-muted">
                  파일을 고르지 않으면 지금 표지를 그대로 둡니다.
                </p>
              )}
            </div>
          </div>

          {submitErr && (
            <FormAlert message={submitErr} onClose={() => setSubmitErr(null)} />
          )}

          <div>
            <button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className={`${buttonPrimaryClass} disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {pending ? '저장 중…' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostForm;
