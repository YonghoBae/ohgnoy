// 포트폴리오 덱 데이터 — 이 파일이 포트폴리오의 정본입니다(노션은 더 쓰지 않음).
// 처음에는 노션 「디자이너 포트폴리오」에서 옮겨 왔습니다. 문장 근거는 docs/portfolio-sources.md.
//
// 문체 규칙 — 덱 본문은 전부 개조식입니다. 노션 원문이 개조식이고, 같은 폭에
// 서술형 완성문의 두 배가 들어갑니다. 존댓말 완성문으로 풀어 쓰면 지면이
// 모자라 내용을 지우게 됩니다(실제로 한 번 그렇게 됐습니다). 종결은 명사형
// 또는 한다체로 통일하고, 한 줄에 사실 하나만 담습니다.

export const PROFILE = {
  name: '배용호',
  nameEn: 'Bae Yongho',
  role: 'Backend · AI Agent Developer',
  roleKo: '백엔드 · AI 에이전트 개발자',
  email: 'dyddyd134@naver.com',
  github: 'github.com/YonghoBae',
  githubUrl: 'https://github.com/YonghoBae',
  blog: 'ohgnoy-digitalgarden.vercel.app',
  blogUrl: 'https://ohgnoy-digitalgarden.vercel.app',
  /** 이 덱이 배포되는 주소. 블로그(digitalgarden)와 다른 사이트입니다 —
   *  이력서가 블로그 도메인 뒤에 `/portfolio-pdf` 를 붙여 두어 404 였습니다. */
  portfolio: 'ohgnoy.vercel.app/portfolio-pdf',
  portfolioUrl: 'https://ohgnoy.vercel.app/portfolio-pdf',
  // 표지 소개: 2026-10-15 사용자 합의 문구. 백엔드 중심 소개와 관심 분야를 담고,
  // 프로젝트의 세부 성과는 뒤에서 설명합니다.
  lead: '새로운 개념을 익히고 실제 개발에 적용하는 백엔드 개발자입니다.',
  summary:
    '사내 문서를 위키로 정리하는 서비스와 GitHub 저장소 분석 서비스를 개발하며, AI 기능을 백엔드와 연결하는 일을 해 왔습니다. 특히 에이전트가 필요한 도구와 정보를 활용해 작업할 수 있도록 주변 환경인 하네스를 구성하는 데 관심이 많습니다. 코딩 에이전트를 활용하는 개발 과정에서도 작업 맥락과 검증 기준을 구성하며 이러한 관심을 실제로 적용하고 있습니다.',
};

// ----------------------------------------------------------------------------
// p1 — 이력 요약
// ----------------------------------------------------------------------------
export const EXPERIENCE_HEADLINE =
  '팀 프로젝트 3건 · 개인 프로젝트 2건 · 홈서버 운영 중';

/**
 * 연대기 겸 목차. `project`는 PROJECTS의 name과 맞춰 두고, 상세 페이지 번호는
 * page.tsx가 덱을 조립하면서 계산합니다 — 여기에 번호를 적으면 페이지를 넣거나
 * 뺄 때마다 어긋납니다.
 */
export const TIMELINE: {
  project?: string;
  title: string;
  period: string;
  meta: string;
  note: string;
}[] = [
  {
    project: 'AJT',
    title: 'AJT · 사내 문서와 일정을 관리하는 위키',
    period: '2026.07 ~ 08',
    meta: 'SSAFY 팀 프로젝트 · 6인 · 백엔드·에이전트 담당',
    note: '사내 문서를 위키로 정리하고, 직원이 열람할 수 있는 위키와 일정을 찾아 답하는 챗봇을 개발',
  },
  {
    project: 'AI 기반 홈서버 장애 관제',
    title: 'AI 기반 홈서버 장애 관제',
    period: '2025.11 ~ 운영 중',
    meta: '개인 프로젝트 1인 · 풀스택 · DevOps',
    note: '장애 알림이 뜨면 스스로 관측 데이터를 조회해 원인을 분석하고, 위험한 조치는 승인 후 실행하는 1차 대응 시스템',
  },
  {
    title: '온프레미스 홈서버 구축·운영',
    period: '2025 ~ 운영 중',
    meta: '개인 · 1인 · 컨테이너 27종 상시 가동',
    note: '위 세 프로젝트가 실제로 도는 실행 환경',
  },
  {
    project: 'AgentHub',
    title: 'AgentHub: GitHub 저장소 분석',
    period: '2026.05 ~ 07',
    meta: 'SSAFY 팀 프로젝트 · 2인 · 분석 에이전트 단독',
    note: 'GitHub 오픈소스를 수집·분석해, AI 분석 결과와 커뮤니티 신호를 함께 주는 기술 탐색 서비스',
  },
  {
    project: 'Leafy',
    title: 'Leafy: AI 정서 케어 · AR 멀티플레이',
    period: '2024.09 ~ 2025.12',
    meta: '3인 팀 · 팀장 · 백엔드와 AI 파이프라인',
    note: '1인 가구가 AR 반려식물과 대화하며 감정을 나누고, AI가 그 기록을 정리해 주는 정서 교감 앱',
  },
];

// ----------------------------------------------------------------------------
// p2~p5 — 대표 프로젝트 (페이지당 1건)
// ----------------------------------------------------------------------------
/** 노션 프로젝트 상세 페이지에서 받아온 다이어그램·화면 캡처. */
export type DeckImage = {
  src: string;
  caption: string;
  /** 이 이미지가 무엇을 증명하는지 한 줄. 헤더 바로 아래에 작게 들어갑니다. */
  note?: string;
  /**
   * 'full'(기본) — 이미지가 페이지를 꽉 채웁니다. 가로형(비율 1.3 이상)에 씁니다.
   * 'split'  — 왼쪽 이미지 + 오른쪽 설명. 세로형은 가로형 페이지에서 폭이 남으므로
   *            남는 폭을 설명으로 채웁니다.
   */
  layout?: 'full' | 'split';
  /** layout: 'split'에서 이미지 오른쪽에 들어가는 본문. */
  details?: { heading: string; points: string[] }[];
  /**
   * 벡터 임베드. 있으면 PNG(src) 대신 이 HTML을 iframe으로 렌더합니다.
   * PNG는 PDF 안에서 래스터 한 장이 되어 뷰어가 4~5배 축소할 때 얇은 획과
   * 작은 글자가 깨집니다. HTML을 그대로 인쇄하면 글자가 벡터로 나갑니다.
   * 캔버스 크기는 여기 적지 않습니다 — page.tsx가 빌드 시 HTML에서 읽습니다.
   * 도판을 잘라낼 때마다 두 곳을 맞춰야 하는 중복이 되기 때문입니다.
   */
  vector?: { src: string; fullPage?: boolean };
  /**
   * 전체 구조를 보여주는 도판. 프로젝트 요약 다음, 담당 범위 앞에 놓입니다.
   * 캡션 문자열로 추측하지 않고 여기서 지정합니다.
   */
  isArchitecture?: boolean;
};

