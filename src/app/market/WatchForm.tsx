'use client';

import { FormEvent, useState } from 'react';
import PixelButton from '@/app/_components/ui/pixel/PixelButton';
import { ApiError, needsLogin } from '@/lib/api/post';
import {
  marketApi,
  type MarketWatch,
  type MarketWatchInput,
} from '@/lib/api/market';
import { cn, inputClass } from '@/lib/utils';

// 실데이터(2026-10-03)로 맞춘 규칙. 측정: docs/superpowers/plans/2026-10-03-market-watch.md 「결과」
const PRESETS: { label: string; watch: MarketWatchInput }[] = [
  {
    label: '레츠고 피카츄·이브이',
    watch: {
      name: '레츠고 피카츄·이브이',
      queries: ['레츠고 피카츄', '레츠고 이브이', '렛츠고 피카츄'],
      includeTerms: [
        '레츠고|렛츠고|let s go',
        '피카츄|피카추|이브이|pikachu|eevee',
      ],
      excludeTerms: [
        '피규어',
        '인형',
        '봉제',
        '키링',
        '뱃지',
        '핀즈',
        '마스코트',
        '가챠',
        '가이드',
        '공략',
        '도감',
        '아트북',
        '화일',
        '파일',
        '카드',
        '광고지',
        '스티커',
        '스트랩',
        '독커버',
        '케이스만',
        '곽만',
        '박스만',
        '겉박스',
        '칩 x',
        'ost',
        'cd',
        '에디션',
        '본체',
        '교환',
      ],
      // 한 가지 물건이라 가격 기록이 곧 시세다. 가격 범위 대신 최저가 수준만 받는다.
      minPrice: null,
      maxPrice: null,
      active: true,
      dealOnly: true,
    },
  },
  {
    label: '포켓몬 DS 칩',
    watch: {
      name: '포켓몬 DS 칩',
      queries: ['포켓몬 ds 칩', '포켓몬스터 ds'],
      includeTerms: [
        '포켓몬|포켓몬스터|pokemon|디아루가|펄기아|기라티나|하트골드|소울실버',
        'ds|nds',
      ],
      excludeTerms: [
        '3ds',
        '2ds',
        '스위치',
        '본체',
        '에디션',
        'lite',
        '라이트',
        'dsi',
        '케이스만',
        '곽만',
        '칩 x',
        '팩 x',
        '패키지',
        '박스만',
        // 그냥 「카드」면 「이상한카드 O」 같은 게임 매물도 걸린다
        '프로모 카드',
        '피규어',
        '마그넷',
        '렌티큘러',
        '가오레',
        '태그스타',
        '쿠키',
        '휴지',
        '교환',
        '썬',
        '울트라',
        '알파사파이어',
        '오메가루비',
        'gba',
      ],
      minPrice: 10000,
      maxPrice: 80000,
      active: true,
      // 여러 게임이 섞여서(펄 1만 원대, 블랙2 7만 원대) 「최저가」가 그냥 「싼 게임」이 된다. 가격 범위로 받는다.
      dealOnly: false,
    },
  },
];

const lines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const toPrice = (s: string) => (s.trim() === '' ? null : Number(s));

const errorMessage = (err: unknown) => {
  if (needsLogin(err))
    return '로그인이 만료되었을 수 있습니다. 다시 로그인한 뒤 시도하세요.';
  const code = err instanceof ApiError ? err.code : 0;
  if (code === 4071)
    return '이름(1~40자), 검색어(1~5개, 각 30자), 포함 그룹(10개, 각 100자), 제외어(50개, 각 30자), 가격(최소 ≤ 최대)을 확인해주세요.';
  if (code === 4073) return '조건은 20개까지 만들 수 있어요.';
  return '저장하지 못했습니다. 잠시 후 다시 시도해주세요.';
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint && <span className="text-xs text-text-muted">{hint}</span>}
    </label>
  );
}

