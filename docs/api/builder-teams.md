# 팀 빌더 저장 팀 API (`/teams`) — 백엔드 구현 스펙

2026-09-30 작성. 프론트는 이미 이 스펙대로 붙어 있다(`feat/builder-server-teams` 브랜치).
백엔드는 직접 코딩한다. 아래 경로는 `backend.ohgnoy-spring/src/main/java/backend/ohgnoy/` 기준.

- 로그인한 사용자가 팀 빌더의 팀을 계정에 **여러 개** 저장·불러오기·이름 변경·삭제한다.
- 프론트의 localStorage(`ohgnoy.builder.team.v1`)는 계속 **작업 중인 초안**이고, 서버는 **저장한 팀 목록**이다.
- 이 API가 없거나(404) 실패해도 프론트는 "계정 저장 기능을 지금 쓸 수 없어요" 알림만 띄우고
  빌더는 로컬로 계속 동작한다. 그래서 지금 404인 상태로 배포해도 깨지지 않는다.

프론트 쪽 코드: `src/lib/api/team.ts`(호출), `src/app/pokemon/builder/_components/SavedTeams.tsx`(화면).

## 1. 공통

- 모든 엔드포인트가 로그인 필요. 헤더 `Authorization: Bearer <token>`.
  `SecurityConfig`의 `anyRequest().authenticated()`에 이미 걸리므로 **permitAll에 넣지 않는다.**
- CORS는 이미 `PUT`, `DELETE`를 허용한다(`SecurityConfig.corsConfigurationSource`). 손댈 것 없음.
- 성공 응답은 댓글·좋아요와 같이 `ApiResponseDto`로 감싼다: `{ "code": 2000, "message": "...", "data": ... }`.
- 실패 응답은 `GlobalExceptionHandler`가 만드는 `{ "code": 40xx, "message": "..." }`.
- 다른 사람 팀은 목록에 안 나오고, 수정·삭제하면 403(4035).

## 2. 데이터 모양

`members`는 **빌더 슬롯 6칸 배열 그대로**다. 빈 칸은 `null`. 원소는 프론트의 `TeamMember`
(`src/app/pokemon/builder/_components/TeamBuilder.tsx`)이고, 서버는 내용을 해석하지 않고 JSON 그대로
저장했다가 그대로 돌려준다. 프론트가 불러올 때 다시 검증한다.

```json
{
  "id": 727,
  "nameEn": "incineroar",
  "nameKo": "어흥염",
  "spriteUrl": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/727.png",
  "types": ["fire", "dark"],
  "set": {
    "name": "가장 많이 쓰는 구성",
    "moves": ["Fake Out", "Knock Off", "Parting Shot", "Flare Blitz"],
    "item": "Sitrus Berry",
    "ability": "Intimidate",
    "nature": "Careful",
    "evs": { "hp": 252, "spd": 252 }
  },
  "species": "Incineroar",
  "labels": { "moves:Fake Out": "속이다" }
}
```

`set`, `species`, `labels`는 없거나 `null`일 수 있다. 서버는 원소 안쪽을 검사하지 않는다.

`format`은 빌더의 세트 포맷 id 문자열(예: `gen9championsbssregmb`, `gen9ou`). 목록은 프론트
`src/lib/battle/constants.ts`의 `FORMATS`가 관리하므로 서버는 길이만 본다.

## 3. 엔드포인트

### `GET /teams` — 내 팀 목록

최근 수정순(`editDate` 내림차순, 같으면 `teamId` 내림차순).

```json
{
  "code": 2000,
  "message": "Teams fetched successfully",
  "data": [
    {
      "teamId": 2,
      "name": "더블 트릭룸",
      "format": "gen9championsvgc2026regmb",
      "members": [ { "id": 727, "nameEn": "incineroar", "...": "..." }, null, null, null, null, null ],
      "regDate": "2026-09-20T10:00:00Z",
      "editDate": "2026-09-29T21:30:00Z"
    }
  ]
}
```

팀이 없으면 `"data": []`.

### `POST /teams` — 새로 저장

요청:

```json
{
  "name": "패러독스 3인방",
  "format": "gen9championsbssregmb",
  "members": [ { "id": 1007, "...": "..." }, { "id": 984, "...": "..." }, { "id": 987, "...": "..." }, null, null, null ]
}
```

응답: 저장된 팀 한 개(위 목록 원소와 같은 모양). `"message": "Team created successfully"`.

### `PUT /teams/{teamId}` — 전체 교체 (덮어쓰기·이름 변경)

