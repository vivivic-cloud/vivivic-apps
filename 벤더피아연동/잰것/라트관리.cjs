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
  const 연쪽 = [], 오류 = [], Lot물음 = [], 매입처들 = [['54', '기타', 'ing-ship']], 보냄 = [];
  let 거절 = false, Lot거절 = false, 소속탈 = false, 본사줄 = false;
  /* 가짜 Lot — 단품 L1 에 Lot 하나(둘 다 입고 전), 만들면 는다 */
  const Lot들 = { AAAAAAA: { 메모: 'P-1', 줄: [['001', '생성', '', ''], ['002', '생성', '', '']] } }, 입고들 = [], 출력들 = [];
  let 다음Lot = 1;
  const 지운것 = [], 송장물음 = [], 오늘 = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }).replace(/-/g, '');
  p.on('pageerror', (e) => 오류.push(String(e)));
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), html = (body) => r.fulfill({ contentType: 'text/html; charset=utf-8', body });
    if (u.hostname === 'vivivic-cloud.github.io' && decodeURIComponent(u.pathname).endsWith('/라트관리.js')) return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 글('라트관리.js') });
    if (u.hostname === 'vivivic-cloud.github.io' && u.pathname.endsWith('/menu.css')) return r.fulfill({ contentType: 'text/css; charset=utf-8', body: 글('menu.css') });
    if (/JsBarcode/.test(u.pathname)) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(__dirname, '../../영림원외주입력/라이브러리/JsBarcode.code128.min.js'), 'utf8') });
    if (u.pathname === '/zzprint') { 출력들.push(u.searchParams.get('q')); return r.fulfill({ body: '' }); }
    /* 가짜 업체별 단품명 — 외주가구: L9(본사 창고 보관)·c5(표엔 본사, 벤더피아는 「나」 = 묵은 표)·c3(제 매입처) */
    if (u.hostname === 'identitytoolkit.googleapis.com') return r.fulfill({ headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"idToken":"t"}' });
    if (u.hostname === 'firestore.googleapis.com') {
      if (소속탈) return r.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '{}' });
      const 글값 = (v) => ({ stringValue: v }), 줄값 = (l) => ({ arrayValue: { values: l } }), 이름 = decodeURIComponent(u.pathname).split('/').pop();
      const f = 이름 === '_업체목록' ? { 업체들: 줄값(['외주가구', '본사'].map(글값)) } : { 칸: 줄값(['매입처', '단품코드'].map(글값)), 줄: 줄값([['본사-D공장', 'l9'], ['본사-D공장', 'c5'], ['외주가구', 'c3']].map((v) => ({ mapValue: { fields: { v: 줄값(v.map(글값)) } } }))) };
      return r.fulfill({ headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify({ fields: f }) });
    }
    if (u.hostname !== 'vendorpia.com') return r.abort();
    연쪽.push(u.pathname);
    if (/index/i.test(u.pathname)) return html('<body><a>배송관리</a></body>');
    if (/orderMst/i.test(u.pathname)) return html('<body><form id="aspnetForm"><input type="image" id="btnSearch" name="b"></form></body>');
    const 창고 = '<select name="c$ddlWarehouse"><option value="0">전체</option><option value="100">0.본사</option><option value="101">외주</option><option value="112">H구매확인</option></select>';
    const 줄 = (l, t = 'td') => l.map((x) => '<tr>' + x.map((v) => `<${t}>${v}</${t}>`).join('') + '</tr>').join('');
    if (/StockList\.aspx/i.test(u.pathname) && !/Lot/.test(u.pathname)) {
      /* 가짜 재고 — 본사 둘(하나는 모두 0) · H구매확인 하나 · 고르기에 없는 창고 하나 */
      const h = ['', '재고번호', '창고코드', '창고', '분류명', '매입처', '단품코드', '단품명', '옵션', '박스코드', '적정재고30', '20일', '10일', '단가', '양품수', '금액', '불량품', '금액', '미확정건', '출고예정', '입고예정', '가용재고', '가용금액', '비고', '이력'];
      const 한 = (n, w, q, 불, 매 = '매') => ['', n, w, w, '분', 매, n === 2 ? 'L1' : n === 9 ? 'L9' : 'c' + n, '가짜' + n, '', '', '0', '0', '0', '10', q, '77', 불, '0', '0', '0', '0', q, '0', '', '보기'];
      return html(`<body><form>${창고}<select id="ddlSupplier"><option value="전체">전체</option><option value="9">매</option><option value="200">매입처1</option></select><select name="c$ddlStatus"><option value="전체">전체</option></select><select name="c$ddlRowCnt"><option>700</option></select><input type="image" id="btnSearch" name="c$btnSearch"></form>총 6건<table>${줄([h], 'th')}${줄([한(1, '0.본사', '1,200', '3'), 한(2, '0.본사', '0', '0'), 한(3, 'H구매확인', '235', '0'), 한(1, 'H구매확인', '10', '0'), 한(4, '고려', '-4', '0'), 한(5, '0.본사', '5,000', '0', '나'), ...(본사줄 ? [한(9, '0.본사', '20', '0', '본사-D공장'), 한(8, '0.본사', '7', '0', '본사-D공장')] : [])])}</table></body>`);
    }
    /* 가짜 매입처관리 — 진짜 쪽(12-23 잼)의 칸 이름·머리 그대로 */
    const 몸 = () => new URLSearchParams(r.request().postData() || '');
    if (/supplier\.aspx/i.test(u.pathname)) {
      const 물음 = r.request().method() === 'POST' ? 몸().get('ctl00$Contents$tbSNm') : '';
      return html(`<body><form method="post"><input id="tbSNm" name="ctl00$Contents$tbSNm"><input type="image" id="btnSearch" name="ctl00$Contents$btnSearch"></form><table>${줄([['', '코드', '매입처명', '아이디', '비밀번호']], 'th')}${줄(매입처들.filter((x) => x[1].includes(물음)).map((x) => ['', ...x, '비밀']))}</table></body>`);
    }
    if (/GetIDCheck/.test(u.pathname)) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ d: String(매입처들.some((x) => x[2] === JSON.parse(r.request().postData()).userID)) }) });
    if (/supplierDtl/i.test(u.pathname)) {
      if (r.request().method() === 'POST') {
        const m = 몸(), g = (k) => m.get('ctl00$Contents$' + k);
        보냄.push(m);
        if (거절) return html("<body><script>alert('비밀번호가 너무 단순합니다.');</script></body>");
        매입처들.push([String(200 + 매입처들.length), g('tbSupplierNm'), g('tbId')]);
      }
      return html(`<body><form method="post"><input type="hidden" name="__VIEWSTATE" value="vs">${['tbSupplierNm', 'tbId', 'tbPwd', 'tbPresident', 'tbTel', 'tbBizNo', 'tbFax'].map((n) => `<input id="${n}" name="ctl00$Contents$${n}">`).join('')}<select name="ctl00$Contents$ddlSupplierGb"><option value="0">제조</option><option value="4">외주생산</option></select><input type="hidden" name="ctl00$Contents$bIDChecked"><input type="image" id="btnSave" name="ctl00$Contents$btnSave"></form><script>function f(){alert('매입처명을 입력해주세요.')}</script></body>`);
    }
    const 머 = (표, l) => '<tr>' + l.map(([k, t], i) => `<th ${k === 'CHK' ? '' : `id="${표}_columnheader_${i}"`} data-ig="x:1.2:adr:${i}:key:${k}:hdr:1">${t}</th>`).join('') + '</tr>';
    const 몸줄 = (l) => l.map((x) => '<tr role="row" data-rowkey="k">' + x.map((v) => `<td>${v}</td>`).join('') + '</tr>').join('');
    if (/goodsLot\.aspx/i.test(u.pathname) && r.request().resourceType() !== 'document')
      return html(`<body><script>window.VP_PAGE_ACCOUNT='177|x|1';</script><form><select id="ddlSupplier"></select></form><table id="oGrid">${머('oGrid', [['supplierNm', '매입처명'], ['goodsNo', '단품No'], ['goodscd', '단품코드'], ['goodsnm', '단품명'], ['optionvalue', '옵션값'], ['lotQty', 'Lot 수']])}${몸줄([['매', '11', 'L1', '가짜Lot', '', '1'], ['나', '55', 'c5', '가짜5', '', ''], ...(본사줄 ? [['본사-D공장', '99', 'L9', '가짜9', '', ''], ['본사-D공장', '88', 'c8', '가짜8', '', '']] : [])])}</table></body>`);
    if (/goodsLotAddPopup/i.test(u.pathname)) {
      const g = (k) => 몸().get('ctl00$Contents$' + k);
      if (r.request().method() === 'POST') {
        보냄.push(몸());
        if (Lot거절) return html("<body><script>alert('송장번호를 입력해주세요.');</script></body>");
        Lot들[g('tbLotNo')] = { 메모: g('tbMemo'), 줄: Array.from({ length: +g('tbSeq') }, (_, i) => [String(i + 1).padStart(3, '0'), '생성', '', '']) };
      }
      return html(`<body><form method="post"><input type="hidden" name="ctl00$Contents$hdMODE" value="NEW"><input id="tbLotNo" name="ctl00$Contents$tbLotNo" value="NEW000${다음Lot++}"><input id="tbSeq" name="ctl00$Contents$tbSeq"><input id="dcStartDt" name="ctl00$Contents$dcStartDt" value="2026-12-23"><input id="tbMemo" name="ctl00$Contents$tbMemo"><input type="image" id="btnSave" name="ctl00$Contents$btnSave"></form></body>`);
    }
    if (/LotNoCheckingList/i.test(u.pathname) && r.request().resourceType() !== 'document') {
      const 찾 = r.request().method() === 'POST' ? 몸().get('ctl00$Contents$txtInvoiceNo') : '';
      if (찾) 송장물음.push(찾 + '|' + 몸().get('ctl00$Contents$dcStartDt'));
      return html(`<body><form><input id="dcStartDt" name="ctl00$Contents$dcStartDt"><input id="dcEndDt" name="ctl00$Contents$dcEndDt"><input id="txtInvoiceNo" name="ctl00$Contents$txtInvoiceNo"><input type="image" id="btnSearch" name="ctl00$Contents$btnSearch"></form><table id="oGrid">${머('oGrid', [['memo', 'Lot송장번호'], ['totalQty', '생성']])}${몸줄([...new Set(Object.values(Lot들).map((v) => v.메모).concat('9' + 오늘 + '9', '9' + 오늘 + '10', '19' + 오늘 + '50'))].filter((v) => v.includes(찾)).map((v) => [v, 1]))}</table></body>`);
    }
    if (/goodsLotPopup/i.test(u.pathname)) {
      const m = 몸(), g = (k) => m.get('ctl00$Contents$' + k) || '', 번호 = g('hdLotNo');
      if (m.has('ctl00$Contents$btnInComeAll_Lot.x')) {
        const 몫 = g('고른').split(','), w = g('ddlWarehouse2');
        입고들.push([번호, 몫.join(), w]);
        for (const x of Lot들[번호].줄) if (몫.includes(x[0])) x.splice(1, 3, '입고', w === '131' ? '테스트창고' : '?', w);
      }
      if (m.has('ctl00$Contents$btnClear.x')) { 지운것.push(g('고른Lot')); delete Lot들[g('고른Lot')]; }
      const 열림 = 번호 && Lot들[번호] ? Lot들[번호].줄 : [];
      return html(`<body><form method="post"><input type="hidden" id="hdLotNo" name="ctl00$Contents$hdLotNo" value="${번호}"><input type="hidden" id="고른" name="ctl00$Contents$고른"><select id="ddlWarehouse2" name="ctl00$Contents$ddlWarehouse2"><option value="-1">선택하세요</option><option value="100">0.본사</option><option value="131">테스트창고</option></select><input type="submit" id="btnLotDetailSearch" name="ctl00$Contents$btnLotDetailSearch" value="Button"><input type="image" id="btnInComeAll_Lot" name="ctl00$Contents$btnInComeAll_Lot"><input type="hidden" id="고른Lot" name="ctl00$Contents$고른Lot"><input type="image" id="btnClear" name="ctl00$Contents$btnClear" onclick="return !!document.getElementById('고른Lot').value && confirm('선택하신 Lot을 초기화 하시겠습니까?')"><button type="button" id="btnPrint" onclick="fetch('/zzprint?q=' + document.getElementById('hdLotNo').value + ':' + 체크.join())">p</button></form>
        <table id="oGrid">${머('oGrid', [['CHK', ''], ['RNUM', 'NO'], ['lotNo', 'Lot 번호'], ['qty', '생성'], ['InCnt', '입고'], ['OutCnt', '출고'], ['regDt', '생성일'], ['memo', '송장번호']])}${몸줄(Object.entries(Lot들).map(([n, v], i) => ['', i + 1, n, v.줄.length, v.줄.filter((x) => x[3]).length, 0, '2026-12-23', v.메모]))}</table>
        <table id="dGrid">${머('dGrid', [['CHK', ''], ['RNUM', 'NO'], ['lotNo', 'Lot번호'], ['seqNo', '일련번호'], ['barcode', '바코드'], ['InOutTypeNm', '구분'], ['warehouseNm', '재고위치'], ['warehouseCd', '창고코드']])}${몸줄(열림.map((x, i) => ['', i + 1, 번호, x[0], '177' + 번호 + x[0], x[1], x[2], x[3]]))}</table>
        <script>var 체크 = [], 줄 = ${JSON.stringify(열림)};
          window.$ = (s) => document.querySelectorAll(s);
          window.$find = (표) => 표 === 'oGrid' ? { get_rows: () => ({ get_length: () => ${Object.keys(Lot들).length}, get_row: (i) => ({ get_cellByColumnKey: () => ({ get_value: () => ${JSON.stringify(Object.keys(Lot들))}[i], set_value: () => { document.getElementById('고른Lot').value += ${JSON.stringify(Object.keys(Lot들))}[i]; } }) }) }) } : ({ get_rows: () => ({ get_length: () => 줄.length, get_row: (i) => ({ get_cellByColumnKey: (k) => ({ get_value: () => ({ lotNo: ${JSON.stringify(번호)}, seqNo: 줄[i][0] })[k], set_value: () => { 체크.push(줄[i][0]); document.getElementById('고른').value = 체크.join(); } }) }) }) });
        </script></body>`);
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
  재(상자.map((x) => x[0]).join() === 'Lot 등록,바코드 입고·출고,Lot재고조회,Lot입고확인,Lot전수조사,재고관리,매입처등록' && 상자.every((x) => x[1]), '첫 화면 = 메뉴 일곱이 정사각 박스');
  재(!(await p.$('#vp-root iframe')), '누르기 전에는 아무 화면도 안 부른다');
  await 메뉴('Lot 등록');
  await p.waitForSelector('#vp-root iframe');
  const 틀 = () => p.$$eval('#vp-root iframe', (l) => l.map((f) => [new URL(f.src).pathname, f.offsetHeight > 300]));
  재(JSON.stringify(await 틀()) === '[["/System/Master/goodsLot.aspx",true]]' && !(await p.isVisible('.vp-라트박스판')), 'Lot 등록 = 단품Lot 관리 진짜 쪽만 연다');
  await p.frameLocator('#vp-root iframe').first().locator('#칸').fill('찍던 것');
  for (const t of ['바코드 입고·출고', 'Lot재고조회', 'Lot입고확인', 'Lot전수조사']) {
    await p.click('.vp-뒤로'); await 메뉴(t);
    재((await 틀()).filter((x) => x[1]).length === 1 && (await p.textContent('h1')) === '라트관리 · ' + t, `「${t}」 = 그 틀 하나만 보인다`);
  }
  await p.click('.vp-뒤로');
  재((await 틀()).every((x) => !x[1]) && await p.isVisible('.vp-박스들') && (await p.textContent('h1')) === '라트관리' && (await p.$$('.vp-home')).length === 1, '「← 뒤로」 하나 = 박스 메뉴로');
  await 메뉴('Lot 등록');
  재(await p.frameLocator('#vp-root iframe').first().locator('#칸').inputValue() === '찍던 것', '메뉴로 나갔다 와도 적던 것이 남는다');
  재(연쪽.filter((x) => /goodsLot/.test(x)).length === 1, '돌아올 때 다시 안 부른다');
  const 창 = await p.evaluate(() => { const o = document.createElement('div'); o.className = 'vpl-ov'; document.body.appendChild(o); return [getComputedStyle(o).display, getComputedStyle(document.forms[0]).display]; });
  재(창[0] === 'flex' && 창[1] === 'none', '벤더피아 등록 창(.vpl-ov)은 보이고 원래 화면은 가려진다: ' + 창);
  await p.evaluate(() => document.querySelector('.vpl-ov').remove());
  await p.click('.vp-뒤로'); await 메뉴('재고관리');
  await p.waitForFunction(() => /기준/.test(document.querySelector('.vp-때').textContent) && !/받는 중/.test(document.querySelector('.vp-때').textContent), null, { timeout: 20000 });
  const 매입 = await p.$$eval('.vp-라트재고 .vp-btn', (l) => l.map((b) => [b.firstElementChild.nextSibling.firstChild.data + '|' + b.querySelector('small').textContent, Math.abs(b.offsetWidth - b.offsetHeight) < 2 && b.offsetWidth > 100]));
  console.log('    ' + 매입.map((x) => x[0]).join('\n    '));
  재(매입.map((x) => x[0]).join('/') === '매|3종 · 양품 1,441/나|1종 · 양품 5,000/매입처1|0종 · 양품 0' && 매입.every((x) => x[1]), '재고관리 = 매입처 정사각 박스, 종류 많은 순 · 여러 창고 단품은 1종 · 0인 단품 뺌 · 재고 없는 새 매입처도');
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
  재(await p.isVisible('.vp-라트재고 .vp-박스들') && !(await p.isVisible('.vp-상세')), '「← 뒤로」 = 매입처 박스로');
  await p.click('.vp-라트재고 .vp-btn:has-text("나")');
  상 = await 상세();
  재(상.length === 1 && 줄꼴(상[0]) === '0.본사:c5' && (await p.$eval('.vp-창고고르기 select', (s) => s.selectedIndex)) === 0, '다른 매입처 = 남의 Lot 없이 전체부터');
  /* ── 바코드·입고 ── */
  const 물음들 = []; let 허락 = false;
  p.on('dialog', (d) => { 물음들.push(d.message()); return 허락 ? d.accept() : d.dismiss(); });
  const 말글 = async (글) => { await p.waitForFunction((g) => document.querySelector('.vp-바코드칸 output')?.textContent.includes(g), 글, { timeout: 15000 }).catch(() => {}); return p.textContent('.vp-바코드칸 output'); };
  const 바표 = (n) => p.$$eval('.vp-바코드칸 table', (l, n) => l[n] ? [...l[n].tBodies[0].rows].map((r) => [...r.cells].map((c) => c.querySelector('input') ? String(c.querySelector('input').checked) : c.textContent).join('|')).join('/') : '', n);
  await p.click('.vp-뒤로');
  await p.click('.vp-라트재고 .vp-btn:has-text("매입처1")'); await p.click('.vp-갈래 button:text-is("바코드·입고")');
  await p.waitForSelector('.vp-바코드칸 :text("등록된 판매중 단품이 없습니다")');
  재(true, '단품 없는 매입처 = 없다고 말한다');
  await p.click('.vp-뒤로'); await p.click('.vp-라트재고 .vp-btn:has-text("3종")'); await p.click('.vp-갈래 button:text-is("바코드·입고")');
  await p.waitForSelector('.vp-바코드칸 td');
  재(await 바표(0) === 'L1|가짜Lot||1' && !(await p.isVisible('.vp-상세')), '바코드·입고 = 그 매입처 단품만');
  await p.click('.vp-바코드칸 td button');
  await p.waitForFunction(() => document.querySelectorAll('.vp-바코드칸 td').length);
  재(await 바표(0) === 'AAAAAAA|2|0|0|2026-12-23|P-1', '단품 = 만든 Lot 목록');
  await p.waitForFunction(() => document.querySelector('.vp-바코드폼 [name=송장]').value);
  재(await p.inputValue('.vp-바코드폼 [name=송장]') === '9' + 오늘 + '11' && await p.$eval('.vp-바코드폼 [name=송장]', (x) => x.readOnly), '송장번호 = 매입처번호+오늘+차수(가장 큰 것 다음, 남의 번호는 안 셈), 못 고친다');
  await p.click('.vp-바코드폼 button'); 재(/1~999/.test(await 말글('1~999')), '수량 없이는 안 만든다');
  const 앞보냄 = 보냄.length;
  Lot거절 = true; await p.fill('.vp-바코드폼 [name=수량]', '3'); await p.click('.vp-바코드폼 button');
  재(/만들어지지 않았습니다.\n벤더피아: 송장번호를/.test(await 말글('만들어지지')) && 보냄.length === 앞보냄 + 1, '벤더피아가 안 받으면 까닭을 보인다 · 다시 안 보낸다');
  Lot거절 = false; Lot들.다른 = { 메모: '9' + 오늘 + '11', 줄: [] };   // 그사이 다른 컴퓨터가 11차를 만듦
  await p.click('.vp-바코드폼 button');
  재(/바코드 3개를 만들었습니다/.test(await 말글('만들었습니다')), '바코드 만들기');
  await p.waitForFunction(() => document.querySelectorAll('.vp-바코드칸 table').length === 2);
  const 새Lot = Object.keys(Lot들).at(-1);
  재(/^true\|177NEW\d+001\|\|입고 전\|\/true/.test(await 바표(1)) && 보냄.at(-1).get('ctl00$Contents$tbSeq') === '3' && 보냄.at(-1).get('ctl00$Contents$tbMemo') === '9' + 오늘 + '12', '만든 Lot 가 바로 열리고 입고 전인 것이 골라져 있다');
  await p.waitForFunction(() => !document.querySelector('.vp-입고').disabled);
  await p.waitForSelector('.vp-바코드칸 td svg rect');
  재(await p.$$eval('.vp-바코드칸 td svg', (l) => l.length === 3 && l.every((x) => x.getBoundingClientRect().width <= x.closest('td').clientWidth)), '입고 전부터 바코드마다 그림, 잘리지 않는다');
  await p.setViewportSize({ width: 1280, height: 500 });
  재(await p.evaluate(() => { const [a, b] = document.querySelectorAll('.vp-바코드칸 .vp-표통'), 띠 = document.querySelector('.vp-바코드띠').getBoundingClientRect(); return a.getBoundingClientRect().bottom <= 띠.top && a.scrollHeight <= a.clientHeight + 1 && 띠.bottom <= b.getBoundingClientRect().top && document.querySelector('.vp-바코드칸').scrollHeight > document.querySelector('.vp-바코드칸').clientHeight; }), '창이 낮아도 표와 단추가 안 겹치고 통째로 밀린다');
  await p.setViewportSize({ width: 1280, height: 900 });
  재(await p.$eval('.vp-바코드띠 select', (x) => [...x.options].map((o) => o.text + '=' + o.value).join()) === '매 창고=100,다른 창고 보기…=모두', '입고 창고 = 박스 이름(자기 창고) 하나');
  await p.click('.vp-입고'); 재(물음들.length === 1 && /「매 창고」에 3개/.test(물음들[0]) && /벤더피아에는 「0.본사」로 저장/.test(물음들[0]) && !입고들.length, '확인 창에 벤더피아에 저장되는 창고도 보인다');
  물음들.length = 0;
  await p.selectOption('.vp-바코드띠 select', '모두');
  await p.click('.vp-입고'); 재(/창고를 골라/.test(await 말글('창고를')) && !물음들.length, '다른 창고를 펼치고 안 고르면 입고 안 함');
  await p.selectOption('.vp-바코드띠 select', '131');
  await p.click('.vp-바코드칸 table >> nth=1 >> tbody tr >> nth=2');       // 셋째 줄 빼기
  await p.click('.vp-입고');
  재(물음들.length === 1 && /「테스트창고」에 2개/.test(물음들[0]) && /두 번 잡힙니다/.test(물음들[0]) && !입고들.length, '입고 전에 창고·수량·두 번 잡힘을 묻고, 취소하면 아무것도 안 한다');
  허락 = true;
  await p.click('.vp-바코드칸 button:text-is("라벨 출력")'); await 말글('보냈습니다');
  await p.waitForTimeout(300); 재(출력들.join() === 새Lot + ':001,002', '라벨 = 고른 바코드만: ' + 출력들);
  await p.waitForFunction(() => !document.querySelector('.vp-입고').disabled);
  await p.click('.vp-입고');
  재(/「테스트창고」에 2개 입고했습니다/.test(await 말글('입고했습니다')) && JSON.stringify(입고들) === JSON.stringify([[새Lot, '001,002', '131']]), '입고 = 고른 두 개만 한 번: ' + JSON.stringify(입고들));
  재(await 바표(1) === `false|177${새Lot}001||입고|테스트창고/false|177${새Lot}002||입고|테스트창고/true|177${새Lot}003||입고 전|`, '입고 뒤 상태를 다시 읽어 보인다');
  await p.waitForFunction(() => !document.querySelector('.vp-입고').disabled);
  재(await p.$eval('.vp-초기화', (x) => x.disabled && /재고가 줄지/.test(x.title)), '입고한 바코드가 있는 Lot 는 초기화가 안 눌린다');
  await p.selectOption('.vp-바코드띠 select', '모두'); await p.selectOption('.vp-바코드띠 select', '131'); await p.click('.vp-바코드띠 input');
  await p.click('.vp-입고'); 재(/이미 입고한 바코드/.test(await 말글('이미')) && 입고들.length === 1, '이미 입고한 것은 막는다');
  Lot들[새Lot].줄[2] = ['003', '입고', '외주', '101'];              // 그사이 딴 데서 입고됨
  await p.click('.vp-바코드칸 table >> nth=1 >> tbody tr >> nth=0'); await p.click('.vp-바코드칸 table >> nth=1 >> tbody tr >> nth=1'); await p.click('.vp-입고');
  재(/그사이 바뀐/.test(await 말글('그사이')) && 입고들.length === 1, '그사이 바뀐 바코드면 안 한다');
  if (process.env.VP_PIC3) await p.screenshot({ path: process.env.VP_PIC3 });
  await p.waitForFunction(() => !document.querySelector('.vp-입고').disabled);
  /* ── 초기화 (12-26) ── */
  const 여는 = async () => { await p.click('.vp-바코드칸 table >> nth=0 >> tbody tr >> nth=0'); await p.waitForFunction(() => /AAAAAAA/.test(document.querySelectorAll('.vp-바코드칸 h2')[2]?.textContent) && !document.querySelector('.vp-초기화').disabled); };
  await 여는(); 허락 = false; await p.click('.vp-초기화');
  재(/AAAAAAA 의 바코드 2개를 모두 지울까요/.test(물음들.at(-1)) && !지운것.length, '초기화 = 먼저 묻고, 취소하면 안 지운다');
  허락 = true; Lot들.AAAAAAA.줄[0] = ['001', '입고', '외주', '101']; await p.click('.vp-초기화');
  재(/그사이 입고된/.test(await 말글('그사이 입고된')) && !지운것.length, '그사이 입고됐으면 안 지운다');
  await p.waitForFunction(() => !document.querySelector('.vp-입고').disabled);
  Lot들.AAAAAAA.줄[0] = ['001', '생성', '', '']; await 여는(); await p.click('.vp-초기화');
  재(/초기화했습니다. 바코드 2개/.test(await 말글('초기화했습니다')) && 지운것.join() === 'AAAAAAA' && !/AAAAAAA/.test(await 바표(0)), '초기화 = 그 Lot 하나만 지우고 목록에서 사라진 것을 확인: ' + 지운것);
  await p.waitForFunction(() => !document.querySelector('.vp-뒤로').disabled && !document.querySelector('.vp-바코드폼 button').disabled);
  const 재고물음 = 연쪽.filter((x) => /\/StockList/.test(x)).length;
  await p.click('.vp-뒤로'); await p.waitForSelector('.vp-단품찾기'); 재(!(await p.$('.vp-바코드폼')), '「← 뒤로」 = 단품 → 단품 목록');
  await p.click('.vp-뒤로'); await p.waitForFunction(() => !document.querySelector('.vp-새로').disabled);
  재(연쪽.filter((x) => /\/StockList/.test(x)).length > 재고물음, '입고한 뒤 매입처로 나오면 재고를 새로 받는다');
  /* ── 소속 박스 (12-26) — 외주 소속인데 본사 창고에 있는 단품 ── */
  const 새받기 = async () => { await p.click('.vp-새로'); await p.waitForFunction(() => !document.querySelector('.vp-새로').disabled); return p.$$eval('.vp-라트재고 .vp-btn', (l) => l.map((x) => x.querySelector('span').firstChild.data + '|' + x.querySelector('small').textContent).join('/')); };
  본사줄 = true;
  let 박 = await 새받기();
  재(/외주가구\|1종 · 양품 20/.test(박) && /본사-D공장\|1종 · 양품 7/.test(박) && /나\|1종 · 양품 5,000/.test(박), '외주 소속 단품만 소속 박스로 · 벤더피아 매입처가 본사가 아니면 그대로: ' + 박);
  await p.click('.vp-라트재고 .vp-btn:has-text("외주가구")');
  상 = await 상세();
  재(/^창고\|보관 매입처\|/.test(상.at(-1)[0]) && /^0\.본사\|본사-D공장\|/.test(상.at(-1)[1]) && 상.at(-1).length === 2, '소속 박스 상세 = 보관 매입처 칸');
  await p.click('.vp-갈래 button:text-is("바코드·입고")'); await p.waitForSelector('.vp-바코드칸 td');
  재(await 바표(0) === 'L9|가짜9|||본사-D공장', '바코드·입고 = 소속 박스에서 그 단품이 나온다');
  await p.click('.vp-바코드칸 td button'); await p.waitForSelector('.vp-바코드폼');
  재(/보관 본사-D공장/.test(await p.textContent('.vp-바코드칸 h2')), '단품 제목에 보관 매입처');
  await p.waitForFunction(() => !document.querySelector('.vp-바코드폼 button').disabled);
  await p.click('.vp-뒤로'); await p.waitForSelector('.vp-단품찾기'); await p.click('.vp-뒤로');
  await p.click('.vp-라트재고 .vp-btn:has-text("본사-D공장")');
  상 = await 상세(); 재(!/보관/.test(상.at(-1)[0]) && 상.at(-1).length === 2, '본사 박스 = 본사 소속 단품만, 칸은 그대로');
  await p.click('.vp-갈래 button:text-is("바코드·입고")'); await p.waitForSelector('.vp-바코드칸 td');
  재(await 바표(0) === 'c8|가짜8||', '본사 박스의 바코드·입고에는 소속 단품이 없다');
  await p.click('.vp-뒤로');
  소속탈 = true; await 새받기();
  재(/외주가구\|1종/.test(await p.$$eval('.vp-라트재고 .vp-btn', (l) => l.map((x) => x.querySelector('span').firstChild.data + '|' + x.querySelector('small').textContent).join('/'))) && /업체별 단품명을 못 받아/.test(await p.textContent('.vp-때')), '업체별 단품명을 못 받으면 말한다(앞서 받은 소속은 남김)');
  소속탈 = 본사줄 = false;
  await p.click('.vp-뒤로'); await 메뉴('매입처등록');
  const 결과 = async (글) => { await p.waitForFunction((g) => document.querySelector('.vp-매입처등록 output').textContent.includes(g), 글, { timeout: 15000 }).catch(() => {}); return p.textContent('.vp-매입처등록 output'); };
  const 적기 = async (이름, 아이디, 비번) => { for (const [k, v] of [['tbSupplierNm', 이름], ['tbId', 아이디], ['tbPwd', 비번]]) await p.fill(`.vp-매입처등록 [name=${k}]`, v); await p.click('.vp-매입처등록 button'); };
  재((await p.$$eval('.vp-매입처등록 input', (l) => l.filter((x) => x.checkVisibility()).map((x) => x.name))).join() === 'tbSupplierNm,tbId,tbPwd', '매입처등록 = 꼭 필요한 세 칸만 보인다');
  if (process.env.VP_PIC2) await p.screenshot({ path: process.env.VP_PIC2 });
  보냄.length = 0;
  await 적기('', 'a', 'secret1'); 재(/매입처명을 적어/.test(await 결과('적어')), '빈 이름은 막는다');
  await 적기('새곳', 'a', '123'); 재(/6자 이상/.test(await 결과('6자')), '짧은 비밀번호는 막는다');
  await 적기('기타', 'new1', 'secret1'); 재(/이미 있는 매입처명/.test(await 결과('이미 있는')), '이미 있는 이름은 막는다');
  await 적기('새곳', 'ing-ship', 'secret1'); 재(/이미 쓰는 아이디/.test(await 결과('이미 쓰는')) && !보냄.length, '이미 쓰는 아이디는 막는다 · 여기까지 보낸 것 0');
  거절 = true; await 적기('새곳', 'new1', 'secret1');
  재(/등록되지 않았습니다.\n벤더피아: 비밀번호가 너무 단순/.test(await 결과('등록되지')) && 보냄.length === 1 && (await p.inputValue('.vp-매입처등록 [name=tbSupplierNm]')) === '새곳', '벤더피아가 안 받으면 까닭을 보이고 적은 것이 남는다 · 다시 안 보낸다');
  거절 = false;
  await p.click('.vp-매입처등록 summary'); await p.selectOption('.vp-매입처등록 select', '4'); await p.fill('.vp-매입처등록 [name=tbTel]', '02-1');
  await p.click('.vp-매입처등록 button');
  재(/「새곳」 등록됐습니다/.test(await 결과('등록됐습니다')) && 보냄.length === 2, '등록 = 목록에서 확인된 뒤 됐다고 한다');
  const 글2 = Object.fromEntries(보냄[1] || []), G = (k) => 글2['ctl00$Contents$' + k];
  재(G('tbSupplierNm') === '새곳' && G('tbId') === 'new1' && G('tbPwd') === 'secret1' && G('bIDChecked') === 'true' && G('ddlSupplierGb') === '4' && G('tbTel') === '02-1' && G('tbFax') === '' && G('btnSave.x') === '5' && 글2.__VIEWSTATE === 'vs', '보낸 글 = 진짜 쪽 폼 + 적은 값 + 저장 단추');
  재((await p.inputValue('.vp-매입처등록 [name=tbPwd]')) === '' && !(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).includes('secret1'), '끝나면 칸을 비우고 비밀번호는 어디에도 안 남는다');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})();
