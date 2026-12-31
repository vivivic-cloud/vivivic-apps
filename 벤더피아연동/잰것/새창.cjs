/* 10-26 [새 지시 새창] 사장님 말씀 (한 글자도 안 고침):
   「현재 페이지에서 어떤방식으로든 단품관리 상품관리등 링크를 타고 넘어갈때 화면 전환이 아닌 새페이지로 나타나게 해줘」
   12-16 뒤집음: 「벤더피아연동 내부메뉴 누를 때마다 새창이 열리는 문제도 같이 해결해 주세요」
   보는 것: 메뉴 단추 아홉 + 「지난작업보기」 안 비요크선불비변경을 누르면 **새 창 없이 지금 창**이 그 화면으로 가는가.
            goods.js 팝업의 「…로 가기」(.vp-goto) 가 새 탭으로 열리는 꼴인가.
   ⚠ 진짜 vendorpia.com 은 못 닿는다. 흉내로 세운다. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const 확장 = path.join(__dirname, '..');
const EXE = process.env.VP_EXE || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
const PAGES = require('./본보기/PAGES.cjs');
const 메인쪽 = `<html><head><meta charset="utf-8"><title>vendorpia</title></head><body>
<div><a href="/System/Delivery/firmDvList.aspx">배송관리</a></div></body></html>`;
const VP흉내 = `var VP_DATA = { PAGES: ${JSON.stringify(PAGES)}, list: async function(){ return { cachedAt: null }; },
  prefetch: function(){}, clearCache: async function(){} };
window.VP저장 = { get: async function(){return {};}, set: async function(){}, remove: async function(){} };`;

(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
  let 초록 = 0, 빨강 = 0;
  const 못 = (참) => { if (참) { 초록++; return '✓'; } 빨강++; return '✗'; };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route('**://vendorpia.com/**', (r) =>
    r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: 메인쪽 }));
  const 쪽 = await ctx.newPage();
  const 메뉴열기 = async () => {
  await 쪽.goto('https://vendorpia.com/index.aspx');
  await 쪽.addScriptTag({ content:
    'window.chrome=window.chrome||{};chrome.runtime={getManifest:()=>({version:"잰것"}),getURL:f=>"/"+f};' });
  await 쪽.addStyleTag({ content: fs.readFileSync(path.join(확장, 'menu.css'), 'utf8') });
  await 쪽.addScriptTag({ content: VP흉내 });
  await 쪽.addScriptTag({ content: fs.readFileSync(path.join(확장, 'menu.js'), 'utf8') });
  };
  await 메뉴열기();
  const 이름들 = await 쪽.$$eval('#vp-root .vp-btn', (a) => a.map((x) => x.textContent.trim()));
  console.log('\n■ 새창 — 메뉴 단추 ' + 이름들.length + '개 ' + 못(이름들.join() === '배송관리,반품스캔,단품관리,상품관리,재고조회,구매입고,CS등록,CS정산,하우저,MD팀,생산입고,라트관리') + ' · 비요크 메인에 없음 ' + 못(!이름들.includes('비요크선불비변경')));
  /* 11-25 [새 지시 지난작업보기] 작은 「지난작업보기」 — 닫혀 있다가 누르면 비요크선불비변경 */
  const 지난 = await 쪽.evaluate(() => {
    const d = document.querySelector('#vp-root details.vp-지난'), s = d && d.querySelector('summary');
    const 큰 = document.querySelector('#vp-root .vp-btn').getBoundingClientRect();
    return d && { 글: s.textContent.trim(), 열림: d.open, 높이: s.getBoundingClientRect().height, 큰높이: 큰.height,
      보임: [...d.querySelectorAll('a')].some((a) => a.checkVisibility()) };
  });
  console.log('  ★ 지난작업보기 ' + JSON.stringify(지난) + ' ' + 못(지난 && 지난.글 === '지난작업보기' && !지난.열림 && !지난.보임 && 지난.높이 < 지난.큰높이 * 0.6));
  await 쪽.click('#vp-root details.vp-지난 > summary');
  const 지난들 = await 쪽.$$eval('#vp-root .vp-지난btn', (a) => a.filter((x) => x.checkVisibility()).map((x) => x.textContent.trim() + '=' + x.getAttribute('href')));
  console.log('  ★ 펼침 ' + JSON.stringify(지난들) + ' ' + 못(JSON.stringify(지난들) === '["비요크선불비변경=/System/Sales/orderMst.aspx#vgByk"]'));
  for (const [이름, 고름] of 이름들.map((x) => [x, '.vp-btn']).concat([['비요크선불비변경', '.vp-지난btn']])) {
    await 메뉴열기();
    if (고름 === '.vp-지난btn') await 쪽.click('#vp-root details.vp-지난 > summary');
    const 갈곳 = await 쪽.getAttribute(`#vp-root ${고름}:text-is("${이름}")`, 'href');
    await 쪽.click(`#vp-root ${고름}:text-is("${이름}")`);
    await 쪽.waitForTimeout(400);
    const u = new URL(쪽.url());
    console.log('  ★ ' + 이름 + ' → 지금 창 ' + u.pathname + u.hash + ' ' + 못(u.pathname + u.hash === 갈곳) + ' · 새 창 없음 ' + 못(ctx.pages().length === 1));
  }
  /* goods.js 팝업 「…로 가기」 — 틀 글에 target 이 박혀 있나 */
  const g = fs.readFileSync(path.join(확장, 'goods.js'), 'utf8');
  console.log('  ★ 「…로 가기」(.vp-goto) target="_blank" ' + 못(/<a class="vp-goto" target="_blank"/.test(g)));
  console.log('\n  초록 ' + 초록 + ' · 빨강 ' + 빨강);
  await b.close();
  process.exit(빨강 ? 1 : 0);
})();
