import { PROJECTS, TIMELINE, type DeckProject, type Skill } from './data';
import { ketit } from './ketit-data';

const ajt = PROJECTS.find(project => project.name === 'AJT')!;
const selectedAjt: DeckProject = {
  ...ajt,
  problems: [
    {
      title: '원본 문서를 삭제할 때 위키 페이지 사이의 링크 때문에 작업이 멈춘 문제',
      layout: 'rows',
      problem: ['직원이 올린 문서를 삭제하자 AI가 같은 위키 페이지를 53번 연속 읽고도 작업을 끝내지 못함'],
      cause: ['출처가 사라진 페이지는 삭제해야 했지만, AI는 다른 페이지에 남은 링크까지 고칠 수 없었음'],
      solution: [
        '백엔드가 출처를 잃은 페이지를 삭제하고, 다른 페이지에서는 삭제된 페이지로 가는 링크만 풀어 본문 문구를 유지',
        '남은 페이지의 본문도 고쳐야 할 때만 AI 호출',
      ],
      result: [
        '단위 테스트에서 보안 정책 페이지를 삭제한 뒤에도 신입사원 가이드에 적힌 정책 이름과 복지 제도 링크가 남는 것을 확인',
        '본문 수정이 필요 없는 경우에는 AI를 호출하지 않고 삭제 작업 완료',
      ],
      source: 'S15P11B106 b50a426 · 8a604f8 · ai/docs/findings/2026-08-06-duplicate-uploads-and-deletion-deadlock.md',
    },
    ajt.problems[0],
  ],
  techChoices: [
    {
      name: 'deepagents',
      why: '에이전트 개발에 쓸 수 있는 시간이 약 1~2주여서, deepagents의 실행 구조를 바탕으로 위키 조회·편집 도구를 구현',
    },
    {
      name: 'PostgreSQL 전환',
      why: '라이선스 비용이 없고, 필요할 때 같은 DB에 벡터 검색을 추가할 수 있어 전환',
    },
    {
      name: 'pg_bigm',
      why: '‘연차’로 ‘연차를’이 포함된 위키도 찾을 수 있도록, 본문 부분 일치 검색에 두 글자 단위 색인을 사용',
    },
  ],
};

const selectedKetit: DeckProject = {
  ...ketit,
  problems: [
    ...ketit.problems.slice(0, 2),
    {
      layout: 'rows',
      title: '결제 시한이 있는 수락 알림이 거절 알림 뒤로 밀리던 문제',
      problem: ['구매자는 제안 수락 후 10분 안에 결제해야 하는데, 수락 알림이 거절 알림 300건 뒤에 도착'],
      cause: ['거절 알림이 먼저 DB에 쌓이고, 발송 작업은 등록 순서대로 50건씩 처리한 뒤 5초 후에 다시 조회'],
      solution: [
        'DB 조회 순서를 바꾸자 수락 알림이 먼저 발송됐지만, 다음 조회까지의 대기는 남음',
        '거래 커밋 직후 릴레이가 아웃박스의 알림을 RabbitMQ로 발행하고, 소비자는 수락 알림을 우선 처리',
      ],
      result: ['홈서버에서 제안 301건 중 1건을 수락하고 방식별로 3회 측정. 수락 API 응답부터 구매자 브라우저의 웹 푸시 수신까지 중앙값 **76.7초 → 1.95초(DB 우선순위) → 0.09초(RabbitMQ)**'],
      source: 'KETIT 실제 웹 푸시 종단 측정 · e2e-real-push/results.jsonl',
    },
  ],
};

