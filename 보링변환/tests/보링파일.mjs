/* 보링파일(v1.14.0) — 폴더를 눌러 들어가 .bpp 를 누르면 그 자리에서 읽어 A4 도면을 그리는지 잰다.
   폰 375px · 진짜 손가락(tap). 창고는 같은 꼴의 가짜 칸으로 끼운다(bpp1.mjs 와 같은 방법).

       node 보링변환/tests/보링파일.mjs

   파일 속은 이 시험 안에 박은 줄(사장님 파일 「OKAM 1200/764 side(O-O)..bpp」 의 구멍 줄 꼴)을 쓴다.
   맥에 드라이브가 붙어 있으면 BORING_DIR=<보링파일 폴더> 로 진짜 파일 전부를 그려 본다. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { 브라우저열기, devices, 서버 } from '../../에이엠티/tests/도구/터.mjs';

const 잰것 = [];
const 재기 = (이름, 됐나, 곁 = '') => { 잰것.push(됐나); console.log((됐나 ? '  ✓ ' : '  ✗ ') + 이름 + (곁 ? '   [' + 곁 + ']' : '')); };

const 줄 = (이름, 꼬리) => `@ ${이름}, "", "", 1, "", 0 : ${꼬리}`;
const 꼬리 = (side, crn, x, y, dp, dia, rty, dx, dy, nrp, id) =>
  `${side}, "${crn}", ${x}, ${y}, 0, ${dp}, ${dia}, 0, ${rty}, ${dx}, ${dy}, 0, 0, 0, ${nrp}, "", 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, -1, "${id}", 0, "", "", 0`;
const 시험글 = ['[HEADER]', 'TYPE=BPP', '', '[VARIABLES]', 'PAN=LPX|764||4|', 'PAN=LPY|396||4|', 'PAN=LPZ|36||4|', '',
  '[PROGRAM]',
  줄('BH', 꼬리(1, '1', 60, 9, 29, 8, 0, 275, 0, 2, 'P1001')),          // 옆면 · X 로 275 띄워 2개
  줄('BH', 꼬리(3, '4', 'lpy/2', 9, 29, 8, 1, 0, 18, 2, 'P1002')),     // 식 · Y 로 18 띄워 2개
  줄('BG', 꼬리(0, '1,4', 34, 60, 14, 15, 1, 0, 275, 2, 'P1003')),     // 꼭짓점 둘 × 2개 = 4
  줄('BG', 꼬리(5, '1', 116, '33+7.5+1', 2, 3.1, -1, 0, 0, 0, 'P1004')),
  줄('BG', 꼬리(5, '1', 116, '33+7.5+1', 2, 3.1, -1, 0, 0, 0, 'P1004_2')),   // 같은 면·자리·지름 — 겹침 1개로
  줄('BG', 꼬리(5, '1', 34, 60, 22, 15, -1, 0, 0, 0, 'P1006')),             // 윗면 34,60 Ø15 깊이14 + 22 = 36 = LPZ — 관통 1개로
  "' BG, \"\", \"\", 1, \"\", 0 : " + 꼬리(0, '1', 10, 10, 2, 5, -1, 0, 0, 0, 'P1005'),   // 꺼진 줄 — 안 그린다
  '@ WAIT, "", "", 1, "", 0 : 1, 1, 0, 2, 1, 0',
  '', '[VBSCRIPT]', ''].join('\r\n');

const 파일들 = [['OKAM 1200/764 side(O-O)..bpp', 'k1', 100, 1], ['OKAM 1200/Door/615x566 Door.bpp', 'k2', 100, 1],
               ['RIO (FRONT 50mm)/a.bpp', 'k3', 100, 1]];
const 속 = { k1: 시험글, k2: 시험글, k3: 시험글 };

await 서버();
const 주소 = 'http://127.0.0.1:8899/' + encodeURIComponent('보링변환') + '/' + encodeURIComponent('보링변환.html');
const 브 = await 브라우저열기();
const p = await (await 브.newContext({ ...devices['iPhone 12'], viewport: { width: 375, height: 812 } })).newPage();
const 오류 = []; p.on('pageerror', e => { if (!/firebasejs/.test(String(e))) 오류.push(String(e)); });   // 파이어베이스는 막아 두었다 — 그 오류는 셈하지 않는다
await p.route(/gstatic\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
await p.goto(주소);
await p.waitForTimeout(400);
await p.evaluate(([파일들, 속]) => {
  /* 가짜 창고 — 문서·모음·쓰기. 업체별 단품명(교체·추가 포함)과 부속명 자료도 같은 꼴로 넣는다 */
  const 곳간 = new Map();
  const 넣기 = (길, v) => 곳간.set(길, v);
  넣기('boring_bpp_list/목록', { 글: JSON.stringify(파일들) });
  Object.entries(속).forEach(([k, v]) => 넣기('boring_bpp/' + k, { 글: v }));
  넣기('발주역입력_업체별단품/_업체목록', { 업체들: ['조혼가구', '유한가구'] });
  넣기('발주역입력_업체별단품/조혼가구', { 칸: ['업체', '단품코드', '단품명'], 줄: [
    { v: ['조혼가구', 'JH-001', 'OKAM 1200 상부장'] }, { v: ['조혼가구', 'JH-002', 'OKAM 600 하부장'] }] });
  넣기('발주역입력_업체별단품/유한가구', { 칸: ['업체', '단품코드', '단품명'], 줄: [{ v: ['유한가구', 'YH-9', 'RIO 3단'] }] });
  넣기('발주역입력_업체별단품교체/조혼가구', { 업체: '조혼가구', 추가: { 'jh-001': [{ 코드: 'JH-001B', 이름: 'OKAM1200 상부' }] } });
  넣기('발주역입력_부속명목록/_전체', { 이름: ['측판', '상판'] });
  넣기('발주역입력_영림원폼/_품목_영림원품목등록', { 보내기: { 줄: [{ 품목등록: { 품목자산분류: '반제품', 품명: 'OKAM_1200_지판' } }] } });
  const 귀들 = [];
  const 길of = a => a.slice(5).join('/');                 // artifacts, appId, public, data 뒤
  const 문스냅 = 길 => ({ id: 길.split('/').pop(), exists: () => 곳간.has(길), data: () => 곳간.get(길) });
  const 모스냅 = 길 => { const 것 = [...곳간.keys()].filter(k => k.startsWith(길 + '/') && !k.slice(길.length + 1).includes('/')).map(문스냅);
    return { docs: 것, forEach: f => 것.forEach(f) }; };
  const 알린다 = () => 귀들.forEach(g => g.cb(g.모 ? 모스냅(g.길) : 문스냅(g.길)));
  window.__곳간 = 곳간; window.__읽은것 = [];
  window.db = {};
  window.fbFirestore = {
    doc: (db, ...a) => ({ 길: 길of(['', ...a]) }),
    collection: (db, ...a) => ({ 길: 길of(['', ...a]), 모: true }),
    onSnapshot: (ref, cb) => { window.__읽은것.push(ref.길); const g = { 길: ref.길, 모: ref.모, cb };
      if (!ref.길.startsWith('boring_bpp/')) 귀들.push(g);
      setTimeout(() => cb(ref.모 ? 모스냅(ref.길) : 문스냅(ref.길)), 20); return () => {}; },
    setDoc: async (ref, v, o) => { const 새 = JSON.parse(JSON.stringify(v));
      const 섞 = (a, b) => { for (const k in b) a[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') ? 섞(a[k], b[k]) : b[k]; return a; };
      곳간.set(ref.길, o && o.merge && 곳간.has(ref.길) ? 섞(JSON.parse(JSON.stringify(곳간.get(ref.길))), 새) : 새); 알린다(); },
  };
  window.borBppSync();
}, [파일들, 속]);

