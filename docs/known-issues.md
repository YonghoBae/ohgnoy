# Known Issues / Follow-ups

Things discovered while working on this codebase that are real but out of scope for whatever task surfaced them. Check this file before assuming a data source or file is production-ready.

## `/posts` and `/studys` both render Next.js blog-starter demo content, not real posts

`src/lib/api.ts` (`getAllPosts()`, `getPostBySlug()`) reads markdown files from `_posts/`. Those files (`hello-world.md`, `dynamic-routing.md`, `preview.md`, `test.md`) are leftover **Next.js blog-starter template demo content** — Lorem Ipsum excerpts, a fake author ("Tim Neutkens"), not the site owner's real content. This isn't an orphaned/unused function — it's actively imported by four pages: `src/app/posts/[slug]/page.tsx`, `src/app/studys/list/page.tsx`, and `src/app/studys/[slug]/page.tsx` (the last two both use it despite `/studys` being conceptually a separate "study notes" section from `/posts` — they currently show the same demo data).

**Do not** wire any new feature (a homepage "recent posts" panel, a search index, anything) to `getAllPosts()`/`_posts/` without first checking whether this has been fixed — as of this writing it hasn't. A real fix means either replacing `_posts/*.md` with real content, or pointing `/studys` at a different real source (the external Obsidian digital garden linked via `DIGITAL_GARDEN_URL`, or a backend API — `/studys/create` exists as a route, implying a real backend was intended for studys specifically).

## `/portfolio` (web) — what is still unsourced

`src/app/portfolio/data.ts` was brought in line with the deck (2026-09-29): the
same four projects in STAR prose, ★ ratings, education, certifications, email.
The two data files stay separate on purpose (deck is metric-tile-led, web is
narrative) — when the deck's facts change, update both.

Not yet reconciled: `WORK_EXPERIENCE` (the «Course Projects» cards — bootcamp
capstone and the HTCondor course) and `BLOG_POSTS` are the old copy and have no
counterpart in the deck. Claims like «5분 만에 … 완벽히 재현», «불일치 0건»
have no source in `docs/portfolio-sources.md`; confirm or cut them.

`EMAIL` in `src/lib/constants.ts` (`wolyong134@gmail.com`) is still different
from the portfolio's `dyddyd134@naver.com`. It feeds the home page and the
sidebar, not the portfolio, so it was left alone.

## AJT 조회·검증 경로 도판 2장이 덱에 없다

`llm-wiki/diagrams/query-path.html`(2110×1800)과 `verification-path.html`
(1430×1650)은 권한 적용 조회와 출처 검증 경로를 1/2·2/2로 나눠 그린 짝이다.
16:9 페이지에서 두 장 모두 라벨이 5~7pt로 떨어져 덱에서 빼 두었고, 미참조
사본은 `public/portfolio/diagrams/`에서 지웠다(vault에 원본이 있다).

AgentHub의 파이프라인·근거 판정 두 장처럼 슬라이드 비율(2360×~1450)로 다시
그리면 AJT에도 넣을 수 있다. 다만 AJT는 이미 5페이지이고 그러면 7페이지가 되므로,
넣을지는 덱 분량과 함께 판단해야 한다. 재작업 절차는
`projects/llm-wiki/docs/deployment-split-qa.md`와 AgentTrace 두 장의 커밋
(vault `cc01f1a`, `bcbf728`)에 남아 있다.

다시 그리기 전에 고쳐야 할 것: `verification-path.html`의 `grounding-gate`
카드는 내부 rule 박스가 카드 아래쪽을 23px 넘어 잘려 있다(같은 결함을
AgentTrace 두 장에서는 고쳤다). 이 파일은 좌표 블록이 두 벌 들어 있어 어느
쪽이 유효한지부터 확인해야 하므로, 덱에 다시 넣는 작업과 함께 처리한다.


## 덱의 「스캔 문서는 OCR로 분기」 — AJT 코드 수정이 커밋 전이다

덱은 AJT 문서 파싱이 «스캔 문서를 판정해 OCR로 분기»한다고 적는다. 예전
`needs_ocr`(`~/workspace/AJT/ajt-llm-wiki`, `ai/src/document_parser/pdf_parser.py`)는
추출 텍스트 품질(공백 제외 20자 미만, `�` 10% 초과)만 봤다. 2026-09-29에 이미지 면적
신호를 더했다: 페이지의 50% 이상을 이미지가 덮고 텍스트가 200자 미만이면 스캔으로 보고
OCR로 보낸다(합성 PDF 테스트 4건, `ai/tests/parsing/test_pdf_parser.py`).

이 수정은 AJT `develop` 작업 트리에 **커밋되지 않은 채** 있다. 팀 저장소에 올라가야 덱
문장이 코드와 맞는다. 임계값은 실제 스캔 샘플로 다시 맞춰야 한다(함수 위 `ponytail:` 주석).

## VGC 2026 메가스톤·특성 일부에 한국어 이름이 없다

`gen9championsvgc2026regmb`(VGC 2026 M-B)의 새 메가진화 관련 데이터는 PokeAPI에 한국어가
없다. 2026-08 기준 도구 148개 중 34개(`staraptite`, `feraligite` 등 새
메가스톤), 특성 194개 중 6개(`megasol`, `dragonize`, `piercingdrill` 등), 포켓몬 35종
(`Staraptor-Mega` 등)이 `koNames.json`에 없다. 도구·특성은 영어로 나오고, 포켓몬은
`getPokemonNames`가 "메가{종 이름}"으로 만든다. PokeAPI가 채우면 스크립트 재생성으로 풀린다
(2026-09-29 기록).

## 사용률로 만든 세트에 새 메가스톤이 Smogon id로 남는다

pkmn 세트가 없는 포맷(싱글/더블 랭크배틀)은 사용률 1위 값으로 만든 "가장 많이 쓰는 구성"
하나만 나온다. 기술·아이템·특성 이름은 `koNames.json`의 영어 이름으로 바꾸지만, PokeAPI에 없는
새 메가스톤 등은 Smogon id(`staraptite`)로 남는다. Showdown은 id로도 맞추지만 내보내기 글이
어색하다(2026-09-29 기록).
