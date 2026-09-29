// 웹 세로판(/portfolio) 데이터. 사실은 덱(../portfolio-pdf/data.tsx)과 같은 출처
// (docs/portfolio-sources.md)에서 가져오고, 문장만 서술형(STAR)으로 풉니다.
// 덱에 없는 수치를 여기서 새로 만들지 않습니다.

// 연락처 & 리소스
export const EMAIL = 'dyddyd134@naver.com';

export const PROFILE = {
  role: 'Backend · AI Agent Developer',
  lead: '약점을 숨기지 않고 정면으로 부딪힙니다.',
  summary:
    '사내 LLM Wiki, GitHub 저장소 분석 에이전트, 홈서버 장애 관제를 설계하고 구현했습니다. 위키 각주 616개를 원문과 대조해 기계로 판정했고, 프롬프트 개선안을 시나리오 38종 · 228회 A/B로 재서 통과율이 11%로 떨어진 판본을 배포 전에 걸러냈습니다.',
};

export const SOCIAL_LINKS = [
  { label: 'GitHub', link: 'https://github.com/YonghoBae' },
  { label: 'Tech Blog', link: 'https://ohgnoy.vercel.app/' },
  { label: 'Digital Garden', link: 'https://ohgnoy-digitalgarden.vercel.app/' },
];

