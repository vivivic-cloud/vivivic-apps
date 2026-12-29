/* v2.395.0 현진 엣지 소요량 분모 = 띠 수 · 쓰는 법: node 발주역입력/tools/엣지분모시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const s = fs.readFileSync(process.argv[2] || new URL('../영림원품목등록.js', import.meta.url), 'utf8'), i = s.indexOf('const 원단엣지 ='), j = s.indexOf('\n', s.indexOf('function 엣지분모('));
const 저 = {}, f = new Function('저값', '가공단가', s.slice(i, j) + '\nreturn 엣지분모;')((p, k, d) => k in 저 ? 저[k] : d, '#가공단가');
assert.equal(f('ed-현진-1T 아카시아', '1T/18'), 49); assert.equal(f('ed-현진-1794UV', '1T/21'), 44);
assert.equal(f('ed_mk_0121', '1.0*21*100'), 1); assert.equal(f('ed-현진-x', ''), null);
저['띠수@ed-현진-1794UV'] = '55'; assert.equal(f('ed-현진-1794UV', '1T/21'), 55); 저['띠수@ed-현진-1794UV'] = '5.5'; assert.equal(f('ed-현진-1794UV', '1T/21'), null);
console.log('ok');
