'use client';

import Link from 'next/link';
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import PixelButton from '@/app/_components/ui/pixel/PixelButton';
import PixelCard from '@/app/_components/ui/pixel/PixelCard';
import { ApiError, needsLogin } from '@/lib/api/post';
import {
  marketApi,
  SOURCE_LABEL,
  type MarketListing,
  type MarketStatus,
  type MarketWatch,
  type PollResult,
} from '@/lib/api/market';
import { cn, inputClass } from '@/lib/utils';
import WatchForm, { PRESETS } from './WatchForm';

// 중고 매물 알림. 사이트 주인 전용이고 권한은 서버(4070)가 지킨다.
// 스펙: docs/superpowers/specs/2026-10-03-market-watch-design.md
type Access =
  'loading' | 'loggedOut' | 'expired' | 'forbidden' | 'error' | 'ready';

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

const rtf = new Intl.RelativeTimeFormat('ko', { numeric: 'auto' });
const ago = (iso: string) => {
  const sec = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  if (sec > -60) return '방금';
  if (sec > -3600) return rtf.format(Math.round(sec / 60), 'minute');
  if (sec > -86400) return rtf.format(Math.round(sec / 3600), 'hour');
  return rtf.format(Math.round(sec / 86400), 'day');
};

const priceRange = (w: MarketWatch) =>
  w.minPrice == null && w.maxPrice == null
    ? '가격 제한 없음'
    : `${w.minPrice != null ? won(w.minPrice) : ''} ~ ${w.maxPrice != null ? won(w.maxPrice) : ''}`;

// 알림 기준 한 줄. 기준 가격은 서버(DealPrice)가 최근 90일 기록으로 만든다.
const alertRule = (w: MarketWatch) =>
  !w.dealOnly
    ? '맞는 매물 모두 알림'
    : w.dealThreshold != null
      ? `최저가 수준만 알림: ${won(w.dealThreshold)} 이하 (최근 90일 ${w.priceBasis === 'SOLD' ? '판매완료' : '매물'} ${w.priceSamples}건 중 하위 10%, 중앙값 ${won(w.medianPrice!)})`
      : `최저가 수준만 알림: 가격 기록을 모으는 중 (${Math.min(w.matchedCount, 20)}/20건, 그동안은 맞는 매물 모두)`;

const pollMessage = (name: string, r: PollResult) =>
  `${name}: 새 매물 ${r.newCount}건, 조건에 맞는 것 ${r.newMatched}건.` +
  (r.newSold ? ` 시세용 판매완료 가격 ${r.newSold}건 기록.` : '') +
  (r.priceDrops
    ? ` 가격을 내려 새로 알릴 만해진 매물 ${r.priceDrops}건.`
    : '') +
  (r.baseline ? ' 첫 수집이라 알림은 보내지 않았어요.' : '') +
  (r.errors ? ` 실패: ${r.errors}` : '');

const Section = ({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <PixelCard className="p-4">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm font-bold">{title}</h2>
      {action}
    </div>
    {children}
  </PixelCard>
);

const Muted = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-text-muted">{children}</p>
);

const small = 'px-3 py-1 text-xs';