// ----------------------------------------------------------------------------
// 프로젝트 (덱과 같은 네 건, 같은 순서)
// ----------------------------------------------------------------------------
export const PROJECTS = [
  {
    name: 'AJT – 사내 LLM Wiki 및 일정 관리',
    video: '/portfolio/ajt-screen-wiki-detail.png',
    link: 'https://github.com/YonghoBae/ajt-llm-wiki',
    architectureImg: '/portfolio/ajt-architecture.png',
    description:
      '사내에 흩어진 공지·규정·인수인계 문서를 LLM Wiki로 재구성하고, 권한 범위 안에서 챗봇으로 묻고 답하는 사내 지식 시스템입니다. SSAFY 6인 팀(2026.07 ~ 08)에서 AI 파트를 맡아 위키 편집 에이전트, 문서 파싱, 권한 기반 챗봇을 만들었고, 에이전트 동작에 걸린 백엔드·프론트 수정도 직접 처리했습니다.',
    details: [
      'S. 사원은 자기 권한 안의 문서·위키·일정만 조회하면서, 챗봇 답변의 근거를 직접 확인할 수 있어야 했습니다. 그런데 모델이 쓴 위키는 문장이 그럴듯해도 그 근거가 원문에 실제로 있는지 알 수 없었습니다.',
      'T. 출처를 사람이 일일이 확인하지 않아도 되게 만드는 것이 과제였습니다. 기반 오픈소스는 영어를 전제로 만들어져, 한국어에서는 오류 없이 틀린 답을 내고 있었습니다.',
      'A1. deepagents(LangChain) 런타임에 MCP로 도구를 연결해 위키 편집 에이전트를 만들었습니다. 문서 상태에 따라 생성·수정·병합·삭제로 할 일이 갈리기 때문에, 고정 워크플로 대신 도구만 열어 두고 순서는 에이전트가 정하게 했습니다.',
      'A2. PDF는 PyMuPDF, DOCX는 python-docx, XLSX는 openpyxl로 텍스트를 뽑고, 스캔 문서는 Gemini 비전 OCR로 보냈습니다. 문서에서 일정 초안도 추출해 조회 API로 제공했습니다.',
      'A3. 오픈소스의 개인 vault 권한 모델을 사내 부서 권한으로 바꾸고, 권한이 같은 위키끼리 한 공간(scope)으로 묶어 본문 링크가 권한 범위를 넘지 못하게 했습니다.',
      'A4. 각주가 가리키는 위치의 원문을 꺼내 글자까지 대조하는 검증기를 넣었습니다. 챗봇 출처는 모델이 말한 값을 버리고, 서버가 실제로 넘겨준 자료 목록으로 확정했습니다.',
      'A5. 문서 하나를 위키로 바꾸는 작업이 4회 연속 모델 호출 한도에 걸려 실패했습니다. 원인은 원본에 섞인 곧은·굽은 따옴표와 마크다운 강조였고, 대조 전에 이를 정규화한 뒤 검사 도구가 내는 문구에 「오류 0건이면 끝」을 넣어 종료 조건을 분명히 했습니다.',
      'A6. 한국어 위키 100장과 질의 40개로 색인 방식 8가지를 재 보고 2글자 n-gram(pg_bigm)을 골랐습니다. 어절 단위로 묶으려던 원래 설계는 측정해 보니 0.60에서 0.57로 오히려 나빠져 접었습니다.',
      'R1. 실패하던 문서가 3분 54초 만에 위키로 바뀌었고, 모델 호출은 40턴에서 12턴으로 줄었습니다.',
      'R2. 문서 12건의 각주 616개 모두 위치가 확인됐고, 그중 613개는 원문과 글자까지 일치했습니다. 챗봇은 지어낸 출처를 낼 수 없게 됐지만, 보지 않은 자료를 봤다고 하는 것까지는 막지 못한다는 한계도 문서에 남겼습니다.',
      'R3. 한국어 검색의 상위 5건 재현율이 0.33에서 0.60으로 올랐고, 결과가 0건이던 질의는 40개 중 26개에서 7개로 줄었습니다.',
    ],
    techStack: [
      'Python',
      'FastAPI',
      'deepagents',
      'MCP',
      'Spring Boot',
      'PostgreSQL',
      'React',
      'Jenkins',
      'Docker',
      'LangSmith',
    ],
  },
  {
    name: 'AI 기반 홈서버 장애 관제',
    video: '/portfolio/monitoring-agent-pipeline.png',
    link: 'https://github.com/YonghoBae/monitoring-agent',
    architectureImg: '/portfolio/monitoring-architecture.png',
    description:
      '홈서버에 장애 알림이 뜨면 에이전트가 메트릭과 로그를 스스로 조회해 원인을 분석하고, 위험한 조치는 Discord 승인을 거쳐 실행하는 1차 대응 시스템입니다. 2025.11부터 혼자 만들어 운영하고 있으며, 에이전트와 평가 하네스는 물론 이 시스템이 도는 온프레미스 홈서버까지 직접 구축했습니다.',
    details: [
      'S. 알림을 받으면 접속해서 메트릭·로그를 확인하고, 과거 사례를 떠올려 조치하는 과정을 전부 손으로 거쳐야 했습니다. 자고 있거나 자리를 비우면 알림을 놓쳤고, 단계마다 도구를 바꿔 가며 작업해야 했습니다.',
      'T. 알림이 오면 사람보다 먼저 근거를 모아 원인을 좁히되, 상태를 바꾸는 조치는 승인 없이 실행하지 않는 1차 대응자를 만드는 것이 목표였습니다. 프롬프트를 바꿨을 때 좋아졌는지 나빠졌는지도 근거를 들어 말할 수 있어야 했습니다.',
      'A1. Spring AI ReAct(Gemini 2.5-flash)로 분석 에이전트를 만들었습니다. Alertmanager 웹훅이 들어오면 에이전트가 Prometheus 메트릭, Loki 로그, PGVector에 쌓인 과거 사례를 직접 조회하고, 근거가 부족하면 Reflection 루프로 다시 조사합니다.',
      'A2. Discord 봇(JDA)으로 분석 결과를 보내고, 운영자의 추가 질문에는 대화 맥락을 유지한 채 답하게 했습니다. 조치는 허가된 명령 패턴만, 승인을 받은 뒤에만 실행됩니다.',
      'A3. 에이전트가 조사하는 대신 「어떤 서버인지」, 「알람이 있는지」부터 되묻는 문제가 있었습니다. 역할을 1차 대응자로 정의하고, 묻기 전에 도구로 조회하게 하고, 관측값 2~3개가 맞아떨어지면 결론을 내도록 종료 기준을 적었습니다.',
      'A4. 고정 장애 시나리오 38종에 정답 기준(must_check · forbidden_actions)을 정의하고, 평가 대상보다 큰 별도 Judge 모델이 G-Eval 방식으로 4개 차원을 채점하게 했습니다. 채점기를 직접 만든 만큼, 판본을 가린 사람 채점 시트도 실행마다 함께 뽑게 해 두었습니다.',
      'A5. 컨테이너 27종이 도는 홈서버를 Nginx 리버스 프록시와 HTTPS, Docker 멀티스테이지 빌드와 GitHub Actions로 운영하고 있습니다.',
      'R1. 같은 질문에 되묻지 않고 verify_alert · query_prometheus를 먼저 호출한 뒤, CPU 12% · 메모리 58% · 디스크 43%처럼 수집한 근거를 붙여 판정하게 됐습니다.',
      'R2. 개선안이라 생각한 프롬프트를 두 판본 3회씩, 228회 A/B로 비교해 통과율이 66%에서 11%로 떨어지는 회귀를 배포 전에 잡았습니다. 운영 프롬프트를 되돌리고 다시 써서 기준선 수준(같은 실행에서 64%, 기준선 65%)으로 회복했고, 배포 전 회귀 측정을 상시 절차로 두었습니다.',
      'R3. 수집 주기를 조정하고 쓰지 않는 메트릭 7종을 꺼서 수집기 CPU 사용률을 41.7%에서 1~2%로 낮췄습니다.',
    ],
    techStack: [
      'Java 21',
      'Spring Boot',
      'Spring AI',
      'PGVector',
      'Prometheus',
      'Loki',
      'Grafana',
      'Docker',
      'GitHub Actions',
    ],
  },
  {
    name: 'AgentHub – GitHub 저장소 분석 에이전트',
    video: '/portfolio/agenthub-screen-repo-detail.png',
    link: 'https://github.com/finalyongoh/agenttrace',
    architectureImg: '/portfolio/agenthub-analysis-pipeline.png',
    description:
      'GitHub 오픈소스를 수집·분석해 AI 분석 결과와 커뮤니티 신호를 함께 보여 주는 기술 탐색 서비스입니다. 빠르게 변하는 AI Agent 생태계를 개인 개발자도 따라갈 수 있게 하려고 만들었습니다. SSAFY 2인 팀(2026.05 ~ 07)에서 분석 에이전트(AgentTrace)를 혼자 맡았고, 산출물 문서 11종과 검토 하네스, 저장소 수집 배치와 분석 연동도 담당했습니다.',
    details: [
      'S. 기존 Trending과 스타 순위는 인기만 보여 줄 뿐, Agent 관점에서 왜 중요한지는 설명하지 않았습니다. README의 주장과 실제 구현 근거를 구분하지도 않았습니다.',
      'T. 인기 순위가 아니라 «무엇부터 들여다볼지»를 근거와 함께 알려 주는 분석 에이전트를, 두 명이 5주 안에 만들어야 했습니다.',
      'A1. LangGraph로 10단계 분석 파이프라인을 짜고, 단계마다 중단 분기와 상태를 그래프 정의에 두었습니다.',
      'A2. tree-sitter로 함수·클래스를 뽑고 Personalized PageRank(그래프 라이브러리 없이 직접 구현)로 중요도를 매겨 모델에 실을 코드를 추렸습니다. 주장마다 파일 경로·행 범위·원문 해시를 대조해 근거를 붙이는 검증 계층도 만들었습니다.',
      'A3. 작업 큐는 Redis나 RabbitMQ 없이 PostgreSQL FOR UPDATE SKIP LOCKED로 처리했고, 저장소 수집은 Spring Batch로 외부 서비스와 GitHub API 두 경로를 두었습니다.',
      'A4. 분석이 완료로 끝나는데 결과가 전부 대체 문구인 문제가 있었습니다. 추적해 보니 저장소 구조를 넘기는 자리를 어느 단계도 채우지 않았고, 에이전트가 파일을 하나씩 열어 보다 128K 한도를 넘기고 있었습니다. 구조 전달을 채우고, 중요도 순으로 고른 파일을 미리 실어 한 번에 호출하도록 바꿨습니다.',
      'A5. 산출물 문서 11종의 검토는 도구로 돌렸습니다. 검토 → 수정안 → 재검 → 사람 결정을 JSON 스키마 5종으로 정하고, 평가 기준은 판본이 붙은 정책 파일로 떼어냈습니다. 설계 문서의 영역·섹션 수를 코드 상수와 대조하는 테스트를 넣어, 문서만 고치면 테스트가 깨지게 했습니다.',
      'R1. 저장소 2곳 모두 확인된 분석 영역이 0/8에서 5/8 · 8/8로 늘었고, 보고서 본문은 약 1,500자에서 7,532자 · 6,086자로 채워졌습니다. 전부 자리표시자였던 근거 참조 12건은 실제 참조 16건 · 17건이 됐습니다.',
      'R2. 검토 실행 15회의 입력·기준·지적·사람 결정이 모두 남아, 판정이 왜 그렇게 났는지 되짚을 수 있습니다.',
    ],
    techStack: [
      'Python',
      'LangGraph',
      'LangChain',
      'FastAPI',
      'tree-sitter',
      'BM25',
      'PostgreSQL',
      'Java 21',
      'Spring Boot',
      'Spring Batch',
      'JPA',
    ],
  },
  {
    name: 'Leafy – AI 정서 케어 · AR 멀티플레이',
    video: '/portfolio/leafy-ai-pipeline.png',
    link: 'https://github.com/InnerEcho/API',
    architectureImg: '/portfolio/leafy-architecture.png',
    description:
      '1인 가구가 AR 반려식물과 대화하며 감정을 나누고, AI가 그 기록을 정리해 돌려주는 정서 교감 앱입니다. 충북대 산학프로젝트 3인 팀(2025.03 ~ 11)의 팀장으로 백엔드와 AI 파이프라인, AR·실시간 클라이언트를 맡고 배포 자동화를 구축했습니다.',
    details: [
      'S. 1인 가구의 우울 문제를 다루는 HCI 프로젝트였습니다. 단순 챗봇을 넘어, 사용자가 감정을 밖으로 꺼내 놓고 상호작용에 몰입할 수 있는 환경이 필요했습니다.',
      'T. 정서 케어 대화는 길어질수록 맥락이 중요한데, 다 실으면 누적 토큰이 제곱으로 늘어납니다. 또 위로가 필요한 사용자에게 정서적으로 위험한 답이 한 번이라도 나가서는 안 됐습니다.',
      'A1. 최근 대화 200개는 Redis에 원문 그대로 두고 항상 싣고, 그 이전 대화는 Upstash Vector에서 질문과 의미가 가까운 상위 20건만 꺼내 싣는 하이브리드 기억 계층을 만들었습니다.',
      'A2. LangChain.js로 답을 만드는 에이전트와 검토하는 에이전트(SafetyModerator)를 나눠 생성 · 판정 · 수정 3단계로 구성했습니다. 위험 판정이 나면 전체를 다시 만들지 않고 지적된 문장만 고칩니다.',
      'A3. Socket.IO로 AR 멀티플레이 통신 서버를 만들고 입장 시 상태 동기화와 Heartbeat를 넣었습니다. 클라이언트는 React Native + ViroReact로 반려식물 화면을, OpenAI Realtime API(WebRTC)로 음성 대화를 붙였습니다.',
      'A4. Docker와 GitHub Actions로 배포를 자동화하고, Swagger API 명세와 팀 문서 저장소를 운영했습니다.',
      'R1. 턴마다 싣는 양이 상수로 고정돼 누적 토큰 복잡도가 O(N²)에서 O(N)이 됐습니다. 다만 절감률은 수치로 재 두지 않았습니다.',
      'R2. 위험한 답은 사용자에게 가기 전에 걸러지고, 무엇이 왜 걸렸는지 판정으로 남습니다. 검토 단계를 넣고도 응답 왕복은 한 번만 늘었지만, 분리 전후를 수치로 비교한 기록은 없습니다.',
      'R3. 배포 파이프라인은 실행 34건 기준 중앙값 1.5분이 걸렸습니다.',
    ],
    techStack: [
      'Node.js',
      'TypeScript',
      'LangChain.js',
      'MySQL',
      'Redis',
      'Upstash Vector',
      'Socket.IO',
      'React Native',
      'ViroReact',
      'Docker',
      'Nginx',
      'GitHub Actions',
    ],
  },
] as const;

