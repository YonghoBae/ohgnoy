import { apiClient } from './client';
import { unwrap, type Wrapped } from './post';

// 중고 매물 알림 (사이트 주인 전용). 스펙: docs/superpowers/specs/2026-10-03-market-watch-design.md
// 주인이 아니면 4070, 검증 실패 4071, 없는 조건 4072, 개수 초과 4073, 웹훅 미설정 4074.
export type MarketSource = 'BUNJANG' | 'JOONGNA';

export type MarketWatch = {
  watchId: number;
  name: string;
  queries: string[];
  // 줄마다 그룹, 그룹 안의 대안은 |로 나눈다
  includeTerms: string[];
  excludeTerms: string[];
  minPrice: number | null;
  maxPrice: number | null;
  active: boolean;
  lastPolledAt: string | null;
  lastError: string | null;
  matchedCount: number;
  regDate: string;
  // 「역대 최저가 수준」 매물만 알린다
  dealOnly: boolean;
  // 최근 90일 맞는 매물 가격 기록. 20건이 모이기 전에는 null.
  medianPrice: number | null;
  // 이 값 이하(하위 10%)면 최저가 수준
  dealThreshold: number | null;
  // 이보다 싸면 미끼·부품·다른 물건으로 본다(IQR 하한)
  dealFloor: number | null;
  priceSamples: number | null;
  // SOLD: 판매완료 실거래가 기준, LISTED: 판매중 호가 포함
  priceBasis: 'SOLD' | 'LISTED' | null;
};

export type MarketWatchInput = Pick<
  MarketWatch,
  | 'name'
  | 'queries'
  | 'includeTerms'
  | 'excludeTerms'
  | 'minPrice'
  | 'maxPrice'
  | 'active'
  | 'dealOnly'
>;

export type MarketListing = {
  listingId: number;
  watchId: number;
  source: MarketSource;
  title: string;
  price: number;
  url: string;
  imageUrl: string | null;
  matched: boolean;
  rejectReason: string | null;
  foundAt: string;
  // 가격을 내렸으면 처음 본 가격
  firstPrice: number | null;
  // 본문 앞부분. null이면 아직 안 읽었다(알림 직전 후보만 읽는다).
  bodyNote: string | null;
  // 본문의 사기 의심 낱말(카톡·선입금…). 거르지 않고 표시만 한다.
  warning: string | null;
};

export type MarketStatus = {
  discordConfigured: boolean;
  pollingEnabled: boolean;
  pollIntervalMinutes: number;
  discordError: string | null;
};

export type PollResult = {
  newCount: number;
  newMatched: number;
  // 첫 수집이라 알림을 보내지 않았다
  baseline: boolean;
  errors: string | null;
  // 이미 본 매물이 가격을 내려 이번에 새로 알릴 만해진 수
  priceDrops: number;
  // 시세 기록으로 저장한 판매완료 매물 수
  newSold: number;
};

export const SOURCE_LABEL: Record<MarketSource, string> = {
  BUNJANG: '번개장터',
  JOONGNA: '중고나라',
};

export const marketApi = {
  status: (token: string) =>
    apiClient
      .get<Wrapped<MarketStatus>>('/market/status', { token })
      .then(unwrap),

  watches: (token: string) =>
    apiClient
      .get<Wrapped<MarketWatch[]>>('/market/watches', { token })
      .then(unwrap),

  create: (watch: MarketWatchInput, token: string) =>
    apiClient
      .post<Wrapped<MarketWatch>>('/market/watches', watch, { token })
      .then(unwrap),

  // 전체 교체. 저장된 매물을 새 규칙으로 다시 판정한다.
  update: (watchId: number, watch: MarketWatchInput, token: string) =>
    apiClient
      .put<Wrapped<MarketWatch>>(`/market/watches/${watchId}`, watch, { token })
      .then(unwrap),

  remove: (watchId: number, token: string) =>
    apiClient
      .delete<Wrapped<null>>(`/market/watches/${watchId}`, undefined, { token })
      .then(unwrap),

  // 사이트를 지금 검색한다. 검색어 수에 따라 몇~십몇 초 걸린다.
  poll: (watchId: number, token: string) =>
    apiClient
      .post<Wrapped<PollResult>>(`/market/watches/${watchId}/poll`, undefined, {
        token,
      })
      .then(unwrap),

  // matched를 빼면 걸러진 것도 같이 온다. 최근순, 최대 300개.
  listings: (token: string, watchId?: number, matched?: boolean) => {
    const q = new URLSearchParams({ limit: '300' });
    if (watchId !== undefined) q.set('watchId', String(watchId));
    if (matched !== undefined) q.set('matched', String(matched));
    return apiClient
      .get<Wrapped<MarketListing[]>>(`/market/listings?${q}`, { token })
      .then(unwrap);
  },

  testDiscord: (token: string) =>
    apiClient
      .post<Wrapped<null>>('/market/discord/test', undefined, { token })
      .then(unwrap),
};
