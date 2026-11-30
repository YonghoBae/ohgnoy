# 게시글 확장 API: 조회수 · 수정/삭제 · 태그 (백엔드 직접 구현용)

프론트는 `feat/posts-extras` 브랜치에 이미 붙어 있다. 백엔드가 아래대로 응답하면 따로 손대지 않아도
동작한다. 필드가 없거나 엔드포인트가 없을 때(404/405)는 프론트가 숨기거나 "서버가 아직 … 기능을
지원하지 않습니다"라고 띄운다.

경로는 `~/workspace/ohgnoy/backend.ohgnoy-spring/src/main/java/backend/ohgnoy/` 기준이다.

## 공통 규칙

- `GET /posts`, `GET /posts/{id}`, `PUT /posts/{id}`, `POST /posts`는 지금처럼 **감싸지 않은**
  `PostResponseDto`를 돌려준다. 새 DELETE 두 개는 댓글·좋아요처럼 `ApiResponseDto`로 감싼다.
- 에러 본문은 전부 `ErrorResponseDto` `{ "code": 4041, "message": "..." }`. 프론트는 `message`를
  화면에 쓰지 않고 `code`로 한국어 문구를 고른다.
- 인증: `SecurityConfig`의 GET permitAll(`/posts`, `/posts/*`, …)은 그대로 둔다. `PUT`·`DELETE`는
  `anyRequest().authenticated()`에 걸리니 설정을 바꿀 필요가 없다. 토큰이 없으면 지금처럼 빈 403이
  나가고, 프론트는 이를 "로그인 만료"로 보여 준다.
- `?tag=`는 쿼리 문자열이라 `"/posts"` 매처에 그대로 걸린다(추가 설정 없음).

### 에러 코드

| 코드 | HTTP | 이름 | 상태 |
|---|---|---|---|
| 4041 | 404 | `POST_NOT_FOUND` | 있음. 없는 글·숨김(삭제된) 글 |
| 4031 | 403 | `POST_FORBIDDEN` | 있음. 수정에 이미 쓰는 중, 삭제에도 재사용. 메시지를 `"Only the author can modify or delete this post."`로 넓히기 |
| 4011 | 401 | `LOGIN_REQUIRED` | 있음 |
| **4042** | 404 | `COMMENT_NOT_FOUND` | 새로. `backend-todo.md`에 이름만 적혀 있던 것 |
| **4032** | 403 | `COMMENT_FORBIDDEN` | 새로. 역시 `backend-todo.md`에 이름만 있던 것 |
| **4004** | 400 | `TAG_INVALID` | 새로. 태그 6개 이상이거나 20자 초과 |

`ErrorCode.java`에 추가할 줄:

```java
POST_FORBIDDEN(403, 4031, "Only the author can modify or delete this post."),
COMMENT_FORBIDDEN(403, 4032, "Only the author can delete this comment."),
COMMENT_NOT_FOUND(404, 4042, "Comment not found."),
TAG_INVALID(400, 4004, "Up to 5 tags, each 1 to 20 characters."),
```

(`backend-todo.md`의 이메일 재발송 제한 4290과는 겹치지 않는다.)

---

## 1. 조회수

### GET /posts/{postId} — 조회하면서 1 올림

- 인증: 없음(공개)
- 응답 200 (`PostResponseDto`, 새 필드 굵게):

```json
{
  "postId": 1,
  "title": "싱글 랭크배틀 시즌 12 후기",
  "excerpt": "본문…",
  "coverImage": null,
  "date": "2026-09-28T10:00:00Z",
  "author": { "userId": 7, "nickname": "오그노이" },
  "viewCnt": 129,
  "tags": ["포켓몬", "랭크배틀"]
}
```

- 응답에는 **올린 뒤의 값**을 담는다.
- 에러: 4041(없는 글·숨김 글). 숨김 글은 조회수를 올리지 않는다.
- `GET /posts` 목록도 같은 DTO라 `viewCnt`가 같이 나간다(목록 조회는 올리지 않음).

### DB

`post.view_cnt`는 이미 있다(`Post.viewCnt`, `nullable = false`). 옛 행에 NULL이 없는지만 확인:

