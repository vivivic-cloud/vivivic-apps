/* **반품스캔**(firmDvList.aspx#vgRet)과 **조회 전 안 부름** 을 재는 자 (12-26).
   사장님(그대로): 「벤더피아의 배송관리에서 CS열에 입력값이 있는 열을 기간 검색으로 보이게 ... 조회전까지는 자료를 불러오지마」
   재는 것: ㄱ) 조회 전 벤더피아 요청 0(반품스캔·배송관리·CS등록·상담내용보기·단품관리·상품관리·재고조회)
           ㄴ) 반품스캔 = CS 칸 X 로 묻고 빈 줄은 뺌 · 두 주씩 · 700줄이 차면 반으로 · 겹친 줄 한 번 · 기간 줄이 다 옴 · 창고(Firestore)에 쓰지 않음
           ㄷ) 배송관리는 전처럼 모든 줄 · `#vp-q=` 로 온 단품관리는 바로 조회
   ⚠ 진짜 vendorpia.com 은 못 닿는다 — 흉내다. 자료는 전부 가짜. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const 확장 = path.join(__dirname, '..');
const 그림칸 = path.join(__dirname, '그림'); fs.mkdirSync(그림칸, { recursive: true });
const EXE = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const 머리 = ["CS", "CS주문번호", "매출처", "주문번호", "상품명", "수취인", "송장번호", "배송출발", "단품코드", "단품명", "수량"];
const 날 = (n) => new Date(Date.parse('2026-12-26T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
/* 130일치, 하루 80줄(4줄에 1줄은 CS 빈칸) — 두 주 = 1,120줄이라 700줄 벽을 넘는다 */
const 자료 = [];
for (let d = 0; d < 130; d++) for (let i = 0; i < 80; i++)
  자료.push([["반품", "교환", "AS", ""][i % 4], '', '가매출처', 'N' + d + '-' + i, '가짜 서랍장', '가나다', String(9000000000 + d * 100 + i), 날(d), 'G' + i, '가짜 단품', '1']);
const 쪽 = (줄) => `<html><head><meta charset="utf-8"></head><body><form name="aspnetForm" method="post" action="${'./x'}" id="aspnetForm">
<input type="hidden" name="__VIEWSTATE" value="x"><input name="ctl00$Contents$dcStartDt" id="dcStartDt" value="2026-11-26"><input name="ctl00$Contents$dcEndDt" id="dcEndDt" value="2026-12-26">
<select name="ctl00$Contents$ddlCSType" id="ddlCSType"><option value="전체">전체</option><option value="C">취소</option><option value="R">반품</option><option value="X">반품교환AS</option></select>
<select name="ctl00$Contents$ddlRowCnt"><option>50</option><option>600</option><option>700</option></select><input name="ctl00$Contents$tbInvoiceNo"><input name="ctl00$Contents$tbSOrderNo">
<input type="image" name="ctl00$Contents$btnSearch" id="btnSearch"><div id="divGrid"></div><div id="oGrid"></div>
<table><tr>${머리.map((h) => `<th>${h}</th>`).join('')}</tr>${줄.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></form></body></html>`;
let 빨강 = 0;
const 재 = (맞, 글) => { if (!맞) 빨강++; console.log('  ' + (맞 ? '✓' : '✗') + ' ' + 글); };

