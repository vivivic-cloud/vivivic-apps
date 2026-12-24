/* **구매입고** 박스를 재는 자 (12-23 [새 지시 구매입고박스]). 벤더피아는 흉내 — 아무것도 안 나간다.
   돌리기: NODE_PATH=<playwright(-core) 있는 node_modules> [VP_EXE=<크로미움>] [그림=<폴더>] node 잰것/구매입고.cjs */
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }
const fs = require('fs'), path = require('path');
const 글 = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
(async () => {
  const b = await pw.chromium.launch(process.env.VP_EXE ? { executablePath: process.env.VP_EXE } : { channel: 'chrome' });
  let 빨강 = 0, 끊김 = false;
  const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; };
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const 오류 = [], 물음 = [];
  p.on('pageerror', (e) => 오류.push(String(e)));
  const 머리 = ['창고번호', 'PO번호', '창고명', '구매사명', '단품코드', '단품명', '옵션', '입고일자', '발주수량', '입고수량', '입고단가', '재고상태', '송장번호', '비고'];
  const 한 = (n, 사, 날, 발, 입, 단, 품 = n) => [n, 'P' + n, '0.본사', 사, 'c' + 품, '가짜' + 품, '', 날, 발, 입, 단, '양품', '', ''];
  const 모두 = [한(1, '가가구', '2026-12-22', '60', '55', '39,585'), 한(2, '가가구', '2026-12-01', '20', '20', '0'), 한(3, '가가구', '2026-03-05', '1,200', '1,200', '7,000'), 한(5, '가가구', '2026-12-05', '1,000', '900', '39,585', 1), 한(4, '나<b>공장', '2026-05-05', '5', '-5', '126,000')];
  const 줄 = (l, t) => l.map((x) => '<tr>' + x.map((v) => `<${t}>${String(v).replace(/</g, '&lt;')}</${t}>`).join('') + '</tr>').join('');
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), 길 = decodeURIComponent(u.pathname), 답 = (type, body) => r.fulfill({ contentType: type + '; charset=utf-8', body });
    if (u.hostname === 'vivivic-cloud.github.io' && /\/(구매입고\.js|menu\.css)$/.test(길)) return 길.endsWith('.js') ? 답('text/javascript', 글('구매입고.js')) : 답('text/css', 글('menu.css'));
    if (u.hostname !== 'vendorpia.com') return r.abort();
    if (/index/i.test(길)) return 답('text/html', '<body><a>배송관리</a></body>');
    if (/POWList/i.test(길)) {
      if (끊김) return 답('text/html', '<body><form><input type="password"></form></body>');
      const 폼 = '<input name="c$dcStartDt" value="2026-10-24"><input name="c$dcEndDt"><select name="c$ddlRowCnt"><option>10</option><option selected>100</option><option>700</option></select><input type="image" id="btnSearch" name="c$btnSearch">';
      if (r.request().method() !== 'POST') return 답('text/html', `<body><form>${폼}</form></body>`);
      const 몸 = r.request().postData(), 둘째 = /EVENTTARGET"\r\n\r\nP2/.test(몸);
      물음.push((몸.match(/dcStartDt"\r\n\r\n([\d-]+)/) || [])[1]);
      return 답('text/html', `<body><form>${폼}</form>총 5건<table>${줄([머리], 'th')}${줄(둘째 ? 모두.slice(2) : 모두.slice(0, 2), 'td')}</table><a href="javascript:__doPostBack('P2','')">2</a></body>`);
    }
    return 답('text/html', '<body><form id="aspnetForm"><input type="image" id="btnSearch" name="b"></form></body>');
  });
  const 찍기 = (n) => process.env.그림 && p.screenshot({ path: path.join(process.env.그림, n + '.png') });

  await p.goto('https://vendorpia.com/index.aspx');
  await p.evaluate(() => { window.VP_DATA = { prefetch() {} }; });
  await p.addStyleTag({ content: 글('login.css') + 글('menu.css') });
  await p.addScriptTag({ content: 글('menu.js') });
  const 박스 = await p.$$eval('.vp-박스들 a.vp-btn', (l) => l.map((a) => { const q = a.getBoundingClientRect(); return [a.textContent.trim(), Math.abs(q.width - q.height) < 1, !!a.querySelector('svg').children.length]; }));
  재(박스.length === 11 && 박스.every((x) => x[1] && x[2]), '메인 = 정사각 박스 11개, 모두 그림 있음: ' + 박스.map((x) => x[0]));
  재(await p.getAttribute('a.vp-btn:has-text("구매입고")', 'href') === '/System/Sales/orderMst.aspx#vgPow', '메인에 「구매입고」');
  await 찍기('메인');
  await p.setViewportSize({ width: 375, height: 800 });
  재(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '좁은 창에서도 가로로 안 넘친다');
  await p.setViewportSize({ width: 1280, height: 900 });

  const 열기 = async () => {
    await p.goto('about:blank');
    await p.goto('https://vendorpia.com/System/Sales/orderMst.aspx#vgPow');
    await p.evaluate(() => {
      const 곳 = (window.곳 = {}); window.담은적 = 0;
      window.VP저장 = { get: async (k) => (k === null ? { ...곳 } : k in 곳 ? { [k]: 곳[k] } : {}), set: async (o) => { window.담은적++; Object.assign(곳, o); }, remove: async (k) => { [].concat(k).forEach((x) => delete 곳[x]); } };
      const 있는 = new Set(['c1']);
      window.VP단품단추 = (이름, 코드) => { if (!있는.has(코드)) return null; const b = document.createElement('button'); b.textContent = 이름; return b; };
      window.VP단품표끝 = () => true;
      window.찾은것 = [];
      window.VP단품찾기 = async (l) => { const 새 = l.filter((x) => !window.찾은것.includes(x.코드)); 새.forEach((x) => { window.찾은것.push(x.코드); if (x.코드 !== 'c4') 있는.add(x.코드); }); if (새.length) dispatchEvent(new Event('vp단품단추준비')); return 새.length; };
    });
    await p.addStyleTag({ content: 글('login.css') + 글('search.css') });
    await p.addScriptTag({ content: 글('vp-data.js') });
    await p.addScriptTag({ content: 글('search.js') });
  };
  await 열기();
  await p.waitForSelector('.vp-박스들 .vp-btn');
  재(물음.length === 2 && 물음[0] === '2026-01-01', '2026-01-01 부터 두 쪽 다 받는다: ' + 물음);
  const 사 = await p.$$eval('.vp-박스들 .vp-btn', (l) => l.map((x) => x.textContent));
  재(사.join('|') === '가가구4건 · 최근 12-22|나<b>공장1건 · 최근 05-05', '구매사명별 박스: ' + 사.join('|'));
  await 찍기('구매사');
  await p.click('.vp-박스들 .vp-btn >> nth=0');
  const 표 = () => p.$$eval('.vp-table tr', (l) => l.map((t) => [...t.cells].map((c) => c.textContent).join('|')).join('/'));
  재((await p.$$eval('.vp-구매월 button[data-월]', (l) => l.map((x) => x.textContent).join())) === '2026-12,2026-03', '있는 달만, 최근 달부터');
  재(await 표() === '입고일자|단품명|발주수량|입고수량/2026-12-22|가짜1|60|55/2026-12-05|가짜1|1,000|900/2026-12-01|가짜2|20|20', '처음 = 최근 달 일간, 최근 날부터, 단가 없음: ' + await 표());
  재(await p.$$eval('.vp-상품칸 .vp-goods-list button', (l) => l.length) === 3, '단품명 = 단품 단추(없던 것도 찾아 붙임)');
  await 찍기('월별');
  await p.click('.vp-구매보기 button:text-is("누계")');
  재(await 표() === '단품명|발주수량|입고수량/가짜1|1,060|955/가짜2|20|20', '누계 = 단품마다 한 줄, 수량 합: ' + await 표());
  재(await p.textContent('.vp-note') === '2026-12 · 단품 2개 · 입고수량 합계 975', '누계 알림');
  await 찍기('누계');
  await p.click('.vp-구매월 button:text-is("2026-03")');
  재(await 표() === '단품명|발주수량|입고수량/가짜3|1,200|1,200', '달을 누르면 그 달만, 고른 보기 그대로');
  await p.click('.vp-뒤로');
  재(await p.isVisible('.vp-박스들') && !(await p.isVisible('.vp-table')) && !(await p.isVisible('.vp-구매보기')), '「← 구매사」 = 박스로');
  await p.click('.vp-박스들 .vp-btn >> nth=1');
  재(await p.textContent('.vp-table td.vp-상품칸') === '가짜4' && !(await p.$('.vp-table td button')), '단품관리에 없는 것은 글자 그대로');
  재(await p.evaluate(() => window.담은적 > 0 && !JSON.stringify([window.곳, { ...localStorage }, { ...sessionStorage }]).includes('39,585')), '단가가 브라우저 저장소에 안 남는다');
  끊김 = true;
  await 열기();
  await p.waitForFunction(() => /읽지 못했습니다/.test(document.querySelector('.vp-note')?.textContent));
  재(!(await p.$('.vp-박스들 .vp-btn')), '로그인이 끊기면 아무것도 안 보인다');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})();
