/* 규격 팝업 에이엠티 줄 시험 — node 발주역입력/tools/에이엠티팝업시험.mjs · 지어낸 자료 + 가짜 파이어베이스(바깥 통신 막음)로 다른명세.html 을 띄움.
   단품 고르기·빼기 = 재단·그외가공 쪽과 같은 문서 · 로앤·이룸 따름(회색 점선, 창고에 안 씀 · 사람 값 먼저 · 글자가 다르면·둘이 다르면 안 따름) · 단가. SHOT=<파일> = 사진 */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const PW = process.env.PLAYWRIGHT || '/Applications/ChatGPT.app/Contents/Resources/cua_node/lib/node_modules/playwright', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if(!fs.existsSync(PW) || !fs.existsSync(CHROME)){ console.log('안 돌림 — Playwright 나 크롬이 이 기계에 없음'); process.exit(0); }
const { chromium } = createRequire(import.meta.url)(PW), R = fileURLToPath(new URL('../../', import.meta.url)), T = { '.html':'text/html', '.js':'text/javascript' };
const 바꿈 = (s, a, b) => { assert(s.includes(a), a); return s.replace(a, b); };
let FB = fs.readFileSync(new URL('./칸속도시험.mjs', import.meta.url), 'utf8').match(/const FB=`([\s\S]*?)`;\nconst T/)[1];
FB = 바꿈(FB, "currentUser:{uid:'t',isAnonymous:false}", "authStateReady:async()=>{},currentUser:{uid:'t',isAnonymous:false}"); FB = 바꿈(FB, 'query=c=>c', 'query=(c,...w)=>({...c,w})'); FB = 바꿈(FB, 'where=()=>0', 'where=(f,o,v)=>[o,v]');
FB = 바꿈(FB, 'getDocs=async q=>qs(q.path)', "getDocs=async q=>{const s=qs(q.path);return{...s,docs:s.docs.filter(d=>(q.w||[]).every(([o,v])=>o==='>='?d.id>=v:d.id<v))}}");
const 자료 = () => { const S = window.__S = {}, B = 'artifacts/vivivic-4b7ef/public/data/', 단 = c => ({ 단품코드:c, 단품명:'시험단품 ' + c }), 넣 = (자, p, 들) => S[B + '발주역입력_' + 자 + '/' + p] = { 제품명:p, 단품들:들.map(단) };
  S['erp_prices/재단_2026-01'] = { 달:'2026-01', 칸:['제품명', '품목', '사이즈', '재단수량', '재단금액'], 줄:['가 장(W)', '나 장(W)', '다 장(W)', '라 A/B형', '마 장', '바 장'].map((p, i) => ({ v:[p, '측판', '800*400', '10개', '2,400'], g:[i, i, i, i, i] })) };
  S['erp_prices/에이엠티가공_2026-01'] = { 달:'2026-01', 칸:['출고일', '제품명', 'PO NO.', '작업 종류', '수량', '단가', '금액'], 줄:[['1', '완제품 하나', '', '-', '3', '17,050', '51,150'], ['1', '완제품 둘', '', '가공', '1', '5,000', '5,000'], ['1', '상관없는 것', '', '', '1', '9,999', '9,999'], ['1', '바장', '', '1*2*3', '1', '', '700']].map(v => ({ v })) };
  S['erp_prices/조혼출고_2026-01'] = { 달:'2026-01', 칸:['날짜', '제품명', '수량', '단가'], 줄:[{ v:['1', '조 800*400', '2', '620'] }] };
  넣('로앤_단품', '가장(W)', ['u1']); 넣('이룸_단품', '가장(W)', ['U1']); 넣('로앤_단품', '나 장(W)', ['u1']); 넣('단품연결', '나 장(W)', ['u2']); 넣('로앤_단품', '다 장(W)', ['u1']); 넣('단품연결', '다 장(W)', []);
  넣('로앤_단품', '라 A형/B형', ['u1']); 넣('로앤_단품', '마 장', ['u1']); 넣('이룸_단품', '마 장', ['u2']); 넣('에이엠티가공_단품', '완제품하나', ['u2']); 넣('에이엠티가공_단품', '완제품둘', ['u2']);
  S[B + '발주역입력_업체별단품/_업체목록'] = { 업체들:[] }; S[B + '발주역입력_업체별단품/본사'] = { 칸:['단품코드', '단품명'], 줄:['u1', 'u2', 'u3'].map(c => ({ v:[c, '시험단품 ' + c] })) }; };
