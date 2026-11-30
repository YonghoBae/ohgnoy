# 포켓몬 즐겨찾기 · 마이페이지 API (백엔드 구현용)

2026-09-30 작성. 프론트는 `feat/favorites-mypage` 브랜치에 이미 붙어 있고, 엔드포인트가 없으면
(404, 서버 다운, 모양이 다른 응답) 한국어 안내를 띄우고 ♥와 프로필 수정을 숨긴다. 백엔드가 아래
모양대로 응답하면 프론트 수정 없이 켜진다. 경로는 `~/workspace/ohgnoy/backend.ohgnoy-spring`의
`src/main/java/backend/ohgnoy/` 기준.

프론트 쪽 호출 코드: `src/lib/api/me.ts`(`meApi`), 사용처는 `src/lib/pokemon/hooks/useFavorites.ts`,
`src/app/pokemon/list/_components/PokemonGrid.tsx`, `src/app/pokemon/[id]/_components/FavoriteToggle.tsx`,
`src/app/me/page.tsx`.

## 공통

- 전부 로그인 필요. `Authorization: Bearer <JWT>`. `SecurityConfig`의 `anyRequest().authenticated()`에
  이미 걸리므로 permitAll 추가는 **하지 않는다**. `/users` permitAll은 정확히 `/users`만 매칭해서
  `/users/me`에는 영향이 없다.
- 사용자는 컨트롤러에서 `@AuthenticationPrincipal User user`로 받는다(`LikeController`와 같은 방식).
  `null`이면 `LOGIN_REQUIRED(4011)`.
- 성공은 `ApiResponseDto` `{ code: 2000, message, data }`. 실패는 `CustomException(ErrorCode)` →
  `ErrorResponseDto` `{ code, message }`.
- 토큰이 없거나 만료되면 지금은 빈 403이 온다(`docs/backend-todo.md` "인증 실패가 빈 403").
  프론트는 403/401/4011을 모두 "다시 로그인"으로 처리한다.
- CORS `allowedMethods`에 `PATCH`는 이미 있다.

## 에러 코드

이 기능용으로 **4060–4069를 예약**한다. 기존 코드와 겹치지 않는다(4001–4003, 4010–4011, 4030–4031,
4040–4041, 4090–4091 사용 중).

| ErrorCode | HTTP | code | message | 언제 |
|---|---|---|---|---|
| `PROFILE_INVALID` | 400 | 4060 | `Nickname must be 1 to 20 characters, summary up to 200.` | 닉네임이 공백·20자 초과, 소개 200자 초과 |
| `POKEMON_ID_INVALID` | 400 | 4061 | `Invalid Pokémon id.` | `pokemonId`가 1 미만 또는 10999 초과 |
| (예약) `PHOTO_INVALID` | 400 | 4062 | — | 사진 업로드(나중) |
| 기존 `NICKNAME_DUPLICATE` | 409 | 4091 | 그대로 | 다른 사람이 쓰는 닉네임으로 변경 |
| 기존 `LOGIN_REQUIRED` | 401 | 4011 | 그대로 | principal이 null |
| 기존 `USER_NOT_FOUND` | 404 | 4040 | 그대로 | 토큰은 유효한데 DB에 사용자가 없음 |

`ErrorCode.java`에 추가:

```java
PROFILE_INVALID(400, 4060, "Nickname must be 1 to 20 characters, summary up to 200."),
POKEMON_ID_INVALID(400, 4061, "Invalid Pokémon id."),
```

프론트가 코드로 분기하는 것: 4091("이미 사용 중인 닉네임입니다."), 4060(길이 안내), 4011/401/403
(다시 로그인). 나머지는 일반 실패 문구.

`pokemonId` 상한 10999: PokeAPI 폼 id(메가진화 등)가 10001부터 10300대까지라 여유를 둔 값이다.
실제 존재 여부는 검사하지 않는다(PokeAPI를 백엔드가 부르지 않도록).

## A. 포켓몬 즐겨찾기

### `GET /users/me/favorites`

내가 즐겨찾기한 포켓몬 id 목록. 순서는 id 오름차순.

```json
{ "code": 2000, "message": "Favorites fetched successfully", "data": [1, 4, 25, 10034] }
```

없으면 `"data": []`. 배열이 아니면 프론트는 "준비되지 않음"으로 보고 ♥를 숨긴다.

### `POST /users/me/favorites/{pokemonId}`

토글. 본문 없음. 토글 **후의** 상태를 돌려준다.

```json
{ "code": 2000, "message": "Favorite toggled successfully", "data": { "pokemonId": 25, "favorited": true } }
```

프론트는 `favorited`만 읽는다. 전체 즐겨찾기 수(`count`) 같은 필드는 필요 없어서 뺐다. 넣어도
프론트는 무시한다.

에러: 4061(범위 밖 id), 4011.