await p.tap('#borh-work .borh-tile:nth-child(2)');
await p.waitForTimeout(300);
const 폴더 = await p.$$eval('#bpb-folders [data-bpb-into]', b => b.map(x => x.dataset.bpbInto));
재기('맨 위에 폴더 둘이 보이나', 폴더.join('|') === 'OKAM 1200|RIO (FRONT 50mm)', 폴더.join('|'));
await p.tap('[data-bpb-into="OKAM 1200"]'); await p.waitForTimeout(200);
const 안 = await p.evaluate(() => [[...document.querySelectorAll('#bpb-folders [data-bpb-into]')].map(x => x.dataset.bpbInto).join(','),
  [...document.querySelectorAll('#bpb-list .bpb-row')].map(x => x.textContent).join(',')]);
재기('OKAM 1200 안 — 폴더 Door · 파일 하나', 안[0] === 'Door' && 안[1].includes('764 side(O-O)..bpp'), 안.join(' / '));
재기('누르기 전에는 파일 속을 안 읽었나', !(await p.evaluate(() => window.__읽은것.some(s => s.startsWith('boring_bpp/')))));
await p.tap('[data-bpb-key="k1"]'); await p.waitForTimeout(400);
const 잰 = await p.evaluate(() => ({
  읽은: window.__읽은것.filter(s => s.startsWith('boring_bpp/')),
  면: document.querySelectorAll('#bpb-page circle.구멍').length,
  뒷: document.querySelectorAll('#bpb-page circle.뒷구멍').length,
  숨은: document.querySelectorAll('#bpb-page rect.숨은').length,
  vb: (document.querySelector('#bpb-page svg') || {}).getAttribute?.('viewBox'),
  표줄: document.querySelectorAll('#bpb-read tbody tr').length,
  표글: [...document.querySelectorAll('#bpb-read tbody tr')].map(r => r.children[4].textContent + '/' + r.children[5].textContent),
  못: [...document.querySelectorAll('#bpb-unk tbody tr')].map(r => r.textContent),
  치수: [...document.querySelectorAll('#bpb-page text.t3')].map(t => t.textContent),
  넘침: document.documentElement.scrollWidth,
}));
재기('누르면 그 파일 하나만 그때 읽나', 잰.읽은.join() === 'boring_bpp/k1', 잰.읽은.join());
재기('A4 한 쪽(0 0 210 297)', 잰.vb === '0 0 210 297', 잰.vb);
// 옆면 2 + 2 · 윗면 2꼭짓점×2 = 4 → 까만 8 · 아랫면 1 · 옆면 깊이 4 · 꺼진 줄은 안 그림
재기('까만 동그라미 8 (옆면 4 + 윗면 4)', 잰.면 === 8, String(잰.면));
재기('점선 동그라미 3 (SIDE 5 — 그림은 줄마다 다 그린다)', 잰.뒷 === 3, String(잰.뒷));
재기('옆면 깊이 점선 네모 4', 잰.숨은 === 4, String(잰.숨은));
재기('표는 꺼진 줄까지 7줄 · 글자 그대로(lpy/2 · 33+7.5+1)', 잰.표줄 === 7 && 잰.표글.includes('lpy/2/9') && 잰.표글.includes('116/33+7.5+1'), 잰.표글.join(' '));
재기('WAIT 는 못 읽은 것에 그 줄 그대로', 잰.못.length === 1 && 잰.못[0].includes('@ WAIT'), 잰.못.join());
재기('치수 764 · 36 · 396', ['764', '36', '396'].every(v => 잰.치수.includes(v)), 잰.치수.join(','));
재기('375 에서 가로로 안 넘침', 잰.넘침 <= 375, String(잰.넘침));
const 수량 = await p.evaluate(() => [...document.querySelectorAll('#bpb-qty tbody tr')].map(r => [...r.children].map(c => c.textContent).join('/')));
// 수평: SIDE1 Ø8 ×2(DX 되풀이) + SIDE3 Ø8 ×2(DY 되풀이) = 4 · 수직: 윗면 Ø15 꼭짓점 둘 × 2 = 4 + 아랫면 Ø3.1 1(겹친 줄 1개로) + 아랫면 Ø15 는 윗면과 관통이라 0 = 5
재기('보링 수량 — Ø3.1 수직1 · Ø8 수평4 · Ø15 수직4 · 합계 5/4/9', 수량.join(' ') === '3.1/1/0/1 8/0/4/4 15/4/0/4 합계/5/4/9', 수량.join(' '));
const 합친말 = await p.$eval('#bpb-how', e => e.textContent);
재기('「이렇게 읽었습니다」 에 겹침 1개 · 관통 1쌍', 합친말.includes('겹친 것 1개를') && 합친말.includes('것 1쌍을'), '');
const 식판 = await p.evaluate(() => { const 것 = window.보링.bpp읽기('[VARIABLES]\nPAN=LPX|1201+0.3||4|\nPAN=LPY|lpx/2-0.15||4|\nPAN=LPZ|18+0.5||4|\n[PROGRAM]\n');
  const g = window.보링파일.도면쪽(것, 'x'.repeat(90) + '.bpp', '아주 긴 폴더 › '.repeat(12)); const d = document.createElement('div'); d.innerHTML = g.svg;
  return { 큰: [...d.querySelectorAll('text.tb, text.tz')].map(t => t.textContent).join(' | '), 잘림: /…/.test(g.svg) }; });