```sql
SELECT count(*) FROM post WHERE view_cnt IS NULL;   -- 0이 아니면 ↓
UPDATE post SET view_cnt = 0 WHERE view_cnt IS NULL;
```

### 구현 순서

1. `repository/PostRepository.java`에 원자적 증가 쿼리:

   ```java
   @Modifying(clearAutomatically = true)
   @Query("update Post p set p.viewCnt = p.viewCnt + 1 where p.postId = :postId")
   int incrementViewCnt(@Param("postId") Integer postId);
   ```

   `post.setViewCnt(post.getViewCnt() + 1)`(dirty checking)로 하지 말 것.
   `modifyDate`의 `@UpdateTimestamp`가 조회할 때마다 바뀌고, 동시 조회에서 값이 덮여 사라진다.
   벌크 JPQL은 `@UpdateTimestamp`를 거치지 않는다.
2. `service/PostService.getPost`:

   ```java
   @Transactional
   public PostResponseDto getPost(Integer postId){
       getVisiblePost(postId);                 // 없는/숨김 글이면 4041, 조회수도 안 올라감
       postRepository.incrementViewCnt(postId);
       Post post = getVisiblePost(postId);     // clearAutomatically라 새 값으로 다시 읽힌다
       return PostResponseDto.from(post, tagNamesOf(post));  // tagNamesOf는 3번 태그 참고
   }
   ```

3. `dto/PostResponseDto.java`에 `private Integer viewCnt;`와 `private List<String> tags;`를
   `author` 뒤에 추가하고 `from(Post post, List<String> tags)`로 바꾼다. 태그를 아직 안 만들었다면
   `List.of()`를 넘겨도 된다.

### 알아 둘 것

- 프론트 `npm run dev`는 React StrictMode라 상세 진입마다 GET이 두 번 나가 **개발 모드에서만** 2씩
  오른다. `npm start`/배포에선 1.
- 수정 페이지(`/posts/{id}/edit`)가 기존 값을 채우려고 같은 GET을 부르므로 그때도 1 오른다.
  신경 쓰이면 작성자 본인 조회는 안 올리는 식으로 바꾸면 되지만, 지금 GET은 토큰을 안 보내서
  백엔드가 본인인지 모른다. 지금은 그냥 둔다.
- 새로고침마다 오른다(IP·사용자별 중복 제거 없음). 필요해지면 그때.

### 테스트

- [ ] `curl -s localhost:8087/posts/1 | jq .viewCnt`를 두 번 → 값이 1씩 오른다
- [ ] 두 번째 응답의 `viewCnt`가 DB `SELECT view_cnt FROM post WHERE post_id=1`과 같다
- [ ] `modify_date`가 조회로 바뀌지 않는다
- [ ] 숨김 글(`display_yn=false`) GET → 404 `{code:4041}`, 조회수 그대로
- [ ] `GET /posts` 각 항목에 `viewCnt`가 있고, 목록 조회로는 안 오른다

---

## 2. 게시글 수정 · 삭제, 댓글 삭제 (작성자만)

### PUT /posts/{postId} — 수정 (이미 있음, 조금 손봄)

- 인증: 필요(Bearer)
- 요청: `multipart/form-data`
  - `data` 파트(`application/json`):

    ```json
    { "title": "새 제목", "excerpt": "새 본문", "tags": ["포켓몬", "후기"] }
    ```

  - `coverImage` 파트(선택): 없으면 **기존 표지 유지**(지금 코드 그대로). 표지 지우기는 범위 밖.
- 응답 200: 위 `PostResponseDto`(바뀐 값, `viewCnt`, `tags` 포함). 프론트는 `postId`만 보고
  상세로 이동한다.
- 에러: 4041(없는/삭제된 글), 4031(작성자 아님), 4004(태그 규칙 위반), 빈 403(토큰 없음/만료)
- 손볼 점 (`PostService.modifyPost`):
  - `postRepository.findById(...)` → `getVisiblePost(postId)`. 지금은 삭제(숨김)된 글도 수정된다.
  - 작성자 비교를 private 메서드로 뽑아 삭제에서 재사용:

    ```java
    private static void checkAuthor(Post post, User user) {
        if (user == null || !Objects.equals(post.getAuthor().getUserId(), user.getUserId())) {
            throw new CustomException(ErrorCode.POST_FORBIDDEN);
        }
    }
    ```

  - `tags` 처리는 3번 참고(`null`이면 그대로, 배열이면 통째로 교체).

