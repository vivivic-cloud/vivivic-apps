// node 검사/조혼줄.mjs — 조혼생산제품정보 엑셀 줄 → 부속 줄(옆판 합침 · 두꺼운 뒷판 · 18T 엣지두께)
import fs from 'node:fs';
import assert from 'node:assert/strict';
const 글 = fs.readFileSync(new URL('../발주역입력/조혼가구부속명.html', import.meta.url), 'utf8'), 토막 = (a, b) => { const i = 글.indexOf('\n' + a); return 글.slice(i, 글.indexOf('\n' + b, i)); };
const 셈 = new Function(토막('function 옆판합침', '/* v1.14.0') + 토막('const 두꺼운뒷판', '/* v1.6.0')
  + "\nconst 생산 = { 입력:{ 부속:{ '@뒷판':'백판넬(2.7t)' } } }; return b => 생산줄들('시트', { 줄:b }).map(x => ({ 행:x.행, 부:부속값(x) || x.부, 수:String(x.수), 엣두:x.엣두 }));")();
const 줄 = (행, ...v) => ({ 행, v }), 옆 = (행, 쪽, w, 홈 = '20mm/6mm') => 줄(행, '12T-베이지', 쪽 + ' 서랍재 (측)', w, 195, 2, 1, '베이지', 홈);
const 앞 = [줄(4, '18T-화이트', '뒷판', 1000, 770, 1, 4, '밀크', '.'), 줄(6, '18T-화이트', '손잡이', 355, 70, 1, 4, '밀크', null), 줄(8, '3T-화이트', '뒷판', 987, 972, 1, '.', null, '.')];
const 나 = 셈([...앞, 옆(10, '좌', 390), 옆(11, '우', 390)]);
assert.deepEqual(나.map(x => x.부), ['뒷판', '손잡이', '백판넬(2.7t)', '좌 서랍재 (측)']);
assert.equal(나[1].엣두, '1');
assert.deepEqual([나[3].수, 나[3].엣두], ['4', '0.45']);
assert.equal(셈([...앞, 옆(10, '좌', 390), 옆(11, '우', 380)]).length, 5);          // 크기 다름 = 두 줄
assert.equal(셈([...앞, 옆(10, '좌', 390), 옆(11, '우', 390, '.')]).length, 5);     // 홈 다름 = 두 줄
console.log('조혼 줄 셈 맞음');
