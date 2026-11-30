'use client';

import { ReactNode } from 'react';
import PixelButton from '@/app/_components/ui/pixel/PixelButton';
import PixelCard from '@/app/_components/ui/pixel/PixelCard';
import {
  SOURCE_LABEL,
  type MarketListing,
  type MarketWatch,
} from '@/lib/api/market';
import { cn } from '@/lib/utils';

// /market 화면 조각. 상태와 데이터는 page.tsx가 들고 있다.

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

const rtf = new Intl.RelativeTimeFormat('ko', { numeric: 'auto' });
export const ago = (iso: string) => {
  const sec = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  if (sec > -60) return '방금';
  if (sec > -3600) return rtf.format(Math.round(sec / 60), 'minute');
  if (sec > -86400) return rtf.format(Math.round(sec / 3600), 'hour');
  return rtf.format(Math.round(sec / 86400), 'day');
};

// 매물 하나를 지금 기준으로 판정한다(서버 DealPrice.isDeal과 같은 식). 기준선 매물도 싸면 최저가로 보인다.
// 시세 = 그 조건의 최근 90일 중앙값. 화면에서는 「시세」 한 낱말만 쓴다(중앙값·하한·보통을 섞지 않는다).
export function judge(l: MarketListing, w: MarketWatch | undefined) {
  const median = l.matched ? (w?.medianPrice ?? null) : null;
  const diff =
    median != null ? Math.round(((l.price - median) / median) * 100) : null;
  const tooCheap =
    median != null && w?.dealFloor != null && l.price < w.dealFloor;
  const deal =
    median != null &&
    w?.dealThreshold != null &&
    l.price <= w.dealThreshold &&
    !tooCheap;
  // 시세의 2배가 넘으면 세트·본체일 가능성이 크다(실측: 맨 위에 47만 원 세트 +640%가 떴다)
  const expensive = diff != null && diff > 100;
  return { median, diff, tooCheap, deal, expensive };
}

// 「시세보다 22% 쌈」 / 「시세보다 53% 비쌈」 / 「시세 수준」
export function vsMarket(diff: number) {
  return Math.abs(diff) < 3
    ? '시세 수준'
    : diff < 0
      ? `시세보다 ${-diff}% 쌈`
      : `시세보다 ${diff}% 비쌈`;
}

export const small = 'px-3 py-1 text-xs';

export function Section({
  id,
  title,
  count,
  action,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <h2 id={id} className="text-balance text-lg font-bold">
          {title}
          {count !== undefined && (
            <span className="ml-2 text-sm font-normal tabular-nums text-text-muted">
              {count}
            </span>
          )}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// 붙어 있는 토글 버튼 묶음. 고르는 게 두세 개뿐이라 OS 기본 드롭다운(select) 대신 쓴다.
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    // 글자는 한 줄로 두고(좁으면 두 줄로 꺾여 「최저가 / 수준」이 됐다), 묶음째 넘치면 다음 줄로 넘긴다
    <div role="group" aria-label={label} className="flex flex-wrap">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            '-ml-px shrink-0 whitespace-nowrap border border-border px-2.5 py-1 first:ml-0 focus-visible:relative focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            value === v
              ? 'bg-text-base font-semibold text-surface'
              : 'hover:text-primary',
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export const Muted = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-text-muted">{children}</p>
);

// size: width/height 속성(자리 잡기용). 화면 크기는 className으로.
function Thumb({
  src,
  size,
  className,
}: {
  src: string | null;
  size: number;
  className: string;
}) {
  const cls = cn('flex-none bg-surface-2 object-cover', className);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- remote marketplace thumbnails
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={cls}
    />
  ) : (
    <span className={cls} />
  );
}

// 사이트에 올린 시각(끌올 포함). 사이트가 안 줬으면 처음 찾은 시각. 마우스를 올리면 날짜까지.
function Posted({ l }: { l: MarketListing }) {
  const iso = l.postedAt ?? l.foundAt;
  return (
    <time
      dateTime={iso}
      title={`${l.postedAt ? '올린 시각' : '처음 찾은 시각'} ${new Date(iso).toLocaleString('ko-KR')}`}
    >
      {ago(iso)}
    </time>
  );
}

