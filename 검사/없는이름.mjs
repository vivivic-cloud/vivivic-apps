/* node 검사/없는이름.mjs — 없는 이름 부르기(ESLint no-undef 하나만)
   화면 = 한 html 의 <script> 들과 거기서 부르는 저장소 .js 가 이름을 나눠 쓴다 → 그 화면에서 만들어지는 이름은 「있는 이름」.
   shortcut: window.이름 = 은 글자로 찾고 onclick="" 안은 안 봄 · 놓친 오류가 생기면 넓힌다. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
import { Linter } from 'eslint'; import globals from 'globals';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const 모든 = execFileSync('git', ['ls-files', '-z'], { maxBuffer: 1e8 }).toString().split('\0');
const 있음 = new Set(모든), 글 = new Map(), 읽 = f => { if (!글.has(f)) 글.set(f, fs.readFileSync(f, 'utf8')); return 글.get(f); };
const 볼것 = 모든.filter(f => /\.(js|mjs|cjs|html)$/.test(f) && !/\.min\.js$/.test(f) && !/(^|\/)tests\/|^벤더피아연동\/잰것\/|^영림원외주입력\/입력작업자\/스크립트\//.test(f));   // 남의 화면(영림원·벤더피아)이나 브라우저 시험 창 안에서 도는 것 = 이름이 저장소 밖에 있음
const linter = new Linter();

function 조각들(f) {   // → [{ 코드, 모듈 }] · html 은 줄 번호가 맞게 앞을 빈 줄로 채움
  const s = 읽(f);
  if (!f.endsWith('.html')) return [{ 코드: s, 꼴: f.endsWith('.cjs') ? 'commonjs' : f.endsWith('.mjs') || /^\s*(import\s*[\w{*'"]|export\s)/m.test(s) ? 'module' : 'script' }];
  const 결 = [];
  for (const m of s.replace(/<!--[\s\S]*?-->/g, x => x.replace(/[^\n]/g, ' ')).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const 종 = (m[1].match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || '';
    if (/\bsrc\s*=/i.test(m[1]) || !['', 'module', 'text/javascript'].includes(종)) continue;
    결.push({ 코드: '\n'.repeat(s.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length - 1) + m[2], 꼴: 종 === 'module' ? 'module' : 'script' });
  }
  return 결;
}
const 재기 = (조, 이름) => linter.verify(조.코드, { languageOptions: { ecmaVersion: 'latest', sourceType: 조.꼴, globals: 이름 }, linterOptions: { reportUnusedDisableDirectives: 'off' }, rules: { 'no-undef': 'error' } }, { allowInlineConfig: false });

const 만든 = new Map();   // 파일 → 그 파일이 화면에 내놓는 이름
function 내놓는(f) {
  if (만든.has(f)) return 만든.get(f);
  const 이름 = new Set(); 만든.set(f, 이름);
  for (const m of 읽(f).matchAll(/(?<![\p{L}\p{N}_$.])(?:window|globalThis|self|g|뿌리)\.([\p{L}_$][\p{L}\p{N}_$]*)\s*=(?!=)/gu)) 이름.add(m[1]);
  for (const 조 of 조각들(f)) if (조.꼴 === 'script') { 재기(조, {}); for (const v of linter.getSourceCode()?.scopeManager.globalScope.variables ?? []) if (v.defs.length) 이름.add(v.name); }
  return 이름;
}
function 딸린(f, 본 = new Set()) {   // 그 화면이 부르는 저장소 .js 모두(차례로 따라감)
  if (본.has(f)) return 본; 본.add(f);
  for (const m of 읽(f).matchAll(/["'`]([^"'`\n<>]+?\.m?js)(?:\?[^"'`\n]*)?["'`]/g)) for (const d of [path.dirname(f), 화면자리]) { const g = path.posix.join(d, m[1]); if (있음.has(g)) 딸린(g, 본); }
  return 본;
}
let 화면자리 = '.';
const 쓰는이름 = new Map(볼것.map(f => [f, new Set()]));
for (const h of 모든.filter(f => /\.html$|(^|\/)manifest\.json$/.test(f))) {
  화면자리 = path.posix.dirname(h);
  const 들 = h.endsWith('.json') ? 볼것.filter(f => f.endsWith('.js') && path.posix.dirname(f) === 화면자리) : [...딸린(h)], 이름 = 들.flatMap(f => [...내놓는(f)]);
  for (const f of 들) for (const n of 이름) 쓰는이름.get(f)?.add(n);
}

const 밖 = Object.fromEntries(['XLSX', 'google', 'chrome', 'WaveSurfer', 'pdfjsLib', 'gsap'].map(n => [n, 'readonly']));   // 바깥 라이브러리·크롬 확장
const 아는것 = new Set(fs.readFileSync('검사/없는이름_아는것.tsv', 'utf8').split('\n').filter(x => x && !x.startsWith('#')));
const 나온 = new Set(); let 새것 = 0;
for (const f of 볼것) {
  const 노드 = /\.(mjs|cjs)$/.test(f) || !쓰는이름.get(f).size;
  const 이름 = { ...globals.browser, ...(노드 ? globals.node : {}), module: 'readonly', exports: 'readonly', define: 'readonly', ...밖, ...Object.fromEntries([...쓰는이름.get(f)].map(n => [n, 'writable'])) };
  for (const 조 of 조각들(f)) for (const m of 재기(조, 이름)) {
    const 줄 = `${f}\t${m.fatal ? '못 읽음' : m.message.match(/^'(.+)' is not defined/)[1]}`; 나온.add(줄);
    if (!아는것.has(줄)) { 새것++; console.log(`::error file=${f},line=${m.line}::${m.fatal ? '코드를 못 읽음 — ' + m.message : '없는 이름 — ' + m.message}`); console.log(`${f}:${m.line} ${m.message}`); }
  }
}
for (const x of 아는것) if (!나온.has(x)) console.log('이제 안 나옴(아는것.tsv 에서 지워도 됨): ' + x);
console.log(`파일 ${볼것.length}개 · 새로 걸린 것 ${새것}개 · 전부터 아는 것 ${[...나온].filter(x => 아는것.has(x)).length}개`);
process.exit(새것 ? 1 : 0);