재기('식 판 크기는 셈해서 크게(1201+0.3 · lpx/2-0.15 · 18+0.5) · 긴 이름도 「…」 없음', 식판.큰 === '1201.3 × 600.5 | LPZ 18.5' && !식판.잘림, JSON.stringify(식판));
const 큰글 = await p.$$eval('#bpb-page text.tb', t => t.map(x => x.textContent));
재기('여백에 판 크기 크게 (LPX × LPY)', 큰글.join() === '764 × 396', 큰글.join());
const 중심 = await p.evaluate(() => { const c = [...document.querySelectorAll('#bpb-page circle.구멍')];
  return c.map(x => x.getAttribute('cx') + ',' + x.getAttribute('cy')); });
console.log('    구멍 중심', 중심.join(' '));
await p.screenshot({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '../shots/보링파일-375.png'), fullPage: false });
/* ── v1.15.0 단품명(여럿 · 업체 거르기) · 부속 고르기 · 저장 · 파일 바 표면 ── */
await p.tap('[data-bpb-open="단"]'); await p.waitForTimeout(150);
const 처음후보 = await p.$$eval('#bpb-dan .bpb-opt', b => b.map(x => x.textContent));
재기('단품 드롭 — 더한 이름까지 「이름 / 더한 이름」 한 줄', 처음후보.some(t => t.startsWith('OKAM 1200 상부장 / OKAM1200 상부')), 처음후보.join(' | '));
await p.tap('[data-bpb-u="유한가구"]'); await p.waitForTimeout(150);
const 거른 = await p.$$eval('#bpb-dan .bpb-opt', b => b.map(x => x.textContent));
재기('업체 거르기(진아산업) — 그 업체 단품만', 거른.length === 1 && 거른[0].startsWith('RIO 3단') && 거른[0].includes('진아산업'), 거른.join(' | '));
await p.tap('#bpb-dan .bpb-opt'); await p.waitForTimeout(150);
await p.tap('[data-bpb-u="조혼가구"]'); await p.waitForTimeout(150);
await p.fill('#bpb-find', '상부'); await p.waitForTimeout(150);
await p.tap('#bpb-dan .bpb-opt'); await p.waitForTimeout(150);
await p.tap('[data-bpb-open="부"]'); await p.waitForTimeout(150);
const 부속후보 = await p.$$eval('#bpb-sok .bpb-opt', b => b.map(x => x.textContent));
재기('부속 드롭 = 반제품 품명 마지막 _ 뒤 + 부속명목록 (가나다순)', 부속후보.join(',') === '상판,지판,측판', 부속후보.join(','));
await p.tap('[data-bpb-sok="측판"]'); await p.waitForTimeout(150);
const 저장된 = await p.evaluate(() => window.__곳간.get('boring_bpp_pick/k1'));
재기('저장 — 원래 단품코드 둘 · 부속명', 저장된 && 저장된.단품.map(d => d.업체 + ':' + d.코드).join(',') === '유한가구:YH-9,조혼가구:JH-001' && 저장된.부속명 === '측판', JSON.stringify(저장된));
const 칩 = await p.$$eval('#bpb-dan .bpb-chip span', b => b.map(x => x.textContent));
재기('고른 단품이 칩 둘로 남음', 칩.length === 2, 칩.join(' | '));
await p.tap('#bpb-up'); await p.waitForTimeout(200);
const 바 = await p.evaluate(() => [...document.querySelectorAll('[data-bpb-key="k1"] .borf-t b')].map(b => b.textContent).concat(
  [(document.querySelector('[data-bpb-key="k1"] .borf-t i') || {}).textContent]));