export type DeckProject = {
  name: string;
  subtitle: string;
  period: string;
  team: string;
  role: string;
  repo?: string;
  /** 한 줄 담당 요약. 목차·웹판에서 쓰고, 덱 본문에서는 「담당 역할」이 대신합니다. */
  summary: string;
  /**
   * 서비스 한 줄 정의. 개요 장의 첫 문장입니다 — 「무슨 서비스인가」에 답하지 못한 채
   * 목적·기능으로 넘어가면 나머지가 읽히지 않습니다.
   * 출처: 각 프로젝트의 시스템정의서·요구사항정의서.
   */
  oneLiner: string;
  /** 목적·기능표를 유지하는 개요 양식을 승인한 프로젝트에만 적용합니다. */
  overviewLayout?: 'rows';
  /** 개요 검토에서 확정한 요약 문구. 상세 역할·기능 설명과 분리해 관리합니다. */
  overview?: {
    subtitle: string;
    service: string[];
    period: string;
    team: string;
    teamLabel?: string;
    contributions: string[];
    features: string[];
  };
  /**
   * 주요 기능. **서비스가 무엇을 하는가**이지 내가 무엇을 했는가가 아닙니다 —
   * 개요에 담당·성과를 섞으면 프로젝트 소개가 아니라 자기 소개가 됩니다.
   * 출처: 정의서의 「주요 기능」·「세부 목표」·「범위 포함」.
   */
  features: { name: string; detail: string }[];
  /**
   * 왜 만들었는가. `oneLiner`·`features`가 «무엇인가»라면 이쪽은 «어떤 문제를 풀려고
   * 만들었는가»입니다 — 개요 장은 이 둘이 같이 있어야 읽힙니다.
   *
   * 전부 프로젝트 자신의 기획 문서에서 가져옵니다. 그럴듯한 문제 정의는 얼마든지
   * 지어낼 수 있고 실제로 한 번 지어냈다가 걸렀습니다 — 출처는 `purposeSource`에
   * 적고, 문서가 없으면 이 필드를 비워 두지 임의로 채우지 않습니다.
   */
  purpose: string[];
  /**
   * `purpose`의 출처 문서. **화면에는 인쇄하지 않습니다** — 덱을 읽는 사람은 열어볼 수
   * 없는 사내 문서 이름이라 군더더기입니다. 여기 남겨 두는 이유는 순전히 제 쪽의
   * 안전장치입니다: 이 줄을 채울 수 없으면 `purpose`를 쓰지 않는다는 규칙.
   * 출처 전체 목록은 `docs/portfolio-sources.md`.
   */
  purposeSource: string;
  /** 기간·팀 구성. 헤더의 한 줄보다 자세히, 팀 안에서 본인이 어디였는지까지. */
  teamMakeup: string[];
  /**
   * 담당 역할과 범위. 「담당 범위」 페이지를 따로 두던 것을 여기로 합쳤습니다 —
   * 두 목록이 거의 같은 말이었고, 개요에서 한 번에 읽는 편이 낫습니다.
   * 도판의 «진한 테두리 = 본인 담당» 표시와 이름을 맞춰 둡니다.
   */
  contribution: string[];
  /** 역할을 개요·아키텍처에 통합한 프로젝트는 별도 담당 역할 장을 생략합니다. */
  showOwnershipPage?: boolean;
  /**
   * 주요 기술과 «왜 그걸 골랐는지». 이유를 근거로 댈 수 없는 기술은 여기 넣지 않고
   * `stack` 칩으로만 둡니다 — 고른 이유를 지어내면 면접에서 되돌아옵니다.
   */
  /** condition이 있으면 필요한 조건과 선택 이유·적용을 별도 열로 표시합니다. */
  techChoices: { name: string; condition?: string; why: string }[];
  /**
   * 문제 해결. 한 건이 한 페이지이고, 페이지 안은 문제 → 원인 → 해결 → 결과
   * 네 소제목으로 고정입니다. 줄 수 제한을 두지 않는 것이 이 양식의 요점 —
   * 두 칸짜리 페이지에 세 건을 욱여넣던 시절엔 건당 세 줄로 잘렸습니다.
   */
  problems: {
    title: string;
    /** 페이지별 검토를 마친 라벨·본문 행 레이아웃. */
    layout?: 'rows';
    problem: string[];
    cause: string[];
    solution: string[];
    result: string[];
    /** 이 건의 근거 문서. `purposeSource`와 같은 이유로 화면에는 인쇄하지 않습니다. */
    source?: string;
  }[];
  evaluation?: {
    title: string;
    protocol: string;
    methods: { name: string; description: string; precision: number; recall: number; f1: number }[];
    notes: string[];
    source: string;
  };
  stack: string[];
  /** 이미지 하나가 페이지 하나. 텍스트 페이지 뒤에 순서대로 붙습니다. */
  imagePages?: DeckImage[];
};