const b = await chromium.launch({ executablePath:CHROME, args:['--no-sandbox'] }), p = await b.newPage({ viewport:{ width:760, height:460 } }), 틀림 = []; p.on('pageerror', e => 틀림.push(e.message)); p.on('dialog', d => d.accept());
await p.route('**/*', r => { const u = new URL(r.request().url()); if(u.host.includes('gstatic') && u.pathname.includes('firebase')) return r.fulfill({ contentType:'text/javascript; charset=utf-8', body:FB });
  if(u.host !== 'localhost') return r.abort(); const f = R + decodeURIComponent(u.pathname); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status:404, body:'' }); r.fulfill({ contentType:(T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', body:fs.readFileSync(f) }); });
await p.addInitScript(자료); await p.goto('http://localhost/발주역입력/다른명세.html?규격=400*800'); await p.waitForTimeout(1500);
await p.evaluate(() => window.postMessage({ 규격팝업규격:'400*800', 줄:{ 모들:['U2'], 부속:'측판', 이름:'시험' } }, location.origin)); await p.waitForTimeout(300);
const 봄 = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#속 tbody tr')].map(tr => [tr.cells[1].firstChild.textContent, { 업:tr.cells[0].textContent, 품:tr.cells[2].textContent, 단:[tr.cells[5].textContent, tr.cells[6].textContent], 들:[...tr.querySelectorAll('.dn')].map(x => x.querySelector('.cd').textContent + (x.classList.contains('따름') ? '~' : '')), 더:!!tr.querySelector('.단더') }])));
const 쓴 = () => p.evaluate(() => window.__writes.map(x => x.split('/data/')[1])), 문 = k => p.evaluate(k => window.__S['artifacts/vivivic-4b7ef/public/data/' + k], k);
let s = await 봄(); assert.deepEqual(await p.$$eval('th', t => t.map(x => x.childNodes[0].textContent)), ['업체', '제품명', '품목', '사이즈', '수량', '단가(VAT포함)', '단가']);
assert.deepEqual(s['가 장(W)'].들, ['u1~'], '로앤 따름(띄어쓰기 무시)'); assert.deepEqual(s['나 장(W)'].들, ['u2'], '사람 값 먼저'); assert.deepEqual(s['다 장(W)'].들, [], '다 뺀 것 = 안 따름'); assert.deepEqual(s['라 A/B형'].들, [], '글자가 다른 이름'); assert.deepEqual(s['마 장'].들, [], '로앤 ≠ 이룸');
assert.deepEqual(s['가 장(W)'].단, ['', ''], '재단 = 빈칸'); assert.deepEqual([s['가 장(W)'].업, s['완제품 하나'].업, s['조 800*400'].업.includes('에이엠티')], ['에이엠티 재단', '에이엠티 그외가공', false]); assert.deepEqual([s['완제품 하나'].단, s['완제품 하나'].들, s['완제품 하나'].품], [['17,050', ''], ['u2'], '그외가공']); assert.deepEqual(s['바장'].단, ['', ''], '단가 없는 줄'); assert(!s['상관없는 것']); assert.equal(s['완제품 둘'].품, '그외가공 가공'); assert.deepEqual([s['조 800*400'].단, s['조 800*400'].더], [['', '620'], false]);
assert.deepEqual(await 쓴(), [], '보기만 = 쓰기 0'); assert.equal(await p.locator('th .칸끈').count(), 7, '칸 넓이 손잡이');
const 고름 = async (제, 글) => { await p.click(`.단더[data-p="${제}"]`); await p.waitForTimeout(400); await p.keyboard.type(글); await p.waitForTimeout(150); if(process.env.SHOT) await p.screenshot({ path:process.env.SHOT }); await p.click('.vpd div[data-i="0"]'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); };
await 고름('마 장', 'u3'); s = await 봄(); assert.deepEqual(s['마 장'].들, ['u3']); let d = await 문('발주역입력_단품연결/마 장'); assert.deepEqual([d.제품명, d.단품들, d.단품코드, d.단품명], ['마 장', [{ 단품코드:'u3', 단품명:'시험단품 u3' }], 'u3', '시험단품 u3']);
await 고름('라 A/B형', 'u3'); assert((await 문('발주역입력_단품연결/라 A／B형')).단품들.length === 1);
await 고름('바장', 'u1'); s = await 봄(); assert.deepEqual([s['바장'].들, s['바 장'].들], [['u1'], ['u1~']], '그외가공 → 재단 따름'); assert.equal((await 문('발주역입력_에이엠티가공_단품/바장')).단품코드, undefined);
await p.click('.vk[data-p="가 장(W)"] .dx'); await p.waitForTimeout(250); s = await 봄(); assert.deepEqual(s['가 장(W)'].들, [], '따른 것을 빼면 이 쪽 값(빈 목록)'); assert.deepEqual((await 문('발주역입력_단품연결/가 장(W)')).단품들, []);
assert.deepEqual([...new Set((await 쓴()).map(x => x.split('/')[0]))].sort(), ['발주역입력_단품연결', '발주역입력_에이엠티가공_단품'], '로앤·이룸 문서는 안 건드림'); assert.deepEqual(틀림, []);
await b.close(); console.log('에이엠티 팝업 시험 통과');