function ListingTitle({ l }: { l: MarketListing }) {
  return (
    <a
      href={l.url}
      target="_blank"
      rel="noopener noreferrer"
      className="line-clamp-2 break-words font-semibold hover:text-primary hover:underline"
    >
      {l.title}
      <span className="sr-only"> (새 탭)</span>
    </a>
  );
}

// 구성. 같은 게임도 칩만(알칩)과 박스까지(곽팩)는 값이 달라서 제목에 적혀 있으면 보여준다(판정에는 안 쓴다).
const kit = (title: string) =>
  /곽팩|풀박|풀팩|박스\s*(포함|있)/.test(title)
    ? '곽팩'
    : /알칩|칩만|칩\s*단품/.test(title)
      ? '알칩'
      : null;

// 가격 다음 줄의 사실들(배송·구성·예약·본문 기준 가격). 색 표시 없이 글자로만 이어 쓴다:
// 모양이 다른 표시가 줄마다 여럿 붙으면 아무것도 눈에 안 들어왔다.
function facts(l: MarketListing) {
  return [
    l.reserved && '예약중',
    l.inPersonOnly
      ? `직거래만${l.location ? `(${l.location})` : ''}`
      : l.shippingFee === 0
        ? '무료배송'
        : l.shippingFee != null && `배송비 ${won(l.shippingFee)}`,
    kit(l.title),
    // 판정 가격은 본문에 적힌 노리는 게임 값이다. 눌러 들어가면 사이트 가격이 보여서 같이 적는다.
    l.listedPrice !== l.price &&
      `본문 기준 값(사이트에는 ${won(l.listedPrice)})`,
  ].filter(Boolean) as string[];
}

// 같은 글(제목·가격이 같은 매물: 두 사이트 동시 게시, 재등록)을 한 줄로 묶었을 때 나머지 링크
function SameAds({ same }: { same: MarketListing[] }) {
  if (same.length === 0) return null;
  return (
    <p className="text-xs text-text-muted">
      같은 글 {same.length}곳 더:{' '}
      {same.map((o, i) => (
        <span key={o.listingId}>
          {i > 0 && ' · '}
          <a
            href={o.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary"
          >
            {SOURCE_LABEL[o.source]} <Posted l={o} />
            <span className="sr-only"> (새 탭)</span>
          </a>
        </span>
      ))}
    </p>
  );
}

// 숨기기·되돌리기에 넘기는 것: 같은 글로 묶인 매물 전부(대표만 숨기면 새로 불러올 때 나머지가 다시 나온다)
export type Hide = (ls: MarketListing[]) => void;

// 숨기기(관심 없음)·되돌리기. 줄마다 있어서 접근 이름에 제목을 넣는다. focus: 방금 되돌려서 다시 그려진 줄이면 초점.
function HideButton({
  l,
  same,
  onHide,
  focus,
}: {
  l: MarketListing;
  same: MarketListing[];
  onHide: Hide;
  focus: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onHide([l, ...same])}
      autoFocus={focus}
      aria-label={`${l.title} ${l.hidden ? '다시 보이기' : '숨기기'}`}
      className="shrink-0 text-xs text-text-muted hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
    >
      {l.hidden ? '다시 보이기' : '숨기기'}
    </button>
  );
}

// 방금 숨겼거나 다시 보이게 해서 이 목록에서 빠질 매물이 남기는 한 줄. 누른 버튼이 사라지니 「되돌리기」로 초점을 옮긴다.
function Moved({
  l,
  same,
  onHide,
  focus,
}: {
  l: MarketListing;
  same: MarketListing[];
  onHide: Hide;
  focus: boolean;
}) {
  return (
    <p className="text-sm text-text-muted">
      「{l.title.length > 40 ? `${l.title.slice(0, 40)}…` : l.title}」을{' '}
      {l.hidden ? '숨겼어요.' : '다시 보이게 했어요.'}{' '}
      <button
        type="button"
        onClick={() => onHide([l, ...same])}
        autoFocus={focus}
        aria-label={`${l.title} ${l.hidden ? '숨기기' : '다시 보이게 하기'} 되돌리기`}
        className="text-primary underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      >
        되돌리기
      </button>
    </p>
  );
}