(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
  const 열기 = async (주소, 글들) => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage(), 부름 = [], 밖 = [], 탈 = [];
    p.on('pageerror', (e) => 탈.push(String(e.message).slice(0, 160)));
    let 첫문서 = true;
    await ctx.route('**/*', (r) => {
      const q = r.request(), u = new URL(q.url());
      if (/vivivic-cloud\.github\.io$/.test(u.host)) {
        const f = path.join(확장, decodeURIComponent(u.pathname).split('/').pop());
        return fs.existsSync(f) && /\.(js|css)$/.test(f) ? r.fulfill({ contentType: f.endsWith('css') ? 'text/css' : 'text/javascript', body: fs.readFileSync(f, 'utf8') }) : r.fulfill({ status: 404, body: '' });
      }
      if (!/vendorpia\.com$/.test(u.host)) { 밖.push(q.method() + ' ' + u.host + u.pathname); return r.fulfill({ status: 404, body: '' }); }
      if (첫문서) { 첫문서 = false; return r.fulfill({ contentType: 'text/html; charset=utf-8', body: 쪽([]).replace('./x', u.pathname) }); }
      const 칸 = {};
      for (const m of (q.postData() || '').matchAll(/name="(?:ctl00\$Contents\$)?([\w.]+)"\r\n\r\n([^\r]*)/g)) 칸[m[1]] = m[2];
      부름.push({ 길: u.pathname, 셈: q.method(), ...칸 });
      if (!/firmDvList/i.test(u.pathname)) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: 쪽([]) });
      let 줄 = 자료.filter((x) => x[7] >= 칸.dcStartDt && x[7] <= 칸.dcEndDt);
      if (칸.ddlCSType === 'X') 줄 = 줄.filter((x) => x[0] || x[3].endsWith('-3'));   // 일부러 CS 빈칸 줄도 섞어 준다 — 그래도 안 보여야 한다
      if (칸.tbInvoiceNo) 줄 = 줄.filter((x) => x[6].includes(칸.tbInvoiceNo));
      if (칸.tbSOrderNo) 줄 = [];
      return r.fulfill({ contentType: 'text/html; charset=utf-8', body: 쪽(줄.slice(0, Number(칸.ddlRowCnt))) });
    });
    await p.goto('https://vendorpia.com' + 주소);
    await p.addScriptTag({ content: 'window.chrome=window.chrome||{};chrome.runtime={getManifest:()=>({version:"잰것"}),getURL:f=>"/"+f};window.VP저장={get:async()=>({}),set:async()=>{},remove:async()=>{}};' });
    await p.addStyleTag({ content: ['login.css', 'goods.css', 'search.css'].map((f) => fs.readFileSync(path.join(확장, f), 'utf8')).join('\n') });
    for (const f of ['vp-data.js', ...글들]) await p.addScriptTag({ content: fs.readFileSync(path.join(확장, f), 'utf8') });
    await p.waitForTimeout(3000);
    return { p, ctx, 부름, 밖, 탈 };
  };
  const 배송 = '/System/Delivery/firmDvList.aspx';
  console.log('\n■ 조회 전 벤더피아 요청');
  const 여러 = await Promise.all([[배송 + '#vgRet', ['search.js', 'goods.js']], [배송, ['search.js', 'goods.js']], ['/System/Sales/orderMst.aspx#vgCS', ['search.js']], ['/System/Sales/orderMst.aspx#vgInq', ['search.js']],
    ['/System/Master/goods.aspx', ['goods.js']], ['/System/Master/salesGoods.aspx', ['goods.js']], ['/System/Stock/StockList.aspx', ['goods.js']], ['/System/Master/goods.aspx#vp-q=' + encodeURIComponent('가짜'), ['goods.js']]].map((x) => 열기(...x).then((y) => [x[0], y])));
  for (const [길, 창] of 여러.slice(0, 7)) 재(창.부름.length === 0 && 창.탈.length === 0, 길 + ' — 요청 ' + 창.부름.length + '번 · 쪽 오류 ' + 창.탈.length + ' ' + 창.탈.join('/'));
  재(여러[7][1].부름.length > 0, '#vp-q= 로 온 단품관리는 바로 조회(이어진 화면)');
  await 여러[4][1].p.screenshot({ path: path.join(그림칸, '단품관리-조회전.png') });
  await 여러[4][1].p.click('.vp-조회단추'); await 여러[4][1].p.waitForTimeout(500);
  재(여러[4][1].부름.length > 0, '단품관리 「조회」 를 누르면 부른다');

  console.log('\n■ 반품스캔 조회');
  const { p, 부름, 밖, 탈 } = 여러[0][1];
  재(await p.textContent('#vp-root h1') === '반품스캔', '제목 = 반품스캔');
  재(await p.inputValue('.vp-bar [name=from]') === '2026-09-26', '처음 기간 = 최근 3개월: ' + await p.inputValue('.vp-bar [name=from]'));
  재(!(await p.isVisible('.vp-이전내역')), '조회 전에는 「이전 3개월」 단추 없음');
  await p.fill('.vp-bar [name=from]', 날(39)); await p.fill('.vp-bar [name=to]', 날(0));
  await p.click('.vp-bar button[type=submit]');
  await p.waitForFunction(() => /건$/.test(document.querySelector('.vp-note').textContent), null, { timeout: 30000 });
  const 본 = await p.evaluate(() => { const t = document.querySelector('.vp-table table'); const i = [...t.querySelectorAll('thead th')].findIndex((x) => x.textContent === 'CS'), n = [...t.querySelectorAll('thead th')].findIndex((x) => x.textContent === '송장번호');
    const 줄 = [...t.querySelectorAll('tbody tr')]; return { 글: document.querySelector('.vp-note').textContent, 수: 줄.length, 빈: 줄.filter((x) => !x.cells[i].textContent.trim()).length, 다른: new Set(줄.map((x) => x.cells[n].textContent)).size, 갈래: [...document.querySelectorAll('.vp-drop-name')].map((x) => x.textContent) }; });
  const 답 = 자료.filter((x) => x[0] && x[7] >= 날(39)).length;
  재(본.수 === 답 && 본.다른 === 답 && 본.글 === 답.toLocaleString() + '건', '기간 안 CS 값 있는 줄이 다 온다: ' + 본.글 + ' (기대 ' + 답 + ', 다른 송장 ' + 본.다른 + ')');
  재(본.빈 === 0, 'CS 빈 줄 0');
  const 조회들 = 부름.filter((x) => x.ddlRowCnt);
  재(조회들.length && 조회들.every((x) => x.ddlCSType === 'X' && x.ddlRowCnt === '700'), '늘 CS = 반품교환AS · 700줄로 물음 (' + 조회들.length + '번)');
  재(!본.갈래.includes('CS'), 'CS 고르는 단추는 안 보인다');
  await p.screenshot({ path: path.join(그림칸, '반품스캔.png') });
  await p.click('.vp-이전내역');
  await p.waitForFunction(() => /건$/.test(document.querySelector('.vp-note').textContent) && !document.querySelector('.vp-이전내역').hidden, null, { timeout: 40000 });
  const 다 = 자료.filter((x) => x[0]).length;
  const 뒤 = await p.evaluate(() => ({ 수: document.querySelectorAll('.vp-table tbody tr').length, 글: document.querySelector('.vp-note').textContent, 첫: document.querySelector('.vp-bar').from.value }));
  재(뒤.수 === 다 && 뒤.글 === 다.toLocaleString() + '건' && 뒤.첫 === '2026-08-17', '「이전 3개월 더 불러오기」 = 앞 것을 이어 붙임(겹침 0) · 시작 날짜 옮김: ' + JSON.stringify(뒤) + ' 기대 ' + 다);
  await p.fill('.vp-q', '9000000100'); await p.click('.vp-bar button[type=submit]');
  await p.waitForFunction(() => document.querySelector('.vp-note').textContent === '1건', null, { timeout: 15000 }).then(() => 재(true, '송장번호를 넣으면 그 줄 하나')).catch(() => 재(false, '송장번호 검색'));
  재(!밖.some((x) => /^(PATCH|PUT|DELETE)|:commit|:batchWrite/.test(x)), '창고에 쓰기 0');
  재(탈.length === 0, '쪽 오류 ' + 탈.length + ' ' + 탈.join(' / '));

  console.log('\n■ 배송관리는 그대로');
  const 배 = 여러[1][1];
  await 배.p.click('.vp-bar button[type=submit]'); await 배.p.waitForFunction(() => /일부만/.test(document.querySelector('.vp-note').textContent) || /건$/.test(document.querySelector('.vp-note').textContent), null, { timeout: 15000 });
  재(await 배.p.evaluate(() => [...document.querySelectorAll('.vp-table tbody tr')].some((x) => !x.cells[0].textContent.trim())) && 배.부름[0].ddlCSType === '전체', '배송관리는 CS 빈 줄도 보인다');
  await b.close();
  console.log('\n빨강 ' + 빨강); process.exit(빨강 ? 1 : 0);
})();
