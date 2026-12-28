/* 그로잉핏 화이트 필름 = 1T 블랙 · 백판넬 재단 = 경기산업(영림원품목등록 v2.425.0) — node 발주역입력/tools/그로화이트시험.mjs · 지어낸 자료, 바깥 통신 없음 */
import fs from 'node:fs'; import assert from 'node:assert/strict';
const S = fs.readFileSync(new URL('../영림원품목등록.js', import.meta.url), 'utf8');
const 줄 = 앞 => { const x = S.split('\n').find(l => l.startsWith(앞)); assert.ok(x, 앞); return x; };
const 품명 = { A:'(K)그로잉핏 2단 책장 A_화이트', B:'(완)그로잉핏 2단 책장 A_블랙', C:'베이직 2단 옷장 화이트' }, 색모 = new Map([['a', new Set(['A'])], ['b', new Set(['B'])], ['c', new Set(['C'])], ['ac', new Set(['A', 'C'])], ['a12', new Set(['A'])]]);
const 시트 = { a:'pb_18_ld_wt', b:'', c:'pb_18_ld_wt', ac:'pb_18_ld_wt', a12:'pb_12_mo_be' };
const 짝 = new Function('색모', '품목칸', '품명들', '시트코', '매칭값', '시트짝표', `${줄('const 그로화이트')}\n${줄('const 시트짝of')}\nreturn 시트짝of;`)(색모, [], () => new Map(Object.entries(품명)), (p, k) => k === '합판코드' ? 시트[p] : '', () => null, { 합판코드:{ pb_18_ld_wt:['PB18T_201','18'], pb_12_mo_be:['pb-12-oc-beoc','12'] }, 필름코드:{} });
assert.deepEqual(['a', 'b', 'c', 'ac', 'a12'].map(p => (짝(p, '필름코드') || [''])[0]), ['tr_1*18_bk', '', '', '', '']);
const i = S.indexOf('function 부속워크'), 몸 = S.slice(i, S.indexOf('/* v2.414.0', i)), 업 = (t, 두, 완) => { const z = new Function('공꼬리', '값', '완료잠긴번', '시간값', '표준값', 몸 + '\nreturn 부속워크;')(new Map([['x', t]]), () => 두, () => !!완, 0, 0)('x', '재단'); return z && z.wc; };
assert.deepEqual([업('백판넬(2.7t)', ''), 업('백판넬(2.7t)', '2.7'), 업('백판넬', '18'), 업('측판L', ''), 업('백판넬(2.7t)', '', true)], ['경기산업', '경기산업', null, null, null]);
console.log('그로화이트 10 맞음');