재기('파일 바 — 제품마다 「이름 / 더한 이름-부속명」 줄 + 원래 파일 이름', 바.join(' | ') === 'RIO 3단-측판 | OKAM 1200 상부장 / OKAM1200 상부-측판 | 764 side(O-O)..bpp', 바.join(' | '));
/* 업체별 단품명에서 단품을 하나 더 더하면 — 여기 바도 바로 같이 바뀐다 */
await p.evaluate(() => { const 곳 = window.__곳간; const d = 곳.get('발주역입력_업체별단품교체/조혼가구');
  d.추가['jh-001'].push({ 코드: 'JH-001C', 이름: 'OKAM 상부 새이름' }); return window.fbFirestore.setDoc({ 길: '발주역입력_업체별단품교체/조혼가구' }, d); });
await p.waitForTimeout(150);
const 바2 = await p.$$eval('[data-bpb-key="k1"] .borf-t b', b => b.map(x => x.textContent));
재기('업체별 단품명에 더하면 바도 같이 바뀜', 바2[1] === 'OKAM 1200 상부장 / OKAM1200 상부 / OKAM 상부 새이름-측판', 바2.join(' | '));
재기('← 를 누르면 그 파일의 폴더로 돌아오나', await p.evaluate(() => !document.querySelector('#bpb-view').classList.contains('bhide') ? false
  : document.querySelector('#bpb-path').textContent.includes('OKAM 1200')));
