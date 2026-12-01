/* 보링작업지시서(v1.18.0) — 목록표 · 단품명 고르기(제품 분할) · 부속명 드롭(줄 분할 · 수량 그대로) · 저장을 잰다.
   폰 375px · 진짜 손가락(tap). 창고는 가짜 칸(보링파일.mjs 와 같은 방법). 엑셀 자료는 이 시험 안에 지은 작은 것.

       node 보링변환/tests/작업지시서.mjs
       WO_JSON=<작업지시서읽기.py --json 결과> node 보링변환/tests/작업지시서.mjs   # 진짜 70시트로 그려 본다(파일은 저장소 밖에 둘 것) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { 브라우저열기, devices, 서버 } from '../../에이엠티/tests/도구/터.mjs';

const 잰것 = [];
const 재기 = (이름, 됐나, 곁 = '') => { 잰것.push(됐나); console.log((됐나 ? '  ✓ ' : '  ✗ ') + 이름 + (곁 ? '   [' + 곁 + ']' : '')); };

const 줄 = (부속, 사이즈, 수량, 칸, 색상 = '') => ({ 부속, 사이즈, 수량, 색상, 비고: '', 칸 });
const 목록 = process.env.WO_JSON ? JSON.parse(fs.readFileSync(process.env.WO_JSON, 'utf8')) : {
  파일: '시험.xlsx', 읽은때: 1, 시트수: 2, 시트: ['로건,벤치수납장', '알렉스'],
  제품: [
    { id: '로건,벤치수납장@B6', 시트: '로건,벤치수납장', 칸: 'B6', 이름: '1200벤치 수납장(W)', 수량칸: '수량', 문제: [],
      줄: [줄('지판', '1200*400', '', 'B9'), 줄('도어', '1200*400', '', 'B10'), 줄('측판(2)', '362*395', '24', 'B11')] },
    { id: '로건,벤치수납장@B34', 시트: '로건,벤치수납장', 칸: 'B34', 이름: '800벤치 수납장(W)', 수량칸: '수량', 문제: [], 줄: [줄('지판', '800*400', '12', 'B37'), 줄('측판 (2)', '362*395', '30', 'B38')] },
    { id: '알렉스@A3', 시트: '알렉스', 칸: 'A3', 이름: 'ALEX 1900', 수량칸: '', 문제: ['수량 칸을 못 찾음(머리: 1500)'], 줄: [줄('가와L', '1900*401', '', 'A6', '18T-백색')] },
  ],
  못읽음: [{ 시트: '알렉스', 칸: 'Q3', 왜: '제품명을 못 찾음', 줄수: 2 }] };

await 서버();
const 주소 = 'http://127.0.0.1:8899/' + encodeURIComponent('보링변환') + '/' + encodeURIComponent('보링변환.html');
const 브 = await 브라우저열기();
const p = await (await 브.newContext({ ...devices['iPhone 12'], viewport: { width: 375, height: 812 } })).newPage();
const 오류 = []; p.on('pageerror', e => { if (!/firebasejs/.test(String(e))) 오류.push(String(e)); });
await p.route(/gstatic\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
await p.goto(주소);

/* v1.21.1 한글 조합 — 입력기(IME) 조합 중에도 찾기 칸이 다시 안 만들어지나: 「오캄」 「측판」 */
async function 한글치기(sel, 글자들){
  const c = await p.context().newCDPSession(p); await p.focus(sel);
  await p.evaluate(s => { document.querySelector(s).__같은칸 = 1; }, sel);
  for (const 낱 of 글자들){ for (const 조 of 낱[0]) { await c.send('Input.imeSetComposition', { text: 조, selectionStart: 조.length, selectionEnd: 조.length }); await p.waitForTimeout(40); }
    await c.send('Input.insertText', { text: 낱[1] }); await p.waitForTimeout(60); }
  return p.evaluate(s => { const e = document.querySelector(s); return [e.value, e.__같은칸 === 1, document.activeElement === e]; }, sel);
}
await p.waitForTimeout(400);
await p.evaluate(목록 => {
  const 곳간 = new Map(), 넣기 = (길, v) => 곳간.set(길, v);
  넣기('boring_order/목록', { 글: JSON.stringify(목록) });
  넣기('발주역입력_업체별단품/_업체목록', { 업체들: ['조혼가구', '유한가구'] });
  넣기('발주역입력_업체별단품/조혼가구', { 칸: ['업체', '단품코드', '단품명'], 줄: [{ v: ['조혼가구', 'JH-120', '로건 1200 벤치수납장'] }, { v: ['조혼가구', 'JH-080', '로건 800 벤치수납장'] }] });
  넣기('발주역입력_업체별단품/유한가구', { 칸: ['업체', '단품코드', '단품명'], 줄: [{ v: ['유한가구', 'YH-120', '벤치 1200 화이트'] }] });
  넣기('발주역입력_업체별단품교체/조혼가구', { 추가: { 'jh-120': [{ 코드: 'JH-120B', 이름: '로건1200벤치' }] } });
  넣기('발주역입력_부속명목록/_전체', { 이름: ['지판', '도어L', '도어R', '측판'] });
  const 귀들 = [], 길of = a => a.slice(5).join('/');
  const 문스냅 = 길 => ({ id: 길.split('/').pop(), exists: () => 곳간.has(길), data: () => 곳간.get(길) });
  const 모스냅 = 길 => { const 것 = [...곳간.keys()].filter(k => k.startsWith(길 + '/') && !k.slice(길.length + 1).includes('/')).map(문스냅);
    return { docs: 것, forEach: f => 것.forEach(f) }; };
  const 알린다 = () => 귀들.forEach(g => g.cb(g.모 ? 모스냅(g.길) : 문스냅(g.길)));
  window.__곳간 = 곳간; window.__쓴 = 0;
  window.db = {};
  window.fbFirestore = {
    doc: (db, ...a) => ({ 길: 길of(['', ...a]) }),
    collection: (db, ...a) => ({ 길: 길of(['', ...a]), 모: true }),
    onSnapshot: (ref, cb) => { const g = { 길: ref.길, 모: ref.모, cb }; 귀들.push(g); setTimeout(() => cb(ref.모 ? 모스냅(ref.길) : 문스냅(ref.길)), 20); return () => {}; },
    setDoc: async (ref, v) => { window.__쓴++; 곳간.set(ref.길, JSON.parse(JSON.stringify(v))); 알린다(); },
  };
}, 목록);