### DELETE /posts/{postId} — 게시글 삭제(소프트)

- 인증: 필요
- 요청 본문: 없음
- 응답 200:

  ```json
  { "code": 2000, "message": "Post deleted", "data": null }
  ```

  프론트 `unwrap`이 `code === 2000`이고 `data` 키가 **있는지** 본다. `ApiResponseDto`는
  `@JsonInclude(NON_NULL)`이 없어 `"data": null`이 그대로 나가니 그대로 쓰면 된다.
- 에러: 4041(없는 글·이미 삭제), 4031(작성자 아님), 빈 403
- DB 변경 없음. `display_yn = false`만 세운다. 댓글·좋아요·태그 행은 남기고,
  `getVisiblePost`가 이미 상세·댓글·좋아요를 4041로 막는다. 목록에선 `isVisible`로 빠진다.
- 구현:

  ```java
  // PostController
  @Operation(summary = "게시글 삭제 (작성자만, 숨김 처리)")
  @DeleteMapping("/{postId}")
  public ResponseEntity<ApiResponseDto<Void>> deletePost(@PathVariable Integer postId,
                                                         @AuthenticationPrincipal User user) {
      postService.deletePost(postId, user);
      return ResponseEntity.ok(new ApiResponseDto<>(2000, "Post deleted", null));
  }

  // PostService
  @Transactional
  public void deletePost(Integer postId, User user) {
      Post post = getVisiblePost(postId);
      checkAuthor(post, user);
      post.setDisplayYn(false);   // dirty checking으로 UPDATE
  }
  ```

### DELETE /posts/{postId}/comments/{commentId} — 댓글 삭제(하드)

- 인증: 필요
- 요청 본문: 없음
- 응답 200: `{ "code": 2000, "message": "Comment deleted", "data": null }`
- 에러: 4011(user null), 4041(글이 없거나 숨김), **4042**(댓글이 없거나 **다른 글의 댓글**),
  **4032**(댓글 작성자 아님), 빈 403
- 권한: 댓글 작성자 본인만. 글 작성자가 남의 댓글을 지우는 기능은 넣지 않는다(프론트도 본인
  댓글에만 버튼을 띄운다).
- DB 변경 없음. 단 `Like.comment` FK 때문에 그 댓글의 좋아요 행을 먼저 지워야 한다.
- 구현:

  ```java
  // CommentRepository
  Optional<Comment> findByCommentIdAndPost(Integer commentId, Post post);

  // LikeRepository — 파생 삭제로 둔다. JPQL로 쓰면 엔티티 이름 Like가 LIKE 키워드와 부딪힌다.
  void deleteByComment(Comment comment);

  // CommentController
  @Operation(summary = "댓글 삭제 (작성자만)")
  @DeleteMapping("/{postId}/comments/{commentId}")
  public ResponseEntity<ApiResponseDto<Void>> deleteComment(@PathVariable Integer postId,
                                                            @PathVariable Integer commentId,
                                                            @AuthenticationPrincipal User user) {
      commentService.deleteComment(postId, commentId, user);
      return ResponseEntity.ok(new ApiResponseDto<>(2000, "Comment deleted", null));
  }

  // CommentService (LikeRepository를 final 필드로 주입)
  @Transactional
  public void deleteComment(Integer postId, Integer commentId, User user) {
      if (user == null) throw new CustomException(ErrorCode.LOGIN_REQUIRED);
      Post post = postService.getVisiblePost(postId);
      Comment comment = commentRepository.findByCommentIdAndPost(commentId, post)
              .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));
      if (!Objects.equals(comment.getAuthor().getUserId(), user.getUserId())) {
          throw new CustomException(ErrorCode.COMMENT_FORBIDDEN);
      }
      likeRepository.deleteByComment(comment);
      commentRepository.delete(comment);
  }
  ```

### 프론트가 보여 주는 문구 (참고)

