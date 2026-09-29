# 백엔드 할 일 (직접 코딩용)

2026-09-30 읽기 전용 점검 결과. 대상은 `~/workspace/ohgnoy/backend.ohgnoy-spring`의
`feat/posts-public-read` 브랜치. 경로는 `src/main/java/backend/ohgnoy/` 기준. 줄 번호는 점검
시점 기준이라 조금 어긋날 수 있다. 끝낸 항목은 체크하고, 다 끝나면 이 파일을 지운다.

프론트 쪽에서 이미 고친 것: 채팅 구독 경로(`/sub/chat/room/{id}`), 백엔드 포트 8087,
빈 본문 403을 `{ status }`로 받기.

## 높음

- [ ] **채팅 경로가 인증에 막힘** — `config/SecurityConfig.java` permitAll에 `/ws-chat/**`와
  `GET /chat/rooms/*/messages`가 없다. SockJS `GET /ws-chat/info`는 헤더를 못 실어서 항상 403.
  인증은 STOMP CONNECT 인터셉터가 이미 한다. → 둘 다 permitAll.
- [ ] **채팅 히스토리가 엔티티 그대로** — `controller/ChatController.java`가 `ChatMessage`를
  반환해 필드가 `senderId`다. 프론트는 `userId`를 읽어서 내 메시지가 남의 것으로 보인다.
  → `ChatMessageDto`(`type, roomId, sender, message, userId, sendDate`)로 매핑, `senderId → userId`.
- [ ] **인증 실패가 빈 403** — `authenticationEntryPoint`가 없다. 만료 토큰도 빈 403이고
  서비스의 `LOGIN_REQUIRED(4011)`는 영영 안 탄다. → `exceptionHandling().authenticationEntryPoint`
  에서 401 + `{code: 4011, message}`. 프론트는 4011을 이미 처리한다.
- [ ] **게시글 좋아요 중복 행** — `entity/Like.java` 유니크 인덱스 `(user_id, post_id, comment_id)`에서
  게시글 좋아요는 `comment_id`가 NULL이라 Postgres가 중복을 못 막는다. 더블클릭 한 번이면
  그 사용자·글은 `findBy…CommentIsNull`이 결과 2개로 영구 500. → `NULLS NOT DISTINCT` 인덱스나
  게시글용 partial unique index(수동 DDL), 저장 시 `DataIntegrityViolationException`은 "이미 누름".
- [ ] **인증 메일 무제한** — `service/EmailService.java`
  - 이메일별 재발송 간격이 없다 → `sentAt` 두고 60초 안이면 거절(새 코드, 예: 429/4290).
  - 재발송하면 `failures`가 0으로 → 이어받게.
  - `pendingCodes`, `verifiedEmails`가 안 지워진다 → 발송 때나 `@Scheduled`로 만료 항목 `removeIf`.
  - 발송 전에 이메일 형식 검사와 이미 가입된 이메일 거절(4090).
  - 새 코드를 정하면 알려 주기 — 프론트 `auth/regist` 발송 실패 분기에 넣는다.

## 중간

- [ ] **포트 잔재 정리** — 8087이 맞다(커밋 009858e). `resources/swagger.yaml:8`,
  `config/WebSocketConfig.java:20` 주석, CORS origin의 `localhost:8080`이 옛 값.
- [ ] **커버 이미지** — `config/WebConfig.java`, `service/FileService.java`
  - `GET /uploads/**`가 permitAll에 없어 `<img>`가 403.
  - 응답이 `/uploads/x.png` 상대경로 → 절대 URL로 줄지, 프론트가 base URL을 붙일지 정해서 알려 주기.
  - 파일명에 `.`이 없으면 `StringIndexOutOfBounds`(500).
  - 확장자·content-type 검사가 없다 → `.html`/`.svg` 업로드로 저장형 XSS. 이미지 확장자만 허용.
  - `spring.servlet.multipart.max-file-size` 명시(기본 1MB).
  - 컨테이너에 uploads 볼륨이 없어 재배포하면 사라진다.
- [ ] **채팅 사칭** — `controller/ChatSocketController.java`: 익명이면 아무 userId·닉네임이나
  보낼 수 있다. → 익명은 음수 id와 `익명_` 닉네임만, 길이 상한(1000자), null이면 무시.
  프론트는 이미 음수 id와 `익명_N`을 쓴다.
- [ ] **입력 검증과 에러 형식** — `exception/GlobalExceptionHandler.java`는 `CustomException`만 잡는다.
  - null 비밀번호로 가입·로그인하면 500(`UserService`).
  - `spring-boot-starter-validation` + `@Valid`(이메일 형식, 비밀번호 최소 길이, 닉네임, 제목 필수).
  - `MethodArgumentNotValid`, `HttpMessageNotReadable`, `DataIntegrityViolation`, `Exception`
    폴백을 모두 `{code, message}`로. 예외 원문은 메시지에 넣지 않는다.