// 줄마다 보이는 매물 정보 묶음(목록·카드 공통)
export type Row = {
  l: MarketListing;
  // 같은 글로 묶인 나머지(최근 것이 l)
  same: MarketListing[];
  isNew: boolean;
};

// 본문 한 줄과 사기 의심 표시. 본문은 마우스를 올리면(title) 전부 보인다. 카드는 두 줄까지.
function BodyLines({ l, lines = 1 }: { l: MarketListing; lines?: 1 | 2 }) {
  return (
    <>
      {l.warning && (
        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
          <span aria-hidden="true">⚠️ </span>사기 주의: {l.warning}
        </p>
      )}
      {l.bodyNote && (
        <p
          className={cn(
            'break-words text-xs text-text-muted',
            lines === 2 ? 'line-clamp-2' : 'line-clamp-1',
          )}
          title={l.bodyNote}
        >
          본문: {l.bodyNote}
        </p>
      )}
    </>
  );
}

// 사이트·조건·올린 시각(왼쪽)과 숨기기(오른쪽). 「새」는 색 글자 하나로만.
function MetaLine({
  l,
  same,
  isNew,
  watchName,
  onHide,
  focus,
}: {
  l: MarketListing;
  same: MarketListing[];
  isNew: boolean;
  watchName?: string;
  onHide: Hide;
  focus: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs text-text-muted">
      <p className="min-w-0">
        {isNew && <span className="font-bold text-primary">새 · </span>}
        {[SOURCE_LABEL[l.source], watchName].filter(Boolean).join(' · ')} ·{' '}
        <Posted l={l} />
      </p>
      <HideButton l={l} same={same} onHide={onHide} focus={focus} />
    </div>
  );
}

// 「지금 최저가」 카드. 이 화면에서 제일 먼저 봐야 하는 것이라 크게.
export function DealCard({
  row: { l, same, isNew },
  w,
  onHide,
  moved,
  focus,
}: {
  row: Row;
  w: MarketWatch | undefined;
  onHide: Hide;
  moved: boolean;
  // 방금 숨기기·되돌리기를 누른 줄(초점을 이어 준다)
  focus: boolean;
}) {
  const { diff } = judge(l, w);
  if (moved)
    return (
      <PixelCard className="p-3">
        <Moved l={l} same={same} onHide={onHide} focus={focus} />
      </PixelCard>
    );
  const fs = facts(l);
  return (
    <PixelCard className="flex gap-3 p-3">
      <Thumb
        src={l.imageUrl}
        size={88}
        className="h-16 w-16 sm:h-[88px] sm:w-[88px]"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <ListingTitle l={l} />
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-xl font-bold tabular-nums">{won(l.price)}</span>
          {diff !== null && diff < 0 && (
            <span className="text-sm font-semibold tabular-nums text-green-700 dark:text-green-400">
              {vsMarket(diff)}
            </span>
          )}
          {l.firstPrice != null && (
            <span className="text-xs tabular-nums text-text-muted">
              <s>{won(l.firstPrice)}</s>에서 내림
            </span>
          )}
        </p>
        {fs.length > 0 && (
          <p className="text-xs tabular-nums text-text-muted">
            {fs.join(' · ')}
          </p>
        )}
        <MetaLine
          l={l}
          same={same}
          isNew={isNew}
          watchName={w?.name}
          onHide={onHide}
          focus={focus}
        />
        <SameAds same={same} />
        <BodyLines l={l} lines={2} />
      </div>
    </PixelCard>
  );
}