| 받은 것 | 화면 |
|---|---|
| 4011 / 빈 401·403 | 로그인이 만료되었을 수 있습니다. 다시 로그인한 뒤 시도하세요. |
| 4031 / 4032 | 작성자만 삭제(저장)할 수 있습니다. |
| 4041 | 게시글을 찾을 수 없습니다. 이미 삭제되었을 수 있어요. |
| 4042 | 댓글을 찾을 수 없습니다. 이미 삭제되었을 수 있어요. |
| 4004 | 태그는 5개까지, 각 20자 이하로 입력해주세요. |
| code 없는 404 / 405 | 서버가 아직 삭제(저장) 기능을 지원하지 않습니다. |

수정·삭제 버튼은 `GET /users/token`의 `userId`가 `author.userId`와 같을 때만 뜬다. 권한 검사는
어디까지나 백엔드 몫이다.

### 테스트

- [ ] 작성자 토큰으로 `PUT` → 200, 제목·본문 바뀜, `coverImage` 없이 보내면 표지 유지
- [ ] 다른 사용자 토큰으로 `PUT`/`DELETE /posts/1` → 403 `{code:4031}`
- [ ] 토큰 없이 `DELETE /posts/1` → 빈 403(지금 동작), DB 그대로
- [ ] 작성자 `DELETE /posts/1` → 200 `{code:2000, data:null}`, 목록에서 빠짐, `GET /posts/1`·댓글·좋아요 → 4041
- [ ] 삭제된 글에 `DELETE`/`PUT` 다시 → 4041
- [ ] 좋아요가 달린 본인 댓글 삭제 → 200, `like` 행도 사라짐(FK 에러 없음)
- [ ] 남의 댓글 삭제 → 403 `{code:4032}` / 없는 댓글 → 404 `{code:4042}`
- [ ] 글 1의 댓글 id로 `DELETE /posts/2/comments/{id}` → 4042

```bash
T=$(curl -s -X POST localhost:8087/users/login -H 'Content-Type: application/json' \
  -d '{"email":"me@x.com","password":"..."}' | jq -r .data)
curl -s -X DELETE localhost:8087/posts/1 -H "Authorization: Bearer $T"
curl -s -X DELETE localhost:8087/posts/1/comments/3 -H "Authorization: Bearer $T"
curl -s -X PUT localhost:8087/posts/1 -H "Authorization: Bearer $T" \
  -F 'data={"title":"t","excerpt":"e","tags":["a","b"]};type=application/json'
```

---

## 3. 태그

### 규칙 (프론트와 같음)

- 글당 최대 **5개**, 태그 하나 **1~20자**.
- 정규화: 앞뒤 공백 제거 → 앞의 `#` 제거 → 다시 공백 제거. 빈 문자열은 버린다.
  대소문자는 그대로(`Next.js`와 `next.js`는 다른 태그).
- 한 글 안의 중복은 조용히 하나로 합친다. 순서는 입력 순서 유지.
- 5개 초과 또는 20자 초과 → 400 `{code:4004}`. 조용히 자르지 않는다.

### POST /posts, PUT /posts/{postId} — `data` 파트에 `tags`

```json
{ "title": "제목", "excerpt": "본문", "tags": ["포켓몬", "랭크배틀"] }
```

- `POST`: `tags`가 없거나 `null`이면 태그 없음.
- `PUT`: `tags`가 **없거나 `null`이면 기존 태그 유지**, 배열이면(빈 배열 포함) **통째로 교체**.
  프론트 수정 페이지는 항상 배열을 보낸다.
- 지금 백엔드는 모르는 필드를 무시하므로(Spring Boot 기본 `FAIL_ON_UNKNOWN_PROPERTIES=false`),
  구현 전에도 프론트의 글쓰기·수정은 깨지지 않고 태그만 버려진다.

### 응답 — `PostResponseDto.tags`

`GET /posts`, `GET /posts/{id}`, `POST`, `PUT` 모두 `"tags": ["포켓몬", "랭크배틀"]`.
태그가 없으면 `[]`(null 말고).

### GET /posts?tag={name} — 태그로 거르기

- 인증: 없음
- `tag`는 위 규칙으로 정규화한 뒤 **정확히 일치**. 비었거나 없으면 전체 목록.
- 응답: 지금과 같은 배열. 해당 태그가 없으면 `[]`(404 아님).
- 프론트는 백엔드가 `tag`를 무시해도 받은 `tags`로 한 번 더 거른다. 그래서 백엔드가 `tags`를
  보내기 전까지는 태그 필터 결과가 늘 비어 보인다.