export default function MarketPage() {
  const [token, setToken] = useState<string | null>(null);
  const [access, setAccess] = useState<Access>('loading');
  const [status, setStatus] = useState<MarketStatus | null>(null);
  const [watches, setWatches] = useState<MarketWatch[]>([]);
  // null 로딩 중, 'error' 실패
  const [listings, setListings] = useState<MarketListing[] | null | 'error'>(
    null,
  );
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [showRejected, setShowRejected] = useState(false);
  const [sort, setSort] = useState<'recent' | 'price'>('recent');
  const [editing, setEditing] = useState<MarketWatch | 'new' | null>(null);
  const [polling, setPolling] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  // 올리면 매물 목록을 다시 불러온다(수집·삭제·수정 뒤)
  const [reloadKey, setReloadKey] = useState(0);
  const reloadListings = () => setReloadKey((k) => k + 1);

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
    const t = localStorage.getItem('token');
    if (!t) return setAccess('loggedOut');
    setToken(t);
    Promise.all([marketApi.status(t), loadWatches(t)])
      .then(([s]) => {
        setStatus(s);
        setAccess('ready');
      })
      .catch(fail);
  }, [fail, loadWatches]);

  // 조건·보기를 빨리 바꾸면 응답 순서가 뒤집힐 수 있어서, 마지막 요청의 응답만 쓴다
  useEffect(() => {
    if (!token || access !== 'ready') return;
    let stale = false;
    setListings(null);
    marketApi
      .listings(
        token,
        filter === 'all' ? undefined : filter,
        showRejected ? undefined : true,
      )
      .then((l) => !stale && setListings(l))
      .catch(() => !stale && setListings('error'));
    return () => {
      stale = true;
    };
  }, [token, access, filter, showRejected, reloadKey]);

  const poll = async (w: MarketWatch) => {
    if (!token) return;
    setPolling(w.watchId);
    setNotice(`${w.name}: 수집 중… (검색어 수에 따라 10~20초)`);
    try {
      setNotice(pollMessage(w.name, await marketApi.poll(w.watchId, token)));
      await loadWatches(token);
      reloadListings();
    } catch {
      setNotice(`${w.name}: 수집하지 못했어요. 잠시 후 다시 시도해주세요.`);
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
    for (const p of missingPresets) {
      try {
        const created = await marketApi.create(p.watch, token);
        await loadWatches(token);
        await poll(created);
      } catch {
        setNotice(`${p.label}: 추가하지 못했어요. 잠시 후 다시 시도해주세요.`);
        return;
      }
    }
    setNotice(
      `추천 조건 ${missingPresets.length}개를 추가하고 첫 수집까지 마쳤어요.`,
    );
  };

  const testDiscord = async () => {
    if (!token) return;
    try {
      await marketApi.testDiscord(token);
      setNotice('Discord로 테스트 메시지를 보냈어요.');
    } catch {
      setNotice('테스트 메시지를 보내지 못했어요. 웹훅 URL을 확인해주세요.');
    }
    marketApi
      .status(token)
      .then(setStatus)
      .catch(() => {});
  };

  const shown = useMemo(
    () =>
      Array.isArray(listings)
        ? sort === 'price'
          ? [...listings].sort((a, b) => a.price - b.price)
          : listings
        : listings,
    [listings, sort],
  );

  const watchOf = (id: number) => watches.find((w) => w.watchId === id);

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

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-6 py-12 text-text-base">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">매물 알림</h1>
          <p className="mt-1 text-sm text-text-muted">
            번개장터·중고나라에서 조건에 맞는 새 매물이 올라오면 Discord로
            알려요.
          </p>
        </div>
        {!editing && (
          <div className="flex flex-wrap gap-2">
            {missingPresets.length > 0 && (
              <PixelButton
                variant="ghost"
                onClick={addPresets}
                disabled={polling !== null}
                className={small}
              >
                추천 조건 추가 ({missingPresets.length}개)
              </PixelButton>
            )}
            <PixelButton onClick={() => setEditing('new')} className={small}>
              새 조건
            </PixelButton>
          </div>
        )}
      </div>

      {status && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>
            <span
              className={cn(
                'mr-1.5 inline-block h-2 w-2 align-middle',
                status.discordConfigured && !status.discordError
                  ? 'bg-green-500'
                  : 'bg-red-500',
              )}
              aria-hidden="true"
            />
            Discord{' '}
            {status.discordConfigured
              ? status.discordError
                ? `오류: ${status.discordError}`
                : '연결됨'
              : '설정 안 됨 (서버 MARKET_DISCORD_WEBHOOK_URL)'}
          </span>
          <span className="text-text-muted">
            {status.pollingEnabled
              ? `${status.pollIntervalMinutes}분마다 자동 수집`
              : '자동 수집 꺼짐'}
          </span>
          {status.discordConfigured && (
            <PixelButton
              variant="ghost"
              onClick={testDiscord}
              className={small}
            >
              테스트 메시지
            </PixelButton>
          )}
        </div>
      )}

      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}

      {editing && (
        <Section
          title={editing === 'new' ? '새 조건' : `「${editing.name}」 수정`}
        >
          {/* key: 다른 조건의 수정을 누르면 폼을 새로 만든다(안 그러면 앞 조건의 값이 남아 덮어쓴다) */}
          <WatchForm
            key={editing === 'new' ? 'new' : editing.watchId}
            watch={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSaved={async (saved, created) => {
              setEditing(null);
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
        </Section>
      )}

      <Section title={`감시 조건 ${watches.length}개`}>
        {watches.length === 0 ? (
          <Muted>
            아직 조건이 없어요. 「추천 조건 추가」를 누르면{' '}
            {PRESETS.map((p) => p.label).join(', ')} 조건을 한 번에 만들고 첫
            수집까지 해요.
          </Muted>
        ) : (
          <ul className="divide-y divide-border">
            {watches.map((w) => (
              <li key={w.watchId} className="flex flex-col gap-2 py-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-bold">{w.name}</span>
                  {!w.active && (
                    <span className="bg-surface-2 px-1.5 text-xs text-text-muted">
                      일시정지
                    </span>
                  )}
                  <span className="text-sm text-text-muted">
                    {priceRange(w)} · 맞는 매물 {w.matchedCount}건 ·{' '}
                    {w.lastPolledAt
                      ? `${ago(w.lastPolledAt)} 수집`
                      : '아직 수집 안 함'}
                  </span>
                </div>
                <p
                  className={cn(
                    'text-sm',
                    w.dealOnly ? 'font-semibold' : 'text-text-muted',
                  )}
                >
                  {alertRule(w)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {w.queries.map((q) => (
                    <span key={q} className="bg-surface-2 px-2 py-0.5 text-xs">
                      {q}
                    </span>
                  ))}
                  <span className="px-1 py-0.5 text-xs text-text-muted">
                    포함 {w.includeTerms.length} · 제외 {w.excludeTerms.length}
                  </span>
                </div>
                {w.lastError && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    마지막 수집 실패: {w.lastError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <PixelButton
                    onClick={() => poll(w)}
                    disabled={polling !== null}
                    className={small}
                  >
                    {polling === w.watchId ? '수집 중…' : '지금 수집'}
                  </PixelButton>
                  <PixelButton
                    variant="ghost"
                    onClick={() => setEditing(w)}
                    className={small}
                  >
                    수정
                  </PixelButton>
                  <PixelButton
                    variant="ghost"
                    onClick={() => toggleActive(w)}
                    // 폼이 열려 있으면 저장할 때 폼의 옛 일시정지 값으로 돌아간다
                    disabled={editing !== null}
                    className={small}
                  >
                    {w.active ? '일시정지' : '다시 시작'}
                  </PixelButton>
                  <PixelButton
                    variant="ghost"
                    onClick={() => remove(w)}
                    disabled={editing !== null}
                    className={cn(small, 'hover:text-red-500')}
                  >
                    삭제
                  </PixelButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="찾은 매물"
        action={
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <select
              aria-label="조건"
              className={cn(inputClass, 'w-auto rounded-none px-2 py-1')}
              value={filter}
              onChange={(e) =>
                setFilter(
                  e.target.value === 'all' ? 'all' : Number(e.target.value),
                )
              }
            >
              <option value="all">전체 조건</option>
              {watches.map((w) => (
                <option key={w.watchId} value={w.watchId}>
                  {w.name}
                </option>
              ))}
            </select>
            <select
              aria-label="정렬"
              className={cn(inputClass, 'w-auto rounded-none px-2 py-1')}
              value={sort}
              onChange={(e) => setSort(e.target.value as 'recent' | 'price')}
            >
              <option value="recent">최근순</option>
              <option value="price">낮은 가격순</option>
            </select>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={showRejected}
                onChange={(e) => setShowRejected(e.target.checked)}
              />
              걸러진 것도 보기
            </label>
          </div>
        }
      >
        {shown === null ? (
          <Muted>불러오는 중…</Muted>
        ) : shown === 'error' ? (
          <Muted>불러오지 못했어요. 잠시 후 다시 시도해주세요.</Muted>
        ) : shown.length === 0 ? (
          <Muted>아직 찾은 매물이 없어요.</Muted>
        ) : (
          <ul className="divide-y divide-border">
            {shown.map((l) => {
              const w = watchOf(l.watchId);
              const m = l.matched ? w?.medianPrice : null;
              const diff = m ? Math.round(((l.price - m) / m) * 100) : null;
              // 지금 기준으로 판정(서버 DealPrice.isDeal과 같은 식). 기준선 매물도 싸면 표시된다.
              const tooCheap =
                m != null && w?.dealFloor != null && l.price < w.dealFloor;
              const deal =
                m != null &&
                w?.dealThreshold != null &&
                l.price <= w.dealThreshold &&
                !tooCheap;
              return (
                <li
                  key={l.listingId}
                  className={cn(
                    'flex gap-3 py-2.5',
                    !l.matched && 'opacity-60',
                  )}
                >
                  {l.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- remote marketplace thumbnails
                    <img
                      src={l.imageUrl}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 flex-none bg-surface-2 object-cover"
                    />
                  ) : (
                    <span className="h-16 w-16 flex-none bg-surface-2" />
                  )}
                  <div className="min-w-0 flex-1">
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="line-clamp-2 font-semibold hover:text-primary"
                    >
                      {l.title}
                      <span className="sr-only"> (새 탭)</span>
                    </a>
                    <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm">
                      <span className="font-bold tabular-nums">
                        {won(l.price)}
                      </span>
                      {l.firstPrice != null && (
                        <span className="text-xs tabular-nums text-text-muted">
                          <s>{won(l.firstPrice)}</s>에서 내림
                        </span>
                      )}
                      {deal && (
                        <span className="bg-green-700 px-1.5 text-xs font-semibold text-white dark:bg-green-600">
                          최저가 수준
                        </span>
                      )}
                      {diff !== null && (
                        // 강조는 「최저가 수준」 배지만. 하한(IQR)보다 싸면 서버(DealPrice)처럼 다른 물건·미끼로 본다.
                        <span className="text-xs tabular-nums text-text-muted">
                          {tooCheap
                            ? '시세보다 지나치게 쌈 · 다른 물건일 수 있어요'
                            : `시세 ${
                                diff === 0
                                  ? '수준'
                                  : diff < 0
                                    ? `${-diff}% 저렴`
                                    : `+${diff}%`
                              }`}
                        </span>
                      )}
                      <span className="text-xs text-text-muted">
                        {SOURCE_LABEL[l.source]}
                        {filter === 'all' &&
                          ` · ${watchOf(l.watchId)?.name ?? ''}`}{' '}
                        · {ago(l.foundAt)}
                      </span>
                    </p>
                    {l.warning && (
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                        ⚠️ 사기 주의: {l.warning}
                      </p>
                    )}
                    {l.bodyNote && (
                      <p className="line-clamp-1 text-xs text-text-muted">
                        본문: {l.bodyNote}
                      </p>
                    )}
                    {!l.matched && (
                      <p className="text-xs text-text-muted">
                        걸러짐: {l.rejectReason}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-3 text-xs text-text-muted">
          시세는 최근 90일 동안 그 조건에 맞은 매물 가격의 중앙값이에요.
          판매완료 가격이 20건 넘게 모이면 실거래가로, 아니면 판매중 가격으로
          내요. 「최저가 수준」은 지금 기준으로 하위 10% 가격 이하라는 뜻이에요.
        </p>
      </Section>
    </div>
  );
}
