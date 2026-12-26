// 등록저장이 지난 제품 조각까지 다시 쓰지 않는지(v2.399.0 · 입력폼 v600) — 창고 안 씀. node 발주역입력/tools/저장속도시험.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const 뿌리 = new URL('../../', import.meta.url), 읽 = p => fs.readFileSync(new URL(p, 뿌리), 'utf8');
const 사이 = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert(i >= 0 && j > i, a); return s.slice(i, j); };
const 표 = 읽('발주역입력/영림원품목등록.js'), 폼 = 읽('영림원외주입력/입력폼.js');

/* 1. 차례잇기 — 늘 커지고, 남길 수 있는 번호는 가장 많이 남김 */
const 잇 = vm.runInThisContext('(() => {' + 사이(표, 'function 차례잇기(', 'function 보내기틀(') + ';return 차례잇기;})()'), U = undefined;
assert.deepEqual(잇([U, U, U]), [0, 1, 2]); assert.deepEqual(잇([]), []); assert.deepEqual(잇([0, 1, 2]), [0, 1, 2]);
assert.deepEqual(잇([U, 0, 1]), [-1, 0, 1]); assert.deepEqual(잇([0, U, 1, U]), [0, 0.5, 1, 2]);
assert.deepEqual(잇([9, 1, 2, 3]), [0, 1, 2, 3], '맨 뒤 줄이 맨 앞으로 = 한 줄만 새 번호');
{ let v = [0, 1]; for(let i = 0; i < 200; i++){ v = 잇([v[0], U, ...v.slice(1)]); assert(v.every((x, j) => !j || x > v[j - 1]), '사이가 다 차도 커짐'); } }
for(let n = 0; n < 500; n++){ const a = Array.from({ length:12 }, () => Math.random() < .3 ? U : Math.floor(Math.random() * 20)), b = 잇(a); assert(b.every((x, j) => Number.isFinite(x) && (!j || x > b[j - 1])), JSON.stringify(a)); }

/* 2. 결과 견줌 — 칸 차례 무관, 값이 다르면 다름 · 등록저장 = 저장한 문서의 줄만 */
const c = vm.createContext({ console });
vm.runInContext(사이(폼, 'function resSame(', 'function bdResOf(') + 사이(폼, 'function yinResSync(){', 'var yinDraw=') + `
  var db={pubSet:1},YIN_ST={},WERR={},씀=[],data={items:[]},YIN=[{id:'품목',key:'items'}],D={'결과':{}};
  function yinDoc(){return D;}function mixRows(){return data.items.map(function(d){return {'열쇠':d.k};});}
  function yinMine(c,k){return data.items.filter(function(d){return d.k===k;})[0];}
  function bdResOf(d){return {'상태':d.s,'이유':'','때':d.t};}function nwPub(id,D,p){씀=씀.concat(p);return Promise.resolve();}`, c);
const 돌 = (옛, 줄, 만) => { c.옛 = 옛; c.줄 = 줄; c.만 = 만; return vm.runInContext(`씀=[];YIN_ST={};D={'결과':옛};data.items=줄;RES_ONLY=만;yinResSync();RES_ONLY=null;씀.map(function(x){return x[0][1];}).join()`, c); };
const 줄 = [{ id:'1', k:'가', s:'완료', t:'t1' }, { id:'2', k:'나', s:'대기', t:'t2' }], 가 = { 때:'t1', 이유:'', 상태:'완료' };
assert.equal(돌({ 가 }, 줄, null), '나', '칸 차례만 다름 = 안 씀');
assert.equal(돌({ 가:{ ...가, 때:'t0' } }, 줄, null), '가,나'); assert.equal(돌({ 가:{ ...가, 때:'t0' } }, 줄, { 2:1 }), '나', '방금 저장한 줄만');
console.log('저장속도시험 통과');
