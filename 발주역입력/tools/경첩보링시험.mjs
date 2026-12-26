/* 경첩보링수량(영림원품목등록 v2.407.0) — 올리기 전에 돌림: node 발주역입력/tools/경첩보링시험.mjs
   지어낸 자료 + 칸속도시험.mjs 의 가짜 파이어베이스로 진짜 화면을 띄움(바깥 통신 없음). */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const PW = process.env.PLAYWRIGHT || '/Applications/ChatGPT.app/Contents/Resources/cua_node/lib/node_modules/playwright', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if(!fs.existsSync(PW) || !fs.existsSync(CHROME)){ console.log('안 돌림 — Playwright 나 크롬이 이 기계에 없음'); process.exit(0); }
const { chromium } = createRequire(import.meta.url)(PW), R = fileURLToPath(new URL('../../', import.meta.url));
const FB = fs.readFileSync(new URL('칸속도시험.mjs', import.meta.url), 'utf8').match(/const FB=`\n([\s\S]*?)`;/)[1].replace('currentUser:{', 'authStateReady:async()=>{},currentUser:{'), T = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json' };
const b = await chromium.launch({ executablePath:CHROME, headless:true, args:['--no-sandbox'] }), p = await b.newPage({ viewport:{ width:1600, height:900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => { const u = new URL(r.request().url()); if(u.host.includes('gstatic') && u.pathname.includes('firebase')) return r.fulfill({ contentType:'text/javascript; charset=utf-8', body:FB }); if(u.host !== 'localhost') return r.abort();
  const f = R + decodeURIComponent(u.pathname); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status:404, body:'' }); r.fulfill({ contentType:(T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', body:fs.readFileSync(f) }); });
await p.addInitScript(() => { const S = window.__S = {}, B = 'artifacts/vivivic-4b7ef/public/data/', C = B + '발주역입력_영림원품목등록/', K = ['품번','품명','규격','기준단위','품목자산분류','모품목(상위 품번)','투입수량','합판코드','필름코드','재단률','기본구매처']; let n = 1; const mk = o => ({ 행:n++, v:K.map(k => o[k] ?? '') }), 줄 = [], 값 = {};
  const 흐 = '재단-엣지-보링-경첩보링', 부 = [['도어L','1053*377',흐],['도어R','1053*377',흐],['상판','800*480','재단-엣지-보링']];
  for(let i = 0; i < 4; i++){ 줄.push(mk({ 품번:'T' + i, 품명:'시험옷장 ' + i, 품목자산분류:'제품' })); 부.forEach(([q, g, f], x) => { 줄.push(mk({ 품번:'T' + i + '-' + x, 품명:'시험옷장 ' + i + '_' + q, 규격:g, 품목자산분류:'반제품', '모품목(상위 품번)':'T' + i, 투입수량:'1' })); 값['T' + i + '-' + x] = { 공정흐름:f, 보드두께:'18', 엣지두께:'1', 보링수량:x === 2 ? '8' : '5', 엣지W:'2', 엣지D:'2', 결보호:'O' }; }); }
  값['T3-1'].공정흐름 = '재단-엣지-경첩보링'; 값['T3-1'].경첩보링수량 = '3';   /* v2.409.0 경첩보링만 */
  값['#가공단가'] = { '코드@경첩보링':'_db', '단가@보링':'10', '단가@경첩보링':'20' };   /* 지어낸 단가 */
  S[C + '_시트목록'] = { 시트들:[{ 이름:'품목등록업로드', 칸:K, 조각:1 }, { 이름:'BOM등록업로드', 칸:['모품목번호','하위품번'], 조각:1 }] }; S[C + '품목등록업로드_1'] = { 줄 }; S[C + '_고른제품'] = { 제품:['T0','T1','T2','T3'] }; S[B + '발주역입력_영림원품목등록_입력/_x'] = { 값 };
  const 명세 = { 칸:['출고일','제품명','품목','엣지규격','수량','엣지단가'], 줄:[['1','옷장(W)','경첩)문(UV)1053*377','개당','2','60'],['2','옷장(B)','경첩)문1053*377','개당','2','70'],['3','옷장(W)','상판800*480','4면','1','999']].map(v => ({ v })) };
  S['erp_prices/이룸_2026-01'] = 명세; S[B + '발주역입력_이룸/2026-01'] = { 칸:명세.칸, 줄:명세.줄.map(r => ({ v:r.v.map((x, i) => i === 5 ? '' : x) })) };   /* 열린 자리 = 단가 빈칸 */
  S[B + '발주역입력_이룸_단품/a'] = { 제품명:'옷장(W)', 단품들:[{ 단품코드:'T0' }] }; S[B + '발주역입력_이룸_단품/b'] = { 제품명:'옷장(B)', 단품들:[{ 단품코드:'T1' }] }; S[B + '발주역입력_로앤/2026-01'] = { 칸:['제품명','품목','보링규격','보링단가'], 줄:[['로앤옷장','도어L1053*377','6',''],['로앤옷장','상판800*480','9','']].map(v => ({ v })) }; S[B + '발주역입력_로앤_단품/a'] = { 제품명:'로앤옷장', 단품들:[{ 단품코드:'T1' }] };
  ['재단','엣지','보링','경첩보링','조립'].forEach((x, i) => S['erp_processes/p' + i] = { name:x, status:'완료' }); [흐, '재단-엣지-보링', '재단-엣지-경첩보링'].forEach((x, i) => S['erp_flows/f' + i] = { name:x, status:'완료' }); });
await p.goto('http://localhost/발주역입력/영림원품목등록.html'); await p.waitForTimeout(8000);
const 봄 = q => p.evaluate(q => { const td = document.querySelector(`#속 tr[data-p="${q}"] td[data-k="경첩보링수량"]`), o = 보일품목().find(x => x.p === q), a = 공 => 가공단가기(o, 공).v; return { 글:td.textContent, 편:td.classList.contains('편'), 꼭:td.classList.contains('꼭'), 드:td.classList.contains('드롭칸') ? 경첩목록(td).map(x => x.v).join() : '', 보:a('보링'), 경:a('경첩보링'), 말:td.title }; }, q);
const 넣 = (q, k, v) => p.evaluate(async ([q, k, v]) => { 바꿈([{ p:q, k, v }]); await new Promise(r => setTimeout(r, 1500)); }, [q, k, v]);
let z = await 봄('T0-0'); assert.deepEqual([z.글, z.편, z.꼭, z.드, z.보, z.경], ['3', true, false, '3', '50', '60'], '연결된 명세 60 ÷ 20 = 3 · 보링 10×5 ' + JSON.stringify(z));
z = await 봄('T0-1'); assert.equal(z.글, '3', '도어R 짝');
z = await 봄('T1-0'); assert.deepEqual([z.글, z.꼭, z.경], ['', true, ''], '70 ÷ 20 안 나누어떨어짐 = 빈칸'); 
z = await 봄('T2-0'); assert.deepEqual([z.글, z.꼭, z.드, z.경], ['', true, '3', ''], '연결 없음 = 빈칸(보링수량 안 씀) · 드롭에만 ' + JSON.stringify(z));
z = await 봄('T0-2'); assert.deepEqual([z.글, z.편, z.보], ['', false, '80'], '경첩보링 없는 흐름 = 막음');
await 넣('T0-0', '보링수량', '6'); z = await 봄('T0-0'); assert.deepEqual([z.보, z.경], ['60', '60'], '보링수량을 바꿔도 경첩 그대로');
await 넣('T0-0', '경첩보링수량', '4'); z = await 봄('T0-0'); assert.deepEqual([z.글, z.보, z.경], ['4', '60', '80'], '손 값 먼저');
await 넣('T0-0', '경첩보링수량', ''); assert.equal((await 봄('T0-0')).글, '3');
await 넣('T2-0', '경첩보링수량', '0'); assert.equal((await 봄('T2-0')).글, '', '0 안 받음'); await 넣('T0-2', '경첩보링수량', '3'); assert.equal((await 봄('T0-2')).글, '', '막힌 칸');
await p.evaluate(async () => { 경첩팝고름('T2-0', '60'); await new Promise(r => setTimeout(r, 1500)); }); assert.deepEqual([(await 봄('T2-0')).글, (await 봄('T2-0')).경], ['3', '60'], '팝업에서 고름'); await p.evaluate(async () => { 경첩팝고름('T2-0', '70'); await new Promise(r => setTimeout(r, 800)); }); assert.equal((await 봄('T2-0')).글, '3', '안 나누어떨어지는 줄 = 그대로');
const 보링 = (q = 'T1-0') => p.evaluate(q => document.querySelector(`#속 tr[data-p="${q}"] td[data-k="보링수량"]`).textContent, q);
await 넣('T1-0', '보링수량', ''); assert.deepEqual([await 보링(), (await 봄('T1-0')).보], ['', ''], '도어 = 로앤 자동 안 넣음'); await 넣('T1-0', '보링수량', '4'); assert.deepEqual([await 보링(), (await 봄('T1-0')).보], ['4', '40'], '직접 넣은 값이 로앤보다 먼저');
await 넣('T1-0', '보링팝', '6'); assert.equal(await 보링(), '6', '팝업에서 고른 값'); await 넣('T1-0', '보링수량', '5'); assert.equal(await 보링(), '5', '고른 뒤 직접 넣으면 그 값');
await 넣('T1-2', '보링수량', ''); assert.equal(await 보링('T1-2'), '9', '도어 아님 = 로앤 자동'); await 넣('T1-2', '보링수량', '7'); assert.equal(await 보링('T1-2'), '7', '직접 넣은 값 먼저');
const 잠 = await p.evaluate(() => { const o = 보일품목().find(x => x.p === 'T3-0'); 등록잠긴.set('T3-0', '완료'); try{ return [경첩고름('T3-0', 'T3', o.규).v, 가공단가기(o, '경첩보링').v]; } finally { 등록잠긴.delete('T3-0'); } }); assert.deepEqual(잠, ['5', '100'], '등록된 줄 = 전 셈');
z = await p.evaluate(() => { const td = document.querySelector('#속 tr[data-p="T3-1"] td[data-k="보링수량"]'), 시 = n => Object.values(계산시트[n].짜()).flat().filter(r => r.some(c => /^T3-1(_|$)/.test(칸글(c)))).map(r => r.map(칸글)), 글 = n => 시(n).map(r => r.join('|')).join('\n');
  return { 보칸:[td.textContent, td.classList.contains('편'), td.classList.contains('꼭')], 계약:시('외주계약등록').map(r => [r[4], r[5], r[외단열]]), 재공:재공품들().filter(x => x.p === 'T3-1').map(x => [x.공, x.번]), 흐름:글('품목별공정흐름유형등록'), 워:글('제품별공정별워크센터등록'), 소:글('제품별공정별소요자재등록') }; });
assert.deepEqual(z.보칸, ['', false, false], '경첩보링만 = 보링수량 막음'); assert.deepEqual(z.계약.map(r => r[1] + r[2]), ['재단', '엣지', '경첩보링60'], '보링 계약 없음'); assert.deepEqual(z.재공, [['재단', 'T3-1_c'], ['엣지', 'T3-1_ed']]);
assert.equal(z.흐름.split('|')[3], '재단-엣지-경첩보링'); assert.deepEqual(z.워.split('\n').map(r => r.split('|').slice(5, 8).join()), ['1,재단,2', '2,엣지,3', '3,경첩보링,3'], '세 단계');
const 폭 = await p.evaluate(() => [...document.querySelectorAll('#속 table')].filter(t => t.querySelector('tr[data-p]')).map(t => [t.tHead.rows[0].cells.length, t.querySelector('tr[data-p="T0-0"]').cells.length])[0]); assert.equal(폭[0], 폭[1], '머리·줄 칸 수');
if(process.env.SHOT) await p.screenshot({ path:process.env.SHOT });
assert.deepEqual(errs, []); console.log('경첩보링시험 통과'); await b.close();
