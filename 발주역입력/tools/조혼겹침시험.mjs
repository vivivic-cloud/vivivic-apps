/* 조혼생산제품정보와 품번이 같은 제품 막기 — node 발주역입력/tools/조혼겹침시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const 곳 = new URL('../', import.meta.url), 읽 = f => fs.readFileSync(new URL(encodeURIComponent(f), 곳), 'utf8');
const js = 읽('영림원품목등록.js'), html = 읽('품목등록test서버용.html');
const 자르 = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert(i >= 0 && j > i, a); return s.slice(i, j); };
const 단품 = { '비르케\t1':[{ 코드:'BR_5dr', 이름:'비르케 5단 서랍장' }] };
{ const f = new Function('조혼입력', '잠', '완', `const 원번 = p => p === '새' ? 'br_5dr' : p, 등록잠긴번 = p => 잠.includes(p) ? '대기' : '', 제품완료 = p => 완.includes(p);` + 자르(js, 'let 조혼코드판', 'function 한제품번호(') + 'return 조혼겹;');
  const g = f({ 단품 }, [], []); assert(g('br_5dr') && g('새')); assert(!g('gro_clb')); assert(g('딴', '비르케 5단서랍장')); assert(!g('딴', '비르케 옷장'));
  assert(!f({ 단품 }, ['br_5dr'], [])('br_5dr')); assert(!f({ 단품 }, [], ['br_5dr'])('br_5dr')); assert(!f(null, [], [])('br_5dr')); }
{ const f = new Function('window', '코드', '품목', '완', `const 잠김이름 = ['품목'], 잠조 = { 품목:[] }, 산결 = () => 품목, 보번 = p => p, 제품완료 = p => 완.includes(p);` + 자르(html, 'const 조혼같음', '\nfunction 칩셈').replace(/^/, `const 품명들 = new Map([['딴', '비르케 5단서랍장']]), 조이름 = v => '명:' + String(v).replace(/\\s+/g, '');`).replaceAll('조혼코드', '코드') + 'return 체크막음;');
  const 들 = new Set(['br_5dr', '명:비르케5단서랍장']), 안 = { 폼로그인:true };
  const g = f(안, 들, { a:{ 상태:'완료' }, b:{ 상태:'대기' } }, ['c']);
  assert.match(g('br_5dr'), /조혼통합가공/); assert.equal(g('a'), '입력폼 완료'); assert.equal(g('c'), '입력폼 완료'); assert.equal(g('b'), ''); assert.equal(g('gro_clb'), '');
  assert.match(g('딴'), /조혼통합가공/);
  assert(f({}, 들, {}, [])('gro_clb')); assert(f(안, null, {}, [])('gro_clb')); assert(f(안, 들, null, [])('gro_clb')); }
console.log('조혼겹침 시험 통과');