const baro: DeckProject = {
  name: '바로영업',
  subtitle: '보험설계사를 위한 모바일·웹 CRM',
  period: '2026.10 ~ 12',
  team: '팀 프로젝트',
  role: 'AI 담당',
  summary: '상담에서 확인한 고객 정보로 고객 요약을 갱신하는 기능을 개발하고 결과를 평가',
  oneLiner: '모바일 앱과 웹에서 고객별 상담 기록과 일정을 관리하는 보험설계사용 CRM',
  overview: {
    subtitle: '보험설계사를 위한 모바일·웹 CRM',
    service: [
      '보험설계사가 여러 상담에서 파악한 고객의 관심사와 약속을 모아 다음 상담을 준비하는 모바일·웹 CRM입니다.',
    ],
    period: '2026.10 ~ 12 (개발)',
    teamLabel: '프로젝트 유형',
    team: '창업 프로젝트',
    contributions: [
      '고객 요약 2단계 처리 구현(상담 정보 추출 → 기존 요약 갱신)',
      '모의 상담 123건을 개발·검증 세트로 구성하고 LLM-as-a-Judge 구현',
    ],
    features: [
      '통화 시 고객 카드에 고객 요약(관심 보험, 연락 선호 등)과 예정된 약속 표시',
      '상담에서 찾은 약속은 따로 제안하고, 설계사가 승인하면 일정에 등록',
      '웹 CRM에서 고객 검색, 건별 상담 요약·이력 조회 및 일정 관리',
    ],
  },
  features: [
    { name: '상담 요약', detail: '이번 상담의 내용과 후속 약속 정리' },
    { name: '고객 기록 갱신', detail: '새로 확인한 정보를 기존 고객 요약에 반영' },
  ],
  purpose: ['다음 상담을 준비하는 설계사가 이전 통화에서 확인한 고객 정보와 약속을 다시 찾을 수 있도록 지원'],
  purposeSource: '바로영업 발표 자료 · AI 파이프라인 및 평가 Q&A',
  teamMakeup: ['팀 프로젝트 · AI 담당'],
  contribution: [
    '추출한 고객 정보에 근거 발언을 연결하고 후속 약속은 별도 후보로 반환',
    '고객 정보가 추출된 경우에만 기존 요약을 갱신하도록 LangGraph 분기 구성',
    '생성된 요약과 정답 문장의 뜻을 비교해 같음·일부 같음·다름으로 판정하는 LLM-as-a-Judge 구현',
  ],
  showOwnershipPage: false,
  techChoices: [
    {
      name: '고객 요약 2단계 처리',
      why: '기존 기록이 섞이지 않도록 이번 상담에서 나온 정보만 추출한 뒤 기존 요약과 대조',
    },
    {
      name: 'LangGraph',
      why: '단계 구성을 바꿔가며 요약 결과를 비교하고, LangSmith로 단계별 출력을 확인하기 위해 선택',
    },
  ],
  stack: ['Python', 'FastAPI', 'LangGraph'],
  evaluation: {
    title: '모의 상담 고객 요약 정밀도, 단일 호출 46.2% → 최종 구성 92.8%',
    protocol: '모의 상담 30건을 방식별로 3회 처리해 고객 요약에 추가·수정한 문장을 정답과 비교했다(부분 일치 포함).',
    methods: [
      { name: '단일 호출', description: '상담 원문과 기존 요약을 함께 읽고 고객 요약을 한 번에 갱신', precision: 46.2, recall: 73.2, f1: 56.7 },
      { name: '초기 2단계', description: '상담에서 고객 정보를 먼저 추출한 뒤 기존 요약과 대조해 갱신', precision: 65.5, recall: 76.2, f1: 70.4 },
      { name: '최종 2단계', description: '화자 번호에서 설계사와 고객을 구분하고 근거 발언을 검사. 고객·가족·계약 정보에 이미 기록된 내용은 요약에서 제외', precision: 92.8, recall: 77.4, f1: 84.4 },
    ],
    notes: [
      '정밀도는 고객 요약에 추가·수정한 내용 중 정답과 일치한 비율(부분 일치 포함)',
      '통화당 평균 비용은 단일 호출 $0.0013, 화자·근거·중복 확인을 적용한 2단계 $0.0036. 입력과 지시문도 함께 달라진 구성별 결과다.',
    ],
    source: 'ai-wiki-testset · 20261123-end90/NOTES.md · 부분 일치 포함, 건강·보험 가입·모호한 항목 및 초기 2단계 미채점 4쌍 제외',
  },
  problems: [
    {
      layout: 'rows',
      title: '이사한 고객의 새 주소가 요약에만 남은 문제',
      problem: ['모의 상담에서 고객은 인천에서 부천으로 이사했다고 답함. AI는 새 주소를 요약에 적었지만 등록 주소 변경은 제안하지 않았고, 이미 등록된 보험 계약도 요약에 다시 적음'],
      cause: ['AI가 상담 내용을 기존 요약과만 비교해, 별도로 저장된 고객 주소와 보험 계약을 확인하지 못함'],
      solution: ['상담에서 정보를 추출한 뒤, 요약을 갱신할 때 등록된 고객 정보와 대조. 이미 등록된 계약은 요약에서 빼고, 주소가 다르면 설계사가 확인할 변경 제안을 생성'],
      result: ['같은 상담을 3회 다시 처리해 모두 주소 변경을 제안했고, 이미 등록된 보험 계약은 요약에서 제외함'],
      source: 'ai-wiki 5a3166a · 모의 상담 t16 · old1016-remap 20261122-000148 · 20261120-present/drop 3회',
    },
  ],
};

