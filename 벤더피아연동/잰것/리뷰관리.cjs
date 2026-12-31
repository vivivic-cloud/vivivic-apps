/* **리뷰관리** 를 재는 자 (12-31 [새 지시 리뷰관리]). 벤더피아·크리마는 흉내 — 아무것도 안 나간다. 화면 → 저장다리.js → 불러오기.js 토막 → bg.js 토막 을 진짜 글로 돌린다.
   돌리기: NODE_PATH=<playwright(-core) 있는 node_modules> [VP_EXE=<크로미움>] [그림=<폴더>] node 잰것/리뷰관리.cjs */
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }
const fs = require('fs'), path = require('path'), vm = require('vm');
const 글 = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
(async () => {
  let 빨강 = 0, 로그인됨 = false, 쓰기막힘 = false;
  const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; };
  const 리뷰 = (id, score, message, name, 더) => ({ id, created_at: '2026-12-' + (10 + id % 10) + 'T01:00:00+09:00', score, message, product: { name }, images: [{}], videos: [], third_party_id: 'n', sentiment_type: 0, check_status: 0, user_name: '고객이름', user_username: '고객아이디', order: { phone: '전화번호칸' }, ...더 });
  const 창고 = [
    리뷰(1, 5, '배송이 늦고 문에 흠집이 있어요', '가짜 침대'), 리뷰(2, 2, '흔들려요', '가짜 책상'), 리뷰(3, 5, '아이 장난감 넣기 좋아요', '가짜 침대'),
    리뷰(4, 4, '나쁜말', '가짜 침대', { third_party_id: null }), 리뷰(5, 5, '이미 본 것 냄새', '가짜 침대', { check_status: 1 }), 리뷰(6, 1, '<img src=x onerror="window.뚫림=1">', '가짜 책상'),
    ...Array.from({ length: 110 }, (_, i) => 리뷰(100 + i, 5, '좋아요', '가짜 의자')),
  ];
  const 갈래들 = { negative_reviews: [1, 5, 4], moderation_reviews: [4], reported_reviews: [] };
  const 쓴것 = [], 읽은곳 = new Set();
  const 답 = (status, body) => ({ status, ok: status < 300, json: async () => body });
  const 가짜fetch = async (주소, 옵 = {}) => {
    const u = new URL(주소, 'https://admin.cre.ma'), q = u.searchParams;
    읽은곳.add(u.host);
    if (!로그인됨) return 답(401);
    if (u.pathname === '/api/session') return 답(200, { csrf_token: '표' });
    if (옵.method === 'PATCH') {
      if (쓰기막힘) return 답(422);
      const id = Number(u.pathname.split('/').pop()), n = JSON.parse(옵.body).review.check_status_to_set;
      쓴것.push([id, n, 옵.headers['X-CSRF-Token']].join());
      창고.find((x) => x.id === id).check_status |= n;
      return 답(200, {});
    }
    let 줄 = 창고;
    if (u.pathname.endsWith('/caution_reviews')) 줄 = 창고.filter((x) => 갈래들[q.get('tab')].includes(x.id));
    else if (q.get('sort') === 'score_asc') 줄 = [...창고].sort((a, z) => a.score - z.score);
    const 말 = q.get('search_query');
    if (말) 줄 = 줄.filter((x) => ({ product_name: x.product.name, review_message: x.message, review_id: String(x.id) })[q.get('search_type')].includes(말));
    const per = Number(q.get('per')), 처음 = (Number(q.get('page') || 1) - 1) * per;
    return 답(200, { reviews: { total_count: 줄.length, items: 줄.slice(처음, 처음 + per) } });
  };
  let 듣개 = null, 연창 = 0, 닫은탭 = 0;
  const bg = 글('bg.js'), 토막 = bg.slice(bg.indexOf('const 크리마집'));
  vm.runInNewContext(토막, { fetch: 가짜fetch, URLSearchParams, AbortSignal, Date, setTimeout, chrome: {
    runtime: { id: '확장', onMessage: { addListener: (f) => { 듣개 = f; } } },
    windows: { create: async () => ({ id: ++연창 }), update: async () => {}, remove: async () => {}, onRemoved: { addListener() {} } },
    tabs: { query: async () => [], create: async () => ({ id: 9 }), get: async () => ({ status: 'complete' }), remove: async () => { 닫은탭++; } },
    scripting: { executeScript: async ({ func, args }) => [{ result: await vm.runInNewContext('(' + func + ')', { fetch: 가짜fetch, JSON })(...args) }] },
  } });
  const 배경 = (m, url = 'https://vendorpia.com/x') => new Promise((풀) => { if (듣개(m, { id: '확장', tab: {}, url }, 풀) !== true) 풀('거절'); });

  const b = await pw.chromium.launch(process.env.VP_EXE ? { executablePath: process.env.VP_EXE } : { channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const 오류 = []; p.on('pageerror', (e) => 오류.push(String(e)));
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (/\/리뷰관리\.js$/.test(decodeURIComponent(u.pathname))) return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 글('리뷰관리.js') });
    if (u.hostname !== 'vendorpia.com') return r.abort();
    return r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<body><form id="aspnetForm"><input type="image" id="btnSearch" name="b"></form></body>' });
  });
  await p.exposeFunction('배경으로', (m) => 배경(m));
  const 불 = 글('불러오기.js'), 다리토막 = 불.slice(불.indexOf('/* ── ⑩ 크리마 다리'), 불.indexOf('/* ── ⑧ **밖에서'));
  const 열기 = async (다리) => {
    await p.goto('about:blank');
    await p.goto('https://vendorpia.com/System/Sales/orderMst.aspx#vgRev');
    await p.addStyleTag({ content: 글('login.css') + 글('search.css') });
    if (다리) {
      await p.addScriptTag({ content: '{const chrome={runtime:{sendMessage:(m,f)=>배경으로(m).then(f)}};' + 다리토막 + '}' });
      await p.addScriptTag({ content: 글('저장다리.js') });
    }
    await p.addScriptTag({ content: 글('vp-data.js') });
    await p.addScriptTag({ content: 글('search.js') });
    await p.waitForSelector('.vp-리뷰관리', { state: 'attached' });
  };
  const 알림 = () => p.textContent('.vp-note'), 기다림 = (꼴) => p.waitForFunction((s) => new RegExp(s).test(document.querySelector('.vp-note').textContent), 꼴);
  const 칸 = (n) => p.$$eval('.vp-table tbody tr', (l, n) => l.map((x) => x.cells[n].textContent).join('|'), n), 탭 = (n) => p.click('.vp-리뷰보기 button >> nth=' + n);

  await 열기(false);
  재(/덮어쓰면/.test(await 알림()), '옛 확장이면 새로 받으라고 알린다');
  await 열기(true);
  await 기다림('로그인해 주세요');
  재(await p.isVisible('.vp-크리마로그인') && !await p.isVisible('.vp-table'), '로그인이 끊겼으면 목록 대신 로그인 단추');
  await p.click('.vp-크리마로그인');
  로그인됨 = true;
  await 기다림('^4건');
  재(연창 === 1, '로그인하면 저절로 이어서 불러온다');
  재(await 칸(4) === '흔들려요|<img src=x onerror="window.뚫림=1">|나쁜말|배송이 늦고 문에 흠집이 있어요'.split('|').sort((a, z) => { const d = (t) => 창고.find((x) => x.message === t); return d(z).created_at > d(a).created_at ? 1 : -1; }).join('|'), '부정·욕설·3점 이하만, 이미 본 것은 빼고: ' + await 칸(4));
  재(/배송·설치, 흠집/.test(await 칸(0)) && /욕설/.test(await 칸(0)), '구분: ' + await 칸(0));
  재(!await p.evaluate(() => window.뚫림), '리뷰 글은 글로만 그린다');
  if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '리뷰1.png') });
  await p.locator('tr', { hasText: '나쁜말' }).locator('.vp-확인끝').click();
  await 기다림('^3건');
  재(쓴것.join(' ') === '4,1,표 4,8,표' && 닫은탭 === 1, '확인 끝 = 크리마에 부정·욕설 표시, 연 탭은 닫는다: ' + 쓴것.join(' '));
  쓰기막힘 = true;
  await p.locator('.vp-확인끝').first().click();
  await 기다림('422');
  재((await p.$$('.vp-확인끝')).length === 3, '크리마에 못 적으면 목록에 그대로 남는다');
  await 탭(2);
  재(await 칸(0) === '가짜 침대|가짜 책상' && await 칸(1) === '3|2' && await 칸(2) === '1|2', '상품별: ' + [await 칸(0), await 칸(1), await 칸(2)].join(' / '));
  if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '리뷰2.png') });
  await p.locator('.vp-table tbody button').first().click();
  await 기다림('모두 4건 중 4건');
  재(await p.inputValue('[name=말]') === '가짜 침대', '「리뷰 보기」 는 그 상품의 전체 리뷰');
  await p.fill('[name=말]', ''); await p.click('form.vp-리뷰줄 button');
  await 기다림('모두 116건 중 100건');
  await p.click('.vp-더보기');
  await 기다림('모두 116건 중 116건');
  재(!await p.isVisible('.vp-더보기'), '더 보기로 끝까지');
  await p.selectOption('[name=종류]', '내용'); await p.fill('[name=말]', '장난감'); await p.press('[name=말]', 'Enter');
  await 기다림('모두 1건 중 1건');
  재(await p.getAttribute('.vp-table a >> nth=1', 'href') === 'https://admin.cre.ma/v2/review/reviews?search_type=review_id&search_query=3', '내용 검색 · 크리마에서 열기');
  if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '리뷰3.png') });

  재(!/고객이름|고객아이디|전화번호칸/.test(JSON.stringify([await 배경({ __vp: '크리마', 할일: '찾기', 값: {} }), await 배경({ __vp: '크리마', 할일: '볼것', 값: {} })])), '고객 이름·아이디·전화는 화면으로 안 넘긴다');
  재(await 배경({ __vp: '크리마', 할일: '찾기', 값: {} }, 'https://evil.example/') === '거절', '벤더피아가 아닌 쪽은 거절');
  쓰기막힘 = false; const 전 = 쓴것.length;
  재((await 배경({ __vp: '크리마', 할일: '확인', 값: { id: '1/../2', 비트: [1] } })).탈 && (await 배경({ __vp: '크리마', 할일: '확인', 값: { id: 1, 비트: [4, 99] } })).탈 && 쓴것.length === 전, '이상한 번호·표시는 안 적는다');
  재([...읽은곳].join() === 'admin.cre.ma', '크리마 밖으로 안 나간다');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
