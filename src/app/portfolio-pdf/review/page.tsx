// 2026-11-30 검토 중인 27쪽 구성. 제출 확정본 아님. docs/portfolio-review/2026-11-30.md 참조.
import PortfolioDeck from '../deck';
import { PROJECTS, TIMELINE, SKILL_GROUPS, AI_PRACTICE } from '../data';
import { searchLoop } from '../review-data';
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
    { ...agenthub, problems: [] },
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
  const aiPractice = [{
    title: 'AgentHub 문서 검토 도구',
    why: '검토할 때마다 달라지는 지적을 입력 문서와 기준까지 거슬러 확인하려고 만들었습니다.',
    points: [
      '실행별 입력 문서와 검토 기준·프롬프트의 판본 및 해시 저장',
      '지적·수정안·재검토 결과와 결정 기록을 같은 실행에 연결',
      '무엇을 검토했는지 추적하는 도구이며, 문서 오류 감소율은 미측정',
    ],
  }, ...AI_PRACTICE.slice(1)];
  return <PortfolioDeck projects={projects} timeline={timeline} skillGroups={skillGroups} aiPractice={aiPractice} />;
}
