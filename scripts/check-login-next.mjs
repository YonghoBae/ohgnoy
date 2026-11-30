// 실행: node --experimental-strip-types scripts/check-login-next.mjs
// ?next=로 다른 사이트에 보내는 우회 입력이 막히는지 본다(테스트 러너가 없어서 assert만 쓴다).
import assert from 'node:assert';
import { loginPath, safeNext } from '../src/lib/user/loginNext.ts';

for (const bad of ['/\\evil.com', '/\t/evil.com', '/\n/evil.com', '//evil.com', 'https://evil.com', null, '', 'posts'])
  assert.equal(safeNext(bad), null, JSON.stringify(bad));
assert.equal(safeNext('/posts/1?x=1#c'), '/posts/1?x=1#c');
assert.equal(loginPath('/\\evil.com'), '/auth/login');
assert.equal(loginPath('/me'), '/auth/login?next=%2Fme');
console.log('loginNext ok');
