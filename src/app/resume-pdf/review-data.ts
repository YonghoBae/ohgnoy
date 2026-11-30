import { PROJECTS } from '../portfolio-pdf/data';
import { ketit } from '../portfolio-pdf/ketit-data';
import { RESUME_PROJECTS, type ResumeProject } from './data';

// 2026-11-30 정본 대조 검토안. 과거 PDF와 기본 경로는 비교용으로 보존한다.
// 개인 사실·성과의 근거와 사용 경계는 비공개 Career 대조표를 참조한다.
const original = (subtitle: string) => RESUME_PROJECTS.find(project => project.subtitle === subtitle)!;
const monitoring = RESUME_PROJECTS.find(project => project.name.startsWith('AI 기반 홈서버'))!;
const agenthub = RESUME_PROJECTS.find(project => project.name.startsWith('AgentHub'))!;

export const reviewResumeProjects: ResumeProject[] = [
  {
    ...original('AJT'),
    team: '6인 (SSAFY 2학기 공통 프로젝트)',
    role: '백엔드 공동 설계·기능 개발, 에이전트 환경·도구 구성',
    highlights: [
      { label: '검색 반복 종료', text: '동일 문서·위키 상태의 단일 재실행에서 40→18턴, 위키 작성·수정 0→3건' },
      { label: '각주 검사·종료 조건 정리', text: '동일 문서 1회 재실행에서 40→12턴, 3분 54초에 변환 완료' },
    ],
  },
  {
    name: 'KETIT – 티켓 거래와 조건 기반 자동구매',
    subtitle: 'KETIT',
    period: '2026.08 ~ 2026.09',
    team: '6인 (SSAFY 2학기 특화 프로젝트)',
    role: '전체 백엔드 공동 설계, 계정·결제 연동, 인프라',
    oneLiner: ketit.oneLiner,
    stack: ketit.stack,
    highlights: [
      { label: '승인 전 중단 결제 정리', text: '결제사 대역을 둔 통합 테스트로 매물 반환·같은 카드의 다른 자동구매 진행 확인' },
      { label: '11월 후속 트랜잭션 수정', text: '연결 2개·요청 2개의 최소 실험에서 매칭 호출을 자원 반납 뒤로 옮겨 대기 실패 해소' },
    ],
  },
  {
    ...monitoring,
    highlights: [
      { label: '관측과 분석 연결', text: 'Prometheus·Loki 조회와 과거 해결 기록 검색을 Spring AI 에이전트의 도구로 연결' },
      { label: '실행 권한 분리', text: '조회 도구와 컨테이너 재시작 등 상태 변경 도구를 나누고 Discord 승인 경로 구성' },
    ],
  },
  {
    ...agenthub,
    role: '분석 에이전트·설계 문서, 백엔드 분석 연동·수집 배치 보완',
    oneLiner: PROJECTS.find(project => project.name === 'AgentHub')!.oneLiner,
    highlights: [
      { label: '분석 근거 구조화', text: '문서의 주장과 구현 단서를 구분하고 파일 경로·행 범위·해시로 근거 연결' },
      { label: '검토 과정 추적', text: '입력·기준·프롬프트 판본과 지적·수정·재검토·결정 기록을 실행별로 보존' },
    ],
  },
];
