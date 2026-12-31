/* 코티 누계 단품 연결 시험 — node 발주역입력/tools/코티단품시험.mjs · 지어낸 자료 + 가짜 파이어베이스(바깥 통신 막음)로 코티출고.html 을 띄움.
   누계에서 고르면 모든 달 줄에 보임 · 규격이 다르면 안 섞임 · 달 표는 보기만 · 빼기 · 찾기 · 금액 셈 그대로. SHOT=<앞이름> = 사진, W=<폭> */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const PW = process.env.PLAYWRIGHT || '/Applications/ChatGPT.app/Contents/Resources/cua_node/lib/node_modules/playwright', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if(!fs.existsSync(PW) || !fs.existsSync(CHROME)){ console.log('안 돌림 — Playwright 나 크롬이 이 기계에 없음'); process.exit(0); }
const { chromium } = createRequire(import.meta.url)(PW), R = fileURLToPath(new URL('../../', import.meta.url)), T = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css' };
const 바꿈 = (s, a, b) => { assert(s.includes(a), a); return s.replace(a, b); };
let FB = fs.readFileSync(new URL('./칸속도시험.mjs', import.meta.url), 'utf8').match(/const FB=`([\s\S]*?)`;\nconst T/)[1];
FB = 바꿈(FB, "currentUser:{uid:'t',isAnonymous:false}", "authStateReady:async()=>{},currentUser:{uid:'t',isAnonymous:false}"); FB = 바꿈(FB, 'query=c=>c', 'query=(c,...w)=>({...c,w})'); FB = 바꿈(FB, 'where=()=>0', 'where=(f,o,v)=>[o,v]');
FB = 바꿈(FB, 'getDocs=async q=>qs(q.path)', "getDocs=async q=>{const s=qs(q.path);return{...s,docs:s.docs.filter(d=>(q.w||[]).every(([o,v])=>o==='>='?d.id>=v:d.id<v))}}");
const 자료 = () => { const S = window.__S = {}, 칸 = ['출고일','구분','제품명','규격','수량','단가','금액','비고','원본 파일'], 줄 = (일, 제, 규, 수) => ({ v:[일, '출고', 제, 규, 수, '1,000', (+수 * 1000).toLocaleString('ko-KR'), '', ''] });
  S['erp_prices/코티출고_2026-01'] = { 달:'2026-01', 칸, 줄:[줄('1', '슬라이딩침대4-1', '앞상판뒤상판뒤판', '3'), 줄('2', '어린이침대 가드_일반형와이드', '크림버치', '2')] };
  S['erp_prices/코티출고_2026-02'] = { 달:'2026-02', 칸, 줄:[줄('1', '슬라이딩침대4-1', '앞상판,뒤상판,뒤판', '4'), 줄('2', '어린이침대 가드_일반형와이드', '피치핑크', '1'), 줄('3', '토리침대SS-머리판지지목3(좌형)L', '', '5')] };
  for(const m of ['2026-01', '2026-02']) S['artifacts/vivivic-4b7ef/public/data/발주역입력_코티출고/' + m] = S['erp_prices/코티출고_' + m]; };
const b = await chromium.launch({ executablePath:CHROME, args:['--no-sandbox'] }), p = await b.newPage({ viewport:{ width:+(process.env.W || 1200), height:760 } }), 틀림 = []; p.on('pageerror', e => 틀림.push(e.message)); p.on('dialog', d => d.accept());
await p.route('**/*', r => { const u = new URL(r.request().url()); if(u.host.includes('gstatic') && u.pathname.includes('firebase')) return r.fulfill({ contentType:'text/javascript; charset=utf-8', body:FB });
  if(u.host !== 'localhost') return r.abort(); const f = R + decodeURIComponent(u.pathname); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status:404, body:'' }); r.fulfill({ contentType:(T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', body:fs.readFileSync(f) }); });
await p.addInitScript(자료); await p.goto('http://localhost/발주역입력/코티출고.html'); await p.waitForTimeout(1500);
const 사진 = n => process.env.SHOT && p.screenshot({ path:process.env.SHOT + n + '.png' }), 쪽 = m => p.click(`#고름 .chip[data-m="${m}"]`);
const 봄 = () => p.$$eval('#속 tbody tr:not(.합)', t => t.map(r => { const c = [...r.cells].find(x => x.matches('.pc')); return [c.firstChild.textContent, [...c.querySelectorAll('.dn .cd')].map(x => x.textContent), !!c.querySelector('.추가,.dx')]; }));
const 쓴 = () => p.evaluate(() => window.__writes.map(x => x.split('/data/')[1])), 합 = () => p.$eval('#속 tr.합', r => r.textContent);
const 고름 = async (제, 규, 글) => { await p.click(`.vk[data-p="${제}"][data-s="${규}"] .추가`); await p.waitForTimeout(300); const 첫 = await p.$eval('.vpd div[data-i="0"]', d => d.textContent); if(글){ await p.keyboard.type(글); await p.waitForTimeout(150); } await 사진('고름'); await p.click('.vpd div[data-i="0"]'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(100); return 첫; };
assert((await 봄()).every(x => !x[1].length && !x[2]), '달 표 = 고치는 단추 없음'); const 전합 = await 합();
await 쪽('누계'); await p.waitForTimeout(200); assert.equal((await 봄()).length, 4); assert((await 봄()).every(x => x[2]), '누계 = 단품 추가');
assert.match(await 고름('슬라이딩침대4-1', '앞상판,뒤상판,뒤판'), /gro4-1$/, '맨 위 = 가장 비슷한 것'); assert.match(await 고름('토리침대SS-머리판지지목3(좌형)L', ''), /bd_torl2$/);
await 고름('어린이침대 가드_일반형와이드', '크림버치', '와이드 크림'); assert.deepEqual([...new Set((await 쓴()).map(x => x.split('/')[0]))], ['발주역입력_코티출고_단품'], '쓰는 자리는 하나');
const 문서 = await p.evaluate(() => Object.entries(window.__S).find(([k]) => k.includes('코티출고_단품/슬라이딩침대4-1'))); assert.equal(문서[0].split('/').length % 2, 0); assert.deepEqual(문서[1].단품들, [{ 단품코드:'gro4-1', 단품명:'그로잉 슬라이딩침대 4-1 (앞상판,뒤상판,뒤판)' }]);
await 사진('누계'); await 쪽('전체'); await p.waitForTimeout(200); await 사진('전체');
const 기대 = [['슬라이딩침대4-1', ['gro4-1'], false], ['어린이침대 가드_일반형와이드', ['gwi_cr'], false], ['슬라이딩침대4-1', ['gro4-1'], false], ['어린이침대 가드_일반형와이드', [], false], ['토리침대SS-머리판지지목3(좌형)L', ['bd_torl2'], false]];
assert.deepEqual(await 봄(), 기대, '모든 달 줄 · 규격이 다른 피치핑크는 비어 있음'); assert.equal(await 합(), 전합, '합계 그대로');
await 쪽('2026-02'); assert.equal((await 봄())[0][1][0], 'gro4-1'); await 쪽('전체'); await p.fill('#찾기', 'gwi_cr'); assert.equal((await 봄()).length, 1, '단품으로 찾기'); await p.fill('#찾기', '');
await 쪽('누계'); await p.click('.vk[data-p="슬라이딩침대4-1"] .dx'); await p.waitForTimeout(250); await 쪽('전체'); assert.deepEqual((await 봄()).map(x => x[1].length), [0, 1, 0, 0, 1], '빼면 모든 달에서 빠짐');
assert.deepEqual(틀림, []); await b.close(); console.log('코티 단품 시험 통과');
