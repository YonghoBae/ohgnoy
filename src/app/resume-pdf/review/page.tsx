import type { Metadata } from 'next';
import Resume from '../resume';
import { reviewResumeProjects } from '../review-data';

export const metadata: Metadata = {
  title: '배용호 이력서 · 2026-11-30 검토안',
  robots: { index: false, follow: false },
};

export default function ReviewResumePage() {
  return <Resume projects={reviewResumeProjects} includeCoverLetter={false}
    portfolioAttachment aiPracticeSummary="근거 대조 · 변경 범위 통제 · 질의응답 학습" />;
}