export const PROJECTS: DeckProject[] = [
  {
    name: 'AJT',
    showOwnershipPage: false,
    subtitle: '사내 LLM Wiki 및 일정 관리',
    period: '2026.07 ~ 2026.08',
    team: 'SSAFY 팀 프로젝트 · 6인',
    role: '백엔드 · 에이전트',
    repo: 'github.com/YonghoBae/ajt-llm-wiki',
    summary:
      '백엔드 설계·개발 및 deepagents 기반 에이전트 하네스 구축.',
    oneLiner:
      '사내에 흩어진 공지·규정·인수인계 문서를 LLM Wiki로 재구성하고, 권한 범위 안에서 챗봇으로 묻고 답하는 사내 지식 시스템',
    overview: {
      subtitle: 'AI 기반 사내 위키와 일정 관리',
      service: [
        '직원이 여러 문서에 흩어진 업무 지식과 일정을 찾아볼 수 있도록 사내 문서를 주제별 위키로 정리하는 서비스입니다.',
      ],
      period: '2026.07~08',
      team: '6인 팀',
      contributions: [
        '백엔드 공동 설계 및 문서 텍스트 추출 기능 개발',
        '위키 편집 에이전트 구현(deepagents)',
        '챗봇 질의응답 개발(부서별 열람 권한 적용)',
      ],
      features: [
        '문서를 올리면 기존 위키를 갱신하거나 새 위키를 작성하고 원문을 연결',
        '직원이 질문하면 열람 가능한 위키와 일정에서 답을 찾아 출처와 함께 표시',
        '일정 문서에서 제목과 일시를 읽어 초안을 만들고, 관리자가 승인하면 공개',
      ],
    },
    features: [
      {
        name: '문서 업로드와 추출',
        detail:
          'TXT·MD·PDF·DOCX 위키 원본문서와 일정 문서를 올리면 텍스트를 추출, 스캔된 이미지 문서는 OCR로 분기',
      },
      {
        name: '위키 자동 생성',
        detail:
          '에이전트가 문서를 읽어 생성·수정·병합·제거 변경안을 만들어 반영. 관리자는 작업 요약을 확인하고 채팅으로 사후 수정',
      },
      {
        name: '위키 관계 관리',
        detail:
          '위키–원본문서와 위키–위키 관계를 유지해, 어떤 내용이 어느 문서에서 왔는지 따라갈 수 있음',
      },
      {
        name: '권한 기반 챗봇',
        detail:
          '열람 권한 안의 위키·일정에 멀티턴으로 답하고 답변의 출처를 함께 제시',
      },
      {
        name: '일정 관리',
        detail:
          '일정 문서에서 초안을 추출하고 관리자가 승인한 일정만 공개 · 전체·부서·개인 범위',
      },
    ],
    purpose: [
      '전체·부서·개인 일정을 관리하고, 권한에 맞는 지식과 일정에 챗봇으로 질의응답',
      '사원은 권한 내 문서·Wiki·일정만 조회하고 챗봇 답변의 근거를 확인할 수 있어야 함',
    ],
    purposeSource: '요구사항정의서 v2.24 「1. 문서 목적」·「2. 프로젝트 개요」',
    teamMakeup: [
      '2026.07.07 ~ 08.11 (약 5주) · SSAFY 2학기 공통 프로젝트',
      '6인 팀 · 백엔드·에이전트 담당',
    ],
    contribution: [
      '**백엔드 설계·개발** — 전체 백엔드 공동 설계와 기능 구현',
      '**에이전트 하네스 구축** — deepagents(LangChain) 기반 실행 환경과 도구 계층 구성 · MCP 도구 연결 · 별도 프로세스에서 in-process로 전환',
      '**문서 파싱과 일정 추출** — PDF는 PyMuPDF · DOCX는 python-docx · XLSX는 openpyxl, 스캔본은 Gemini 비전 OCR · 문서에서 일정 초안을 뽑아 조회 API로 제공',
      '**열람 권한** — 오픈소스의 개인 vault 권한 모델을 사내 부서 권한으로 교체 · 권한이 같은 위키끼리 한 공간(scope)으로 묶어 본문 링크가 범위를 넘지 못하게 함',
      '**질의응답 챗봇** — 권한 범위 안의 위키·일정에만 답하고 출처를 함께 반환',
      '**검색과 근거 검증** — 위키 본문 전문 검색 색인 설계(PostgreSQL 전문검색, 한국어는 pg_bigm 2-gram) · 각주 검증기로 인용 위치와 원문 문자열 대조',
      '**연동 계약과 팀 작업** — FastAPI–Spring 조회 API 10종과 상태·오류 매핑 · Jira · Git Flow · 팀원 MR 리뷰',
    ],
    techChoices: [
      {
        name: 'LLM Wiki',
        condition: '같은 주제의 정보가 여러 문서에 흩어져 변경 내용을 추적하기 어려움',
        why: 'LLM이 문서를 주제별 위키로 정리하고 기존 위키를 갱신. 위키와 원본 문서의 관계는 그래프로 관리',
      },
      {
        name: '도구 기반 에이전트\ndeepagents 하네스',
        condition: '문서 내용과 기존 위키에 따라 필요한 작업 순서가 달라짐',
        why: 'deepagents 하네스에 사내 권한 규칙과 도구를 연결해 에이전트가 필요에 따라 위키를 조회하고 편집한 뒤 각주를 검사',
      },
      {
        name: 'Spring Boot에\n데이터 처리 통합',
        condition: '위키를 수정할 때 데이터의 일관성과 부서별 권한을 함께 확인해야 함',
        why: 'Spring Boot에서 권한을 확인하고 트랜잭션 안에서 데이터를 변경. AI 서버는 문서 처리와 에이전트 실행을 담당',
      },
      {
        name: 'PostgreSQL\npg_bigm',
        condition: '위키 본문에서 조사가 붙은 단어도 찾아야 함',
        why: 'pg_bigm의 2글자 단위 색인을 사용하고, 위키 본문에서 재생성 가능한 파생 색인으로 관리',
      },
    ],
    problems: [
      {
        title: '인용문의 따옴표만 달라도 각주를 다시 고치던 문제',
        layout: 'rows',
        problem: [
          '같은 문서로 위키 작성을 네 번 시도했지만 에이전트가 각주를 계속 고치다 40턴 제한에 도달해 중단',
        ],
        cause: [
          '검사 도구가 출처 위치가 없는 각주와 따옴표나 강조 표기만 다른 인용문을 모두 오류로 처리',
          '에이전트가 경고만 남았을 때도 각주를 다시 수정',
        ],
        solution: [
          '따옴표와 강조 표기를 정규화한 뒤, 이전에 불일치로 판정한 5건을 다시 검사',
          '출처 위치가 없으면 오류로, 출처는 있지만 인용문 표현이 다르면 경고로 분류',
          '검사 도구가 오류 없이 경고만 반환하면 작업을 마치도록 안내',
        ],
        result: [
          '같은 문서로 한 번 다시 실행한 결과, **12턴 만에 위키 작성 완료**. 소요 시간은 3분 54초',
          '표기를 정규화한 뒤 인용문 50건 중 43건이 원문과 일치. 나머지 7건은 원문의 여러 문장을 조합한 인용',
        ],
        source:
          'ai/docs/findings/2026-08-02-wiki-e2e-stability-test.md §2-3 · 2026-08-03-live-stack-verification.md §1',
      },
      {
        title: '한국어 검색의 색인·질의 방식 비교',
        layout: 'rows',
        problem: [
          'AI 작업용 검색에서 ‘연차’로 조사·어미가 붙은 ‘연차를’ 포함 문서를 찾지 못함',
        ],
        cause: [
          'SQLite FTS5의 공백 단위 색인은 ‘연차’와 ‘연차를’을 서로 다른 단어로 처리',
          '3글자 단위 색인도 ‘연차·이월’ 같은 두 글자 핵심어를 놓침',
        ],
        solution: [
          '합성 한국어 문서 100장·질의 40개로 색인·질의 조합 8가지를 비교',
          '2글자 분해·OR 질의를 채택하고, 색인과 검색어에 같은 전처리를 적용',
          '어절별 묶음 검색은 재현율이 0.60에서 0.57로 낮아져 채택하지 않음',
        ],
        result: [
          'SQLite 비교 실험에서 상위 5건 재현율 0.33→0.60',
          '검색 결과가 없는 질의는 40개 중 26개에서 7개로 감소',
          '색인·질의 전처리와 조사 결합어 검색을 검사하는 회귀 테스트 추가',
        ],
        source: 'ai/experiments/INDEX.md:313-356 · ai/experiments/corpus-ko/README.md · evaluate_sqlite.py · ai/tests/mcp/test_korean_search.py',
      },
    ],
    stack: ['Python', 'FastAPI', 'deepagents', 'MCP', 'Spring Boot', 'PostgreSQL', 'React', 'Jenkins', 'Docker', 'LangSmith'],
    imagePages: [
      {
        src: '/portfolio/ajt-architecture.png',
        vector: {
          src: '/portfolio/diagrams/ajt-architecture.html',
          fullPage: true,
        },
        caption: '시스템 아키텍처',
        isArchitecture: true,
      },
      {
        src: '/portfolio/ajt-verification-path.png',
        vector: {
          src: '/portfolio/diagrams/ajt-verification-path.html',
          fullPage: true,
        },
        caption: '챗봇 답변의 출처와 열람 권한',
      },
    ],
  },
  {
    name: 'AI 기반 홈서버 장애 관제',
    overviewLayout: 'rows',
    subtitle: '메트릭·로그를 스스로 조회하는 관제 에이전트',
    period: '2025.11 ~ 운영 중',
    team: '1인 개인 프로젝트',
    role: '풀스택 · DevOps',
    repo: 'github.com/YonghoBae/monitoring-agent',
    summary:
      '1인 프로젝트로 전 구성 요소 직접 구축. 컨테이너 27종이 함께 도는 실제 운영 환경에서 동작.',
    oneLiner:
      '홈서버에 장애 알림이 뜨면 에이전트가 관측 데이터를 스스로 조회해 원인을 분석하고, 위험한 조치는 Discord 승인을 거쳐 실행하는 1차 대응 시스템',
    features: [
      {
        name: '자율 알람 분석',
        detail:
          '웹훅을 받으면 Prometheus 메트릭·Loki 로그·과거 사례(RAG)를 스스로 조회해 원인과 조치를 분석',
      },
      {
        name: 'ChatOps',
        detail:
          '분석 결과를 Discord로 보내고, 운영자의 추가 질문에 대화 맥락을 유지한 채 응답',
      },
      {
        name: '승인 워크플로',
        detail:
          'Playbook의 AUTO 조치만 자동 실행하고, 승인 대상은 Discord 확인 후 실행',
      },
      {
        name: '과거 사례 학습',
        detail:
          '운영자가 남긴 해결 방법과 오탐 표시를 임베딩해 두고 유사 알람에서 먼저 참조',
      },
      {
        name: '품질 자동 채점',
        detail:
          '매 분석 후 별도 Judge LLM이 응답 품질을 4개 차원으로 채점해 적재',
      },
    ],
    purpose: [
      '알림 수신 → 접속 → 메트릭·로그 확인 → 과거 사례 기억 → 조치를 전부 수동으로 거쳐야 함',
      '문제는 둘 — 자고 있거나 자리를 비우면 알림을 놓치고, 단계마다 도구를 바꿔가며 작업해야 함',
    ],
    purposeSource: 'monitoring-agent `docs/01-프로젝트-개요.md` 「배경 및 문제 인식」',
    teamMakeup: [
      '2025.11 ~ 운영 중 · 1인 개인 프로젝트',
      '풀스택 · DevOps — 에이전트·평가 하네스·인프라 전 구성 요소 직접 구축',
      '실행 환경(온프레미스 홈서버) 자체도 본인이 구축·운영',
    ],
    contribution: [
      '**장애 분석·재조사 루프**를 Spring AI ReAct(Gemini 2.5-flash)와 Reflection으로 구현',
      'Alertmanager 웹훅 수신부터 알람 유효성 재검증까지 처리하는 파이프라인 구축',
      '에이전트가 Prometheus 메트릭과 Loki 로그를 직접 조회하는 도구 구현',
      'PGVector에 과거 사례를 적재하고 Ollama all-minilm 로컬 임베딩으로 RAG 검색 구성',
      'Discord 봇(JDA)과 **실행 계층** 연동. Playbook의 AUTO 조치만 자동 실행하고 승인 대상은 확인 후 실행',
      'G-Eval 방식 Judge의 4차원 채점과 장애 시나리오 38종의 **프롬프트 A/B 평가** 구성',
      '홈서버 컨테이너 27종 운영과 Nginx·HTTPS 구성, Docker 멀티스테이지·GitHub Actions 배포 구축',
    ],
    techChoices: [
      {
        name: 'Spring AI',
        why: '`@Tool` 어노테이션으로 등록하면 `ChatClient`가 호출·결과 반환 루프를 처리 — REST 직접 호출은 그 루프를 손으로 짜야 함 (LangChain4j는 Spring 통합이 별도 모듈)',
      },
      {
        name: 'ReAct 패턴',
        why: '장애 원인은 실시간 메트릭·로그에 있는데 단순 호출은 닿지 못함 — CoT는 추론만 개선되고 데이터 부재는 그대로',
      },
      {
        name: 'PGVector',
        why: '쓰던 PostgreSQL에 확장만 추가 — 해결 기록과 임베딩이 같은 트랜잭션에 들어감 (Pinecone·Chroma는 서비스가 하나 늚)',
      },
      {
        name: 'Gemini 2.5-flash',
        why: '알람마다 메트릭·로그를 컨텍스트에 실어 토큰 사용량이 빠르게 늚 — GPT-4o·Claude 대비 입력 단가가 낮아 개인 운영 부담이 없음',
      },
      {
        name: 'Java 21',
        why: 'Spring AI 1.1.0 일부 기능이 21에서만 동작 · Virtual Thread로 조회 대기 개선 — 올리는 비용이 설정 3줄이라 감수',
      },
    ],
    problems: [
      {
        title: '조사하지 않고 되묻던 에이전트를 자율 분석으로',
        layout: 'rows',
        problem: [
          '"서버 상태 어때?"에 조사하지 않고 서버 종류·알람 유무·추가 정보를 되물음',
          'verify_alert·query_prometheus로 조회할 수 있는 정보를 사람에게 묻고 있었음',
        ],
        cause: [
          '불확실할 때 질문하는 응답을 선호하는 모델의 성향을 원인으로 판단',
          '기존 프롬프트의 「근거가 불충분하면 질문해서 보완해」가 그 편향을 오히려 강화',
          '역할과 수행할 일을 명시하지 않아 기본 대화 상대처럼 동작',
        ],
        solution: [
          'OpenAI 가이드의 Tool-Over-Ask를 검토해, 묻기 전에 도구로 조회하도록 지시',
          "역할을 '1차 대응자'로 정의하고 조회를 우선하도록 지시. 관측값 2~3개가 일치하면 결론을 내도록 종료 기준 명시",
        ],
        result: [
          '같은 질문에 되묻지 않고 verify_alert·query_prometheus를 먼저 호출한 뒤 답함',
          'CPU 12% · 메모리 58% · 디스크 43% 처럼 수집한 근거를 붙여 판정',
          '프롬프트 변경의 효과는 이후 감이 아니라 평가 하네스로 판본 간 비교 (다음 장)',
        ],
        source: 'docs/04-프롬프트-엔지니어링.md',
      },
      {
        title: '동일 조건 평가로 프롬프트 저하를 확인하고 운영 기본값 복원',
        layout: 'rows',
        problem: [
          '분석 결과가 자연스러운 문장인지만으로는 품질을 판단할 수 없음',
          '개선안 v2를 운영에 적용했지만 기존 v1보다 나은지 같은 조건에서 비교하지 못했음',
        ],
        cause: [
          '근거 사용 여부·도구 사용 적절성·실행 가능성·안전 범위 준수를 각각 볼 기준이 없었음',
          '재현 가능한 입력이 없어 같은 조건으로 다시 돌릴 수도 없었음',
        ],
        solution: [
          '고정 관측 데이터와 장애 시나리오 38종에 정답·금지 행동·최소 점수를 YAML로 정의',
          '자기 채점 편향을 줄이기 위해 Judge를 별도 모델로 분리하고 temperature 0으로 고정',
          '결론 없이 조사 계획만 말한 응답을 실패로 처리하도록 채점 기준 보정',
          '두 판본을 시나리오별 3회씩 총 228건 단위로 비교. 인프라 실패는 재시도 후 통계에서 제외',
          '블라인드 사람 채점 시트도 출력하도록 구성했으나 실제 사람 채점은 미실시',
        ],
        result: [
          '보정한 채점 기준에서 통과율 **v1 66% · v2 11%**로 운영 중이던 v2의 성능 저하 확인',
          '후속 v3는 v1과 통과율이 비슷했지만(65%·64%), 도구 호출은 22% 증가',
          '통과율과 호출 비용을 근거로 **v1을 운영 기본값으로 복원**하고 v3 채택 보류',
        ],
        source: 'docs/EVAL.md · commits 8a5bc16, c87d322 · 07-interview-prep.md 「홈서버 관제 — 프롬프트」의 서버 평가 요약 대조 기록',
      },
    ],
    stack: ['Java 21', 'Spring Boot', 'Spring AI', 'PGVector', 'Prometheus', 'Loki', 'Grafana', 'Docker', 'GitHub Actions'],
    imagePages: [
      {
        src: '/portfolio/monitoring-architecture.png',
        vector: {
          src: '/portfolio/diagrams/monitoring-architecture.html',
          fullPage: true,
        },
        caption: '시스템 아키텍처',
        isArchitecture: true,
      },
      {
        src: '/portfolio/monitoring-agent-pipeline.png',
        vector: {
          src: '/portfolio/diagrams/monitoring-agent-pipeline.html',
          fullPage: true,
        },
        caption: '장애 분석 파이프라인 상세',
        note: 'ReAct 루프가 도구를 골라 원인을 좁힌다',
      },
      {
        src: '/portfolio/homeserver-infrastructure.png',
        vector: {
          src: '/portfolio/diagrams/homeserver-infrastructure.html',
          fullPage: true,
        },
        caption: '실행 환경: 온프레미스 홈서버 인프라',
        note: '컨테이너 27종 상시 가동 · 수집기 CPU 41.7% → 1~2%',
      },
    ],
  },
  {
    name: 'AgentHub',
    overviewLayout: 'rows',
    subtitle: 'GitHub 저장소 분석 에이전트',
    period: '2026.05 ~ 2026.07',
    team: 'SSAFY 팀 프로젝트 · 2인',
    role: '분석 에이전트 단독',
    repo: 'github.com/finalyongoh/agenttrace',
    summary:
      '분석·요약 에이전트 설계와 구현 전부, 산출물 문서 11종과 검토 하네스, 저장소 수집 배치·분석 연동 담당.',
    oneLiner:
      '개인 개발자가 빠르게 변하는 AI Agent 생태계를 따라갈 수 있도록, GitHub 오픈소스를 수집·분석하고 AI 분석 결과와 커뮤니티 신호를 함께 주는 기술 탐색 서비스',
    features: [
      {
        name: '저장소 수집',
        detail:
          'Agent·MCP·Skill·Eval 관련 GitHub 저장소를 지속적으로 모으고 주간 스타 증가폭 등으로 정렬',
      },
      {
        name: '근거 분석',
        detail:
          'README의 주장과 실제 구현 근거를 구분해 8개 영역으로 분석하고, 주장마다 파일 경로와 행 범위를 붙임',
      },
      {
        name: '팔로우업 가이드',
        detail:
          '어디부터 봐야 하는지 안내 · Agent Engineering 관점의 유형·구현 신호·위험 신호를 요약',
      },
      {
        name: '커뮤니티 신호',
        detail:
          '북마크·읽음·댓글·사용 후기를 AI 분석 결과와 분리해 제공 · 근거 보완 제안과 오류 제보도 접수',
      },
    ],
    purpose: [
      '기존 Trending·star 탐색은 인기만 보여줄 뿐 Agent 관점에서 왜 중요한지를 설명하지 않음',
      'README의 주장과 실제 구현 근거를 구분하지 않고, MCP·Skill·Tool-use·Eval·Risk 같은 분석 축도 없음',
      '→ 인기 순위가 아니라 «무엇부터 팔로우업할지»를 근거와 함께 알려주는 것이 목표',
    ],
    purposeSource: 'AgentHub 시스템정의서 「2. 배경과 문제 정의」',
    teamMakeup: [
      '2026.05 ~ 07 (약 6주, 아이디어 선정 후 구현 5주) · SSAFY 1학기 최종 프로젝트',
      '2인 팀 · 분석 에이전트(AgentTrace)는 본인 단독',
      '산출물 문서 11종과 검토 하네스, 저장소 수집 배치·분석 연동도 본인',
    ],
    contribution: [
      'LangGraph **10단계 분석 파이프라인**을 구성하고 단계별 상태와 중단 분기 정의',
      'tree-sitter로 함수·클래스를 추출하고 Personalized PageRank 중요도 계산을 NetworkX 없이 구현',
      '파일 경로·행 범위·원문 해시를 대조해 주장별 근거를 검증하는 계층 구현',
      'PostgreSQL FOR UPDATE SKIP LOCKED로 **작업 큐**를 구성하고 결과 캐시와 동일 요청 중복 제어',
      '외부 서비스·GitHub API 이중 경로의 Spring Batch 수집과 비동기 분석 트리거·콜백 연동',
      '산출물 문서 11종 작성과 **검토 하네스 구축**. JSON 스키마 5종과 판본을 관리하는 정책 파일로 검토 구성',
      '전체 아키텍처 설계와 팀 기술 의사결정 주도',
    ],
    techChoices: [
      {
        name: 'LangGraph',
        why: '분석이 여러 단계로 나뉘고 단계마다 LLM 호출이 끼어 중간 실패가 잦음 — 함수로 이으면 상태와 중단 처리를 단계마다 넣어야 해 그래프 정의에 맡김',
      },
      {
        name: 'tree-sitter + PageRank',
        why: '파일 300개를 그냥 잘라 넣으면 중요한 정의가 잘림 — tree-sitter로 함수·클래스를 뽑고 Personalized PageRank로 중요도를 매겨 추림 (Aider 조사 후 채택)',
      },
      {
        name: 'PostgreSQL 단독',
        why: '2인 5주에 Redis·RabbitMQ를 얹으면 운영할 컴포넌트가 늘어남 — 큐에 필요한 건 «중복 없이 하나씩»뿐이라 `SKIP LOCKED`로 충분',
      },
      {
        name: 'Spring Boot',
        why: '인증·조회·배치까지 분석과 같은 파이썬에 두면 에이전트와 데이터 경계가 흐려짐 — 자바로 갈라 재시작·청크 커밋이 든 Spring Batch를 그대로 씀',
      },
    ],
    problems: [
      {
        title: '모든 결과가 대체 문구였던 파이프라인을 실제로 동작하게',
        layout: 'rows',
        problem: [
          '저장소 2곳의 분석이 완료로 끝나지만 8개 영역 문구와 보고서 11개 섹션이 전부 같음',
          '근거 식별자는 모두 fallback-ref-*이고, 모델은 한 번도 호출되지 않았음',
        ],
        cause: [
          '저장소 구조를 전달하는 입력이 어느 단계에서도 채워지지 않아 빈 구조 지도로 분석 시작',
          '에이전트가 파일을 하나씩 탐색하다 128K 한도를 넘겨 호출 실패',
          '입력에 package.json 같은 설정 파일만 포함되고 소스 코드는 누락',
        ],
        solution: [
          '구조를 넘기는 자리를 채우고, 설정 파일은 최대 3건까지만 싣도록 소스와 분리',
          '개별 파일 탐색을 중요도 순으로 고른 파일을 미리 실어 한 번에 호출하는 방식으로 변경',
          '도구 결과 상한 축소(파일 읽기 20,000 → 8,000자), 호출량 초과 시 20·40·60초 재시도',
          '대체 경로는 남기되 확인됨 상태를 가질 수 없게 테스트로 고정',
        ],
        result: [
          '저장소 2곳 모두 확인된 영역 **0/8 → 5/8 · 8/8**',
          '전부 자리표시자였던 근거 참조 12건이 실제 참조 **16건 · 17건**으로',
          '보고서 본문 약 1,500자 → **7,532자 · 6,086자**',
          '실행 시간은 170초에서 75초·165초로 변화. 기존 실행은 모델 호출이 없는 대체 결과였음',
        ],
        source: 'agenttrace/docs/analysis_pipeline_improvements.md',
      },
      {
        title: '2인 5주를 감당하려고 문서 검토를 도구로 돌림',
        layout: 'rows',
        problem: [
          '2인이 5주에 끝내야 하는데 산출물 문서가 11종',
          '문서와 코드가 어긋난 채로 개발하면 되돌리는 비용이 더 큼',
        ],
        cause: [
          '사람이 매번 읽어 검토하면 볼 때마다 지적이 달라지고 무엇을 봤는지도 안 남음',
          '기준 없이 «잘 썼나»를 묻는 검토는 재현되지 않음',
        ],
        solution: [
          '검토 → 수정안 → 재검 → 사람 결정을 JSON 스키마 5종으로 규정',
          '평가 기준을 코드에서 떼어내 판본 붙은 정책 파일로 분리 — 최종 11판',
          '실행마다 기준·프롬프트 판본의 SHA-256을 manifest에 기록해 같은 판정을 다시 만들 수 있게',
          '설계 문서의 영역·섹션 수를 코드 상수와 대조하는 테스트로 불일치 확인',
        ],
        result: [
          '**실행 15회**의 입력·기준·지적·사람 결정이 전부 남아 판정 근거를 되짚을 수 있음',
          '기준을 11판까지 고치며 같은 문서를 재검토하고 판정 변화와 기준 변경 이력을 함께 추적',
        ],
        source: '_run/docs/harness/ (runs · policies · schemas)',
      },
    ],
    stack: ['Python', 'LangGraph', 'LangChain', 'FastAPI', 'tree-sitter', 'BM25', 'PostgreSQL', 'Java 21', 'Spring Boot', 'Spring Batch', 'JPA'],
    imagePages: [
      {
        src: '/portfolio/agenthub-analysis-pipeline.png',
        vector: {
          src: '/portfolio/diagrams/agenthub-analysis-pipeline.html',
          fullPage: true,
        },
        caption: '저장소 분석 파이프라인 (1/2)',
        note: '진한 테두리 = 본인 담당 · 초록 = 정상 통과 · 붉은색 = 중단 · 점선 = 대체 경로',
        isArchitecture: true,
      },
      {
        src: '/portfolio/agenthub-evidence-verification.png',
        vector: {
          src: '/portfolio/diagrams/agenthub-evidence-verification.html',
          fullPage: true,
        },
        caption: '근거 판정 경로 (2/2)',
        note: '모델은 위치만 말하고 판정은 코드가 합니다 — 확인됨 / 부분 확인 / 미확인 / 차단',
        isArchitecture: true,
      },
    ],
  },
  {
    name: 'Leafy',
    overviewLayout: 'rows',
    subtitle: 'AI 정서 케어 · AR 멀티플레이',
    period: '2024.09 ~ 2025.12',
    team: '3인',
    role: '팀장 · 백엔드·AI·AR',
    repo: 'github.com/InnerEcho/API',
    summary:
      '팀장으로 백엔드·AI 파이프라인·AR/실시간 클라이언트를 담당하고 배포 자동화를 구축.',
    oneLiner:
      '1인 가구가 AR 반려식물과 대화하며 감정을 나누고, AI가 그 기록을 정리해 돌려주는 정서 교감 앱',
    features: [
      {
        name: 'AR 반려식물',
        detail:
          '평면과 앵커에 화분을 배치하고 터치·제스처·음성으로 상호작용 · 표정이 실시간 변화',
      },
      {
        name: '감정 분석과 원인 추론',
        detail:
          '감정 분류·강도에 더해 대화 맥락·과거 로그·행동 데이터로 «왜 그런 감정인지»를 근거와 함께 제시',
      },
      {
        name: '개인화 미션',
        detail:
          '온보딩 설문·대화 로그·행동 패턴으로 미션을 생성하고 완료율에 따라 난이도와 빈도를 조절',
      },
      {
        name: '성장 일지 자동 기록',
        detail:
          '물주기·대화·미션·AR 상호작용을 타임스탬프와 함께 기록해 일별 타임라인으로 보여줌',
      },
      {
        name: '커뮤니티',
        detail:
          '식물 사진·감정 일지·미션 성과를 공유하고, 친구를 AR 공간에 초대해 공동 미션을 수행',
      },
    ],
    purpose: [
      '1인 가구의 우울증 문제를 다루기 위한 HCI 프로젝트 — 정서적 상호작용이 긍정적 경험을 만드는 과정을 연구하고 구현',
      '단순 챗봇을 넘어 AR 반려식물·미션 구조·식물 캐릭터를 결합',
      '→ 사용자가 자신의 감정을 외부로 투사(Externalization)하고 상호작용에 몰입할 수 있는 환경',
    ],
    purposeSource: 'Leafy API readme 「Project Overview (HCI Perspective)」',
    teamMakeup: [
      '2024.09 ~ 2025.12 · 충북대 산학프로젝트 3인 (InnerEcho), 지도교수 면담 4회',
      '본인(팀장) — 회의 총괄과 일정 조율, API 개발·테스팅, AR/3D',
      '팀원 — UI 디자인과 AI 기능 / 문서 작성과 DB 설계·데이터 처리',
    ],
    contribution: [
      'LangChain.js 대화 파이프라인에서 **응답 생성과 안전 검토**(SafetyModerator)의 역할 분리',
      'Redis의 최근 대화 원문 200개와 Upstash Vector 의미 검색 상위 20건을 결합한 **기억 계층 구현**',
      'Socket.IO WebSocket 서버의 입장 시 **상태 동기화와 Heartbeat** 구현',
      'React Native·ViroReact 반려식물 화면과 OpenAI Realtime API(WebRTC) 음성 기능 구현',
      'Docker·GitHub Actions 배포 자동화 구축, Swagger API 명세와 팀 문서 저장소 운영',
      '3인 팀의 팀장으로 주 1회 정기 회의를 진행하며 일정과 개발 방향 조율',
    ],
    techChoices: [
      {
        name: 'Redis + Upstash Vector',
        why: 'Redis만 쓰면 오래된 대화를 버려야 하고 벡터 DB만 쓰면 방금 한 말도 검색에 맡기게 됨 — 최근 대화는 Redis에서 순서대로, 그 이전은 벡터 검색으로 나눔',
      },
      {
        name: 'LangChain.js',
        why: '모델 호출·프롬프트 템플릿·체인 조합을 직접 만들면 용도별 체인을 늘릴 때마다 같은 배선을 반복해야 함 — 체인 추상화를 가져다 쓰고 뒤에 안전 검토 체인을 덧붙일 여지를 둠',
      },
    ],
    problems: [
      {
        title: '대화가 길어져도 토큰이 선형으로만 늘게 함',
        layout: 'rows',
        problem: [
          '정서 케어 대화는 길수록 맥락이 중요한데, 다 실으면 누적 토큰이 제곱으로 늘어남',
          '오래된 대화를 그냥 버리면 의미적으로 필요한 내용이 유실됨',
        ],
        cause: [
          '토큰 비용 상한과 검색 유실 방지는 한 가지 저장소만으로는 동시에 만족할 수 없음',
        ],
        solution: [
          '최근 대화 200개는 Redis에 원문 그대로 두고 항상 실음',
          '그 이전은 질문과 의미가 가까운 상위 20건만 벡터 검색으로 꺼내 실음',
        ],
        result: [
          '턴당 들어가는 양이 상수로 고정돼 누적 토큰 복잡도가 **O(N²) → O(N)**',
          '한계 — 절감률을 수치로 재두지 않음. 구조상 이득은 코드로 확인되지만 실측 기록이 없음',
        ],
        source: 'API/readme.md 「Memory Hierarchy」',
      },
      {
        title: '응답 생성과 안전 검토의 역할 분리',
        layout: 'rows',
        problem: [
          '정서 케어 대화에서 사용자에게 부적절하거나 위험한 조언이 전달될 가능성',
          '공감·조언·안전 판단을 한 프롬프트에 다 얹으니 무엇 때문에 답이 이상해졌는지 짚을 수 없었음',
        ],
        cause: [
          '공감·조언 생성과 위험 판단을 한 호출에서 처리해 각 역할의 결과를 분리해 보기 어려움',
        ],
        solution: [
          '응답 생성 에이전트와 SafetyModerator를 분리하고 사용자 메시지와 초안을 검토 입력으로 전달',
          '검토 프롬프트에 위험 신호·금지 표현·대응 원칙과 JSON 출력 형식 명시',
        ],
        result: [
          '생성 뒤 별도 검토 결과를 받아 **최종 응답을 반환하는 처리 경로** 구현',
          '검토 오류·파싱 실패 시 초안을 반환하는 경로가 남아 있어, 실패 시 응답 처리는 보완 필요',
          '분리 전후 안전성·지연 시간의 정량 비교 기록은 없음',
        ],
        source: 'API/src/services/chat/SafetyModerator.ts:123-166 · ChatService.ts:76-93 · API/readme.md 「Technical Deep Dive」 3',
      },
    ],
    stack: ['Node.js', 'TypeScript', 'LangChain.js', 'MySQL', 'Redis', 'Upstash Vector', 'Socket.IO', 'React Native', 'ViroReact', 'Docker', 'Nginx', 'GitHub Actions'],
    imagePages: [
      {
        src: '/portfolio/leafy-architecture.png',
        vector: {
          src: '/portfolio/diagrams/leafy-architecture.html',
          fullPage: true,
        },
        caption: '전체 시스템 아키텍처',
        isArchitecture: true,
        note: 'AR 클라이언트 · 실시간 동기화 · AI 파이프라인',
      },
      {
        src: '/portfolio/leafy-ai-pipeline.png',
        vector: {
          src: '/portfolio/diagrams/leafy-ai-pipeline.html',
          fullPage: true,
        },
        caption: 'AI 대화 파이프라인 상세',
        note: '하이브리드 메모리 + 생성·검토 분리 Reflection',
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// p6 — 스킬 / 학력 / 자격
// ----------------------------------------------------------------------------
// 노션 Skiis DB의 Level은 ★★★★☆ · ★★★☆☆ 두 단계만 실제로 쓰이고 있어
// 범례도 그 두 단계만 표기합니다.
/**
 * 등급의 뜻. 페이지 맨 위 범례에만 두면 행을 읽을 때 왜 그 점수인지 알 수 없으므로,
 * `short`를 각 기술 행에 함께 인쇄하고 근거 문장이 그 등급의 증거가 되게 씁니다.
 */
export const SKILL_LEVELS: Record<number, { short: string; text: string }> = {
  5: { short: '설계 주도', text: '설계와 트러블슈팅을 주도해봄' },
  4: { short: '구현·문제 해결', text: '직접 구현하고 문제의 원인을 찾아 수정' },
  3: { short: '프로젝트 적용', text: '프로젝트에서 사용' },
};

/** note = 노션 Skiis DB의 Details를 한 줄로 압축한 근거. */
export type Skill = { name: string; level: number; note: string };

export const SKILL_GROUPS: { category: string; skills: Skill[] }[] = [
  {
    category: 'Backend',
    skills: [
      {
        name: 'Spring Boot',
        level: 4,
        note: '팩토리 패턴으로 도구 인스턴스 분리 — 다중 알람 동시 분석 시 싱글톤 Bean 충돌 제거',
      },
      {
        name: 'Python · FastAPI',
        level: 4,
        note: 'AgentTrace·LLM Wiki AI 서버의 런타임과 도구 계층 · 근거를 원문과 대조하는 검증 계층',
      },
      {
        name: 'Java',
        level: 4,
        note: '관제·AJT·AgentHub 백엔드 전부 Java·Spring · 원시값을 객체로 포장해 생성 시점에 검증',
      },
      {
        name: 'Node.js · TypeScript',
        level: 3,
        note: 'Leafy API — 독립 I/O를 Promise.all로 병렬화, 대화 분석·저장은 Fire-and-Forget',
      },
      {
        name: 'Socket.IO · WebSocket',
        level: 3,
        note: '간헐 단절을 프로토콜·인프라·앱 3계층으로 분해 · 30초 Heartbeat + 입장 시 상태 snapshot',
      },
      {
        name: 'pytest · JUnit5 · Vitest',
        level: 3,
        note: '설계 문서를 파싱해 코드 상수와 대조하는 테스트 · 관제 핵심 로직 단위 테스트 15종',
      },
    ],
  },
  {
    category: 'AI / Agent',
    skills: [
      {
        name: 'Spring AI',
        level: 4,
        note: '관제의 ReAct 루프·오케스트레이터 직접 구현 · 에이전트와 채점 모델을 설정으로 분리',
      },
      {
        name: 'LangGraph · LangChain',
        level: 4,
        note: 'AgentTrace 10단계 파이프라인은 LangGraph, Leafy 멀티 에이전트는 LangChain.js',
      },
      {
        name: 'ReAct · Tool Calling',
        level: 4,
        note: '도구 자유도를 언제 줄일지 — 관제는 회귀로 롤백, AgentTrace는 단일 호출로 되돌림',
      },
      {
        name: 'MCP · deepagents',
        level: 3,
        note: '오픈소스의 개인 vault 권한 모델을 사내 부서 권한 모델로 교체 + Spring 연동 계층 신규',
      },
      {
        name: 'LLM 평가',
        level: 3,
        note: 'G-Eval 4차원 평가 하네스 · 38종 시나리오의 판본 비교로 운영 중 v2의 저하를 확인하고 v1으로 복원',
      },
    ],
  },
  {
    category: 'Data / Search',
    skills: [
      {
        name: 'PostgreSQL · pgvector',
        level: 3,
        note: '브로커 없이 Postgres 단독 작업 큐(SKIP LOCKED) · 관제 RAG의 벡터 검색 저장소',
      },
      {
        name: 'Redis',
        level: 3,
        note: '최근 200개는 Redis, 그 이전은 벡터 상위 20건 — 누적 토큰 O(N²) → O(N)',
      },
      {
        name: 'BM25 · n-gram 색인',
        level: 3,
        note: '공백 분리 색인을 2글자 n-gram으로 교체 — 상위 5건 재현율 0.33 → 0.60',
      },
      {
        name: 'tree-sitter',
        level: 3,
        note: '4개 언어 AST 파싱 + Personalized PageRank로 구조 지도 · 그래프 라이브러리 없이 직접',
      },
      {
        name: '문서 파싱 · OCR',
        level: 3,
        note: 'PDF·DOCX·CSV·XLSX 단일 진입점 · 스캔 문서는 비전 OCR 분기, 무료 티어로 전환',
      },
    ],
  },
  {
    category: 'Infra / Observability',
    skills: [
      {
        name: 'Docker',
        level: 4,
        note: 'BuildKit 캐시로 재빌드 83초 → 1.2초 · Alpine 런타임으로 이미지 728MB → 323MB',
      },
      {
        name: 'Prometheus · Loki · Grafana',
        level: 3,
        note: '컨테이너 27종 관제 · 수집 주기 조정과 미사용 메트릭 7종 비활성화로 CPU 41.7% → 1~2%',
      },
      {
        name: 'GitHub Actions · Jenkins',
        level: 3,
        note: '홈서버 배포 자동화 · Leafy 파이프라인 실행 34건 중앙값 1.5분',
      },
      {
        name: 'Nginx',
        level: 3,
        note: '리버스 프록시로 서브도메인 라우팅·HTTPS · Upgrade 헤더 누락과 유휴 타임아웃 해결',
      },
    ],
  },
];

/** 범례에 인쇄할 등급 — 실제로 쓰인 것만, 높은 쪽부터. */
export const SKILL_LEVEL_LEGEND = [
  ...new Set(SKILL_GROUPS.flatMap((g) => g.skills.map((s) => s.level))),
].sort((a, b) => b - a);

export const SKILLS_FOOTNOTE =
  '필요한 만큼 구현해본 것: React(위키 참조 그래프 뷰어 단독) · React Native · ViroReact · WebRTC · STT · TTS · MySQL';

/**
 * 코딩 에이전트 운용 방식. 전부 본인 저장소의 실제 규칙 파일에서 가져온 것이고,
 * 파일 경로를 근거로 함께 적습니다 — 여기에 검증할 수 없는 문구를 넣지 않습니다.
 */
export const AI_PRACTICE: {
  title: string;
  /**
   * 무엇을 했고 왜 필요한지, 처음 보는 사람 기준으로 두 문장. 아래 항목은
   * 한 줄에 한 가지만 적습니다 — 한 줄에 사실이 두 개 들어가면 안 읽힙니다.
   */
  why: string;
  points: string[];
}[] = [
  {
    title: '하네스 엔지니어링',
    why: 'AI에게 문서 검토를 맡기고, 그 과정을 사람이 다시 볼 수 있게 도구를 만들었습니다. 그냥 맡기면 볼 때마다 지적이 달라집니다.',
    points: [
      '넣은 문서와 채점 기준, AI의 지적, 사람의 결정을 함께 저장',
      '같은 문서를 같은 기준으로 다시 돌려 결과가 달라졌는지 확인',
      'AI가 바로 고쳐도 되는 것과 사람 승인이 필요한 것을 분리',
      '코드 2,000줄 · 테스트 3,300줄 · 실제 실행 기록 15건',
    ],
  },
  {
    title: '컨텍스트창 관리',
    why: '모델에게 무엇을 볼지 정해서 넘깁니다. 코드를 다 넣으면 정작 필요한 내용이 밀려 나갑니다.',
    points: [
      '파일을 통째로 넣지 않고 검색해서 필요한 부분만 적재',
      '고칠 때도 파일 전체를 다시 쓰지 않고 바뀌는 곳만 교체',
      '같은 내용을 여러 문서에 적지 않고 한 곳에만 유지',
    ],
  },
  {
    title: '에이전트 지침',
    why: '저장소마다 AI가 지켜야 할 규칙을 문서로 적어 둡니다. 그냥 맡기면 시키지 않은 파일까지 고쳐 놓습니다.',
    points: [
      '내가 맡은 폴더 밖은 무엇을 어떻게 바꿀지 먼저 보고하게 함',
      '여러 사람이 함께 쓰는 DB 컬럼·API 필드는 사람이 확인',
      '한 번에 시키는 일은 함수 하나 정도 크기로 분할',
    ],
  },
  {
    title: '스킬 · 플러그인',
    why: '자주 하는 작업은 순서째로 묶어 둡니다. 매번 말로 설명하면 순서가 조금씩 달라집니다.',
    points: [
      '위 검토 도구를 쓰는 순서를 묶어 늘 같은 순서로 실행',
      '손글씨 노트 사진을 데이터와 웹페이지로 바꾸는 작업도 묶음',
    ],
  },
];

export const EDUCATION = {
  school: '충북대학교 소프트웨어학과',
  note: '2026.02 졸업',
  extra: [
    {
      title: '삼성청년SW·AI아카데미(SSAFY) Java 트랙',
      detail: '1학기 이수(2026.01.07 ~ 06.26), 2학기 진행 중',
    },
    {
      // 근로계약이 아니라 교육부 고시 기반 현장실습이라 경력이 아니라 이 자리에 둡니다
      // (협약서 제2조 9항: 별도의 근로계약서를 체결하지 않는다).
      // 「QA」·「요구분석 담당」으로 쓰지 않습니다 — 실제로 한 것은 사용자 관점의 결함 목록화입니다.
      title: '㈜케이아이에스 현장실습 · 2024.06~07',
      detail: '교육용 퀴즈 맵을 제작하고, 제작 도구에서 발견한 결함을 요구사항 정의서로 정리',
      link: { label: '점프맵 체험 영상(월용)', href: 'https://www.youtube.com/watch?v=58VlSx5oN4A&t=1s' },
    },
    {
      title: '충북대 SW중심대학사업단 SW개발자과정 몰입교육 수료',
      detail:
        'Full Stack AI 과정(2024.07.22 ~ 08.26). 5주간 하루 8시간 대면 수업으로 Node.js, Express, Next.js, LangChain, RAG 실습',
    },
  ],
};

export const CERTIFICATIONS = [
  { name: '정보처리기사', issuer: '한국산업인력공단', date: '2025.09' },
  { name: 'SQLD', issuer: '한국데이터산업진흥원', date: '2025.06' },
];

export const PORTFOLIO_CREDENTIALS = [
  ...CERTIFICATIONS,
  { name: '교과기반 프로젝트 영어 발표회 장려상', issuer: '충북대학교 SW중심대학사업단', date: '2024.12' },
];
