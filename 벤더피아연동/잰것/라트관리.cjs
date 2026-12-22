/* **라트관리** 메뉴를 재는 자 (12-22 [새 지시 라트관리]). 벤더피아는 흉내 — 아무것도 안 나간다.
   돌리기: NODE_PATH=<playwright(-core) 있는 node_modules> [VP_EXE=<크로미움>] node 잰것/라트관리.cjs */
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }
const fs = require('fs'), path = require('path');
const 글 = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
(async () => {
  const b = await pw.chromium.launch(process.env.VP_EXE ? { executablePath: process.env.VP_EXE } : { channel: 'chrome' });
  let 빨강 = 0;
  const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; };
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const 연쪽 = [], 오류 = [];
  p.on('pageerror', (e) => 오류.push(String(e)));
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), html = (body) => r.fulfill({ contentType: 'text/html; charset=utf-8', body });
    if (u.hostname === 'vivivic-cloud.github.io' && decodeURIComponent(u.pathname).endsWith('/라트관리.js')) return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 글('라트관리.js') });
    if (u.hostname !== 'vendorpia.com') return r.abort();
    연쪽.push(u.pathname);
    if (/index/i.test(u.pathname)) return html('<body><a>배송관리</a></body>');
    if (/orderMst/i.test(u.pathname)) return html('<body><form id="aspnetForm"><input type="image" id="btnSearch" name="b"></form></body>');
    return html('<body><input id="칸"></body>');
  });
  const 꾸밈 = () => p.addStyleTag({ content: 글('login.css') + 글('search.css') });
  const 돌림 = (f) => p.addScriptTag({ content: 글(f) });

  await p.goto('https://vendorpia.com/index.aspx');
  await p.evaluate(() => { window.VP_DATA = { prefetch() {} }; });
  await 돌림('menu.js');
  재(await p.getAttribute('a.vp-btn:text-is("라트관리")', 'href') === '/System/Sales/orderMst.aspx#vgLot', '메인 메뉴에 「라트관리」');

  await p.goto('https://vendorpia.com/System/Sales/orderMst.aspx#vgLot');
  await 꾸밈(); await 돌림('vp-data.js'); await 돌림('search.js');
  await p.waitForSelector('#vp-root iframe');
  const 틀 = () => p.$$eval('#vp-root iframe', (l) => l.map((f) => [new URL(f.src).pathname, f.offsetHeight > 300]));
  재(JSON.stringify(await 틀()) === '[["/System/Master/goodsLot.aspx",true]]', '첫 탭 = 단품Lot 관리 진짜 쪽만 연다');
  await p.frameLocator('#vp-root iframe').first().locator('#칸').fill('찍던 것');
  for (const t of ['바코드 입고·출고', 'Lot재고조회', 'Lot입고확인', 'Lot전수조사']) {
    await p.click(`.vp-라트탭 button:text-is("${t}")`);
    재((await 틀()).filter((x) => x[1]).length === 1, `「${t}」 = 그 틀 하나만 보인다`);
  }
  await p.click('.vp-라트탭 button:text-is("Lot 등록")');
  재(await p.frameLocator('#vp-root iframe').first().locator('#칸').inputValue() === '찍던 것', '탭을 옮겼다 와도 적던 것이 남는다');
  재(연쪽.filter((x) => /goodsLot/.test(x)).length === 1, '돌아올 때 다시 안 부른다');
  const 창 = await p.evaluate(() => { const o = document.createElement('div'); o.className = 'vpl-ov'; document.body.appendChild(o); return [getComputedStyle(o).display, getComputedStyle(document.forms[0]).display]; });
  재(창[0] === 'flex' && 창[1] === 'none', '벤더피아 등록 창(.vpl-ov)은 보이고 원래 화면은 가려진다: ' + 창);
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})();