### DB / 엔티티

`tags`, `post_tags` 테이블은 이미 있다(`Tag`, `PostTag`, 안 쓰는 중). **컬럼은 그대로 두고** 자바
필드만 고친다. 필드명의 `_`는 Spring Data 파생 쿼리에서 경로 구분자로 읽혀 `findByTag_id` 같은
메서드가 엉뚱하게 해석된다.

```java
// entity/Tag.java — 컬럼명은 유지
@Id @GeneratedValue(strategy = GenerationType.IDENTITY)
@Column(name = "tag_id")
private Integer tagId;

@Column(name = "tagname", nullable = false, length = 20, unique = true)
private String tagName;
// tagdesc, registdate, … 나머지는 그대로

// entity/PostTag.java — Integer id 대신 연관관계, 컬럼명 동일
@Id @GeneratedValue(strategy = GenerationType.IDENTITY)
@Column(name = "post_tag_id")
private Integer postTagId;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "post_id", nullable = false)
private Post post;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "tag_id", nullable = false)
private Tag tag;
```

`ddl-auto=update`는 기존 테이블에 유니크·FK를 믿을 만하게 붙여 주지 않는다. 직접 실행:

```sql
-- 먼저 중복이 없는지 (지금은 둘 다 비어 있을 것)
SELECT tagname, count(*) FROM tags GROUP BY tagname HAVING count(*) > 1;
SELECT post_id, tag_id, count(*) FROM post_tags GROUP BY 1, 2 HAVING count(*) > 1;

CREATE UNIQUE INDEX IF NOT EXISTS tags_tagname_uq ON tags (tagname);
CREATE UNIQUE INDEX IF NOT EXISTS post_tags_post_tag_uq ON post_tags (post_id, tag_id);
CREATE INDEX IF NOT EXISTS post_tags_tag_idx ON post_tags (tag_id);
ALTER TABLE post_tags ADD CONSTRAINT post_tags_post_fk FOREIGN KEY (post_id) REFERENCES post (post_id);
ALTER TABLE post_tags ADD CONSTRAINT post_tags_tag_fk  FOREIGN KEY (tag_id)  REFERENCES tags (tag_id);
-- 이미 같은 이름의 FK가 있으면 ALTER는 에러가 난다. \d post_tags 로 먼저 확인.
```

### 구현 순서

1. `repository/TagRepository.java`, `repository/PostTagRepository.java` 새로:

   ```java
   public interface TagRepository extends JpaRepository<Tag, Integer> {
       Optional<Tag> findByTagName(String tagName);
   }

   public interface PostTagRepository extends JpaRepository<PostTag, Integer> {
       @Query("select pt.tag.tagName from PostTag pt where pt.post = :post order by pt.postTagId")
       List<String> findTagNames(@Param("post") Post post);

       // 파생 deleteByPost를 쓰지 말 것: Hibernate는 flush 때 INSERT를 DELETE보다 먼저 보내서
       // 같은 태그를 다시 달면 (post_id, tag_id) 유니크에 걸린다. 벌크 삭제는 즉시 실행된다.
       @Modifying
       @Query("delete from PostTag pt where pt.post = :post")
       void deleteAllByPost(@Param("post") Post post);
   }
   ```

