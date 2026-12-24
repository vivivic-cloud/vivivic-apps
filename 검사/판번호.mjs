// node 검사/판번호.mjs — 입력폼 판 번호가 네 자리에서 모두 같은지(숨은 번호 · 화면 배지 · 입력폼.js?v= 두 곳)
import fs from 'node:fs';
const 화면 = '영림원외주입력/영림원외주입력.html', 등록 = '발주역입력/영림원품목등록_등록저장.js';
const 자리 = [
  ['숨은 번호(올린다: vN)', 화면, /올린다: v(\d+)/g],
  ['화면 배지', 화면, /<span class="ver">v(\d+)<\/span>/g],
  ['입력폼.js?v=', 화면, /입력폼\.js\?v=(\d+)/g],
  ['입력폼.js?v=', 등록, /입력폼\.js\?v=(\d+)/g],
];
const 본 = 자리.map(([이름, f, 꼴]) => ({ 이름, f, 번호: [...fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').matchAll(꼴)].map(m => m[1]) }));
for (const x of 본) console.log(`${x.이름} = ${x.번호.map(n => 'v' + n).join(', ') || '못 찾음'}  (${x.f})`);
if (본.some(x => x.번호.length !== 1) || new Set(본.flatMap(x => x.번호)).size !== 1) {
  console.log('::error::입력폼 판 번호가 서로 다르거나, 자리마다 꼭 하나씩 있지 않습니다. 위 네 줄을 같은 번호로 맞춰 주세요.');
  process.exit(1);
}
console.log('판 번호 모두 같음');