// ----------------------------------------------------------------------------
// 경험 / 활동 (IaC 프로젝트 흡수됨)
// ----------------------------------------------------------------------------
export const WORK_EXPERIENCE = [
  {
    id: 'bootcamp',
    title: 'Bootcamp Capstone – 개인 블로그 & 포트폴리오',
    company: 'University Special Program (자유 과제)',
    start: '2024.07',
    end: '2024.08',
    link: 'https://ohgnoy.vercel.app/',
    achievements: [
      '부트캠프 자유 과제로 Next.js 기반 풀스택 블로그·포트폴리오를 설계해 이후 개인 연습용 서비스로 운영',
      'GitHub Actions 및 Vercel 배포를 자동화해 강의 환경과 동일한 CI/CD 흐름을 경험하고 재사용',
      '과제 기록을 블로그 문서로 정리하여 학습 내용을 체계화하고 후기·레퍼런스로 활용',
    ],
  },
  {
    id: 'cloud-course',
    title: 'Cloud Computing & Distributed Systems',
    company: 'Computer Science Dept.',
    start: '2025.03',
    end: '2025.06',
    link: 'https://github.com/YonghoBae/htcondor-cluster-automation',
    achievements: [
      'HTCondor를 활용한 대규모 분산 작업 스케줄링 및 처리량 분석 수행',
      // [전략] IaC 프로젝트 내용을 강력한 성과로 요약
      'Vagrant와 Ansible을 도입하여 OS 종속성 문제를 해결하고, 명령어 한 줄로 5분 만에 클러스터 환경을 완벽히 재현하는 자동화 스크립트 구현',
      '팀원 간 개발 환경 불일치(Works on my machine) 문제를 0건으로 만들어 실습 효율 극대화',
    ],
  },
];

