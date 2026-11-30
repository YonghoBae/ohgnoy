// 블로그 이름을 import (메타데이터와 관련)
import { BLOG_NAME } from '@/lib/constants';
// Next.js의 Metadata 타입을 import (메타데이터의 타입 정의에 사용)
import type { Metadata } from 'next';
// Google Fonts에서 Inter 폰트를 불러옴 (글꼴 스타일링에 사용)
import { Inter } from 'next/font/google';
import { pressStart2P, spaceMono, ibmPlexMono } from '@/lib/fonts';
import cn from 'classnames';

// 전역 스타일을 import (앱 전체에 적용될 CSS 파일)
import './globals.css';
import pixelTheme from '@/app/_components/ui/pixel/pixel-theme.module.css';
import ChatWidget from './_components/ChatWidget';
import SiteShell from '@/app/_components/SiteShell';
import { themeScript } from '@/app/_components/theme-script';

// Google의 Inter 폰트를 설정하고, 라틴 문자 집합을 서브셋으로 사용
const inter = Inter({ subsets: ['latin'] });

// Next.js의 페이지 메타데이터를 정의
export const metadata: Metadata = {
  title: `${BLOG_NAME}`, // 페이지 제목 (블로그 이름을 제목으로 사용)
  description: `개발 공부를 하면서 만든 연습용 블로그 ${BLOG_NAME}.`, // 페이지 설명
  verification: {
    google: '20MA_khcMkhCRMF1pekcIxcPFGjEOr7Gyzxr3VbAaDo',
  },

};

// Next.js의 기본 레이아웃 컴포넌트를 정의
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode; // 자식 요소를 React의 노드로 받음
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* 테마를 그리기 전에 정한다(다크 모드 사용자에게 밝은 화면이 비치지 않게) */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* 다양한 크기의 favicon과 애플 터치 아이콘을 설정 */}
        {/* <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/favicon/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon/favicon-16x16.png"
        />
        <link rel="manifest" href="/favicon/site.webmanifest" />
        <link
          rel="mask-icon"
          href="/favicon/safari-pinned-tab.svg"
          color="#000000"
        /> */}
        <link rel="shortcut icon" href="/favicon/favicon.ico" />
        {/* Windows의 타일 색상을 지정 */}
        <meta name="msapplication-TileColor" content="#000000" />
        {/* Windows의 브라우저 구성 파일을 지정 */}
        <meta
          name="msapplication-config"
          content="/favicon/browserconfig.xml"
        />
        {/* 브라우저의 테마 색상을 지정 (라이트/다크 각각의 셸 배경색) */}
        <meta name="theme-color" content="#D8DEE9" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#1e2e3d" media="(prefers-color-scheme: dark)" />
        {/* RSS 피드에 대한 링크 설정 */}
        {/* <link rel="alternate" type="application/rss+xml" href="/feed.xml" /> */}
      </head>
      <body
        className={cn(
          inter.className,
          pressStart2P.variable,
          spaceMono.variable,
          ibmPlexMono.variable,
          'bg-[#ECEFF4] dark:bg-[#2E3440] text-[#2E3440] dark:text-[#ECEFF4]',
          pixelTheme.pixelTheme,
        )}
      >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[200] focus:rounded-none focus:bg-[#ECEFF4] focus:px-3 focus:py-2 focus:text-[#2E3440] dark:focus:bg-[#2E3440] dark:focus:text-[#ECEFF4]"
          >
            본문으로 건너뛰기
          </a>
          <SiteShell>{children}</SiteShell>
          <ChatWidget />
      </body>
    </html>
  );
}
