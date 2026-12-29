/* 완료 품번 화면 = 입력폼 문서 값 · 등록 전 품번 = 셈 그대로 · 셈 자료(보내기가 쓰는 것) 안 바뀜 — node 발주역입력/tools/완료표시시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const 글 = fs.readFileSync(new URL('../영림원품목등록.js', import.meta.url), 'utf8'), a = 글.indexOf('const 폼완문 ='), b = 글.indexOf('function BOM다시(){');
assert(a > 0 && b > a);
const 칸 = ['모품목번호', '공정', '하위품번', '소요량(분자)', '소요량(분모)'];
const 문서 = { 소요자재:{ A:{ status:'완료', flow:'재단-엣지', procs:[{ pcode:'A_c' }, { pcode:'A' }], mats:[{ proc:'재단', ccode:'판', qn:'1', qd:'8' }] }, B:{ status:'대기', mats:[{ ccode:'x' }] } },
  BOM:{ A:{ status:'완료', pcode:'A', rows:[{ proc:'엣지', ccode:'A_c', qn:'1', qd:'1' }] }, A_c:{ status:'완료', pcode:'A_c', rows:[{ proc:'재단', ccode:'판', qn:'1', qd:'8' }] }, B:{ status:'대기', rows:[] } } };
const 짠 = [{ v:['B', '재단', '새판', 1, 4], m:'B' }];
const window = { 폼로그인:true, 폼결과:1 }, 폼결과 = { 문서:(n, p) => 문서[n][p] || null };
const { 소요폼줄, BOM화면줄 } = new Function('window', '폼결과', '칸글', 'BOM줄짜기', '보일품목', 글.slice(a, b) + 'return { 소요폼줄, BOM화면줄 };')(window, 폼결과, c => String((c && typeof c === 'object' ? c.v : c) ?? '').trim(), () => 짠, () => [{ p:'A' }, { p:'B' }]);
const 머 = p => [p + '명', p, '', '', '', '', '', ''], 셈 = { 공정:[머('A'), 머('B')], 소요자재:[[...머('A'), 1, '재단', '', ''], [...머('B'), 1, '재단', '', '새판']] }, 전 = JSON.stringify(셈);
const 뒤 = 소요폼줄(셈).소요자재;
assert.deepEqual([뒤[0][7], 뒤[0][11], 뒤[0][14], 뒤[0][15]], ['재단-엣지', '판', '1', '8']); assert.equal(뒤[1], 셈.소요자재[1]); assert.equal(JSON.stringify(셈), 전);
const 줄 = BOM화면줄(칸); assert.equal(줄[0], 짠[0]); assert.deepEqual(줄.slice(1).map(r => r.v), [['A_c', '재단', '판', '1', '8'], ['A', '엣지', 'A_c', '1', '1']]);
window.폼로그인 = false; assert.deepEqual(BOM화면줄(칸), 짠); console.log('통과');
