/* 명세흐름 시험 — node 발주역입력/tools/명세흐름시험.mjs · 지어낸 자료 + 가짜 파이어베이스(바깥 통신 막음)로 품목등록업로드를 띄움. JS=파일 을 주면 그 글을 화면에서 돌려 나온 글을 보여 줌(재기 도구 시험). */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const PW = process.env.PLAYWRIGHT || '/Applications/ChatGPT.app/Contents/Resources/cua_node/lib/node_modules/playwright', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if(!fs.existsSync(PW) || !fs.existsSync(CHROME)){ console.log('안 돌림 — Playwright 나 크롬이 이 기계에 없음'); process.exit(0); }
const { chromium } = createRequire(import.meta.url)(PW), R = fileURLToPath(new URL('../../', import.meta.url)), T = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json' };
const FB = fs.readFileSync(new URL('칸속도시험.mjs', import.meta.url), 'utf8').match(/const FB=`\n([\s\S]*?)`;/)[1].replace('currentUser:{', 'authStateReady:async()=>{},currentUser:{');
const b = await chromium.launch({ executablePath:CHROME, args:['--no-sandbox'] }), p = await b.newPage({ viewport:{ width:1600, height:900 } }), 틀림 = []; p.on('pageerror', e => 틀림.push(e.message));
await p.route('**/*', r => { const u = new URL(r.request().url()); if(u.host.includes('gstatic') && u.pathname.includes('firebase')) return r.fulfill({ contentType:'text/javascript; charset=utf-8', body:FB }); if(u.host !== 'localhost') return r.abort();
  const f = R + decodeURIComponent(u.pathname); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status:404, body:'' }); r.fulfill({ contentType:(T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', body:fs.readFileSync(f) }); });
await p.addInitScript(() => { const S = window.__S = {}, B = 'artifacts/vivivic-4b7ef/public/data/', C = B + '발주역입력_영림원품목등록/', K = ['품번','품명','규격','기준단위','품목자산분류','모품목(상위 품번)','투입수량','합판코드','필름코드','재단률','기본구매처']; let n = 1; const mk = o => ({ 행:n++, v:K.map(k => o[k] ?? '') }), 줄 = [], 값 = {};
  const 보 = '재단-엣지-보링', 제 = ['가나 옷장', '다라 책장', '마바 서랍장', '사아 거실장', '자차 화장대'];   /* T0 로앤·이룸 둘 다 · T1 이룸만 · T2 로앤에 연결 안 된 비슷한 이름 · T3 어디에도 없음 · T4 NC */
  const 부 = [['측판L', '1000*400'], ['상판', '800*410'], ['도어L', '900*395'], ['걸레받이', '700*60'], ['도어R', '905*300'], ['지판', '700*390']];
  const 등 = ['라라 장', '파파 장', '하하 장'].flatMap(x => [x + ' 화이트', x + ' 크림버치']);   /* 등록 완료 제품(R0~R5) — 상판·걸레받이 = 로앤에 없고 보링 없음 · 지판 = 로앤에 없는데 보링 있음(명세가 덜 옴) */
  const 새 = '가나 옷장 크림버치';   /* C0 = 명세가 하나도 없고, 색만 다른 T0 에는 있음 */
  제.forEach((이, i) => { 줄.push(mk({ 품번:'T' + i, 품명:이 + ' 화이트', 품목자산분류:'제품' })); 부.forEach(([q, g], x) => { 줄.push(mk({ 품번:`T${i}-${x}`, 품명:`${이} 화이트_${q}`, 규격:g, 품목자산분류:'반제품', '모품목(상위 품번)':'T' + i, 투입수량:'1' })); 값[`T${i}-${x}`] = { 공정흐름:i === 4 ? 'NC멤브레인' : x === 3 ? '재단-엣지' : 보, 보드두께:'18' }; }); });
  [...등.map((이, i) => ['R' + i, 이]), ['C0', 새]].forEach(([c, 이]) => { 줄.push(mk({ 품번:c, 품명:이, 품목자산분류:'제품' })); 부.forEach(([q, g], x) => { 줄.push(mk({ 품번:`${c}-${x}`, 품명:`${이}_${q}`, 규격:g, 품목자산분류:'반제품', '모품목(상위 품번)':c, 투입수량:'1' })); 값[`${c}-${x}`] = { 공정흐름:c === 'C0' ? (x === 2 ? 보 : '재단-엣지') : x === 0 || x === 5 ? 보 : '재단-엣지', 보드두께:'18' }; }); });
  값['T0-4'].공정흐름 = '재단-엣지-경첩보링';
  S[C + '_시트목록'] = { 시트들:[{ 이름:'품목등록업로드', 칸:K, 조각:1 }, { 이름:'BOM등록업로드', 칸:['모품목번호','하위품번'], 조각:1 }] }; S[C + '품목등록업로드_1'] = { 줄 }; S[C + '_고른제품'] = { 제품:[...제.map((x, i) => 'T' + i), 'C0'] }; S[B + '발주역입력_영림원품목등록_입력/_x'] = { 값 };
  const 이칸 = ['출고일','제품명','품목','엣지규격','수량'], 로칸 = ['제품명','품목','보링규격','수량'], v = l => l.map(v => ({ v }));
  S[B + '발주역입력_이룸/2026-01'] = { 칸:이칸, 줄:v([['1','가나옷장(W)','가와LR 1000*400','2면','1'],['1','가나옷장(W)','상판 800*410','2면','1'],['1','가나옷장(W)','경첩)문 900*395','개당','1'],['1','가나옷장(W)','경첩)문 905*300','개당','1'],['1','다라책장(W)','가와LR 1000*400','2면','1'],['1','다라책장(W)','경첩)문 900*395','개당','1']]) };
  S[B + '발주역입력_로앤/2026-01'] = { 칸:로칸, 줄:v([['가나옷장(W)','가와LR 1000*400','12','1'],['마바서랍장(W)','가와LR 1000*400','12','1'],['딴것(W)','선반 1*2','3','1']]) };
  for(const 쪽 of ['로앤', '이룸']) S[B + `발주역입력_${쪽}_단품/a`] = { 제품명:'가나옷장(W)', 단품들:[{ 단품코드:'T0' }] }; S[B + '발주역입력_이룸_단품/b'] = { 제품명:'다라책장(W)', 단품들:[{ 단품코드:'T1' }] };
  등.forEach((x, i) => { S[B + '발주역입력_로앤/2026-01'].줄.push(...v([[x, '가와LR 1000*400', '12', '1']])); S[B + '발주역입력_로앤_단품/r' + i] = { 제품명:x, 단품들:[{ 단품코드:'R' + i }] }; });
  ['재단','엣지','보링','경첩보링','조립','NC멤브레인'].forEach((x, i) => S['erp_processes/p' + i] = { name:x, status:'완료' }); [보, '재단-엣지', '재단-엣지-경첩보링', '재단-엣지-보링-경첩보링', 'NC멤브레인'].forEach((x, i) => S['erp_flows/f' + i] = { name:x, status:'완료' }); });
await p.goto('http://localhost/발주역입력/영림원품목등록.html'); await p.waitForTimeout(8000);
if(process.env.JS){ console.log(await p.evaluate(async 글 => { const o = [], c = console.log; console.log = (...a) => o.push(a.join(' ')); const n = window.__writes.length; (0, eval)(글); for(let i = 0; i < 90 && !o.length; i++) await new Promise(r => setTimeout(r, 500)); console.log = c; return o.join('\n') + '\n쓰기 ' + (window.__writes.length - n); }, fs.readFileSync(process.env.JS, 'utf8'))); console.log(틀림); await b.close(); process.exit(0); }
const 봄 = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#속 td[data-k="공정흐름"]')].map(t => [t.parentNode.dataset.p, t.dataset.추천 || '']))), 급 = await p.evaluate(() => Object.fromEntries([...공꼬리.keys()].map(q => [q, 명세흐름.봄(q)])));
let s = await 봄(); const 엣 = '추천 재단-엣지 · ';
assert.deepEqual(['T0-0', 'T0-1', 'T0-3', 'T1-0', 'T1-1', 'T2-0', 'T3-0'].map(q => 급[q].급), ['보링있음', '부속없음+', '부속없음', '제품없음+', '제품없음', '연결안됨', '명세없음']); assert.equal(급['T4-0'].뺌, 'NC');
const 경 = '추천 재단-엣지-경첩보링 · '; assert.equal(s['T0-2'], 경 + '로앤에 보링 없음', '도어 = 등록 완료 자료가 없어도 냄'); assert.equal(s['T1-2'], 경 + '로앤에 보링 없음'); assert.equal(s['T3-2'], 경 + '명세 없음', '경첩 줄이 없어도'); assert.equal(s['T0-4'], '', '이미 같음'); assert.equal(s['T0-1'], '', '도어 아님 = 아직 잰 것 없음');
await p.evaluate(async () => { for(let i = 0; i < 6; i++) for(let x = 0; x < 6; x++) 등록잠긴.set(`R${i}-${x}`, '완료'); 추천칠(받은[품목시트]); for(let i = 0; i < 50 && !(명세흐름.믿음() || {}).색있?.[1]; i++) await new Promise(r => setTimeout(r, 100)); }); s = await 봄();
const 믿 = await p.evaluate(() => { const m = 명세흐름.믿음(); return { 있:[...m.있], 없:[...m.없], 색있:m.색있, 색없:m.색없 }; }); assert.deepEqual(믿.있, [['측판', [6, 6]]]); assert.deepEqual(믿.없, [['상판', [6, 6]], ['걸레받이', [6, 6]], ['지판', [0, 6]]]); assert.deepEqual(믿.색있, [6, 6]);
assert.equal(s['T0-0'], '', '로앤 보링 줄 있음 = 지금 흐름 그대로'); assert.equal(s['T0-1'], 엣 + '로앤에 보링 없음', '95% 넘는 부속'); assert.equal(s['T0-5'], '', '지판 = 로앤에 없어도 보링이 있던 부속');
assert.match(급['C0-0'].근거[0], /색만 다른 「가나 옷장 화이트」 의 로앤 보링 줄/); assert.equal(급['C0-0'].급, '보링있음');
assert.equal(s['C0-0'], '추천 재단-엣지-보링 · 색 다른 제품 명세');
for(const q of ['T2-0', 'T2-2', 'T3-0', 'T3-1', 'T4-0', 'T4-2']) assert.equal(s[q], '', q + ' = 안 냄');
assert.equal(s['C0-2'], 경 + '색 다른 제품 명세');
assert.deepEqual(await p.evaluate(() => { 로앤달['2026-01'].줄.push({ v:['가나옷장(W)', '문 900*395', '6', '1'] }); const 답 = []; for(const 이름 of ['도어L', '도어상', '슬라이딩도어', '도어쫄대']){ 보링찾기캐시.clear(); 셈기억.clear(); const 앞 = 공꼬리.get('T0-2'); 공꼬리.set('T0-2', 이름); const z = 명세흐름.봄('T0-2'), r = 명세흐름.추천('T0-2'); 답.push(이름 === '도어L' ? z.급 + ' ' + r.v : !!(r && r.v)); 공꼬리.set('T0-2', 앞); } 로앤달['2026-01'].줄.pop(); 보링찾기캐시.clear(); 셈기억.clear(); return [답[0], 답[2], 답[3]]; }), ['보링있음 재단-엣지-보링-경첩보링', false, false], '로앤 보링 줄 있는 도어 · 경첩 없는 문');
/* v2.414.0 도어 경첩보링 워크센터 */
const 경워 = await p.evaluate(() => { const 흐 = '재단-엣지-보링-경첩보링', 전 = {}, 봄 = (q, f, 손) => { 전[q] = 입력[q]; 입력[q] = { ...입력[q], 공정흐름:f, ...손 }; 보링찾기캐시.clear(); const w = (일순위(q, '경첩보링') || {}).wc || ''; 입력[q] = 전[q]; return w; };
  const o = { 이룸있음:봄('T0-2', 흐), 도어아님:봄('C0-0', 흐), 색다른제품:봄('C0-2', 흐), 연결안됨:봄('T2-2', 흐), 없음:봄('T3-2', 흐), 보링없음:봄('T3-2', '재단-엣지-경첩보링'), 손:봄('T2-2', 흐, { 'wcb@경첩보링@1':'이룸산업' }) }; 등록잠긴.set('T2-2', '완료'); o.등록 = 봄('T2-2', 흐); 등록잠긴.delete('T2-2'); 보링찾기캐시.clear(); return o; });
assert.deepEqual(경워, { 이룸있음:'이룸산업', 도어아님:'', 색다른제품:'이룸산업', 연결안됨:'로앤디자인', 없음:'조혼가구', 보링없음:'조혼가구', 손:'이룸산업', 등록:'' }, '도어 아님·등록된 줄 = 규칙 안 씀');
assert.equal(await p.evaluate(() => window.__writes.length), 0, '보이기만');
if(process.env.SHOT){ await p.addStyleTag({ content:'.표통{visibility:visible!important}' }); await p.evaluate(() => document.querySelector('#속 td[data-k="공정흐름"]').scrollIntoView({ inline:'center' })); await p.screenshot({ path:process.env.SHOT }); }
await p.evaluate(() => { 등록잠긴.set('T0-1', '완료'); 추천칠(받은[품목시트]); }); assert.equal((await 봄())['T0-1'], '', '등록된 줄'); await p.evaluate(() => { 등록잠긴.delete('T0-1'); 추천칠(받은[품목시트]); });
await p.evaluate(async () => { 바꿈(추천붙임([{ p:'T0-1', k:'공정흐름', v:'재단-엣지' }, { p:'T1-1', k:'공정흐름', v:'재단-엣지-보링' }])); await new Promise(r => setTimeout(r, 1500)); 추천칠(받은[품목시트]); }); s = await 봄();
assert.equal(s['T0-1'], '', '추천대로 고름'); assert.equal(s['T1-1'], '', '추천을 보고 다른 값을 고름'); assert.equal(await p.evaluate(() => 값('T1-1', '공정흐름')), '재단-엣지-보링');
/* v2.421.0 품목등록업로드 표 = 막힌 칸 회색 말고 색 없음 · 막힌 까닭 글 */
const 색 = await p.evaluate(() => { const 표 = document.querySelector('#속 table.품표'), 다름 = new Set(); let 회 = 0; for(const td of 표.querySelectorAll('tbody tr[data-p] > td')){ const s = getComputedStyle(td), 막 = td.matches('.막음,.잠김,tr.등록줄>td'), g = [s.backgroundColor, s.backgroundImage.replace(/^linear-gradient\(rgba\(30, 60, 120, 0\.035\).*$/, 'none')/* 모든 표 공통 줄무늬 */, s.outlineStyle, s.boxShadow].join(' ');
  if(막) 회++; if(g !== (막 ? 'rgb(239, 239, 236)' : 'rgb(255, 255, 255)') + ' none none none') 다름.add(td.className + ' ' + g); } return { 표시:표.querySelectorAll('td.꼭').length, 회, 다름:[...다름], 빨:흐름칸셈(품목시트).빨, 숫자:표.querySelectorAll('.열빨').length, 글:품목막힌글(999) }; });
assert.deepEqual(색.다름, []); assert.ok(색.회 > 0 && 색.표시 > 0 && 색.빨 > 0, '막기 셈은 그대로'); assert.equal(색.숫자, 0); assert.match(색.글, / — .*(보드두께|결보호)/);
assert.deepEqual(틀림, []); console.log('명세흐름시험 통과'); await b.close();