export default function WatchForm({
  watch,
  onCancel,
  onSaved,
}: {
  // 없으면 새 조건
  watch?: MarketWatch;
  onCancel: () => void;
  onSaved: (saved: MarketWatch, created: boolean) => void;
}) {
  const [name, setName] = useState(watch?.name ?? '');
  const [queries, setQueries] = useState(watch?.queries.join('\n') ?? '');
  const [include, setInclude] = useState(watch?.includeTerms.join('\n') ?? '');
  const [exclude, setExclude] = useState(watch?.excludeTerms.join('\n') ?? '');
  const [minPrice, setMinPrice] = useState(watch?.minPrice?.toString() ?? '');
  const [maxPrice, setMaxPrice] = useState(watch?.maxPrice?.toString() ?? '');
  // 새 조건은 최저가 수준만 받는 게 기본
  const [dealOnly, setDealOnly] = useState(watch?.dealOnly ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const fill = (w: MarketWatchInput) => {
    setName(w.name);
    setQueries(w.queries.join('\n'));
    setInclude(w.includeTerms.join('\n'));
    setExclude(w.excludeTerms.join('\n'));
    setMinPrice(w.minPrice?.toString() ?? '');
    setMaxPrice(w.maxPrice?.toString() ?? '');
    setDealOnly(w.dealOnly);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    const body: MarketWatchInput = {
      name: name.trim(),
      queries: lines(queries),
      includeTerms: lines(include),
      excludeTerms: lines(exclude),
      minPrice: toPrice(minPrice),
      maxPrice: toPrice(maxPrice),
      active: watch?.active ?? true,
      dealOnly,
    };
    setBusy(true);
    setError('');
    try {
      const saved = watch
        ? await marketApi.update(watch.watchId, body, token)
        : await marketApi.create(body, token);
      onSaved(saved, !watch);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const area = cn(inputClass, 'rounded-none px-2 font-mono text-sm');

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {!watch && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-text-muted">예시로 채우기</span>
          {PRESETS.map((p) => (
            <PixelButton
              key={p.label}
              variant="ghost"
              onClick={() => fill(p.watch)}
              className="px-3 py-1 text-xs"
            >
              {p.label}
            </PixelButton>
          ))}
        </div>
      )}
      <Field label="이름">
        <input
          className={cn(inputClass, 'rounded-none px-2')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={40}
        />
      </Field>
      <Field
        label="검색어"
        hint="사이트 검색창에 넣는 말이에요. 한 줄에 하나, 5개까지."
      >
        <textarea
          className={area}
          value={queries}
          onChange={(e) => setQueries(e.target.value)}
          rows={3}
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="반드시 포함"
          hint="줄마다 하나는 제목에 꼭 있어야 해요. 비슷한 말은 | 로 이어요 (레츠고|렛츠고)."
        >
          <textarea
            className={area}
            value={include}
            onChange={(e) => setInclude(e.target.value)}
            rows={6}
          />
        </Field>
        <Field
          label="제외어"
          hint="하나라도 있으면 걸러요. 띄어 쓴 단어는 붙여 쓴 것도 잡아요 (칩 x → 칩X). 구매글은 자동으로 걸러요."
        >
          <textarea
            className={area}
            value={exclude}
            onChange={(e) => setExclude(e.target.value)}
            rows={6}
          />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="최소 가격 (원)">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            className={cn(inputClass, 'rounded-none px-2')}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </Field>
        <Field label="최대 가격 (원)">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            className={cn(inputClass, 'rounded-none px-2')}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </Field>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={dealOnly}
          onChange={(e) => setDealOnly(e.target.checked)}
        />
        <span>
          <span className="font-semibold">역대 최저가 수준만 알림</span>
          <span className="block text-xs text-text-muted">
            최근 90일 동안 이 조건에 맞은 매물 중 가장 싼 10% 가격 이하일 때만
            보내요. 기록이 20건 모이기 전에는 맞는 매물을 다 보내요. 한 가지
            물건을 노리는 조건에 맞아요. 여러 물건을 섞으면 그냥 싼 물건만 와요.
          </span>
        </span>
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <PixelButton
          type="submit"
          disabled={busy}
          className="px-3 py-1 text-xs"
        >
          {busy ? '저장 중…' : watch ? '저장' : '추가하고 첫 수집'}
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
