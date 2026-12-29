// node tools/합판따름시험.mjs — 단품자동.js 판따름 규칙 확인(자료 없이)
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
const ctx = { window:{}, document:{ getElementById: () => 1 } }; vm.runInNewContext(fs.readFileSync(new URL('../단품자동.js', import.meta.url), 'utf8'), ctx);
const 단 = { A:['x'], B:['x'], C:['y'], D:[] }, 정 = (p, 품) => ({ 단:단[p], 이름: 품 === '가와' ? ['측판R', '측판L'] : [품], 빈: 품 !== '가와' && 품 !== '상판' });
const 봄 = (합, p, 품, 사 = '1*1') => { const r = ctx.window.단품자동.판따름(합, 정)([p, 품, 사].join('\t')); return r.손 ? '손' + r.v : r.갈 ? '갈림' : r.v || ''; };
const a = { 'A\t가와\t1*1':'흰' };
assert.equal(봄(a, 'A', '가와'), '손흰');
assert.equal(봄(a, 'A', '가와', '2*2'), '흰');          // 같은 제품명
assert.equal(봄(a, 'B', '가와'), '흰');                 // 단품 겹침
assert.equal(봄(a, 'C', '가와'), '');                   // 다른 제품
assert.equal(봄(a, 'A', '상판'), '');                   // 다른 부속
assert.equal(봄({ 'D\t쫄대\t1*1':'흰' }, 'D', '쫄대', '2*2'), '흰');   // 부속명 없음 = 품목명
assert.equal(봄({ ...a, 'B\t가와\t1*1':'검' }, 'A', '가와', '2*2'), '갈림');
assert.equal(봄({ ...a, 'B\t가와\t1*1':'' }, 'B', '가와'), '손');       // 사람이 비운 줄
assert.equal(봄({ 'A\t가와\t1*1':'' }, 'B', '가와'), '');              // 지우면 같이 사라짐
console.log('통과');