### 엔티티 / DDL

`entity/PokemonFavorite.java`:

```java
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "pokemon_favorite",
        uniqueConstraints = @UniqueConstraint(
                name = "pokemon_favorite_user_pokemon_uk",
                columnNames = {"user_id", "pokemon_id"}))
public class PokemonFavorite {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "favorite_id", nullable = false, updatable = false)
    private Integer favoriteId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, referencedColumnName = "user_id")
    private User user;

    // PokeAPI 포켓몬 id. 포켓몬 테이블이 없으니 FK가 아니라 값이다.
    @Column(name = "pokemon_id", nullable = false)
    private Integer pokemonId;

    @Column(name = "reg_date", nullable = false)
    @CreationTimestamp
    private Instant regDate;
}
```

```sql
CREATE TABLE pokemon_favorite (
    favorite_id SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES "user"(user_id),
    pokemon_id  INTEGER NOT NULL,
    reg_date    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT pokemon_favorite_user_pokemon_uk UNIQUE (user_id, pokemon_id)
);
```

`ddl-auto=update`는 **새 테이블**은 제약까지 만들어 준다. 운영을 `validate`로 바꾼 뒤라면
(`docs/backend-todo.md` "운영 설정") 위 SQL을 직접 실행한다.

**유니크 제약과 NULL — 좋아요 버그에서 배운 것.** `Like`의 `(user_id, post_id, comment_id)` 유니크는
게시글 좋아요에서 `comment_id`가 NULL이라 Postgres가 중복 행을 막지 못했다(NULL끼리는 서로 다르게
본다, `docs/backend-todo.md` "게시글 좋아요 중복 행"). 여기서는 두 컬럼이 모두 `NOT NULL`이라 그
문제가 없다. 나중에 nullable 컬럼(예: 폼 구분)을 유니크에 넣게 되면 `NULLS NOT DISTINCT`나 partial
index를 써야 한다.

### 구현 순서

1. `ErrorCode`에 4060, 4061 추가.
2. `entity/PokemonFavorite.java` (위 코드).
3. `repository/PokemonFavoriteRepository.java`:
   ```java
   public interface PokemonFavoriteRepository extends JpaRepository<PokemonFavorite, Integer> {
       @Query("select f.pokemonId from PokemonFavorite f where f.user = :user order by f.pokemonId")
       List<Integer> findPokemonIdsByUser(@Param("user") User user);

       Optional<PokemonFavorite> findByUserAndPokemonId(User user, Integer pokemonId);
   }
   ```
4. `dto/FavoriteStatusDto.java` — `LikeStatusDto`처럼 `@Getter @AllArgsConstructor`,
   필드 `Integer pokemonId; boolean favorited;`.
5. `service/FavoriteService.java` — `LikeService.toggleLike`와 같은 모양. 차이점 두 가지:
   - 메서드에 `@Transactional`을 **붙이지 않는다.** 트랜잭션 안에서 유니크 위반을 잡아 삼키면
     트랜잭션이 rollback-only가 되어 커밋 때 `UnexpectedRollbackException`(500)이 난다. 쿼리가
     조회 하나와 쓰기 하나뿐이라 리포지토리 메서드 각자의 트랜잭션으로 충분하다.
   - 더블클릭 경합: 둘 다 "없음"을 보고 둘 다 insert하면 두 번째가 유니크 위반이다.
     `saveAndFlush`를 `try`로 감싸 `DataIntegrityViolationException`이면 "이미 즐겨찾기됨"으로 보고
     `favorited=true`를 돌려준다. 프론트도 요청 중에는 버튼을 막는다.
   ```java
   public FavoriteStatusDto toggle(User user, Integer pokemonId) {
       if (user == null) throw new CustomException(ErrorCode.LOGIN_REQUIRED);
       if (pokemonId == null || pokemonId < 1 || pokemonId > 10999)
           throw new CustomException(ErrorCode.POKEMON_ID_INVALID);
       Optional<PokemonFavorite> existing = favoriteRepository.findByUserAndPokemonId(user, pokemonId);
       if (existing.isPresent()) {
           favoriteRepository.delete(existing.get());
           return new FavoriteStatusDto(pokemonId, false);
       }
       try {
           favoriteRepository.saveAndFlush(PokemonFavorite.builder().user(user).pokemonId(pokemonId).build());
       } catch (DataIntegrityViolationException e) {
           // 동시 요청이 먼저 넣었다: 결과는 같다
       }
       return new FavoriteStatusDto(pokemonId, true);
   }
   ```
