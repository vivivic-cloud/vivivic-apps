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
  const 연쪽 = [], 오류 = [], Lot물음 = [];
  p.on('pageerror', (e) => 오류.push(String(e)));
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), html = (body) => r.fulfill({ contentType: 'text/html; charset=utf-8', body });
    if (u.hostname === 'vivivic-cloud.github.io' && decodeURIComponent(u.pathname).endsWith('/라트관리.js')) return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 글('라트관리.js') });
    if (u.hostname === 'vivivic-cloud.github.io' && u.pathname.endsWith('/menu.css')) return r.fulfill({ contentType: 'text/css; charset=utf-8', body: 글('menu.css') });
    if (u.hostname !== 'vendorpia.com') return r.abort();
    연쪽.push(u.pathname);
    if (/index/i.test(u.pathname)) return html('<body><a>배송관리</a></body>');
    if (/orderMst/i.test(u.pathname)) return html('<body><form id="aspnetForm"><input type="image" id="btnSearch" name="b"></form></body>');
    const 창고 = '<select name="c$ddlWarehouse"><option value="0">전체</option><option value="100">0.본사</option><option value="101">외주</option><option value="112">H구매확인</option></select>';
    const 줄 = (l, t = 'td') => l.map((x) => '<tr>' + x.map((v) => `<${t}>${v}</${t}>`).join('') + '</tr>').join('');
    if (/StockList\.aspx/i.test(u.pathname) && !/Lot/.test(u.pathname)) {
      /* 가짜 재고 — 본사 둘(하나는 모두 0) · H구매확인 하나 · 고르기에 없는 창고 하나 */
      const h = ['', '재고번호', '창고코드', '창고', '분류명', '매입처', '단품코드', '단품명', '옵션', '박스코드', '적정재고30', '20일', '10일', '단가', '양품수', '금액', '불량품', '금액', '미확정건', '출고예정', '입고예정', '가용재고', '가용금액', '비고', '이력'];
      const 한 = (n, w, q, 불, 매 = '매') => ['', n, w, w, '분', 매, n === 2 ? 'L1' : 'c' + n, '가짜' + n, '', '', '0', '0', '0', '10', q, '77', 불, '0', '0', '0', '0', q, '0', '', '보기'];
      return html(`<body><form>${창고}<select name="c$ddlStatus"><option value="전체">전체</option></select><select name="c$ddlRowCnt"><option>700</option></select><input type="image" id="btnSearch" name="c$btnSearch"></form>총 6건<table>${줄([h], 'th')}${줄([한(1, '0.본사', '1,200', '3'), 한(2, '0.본사', '0', '0'), 한(3, 'H구매확인', '235', '0'), 한(1, 'H구매확인', '10', '0'), 한(4, '고려', '-4', '0'), 한(5, '0.본사', '5,000', '0', '나')])}</table></body>`);
    }
    if (/LotNoBarCodeStockList/i.test(u.pathname)) {
      const 고른 = r.request().method() === 'POST' ? (r.request().postData().match(/ddlWarehouse"\r\n\r\n(\d+)/) || [])[1] : '0';
      if (고른 !== '0') Lot물음.push(고른);
      const 몫 = { 0: 5, 100: 2, 101: 3 }[고른];
      return html(`<body><form>${창고}<input type="image" id="btnSearch" name="c$btnSearch"></form><div id="oGrid"><table>${줄([['NO', '단품코드', '단품명', '옵션', '수량', '번호']], 'th')}${몫 ? 줄([['1', 'L1', '가짜Lot', '', String(몫), '9']]) : ''}</table></div><input id="칸"></body>`);
    }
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
  const 메뉴 = async (t) => { await p.click(`.vp-박스들 .vp-btn span:text-is("${t}")`); };
  await p.waitForSelector('.vp-라트박스판 .vp-btn');
  await p.waitForFunction(() => getComputedStyle(document.querySelector('.vp-박스들')).display === 'grid');
  const 상자 = await p.$$eval('.vp-박스들 .vp-btn', (l) => l.map((b) => [b.textContent, Math.abs(b.offsetWidth - b.offsetHeight) < 2 && b.offsetWidth > 100]));
  재(상자.map((x) => x[0]).join() === 'Lot 등록,바코드 입고·출고,Lot재고조회,Lot입고확인,Lot전수조사,재고관리' && 상자.every((x) => x[1]), '첫 화면 = 메뉴 여섯이 정사각 박스');
  재(!(await p.$('#vp-root iframe')), '누르기 전에는 아무 화면도 안 부른다');
  await 메뉴('Lot 등록');
  await p.waitForSelector('#vp-root iframe');
  const 틀 = () => p.$$eval('#vp-root iframe', (l) => l.map((f) => [new URL(f.src).pathname, f.offsetHeight > 300]));
  재(JSON.stringify(await 틀()) === '[["/System/Master/goodsLot.aspx",true]]' && !(await p.isVisible('.vp-라트박스판')), 'Lot 등록 = 단품Lot 관리 진짜 쪽만 연다');
  await p.frameLocator('#vp-root iframe').first().locator('#칸').fill('찍던 것');
  for (const t of ['바코드 입고·출고', 'Lot재고조회', 'Lot입고확인', 'Lot전수조사']) {
    await p.click('.vp-메뉴로'); await 메뉴(t);
    재((await 틀()).filter((x) => x[1]).length === 1 && (await p.textContent('h1')) === '라트관리 · ' + t, `「${t}」 = 그 틀 하나만 보인다`);
  }
  await p.click('.vp-메뉴로');
  재((await 틀()).every((x) => !x[1]) && await p.isVisible('.vp-박스들') && !(await p.isVisible('.vp-메뉴로')), '「← 라트관리」 = 박스 메뉴로');
  await 메뉴('Lot 등록');
  재(await p.frameLocator('#vp-root iframe').first().locator('#칸').inputValue() === '찍던 것', '메뉴로 나갔다 와도 적던 것이 남는다');
  재(연쪽.filter((x) => /goodsLot/.test(x)).length === 1, '돌아올 때 다시 안 부른다');
  const 창 = await p.evaluate(() => { const o = document.createElement('div'); o.className = 'vpl-ov'; document.body.appendChild(o); return [getComputedStyle(o).display, getComputedStyle(document.forms[0]).display]; });
  재(창[0] === 'flex' && 창[1] === 'none', '벤더피아 등록 창(.vpl-ov)은 보이고 원래 화면은 가려진다: ' + 창);
  await p.evaluate(() => document.querySelector('.vpl-ov').remove());
  await p.click('.vp-메뉴로'); await 메뉴('재고관리');
  await p.waitForFunction(() => /기준/.test(document.querySelector('.vp-때').textContent) && !/받는 중/.test(document.querySelector('.vp-때').textContent), null, { timeout: 20000 });
  const 매입 = await p.$$eval('.vp-라트재고 .vp-btn', (l) => l.map((b) => [b.firstElementChild.nextSibling.firstChild.data + '|' + b.querySelector('small').textContent, Math.abs(b.offsetWidth - b.offsetHeight) < 2 && b.offsetWidth > 100]));
  console.log('    ' + 매입.map((x) => x[0]).join('\n    '));
  재(매입.map((x) => x[0]).join('/') === '매|3종 · 양품 1,441/나|1종 · 양품 5,000' && 매입.every((x) => x[1]), '재고관리 = 매입처 정사각 박스, 종류 많은 순 · 여러 창고 단품은 1종 · 0인 단품 뺌');
  재(Lot물음.join() === '100,101', 'Lot 는 전체가 다 모이면 그만 묻는다: ' + Lot물음);
  const 상세 = () => p.$$eval('.vp-상세 table', (l) => l.map((t) => [...t.rows].map((r) => [...r.cells].map((c) => c.textContent).join('|'))));
  const 줄꼴 = (l) => l.slice(1).map((x) => x.split('|')).map((x) => x[0] + ':' + (x[4] === undefined || x.length === 5 ? x[1] + '=' + x[4] : x[2])).join();
  await p.click('.vp-라트재고 .vp-btn:has-text("매")');
  let 상 = await 상세();
  재(상.length === 2 && 줄꼴(상[0]) === '0.본사:L1=2,외주:L1=3', '상세 위 = 그 매입처 Lot 재고, 창고와 함께');
  재(/^창고\|분류명\|단품코드\|단품명/.test(상[1][0]) && 줄꼴(상[1]) === '0.본사:c1,H구매확인:c3,H구매확인:c1,고려:c4', '상세 = 그 매입처 줄만, 창고마다 한 줄, 양품수 많은 순');
  재((await p.$$eval('.vp-창고고르기 option', (l) => l.map((o) => o.text).join('/'))) === '전체 (4줄)/0.본사 (1줄)/고려 (1줄)/외주 (0줄)/H구매확인 (2줄)', '창고 고르기 = 그 매입처가 있는 창고만');
  await p.selectOption('.vp-창고고르기 select', 'H구매확인');
  상 = await 상세();
  재(상.length === 1 && 줄꼴(상[0]) === 'H구매확인:c3,H구매확인:c1' && (await p.inputValue('.vp-창고고르기 select')) === 'H구매확인', '창고를 고르면 재고·Lot 가 함께 걸러지고 고른 것이 남는다');
  await p.selectOption('.vp-창고고르기 select', { index: 0 });
  if (process.env.VP_PIC) await p.screenshot({ path: process.env.VP_PIC });
  await p.evaluate(() => { const b = document.querySelectorAll('.vp-상세 tbody')[1]; for (let i = 0; i < 200; i++) b.appendChild(b.rows[0].cloneNode(true)); });
  재(await p.evaluate(() => { const t = document.querySelectorAll('.vp-상세 .vp-표통')[1]; return t.scrollHeight > t.clientHeight && t.getBoundingClientRect().bottom <= innerHeight; }), '줄이 많아도 표 통이 화면 안에서 밀린다');
  재(!(await p.isVisible('.vp-라트재고 .vp-박스들')), '상세가 열리면 박스는 숨는다');
  await p.click('.vp-뒤로');
  재(await p.isVisible('.vp-라트재고 .vp-박스들') && !(await p.isVisible('.vp-상세')), '「← 매입처」 = 박스로');
  await p.click('.vp-라트재고 .vp-btn:has-text("나")');
  상 = await 상세();
  재(상.length === 1 && 줄꼴(상[0]) === '0.본사:c5' && (await p.$eval('.vp-창고고르기 select', (s) => s.selectedIndex)) === 0, '다른 매입처 = 남의 Lot 없이 전체부터');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})();