// ----------------------------------------------------------------------------
// 스킬 — 등급은 덱(노션 Skiis DB)과 같습니다. 실제로 쓰인 건 4·3 두 단계뿐입니다.
// ----------------------------------------------------------------------------
export const SKILL_LEVELS: Record<number, string> = {
  4: '직접 구현하고 문제 원인까지 찾아 고쳐봄',
  3: '프로젝트에 적용해봄',
};

export type SkillGroup = {
  category: string;
  skills: { name: string; level: number }[];
};

export const SKILLS: SkillGroup[] = [
  {
    category: 'Backend',
    skills: [
      { name: 'Spring Boot', level: 4 },
      { name: 'Python · FastAPI', level: 4 },
      { name: 'Java', level: 4 },
      { name: 'Node.js · TypeScript', level: 3 },
      { name: 'Socket.IO · WebSocket', level: 3 },
      { name: 'pytest · JUnit5 · Vitest', level: 3 },
    ],
  },
  {
    category: 'AI / Agent',
    skills: [
      { name: 'Spring AI', level: 4 },
      { name: 'LangGraph · LangChain', level: 4 },
      { name: 'ReAct · Tool Calling', level: 4 },
      { name: 'MCP · deepagents', level: 3 },
      { name: 'LLM 평가', level: 3 },
    ],
  },
  {
    category: 'Data / Search',
    skills: [
      { name: 'PostgreSQL · pgvector', level: 3 },
      { name: 'Redis', level: 3 },
      { name: 'BM25 · n-gram 색인', level: 3 },
      { name: 'tree-sitter', level: 3 },
      { name: '문서 파싱 · OCR', level: 3 },
    ],
  },
  {
    category: 'Infra / Observability',
    skills: [
      { name: 'Docker', level: 4 },
      { name: 'Prometheus · Loki · Grafana', level: 3 },
      { name: 'GitHub Actions · Jenkins', level: 3 },
      { name: 'Nginx', level: 3 },
    ],
  },
];