6. `controller/MeController.java` — `@RequestMapping("/users/me")`. `UserController`의
   `@RequestMapping("/users")` 아래 `/token`과 겹치지 않는다. 즐겨찾기 두 개와 아래 B의 네 개를 모두
   여기 둔다.
   ```java
   @GetMapping("/favorites")
   public ResponseEntity<ApiResponseDto<List<Integer>>> favorites(@AuthenticationPrincipal User user) { ... }

   @PostMapping("/favorites/{pokemonId}")
   public ResponseEntity<ApiResponseDto<FavoriteStatusDto>> toggle(
           @PathVariable Integer pokemonId, @AuthenticationPrincipal User user) { ... }
   ```
   `{pokemonId}`에 숫자가 아닌 값이 오면 Spring이 400(`MethodArgumentTypeMismatch`)을 낸다.
   `GlobalExceptionHandler`가 아직 이걸 `{code, message}`로 바꾸지 않는다(`backend-todo.md` "입력 검증과
   에러 형식"). 프론트는 숫자만 보내므로 급하지 않다.

## B. 마이페이지

### `GET /users/me`

```json
{
  "code": 2000,
  "message": "Profile fetched successfully",
  "data": {
    "userId": 7,
    "email": "trainer@ohgnoy.dev",
    "nickname": "오박사",
    "summary": "관동 지방 포켓몬 연구소장.",
    "photo": null,
    "regDate": "2026-09-01T10:00:00Z"
  }
}
```

**엔티티를 그대로 내보내지 않는다.** `User`에는 `password`(해시), `telephone`, `lastIp`, `lastLoginDate`,
`empTypeCodeId`, `useStateCodeId`, `deleteDate`가 있다. 위 여섯 필드만 담은 `dto/MyProfileDto.java`를
만든다(`PostResponseDto.from`처럼 `static from(User)`). `summary`, `photo`는 없으면 `null`.

`GET /users/token`(`UserResponseDto`: userId, email, nickname)은 그대로 둔다. 로그인 직후, 채팅,
도감 등 여러 곳이 쓴다. 프론트 `/me`는 `/users/me`가 실패하면 `/users/token`으로 이름과 이메일만
보여 주고 수정을 숨긴다.

### `PATCH /users/me`

본문(둘 다 선택):

```json
{ "nickname": "로켓단", "summary": "새 소개" }
```

- 필드가 **없거나 null이면 그대로 둔다.** 프론트는 바뀐 필드만 보낸다.
- `nickname`: 앞뒤 공백을 자르고 1–20자. 아니면 4060. 내 현재 닉네임과 같으면 중복 검사 없이 통과.
  다른 사용자가 쓰고 있으면(`userRepository.findByNickname`) 4091.
- `summary`: 0–200자. `""`는 소개 지우기(DB에는 `null`로 저장해도 된다). 200자 초과면 4060.
- 응답: 수정 **후의** `MyProfileDto`, `GET /users/me`와 같은 모양.

```json
{ "code": 2000, "message": "Profile updated successfully", "data": { "userId": 7, "email": "trainer@ohgnoy.dev", "nickname": "로켓단", "summary": "새 소개", "photo": null, "regDate": "2026-09-01T10:00:00Z" } }
```

```json
{ "code": 4091, "message": "Nickname already exists." }
```

주의:

- principal `User`는 `JwtAuthenticationFilter`가 요청마다 `findByEmail`로 읽은 객체다. 서비스에서
  `userRepository.findById(user.getUserId())`로 다시 읽어 수정하고 `save`한다(4040이면 탈퇴한 사용자).
- 닉네임 확인과 저장 사이 경합: `user` 테이블에 nickname 유니크 인덱스가 없다. 지금은 확인만으로
  충분하다. 막으려면 `@Index(name = "nickname_unique", columnList = "nickname", unique = true)`를
  추가하고(기존 중복부터 정리, 수동 DDL) `DataIntegrityViolationException`을 4091로 바꾼다. 가입 쪽
  닉네임 중복 검사(`backend-todo.md` "가입 무결성")와 같이 하면 좋다.
- JWT에는 이메일만 들어가므로 닉네임을 바꿔도 토큰은 유효하다.
- 요청 DTO는 `dto/MyProfileUpdateRequestDto.java` (`@Getter @NoArgsConstructor`, `String nickname;
  String summary;`).

### `GET /users/me/posts`

내가 쓴 **공개** 게시글, 최신순. 모양은 `GET /posts` 항목(`PostResponseDto`)과 같고 `ApiResponseDto`로
감싼다(`GET /posts`와 달리 감싼다).

```json
{
  "code": 2000,
  "message": "My posts fetched successfully",
  "data": [
    { "postId": 5, "title": "랭크배틀 파티 공유", "excerpt": null, "coverImage": null,
      "date": "2026-09-28T09:00:00Z", "author": { "userId": 7, "nickname": "오박사" } }
  ]
}
```

`PostService.isVisible`은 `displayYn`이 null이어도 공개로 본다. 파생 쿼리 `DisplayYnTrue`는 null을
빠뜨리므로 JPQL로:

```java
// PostRepository
@Query("select p from Post p where p.author = :author and (p.displayYn is null or p.displayYn = true) " +
       "order by p.date desc, p.postId desc")
List<Post> findVisibleByAuthor(@Param("author") User author);
```

숨긴 글은 `/posts/{id}`가 4041을 내서 링크가 깨지므로 목록에서 뺀다.

### `GET /users/me/comments`

내가 쓴 댓글, 최신순. `CommentResponseDto` 필드에 글 id와 제목을 더한다. 숨긴 글의 댓글은 뺀다.

```json
{
  "code": 2000,
  "message": "My comments fetched successfully",
  "data": [
    { "commentId": 11, "content": "파이리가 제일 귀엽죠", "regDate": "2026-09-21T09:00:00Z",
      "author": { "userId": 7, "nickname": "오박사" }, "postId": 3, "postTitle": "1세대 스타팅 비교" }
  ]
}
```

```java
// CommentRepository
@Query("select c from Comment c where c.author = :author " +
       "and (c.post.displayYn is null or c.post.displayYn = true) " +
       "order by c.regDate desc, c.commentId desc")
List<Comment> findVisibleByAuthor(@Param("author") User author);
```

`dto/MyCommentResponseDto.java`: `commentId, content, regDate, author(PostResponseDto.Author), postId,
postTitle`, `static from(Comment)`.

### 사진 업로드 — 나중에

`User.photo` 컬럼은 이미 있다. 업로드는 `/uploads` 문제(`backend-todo.md` "커버 이미지": permitAll 누락,
상대경로, 확장자 검사 없음, 볼륨 없음)를 먼저 고친 뒤에 붙인다. 그때의 모양:

- `POST /users/me/photo`, `multipart/form-data`, 파트 이름 `photo`. 이미지 확장자(png, jpg, jpeg, webp,
  gif)와 content-type만, 크기 상한 2MB. 위반은 `PHOTO_INVALID(4062)`.
- `FileService`를 재사용해 저장하고 `user.photo`에 URL을 넣는다. 응답은 `MyProfileDto`.
- `DELETE /users/me/photo` → `photo=null`.
- 프론트는 `photo`가 있으면 이미 `<img>`로 보여 준다(`src/app/me/page.tsx`). 업로드 UI는 이
  엔드포인트가 생기면 붙인다.

## 테스트 체크리스트

즐겨찾기

- [ ] 토큰 없이 `GET /users/me/favorites` → 403(엔트리포인트 고친 뒤엔 401 + 4011).
- [ ] 처음 `GET` → `data: []`.
- [ ] `POST /users/me/favorites/25` → `favorited: true`, 다시 → `false`, 또 → `true`.
- [ ] `GET` → `[25]`. 다른 사용자로 `GET` → `[]`(남의 즐겨찾기가 섞이지 않는다).
- [ ] `POST .../0`, `.../11000` → 400 + 4061. `.../abc` → 400.
- [ ] 같은 요청 두 개를 동시에(예: `curl ... & curl ...`) → 500 없이 끝나고 DB에 행이 하나.
- [ ] `SELECT user_id, pokemon_id, count(*) FROM pokemon_favorite GROUP BY 1,2 HAVING count(*) > 1;` → 0행.

마이페이지

- [ ] `GET /users/me` 응답에 `password`, `telephone`, `lastIp`가 **없다**.
- [ ] `PATCH {"summary":"안녕"}` → summary만 바뀌고 nickname 그대로.
- [ ] `PATCH {"nickname":"  새이름  "}` → `"새이름"`으로 저장.
- [ ] `PATCH {"nickname":""}`, 21자, summary 201자 → 400 + 4060.
- [ ] 다른 사용자의 닉네임 → 409 + 4091. 내 현재 닉네임 → 200.
- [ ] 닉네임 변경 후 `GET /users/token`, 게시글·댓글 작성자 이름이 새 닉네임.
- [ ] `GET /users/me/posts`: 내 글만, 최신순, `displayYn=false` 글 없음, `displayYn=null` 글 있음.
- [ ] `GET /users/me/comments`: 내 댓글만, `postTitle` 채워짐, 숨긴 글의 댓글 없음.

프론트와 함께(`npm run dev`, 백엔드 8087)

- [ ] `/pokemon/list`: ♥가 보이고, 누르면 채워지고, "♥ 즐겨찾기만 (N)"으로 걸러진다.
- [ ] `/pokemon/25`: 헤더 아래 ♥ 토글. 로그아웃 상태면 "♡ 로그인하고 즐겨찾기" 링크.
- [ ] 사이드바 사람 아이콘 → 로그인 상태면 `/me`, 아니면 `/auth/login`.
- [ ] `/me`: 프로필·글·댓글이 보이고 수정이 저장된다. 중복 닉네임에 "이미 사용 중인 닉네임입니다."
