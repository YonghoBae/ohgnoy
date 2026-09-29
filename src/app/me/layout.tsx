import type { Metadata } from 'next';

export const metadata: Metadata = { title: '마이페이지 | Ohgnoy' };

export default function MeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
