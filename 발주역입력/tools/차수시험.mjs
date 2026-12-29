/* 수입관리 「발주」 차수 자동 입력(v1.66.0) — 벤더피아 답은 가짜, 창고는 읽기만. 숫자 26-34 는 창고 저장값에 따라 바뀜(시험 때 고칠 것).
   쓰는 법: PLAYWRIGHT=… CHROME=… S=그림자리/ node 차수시험.mjs (저장소 뿌리에서 http.server 8791) */
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const b = await chromium.launch({ executablePath: process.env.CHROME, headless: true });
const U = process.env.U || 'http://localhost:8791/', S = (process.env.S || '/tmp/');
const 성공 = { 로그인: true, 제목들: ['261224_해피코 26-34차'], 발주: [], 단: {}, 부: [] };
let 나쁨 = 0; const 재 = (n, ok, x) => { if (!ok) 나쁨++; console.log(ok ? '  🟩' : '  🟥', n, JSON.stringify(x)); };
for (const w of [1280, 375]) {
  const 열 = async (확장, 답) => { const p = await b.newPage({ viewport: { width: w, height: 850 } }); p.on('pageerror', e => 재('오류', false, String(e).slice(0, 200)));
    await p.route('**/*', r => /documents:commit|\/Write\/channel/.test(r.request().url()) ? r.abort() : r.continue());
    if (확장) await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.documentElement.setAttribute('data-벤더피아연동', '1')));
    await p.goto(U + encodeURIComponent('발주역입력') + '/' + encodeURIComponent('수입관리.html') + '?x=' + Math.random() + encodeURI('#HAPPYCO'));
    await p.waitForFunction(() => document.querySelectorAll('#속 button,#속 a').length > 2, null, { timeout: 60000 });
    await p.evaluate(답 => { window.부름 = []; window.답 = 답; VP실시간.발주자료 = (사, 코) => { 부름.push(코.length ? '전체' : '차수'); return new Promise(f => setTimeout(() => f(window.답), 2500)); }; }, 답);
    await p.waitForTimeout(6000); await p.locator('#속').getByText('발주', { exact: true }).first().click(); await p.waitForTimeout(600); return p; };
  const 봄 = p => p.evaluate(() => ({ 차: document.querySelector('#속 [data-발="차수"]').value, 말: document.getElementById('번호말').textContent, 제품: document.querySelectorAll('#속 [data-발양]').length, 부름: 부름.join(), 넘: document.documentElement.scrollWidth - innerWidth }));
  const 고름 = p => p.evaluate(() => { const s = document.querySelector('#속 [data-발찾]').tomselect; s.addItem('3'); });
  console.log(w);
  let p = await 열(0); let v = await 봄(p); 재('폰 = 저장된 차수', v.차 === '26-34' && /기준$/.test(v.말) && !v.넘, v); await p.close();
  p = await 열(1, 성공); v = await 봄(p); 재('불러오는 동안 = 저장된 차수', v.차 === '26-34' && /기준 · 불러오는 중/.test(v.말), v);
  await 고름(p); await p.waitForTimeout(600); v = await 봄(p); 재('불러오는 동안 제품 고름', v.제품 === 1, v); await p.waitForTimeout(3000); v = await 봄(p); 재('도착 = 새 차수, 고른 제품 남음, 한 번만 물음', v.차 === '26-35' && !v.말 && v.제품 === 1 && v.부름 === '차수', v); await p.close();
  p = await 열(1, 성공); await p.fill('#속 [data-발="차수"]', '26-50'); await p.waitForTimeout(3500); v = await 봄(p); 재('직접 적은 차수는 그대로', v.차 === '26-50', v); await p.close();
  p = await 열(1, { 로그인: false }); await p.waitForTimeout(3000); v = await 봄(p); 재('로그인 풀림 = 저장된 차수 + 까닭', v.차 === '26-34' && /로그인이 필요/.test(v.말) && !v.넘, v); await p.screenshot({ path: S + `cha2_${w}.png` });
  await p.evaluate(x => { window.답 = x; }, 성공); await 고름(p); await p.waitForTimeout(3300); v = await 봄(p); 재('로그인 뒤 제품을 고르면 다시 받음', v.차 === '26-35' && v.부름 === '차수,차수' && v.제품 === 1, v);
  await p.evaluate(() => { 부름.length = 0; }); await p.locator('#속 [data-발양]').first().fill('30'); await p.locator('#속 [data-발양]').first().blur(); await p.waitForTimeout(500); v = await 봄(p); 재('받은 지 10분 안 = 수량 넣어도 다시 안 물음', v.부름 === '', v); await p.close();
  p = await 열(1, 성공); await p.waitForTimeout(2600); await p.evaluate(() => { 부름.length = 0; }); await p.click('#속 [data-발추천]'); await p.waitForTimeout(400); v = await 봄(p); 재('발주추천 = 차수 먼저', v.부름 === '차수' || v.부름 === '', v); await p.waitForTimeout(3000); 재('그다음 전체', /전체$/.test((await 봄(p)).부름) || (await 봄(p)).제품 > 0, await 봄(p)); await p.close();
}
await b.close(); console.log(나쁨 ? '빨강 ' + 나쁨 : '모두 초록');
