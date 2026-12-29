/* 업체별단품 v1.30.0 흐름 위치 · 쓰는 법: node 발주역입력/tools/단품흐름시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const s = fs.readFileSync(new URL('../업체별단품.html', import.meta.url), 'utf8'), a = s.indexOf('function 흐름자리(');
const 자리 = new Function(s.slice(a, s.indexOf('const 흐름날', a)) + ';return 흐름자리')();
const 줄 = [{ 전:'A', 후:'B', 날:'2026-01-07' }, { 전:'b', 후:'C', 날:'2026-05-11' }], 위 = (c, z = 줄) => (자리(c, z) || {}).위;
assert.deepEqual(['a', 'B', 'c', 'x', ''].map(c => 위(c)), ['옛', '중간', '지금', undefined, undefined]);
const 되 = [...줄.slice(0, 1), { 전:'B', 후:'A', 날:'2026-03-02' }];   // 되돌아감
assert.deepEqual([위('A', 되), 위('B', 되)], ['지금', '중간']);
console.log('단품흐름 7 맞음');