// 가격 막대: 너무 싼 선(하한)~보통 가격대 위쪽(Q3)을 한 줄로. 초록 구간이 알림 구간, 세로 눈금이 시세(중앙값).
// 색만으로 구분하지 않게 아래에 같은 값을 글자로 쓴다.
function PriceStrip({ w }: { w: MarketWatch }) {
  const { dealFloor: lo, dealThreshold: th, medianPrice: md, priceQ3: q3 } = w;
  if (lo == null || th == null || md == null || q3 == null) return null;
  const hi = Math.max(q3, Math.round(md * 1.1));
  const pct = (v: number) =>
    `${Math.min(100, Math.max(0, ((v - lo) / (hi - lo || 1)) * 100))}%`;
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="img"
        aria-label={`알림 구간 ${won(lo)}~${won(th)}, 시세 ${won(md)}`}
        className="relative h-2.5 w-full bg-border"
      >
        <div
          className="absolute inset-y-0 left-0 bg-green-600 dark:bg-green-500"
          style={{ width: pct(th) }}
        />
        <div
          className="absolute -inset-y-1 w-0.5 bg-text-base"
          style={{ left: pct(md) }}
        />
      </div>
      <p className="flex flex-wrap gap-x-3 text-xs tabular-nums text-text-muted">
        <span>
          <span
            aria-hidden="true"
            className="mr-1 inline-block h-2 w-2 bg-green-600 align-middle dark:bg-green-500"
          />
          알림 구간 {won(lo)}~{won(th)}
        </span>
        <span>
          <span
            aria-hidden="true"
            className="mr-1 inline-block h-2.5 w-0.5 bg-text-base align-middle"
          />
          시세 {won(md)}
        </span>
      </p>
    </div>
  );
}

const priceRange = (w: MarketWatch) =>
  w.minPrice == null && w.maxPrice == null
    ? '가격 제한 없음'
    : `${w.minPrice != null ? won(w.minPrice) : ''} ~ ${w.maxPrice != null ? won(w.maxPrice) : ''}`;