/* v1.20.0 최근 사용 — 연 파일·그 폴더 = 표지 · 맨 위(최근 순) */
const 열기록 = await p.evaluate(() => window.__곳간.get('boring_bpp_open/최근'));
재기('파일을 열면 연 때를 남김', 열기록 && typeof 열기록.값.k1.보링변환 === 'number', JSON.stringify(열기록));
const 표지k1 = await p.$eval('[data-bpb-key="k1"]', b => [b.classList.contains('bpb-used'), (b.querySelector('.bpb-recent') || {}).title || '', (b.querySelector('.bpb-recent') || {}).textContent || '']);
const 오늘 = (() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return z(d.getMonth() + 1) + '-' + z(d.getDate()); })();
재기('파일 바에 최근 사용 날짜를 바로 적음(올해 = 「MM-DD」)', 표지k1[2] === 오늘, 표지k1[2]);
const 옛날 = await p.evaluate(() => new Date(2025, 10, 3, 12).getTime());
재기('연 파일 = 「최근 사용」 · 날짜는 마우스', 표지k1[0] && /^최근 사용 \d{4}-\d\d-\d\d \d\d:\d\d · 보링변환에서 엶$/.test(표지k1[1]), 표지k1.join(' | '));
await p.tap('#bpb-up'); await p.waitForTimeout(200);
let 뿌리 = await p.$$eval('#bpb-folders [data-bpb-into]', b => b.map(x => x.dataset.bpbInto + (x.querySelector('.bpb-recent') ? '*' : '')));
재기('그 파일이 든 폴더도 표지 · 맨 위', 뿌리.join('|') === 'OKAM 1200*|RIO (FRONT 50mm)', 뿌리.join('|'));
await p.tap('[data-bpb-into="RIO (FRONT 50mm)"]'); await p.waitForTimeout(150);
await p.tap('[data-bpb-key="k3"]'); await p.waitForTimeout(400);
await p.tap('#bpb-up'); await p.waitForTimeout(150); await p.tap('#bpb-up'); await p.waitForTimeout(200);
뿌리 = await p.$$eval('#bpb-folders [data-bpb-into]', b => b.map(x => x.dataset.bpbInto + (x.querySelector('.bpb-recent') ? '*' : '')));
재기('더 최근에 연 폴더가 1순위', 뿌리.join('|') === 'RIO (FRONT 50mm)*|OKAM 1200*', 뿌리.join('|'));
const 안열린 = await p.evaluate(() => { window.__곳간.set('boring_bpp_open/최근', { 값: { k2: { PC: Date.now() + 1000 } } }); return window.fbFirestore.setDoc({ 길: 'x/y' }, {}); });
await p.waitForTimeout(150);
뿌리 = await p.$$eval('#bpb-folders [data-bpb-into]', b => b.map(x => x.dataset.bpbInto + (x.querySelector('.bpb-recent') ? '*' : '')));
const pc = await p.$eval('[data-bpb-into="OKAM 1200"] .bpb-recent', e => e.title).catch(() => '');
await p.evaluate(t => { window.__곳간.set('boring_bpp_open/최근', { 값: { k3: { PC: t } } }); return window.fbFirestore.setDoc({ 길: 'x/z' }, { n: 1 }); }, 옛날);
await p.waitForTimeout(200);
const 다른해 = await p.$$eval('#bpb-folders [data-bpb-into]', b => b.map(x => x.dataset.bpbInto + '=' + ((x.querySelector('.bpb-recent') || {}).textContent || '')));
재기('올해가 아니면 「YY-MM-DD」 · 기록 없는 폴더는 비움', 다른해.join('|') === 'RIO (FRONT 50mm)=25-11-03|OKAM 1200=', 다른해.join('|'));
await p.evaluate(() => { window.__곳간.set('boring_bpp_open/최근', { 값: { k2: { PC: Date.now() + 1000 } } }); return window.fbFirestore.setDoc({ 길: 'x/y' }, {}); });
await p.waitForTimeout(150);
뿌리 = await p.$$eval('#bpb-folders [data-bpb-into]', b => b.map(x => x.dataset.bpbInto + (x.querySelector('.bpb-recent') ? '*' : '')));
재기('기계 PC 자리(출처 PC)도 같은 표지', 뿌리.join('|') === 'OKAM 1200*|RIO (FRONT 50mm)' && /기계 PC 최근 항목/.test(pc), 뿌리.join('|') + ' ' + pc);
/* v1.20.1 쓰기 실패 = 빨간 「기록 못 함」(까닭 = 마우스) · 삼키지 않음 */
await p.evaluate(() => { const 원 = window.fbFirestore.setDoc; window.fbFirestore.setDoc = (r, v, o) => r.길 === 'boring_bpp_open/최근' ? Promise.reject({ code: 'permission-denied' }) : 원(r, v, o); });
await p.tap('[data-bpb-into="OKAM 1200"]'); await p.waitForTimeout(150); await p.tap('[data-bpb-into="Door"]'); await p.waitForTimeout(150);
await p.tap('[data-bpb-key="k2"]'); await p.waitForTimeout(400);
const 위탓 = await p.$eval('#bpb-cnt .bpb-recent.bad', e => e.title).catch(() => '');
await p.tap('#bpb-up'); await p.waitForTimeout(200);
const 바탓 = await p.$eval('[data-bpb-key="k2"]', b => [!!b.querySelector('.bpb-recent.bad'), (b.querySelector('.bpb-recent:not(.bad)') || {}).title || '']);
재기('쓰기 실패 = 도면 위·파일 바 빨간 「기록 못 함」 · 못 쓴 기록은 안 셈(앞 PC 기록만)', /permission-denied/.test(위탓) && 바탓[0] && /기계 PC/.test(바탓[1]), 위탓 + ' ' + 바탓);
재기('화면 오류 0', 오류.length === 0, 오류.join(' | '));

