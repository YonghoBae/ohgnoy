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

// 실데이터(2026-10-03, 번개장터 3쪽·중고나라)로 맞춘 규칙. 측정: docs/superpowers/plans/2026-10-03-market-watch.md
// 전부 「역대 최저가 수준만 알림」이라 가격 범위는 비워 둔다. 한 조건에 한 타이틀: 여러 타이틀을 섞으면 싼 쪽이
// 계속 「최저가」로 잡힌다(썬·문 1~4만 원대, 울트라썬·문 4~8만 원대라 따로 둔다).
const GOODS = [
  // 예약·결제창 글은 특정 구매자용이라 살 수 없다
  '예약',
  '결제창',
  '포켓몬 카드',
  '카드 팩',
  '확장팩',
  '고대팩',
  '포케카',
  '체험판',
  '넨도',
  '정크',
  '고장',
  '부품',
  '파우치',
  '공략',
  '가이드',
  '도감',
  '아트북',
  '설정집',
  '만화',
  '코믹스',
  '피규어',
  '인형',
  '띠부',
  '스티커',
  '키링',
  '스트랩',
  '가챠',
  '뱃지',
  '마그넷',
  '포스터',
  '클리어파일',
  '화일',
  '시계',
  '보틀',
  'cd',
  'ost',
  '뮤직',
  'tcg',
  '카드 슬리브',
  '바인더',
  '프로모 카드',
  '케이스만',
  '곽만',
  '케이스 속지',
  '칩 x',
  '칩 없음',
  '팩 x',
  '게임 x',
  '교환',
  '본체',
  '에디션',
];
// 가품·주문제작 칩. 모든 추천 조건에 넣는다(실측: 레츠고에서 「포켓몬스터 레츠고 ~ 레전드ZA 주문제작」 100원이
// 맞는 매물로 잡혔다). 2026-10-04 저장된 매물 제목 300건에 대 봤을 때 진짜 매물에 걸린 것은 없었다.
const FAKE = ['주문제작', '가품', '복제', '레플리카', 'r4', '중국판', '커스텀'];
// 일판·북미판은 값이 달라(화이트2 일판 4~5만 원, 한글판 7~8만 원) 계속 최저가로 잡힌다
const REGION = ['일판', '일본판', '북미판', '북미', '영판', '영문판'];
const deal = { minPrice: null, maxPrice: null, active: true, dealOnly: true };

