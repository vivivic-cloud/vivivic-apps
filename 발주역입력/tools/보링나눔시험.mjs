/* 도어 보링파일 35파이(경첩) · 나머지 나눔, 제품 폴더 짝, 로앤 명세 → 공정흐름. node 발주역입력/tools/보링나눔시험.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const 읽 = f => fs.readFileSync(new URL(encodeURI('../' + f), import.meta.url), 'utf8');
const 끝까지 = (s, 앞) => { const i = s.indexOf(앞); assert(i >= 0, 앞); return s.slice(i, s.indexOf('\n}\n', i) + 3); };
const c = vm.createContext({}); c.window = c; vm.runInContext(읽('../보링변환/보링도면.js'), c);
const b = 읽('보링검색.js'), 줄 = (s, 앞) => { const x = s.split('\n').find(l => l.startsWith(앞)); assert(x, 앞); return x; };
const 폴 = b.slice(b.indexOf('function 제품폴더('), b.indexOf('let 참고쏨'));
vm.runInContext(줄(b, 'const 폴더길') + '\n' + 줄(b, 'const 브랜드') + '\n' + 폴 + 끝까지(b, 'function 종나눔(') + 줄(읽('영림원품목등록.js'), 'const 로흐름') + '\nthis.폴 = 제품폴더; this.나 = 종나눔; this.흐 = 로흐름;', c);
const A = 'okam1200-sangbujang. ((back))/381x277door (Y-change).bpp', B = 'okam600(w) (((back)))/okam600-sangbujang. ((back))/555x276door (Y-change) .bpp';
assert(c.폴(A, '오캄 화이트 상부장 1200')); assert(c.폴(B, '오캄 화이트 상부장 600'));
assert(!c.폴(A, '오캄 화이트 상부장 600')); assert(!c.폴(B, '오캄 화이트 상부장 1200'));
assert(!c.폴('OKAM 1200/Door/615x566 Door-L.bpp', '오캄 화이트 상부장 1200'));              // 상부장 폴더 아님
assert(!c.폴('ALEX1900 (FRONT.50mm )/door/785x597 door.bpp', '블랑 1000 주방수납장'));      // 다른 제품
const 흐 = xs => c.흐(xs.map(([규, 품]) => ({ 규, 품 })));
assert.equal(흐([['8', '선반(nc)100*200']]), '재단-엣지-보링-NC'); assert.equal(흐([['8', '상판100*200'], ['0', '상판nc100*200']]), '재단-엣지-보링');
assert.equal(흐([['8', '선반nc'], ['4', '선반']]), ''); assert.equal(흐([['0', '선반']]), ''); assert.equal(흐([]), '');
/* 두 장 겹친 도어: 윗면·아랫면 35파이 둘씩 + 5파이 하나씩 — 종나눔이 부르는 펴기·세기·두장세기는 가짜로 */
{ const 점 = (dia, n, 면) => ({ 읽음:true, 켜짐:true, 이름:'BG', 자:Array.from({ length:n }, () => ({ dia, 면 })) });
  const 참 = c.보링도면; c.보링도면 = { 구멍이름:참.구멍이름, 펴기:g => g.자, 세기:것 => ({ 합계:것.가공.reduce((a, g) => a + (g.자 || []).length, 0) }), 두장세기:() => null };
  const r = c.나({ 가공:[점(35, 2, 0), 점(35, 2, 5), 점(5, 1, 0), 점(5, 1, 5), { 읽음:true, 켜짐:true, 이름:'ROUT' }] }, { W:380.5, H:276.5, T:36 }, '');
  assert.equal(r.경첩.수, 4); assert.equal(r.일반.수, 2); c.보링도면 = 참; }
console.log('보링나눔시험 통과');
