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
      return html(`<body><form>${창고}<select name="c$ddlStatus"><option value="전체">전체</option></select><select name="c$ddlRowCnt"><option>700</option></select><input type="image" id="btnSearch" name="c$btnSearch"></form>총 5건<table>${줄([h], 'th')}${줄([한(1, '0.본사', '1,200', '3'), 한(2, '0.본사', '0', '0'), 한(3, 'H구매확인', '235', '0'), 한(4, '고려', '-4', '0'), 한(5, '0.본사', '5,000', '0', '나')])}</table></body>`);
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
  await p.evaluate(() => document.querySelector('.vpl-ov').remove());
  await p.click('.vp-라트탭 button:text-is("재고관리")');
  await p.waitForFunction(() => /기준/.test(document.querySelector('.vp-때').textContent) && !/받는 중/.test(document.querySelector('.vp-때').textContent), null, { timeout: 20000 });
  const 표글 = (sel) => p.$$eval(sel + ' tbody tr', (l) => l.map((t) => [...t.cells].map((c) => c.textContent).join('|')));
  const 현 = await 표글('.vp-현황');
  console.log('    ' + 현.join('\n    '));
  재(현[0] === '0.본사|2|6,200|3|0|0|6,200|2', '본사 = 0인 단품 빼고 2종 · 합 6,200 · 불량 3 · Lot 2(양품수와 안 섞임)');
  재(현[1] === '외주|0|0|0|0|0|0|3', '재고 0 인 창고도 나오고 Lot 는 제 칸에');
  재(현[3] === '고려 (사용 안 함)|1|-4|0|0|0|-4|0' && 현[4] === '합계|4|6,431|3|0|0|6,431|5', '고르기에 없는 창고 · 합계');
  재(Lot물음.join() === '100,101', 'Lot 는 전체가 다 모이면 그만 묻는다: ' + Lot물음);
  await p.click('.vp-현황 button:text-is("0.본사")');
  const 상 = await p.$$eval('.vp-상세 table', (l) => l.map((t) => [...t.rows].map((r) => [...r.cells].map((c) => c.textContent).join('|'))));
  재(상.length === 2 && 상[0][1] === 'L1|가짜Lot||2', '상세 위 = Lot 재고 따로');
  재(/^분류명\|매입처\|단품코드\|단품명/.test(상[1][0]) && /c5\|가짜5/.test(상[1][1]) && 상[1].length === 3, '상세 = 그 창고 줄만, 양품수 많은 순');
  const 고른상세 = async (글) => {
    await p.selectOption('.vp-매입처 select', { label: 글 });
    return p.$$eval('.vp-상세 table', (l) => l.map((t) => [...t.tBodies[0].rows].map((r) => r.cells[t.tHead.rows[0].cells.length > 4 ? 2 : 0].textContent).join()));
  };
  재((await p.$$eval('.vp-매입처 option', (l) => l.map((o) => o.text).join('|'))) === '전체 (2종)|나 (1종)|매 (1종)', '매입처 고르기 = 그 창고 것만, 종류 수');
  재((await 고른상세('나 (1종)')).join('/') === 'c5', '매입처를 고르면 그 매입처 단품만 · 남의 Lot 는 빠진다');
  재((await 고른상세('매 (1종)')).join('/') === 'L1/c1', 'Lot 도 단품코드로 매입처를 찾아 함께 걸러진다');
  재((await 고른상세('전체 (2종)')).join('/') === 'L1/c5,c1', '전체로 돌아온다');
  await p.evaluate(() => { const b = document.querySelectorAll('.vp-상세 tbody')[1]; for (let i = 0; i < 200; i++) b.appendChild(b.rows[0].cloneNode(true)); });
  재(await p.evaluate(() => { const t = document.querySelectorAll('.vp-상세 .vp-표통')[1]; return t.scrollHeight > t.clientHeight && t.getBoundingClientRect().bottom <= innerHeight; }), '줄이 많아도 표 통이 화면 안에서 밀린다');
  재(!(await p.isVisible('.vp-현황')), '상세가 열리면 현황은 숨는다');
  await p.click('.vp-뒤로');
  재(await p.isVisible('.vp-현황') && !(await p.isVisible('.vp-상세')), '「← 창고 목록」 = 현황으로');
  await p.click('.vp-현황 button:text-is("외주")');
  재((await p.$$eval('.vp-매입처 option', (l) => l.map((o) => o.text).join('|'))) === '전체 (0종)|매 (0종)' && (await p.$$('.vp-상세 table')).length === 1, '다른 창고 = 제 매입처로 새로, Lot 만 있는 창고도');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})();