요청 본문은 `POST`와 같다. **부분 수정이 아니라 전체 교체**다. 프론트는 이름만 바꿀 때도
기존 `format`·`members`를 같이 보낸다. 그래서 PATCH를 따로 만들 필요가 없다.

응답: 바뀐 팀 한 개. `"message": "Team updated successfully"`.

### `DELETE /teams/{teamId}` — 삭제

본문 없음. 응답:

```json
{ "code": 2000, "message": "Team deleted successfully", "data": null }
```

## 4. 검증 규칙

| 항목 | 규칙 | 실패 |
|---|---|---|
| 로그인 | `@AuthenticationPrincipal User`가 null이면 | 401 / 4011 `LOGIN_REQUIRED`(기존) |
| `name` | `strip()` 후 1~30자 | 400 / 4005 |
| `format` | null 아님, 1~50자 | 400 / 4006 |
| `members` | JSON 배열, 길이 1~6, 원소는 객체 또는 null, 객체가 1개 이상 | 400 / 4006 |
| `members` 크기 | 직렬화한 문자열 20,000자 이하 (6마리에 세트·한국어 라벨까지 넣어도 이보다 한참 작다) | 400 / 4006 |
| 팀 개수 | 사용자당 50개. `POST`에서만 검사 | 400 / 4007 |
| `teamId` | 없는 id | 404 / 4045 |
| 소유자 | `team.owner.userId != user.userId` | 403 / 4035 |

순서: 로그인 → (PUT/DELETE) 존재 → 소유자 → 본문 검증. 남의 팀 id로 잘못된 본문을 보내도 403이 먼저 나온다.

## 5. 에러 코드

`exception/ErrorCode.java` 기존 코드: 4001·4002·4003(400), 4010·4011(401), 4030·4031(403),
4040·4041(404), 4090·4091(409). 앞 세 자리가 HTTP 상태인 규칙을 따른다.

`docs/backend-todo.md`에 번호를 아직 안 정한 대기 항목이 있다(댓글 삭제의 `COMMENT_NOT_FOUND`·
`COMMENT_FORBIDDEN`, 메일 재발송 제한 4290). 그것들이 바로 다음 번호(4004, 4032, 4042)를 쓸 수 있게
**팀 기능은 각 대역의 5~9번을 예약한다: 4005–4009, 4035–4039, 4045–4049.**

`ErrorCode`에 추가할 것:

```java
TEAM_NAME_INVALID(400, 4005, "Team name must be 1 to 30 characters."),
TEAM_INVALID(400, 4006, "Team format or members are invalid."),
TEAM_LIMIT_EXCEEDED(400, 4007, "Too many saved teams."),
TEAM_FORBIDDEN(403, 4035, "Only the owner can modify this team."),
TEAM_NOT_FOUND(404, 4045, "Team not found."),
```

프론트가 이미 처리하는 코드(`SavedTeams.tsx`의 `errorMessage`):

| code | 프론트 표시 |
|---|---|
| 4005 | 팀 이름은 1~30자로 적어 주세요. |
| 4006 | 팀 구성이 올바르지 않아 저장하지 못했어요. |
| 4007 | 저장할 수 있는 팀 수를 넘었어요. 안 쓰는 팀을 지워 주세요. |
| 4035, 4045 | 그 팀을 찾을 수 없어요. 목록을 다시 불러왔어요. (목록 재조회) |
| 4011, 401, 403(빈 본문) | 로그인이 만료됐어요. 다시 로그인하면… |
| 그 밖(404 경로 없음, 500, 네트워크) | 계정 저장 기능을 지금 쓸 수 없어요. 팀은 이 브라우저에 계속 저장됩니다. |

주의: 지금은 `authenticationEntryPoint`가 없어서 토큰이 없거나 만료되면 **빈 본문 403**이다
(`backend-todo.md` "인증 실패가 빈 403"). 프론트는 이것도 로그인 만료로 본다. 그래서 4035(남의 팀)는
**반드시 `{code: 4035}` 본문이 있는 403**이어야 구분된다 — `CustomException`으로 던지면 그렇게 된다.

잘못된 JSON 본문(`HttpMessageNotReadableException`)은 지금 핸들러가 없어 Spring 기본 400이 나간다.
프론트는 "쓸 수 없어요"로 보여 줄 뿐 깨지지 않는다. `backend-todo.md` "입력 검증과 에러 형식"을 하면 같이 해결된다.