export const PRESETS: { label: string; watch: MarketWatchInput }[] = [
  {
    label: '레츠고 피카츄·이브이',
    watch: {
      name: '레츠고 피카츄·이브이',
      // 넓은 검색에서 「렛츠고 이브이」, 「포켓몬스터 레츠고!」(판 이름 없음), 「포캣몬」(오타)로 올린 칩이 빠졌다.
      // 피카츄판·이브이판 둘 다 노리니 포켓몬 낱말만 있어도 된다. 「레츠고」만으로는 블루록·탄탄 같은 잡음이 많다.
      queries: [
        '레츠고 피카츄',
        '레츠고 이브이',
        '렛츠고 피카츄',
        '렛츠고 이브이',
        '포켓몬스터 레츠고',
      ],
      includeTerms: [
        '레츠고|렛츠고|let s go',
        '피카츄|피카추|이브이|pikachu|eevee|포켓몬|포켓몬스터|포캣몬|pokemon',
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
        '예약',
        '결제창',
        ...FAKE,
      ],
      ...deal,
    },
  },
  {
    label: '젤다 야숨',
    watch: {
      name: '젤다 야숨',
      // 판매자가 쓰는 이름(넓은 검색 38건): 야생의 숨결 22, 야숨 13, 브레스 오브 더 와일드 6. 검색어에도 다 넣어야 수집된다.
      queries: ['젤다 야숨', '야생의 숨결', '브레스 오브 더 와일드'],
      // 본문:젤다 — 본문은 「젤다:4만원」, 「젤다는68000원」처럼 줄여 쓴다(제목 판정에는 안 쓴다. 제목의 「젤다」는 왕눈일 수 있다)
      includeTerms: [
        '야숨|야생의 숨결|breath of the wild|botw|브레스 오브 더 와일드|본문:젤다',
      ],
      // 굿즈가 많다. 스위치2 에디션(6만 원대)·대재앙의 시대(무쌍)·Wii U판은 다른 물건이다.
      excludeTerms: [
        '공략',
        '가이드',
        '설정집',
        '아트북',
        '일러스트',
        '동인지',
        '아미보',
        'amiibo',
        '피규어',
        '넨도',
        '인형',
        '누이',
        '가챠',
        '아크릴',
        '포카',
        '포토카드',
        '굿즈',
        '티셔츠',
        '뱃지',
        '키링',
        '파우치',
        '머그',
        '우산',
        '공책',
        '다이어리',
        '거울',
        '할리갈리',
        '스탠드',
        '컨트롤러',
        '패드',
        '스티커',
        '포스터',
        'wii u',
        '위유',
        '확장 패스',
        '익스팬션',
        '익스펜션',
        'dlc',
        '코드',
        '다운로드',
        '본체',
        '에디션',
        '케이스만',
        '곽만',
        '칩 x',
        'ost',
        '레고',
        '대재앙',
        '무쌍',
        '교환',
        '스위치2',
        ...FAKE,
      ],
      ...deal,
    },
  },
  {
    label: '포켓몬 썬·문',
    watch: {
      name: '포켓몬 썬·문',
      // 「포켓몬 썬」 검색은 썬더 굿즈가 결과를 채워 진짜 칩 8건이 밀려났다. 3ds를 붙이면 판매완료도 122건 모인다.
      queries: [
        '포켓몬스터 썬',
        '포켓몬스터 문',
        '3ds 포켓몬 썬',
        '3ds 포켓몬 문',
        '포켓몬 썬문',
      ],
      // 「썬」만 쓰면 썬더·썬캡·애니 「썬앤문」이 걸린다. 게임 매물 낱말(3ds·칩·팩…)도 하나 있어야 한다.
      includeTerms: [
        '포켓몬|포켓몬스터|pokemon',
        '썬|포켓몬 문|포켓몬스터 문',
        '3ds|2ds|ds|칩|알칩|팩|곽팩|타이틀|게임|닌텐도|한글판|정발',
      ],
      excludeTerms: [
        '울트라',
        '썬더',
        '썬캡',
        '썬스틱',
        '썬캐쳐',
        '썬크림',
        '썬앤문',
        '썬 앤 문',
        '대모험',
        '시즌',
        '문구',
        '키캡',
        '모빌',
        ...GOODS,
        ...REGION,
        ...FAKE,
      ],
      ...deal,
    },
  },
  {
    label: '포켓몬 울트라썬·울트라문',
    watch: {
      name: '포켓몬 울트라썬·울트라문',
      // 「울썬」, 「울트라문 알칩」처럼 포켓몬 없이 올린 진짜 매물이 있어 포켓몬 낱말을 요구하지 않는다.
      // 대신 썬크림·서울문화사(「울문」)·카드(PSA·GX) 같은 잡음을 제외어로 막는다.
      queries: ['울트라썬', '울트라문', '울썬', '울문'],
      includeTerms: ['울트라 썬|울트라 문|울썬|울문'],
      excludeTerms: [
        '썬크림',
        '선크림',
        '썬블락',
        'spf',
        '서울문화사',
        '라이트노벨',
        'psa',
        'gx',
        '서포터',
        '이로치 베베놈',
        '썬더',
        '대모험',
        '시즌',
        '특전',
        '스틸북',
        '케이스',
        '모음',
        ...GOODS,
        ...REGION,
        ...FAKE,
      ],
      ...deal,
    },
  },
  {
    label: '포켓몬 화이트2',
    watch: {
      name: '포켓몬 화이트2',
      queries: ['포켓몬 화이트2', '포켓몬스터 화이트 2'],
      includeTerms: ['포켓몬|포켓몬스터|pokemon', '화이트 2|white 2'],
      excludeTerms: ['3ds', ...GOODS, ...REGION, ...FAKE],
      ...deal,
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
    return '이름(1~40자), 검색어(1~5개, 각 30자), 포함 그룹(10개, 각 100자), 제외어(100개, 각 30자), 가격(최소 ≤ 최대)을 확인해주세요.';
  if (code === 4073) return '조건은 20개까지 만들 수 있어요.';
  return '저장하지 못했습니다. 잠시 후 다시 시도해주세요.';
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  // 있으면 children에 aria-describedby={hint.id}를 단다
  hint?: { id: string; text: string };
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <label className="flex flex-col gap-1">
        <span className="font-semibold">{label}</span>
        {children}
      </label>
      {hint && (
        <p id={hint.id} className="text-xs text-text-muted">
          {hint.text}
        </p>
      )}
    </div>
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
    const invalid =
      body.queries.length > 5
        ? '검색어는 5개까지예요.'
        : body.minPrice != null &&
            body.maxPrice != null &&
            body.minPrice > body.maxPrice
          ? '최소 가격이 최대 가격보다 커요.'
          : '';
    if (invalid) return setError(invalid);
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
          name="name"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={40}
        />
      </Field>
      <Field
        label="검색어"
        hint={{
          id: 'hint-queries',
          text: '사이트 검색창에 넣는 말이에요. 한 줄에 하나, 5개까지.',
        }}
      >
        <textarea
          className={area}
          value={queries}
          aria-describedby="hint-queries"
          name="queries"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setQueries(e.target.value)}
          rows={3}
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="반드시 포함"
          hint={{
            id: 'hint-include',
            text: '줄마다 하나는 제목에 꼭 있어야 해요. 비슷한 말은 | 로 이어요 (레츠고|렛츠고). 앞에 본문: 을 붙이면 제목 판정엔 안 쓰고 본문에서 값을 찾을 때만 써요 (본문:젤다).',
          }}
        >
          <textarea
            className={area}
            value={include}
            aria-describedby="hint-include"
            name="include"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setInclude(e.target.value)}
            rows={6}
          />
        </Field>
        <Field
          label="제외어"
          hint={{
            id: 'hint-exclude',
            text: '하나라도 있으면 걸러요. 띄어 쓴 단어는 붙여 쓴 것도 잡아요 (칩 x → 칩X). 구매글은 자동으로 걸러요.',
          }}
        >
          <textarea
            className={area}
            value={exclude}
            aria-describedby="hint-exclude"
            name="exclude"
            autoComplete="off"
            spellCheck={false}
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
