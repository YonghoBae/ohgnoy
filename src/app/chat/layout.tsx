import type { Metadata } from 'next';

// 채팅 화면은 클라이언트 컴포넌트라 metadata를 못 둬서 탭 제목이 「Ohgnoy」뿐이었다
export const metadata: Metadata = { title: '채팅 | Ohgnoy' };

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
