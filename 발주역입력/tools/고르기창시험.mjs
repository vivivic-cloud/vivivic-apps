/* 고르기 목록 자리 시험: node 발주역입력/tools/고르기창시험.mjs [사진 폴더] [쪽]
   지어낸 자료 + 가짜 파이어베이스(칸속도시험.mjs 의 FB, 바깥 통신 모두 막음)로 로앤 · 이룸산업 · 재단을 크롬에 띄움 →
   「+」 가 제품명 바로 옆 · 단품/부속명/합판코드 목록이 그 줄을 안 덮음(처음 · 가운데 · 맨 아래 줄, 오른쪽으로 민 뒤, 폰 폭, 규격 팝업 틀) · 표를 다시 그려도 치던 글과 창이 그대로 · 고르면 저장.
   Playwright 자리 = PLAYWRIGHT, 크롬 자리 = CHROME. 없으면 안 돌림. */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const PW = process.env.PLAYWRIGHT || '/Applications/ChatGPT.app/Contents/Resources/cua_node/lib/node_modules/playwright', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if(!fs.existsSync(PW) || !fs.existsSync(CHROME)){ console.log('안 돌림 — Playwright 나 크롬이 이 기계에 없음'); process.exit(0); }
const { chromium } = createRequire(import.meta.url)(PW), R = fileURLToPath(new URL('../../', import.meta.url)), 사진 = process.argv[2];
const FB = /const FB=`\n([\s\S]*?)`;/.exec(fs.readFileSync(new URL('./칸속도시험.mjs', import.meta.url), 'utf8'))[1].replace('docChange', 'docChanges:()=>docs.map(d=>({type:"added",doc:d})),docChange_');
const T = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css' };
const 자료 = () => {
  const S = window.__S = {}, B = 'artifacts/vivivic-4b7ef/public/data/', K = ['품번','품명','규격','품목자산분류','모품목(상위 품번)','합판코드'], 부 = ['상판','지판','측판L','측판R','이동선반','마이다'], 줄 = [], 단 = [];
  for(let i = 0; i < 40; i++){ const c = 'T' + i, 이 = '시험 수납장 ' + (400 + i * 10) + (i % 2 ? ' 화이트' : ' 오크'); 단.push([c, 이]);
    줄.push({ v:[c, 이, '', '제품', '', ''] }); 부.forEach((b, x) => 줄.push({ v:[c + '-' + x, 이 + '_' + b, (400 + i * 10 + x * 20) + '*' + (300 + x * 30), '반제품', c, 'm1'] })); }
  S[B + '발주역입력_영림원품목등록/_시트목록'] = { 시트들:[{ 이름:'품목등록업로드', 칸:K, 조각:1 }] }; S[B + '발주역입력_영림원품목등록/품목등록업로드_1'] = { 줄 };
  S[B + '발주역입력_조혼생산제품정보/_시트목록'] = { 시트들:[] }; S[B + '발주역입력_업체별단품/_업체목록'] = { 업체들:[] };
  S[B + '발주역입력_업체별단품/아인가구'] = { 칸:['단품코드', '단품명', '매입처'], 줄:단.map(([c, 이]) => ({ v:[c, 이, '아인가구'] })) };
  ['mat1', 'mat2'].forEach(x => S['erp_materials/' + x] = { code:x, name:x, status:'완료', asset:'원자재' });
  const 꼴 = { 로앤:['출고일','PO NO.','출고업체명','제품명','품목','보링규격','수량','보링단가','보링 가공비'], 이룸:['출고일','PO NO.','출고업체명','제품명','품목','엣지규격','수량','엣지단가','엣지가공합계','필름'] };
  for(const [쪽, 칸] of Object.entries(꼴)){ S[B + '발주역입력_' + 쪽 + '/_달목록'] = { 달들:['2026-01', '2026-02'] };
    for(const m of ['2026-01', '2026-02']){ const z = []; for(let i = 0; i < 40; i++) 부.forEach((b, x) => { const 값 = { 출고일:'1/5', 'PO NO.':'아인2601', 출고업체명:'아인', 제품명:'시험수납장' + (400 + i * 10) + '(' + (i % 2 ? 'W' : 'NO') + ')', 품목:b + ' ' + (400 + i * 10 + x * 20) + '*' + (300 + x * 30) + '*18', 수량:'10', 보링규격:'4', 엣지규격:'1/2' }; z.push({ v:칸.map(k => 값[k] || '') }); });
      S[B + '발주역입력_' + 쪽 + '/' + m] = { 달:m, 칸, 줄:z, 합계:[] }; }
    S[B + '발주역입력_' + 쪽 + '_단품/x'] = { 제품명:'시험수납장400(NO)', 단품들:[{ 단품코드:'T0', 단품명:'시험 수납장 400 오크' }], 단품코드:'T0', 단품명:'시험 수납장 400 오크' }; }
  { const 칸 = ['재단일','제품명','품목','사이즈','재단수량','PO NO.','종류','색상']; S[B + '발주역입력_재단/_달목록'] = { 달들:['2026-06'] }; const z = []; let g = 1;
    for(let i = 0; i < 40; i++){ const pg = g++; 부.forEach((b, x) => { const n = g; g += 8; z.push({ v:['6/5', '시험수납장' + (400 + i * 10) + '(' + (i % 2 ? 'W' : 'NO') + ')', b, (400 + i * 10 + x * 20) + '*' + (300 + x * 30), '10개', '아인2606-1', '18T', '오크'], g:[0, pg, n, n + 1, n + 2, pg, n + 3, n + 4] }); }); }
    S[B + '발주역입력_재단/2026-06'] = { 달:'2026-06', 칸, 줄:z, 합계:[] }; }
};
const b = await chromium.launch({ executablePath:CHROME, headless:true, args:['--no-sandbox'] }); let 못 = 0;
const 봄 = (말, 참, 덧) => { if(!참) 못++; console.log((참 ? '  ○ ' : '  ✕ ') + 말 + (참 ? '' : ' — ' + JSON.stringify(덧))); };
async function 열기(쪽, 뒤, 크기){
  const x = await b.newContext({ viewport:크기, hasTouch:크기.width < 600, isMobile:크기.width < 600 }), p = await x.newPage(); p.오류 = []; p.on('pageerror', e => p.오류.push(e.message.slice(0, 200))); p.on('dialog', d => d.accept());
  await p.route('**/*', r => { const u = new URL(r.request().url()); if(u.host.includes('gstatic') && u.pathname.includes('firebase')) return r.fulfill({ contentType:'text/javascript; charset=utf-8', body:FB });
    if(u.host !== 'localhost') return r.abort(); const f = R + decodeURIComponent(u.pathname); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status:404, body:'' });
    r.fulfill({ contentType:(T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', body:fs.readFileSync(f) }); });
  await p.addInitScript(자료); await p.goto('http://localhost/발주역입력/' + 쪽 + '.html' + 뒤); await p.waitForSelector('#속 .단더', { timeout:20000 }); await p.waitForTimeout(1500); return p; }
/* 창이 덮는 것: 앵커 줄(합친 칸이면 td 까지) */
const 덮음 = (p, 창, 단) => p.evaluate(([창, 단]) => { const c = document.querySelector(창); if(!c || getComputedStyle(c).display === 'none') return '창 없음'; const a = window.__앵, 목 = c.querySelector('.vpd') || c; const q = c.getBoundingClientRect(), 볼 = [a, a.closest('tr'), ...(단 ? [a.closest('td')] : [])].map(e => e.getBoundingClientRect());
  const 겹 = 볼.some(r => r.top < q.bottom - .5 && r.bottom > q.top + .5 && r.left < q.right && r.right > q.left), 밖 = q.top < 0 || q.left < 0 || q.bottom > innerHeight + .5 || q.right > innerWidth + .5;
  return 겹 || 밖 || (q.height < 60 && 목.scrollHeight > 목.clientHeight + 1) ? { 겹, 밖, q:[q.top, q.bottom, q.left, q.right].map(Math.round), 줄:[볼[1].top, 볼[1].bottom].map(Math.round), 화면:[innerWidth, innerHeight] } : ''; }, [창, 단]);
/* 보이는 줄의 n 번째 단추를 누름(n<0 = 뒤에서) */
const 누름 = async (p, 고름, n) => { const h = await p.evaluateHandle(([고름, n]) => { const 통 = document.querySelector('#속 .표통').getBoundingClientRect(), 머 = document.querySelector('#속 thead').getBoundingClientRect().bottom; const 들 = [...document.querySelectorAll('#속 ' + 고름)].filter(e => { const r = e.getBoundingClientRect(); return r.top >= 머 && r.bottom <= Math.min(통.bottom, innerHeight) - 10 && r.left >= 통.left && r.right <= Math.min(통.right, innerWidth); }); return window.__앵 = 들.at(n); }, [고름, n]); const e = h.asElement(); if(!e) return false; await e.click(); await p.waitForTimeout(150); return true; };
const 민다 = (p, 위, 왼 = 0) => p.evaluate(([위, 왼]) => { const t = document.querySelector('#속 .표통'); t.scrollTop = 위 < 0 ? t.scrollHeight : 위; t.scrollLeft = 왼; }, [위, 왼]).then(() => p.waitForTimeout(250));
const 쪽들 = process.argv[3] ? [process.argv[3]] : ['로앤', '이룸산업', '재단'];   /* 한 쪽씩 나란히 돌릴 수 있음 */
for(const 쪽 of 쪽들) for(const [이름, 크기] of [['PC', { width:1280, height:800 }], ['폰', { width:390, height:780 }]]) for(const 뒤 of ['#누계', '']){
  console.log(`${쪽} ${이름} ${뒤 || '월별'}`); const p = await 열기(쪽, 뒤, 크기);
  봄('옛 긴 칸 없음', !(await p.$('#속 .추가')));
  const 옆 = await p.evaluate(() => { const b = document.querySelector('#속 .단더'), t = b.previousSibling, r = document.createRange(); r.selectNodeContents(t); const a = r.getBoundingClientRect(), q = b.getBoundingClientRect(); return { 틈:q.left - a.right, 줄:Math.abs((q.top + q.bottom) / 2 - (a.top + a.bottom) / 2) }; });
  봄('+ = 제품명 바로 옆', 옆.틈 >= 0 && 옆.틈 < 12 && 옆.줄 < 5, 옆);
  for(const [곳, 위, n] of [['첫 줄', 0, 0], ['화면 아래 줄', 0, -1], ['가운데로 민 뒤 아래 줄', 1500, -1], ['맨 끝 줄', -1, -1]]){
    await 민다(p, 위); if(!await 누름(p, '.단더', n)){ 봄('단품 ' + 곳, false, '단추 못 찾음'); continue; }
    let z = await 덮음(p, '.단창', 1); 봄('단품 ' + 곳, !z, z);
    if(곳 === '화면 아래 줄' && 사진) await p.screenshot({ path:`${사진}/${쪽}-${이름}-${뒤 ? '누계' : '월별'}.png` });
    await p.keyboard.type('화이트 4'); await p.waitForTimeout(80); z = await 덮음(p, '.단창', 1); 봄('단품 ' + 곳 + ' 글 친 뒤', !z, z);
    if(곳 === '가운데로 민 뒤 아래 줄'){
      await p.evaluate('부통.다시(); 다시그림()'); await p.waitForTimeout(150);
      const 값 = await p.evaluate(() => [document.activeElement.value, !!document.querySelector('.단창'), document.querySelectorAll('.단더.켜짐').length]); 봄('다시 그려도 치던 글 그대로', 값[0] === '화이트 4' && 값[1] && 값[2] === 1, 값);
      const 전 = await p.evaluate(() => window.__writes.length); await p.click('.단창 [data-i="1"]'); await p.waitForTimeout(150);
      const 뒤값 = await p.evaluate(() => [document.activeElement.value, window.__writes.slice(-2), !!document.querySelector('.단창 .got'), document.activeElement.matches('.단창 input')]); 봄('고르면 저장 · 창은 열린 채', (await p.evaluate(() => window.__writes.length)) > 전 && 뒤값[2] && 뒤값[3], 뒤값);
      await p.evaluate(() => { document.querySelector('#속 .표통').scrollTop += 40; }); await p.waitForTimeout(150); await p.evaluate(() => { window.__앵 = document.querySelector('.단더.켜짐'); }); z = await 덮음(p, '.단창', 1); 봄('고르고 표를 민 뒤', !z, z);
    }
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); if(await p.$('.단창')) 봄('Esc 로 닫힘', false);
  }
  await 민다(p, 0); await 누름(p, '.단더', 1); await p.click('.단더.켜짐'); 봄('다시 누르면 닫힘', !(await p.$('.단창')));
  if(뒤) for(const [말, 고름, 창] of [['부속명', '.속명:not(.없음)', 'body>.vpd'], ...(쪽 === '재단' ? [] : [['합판코드', 'span.합판', '.표입력창']])]) for(const [곳, 위, n] of [['첫 줄', 0, 0], ['아래 줄', 1500, -1], ['맨 끝 줄', -1, -1]]) for(const 왼 of [이름 === '폰' ? 300 : 0, 5000]){
    await 민다(p, 위, 왼); if(!await 누름(p, 고름, n)) continue; let z = await 덮음(p, 창); 봄(`${말} ${곳}${왼 > 999 ? ' 오른쪽으로 민 뒤' : ''}`, !z, z);
    if(사진 && 곳 === '아래 줄' && 왼 < 999) await p.screenshot({ path:`${사진}/${쪽}-${이름}-${말}.png` });
    await p.evaluate(() => { document.querySelector('#속 .표통').scrollTop -= 60; }); await p.waitForTimeout(150); z = await 덮음(p, 창); 봄('  표를 민 뒤에도', !z || z === '창 없음', z);
    await p.keyboard.press('Escape'); await p.evaluate('부통.닫기(); if(window.표입력) 표입력.창닫기()'); }
  봄('오류 0', !p.오류.length, p.오류); await p.context().close(); }
for(const 쪽 of 쪽들.filter(x => x !== '재단')){ console.log(쪽 + ' 규격 팝업 틀'); const p = await 열기(쪽, '?팝업=1&규격=' + encodeURIComponent('420*330'), { width:640, height:300 });
  await p.evaluate(() => { document.documentElement.scrollTop = 0; });
  for(const n of [0, -1]){ await 민다(p, n); if(!await 누름(p, '.단더', n)) continue; const z = await 덮음(p, '.단창', 1); 봄('단품 ' + (n ? '맨 끝' : '첫 줄'), !z, z); await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
  if(사진){ await 누름(p, '.단더', 0); await p.screenshot({ path:`${사진}/${쪽}-팝업.png` }); }
  봄('오류 0', !p.오류.length, p.오류); await p.context().close(); }
await b.close(); console.log(못 ? '못 맞은 것 ' + 못 : '모두 맞음'); process.exit(못 ? 1 : 0);
