'use client';

// 루트 레이아웃(SiteShell·ChatWidget)에서 난 오류는 app/error.tsx가 못 잡아 Next 기본 빈 오류 화면이 떴다.
// 레이아웃 밖이라 html·body를 직접 그리고, 스타일 시트에 기대지 않게 글자색·배경을 직접 준다.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, background: '#ECEFF4', color: '#2E3440', fontFamily: 'system-ui, sans-serif' }}>
        <main style={{ maxWidth: 480, margin: '0 auto', padding: '64px 16px', textAlign: 'center' }}>
          <h1 style={{ fontSize: 24 }}>문제가 생겼어요</h1>
          <p style={{ color: '#4C566A' }}>페이지를 그리는 중에 오류가 났어요. 다시 시도하거나 홈으로 가 주세요.</p>
          <p style={{ display: 'flex', gap: 24, justifyContent: 'center' }}>
            <button type="button" onClick={reset} style={{ font: 'inherit', fontWeight: 600, textDecoration: 'underline', background: 'none', border: 0, color: 'inherit', cursor: 'pointer' }}>
              다시 시도
            </button>
            <a href="/" style={{ fontWeight: 600, color: 'inherit' }}>
              홈
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
