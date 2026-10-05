'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PixelButton from '@/app/_components/ui/pixel/PixelButton';
import PixelCard from '@/app/_components/ui/pixel/PixelCard';
import { ApiError, needsLogin } from '@/lib/api/post';
import {
  marketApi,
  type MarketListing,
  type MarketStatus,
  type MarketWatch,
  type PollResult,
} from '@/lib/api/market';
import { cn, inputClass } from '@/lib/utils';
import WatchForm, { PRESETS } from './WatchForm';
import {
  DealCard,
  ListingRow,
  Muted,
  type Row,
  judge,
  Section,
  Segmented,
  small,
  WatchRow,
} from './parts';

// 중고 매물 알림. 사이트 주인 전용이고 권한은 서버(4070)가 지킨다.
// 스펙: docs/superpowers/specs/2026-10-03-market-watch-design.md
// 화면 순서는 매일 쓰는 순서다: 지금 살 만한 매물 → 찾은 매물 → 감시 조건(설정이라 맨 아래, 접어 둔다).
type Access =
  'loading' | 'loggedOut' | 'expired' | 'forbidden' | 'error' | 'ready';
// deal: 지금 최저가 수준인 매물만(맨 위 「지금 최저가」와 같은 목록을 조건별로), hidden: 숨긴 매물
type View = 'deal' | 'matched' | 'rejected' | 'hidden';
type Site = 'all' | MarketListing['source'];
// cheap: 시세 대비 싼 순(기본. 최근순이면 47만 원 세트 같은 매물이 맨 위에 떴다)
type Sort = 'cheap' | 'recent';
// 올린 시각(끌올 포함) 기준 기간. 일 수 또는 전체.
type Period = '7' | '14' | '30' | 'all';

const PAGE = 50;
// 맨 위 「지금 최저가」의 기간이자 기간 필터 기본값. 서버는 이보다 오래된 글을 알리지 않는다(MarketPoller.ALERT_MAX_AGE).
const ALERT_DAYS = 14;
const PERIODS = [
  ['7', '1주'],
  ['14', '2주'],
  ['30', '1달'],
  ['all', '전체 기간'],
] as const;
const DEALS_PER_WATCH = 20; // 서버 getDeals의 조건당 상한
const LISTINGS_MAX = 1000; // 서버 LISTINGS_MAX

const postedTime = (l: MarketListing) =>
  new Date(l.postedAt ?? l.foundAt).getTime();

// 지난번에 이 화면을 떠난 시각. 그 뒤에 찾은 매물에 「새」를 붙인다(이 브라우저에만 남는다).
const LAST_VISIT = 'market.lastVisit';

// 같은 글(조건·제목·사이트 가격이 같음: 두 사이트에 같이 올렸거나 지우고 다시 올림)을 한 줄로 묶는다.
// 서버도 같은 기준(MarketPoller.sameAdKey)으로 알림을 한 번만 보낸다. 들어온 순서를 지키고, 가장 최근 것을 앞에 둔다.
const sameAdKey = (l: MarketListing) =>
  `${l.watchId}|${l.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')}|${l.listedPrice}`;
function groupSame(list: MarketListing[], since: number | null): Row[] {
  const rows = new Map<string, Row>();
  for (const l of list) {
    const key = sameAdKey(l);
    const isNew = since != null && new Date(l.foundAt).getTime() > since;
    const row = rows.get(key);
    if (!row) rows.set(key, { l, same: [], isNew });
    else if (postedTime(l) > postedTime(row.l)) {
      row.same.push(row.l);
      row.l = l;
      row.isNew ||= isNew;
    } else {
      row.same.push(l);
      row.isNew ||= isNew;
    }
  }
  return [...rows.values()];
}

const pollMessage = (name: string, r: PollResult) =>
  `${name}: 새 매물 ${r.newCount}건, 조건에 맞는 것 ${r.newMatched}건.` +
  (r.newSold ? ` 시세용 판매완료 가격 ${r.newSold}건 기록.` : '') +
  (r.priceDrops
    ? ` 가격을 내려 새로 알릴 만해진 매물 ${r.priceDrops}건.`
    : '') +
  (r.baseline ? ' 첫 수집이라 알림은 보내지 않았어요.' : '') +
  (r.errors ? ` 실패: ${r.errors}` : '');

