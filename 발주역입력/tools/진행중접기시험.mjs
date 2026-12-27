// 12-27 「입력 중인 제품은 두고 새 제품만 등록저장」·「2.7T 백판넬 = 재단만」 시험 — 네트워크 없음. node 발주역입력/tools/진행중접기시험.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const 뿌리 = new URL('../../', import.meta.url), 읽 = p => fs.readFileSync(new URL(p, 뿌리), 'utf8');
const 사이 = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert(i >= 0 && j > i, a); return s.slice(i, j); };
const J = 읽('발주역입력/영림원품목등록.js');

/* 1. 지킴표 — 가 = 입력 중 제품, 나 = 새 제품, 공 = 둘이 같이 쓰는 부속 */
{ const c = vm.createContext({ window:{} });
  vm.runInContext('const 전체로=f=>f(),결들=v=>[].concat(v||[]),소유제품=()=>new Map([["가",new Set(["가"])],["가-1",new Set(["가"])],["나",new Set(["나"])],["공",new Set(["가","나"])]]);' + 사이(J, 'function 지킴표(){', '/* 입력 중인 묶음 말고') + 'globalThis.T=지킴표;', c);
  assert.equal(c.T(), null, '입력 중 묶음이 없으면 전과 같음');
  c.window.등록지킴 = { 품:new Set(['가', '공']), 번:new Set(['가', '공']) }; const z = c.T();
  assert(z.막새('가-1')); assert(!z.막새('나')); assert(!z.막새('공'), '새 제품이 같이 쓰는 부속은 보냄');
  assert(z.지킴('공\t재단', { id:'x' }), '문서가 있으면 옛 줄 그대로'); assert(!z.지킴('나', null)); assert(z.계약뺌('가-1') && z.계약뺌('공') && !z.계약뺌('나')); }

/* 2. 입력폼 rcvGo — 지킬 문서는 고칠 줄에서 빠짐 */
{ const go = () => [{ st:{ doc:{ id:'옛' } } }, { st:{ doc:{ id:'딴' } } }, { st:{ t:'new' } }];
  const c = vm.createContext({ yinGo:() => ({ 넘:3, G:[{ key:'items', go:go() }] }), wipGo(){}, iwGo(){} });
  vm.runInContext(사이(읽('영림원외주입력/입력폼.js'), 'var RCV_KEEP=null;', '/*') + ';globalThis.R=rcvGo', c);
  assert.equal(c.R('items').넘, 3); c.RCV_KEEP = { 옛:1 }; const y = c.R('items'); assert.equal(y.넘, 2); assert.equal(y.G[0].go.length, 2); }

/* 3. 백판넬 2.7 */
{ const 손 = { 'b1@공정흐름':'재단-엣지', 'b1@엣지두께':'1', 'b2@공정흐름':'재단-엣지', 'b2@엣지두께':'1', 'b3@공정흐름':'AMT통합가공', 'b4@보드두께':'2.7', 'b5@보드두께':'15', 'b5@공정흐름':'재단-엣지', 'b6@공정흐름':'재단-홀가공', 'b6@엣지두께':'1' };
  const c = vm.createContext({ 손 });
  vm.runInContext('const 기억셈=(n,f)=>f,공꼬리=new Map([["b1","백판넬(2.7T)대"],["b2","백판넬(2.7t)"],["b3","백판넬(2.7t)"],["b4","백판넬"],["b5","백판넬"],["b6","백판넬(2.7t)"]]),원값=(p,k)=>손[p+"@"+k]||"",값NC=원값,완료잠긴번=p=>p==="b2",통합흐름=v=>/통합/.test(v),엣지관련칸=["엣지두께","엣지W","엣지D","필름코드"],NC빈칸=()=>false;' + 사이(J, 'const 백재단 =', 'const 값NC =') + 'globalThis.V=값;globalThis.B=백받음;', c);
  assert.equal(c.V('b1', '공정흐름'), '재단'); assert.equal(c.V('b1', '엣지두께'), ''); assert.equal(c.V('b4', '공정흐름'), '재단');
  assert.equal(c.V('b2', '공정흐름'), '재단-엣지', '완료 품번 그대로'); assert.equal(c.V('b2', '엣지두께'), '1');
  assert.equal(c.V('b3', '공정흐름'), 'AMT통합가공'); assert.equal(c.V('b5', '공정흐름'), '재단-엣지', '15T 는 아님');
  assert.equal(c.V('b6', '공정흐름'), '재단-홀가공', '타공은 손으로 고른 줄만'); assert.equal(c.V('b6', '엣지두께'), ''); assert(c.B('b1', '재단-홀가공'));
  assert(!c.B('b1', '재단-엣지') && c.B('b1', '재단') && c.B('b1', 'AMT통합가공')); }
console.log('통과');
