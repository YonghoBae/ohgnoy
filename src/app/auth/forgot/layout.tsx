import type { Metadata } from 'next';

// 클라이언트 화면이라 page에 metadata를 못 둬서 탭 제목이 「Ohgnoy」뿐이었다
export const metadata: Metadata = { title: '비밀번호 찾기 | Ohgnoy' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