await p.tap('#borh-work .borh-tile:nth-child(3)');
await p.waitForTimeout(500);
const 수 = await p.evaluate(() => ({ 제품: document.querySelectorAll('#bwo-list tbody[data-wo-id]').length, 넘침: document.documentElement.scrollWidth,
  나쁨: document.getElementById('bwo-bad').textContent, 합: document.getElementById('bwo-sum').textContent }));
재기('제품마다 따로 묶여 보이나', 수.제품 === 목록.제품.length, 수.제품 + '');
재기('쪽 가로 넘침 없음(표 안에서만 밀림)', 수.넘침 <= 375, 수.넘침 + 'px');
재기('못 읽은 것이 빨갛게 드러나나', !process.env.WO_JSON ? /제품명을 못 찾음/.test(수.나쁨) && /수량 칸을 못 찾음/.test(수.나쁨) : true, 수.나쁨.slice(0, 80));

if (!process.env.WO_JSON) {
  const 벤치 = 'tbody[data-wo-id="로건,벤치수납장@B6"]';
  const 칸글 = await p.$$eval(벤치 + ' tr:not(.bwo-p)', r => r.map(x => [...x.children].map(c => c.textContent).join('|')));
  재기('줄 = 부속·사이즈·수량·색상·시트', 칸글[2] === '측판(2)|부속명 ▾분할|362*395|24|||로건,벤치수납장 · B11', 칸글[2]);
  // 단품명 — 업체 거르기 · 여럿 · 더한 이름
  await p.tap(벤치 + ' [data-wo-dan="0"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-u="유한가구"]'); await p.waitForTimeout(100);
  const 거른 = await p.$$eval('#bwo-drop .bpb-opt', b => b.map(x => x.textContent));
  재기('업체 거르기', 거른.length === 1 && /벤치 1200 화이트/.test(거른[0]), 거른.join(','));
  await p.tap('#bwo-drop [data-wo-u=""]'); await p.waitForTimeout(100);
  const 조1 = await 한글치기('#bwo-dfind', [[['ㅇ', '오'], '오'], [['ㅋ', '카', '캄'], '캄']]);
  재기('단품명 찾기 칸 한글 「오캄」 조합 그대로(칸 그대로·포커스 그대로)', 조1.join() === '오캄,true,true', 조1.join());
  await p.fill('#bwo-dfind', ''); await p.waitForTimeout(100);
  await p.fill('#bwo-dfind', '로건 1200'); await p.waitForTimeout(100);
  const 찾은 = await p.$$eval('#bwo-drop .bpb-opt', b => b.map(x => x.textContent));
  재기('찾기 = 더한 이름까지', 찾은.length === 1 && /로건 1200 벤치수납장 \/ 로건1200벤치/.test(찾은[0]), 찾은.join(','));
  await p.tap('#bwo-drop .bpb-opt'); await p.waitForTimeout(150);
  await p.fill('#bwo-dfind', ''); await p.waitForTimeout(100);
  await p.tap('#bwo-drop [data-wo-pick^="유한가구"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-close]'); await p.waitForTimeout(100);
  let 저 = await p.evaluate(() => window.__곳간.get('boring_order_pick/로건,벤치수납장@B6'));
  재기('단품 둘 저장', 저 && 저.제품.length === 1 && 저.제품[0].단품.map(d => d.코드).join(',') === 'JH-120,YH-120', JSON.stringify(저 && 저.제품));
  // 제품명 분할 — 칸마다 따로
  await p.tap(벤치 + ' [data-wo-psplit]'); await p.waitForTimeout(150);
  await p.tap(벤치 + ' [data-wo-dan="1"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-pick="조혼가구\tjh-080"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-close]'); await p.waitForTimeout(100);
  저 = await p.evaluate(() => window.__곳간.get('boring_order_pick/로건,벤치수납장@B6'));
  재기('제품명 분할 칸마다 단품', 저.제품.length === 2 && 저.제품[1].단품[0].코드 === 'JH-080', JSON.stringify(저.제품.map(c => c.단품.map(d => d.코드))));
  // 부속명 분할 — 수량 그대로
  await p.tap(벤치 + ' [data-wo-split="B10"]'); await p.waitForTimeout(150);
  await p.tap(벤치 + ' [data-wo-sok="B10:0"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-sv="도어L"]'); await p.waitForTimeout(150);
  await p.tap(벤치 + ' [data-wo-sok="B10:1"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-sv="도어R"]'); await p.waitForTimeout(150);
  await p.tap(벤치 + ' [data-wo-split="B11"]'); await p.waitForTimeout(150);
  저 = await p.evaluate(() => window.__곳간.get('boring_order_pick/로건,벤치수납장@B6'));
  재기('부속 분할 칸마다 부속명', JSON.stringify(저.부속.B10) === '["도어L","도어R"]' && 저.부속.B11.length === 2, JSON.stringify(저.부속));
  const 수량들 = await p.$$eval(벤치 + ' td.bwo-n', t => t.map(x => x.textContent));
  재기('분할해도 수량은 원래 그대로(칸마다 같음)', 수량들.join(',') === ',,,24,24', 수량들.join(','));
  // 다시 열어도 남나 — 저장된 것으로만 다시 그림
  await p.evaluate(() => window.보링작업지시서.그리기()); await p.waitForTimeout(100);
  const 다시 = await p.$$eval(벤치 + ' .bwo-sok.on', b => b.map(x => x.textContent));
  재기('다시 그려도 고른 부속명 남음', 다시.join(',') === '도어L,도어R', 다시.join(','));
  // 합치기
  await p.tap(벤치 + ' [data-wo-join="B11:1"]'); await p.waitForTimeout(150);
  저 = await p.evaluate(() => window.__곳간.get('boring_order_pick/로건,벤치수납장@B6'));
  재기('줄 합치기', !('B11' in 저.부속), JSON.stringify(저.부속));
  // v1.19.0 같은 이름 칸 자동 — 시트·제품 달라도 · 띄어쓰기 무시 · 손 값은 안 덮음
  const 팔 = 'tbody[data-wo-id="로건,벤치수납장@B34"]';
  await p.tap(벤치 + ' [data-wo-sok="B9:0"]'); await p.waitForTimeout(150);
  const 조2 = await 한글치기('#bwo-dfind', [[['ㅊ', '츠', '측'], '측'], [['ㅍ', '파', '판'], '판']]);
  const 조2목 = await p.$$eval('#bwo-drop .bpb-opt', b => b.map(x => x.textContent));
  재기('부속명 찾기 칸 한글 「측판」 조합 그대로 · 목록은 걸러짐', 조2.join() === '측판,true,true' && 조2목.join() === '측판', 조2.join() + ' / ' + 조2목.join());
  await p.fill('#bwo-dfind', ''); await p.waitForTimeout(100);
  await p.tap('#bwo-drop [data-wo-sv="지판"]'); await p.waitForTimeout(200);
  let 팔글 = await p.$$eval(팔 + ' [data-wo-sok="B37:0"]', b => b.map(x => [x.textContent, x.classList.contains('bwo-auto'), x.title]));
  재기('같은 이름 「지판」 다른 제품 칸 = 자동(보라·까닭 마우스)', 팔글[0][0] === '지판' && 팔글[0][1] && /자동/.test(팔글[0][2]), JSON.stringify(팔글));
  let 팔저 = await p.evaluate(() => window.__곳간.get('boring_order_pick/로건,벤치수납장@B34'));
  재기('자동 칸은 제품 문서에 손 값으로 안 씀', !팔저 || !팔저.부속 || !팔저.부속.B37, JSON.stringify(팔저));
  // 분할 — 측판(2) 를 나눠 고르면 「측판 (2)」 도 똑같이 나뉨, 수량 그대로
  await p.tap(벤치 + ' [data-wo-sok="B11:0"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-sv="측판"]'); await p.waitForTimeout(200);
  await p.tap(벤치 + ' [data-wo-split="B11"]'); await p.waitForTimeout(200);
  await p.tap(벤치 + ' [data-wo-sok="B11:1"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-sv="도어L"]'); await p.waitForTimeout(200);
  팔글 = await p.$$eval(팔 + ' [data-wo-sok^="B38:"]', b => b.map(x => x.textContent + (x.classList.contains('bwo-auto') ? '*' : '')));
  const 팔수 = await p.$$eval(팔 + ' td.bwo-n', t => t.map(x => x.textContent));
  재기('띄어쓰기만 다른 「측판 (2)」 도 똑같이 나뉘고 자동', 팔글.join(',') === '측판*,도어L*', 팔글.join(','));
  재기('자동 분할도 수량 그대로', 팔수.join(',') === '12,30,30', 팔수.join(','));
  // 손 값 보존 — B37 을 손으로 바꾼 뒤 B9 를 다시 골라도 B37 그대로
  await p.tap(팔 + ' [data-wo-sok="B37:0"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-sv="도어R"]'); await p.waitForTimeout(200);
  await p.tap(벤치 + ' [data-wo-sok="B9:0"]'); await p.waitForTimeout(150);
  await p.tap('#bwo-drop [data-wo-sv="측판"]'); await p.waitForTimeout(200);
  팔글 = await p.$$eval(팔 + ' [data-wo-sok="B37:0"]', b => b.map(x => x.textContent + (x.classList.contains('bwo-auto') ? '*' : '')));
  팔저 = await p.evaluate(() => window.__곳간.get('boring_order_pick/로건,벤치수납장@B34'));
  재기('손으로 고른 칸은 안 덮음', 팔글[0] === '도어R' && JSON.stringify(팔저.부속.B37) === '["도어R"]', 팔글.join(',') + ' ' + JSON.stringify(팔저.부속));
  const 자저 = await p.evaluate(() => window.__곳간.get('boring_order_auto/같은이름'));
  재기('자동 값 저장(이름 열쇠)', 자저 && JSON.stringify(자저.값['지판'].부속) === '["측판"]' && JSON.stringify(자저.값['측판(2)'].부속) === '["측판","도어L"]', JSON.stringify(자저 && 자저.값));
  const 조4 = await 한글치기('#bwo-find', [[['ㄹ', '로'], '로'], [['ㄱ', '거', '건'], '건']]);
  재기('맨 위 찾기 칸 한글 「로건」 조합 그대로', 조4.join() === '로건,true,true', 조4.join());
  await p.fill('#bwo-find', ''); await p.waitForTimeout(100);
  // 찾기 · 시트 거르기
  await p.fill('#bwo-find', '로건1200벤치'); await p.waitForTimeout(150);
  const 찾 = await p.$$eval('#bwo-list tbody[data-wo-id]', t => t.map(x => x.dataset.woId));
  재기('찾기 = 고른 단품 이름까지', 찾.join(',') === '로건,벤치수납장@B6', 찾.join(','));
  await p.fill('#bwo-find', ''); await p.selectOption('#bwo-sheet', '알렉스'); await p.waitForTimeout(150);
  const 시 = await p.$$eval('#bwo-list tbody[data-wo-id]', t => t.map(x => x.dataset.woId));
  재기('시트 거르기', 시.join(',') === '알렉스@A3', 시.join(','));
  await p.selectOption('#bwo-sheet', ''); await p.waitForTimeout(150);
  await p.tap('tbody[data-wo-id="로건,벤치수납장@B6"] [data-wo-sok="B9:0"]'); await p.waitForTimeout(150);
  const 창 = await p.evaluate(() => { const r = document.getElementById('bwo-drop').getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; });
  재기('드롭이 화면 안에', 창[0] >= 0 && 창[1] <= 375 && 창[2] >= 0 && 창[3] <= 812, 창.map(Math.round).join(','));
  await p.screenshot({ path: fileURLToPath(new URL('../shots/작업지시서-375.png', import.meta.url)) });
} else {
  const t0 = Date.now(); await p.evaluate(() => window.보링작업지시서.그리기()); const ms = Date.now() - t0;
  const 줄수 = await p.$$eval('#bwo-list tbody tr:not(.bwo-p)', r => r.length);
  const 기대 = 목록.제품.reduce((a, x) => a + x.줄.length, 0);
  재기('진짜 자료 줄 수 = 읽은 부속 줄 수', 줄수 === 기대, 줄수 + ' / ' + 기대 + ' · 그리기 ' + ms + 'ms');
  await p.fill('#bwo-find', '1200벤치'); await p.waitForTimeout(300);
  const 벤 = await p.$$eval('#bwo-list tbody[data-wo-id]', t => t.map(x => x.querySelector('.bwo-ph b').textContent + ' · ' + x.querySelectorAll('tr:not(.bwo-p)').length));
  재기('진짜 자료 1200벤치 수납장(W) 6줄', 벤.some(x => /^1200벤치 수납장\(W\) · 6$/.test(x)), 벤.join(' | '));
}
재기('쪽 오류 없음', !오류.length, 오류.join(' / ').slice(0, 200));
await 브.close();
const 실패 = 잰것.filter(x => !x).length;
console.log(실패 ? `✗ ${실패}/${잰것.length} 틀림` : `✓ ${잰것.length}/${잰것.length}`);
process.exit(실패 ? 1 : 0);
