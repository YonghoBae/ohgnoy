import type { DeckProject } from './data';

export const searchLoop: DeckProject['problems'][number] = {
  title: '검색 결과를 재조회해 원인을 좁히고 위키 작성으로 넘어가는 종료 조건 수정',
  layout: 'rows',
  problem: ['문서 한 건을 반영하며 검색을 37번 수행했지만 위키 작성·수정 없이 40턴 상한에서 중단'],
  cause: [
    '당시 질의 33개를 같은 MySQL 색인에서 재조회. 출장·식비 질의 15개는 같은 위키를 1위로 반환',
    '조직개편 질의 7개는 모두 0건. 새로 만들 내용과 기존 위키에 추가할 내용 모두 검색만 반복',
  ],
  solution: [
    '검색 지침과 도구 응답을 함께 수정. 결과가 없으면 새 위키 작성, 같은 결과가 반복되면 재검색 종료',
    '검색 엔진을 유지하고, 조회한 결과를 바탕으로 생성·수정할 시점을 에이전트에 명시',
  ],
  result: [
    '같은 문서·같은 위키 상태에서 1회 재실행. 위키 작성·수정 0→3건, 실행 40→18턴',
    'SQLite 하네스는 기존 코드도 성공해 실서비스 실패를 재현하지 못함. MySQL 실기동 결과로 확인',
  ],
  source: 'S15P11B106 3eb3bb6 · ai/docs/findings/2026-08-06-search-loop-is-not-a-search-quality-problem.md',
};