## 6. 저장 방식: TEXT에 JSON 문자열 (권장)

`members`를 `TEXT` 컬럼에 JSON 문자열로 넣는다.

- 서버가 팀원 안쪽을 조회·검색할 일이 없다. 통째로 넣고 통째로 꺼낸다.
- `Comment.content`가 이미 `columnDefinition = "TEXT"`라 같은 패턴이다. Hibernate 타입 매핑을 새로 배울 게 없다.
- H2(loadtest 프로파일)에서도 그대로 돈다.

대안 — Postgres `jsonb`: 나중에 "이 포켓몬이 들어간 팀" 같은 조회가 필요해지면 바꾼다.
Hibernate 6+ 에서는 필드를 `@JdbcTypeCode(SqlTypes.JSON) @Column(columnDefinition = "jsonb")`로 두면 되고,
타입만 바꾸는 마이그레이션은 `ALTER TABLE team ALTER COLUMN members TYPE jsonb USING members::jsonb;`.
그 대신 H2 호환과 DTO 변환을 다시 봐야 한다. 지금은 필요 없다.

### DDL (Postgres)

`application.properties`가 `ddl-auto=update`라 엔티티만 만들면 테이블은 생긴다. 운영을 `validate`로
바꿀 거면(`backend-todo.md` "운영 설정") 이 SQL을 직접 실행한다.

```sql
CREATE TABLE team (
    team_id   SERIAL PRIMARY KEY,
    owner_id  INTEGER      NOT NULL REFERENCES "user"(user_id),
    name      VARCHAR(30)  NOT NULL,
    format    VARCHAR(50)  NOT NULL,
    members   TEXT         NOT NULL,
    reg_date  TIMESTAMPTZ  NOT NULL,
    edit_date TIMESTAMPTZ  NOT NULL
);
CREATE INDEX owner_team_index ON team (owner_id, edit_date DESC);
```

사용자 탈퇴(하드 삭제)를 만들게 되면 `ON DELETE CASCADE`를 붙이거나 팀을 먼저 지운다. 지금은 탈퇴 기능이 없다.

## 7. 구현 순서 (파일별 힌트)

### ① `entity/Team.java` (새 파일) — `entity/Comment.java`를 복사해서 시작

```java
@Getter
@Setter
@Entity
@Table(name = "team", indexes = {
        @Index(name = "owner_team_index", columnList = "owner_id, edit_date")
})
public class Team {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "team_id", nullable = false, updatable = false)
    private Integer teamId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false, referencedColumnName = "user_id")
    private User owner;

    @Column(name = "name", nullable = false, length = 30)
    private String name;

    @Column(name = "format", nullable = false, length = 50)
    private String format;

    // TeamMember 6칸 배열의 JSON 문자열. 서버는 해석하지 않는다.
    @Column(name = "members", nullable = false, columnDefinition = "TEXT")
    private String members;

    @Column(name = "reg_date", nullable = false)
    @CreationTimestamp
    private Instant regDate;

    @Column(name = "edit_date", nullable = false)
    @UpdateTimestamp
    private Instant editDate;
}
```

`owner`는 LAZY로 둔다. 목록 응답에 작성자 정보가 필요 없고, 소유자 비교는 `getOwner().getUserId()`
(프록시에서 id는 쿼리 없이 나온다)로 충분하다.

### ② `repository/TeamRepository.java` (새 파일)

```java
public interface TeamRepository extends JpaRepository<Team, Integer> {
    List<Team> findByOwnerOrderByEditDateDescTeamIdDesc(User owner);
    long countByOwner(User owner);
}
```

### ③ DTO 두 개 (`dto/`)

요청 — `members`를 `JsonNode`로 받으면 배열인지, 길이가 얼마인지 바로 볼 수 있다.
Spring Boot 4는 Jackson 3이라 패키지가 `tools.jackson.databind.JsonNode`다
(테스트의 `tools.jackson.databind.json.JsonMapper`와 같은 계열).

```java
@Getter
@Setter
public class TeamRequestDto {
    private String name;
    private String format;
    private JsonNode members;   // tools.jackson.databind.JsonNode
}
```

응답 — `members`는 DB의 JSON 문자열을 **문자열로 감싸지 않고** 그대로 내보내야 한다.
`@JsonRawValue`를 붙이면 된다(어노테이션은 Jackson 3에서도 `com.fasterxml.jackson.annotation` 패키지).

