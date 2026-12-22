/* 품목엑셀.js 규칙 시험 — node tools/품목엑셀시험.mjs (자료 없음) */
import assert from 'node:assert'; import '../품목엑셀.js';
const { 머리, 고친칸, 엑셀글 } = globalThis.품목엑셀, 줄 = o => 머리.map(h => o[h] ?? '');
const a = 줄({ 행:'1', '제품 품번':'P', 품번:'P-a', 품명:'가_나', 공정흐름:'자동 · 재단', 엣지W:'2' }), b = 줄({ 행:'2', '제품 품번':'P', 품명:'가_다' }), 표 = (...z) => [['안내'], ['묶음'], 머리, ...z];
const 바 = (z, o) => z.map((v, i) => o[머리[i]] ?? v);
assert.deepEqual(고친칸(표(a, b), [a, b]), { 고침:[], 못:[] });                                             // 그대로 = 0
assert.deepEqual(고친칸(표(바(a, { 공정흐름:'', 엣지W:'' }), 바(b, { 색상:'자동 · 백색', 결보호:'자동고정 · O' })), [a, b]).고침, []);   // 지움·자동 표기 = 안 씀
assert.deepEqual(고친칸(표(바(b, { 부속명:'상판' }), 바(a, { 공정흐름:'재단-엣지', 엣지W:1 })), [a, b]).고침.map(x => [x.행, x.칸, x.v]), [['2','부속명','상판'], ['1','공정흐름','재단-엣지'], ['1','엣지W','1']]);   // 줄 차례 바뀌어도 행으로
assert.equal(고친칸(표(바(a, { '제품 품번':'Q', 엣지W:'1' })), [a, b]).못.length, 1);                            // 다른 제품 = 거절
assert.equal(고친칸(표(a, a), [a, b]).못.length, 1);                                                       // 같은 줄 두 번
assert.throws(() => 고친칸([['다른 표']], [a]));
const x = 엑셀글([{ v:a, s:a.map(() => 0), 보:['4','8'] }], { 올:['O'], 부:['상판 <R&L>'] });
assert.ok(x['xl/worksheets/sheet1.xml'].includes('"4,8"') && x['xl/worksheets/sheet2.xml'].includes('상판 &lt;R&amp;L&gt;'));
const y = 엑셀글([{ v:바(a, { 부속명:'자동고정 · 상판' }), s:a.map(() => 0), 보:['4'] }], { 공:['재단'], 부:['상판'] }, true);
assert.ok(y['xl/worksheets/sheet2.xml'].includes('자동 · 재단') && !y['xl/worksheets/sheet1.xml'].includes('sqref="G4'));   // 구글 시트 = 자동 값도 목록에 · 고정 칸은 목록 뺌
console.log('모두 맞음');