export const SKILLS_FOOTNOTE =
  '필요한 만큼 구현해본 것: React(위키 참조 그래프 뷰어 단독) · React Native · ViroReact · WebRTC · STT · TTS · MySQL';

// ----------------------------------------------------------------------------
// 학력 · 교육
// ----------------------------------------------------------------------------
export const EDUCATION = [
  {
    school: '충북대학교',
    major: '소프트웨어학과',
    period: '2026.02 졸업',
  },
  {
    school: 'SSAFY (삼성 청년 SW 아카데미)',
    major: 'Java 트랙 · 1학기 수료, 2학기 진행 중',
    period: '2026.01 ~',
  },
  {
    school: '충북대 SW중심대학사업단 SW개발자과정 몰입교육',
    major:
      'Full Stack AI 과정 수료 · 5주간 1일 8시간 대면 · Node·Express·Next.js·LangChain·RAG',
    period: '2024.07 ~ 08',
  },
  {
    school: '㈜케이아이에스 자율 현장실습학기제 (충북대)',
    major:
      '4주 80시간 · 프로토타입의 결함·미비점을 요구사항 정의서 형식으로 정리, 교육용 콘텐츠 제작과 문서화',
    period: '2024.06 ~ 07',
  },
];

// ----------------------------------------------------------------------------
// 자격증
// ----------------------------------------------------------------------------
export const CERTIFICATIONS = [
  { name: '정보처리기사', issuer: '한국산업인력공단', date: '2025.09' },
  { name: 'SQLD', issuer: '한국데이터산업진흥원', date: '2025.06' },
];