```java
@Getter
@AllArgsConstructor
public class TeamResponseDto {
    private Integer teamId;
    private String name;
    private String format;
    @JsonRawValue
    private String members;
    private Instant regDate;
    private Instant editDate;

    public static TeamResponseDto from(Team t) {
        return new TeamResponseDto(t.getTeamId(), t.getName(), t.getFormat(),
                t.getMembers(), t.getRegDate(), t.getEditDate());
    }
}
```

`@JsonRawValue` 없이 내보내면 `"members": "[{\"id\":727,...}]"`처럼 문자열이 되고,
프론트가 불러올 때 "저장된 팀 데이터를 읽지 못했어요"가 뜬다. 가장 흔할 실수라 테스트에 넣는다.

### ④ `service/TeamService.java` (새 파일) — `CommentService`의 모양을 따른다

```java
@Service
@RequiredArgsConstructor
public class TeamService {
    static final int NAME_MAX = 30;
    static final int FORMAT_MAX = 50;
    static final int MAX_SLOTS = 6;
    static final int MEMBERS_MAX_CHARS = 20_000;
    static final int MAX_TEAMS = 50;

    private final TeamRepository teamRepository;

    @Transactional(readOnly = true)
    public List<TeamResponseDto> getMyTeams(User user) {
        requireLogin(user);
        return teamRepository.findByOwnerOrderByEditDateDescTeamIdDesc(user).stream()
                .map(TeamResponseDto::from).toList();
    }

    @Transactional
    public TeamResponseDto create(TeamRequestDto dto, User user) {
        requireLogin(user);
        Team team = new Team();
        team.setOwner(user);
        apply(team, dto);                       // 검증 + 값 넣기
        if (teamRepository.countByOwner(user) >= MAX_TEAMS) {
            throw new CustomException(ErrorCode.TEAM_LIMIT_EXCEEDED);
        }
        return TeamResponseDto.from(teamRepository.save(team));
    }

    @Transactional
    public TeamResponseDto update(Integer teamId, TeamRequestDto dto, User user) {
        Team team = getOwnedTeam(teamId, user);
        apply(team, dto);
        // saveAndFlush: @UpdateTimestamp가 채운 editDate를 응답에 싣기 위해
        return TeamResponseDto.from(teamRepository.saveAndFlush(team));
    }

    @Transactional
    public void delete(Integer teamId, User user) {
        teamRepository.delete(getOwnedTeam(teamId, user));
    }

    private Team getOwnedTeam(Integer teamId, User user) {
        requireLogin(user);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new CustomException(ErrorCode.TEAM_NOT_FOUND));
        // PostService.modifyPost의 작성자 비교와 같은 방식
        if (!Objects.equals(team.getOwner().getUserId(), user.getUserId())) {
            throw new CustomException(ErrorCode.TEAM_FORBIDDEN);
        }
        return team;
    }

    private void apply(Team team, TeamRequestDto dto) {
        String name = dto == null || dto.getName() == null ? "" : dto.getName().strip();
        if (name.isEmpty() || name.length() > NAME_MAX) {
            throw new CustomException(ErrorCode.TEAM_NAME_INVALID);
        }
        String format = dto.getFormat();
        JsonNode members = dto.getMembers();
        if (format == null || format.isBlank() || format.length() > FORMAT_MAX
                || members == null || !members.isArray()
                || members.size() == 0 || members.size() > MAX_SLOTS) {
            throw new CustomException(ErrorCode.TEAM_INVALID);
        }
        boolean hasMember = false;
        for (JsonNode slot : members) {
            if (slot.isObject()) hasMember = true;
            else if (!slot.isNull()) throw new CustomException(ErrorCode.TEAM_INVALID);
        }
        String json = members.toString();
        if (!hasMember || json.length() > MEMBERS_MAX_CHARS) {
            throw new CustomException(ErrorCode.TEAM_INVALID);
        }
        team.setName(name);
        team.setFormat(format);
        team.setMembers(json);
    }

    private static void requireLogin(User user) {
        if (user == null) throw new CustomException(ErrorCode.LOGIN_REQUIRED);
    }
}
```

`@Transactional`은 `org.springframework.transaction.annotation.Transactional`
(`backend-todo.md` "트랜잭션 통일" 참고, `jakarta` 쪽 말고).

팀 개수 검사는 확인과 저장 사이 경합이 있어 동시에 여러 번 누르면 51개가 될 수 있다. 개인 사이트 규모에서는 무해하다.

### ⑤ `controller/TeamController.java` (새 파일) — `controller/CommentController.java` 모양