// 등급은 기존 포트폴리오의 자기평가를 따르고, 설명은 프로젝트별 사용 경험을 요약한다.
const skillGroups: { category: string; skills: Skill[] }[] = [
  { category: 'Backend', skills: [
    { name: 'Spring Boot · Java', level: 4, note: 'AJT 위키 관리 · KETIT 계정·결제' },
    { name: 'Python · FastAPI', level: 4, note: 'AJT 문서 처리 API · 바로영업 상담 요약' },
  ] },
  { category: 'Testing', skills: [
    { name: 'JUnit 5 · pytest', level: 3, note: 'KETIT 결제 복구 통합 테스트 · 바로영업 고객 요약 규칙 테스트' },
  ] },
  { category: 'AI / Agent', skills: [
    { name: 'LangGraph', level: 4, note: '바로영업 고객 요약 워크플로' },
    { name: 'MCP · deepagents', level: 3, note: 'AJT 위키 조회·편집 도구' },
  ] },
  { category: 'Data / Evaluation', skills: [
    { name: 'PostgreSQL · pg_bigm', level: 3, note: 'AJT 위키 본문 검색' },
    { name: 'LLM-as-a-Judge', level: 3, note: '바로영업 고객 요약 평가' },
  ] },
  { category: 'Infra', skills: [
    { name: 'Docker', level: 4, note: 'KETIT 개발·운영 환경 분리' },
    { name: 'Jenkins', level: 3, note: 'KETIT 코드 검사·배포 자동화' },
    { name: 'Prometheus · Loki · Grafana', level: 3, note: '홈서버 서비스 메트릭·로그 모니터링' },
  ] },
];

export const selectedDeck = {
  reasonsOnly: true,
  compactSkills: true,
  lead: '백엔드 · AI 개발 프로젝트',
  summary: 'AJT에서는 에이전트가 사내 문서를 읽고 위키를 작성하는 데 쓰는 도구를 개발했습니다. KETIT에서는 계정과 티켓 결제를 맡았습니다. 바로영업에서는 상담에서 새로 확인한 사실을 추출하고 기존 고객 요약을 갱신하는 방식을 설계했습니다.',
  headline: '백엔드와 AI 개발을 맡은 팀 프로젝트 3건',
  projects: [selectedAjt, selectedKetit, baro],
  timeline: [
    TIMELINE.find(entry => entry.project === 'AJT')!,
    { project: ketit.name, title: 'KETIT · 조건에 맞는 티켓을 자동으로 구매하는 거래 서비스', period: '2026.08 ~ 09', meta: 'SSAFY 팀 프로젝트 · 6인 · 백엔드·인프라', note: '계정·결제 개발, 공연 수집 보완, 개발·운영 배포 환경 구성' },
    { project: baro.name, title: '바로영업 · 보험설계사용 모바일·웹 CRM', period: baro.period, meta: '팀 프로젝트 · AI 담당', note: '상담 기반 고객 요약 개발 및 모의 상담 데이터로 품질 평가' },
  ],
  skillGroups,
  skillsFootnote: '',
  aiPractice: [],
  linkTimeline: true,
};