// 매물 목록의 조건·보기·정렬은 주소에 남겨 새로고침해도 그대로 둔다
const readQuery = () => {
  const q = new URLSearchParams(window.location.search);
  const watch = Number(q.get('watch'));
  return {
    filter: watch > 0 ? watch : ('all' as const),
    view: (['deal', 'rejected', 'hidden'].includes(q.get('view') ?? '')
      ? q.get('view')
      : 'matched') as View,
    sort: (q.get('sort') === 'recent' ? 'recent' : 'cheap') as Sort,
    period: (['7', '30', 'all'].includes(q.get('days') ?? '')
      ? q.get('days')
      : String(ALERT_DAYS)) as Period,
  };
};

export default function MarketPage() {
  const [token, setToken] = useState<string | null>(null);
  const [access, setAccess] = useState<Access>('loading');
  const [status, setStatus] = useState<MarketStatus | null>(null);
  const [watches, setWatches] = useState<MarketWatch[]>([]);
  // null 로딩 중, 'error' 실패
  const [listings, setListings] = useState<MarketListing[] | null | 'error'>(
    null,
  );
  const [deals, setDeals] = useState<MarketListing[] | null | 'error'>(null);
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [view, setView] = useState<View>('matched');
  const [sort, setSort] = useState<Sort>('cheap');
  // 시세의 2배가 넘는 매물(세트·본체)을 펼쳐 볼지
  const [showExpensive, setShowExpensive] = useState(false);
  // 「관리」를 펼친 감시 조건
  const [openWatch, setOpenWatch] = useState<number | null>(null);
  const [period, setPeriod] = useState<Period>(String(ALERT_DAYS) as Period);
  const [limit, setLimit] = useState(PAGE);
  // 목록 안 찾기(제목·본문)와 사이트
  const [query, setQuery] = useState('');
  const [site, setSite] = useState<Site>('all');
  const [lastVisit, setLastVisit] = useState<number | null>(null);
  // 방금 숨기기·되돌리기를 누른 매물과 그 자리(다시 그려진 줄에 초점을 준다)
  const [focused, setFocused] = useState<{
    id: number;
    where: 'deals' | 'list';
  } | null>(null);
  const [editing, setEditing] = useState<MarketWatch | 'new' | null>(null);
  const [polling, setPolling] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState('');
  // 올리면 매물 목록을 다시 불러온다(수집·삭제·수정 뒤)
  const [reloadKey, setReloadKey] = useState(0);
  const reloadListings = () => setReloadKey((k) => k + 1);
  const formRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // 폼을 닫으면 폼을 연 버튼으로 초점을 돌려준다
  const opener = useRef<HTMLElement | null>(null);

  const fail = useCallback((err: unknown) => {
    if (needsLogin(err)) setAccess('expired');
    else if (err instanceof ApiError && err.code === 4070)
      setAccess('forbidden');
    else setAccess('error');
  }, []);

  const loadWatches = useCallback(
    (t: string) => marketApi.watches(t).then(setWatches),
    [],
  );

  useEffect(() => {
    const q = readQuery();
    setFilter(q.filter);
    setView(q.view);
    setSort(q.sort);
    setPeriod(q.period);
    const t = localStorage.getItem('token');
    if (!t) return setAccess('loggedOut');
    setToken(t);
    Promise.all([marketApi.status(t), marketApi.watches(t)])
      .then(([s, ws]) => {
        setStatus(s);
        setWatches(ws);
        // 주소의 조건이 지워졌으면 전체로
        if (q.filter !== 'all' && !ws.some((w) => w.watchId === q.filter))
          setFilter('all');
        setAccess('ready');
      })
      .catch(fail);
  }, [fail]);

  useEffect(() => {
    if (access !== 'ready') return;
    const q = new URLSearchParams();
    if (filter !== 'all') q.set('watch', String(filter));
    if (view !== 'matched') q.set('view', view);
    if (sort !== 'cheap') q.set('sort', sort);
    if (period !== String(ALERT_DAYS)) q.set('days', period);
    const s = q.toString();
    history.replaceState(null, '', s ? `?${s}` : window.location.pathname);
  }, [access, filter, view, sort, period]);

  useEffect(() => {
    setLimit(PAGE);
    setShowExpensive(false);
  }, [filter, view, period, query, site]);

  // 「새」 기준: 지난번 방문 시각을 읽어 두고, 화면을 떠날 때 지금으로 바꾼다.
  // 한 번만 읽는다(개발 모드는 효과를 두 번 돌려서, 두 번째에 방금 저장한 지금 시각을 읽어 버린다).
  const visitRead = useRef(false);
  useEffect(() => {
    if (!visitRead.current) {
      visitRead.current = true;
      try {
        const v = Number(localStorage.getItem(LAST_VISIT));
        if (v > 0) setLastVisit(v);
      } catch {}
    }
    const save = () => {
      try {
        localStorage.setItem(LAST_VISIT, String(Date.now()));
      } catch {}
    };
    const leave = () => document.hidden && save();
    document.addEventListener('visibilitychange', leave);
    window.addEventListener('pagehide', save);
    return () => {
      document.removeEventListener('visibilitychange', leave);
      window.removeEventListener('pagehide', save);
      // 사이드바 링크로 다른 화면에 갈 때(페이지를 떠나지 않는 이동)
      save();
    };
  }, []);

  // 찾은 매물: 보기·기간에 맞는 것을 전 조건 한꺼번에 받고 조건 탭은 화면에서 거른다(탭 숫자를 같은 목록에서 센다).
  // 보기·기간을 빨리 바꾸면 응답 순서가 뒤집힐 수 있어서, 마지막 요청의 응답만 쓴다.
  useEffect(() => {
    if (!token || access !== 'ready') return;
    let stale = false;
    setListings(null);
    const days = period === 'all' ? undefined : Number(period);
    (view === 'deal'
      ? marketApi.deals(token, days)
      : view === 'hidden'
        ? marketApi.listings(token, { hidden: true, days })
        : marketApi.listings(token, { matched: view === 'matched', days })
    )
      .then((l) => !stale && setListings(l))
      .catch(() => !stale && setListings('error'));
    return () => {
      stale = true;
    };
  }, [token, access, view, period, reloadKey]);

  useEffect(() => {
    if (!token || access !== 'ready') return;
    let stale = false;
    marketApi
      .deals(token, ALERT_DAYS)
      .then((d) => !stale && setDeals(d))
      .catch(() => !stale && setDeals('error'));
    return () => {
      stale = true;
    };
  }, [token, access, reloadKey]);

  // 서버는 5분마다 수집한다. 다른 탭에 있다 돌아왔을 때 1분 넘게 지났으면 새로 불러온다
  // (폼을 쓰는 중이면 건드리지 않는다).
  const loadedAt = useRef(0);
  useEffect(() => {
    loadedAt.current = Date.now();
  }, [reloadKey]);
  useEffect(() => {
    if (!token || access !== 'ready' || editing) return;
    const onVisible = () => {
      if (document.hidden || Date.now() - loadedAt.current < 60_000) return;
      loadWatches(token).catch(() => {});
      setReloadKey((k) => k + 1);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [token, access, editing, loadWatches]);

  useEffect(() => {
    if (!editing) return;
    formRef.current?.scrollIntoView({ block: 'start' });
    formRef.current?.querySelector<HTMLElement>('input, textarea')?.focus({
      preventScroll: true,
    });
  }, [editing]);

  const openForm = (target: MarketWatch | 'new') => {
    opener.current = document.activeElement as HTMLElement | null;
    setEditing(target);
  };
  const closeForm = () => {
    setEditing(null);
    requestAnimationFrame(() => opener.current?.focus());
  };

  // 성공하면 true. 실패는 알림 줄에 남긴다.
  const poll = async (w: MarketWatch) => {
    if (!token) return false;
    setPolling(w.watchId);
    setNotice(`${w.name}: 수집 중… (검색어 수에 따라 10~20초)`);
    try {
      setNotice(pollMessage(w.name, await marketApi.poll(w.watchId, token)));
      await loadWatches(token);
      reloadListings();
      return true;
    } catch {
      setNotice(`${w.name}: 수집하지 못했어요. 잠시 후 다시 시도해주세요.`);
      return false;
    } finally {
      setPolling(null);
    }
  };

  const toggleActive = async (w: MarketWatch) => {
    if (!token) return;
    try {
      await marketApi.update(w.watchId, { ...w, active: !w.active }, token);
      await loadWatches(token);
    } catch {
      setNotice('바꾸지 못했어요. 잠시 후 다시 시도해주세요.');
    }
  };

  const remove = async (w: MarketWatch) => {
    if (!token || !confirm(`「${w.name}」 조건과 찾은 매물을 지울까요?`))
      return;
    try {
      await marketApi.remove(w.watchId, token);
      if (filter === w.watchId) setFilter('all');
      await loadWatches(token);
      reloadListings();
    } catch {
      setNotice('지우지 못했어요. 잠시 후 다시 시도해주세요.');
    }
  };

  // 추천 조건 중 아직 없는 것(이름으로 비교)만 만들고 하나씩 첫 수집까지 한다
  const missingPresets = PRESETS.filter(
    (p) => !watches.some((w) => w.name === p.watch.name),
  );
  const addPresets = async () => {
    if (!token) return;
    setAdding(true);
    const failed: string[] = [];
    for (const p of missingPresets) {
      try {
        const created = await marketApi.create(p.watch, token);
        await loadWatches(token);
        if (!(await poll(created))) failed.push(`${p.label}(첫 수집)`);
      } catch {
        failed.push(p.label);
      }
    }
    setAdding(false);
    setNotice(
      failed.length
        ? `추천 조건을 추가했지만 실패한 것이 있어요: ${failed.join(', ')}. 잠시 후 다시 시도해주세요.`
        : `추천 조건 ${missingPresets.length}개를 추가하고 첫 수집까지 마쳤어요.`,
    );
  };

  const testDiscord = async () => {
    if (!token) return;
    setTesting(true);
    try {
      await marketApi.testDiscord(token);
      setNotice('Discord로 테스트 메시지를 보냈어요.');
    } catch {
      setNotice('테스트 메시지를 보내지 못했어요. 웹훅 URL을 확인해주세요.');
    } finally {
      setTesting(false);
    }
    marketApi
      .status(token)
      .then(setStatus)
      .catch(() => {});
  };

  // 숨기기·되돌리기(같은 글 묶음 전부). 그 자리에 「숨겼어요 · 되돌리기」 한 줄을 남긴다(목록 아래쪽에서 숨겨도 바로
  // 되돌릴 수 있게). 새로 불러오면 서버가 걸러서 사라진다. where: 누른 곳(초점을 그 줄에 이어 준다).
  const toggleHidden = async (ls: MarketListing[], where: 'deals' | 'list') => {
    if (!token) return;
    const l = ls[0];
    const hidden = !l.hidden;
    try {
      await Promise.all(
        ls.map((x) => marketApi.setHidden(x.listingId, hidden, token)),
      );
    } catch {
      setNotice('바꾸지 못했어요. 잠시 후 다시 시도해주세요.');
      reloadListings(); // 일부만 바뀌었을 수 있다
      return;
    }
    const ids = new Set(ls.map((x) => x.listingId));
    const flip = (xs: MarketListing[] | null | 'error') =>
      Array.isArray(xs)
        ? xs.map((x) => (ids.has(x.listingId) ? { ...x, hidden } : x))
        : xs;
    setListings(flip);
    setDeals(flip);
    setFocused({ id: l.listingId, where });
    setNotice(
      hidden
        ? `「${l.title}」을 숨겼어요. 「숨김」에서 다시 볼 수 있어요.`
        : `「${l.title}」을 다시 보이게 했어요.`,
    );
  };

  const watchOf = (id: number) => watches.find((w) => w.watchId === id);

  // 찾기·사이트로 거른 목록(조건 탭 숫자도 여기서 센다)
  const filtered = useMemo(() => {
    if (!Array.isArray(listings)) return listings;
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return listings.filter(
      (l) =>
        (site === 'all' || l.source === site) &&
        words.every((w) =>
          `${l.title} ${l.bodyNote ?? ''}`.toLowerCase().includes(w),
        ),
    );
  }, [listings, query, site]);

  // 보여줄 줄과, 시세의 2배가 넘어 접어 둔 줄(세트·본체)
  const [shown, expensive] = useMemo((): [Row[] | null | 'error', Row[]] => {
    if (!Array.isArray(filtered)) return [filtered, []];
    const rows = groupSame(
      filtered.filter((l) => filter === 'all' || l.watchId === filter),
      lastVisit,
    );
    const w = (r: Row) => watches.find((x) => x.watchId === r.l.watchId);
    if (sort === 'recent') {
      rows.sort((a, b) => postedTime(b.l) - postedTime(a.l));
    } else {
      // 시세 대비 싼 순. 하한보다 싼 것(미끼·다른 물건)은 뒤로, 시세를 모르면(걸러진 것) 그냥 싼 순
      const key = (r: Row) => {
        const j = judge(r.l, w(r));
        return j.median == null
          ? [2, r.l.price]
          : [j.tooCheap ? 1 : 0, r.l.price / j.median];
      };
      rows.sort((a, b) => {
        const [ka, kb] = [key(a), key(b)];
        return ka[0] - kb[0] || ka[1] - kb[1];
      });
    }
    const pricey = rows.filter((r) => judge(r.l, w(r)).expensive);
    return [rows.filter((r) => !pricey.includes(r)), pricey];
  }, [filtered, filter, sort, lastVisit, watches]);

  // 시세 대비 많이 싼 순
  const sortedDeals = useMemo(() => {
    if (!Array.isArray(deals)) return deals;
    const ratio = (l: MarketListing) =>
      l.price /
      (watches.find((w) => w.watchId === l.watchId)?.medianPrice ?? l.price);
    return groupSame(deals, lastVisit).sort((a, b) => ratio(a.l) - ratio(b.l));
  }, [deals, watches, lastVisit]);

  const showWatch = (id: number) => {
    setFilter(id);
    setView('matched');
    listRef.current?.scrollIntoView({ block: 'start' });
  };

  if (access !== 'ready') {
    return (
      <div className="mx-auto w-full max-w-2xl px-6 py-12 text-text-base">
        <h1 className="text-2xl font-bold">매물 알림</h1>
        <p className="mt-4 text-text-muted">
          {access === 'loading' ? (
            '불러오는 중…'
          ) : access === 'forbidden' ? (
            '사이트 주인 전용 기능이에요.'
          ) : access === 'error' ? (
            '서버에 연결할 수 없거나 백엔드가 아직 이 기능을 지원하지 않아요.'
          ) : (
            <>
              {access === 'expired'
                ? '로그인이 만료되었습니다.'
                : '로그인이 필요해요.'}{' '}
              <Link href="/auth/login" className="text-primary underline">
                로그인하기
              </Link>
            </>
          )}
        </p>
      </div>
    );
  }

  const busy = polling !== null || adding;
  // 탭 숫자는 지금 받은 목록(보기·기간·찾기·사이트가 같은)에서 같은 글을 묶어 센다
  const countOf = (id: number | 'all') =>
    Array.isArray(filtered)
      ? groupSame(
          filtered.filter((l) => id === 'all' || l.watchId === id),
          null,
        ).length
      : undefined;
  const periodText =
    period === 'all'
      ? ''
      : `최근 ${PERIODS.find(([v]) => v === period)![1]} 안에 올라온 `;
  // 서버 상한에 걸려 빠진 게 있을 수 있다
  const capped = Array.isArray(listings)
    ? view === 'deal'
      ? watches.some(
          (w) =>
            listings.filter((l) => l.watchId === w.watchId).length >=
            DEALS_PER_WATCH,
        )
      : listings.length >= LISTINGS_MAX
    : false;
  const tabs = [
    { id: 'all' as const, label: '전체' },
    ...watches.map((w) => ({ id: w.watchId, label: w.name })),
  ].map((t) => ({ ...t, count: countOf(t.id) }));

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 text-text-base sm:px-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-balance text-2xl font-bold">매물 알림</h1>
            <p className="mt-1 text-sm text-text-muted">
              번개장터·중고나라에 노리는 물건이 시세보다 싸게 올라오면 Discord로
              알려요.
            </p>
            {status && (
              <p className="mt-1 break-words text-xs text-text-muted">
                <span
                  className={cn(
                    'mr-1.5 inline-block h-2 w-2 align-middle',
                    status.discordConfigured && !status.discordError
                      ? 'bg-green-600'
                      : 'bg-red-600',
                  )}
                  aria-hidden="true"
                />
                Discord{' '}
                {status.discordConfigured ? (
                  status.discordError ? (
                    `오류: ${status.discordError}`
                  ) : (
                    '연결됨'
                  )
                ) : (
                  <>
                    설정 안 됨(서버{' '}
                    <code translate="no">MARKET_DISCORD_WEBHOOK_URL</code>)
                  </>
                )}{' '}
                ·{' '}
                {status.pollingEnabled
                  ? `${status.pollIntervalMinutes}분마다 자동 수집`
                  : '자동 수집 꺼짐'}
              </p>
            )}
          </div>
          {/* 폼이 열려 있는 동안 빼지 않고 막아 둔다(폼을 닫으면 누른 버튼으로 초점이 돌아온다) */}
          <div className="flex flex-wrap gap-2">
            {missingPresets.length > 0 && (
              <PixelButton
                variant="ghost"
                onClick={addPresets}
                disabled={busy || editing !== null}
                className={small}
              >
                {adding
                  ? '추천 조건 추가 중…'
                  : `추천 조건 추가 (${missingPresets.length}개)`}
              </PixelButton>
            )}
            <PixelButton
              onClick={() => openForm('new')}
              disabled={editing !== null}
              className={small}
            >
              새 조건
            </PixelButton>
          </div>
        </div>

        {/* 늘 그려 둬야 스크린리더가 바뀐 내용을 읽는다 */}
        <p
          role="status"
          aria-live="polite"
          className={cn('break-words text-sm', notice && 'font-semibold')}
        >
          {notice}
        </p>
      </header>

      {editing && (
        <div ref={formRef} className="scroll-mt-6">
          <PixelCard className="p-4">
            <h2 className="mb-3 font-bold">
              {editing === 'new' ? '새 조건' : `「${editing.name}」 수정`}
            </h2>
            {/* key: 다른 조건의 수정을 누르면 폼을 새로 만든다(안 그러면 앞 조건의 값이 남아 덮어쓴다) */}
            <WatchForm
              key={editing === 'new' ? 'new' : editing.watchId}
              watch={editing === 'new' ? undefined : editing}
              onCancel={closeForm}
              onSaved={async (saved, created) => {
                closeForm();
                if (!token) return;
                await loadWatches(token);
                if (created) await poll(saved);
                else {
                  setNotice(
                    `${saved.name}: 저장했어요. 찾은 매물을 새 규칙으로 다시 판정했어요.`,
                  );
                  reloadListings();
                }
              }}
            />
          </PixelCard>
        </div>
      )}

      <Section
        id="deals"
        title="지금 최저가"
        count={Array.isArray(sortedDeals) ? sortedDeals.length : undefined}
      >
        <Muted>
          최근 2주 안에 올라온 매물 중 알림가 이하인 것, 시세보다 많이 싼
          순이에요.
        </Muted>
        {sortedDeals === null ? (
          <Muted>불러오는 중…</Muted>
        ) : sortedDeals === 'error' ? (
          <Muted>불러오지 못했어요. 잠시 후 다시 시도해주세요.</Muted>
        ) : sortedDeals.length === 0 ? (
          <PixelCard className="p-4">
            <Muted>
              최근 2주 안에 올라온 최저가 수준 매물이 없어요. 올라오면 Discord로
              바로 알려요.
            </Muted>
          </PixelCard>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {sortedDeals.map((row) => (
              <DealCard
                key={row.l.listingId}
                row={row}
                w={watchOf(row.l.watchId)}
                onHide={(ls) => toggleHidden(ls, 'deals')}
                // 지금 최저가는 숨기지 않은 것만 보여준다
                moved={row.l.hidden}
                focus={
                  focused?.where === 'deals' && focused.id === row.l.listingId
                }
              />
            ))}
          </div>
        )}
      </Section>

      <div ref={listRef} className="scroll-mt-6">
        <Section id="listings" title="찾은 매물">
          <Muted>
            판매완료·예약중·삭제된 매물은 빼고, 같은 글(두 사이트 동시 게시,
            재등록)은 한 줄로 묶어요.
          </Muted>
          <div className="flex flex-col gap-3">
            <div
              role="group"
              aria-label="조건"
              className="flex flex-wrap gap-1.5"
            >
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={filter === t.id}
                  onClick={() => setFilter(t.id)}
                  className={cn(
                    'px-2.5 py-1 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    filter === t.id
                      ? 'bg-primary font-semibold text-on-primary'
                      : 'bg-surface-2 hover:text-primary',
                  )}
                >
                  {t.label}
                  {t.count !== undefined && (
                    <span className="ml-1.5 tabular-nums opacity-80">
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Segmented
                label="보기"
                value={view}
                onChange={setView}
                // 휴대폰 폭(335px)에 한 줄로 들어가게 짧게
                options={[
                  ['deal', '최저가'],
                  ['matched', '맞는 매물'],
                  ['rejected', '걸러짐'],
                  ['hidden', '숨김'],
                ]}
              />
              <Segmented
                label="기간"
                value={period}
                onChange={setPeriod}
                options={PERIODS}
              />
              <Segmented
                label="정렬"
                value={sort}
                onChange={setSort}
                options={[
                  ['cheap', '시세 대비 싼 순'],
                  ['recent', '최근순'],
                ]}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <input
                type="search"
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="제목·본문에서 찾기…"
                aria-label="찾은 매물에서 찾기 (제목·본문)"
                autoComplete="off"
                spellCheck={false}
                className={cn(
                  inputClass,
                  'w-56 max-w-full rounded-none px-2 py-1 shadow-none sm:leading-5',
                )}
              />
              <Segmented
                label="사이트"
                value={site}
                onChange={setSite}
                options={[
                  ['all', '모든 사이트'],
                  ['BUNJANG', '번개장터'],
                  ['JOONGNA', '중고나라'],
                ]}
              />
              {Array.isArray(shown) && (
                <span className="tabular-nums text-text-muted">
                  {shown.length + expensive.length}건
                  {capped &&
                    (view === 'deal'
                      ? ` (조건마다 싼 순 ${DEALS_PER_WATCH}건까지)`
                      : ` (최근 ${LISTINGS_MAX}건까지)`)}
                </span>
              )}
            </div>
          </div>

          {shown === null ? (
            <Muted>불러오는 중…</Muted>
          ) : shown === 'error' ? (
            <Muted>불러오지 못했어요. 잠시 후 다시 시도해주세요.</Muted>
          ) : shown.length + expensive.length === 0 ? (
            <Muted>
              {periodText}
              {query.trim() || site !== 'all'
                ? '찾는 조건에 맞는 매물이 없어요.'
                : view === 'deal'
                  ? '최저가 수준 매물이 없어요.'
                  : view === 'matched'
                    ? '맞는 매물이 없어요.'
                    : view === 'rejected'
                      ? '걸러진 매물이 없어요.'
                      : '숨긴 매물이 없어요.'}
              {period !== 'all' && (
                <>
                  {' '}
                  <button
                    type="button"
                    onClick={() => setPeriod('all')}
                    className="text-primary underline"
                  >
                    전체 기간으로 보기
                  </button>
                </>
              )}
            </Muted>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {shown.slice(0, limit).map((row) => (
                  <ListingRow
                    key={row.l.listingId}
                    row={row}
                    w={watchOf(row.l.watchId)}
                    showWatch={filter === 'all'}
                    onHide={(ls) => toggleHidden(ls, 'list')}
                    // 숨긴 매물 보기에서는 다시 보이게 한 것, 나머지 보기에서는 숨긴 것이 방금 옮긴 것이다
                    moved={row.l.hidden !== (view === 'hidden')}
                    focus={
                      focused?.where === 'list' &&
                      focused.id === row.l.listingId
                    }
                  />
                ))}
              </ul>
              {shown.length > limit && (
                <PixelButton
                  variant="ghost"
                  onClick={() => setLimit((n) => n + PAGE)}
                  className={cn(small, 'self-start')}
                >
                  더 보기 ({shown.length - limit}건 남음)
                </PixelButton>
              )}
              {shown.length <= limit && expensive.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowExpensive((v) => !v)}
                    aria-expanded={showExpensive}
                    className="self-start text-sm text-text-muted hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    시세의 2배가 넘는 매물 {expensive.length}건(세트·본체일 수
                    있어요) {showExpensive ? '접기 ▴' : '보기 ▾'}
                  </button>
                  {showExpensive && (
                    <ul className="divide-y divide-border">
                      {expensive.map((row) => (
                        <ListingRow
                          key={row.l.listingId}
                          row={row}
                          w={watchOf(row.l.watchId)}
                          showWatch={filter === 'all'}
                          onHide={(ls) => toggleHidden(ls, 'list')}
                          moved={row.l.hidden !== (view === 'hidden')}
                          focus={
                            focused?.where === 'list' &&
                            focused.id === row.l.listingId
                          }
                        />
                      ))}
                    </ul>
                  )}
                </>
              )}
            </>
          )}
        </Section>
      </div>

      <Section id="watches" title="감시 조건" count={watches.length}>
        {watches.length === 0 ? (
          <PixelCard className="p-4">
            <Muted>
              아직 조건이 없어요. 「추천 조건 추가」를 누르면{' '}
              {PRESETS.map((p) => p.label).join(', ')} 조건을 한 번에 만들고 첫
              수집까지 해요.
            </Muted>
          </PixelCard>
        ) : (
          <PixelCard className="px-4">
            <ul className="divide-y divide-border">
              {watches.map((w) => (
                <WatchRow
                  key={w.watchId}
                  w={w}
                  polling={busy ? (polling ?? -1) : null}
                  editing={editing !== null}
                  open={openWatch === w.watchId}
                  onOpen={() =>
                    setOpenWatch((o) => (o === w.watchId ? null : w.watchId))
                  }
                  onShow={() => showWatch(w.watchId)}
                  onPoll={() => poll(w)}
                  onEdit={() => openForm(w)}
                  onToggle={() => toggleActive(w)}
                  onRemove={() => remove(w)}
                />
              ))}
            </ul>
          </PixelCard>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="max-w-prose text-xs text-text-muted">
            알림가는 최근 90일 시세(판매완료 가격이 20건 넘으면 실거래가)의
            아래쪽 10%예요. 그보다 지나치게 싼 매물은 미끼·다른 물건으로 보고
            알리지 않아요.
          </p>
          {status?.discordConfigured && (
            <PixelButton
              variant="ghost"
              onClick={testDiscord}
              disabled={testing}
              className={small}
            >
              {testing ? '보내는 중…' : 'Discord 테스트 메시지'}
            </PixelButton>
          )}
        </div>
      </Section>
    </div>
  );
}
