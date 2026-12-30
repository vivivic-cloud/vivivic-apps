/* 업체별단품 v1.31.0 역입력 연결 · 쓰는 법: node 발주역입력/tools/역입력연결시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const s = fs.readFileSync(new URL('../업체별단품.html', import.meta.url), 'utf8'), a = s.indexOf('function 역품번(');
const 역품번 = new Function(s.slice(a, s.indexOf('function 묶음나눔', a)) + ';return 역품번')();
const 완료 = new Map([['n_X', {}], ['n_Y', {}]]);
assert.equal(역품번('b_X', ' N_x ', 완료), 'n_X');     // 등록된 글자 그대로
assert.equal(역품번('b_X', 'b_Z', 완료), null);        // 미등록 품번에는 안 이음
assert.equal(역품번('n_x', 'n_Y', 완료), null);        // 이미 등록된 단품은 안 이음
assert.equal(역품번('', 'n_Y', 완료), null);
const m = s.indexOf('function 묶음나눔('), 나눔 = new Function(s.slice(m, s.indexOf('function 역연결글', m)) + ';return 묶음나눔')();
const 꼴 = (글, 링크) => 나눔(글.split(' '), r => r.replace('*', ''), 링크, r => r.endsWith('*')).map(t => t.map(z => (z.딸 ? '>' : '') + z.r + (z.묶 && z.끝 ? '|' : '')).join(' '));
const 이 = { b_x:{ 품번:'n_X' }, c_x:{ 품번:'n_X' } };
assert.deepEqual(꼴('b_X a n_X d', 이), ['a n_X >b_X| d', '']);            // 등록 품번 자리, 등록이 첫 줄
assert.deepEqual(꼴('b_X a n_X* c_X* d*', 이), ['a n_X* >b_X >c_X*|', 'd*']);   // 셋 · 표가 나뉘면 본 표로
assert.deepEqual(꼴('b_X a', 이), ['b_X a', '']);                         // 등록 품번이 다른 업체 = 제자리
assert.deepEqual(꼴('a b_X n_X a', {}), ['a b_X n_X a', '']);             // 풀면 원래대로 · 같은 코드 두 줄은 안 묶음
console.log('역입력연결 8 맞음');
