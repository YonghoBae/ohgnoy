import type { Metadata } from 'next';

export const metadata: Metadata = { title: '매물 알림 | Ohgnoy' };

export default function MarketLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
