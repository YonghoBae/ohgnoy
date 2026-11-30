import type { DeckProject } from './data';

export const ketit: DeckProject = {
  name: 'KETIT',
  subtitle: '자동인하와 조건 기반 자동구매를 지원하는 티켓 거래 서비스',
  period: '2026.08 ~ 2026.09',
  team: '6인 팀',
  role: '공동 설계 · 백엔드 · 인프라',
  summary: '계정·결제 연동, 중단 결제 복구와 공연 수집, 배포 환경 구성',
  oneLiner: '판매자는 티켓과 가격 조건을 등록하고, 구매자는 직접 구매하거나 조건에 맞는 매물을 자동으로 구매하는 서비스',
  overview: {
    subtitle: '자동인하와 조건 기반 자동구매를 지원하는 티켓 거래 서비스',
    service: ['판매자는 티켓과 가격 조건을 등록하고, 구매자는 직접 구매하거나', '공연·회차·좌석·가격 조건에 맞는 매물을 자동으로 구매하는 서비스'],
    period: '2026.08 ~ 09',
    team: '6인 팀',
    contributions: ['전체 백엔드 공동 설계, 계정·결제수단·계좌 인증과 등록 카드 결제 개발', '중단 결제 정리·공연 수집 보완, 개발·운영 배포 구성 및 후속 트랜잭션 개선'],
    features: ['공연 탐색과 티켓 매물 등록', '수동 구매·자동인하·조건 기반 자동구매', '결제·티켓 전달·구매확정·판매자 정산'],
  },
  features: [
    { name: '티켓 거래', detail: '판매 등록부터 결제·전달·구매확정·판매자 정산까지 거래 상태 관리' },
    { name: '자동인하', detail: '시작 가격·하락 간격·최저가를 바탕으로 가격 계산' },
    { name: '조건 기반 자동구매', detail: '공연·회차·좌석·가격 조건과 매물을 대조해 결제 진행' },
    { name: '공연 수집', detail: 'KOPIS에서 새 공연을 수집하고 기존 공연 정보 갱신' },
  ],
  purpose: ['판매자의 가격 조정과 구매자의 반복 탐색을 자동인하·조건 기반 자동구매로 연결'],
  purposeSource: 'S15P21B105 요구사항·설계 문서 및 10월 30일 상세본',
  teamMakeup: ['SSAFY 특화 프로젝트 · 6인', '2026.08 ~ 09 개발, 11월 코드 검토와 후속 수정'],
  contribution: [
    '전체 백엔드 공동 설계와 계정·결제수단·1원 계좌 인증·등록 카드 결제 개발',
    '승인 전 중단된 수동 결제 정리와 공연 수집·갱신 흐름 보완',
    'Jenkins·Docker 배포 구성, 개발·운영 환경 분리',
    '11월 회고에서 자동구매 수정·연장 후 매칭의 트랜잭션 호출 위치 변경',
  ],
  showOwnershipPage: true,
  techChoices: [
    { name: 'Spring Boot · JPA', condition: '계정·결제·주문의 상태를 일관되게 변경', why: '업무별 서비스와 트랜잭션 경계 구성. 외부 카드 승인은 매물 선점 트랜잭션이 반환된 뒤 호출' },
    { name: 'MySQL · 조건부 갱신', condition: '수동 구매·자동구매가 같은 매물을 요청', why: '매물은 행 잠금 뒤 재검사, 자동구매 신청은 ACTIVE 조건부 UPDATE의 영향 행 수로 선점 판단' },
    { name: 'KOPIS API', condition: '호출 한도 안에서 등록 가능한 공연 확보', why: '목록의 공연 ID를 DB와 일괄 대조해 새 공연만 상세 조회. 기존 공연 갱신은 별도로 처리' },
    { name: 'Docker · Jenkins', condition: '개발·운영 환경에서 반복 배포', why: '애플리케이션과 DB의 설정·볼륨을 환경별로 구성하고 검사·배포 파이프라인 연결' },
  ],
  stack: ['Java 21', 'Spring Boot', 'JPA', 'MySQL', 'Docker', 'Jenkins'],
  imagePages: [],
  problems: [
    {
      title: '커밋 후 매칭을 시작해도 DB 연결이 반환되지 않는 문제 재현',
      layout: 'rows',
      problem: ['자동구매 조건 수정 후 afterCommit에서 매칭 시작. 두 요청이 각자 DB 연결을 잡은 채 추가 연결을 기다림'],
      cause: ['afterCommit은 커밋 뒤 실행되지만 연결 반납 전 호출. 매칭의 REQUIRES_NEW가 두 번째 연결을 요구'],
      solution: [
        '11월 코드 검토에서 수정·연장 진입점을 별도 서비스로 분리. 트랜잭션 메서드 반환 뒤 매칭 호출',
        'Spring 7.0.9·HikariCP·H2로 호출 위치만 비교. 연결 2개·요청 2개·연결 대기 500ms로 고정',
      ],
      result: [
        'afterCommit 내부는 연결 2개를 유지하며 **성공 0·대기 실패 2**, 메서드 반환 뒤에는 **성공 2·실패 0**',
        '연결 수명을 분리한 최소 재현 결과. 전체 KETIT·운영 MySQL의 처리량 개선 수치는 별도 측정 대상',
      ],
      source: 'bf8cbfb3 · Obsidian KETIT 2026-11-28 · AfterCommitPoolStudy.java · pool-study-result.json',
    },
    {
      title: '승인 전에 멈춘 등록 카드 결제가 매물과 다른 자동구매를 막는 문제 처리',
      layout: 'rows',
      problem: ['수동 결제 요청이 카드 승인 전에 중단되면 매물은 결제 대기로 남고, 같은 카드의 다른 자동구매도 대기'],
      cause: ['승인 요청 전후를 구별하지 않고 매물을 풀면, 이미 카드가 청구됐을 수 있는 결제까지 다시 판매할 위험'],
      solution: [
        '카드 승인 직전에 별도 트랜잭션으로 저장하는 멱등키를 기준으로 요청 발행 여부 구분',
        '2분이 지난 REQUESTED 중 자동구매가 아니고 이 키도 없는 건만, 현재 상태를 다시 검사한 뒤 해제',
      ],
      result: [
        '기존 통합 테스트에서 정리 후 매물이 AVAILABLE로 복귀. 결제사 주문 조회 0회, 같은 카드의 다른 자동구매 성공',
        '유예 시간 안·자동구매·이미 승인을 요청한 결제는 정리에서 제외. 이 결과의 범위는 등록 카드 승인 전 중단',
      ],
      source: 'e84c0cf2 · AutomaticPurchaseMatchingTest.releasesStalledHumanPaymentAndUnlocksTheCard · 2026-09-23 XML',
    },
    {
      title: '티켓 등록을 막던 공연 누락을 신규 수집과 기존 정보 갱신으로 나눠 처리',
      layout: 'rows',
      problem: ['가까운 기간만 수집해 미래 공연이 DB에서 누락. 판매 등록이 공연 기간을 검증하므로 해당 티켓도 등록 불가'],
      cause: ['새 공연을 채우는 작업과 기존 정보의 변경 확인이 같은 API 호출 예산을 사용'],
      solution: [
        '목록의 KOPIS 공연 ID를 DB와 일괄 대조. 기존 공연의 상세 조회를 생략해 새 공연 수집에 예산 우선 배정',
        '기존 공연은 종료 여부·시작일·마지막 갱신 시각으로 따로 선정. 공연별 저장으로 항목 실패의 영향 제한',
      ],
      result: [
        '기존 통합 테스트에서 기존·신규 공연을 하나씩 받자 **신규 공연만 상세 조회**, DB에는 두 공연 유지',
        '목록 2페이지가 실패해도 1·3페이지의 공연 두 건 저장. 실제 누락 복원 건수와 등록 성공률은 미측정',
      ],
      source: 'PerformanceSyncIntegrationTest · 2026-09-23 XML · 10월 30일 KOPIS 근거 정리',
    },
  ],
};