```java
@Tag(name = "Team", description = "팀 빌더 저장 팀 API")
@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamController {
    private final TeamService teamService;

    @GetMapping
    public ResponseEntity<ApiResponseDto<List<TeamResponseDto>>> getMyTeams(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(new ApiResponseDto<>(2000, "Teams fetched successfully", teamService.getMyTeams(user)));
    }

    @PostMapping
    public ResponseEntity<ApiResponseDto<TeamResponseDto>> create(
            @RequestBody TeamRequestDto dto, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(new ApiResponseDto<>(2000, "Team created successfully", teamService.create(dto, user)));
    }

    @PutMapping("/{teamId}")
    public ResponseEntity<ApiResponseDto<TeamResponseDto>> update(
            @PathVariable Integer teamId, @RequestBody TeamRequestDto dto, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(new ApiResponseDto<>(2000, "Team updated successfully", teamService.update(teamId, dto, user)));
    }

    @DeleteMapping("/{teamId}")
    public ResponseEntity<ApiResponseDto<Void>> delete(
            @PathVariable Integer teamId, @AuthenticationPrincipal User user) {
        teamService.delete(teamId, user);
        return ResponseEntity.ok(new ApiResponseDto<>(2000, "Team deleted successfully", null));
    }
}
```

`POST`도 댓글처럼 200으로 둔다(프론트는 상태 코드가 아니라 `code: 2000`을 본다). 201로 바꿔도 프론트는 괜찮다.

### ⑥ 손대지 않는 곳

- `config/SecurityConfig.java`: 규칙 추가 없음(`anyRequest().authenticated()`).
- `config/JwtAuthenticationFilter.java`: 그대로. 컨트롤러의 `@AuthenticationPrincipal User`가 여기서 넣은 `User`다.
- `exception/GlobalExceptionHandler.java`: 그대로. `CustomException`만 던지면 `{code, message}`가 나간다.

## 8. 테스트 체크리스트

`service/TeamServiceTest.java` — `CommentLikeServiceTest`처럼 스프링 없이 `TeamRepository`만 mock.

- [ ] `user == null`이면 네 메서드 모두 4011
- [ ] 이름 `"   "`, 31자 → 4005. 앞뒤 공백은 `strip()`되어 저장
- [ ] `members`가 객체, 빈 배열, 7칸, 숫자 원소, 전부 null → 4006
- [ ] `members` 20,001자 → 4006
- [ ] `format` null·빈 문자열·51자 → 4006
- [ ] 50개 가진 사용자가 `create` → 4007, `update`는 통과
- [ ] 없는 id `update`/`delete` → 4045
- [ ] 남의 팀 `update`/`delete` → 4035, 그리고 `save`/`delete`가 호출되지 않음
- [ ] 정상 `create` → 저장된 `members`가 요청 JSON과 같은 문자열

직렬화 (`JsonMapper`로 `TeamResponseDto`를 써서 확인):

- [ ] `members`가 문자열이 아니라 배열로 나온다(`"members":[` 로 시작) — `@JsonRawValue` 확인
- [ ] `regDate`/`editDate`가 ISO-8601 문자열

손으로 (프론트 `npm run dev` + 백엔드 8087):

- [ ] 로그인 → `/pokemon/builder` → "내 팀" 카드에 "저장한 팀이 없어요"
- [ ] 팀 짜고 "현재 팀 저장" → 목록 맨 위에 생기고 스프라이트 6칸 표시
- [ ] 다른 팀 "불러오기" → 슬롯·세트 포맷이 바뀌고 "되돌리기"가 5초간 뜸
- [ ] 불러온 팀을 고친 뒤 "현재 팀 저장" → "'이름' 덮어쓰기"와 "새 팀으로 저장" 둘 다 동작
- [ ] "이름 변경", "삭제 → 지울까요? → 삭제"
- [ ] 새로고침해도 목록 유지, 다른 브라우저에서 같은 계정으로 보임
- [ ] 로그아웃 상태: 카드 대신 "로그인하면 여러 팀을 계정에 저장…" 안내, 빌더는 그대로
- [ ] 백엔드를 끈 상태: "계정 저장 기능을 지금 쓸 수 없어요" + "다시 시도", 빌더는 그대로
- [ ] 다른 계정 토큰으로 `curl -X DELETE /teams/{남의 id}` → 403 `{"code":4035,...}`

다 되면 이 파일 맨 위에 "구현 완료"를 적고 `docs/backend-todo.md`의 팀 항목을 체크한다.
