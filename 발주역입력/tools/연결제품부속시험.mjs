/* 제품부속명(영림원품목등록.js v2.401.0) — 명세 한 줄 → 연결된 제품마다 그 제품 부속명. node 발주역입력/tools/연결제품부속시험.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const 곳 = new URL('../', import.meta.url), 읽 = f => fs.readFileSync(new URL(encodeURI(f), 곳), 'utf8');
const c = vm.createContext({}); c.window = c; vm.runInContext(읽('출고줄.js'), c);
const s = 읽('영림원품목등록.js'), i = s.indexOf('function 제품부속명('), 끝 = s.indexOf('\n}\n', i) + 3;
vm.runInContext(s.match(/^const 두수 = .*$/m)[0] + `
const 원번 = p => p, 부속표 = { A:[['측판L',[1062,480]],['측판R',[1062,479]],['상판',[800,480]]], B:[['고정선반',[768,298]],['이동선반',[768,298]]], C:[['템바도어',[380,596]]], D:[['중측판',[678,289]]], E:[['측판L',[479,1062]],['중측판R',[479,1062]]], F:[['측판L',[479,1062]],['측판R',[479,1062]],['중측판R',[479,1062]]] };
const 시트부속 = c => (부속표[c] || []).map(([부, 규]) => ({ 부, 규 }));
` + s.slice(i, 끝) + '\nthis.f = 제품부속명;', c);
const f = (부, m, 품, 모, 따) => [...c.f({ 출고부속:부 }, 따 || null, m, '제', 품, 모)].sort().join();
assert.equal(f({}, '측판L/R', '측판L/R1062*480', 'A'), '측판L,측판R');       // 1mm 다른 짝도
assert.equal(f({}, '측판L', '측판L1062*480', 'A'), '측판L');                 // 한쪽만 적힌 줄
assert.equal(f({ '제\t선반\t768*298':'고정선반L' }, '선반', '선반768*298', 'B'), '고정선반');   // 다른 제품 이름
assert.equal(f({}, '선반', '선반768*298', 'B'), '');                          // 무엇인지 모름 = 안 붙임
assert.equal(f({ '제\t문\t380*595':'도어' }, '문', '문380*595', 'C'), '템바도어');
assert.equal(f({ '제\t가와\t678*289':'측판R' }, '가와', '가와678*289', 'D'), '');   // 측판 ≠ 중측판
assert.equal(f({ '제\t측판L/R\t1062*480\t위':'측판R', '제\t측판L/R\t1062*480\t아래':'측판L' }, '측판L/R', '측판L/R1062*480', 'E'), '중측판R,측판L');   // 측판R 이 없는 제품
assert.equal(f({ '제\t측판L/R\t1062*480\t위':'측판R', '제\t측판L/R\t1062*480\t아래':'측판L' }, '측판L/R', '측판L/R1062*480', 'F'), '측판L,측판R');   // 측판R 이 있으면 그대로
assert.equal(f({}, '상판', '상판800*600', 'A'), '');                          // 크기 다름
console.log('연결제품부속시험 통과');
