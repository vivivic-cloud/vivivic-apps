/* v2.394.0 손으로 고른 업체 = 자동 규칙보다 먼저 · 쓰는 법: node 발주역입력/tools/손업체시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const u = fs.readFileSync(new URL('../영림원품목등록.js', import.meta.url), 'utf8'), 자름 = (a, b) => u.slice(u.indexOf(a), u.indexOf(b, u.indexOf(a)));
const 만들 = (손, 기본, 완 = '') => new Function('손', '기본', '완', `const 공정기본 = '#', 입력 = { p:손 }, 더럽 = new Map(), 시간값 = '분', 표준값 = '1', 본사조립워크 = '본사-B공장';
  const 저값 = (p, k, d) => 입력[p][k] ?? d, 조혼번 = () => new Set(), 완료잠긴번 = () => 완, 폼워크 = () => '', 본사재단 = () => null, BOM흐름 = () => ({ v:'' }), 흐름공정 = () => ({ 공들:['재단', '엣지'] });
  const 워크센터셈 = (p, 공) => [Object.assign({ n:1, r:1, 기본:true }, 기본[공])];
  ${자름('function 재엣규칙(', '/* v2.371.6')} ${자름('function 손워크(', 'const 업체열쇠')} ${자름('function 워크센터들(', 'function 워크센터셈(')}
  return ['재단', '엣지', '조립'].map(공 => 워크센터들('p', 공)[0].wc).join(' ');`)(손, 기본, 완);
const 기 = { 재단:{ wc:'AMT' }, 엣지:{ wc:'경기산업' }, 조립:{ wc:'본사-B공장', 업체:'본사' } };
assert.equal(만들({}, 기), '경기산업 경기산업 본사-B공장');                                   // 손 값 없음 = 전 규칙
assert.equal(만들({ 'wcb@재단@1':'AMT' }, 기), 'AMT 이룸산업 본사-B공장');                     // 재단 손 = 엣지 자동이 짝을 맞춤
assert.equal(만들({ 'wcb@재단@1':'AMT', 'wcb@엣지@1':'경기산업' }, 기), 'AMT 경기산업 본사-B공장');   // 둘 다 손 = 그대로
assert.equal(만들({ 'wcb@조립@1':'진아산업' }, 기), '경기산업 경기산업 진아산업');               // 업체별 단품명보다 먼저
assert.equal(만들({ 'wcb@재단@1':'이룸산업' }, 기, '완료'), 'AMT 경기산업 본사-B공장');         // 완료 = 손 규칙 안 씀
console.log('손업체 5 맞음');
