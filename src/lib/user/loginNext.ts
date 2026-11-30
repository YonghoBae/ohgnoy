// 로그인이 필요한 곳에서 로그인 화면으로 보낼 때, 로그인 뒤 돌아올 주소를 ?next=로 넘긴다.
// 다른 사이트로 보내는 데 쓰이지 않게 같은 사이트 경로만 받는다. 브라우저는 `\`를 `/`로 읽고
// 탭·줄바꿈을 지우므로(`/\evil.com` → `//evil.com`) 글자 검사 대신 실제로 파싱해서 origin을 본다.
const BASE = 'http://same.invalid';

export const safeNext = (raw: string | null): string | null => {
  if (!raw?.startsWith('/')) return null;
  try {
    const url = new URL(raw, BASE);
    return url.origin === BASE ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
};

export const loginPath = (next?: string) => {
  const path = next ? safeNext(next) : null;
  return path ? `/auth/login?next=${encodeURIComponent(path)}` : '/auth/login';
};