2. `dto/PostRequestDto.java`, `dto/PostModifyRequestDto.java`에 `private List<String> tags;`.
3. `service/PostService.java` (두 리포지토리 주입):

   ```java
   static final int MAX_TAGS = 5;
   static final int MAX_TAG_LENGTH = 20;

   static String normalizeTag(String raw) {
       return raw == null ? "" : raw.strip().replaceFirst("^#+", "").strip();
   }

   // null이면 null(=변경 없음). 규칙 위반은 TAG_INVALID.
   static List<String> normalizeTags(List<String> raw) {
       if (raw == null) return null;
       LinkedHashSet<String> tags = new LinkedHashSet<>();
       for (String r : raw) {
           String t = normalizeTag(r);
           if (t.isEmpty()) continue;
           if (t.length() > MAX_TAG_LENGTH) throw new CustomException(ErrorCode.TAG_INVALID);
           tags.add(t);
       }
       if (tags.size() > MAX_TAGS) throw new CustomException(ErrorCode.TAG_INVALID);
       return List.copyOf(tags);
   }

   // ponytail: 새 태그를 두 요청이 동시에 만들면 tags 유니크에 걸려 500. 개인 사이트 규모라 둔다.
   private void replaceTags(Post post, List<String> names) {
       postTagRepository.deleteAllByPost(post);
       for (String name : names) {
           Tag tag = tagRepository.findByTagName(name).orElseGet(() -> {
               Tag t = new Tag();
               t.setTagName(name);
               return tagRepository.save(t);
           });
           PostTag pt = new PostTag();
           pt.setPost(post);
           pt.setTag(tag);
           postTagRepository.save(pt);
       }
   }

   private List<String> tagNamesOf(Post post) {
       return postTagRepository.findTagNames(post);
   }
   ```

   - `createPost`: 메서드에 `@Transactional`을 붙이고(지금 없음), 저장 **전에**
     `List<String> tags = normalizeTags(dto.getTags())`로 검증(잘못된 태그로 글만 저장되는 일 방지).
     `postRepository.save(post)` 뒤 `if (tags != null) replaceTags(saved, tags);`,
     `return PostResponseDto.from(saved, tags == null ? List.of() : tags);`
   - `modifyPost`: 같은 식. `tags != null`일 때만 `replaceTags`. 응답은 `tagNamesOf(post)`.
   - `getAllPosts(String tag)`:

     ```java
     String wanted = tag == null ? "" : normalizeTag(tag);
     return postRepository.findAll(Sort.by(...)).stream()
             .filter(PostService::isVisible)
             .map(p -> PostResponseDto.from(p, tagNamesOf(p)))
             .filter(dto -> wanted.isEmpty() || dto.getTags().contains(wanted))
             .toList();
     ```

     ponytail: 글마다 태그 쿼리 1번(N+1). `backend-todo.md` N+1 항목과 같이, 글이 많아지면
     `post_tags` 조인 쿼리 한 번 + 페이징으로.
4. `controller/PostController.listPosts`에 `@RequestParam(required = false) String tag`를 받아
   `postService.getAllPosts(tag)`로 넘긴다.
5. `PostResponseDto.from`은 지금 `PostService`에서만 부른다(점검 시점). 시그니처를 바꾸면 그 안의
   호출만 고치면 된다.

### 테스트

- [ ] `POST /posts` `tags:["#포켓몬"," 랭크배틀 ","포켓몬"]` → 응답 `tags:["포켓몬","랭크배틀"]`
- [ ] 태그 6개 / 21자 태그 → 400 `{code:4004}`, 글이 **만들어지지 않는다**
- [ ] `PUT` `tags` 빼고 보내기 → 기존 태그 유지 / `tags:[]` → 전부 제거
- [ ] `PUT`으로 같은 태그를 그대로 다시 보내도 500이 안 난다(flush 순서 문제 확인)
- [ ] 두 글에 같은 태그 → `tags` 테이블 행은 하나
- [ ] `GET /posts?tag=포켓몬` → 그 태그 글만 / `?tag=%23포켓몬`(`#포켓몬`)도 같은 결과 / 없는 태그 → `[]`
- [ ] 태그 없는 옛 글도 `"tags": []`로 나온다
- [ ] 숨김 글은 태그 필터 결과에도 안 나온다

```bash
curl -s 'localhost:8087/posts?tag=%ED%8F%AC%EC%BC%93%EB%AA%AC' | jq '.[].title'
curl -s -X POST localhost:8087/posts -H "Authorization: Bearer $T" \
  -F 'data={"title":"태그 테스트","excerpt":"본문","tags":["#포켓몬"," 랭크배틀 ","포켓몬"]};type=application/json' | jq .tags
```

---

## 끝나면

- `docs/backend-todo.md`의 "게시글·댓글 삭제" 항목 체크.
- 프론트 `src/lib/api/post.ts`의 `viewCnt?`, `tags?`는 옵셔널로 둬도 해가 없다. 확정되면 필수로
  바꿔도 된다.
