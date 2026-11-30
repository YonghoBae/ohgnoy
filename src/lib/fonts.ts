import { IBM_Plex_Mono, Press_Start_2P, Space_Mono } from "next/font/google";

// 셸 본문 글꼴(docs/design/pixel-pokedex-home.md). 이전에는 어디서도 불러오지 않아 OS 고정폭 글꼴로 나왔다.
// 라틴만 싣는다. 한글은 이 글꼴에 없어 다음 글꼴(기기 기본)로 넘어간다(Pretendard는 2MB라 사이트 전체엔 싣지 않는다).
export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const pressStart2P = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pixel",
  display: "swap",
});

export const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono-pixel",
  display: "swap",
});