- [ ] **가입 무결성** — `service/UserService.java`
  - 닉네임 중복 검사가 없다(4091은 정의만 있고 안 던진다, 프론트는 처리 준비됨) → `findByNickname`.
  - 이메일 대소문자를 정규화하지 않아 `A@x.com`과 `a@x.com`이 따로 가입된다.
  - 확인과 저장 사이 경합의 유니크 위반 → 4090으로 매핑.
- [ ] **운영 설정** — `resources/application.properties`: `ddl-auto=update`(제약 변경은 반영 안 됨,
  위 좋아요 인덱스도 수동 DDL 필요), `show-sql`/`format_sql` 켜짐, `open-in-view` 기본값 true.
  → 운영은 `validate` + 수동 SQL/Flyway, SQL 로그 끄기, `open-in-view=false`.
- [ ] **팀 빌더 저장 팀 `/teams`(새 기능)** — 스펙과 구현 순서: `docs/api/builder-teams.md`.
  프론트는 이미 붙어 있고 지금은 404라 "계정 저장 기능을 지금 쓸 수 없어요"만 뜬다.
  에러 코드는 4005–4009, 4035–4039, 4045–4049를 팀용으로 예약했다 — 댓글 삭제·메일 제한 코드는
  바로 다음 번호(4004, 4032, 4042)를 쓰면 겹치지 않는다.

## 낮음

- [ ] **게시글·댓글 삭제(작성자만)** — 프론트에서 쓰고 싶은 기능.
  - 게시글: `displayYn=false`로 소프트 삭제가 가장 작다. `getVisiblePost`가 이미 댓글·좋아요·상세를
    4041로 막는다. 권한은 `PostService.modifyPost`의 작성자 비교를 재사용.
  - 댓글: `Like.comment` FK 때문에 그 댓글의 Like를 먼저 지운다. 새 코드 `COMMENT_NOT_FOUND`,
    `COMMENT_FORBIDDEN`.
  - 응답은 `{code: 2000}`. → 엔드포인트 모양은 `docs/api/posts-extras.md`에 정했고 프론트 버튼은
    이미 붙어 있다(조회수·태그 스펙도 같은 파일).
- [ ] **JWT** — `config/JwtUtil.java`: 32바이트 미만 시크릿은 첫 발급 때에야 터진다 →
  `@PostConstruct`에서 길이 검증. `:51` null 체크는 죽은 코드. 만료 1시간, refresh 없음.
- [ ] **CORS** — 안 쓰는 origin(5173, 8080) 정리, Vercel 프리뷰 도메인은 허용 안 됨. WebSocket은
  `setAllowedOriginPatterns("*")` → CORS 목록과 맞추기. 배포 프론트(https)에서 `http://localhost`
  백엔드는 mixed content로 막힌다 — 배포 백엔드 URL은 따로 정해야 한다.
- [ ] **공개 엔드포인트** — `"/email/**"`는 대응 컨트롤러가 없는 죽은 규칙. swagger는 운영에서
  `springdoc.*.enabled=false`. loadtest는 `@Profile("loadtest")`라 기본 프로파일에선 꺼져 있다(문제 없음).
- [ ] **로그인 계정 열거** — 없는 계정 4040, 틀린 비밀번호 4010이라 가입 여부가 드러난다 →
  하나로 합치기. 합치면 프론트 `auth/login/page.tsx`의 두 분기도 합쳐야 한다(알려 주기).
- [ ] **N+1** — `@ManyToOne` 기본 EAGER, `getAllPosts`는 전부 읽고 메모리 필터. 지금 규모에선
  무해. `LAZY` + `@EntityGraph(author)` + 조건 쿼리.
- [ ] **트랜잭션 통일** — `LikeService`만 `jakarta.transaction.Transactional`, 나머지는 Spring.
- [ ] **배포 파일** — `.env.example`에 `EMAIL`, `PW`, `SPRING_DATASOURCE_*` 누락. `.dockerignore`에
  `application-secret.properties`, `application-db.properties`가 없어 생기면 jar에 들어간다.

## 새 기능 (프론트 준비됨)

- [ ] **포켓몬 즐겨찾기 · 마이페이지** — 엔드포인트 6개, 에러 코드 4060–4069 예약.
  명세·DDL·구현 순서·테스트는 `docs/api/favorites-mypage.md`.

## 고칠 때 깨뜨리지 말 것

- `POST /users`, `GET /posts`, `GET /posts/{id}`는 **감싸지 않은** DTO를 돌려주고 프론트가 그렇게
  읽는다. `ApiResponseDto`로 감싸려면 프론트도 같이 바꿔야 한다. 댓글·좋아요·채팅·로그인·토큰
  조회는 `{code: 2000, data}`.
- `/users/token`이 본인 이메일을 돌려주는 건 유출이 아니다. 프론트 `UserInfo.email`이 쓴다.
