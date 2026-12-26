// node tools/누계묶음시험.mjs — 누계묶음.js 규칙 확인(자료 없이)
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
const ctx = { window:{} }; vm.runInNewContext(fs.readFileSync(new URL('../누계묶음.js', import.meta.url), 'utf8') + ';window.M=Map', ctx); const { 묶기 } = ctx.window.누계묶음, M = ctx.window.M;
const 줄 = (p, 품, 사, n = 1, 단가 = '100') => ({ p, 품, 사:new M([[사, n]]), 단:new M([[단가, n]]), 합:Array.from([n * 10, n * 1000]) });
const 봄 = (들, 이름 = {}, 단 = {}, 덧 = {}) => 묶기(들.map(g => ({ ...g, 합:vm.runInNewContext(JSON.stringify(g.합), ctx) })), { 사들:g => [...g.사.keys()], 단:p => 단[p] || [],
  이름:(g, s) => { const v = 이름[g.품 + '@' + s] || 이름[g.품] || ''; return { 글:v, 찬:!!v, 손:!v.startsWith('자') }; }, ...덧 });
const 수 = r => r.length, 합 = r => r.reduce((a, g) => a + g.합[1], 0);
let r = 봄([줄('플레인600책장(W)', '가와', '1790*289', 2, '100'), 줄('플레인 600책장(W)', '가와', '1790*289', 3, '120')], {}, { '플레인600책장(W)':['b'] });
assert.equal(수(r), 1); assert.equal(r[0].p, '플레인600책장(W)'); assert.equal(합(r), 5000); assert.equal(r[0].사.get('1790*289'), 5); assert.equal(r[0].단.size, 2); assert.equal(r[0].원.get('1790*289').length, 2);
assert.equal(수(봄([줄('A', '가와', '9*3'), 줄('A', '가와LR', '9*3')], { 가와:'측판', 가와LR:'측판' })), 1);           // 부속명·사이즈 같음
assert.equal(수(봄([줄('A', '가와', '9*3'), 줄('A', '가와LR', '9*3')])), 2);                                         // 부속명 없음 = 그대로
assert.equal(수(봄([줄('A', '가와', '9*3'), 줄('A', '가와LR', '20*3')], { 가와:'측판', 가와LR:'측판' })), 2);          // 사이즈 다름
assert.equal(수(봄([줄('A', '상판', '8*4'), 줄('A', '지판', '8*4')], { 상판:'상판', 지판:'지판' })), 2);
assert.equal(수(봄([줄('A', '윗판', '8*4'), 줄('A', '밑판', '8*4')], { 윗판:'자동', 밑판:'자동' })), 2);               // 자동 이름만 같음 = 안 합침
assert.equal(수(봄([줄('A', '지판', '8*4'), 줄('A', '지판(bottom)', '8*4')])), 1);
assert.equal(수(봄([줄('A 1', '문', '8*4'), 줄('A1', '문', '8*4')], {}, { 'A 1':['x'], A1:['y'] })), 1);              // 단품만 다름 = 합침
assert.equal(봄([줄('A 1', '문', '8*4'), 줄('A1', '문', '8*4')], {}, { 'A 1':['x'], A1:['y'] })[0].단다름, true);
assert.equal(봄([줄('A 1', '문', '8*4'), 줄('A1', '문', '8*4')], {}, { 'A 1':['x'] })[0].단다름, false);
assert.equal(수(봄([줄('A', '문', '8*4'), 줄('B', '문', '8*4')], { 문:'문짝' })), 2);                                 // 다른 제품
assert.equal(수(봄([줄('A 1', '선 반', '8*4'), 줄('A1', '선반', '8*4')], {}, {}, { 품같음:true })), 2);
console.log('통과');
