/* 이름맞음.js 시험 — node 발주역입력/tools/이름맞음시험.mjs */
import assert from 'node:assert/strict'; globalThis.window = globalThis; await import('../이름맞음.js');
const N = globalThis.이름맞음, 우 = '(h)그로잉핏 베이비 옷장_C크림버치';
assert.deepEqual(['플레인800책장A/B형/(W)', '리오 수납장(B)', 우, '베이비옷장(W)+블랙필름', '베이직 화장대(NO)', '옷장'].map(N.색), ['w', 'bk', 'giv', 'w', 'no', '']);
const 명 = ['토리옷장(GIV)', '베이비하프옷장(GIV)+자작필름', '베이비옷장(W)+블랙필름', '베이비옷장(GIV)+자작필름', '킨포크 옷장(W)'], 연 = p => p === '베이비옷장(W)+블랙필름' ? ['(h)그로잉핏 베이비 옷장_W화이트'] : [];
const 잼 = N.명세잼(명, 연, 우), 줄 = N.차례(명, p => [잼(p), N.색점(우, p)]);
assert.deepEqual(줄.slice(0, 3), ['베이비옷장(GIV)+자작필름', '베이비옷장(W)+블랙필름', '베이비하프옷장(GIV)+자작필름']);
assert.equal(N.명세잼(['낮은 미니멀2D(W)'], () => [], '플레인 책장 800-C')('낮은 미니멀2D(W)'), 0);   // 안 겹침 = 0
const 목 = [{ 이름:'토리 옷장', 코드:'t' }, { 이름:'그로잉핏 베이비 옷장_B블랙', 코드:'b' }, { 이름:우, 코드:'C' }];
assert.deepEqual(N.단품차례(목, { 모들:['c'], 이름:우 }, '베이비옷장(GIV)+자작필름').map(d => d.코드), ['C', 'b', 't']);
console.log('통과');