// 맥에 드라이브가 붙어 있으면 — 진짜 파일 전부를 그 읽는 자로 그려 본다
const 뿌리길 = process.env.BORING_DIR;
if (뿌리길 && fs.existsSync(뿌리길)) {
  const 모두 = [];
  (function 걷기(d){ for (const n of fs.readdirSync(d)) { const q = path.join(d, n);
    if (fs.statSync(q).isDirectory()) 걷기(q); else if (/\.bpp$/i.test(n)) 모두.push(q); } })(뿌리길);
  let 판못 = 0, 못그린 = 0, 그린 = 0, 터짐 = 0, 잘림 = 0; const 판못것 = [];
  for (let i = 0; i < 모두.length; i += 200) {
    const 묶 = 모두.slice(i, i + 200).map(q => [path.relative(뿌리길, q), fs.readFileSync(q, 'utf8')]);
    const r = await p.evaluate(묶 => 묶.map(([n, 글]) => { try {
      const 것 = window.보링.bpp읽기(글); const g = window.보링파일.도면쪽(것, n, '');
      return [n, g.그린수, g.못그린, /판 크기를 못 셌습니다/.test(g.svg), /…/.test(g.svg)]; } catch (e) { return [n, -1, 0, false, String(e)]; } }), 묶);
    r.forEach(([n, a, b, c, d]) => { if (a < 0) 터짐++; else { 그린 += a; 못그린 += b; if (d) 잘림++; if (c) { 판못++; 판못것.push(n); } } });
  }
  console.log(`    진짜 파일 ${모두.length}개 · 그린 구멍 ${그린} · 못 그린 줄 ${못그린} · 판 못 셈 ${판못} · 터짐 ${터짐}`);
  if (판못것.length) console.log('    판 못 셈:', 판못것.slice(0, 5).join(' | '));
  재기('진짜 파일 전부 터지지 않고 그려지나', 터짐 === 0);
  재기('진짜 파일 전부 도면에 「…」 잘림 0 (v1.16.1)', 잘림 === 0, String(잘림));
}

await 브.close();
const 실패 = 잰것.filter(x => !x).length;
console.log(`\n${잰것.length - 실패} 통과 · ${실패} 실패`);
process.exit(실패 ? 1 : 0);
