// 2026-11-30 검토 중인 27쪽 구성. 제출 확정본 아님. docs/portfolio-review/2026-11-30.md 참조.
import PortfolioDeck from '../deck';
import { PROJECTS, TIMELINE, SKILL_GROUPS } from '../data';
import { searchLoop, reviewAiPractice } from '../review-data';
import { ketit } from '../ketit-data';
export default function ReviewPage() {
  const ajt = PROJECTS.find(project => project.name === 'AJT')!;
  const monitoring = PROJECTS.find(project => project.name === 'AI 기반 홈서버 장애 관제')!;
  const agenthub = PROJECTS.find(project => project.name === 'AgentHub')!;
  const projects = [
    { ...ajt, problems: [searchLoop, ajt.problems[0]] },
    { ...ketit, problems: ketit.problems.slice(0, 2) },
    { ...monitoring,
      problems: [],
      contribution: monitoring.contribution.map(item => item
        .replace('홈서버 컨테이너 27종 운영', '홈서버 서비스 운영')
        .replace('Spring AI ReAct(Gemini 2.5-flash)', 'Spring AI ReAct')),
      techChoices: monitoring.techChoices.filter(choice => !choice.name.includes('Gemini')).map(choice => ({
        ...choice,
        why: choice.name === 'Java 21' ? '가상 스레드로 외부 조회 대기 처리. Docker 이미지와 실행 환경을 Java 21로 구성'
          : choice.name === 'PGVector' ? '기존 PostgreSQL에 해결 기록과 벡터 저장. Ollama 로컬 임베딩으로 유사 사례 검색'
          : choice.why,
      })),
      imagePages: monitoring.imagePages?.filter(image => !image.src.includes('homeserver-infrastructure')) },
    { ...agenthub, problems: [], features: [
      { name: '저장소 수집', detail: 'GitHub의 Agent·MCP·Skill·Eval 저장소 수집, 주간 스타 증가폭으로 정렬' },
      { name: '근거 분석', detail: 'README 주장과 코드 근거를 8개 영역으로 분석, 파일 경로·행 범위 연결' },
      { name: '팔로우업 가이드', detail: 'Agent Engineering 관점의 유형·구현·위험 신호로 살펴볼 지점 안내' },
      { name: '커뮤니티 신호', detail: '북마크·읽음·댓글·후기는 AI 분석과 분리, 근거 보완·오류 제보 접수' },
    ] },
  ];
  const timeline = [
    TIMELINE[0],
    { project: 'KETIT', title: 'KETIT: 티켓 거래와 조건 기반 자동구매', period: '2026.08 ~ 09',
      meta: 'SSAFY 팀 프로젝트 · 6인 · 공동 설계·백엔드·인프라',
      note: '계정·결제 연동, 중단 결제 복구와 공연 수집. 11월 트랜잭션 호출 경계 후속 수정' },
    TIMELINE[1],
    { ...TIMELINE[2], meta: '개인 · 1인 · Docker 기반 서비스 운영', note: '직접 개발한 서비스를 배포하고 로그·메트릭을 수집하는 실행 환경' },
    TIMELINE[3],
  ];
  const notes: Record<string, string> = {
    'pytest · JUnit5 · Vitest': '문서와 코드 상수 대조, API·거래 상태 전이 테스트 작성',
    'Prometheus · Loki · Grafana': '홈서버 서비스의 메트릭·로그 수집과 대시보드 구성',
    'GitHub Actions · Jenkins': 'KETIT 검사·배포 파이프라인과 홈서버 배포 자동화 구성',
  };
  const skillGroups = SKILL_GROUPS.map(group => ({ ...group,
    skills: group.skills.map(skill => notes[skill.name] ? { ...skill, note: notes[skill.name] } : skill),
  }));
  return <PortfolioDeck projects={projects} timeline={timeline} skillGroups={skillGroups}
    aiPractice={reviewAiPractice} linkTimeline
    aiPracticeDescription="AI의 결과를 실제 입력·구현과 대조하고, 직접 판단할 범위를 정한 사례입니다." />;
}