// ----------------------------------------------------------------------------
// 블로그 / 글
// ----------------------------------------------------------------------------
export const BLOG_POSTS = [
  {
    uid: '1',
    title: '홈서버 구축기: WSL에서 Ubuntu Server로 이사하기',
    description:
      'Docker 컨테이너 운영 중 겪은 메모리·네트워크 병목 현상 분석과, Ubuntu Server 마이그레이션을 통한 성능 개선 과정.',
    link: 'https://ohgnoy-digitalgarden.vercel.app/project/setting/Home%20Server/Ubuntu%20Server%20%EC%84%A4%EC%B9%98/',
  },
  {
    uid: '2',
    title: 'git push 하나로 완성되는 나만의 배포 파이프라인 구축기',
    description:
      'GitHub Actions로 Docker 이미지 빌드부터 SSH 배포까지 자동화하고, Secrets·캐시를 활용해 빌드 시간을 절감한 CI/CD 구축기.',
    link: 'https://ohgnoy-digitalgarden.vercel.app/project/setting/Github%20Actions/Github%20Actions/',
  },
  {
    uid: '3',
    title: 'Vagrant와 Ansible로 HTCondor 클러스터 자동화하기',
    description:
      'WSL 상에서 Vagrant/Ansible을 조합해 마스터·워커 노드를 자동 구성하고, 분산 크롤링 과제를 재현한 IaC 프로젝트 회고.',
    link: 'https://ohgnoy-digitalgarden.vercel.app/project/setting/Cloud%20Computing/vagrant,%20ansible/',
  },
];