// 감시 조건 한 줄. 매일 볼 정보(알림가·시세·맞는 매물·수집 시각)만 펼쳐 두고, 막대와 관리 버튼은 「관리」로 접는다.
export function WatchRow({
  w,
  polling,
  editing,
  open,
  onOpen,
  onShow,
  onPoll,
  onEdit,
  onToggle,
  onRemove,
}: {
  w: MarketWatch;
  // 다른 조건이 수집 중이면 수집 버튼을 막는다
  polling: number | null;
  editing: boolean;
  open: boolean;
  onOpen: () => void;
  onShow: () => void;
  onPoll: () => void;
  onEdit: () => void;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const stats = w.dealThreshold != null && w.medianPrice != null;
  const panel = `watch-${w.watchId}-detail`;
  return (
    <li className="flex flex-col gap-3 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-baseline gap-x-2 font-bold">
            <span className="break-words">{w.name}</span>
            {!w.active && (
              <span className="text-xs font-normal text-text-muted">
                일시정지
              </span>
            )}
            {w.lastError && (
              <span className="text-xs font-semibold text-red-700 dark:text-red-400">
                수집 실패
              </span>
            )}
          </h3>
          <p className="text-sm tabular-nums text-text-muted">
            {w.dealOnly && stats ? (
              <>
                <b className="text-text-base">{won(w.dealThreshold!)} 이하</b>면
                알림 · 시세 {won(w.medianPrice!)}
              </>
            ) : w.dealOnly ? (
              `시세 모으는 중(${Math.min(w.priceSamples ?? 0, 20)}/20건) · 그동안은 다 알림`
            ) : (
              `맞는 매물 모두 알림 · ${priceRange(w)}`
            )}
            {' · '}맞는 매물 {w.matchedCount}건 ·{' '}
            {w.lastPolledAt ? `${ago(w.lastPolledAt)} 수집` : '아직 수집 안 함'}
          </p>
        </div>
        <div className="flex gap-2">
          <PixelButton
            variant="ghost"
            onClick={onShow}
            className={small}
            aria-label={`${w.name} 매물 보기`}
          >
            매물 보기
          </PixelButton>
          <PixelButton
            variant="ghost"
            onClick={onOpen}
            aria-expanded={open}
            aria-controls={panel}
            className={small}
            aria-label={`${w.name} 관리`}
          >
            관리 {open ? '▴' : '▾'}
          </PixelButton>
        </div>
      </div>
      {open && (
        <div id={panel} className="flex flex-col gap-3 pb-1">
          {w.dealOnly && stats && <PriceStrip w={w} />}
          <p className="text-xs text-text-muted">
            {stats &&
              `${w.priceBasis === 'SOLD' ? '판매완료' : '판매중 가격'} ${w.priceSamples}건으로 낸 시세 · `}
            검색어 {w.queries.join(', ')}
          </p>
          {w.lastError && (
            <p className="break-words text-xs text-red-700 dark:text-red-400">
              {w.lastError}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <PixelButton
              variant="ghost"
              onClick={onPoll}
              disabled={polling !== null}
              className={small}
              aria-label={`${w.name} 지금 수집`}
            >
              {polling === w.watchId ? '수집 중…' : '지금 수집'}
            </PixelButton>
            <PixelButton
              variant="ghost"
              onClick={onEdit}
              className={small}
              aria-label={`${w.name} 수정`}
            >
              수정
            </PixelButton>
            <PixelButton
              variant="ghost"
              onClick={onToggle}
              // 폼이 열려 있으면 저장할 때 폼의 옛 일시정지 값으로 돌아간다
              disabled={editing}
              className={small}
              aria-label={`${w.name} ${w.active ? '일시정지' : '다시 시작'}`}
            >
              {w.active ? '일시정지' : '다시 시작'}
            </PixelButton>
            <PixelButton
              variant="ghost"
              onClick={onRemove}
              disabled={editing}
              className={cn(small, 'hover:text-red-600')}
              aria-label={`${w.name} 삭제`}
            >
              삭제
            </PixelButton>
          </div>
        </div>
      )}
    </li>
  );
}

// 「매물」 목록의 한 줄: 제목 / 가격·최저가·시세 대비·사실들 / 사이트·조건·시각·숨기기 / 본문
export function ListingRow({
  row: { l, same, isNew },
  w,
  showWatch,
  onHide,
  moved,
  focus,
}: {
  row: Row;
  w: MarketWatch | undefined;
  showWatch: boolean;
  onHide: Hide;
  moved: boolean;
  // 방금 숨기기·되돌리기를 누른 줄(초점을 이어 준다)
  focus: boolean;
}) {
  const { diff, tooCheap, deal } = judge(l, w);
  if (moved)
    return (
      <li className="py-2.5">
        <Moved l={l} same={same} onHide={onHide} focus={focus} />
      </li>
    );
  const fs = facts(l);
  return (
    <li className="flex gap-3 py-3">
      <Thumb src={l.imageUrl} size={64} className="h-16 w-16" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <ListingTitle l={l} />
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-bold tabular-nums">{won(l.price)}</span>
          {deal && (
            <span className="bg-green-700 px-1.5 text-xs font-semibold text-white dark:bg-green-600">
              최저가
            </span>
          )}
          {l.firstPrice != null && (
            <span className="text-xs tabular-nums text-text-muted">
              <s>{won(l.firstPrice)}</s>에서 내림
            </span>
          )}
          <span className="text-xs tabular-nums text-text-muted">
            {[
              // 하한보다 싸면 서버(DealPrice)처럼 다른 물건·미끼로 본다
              diff !== null &&
                (tooCheap
                  ? '시세보다 지나치게 쌈 · 다른 물건일 수 있어요'
                  : vsMarket(diff)),
              ...fs,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </p>
        <MetaLine
          l={l}
          same={same}
          isNew={isNew}
          watchName={showWatch ? w?.name : undefined}
          onHide={onHide}
          focus={focus}
        />
        <SameAds same={same} />
        <BodyLines l={l} />
        {!l.matched && (
          <p className="break-words text-xs text-text-muted">
            걸러짐: {l.rejectReason}
          </p>
        )}
      </div>
    </li>
  );
}
