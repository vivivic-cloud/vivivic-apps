/* **「수입정보 업데이트」** 를 재는 자 (12-26). 배송관리를 열 때 서류(docs_files)를 안 받고 마지막 결과 한 장만 받는지, 눌러야 새로 받는지,
   실패·늦은 결과가 마지막 결과를 안 덮는지. 벤더피아·창고는 흉내, 자료는 가짜 — 아무것도 안 나간다.
   돌리기: NODE_PATH=<node_modules> [VP_EXE=<크로미움>] [그림=<폴더>] node 잰것/수입업데이트.cjs */
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }
const fs = require('fs'), path = require('path'), PAGES = require('./본보기/PAGES.cjs');
const 글 = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const 싸 = (v) => (typeof v === 'number' ? { integerValue: String(v) } : Array.isArray(v) ? { arrayValue: { values: v.map(싸) } } : typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, 싸(x)])) } } : { stringValue: String(v) });
const 서류 = (code, name) => ({ document: { fields: { cipl: 싸({ v: 2, items: [{ code, name, price: '77.5', size: '800*400', perCtn: 2 }] }) } } });
const 단품머리 = ['단품코드', '단품명', '매입처명', '판매상태', '양품수', '상품코드', '상품명'], 단품들 = [['A_1', '가짜장', '가', '판매중', '3', 'P1', '가짜세트'], ['B_1', '가짜문', '가', '판매중', '3', 'P1', '가짜세트']];
(async () => {
  const b = await pw.chromium.launch(process.env.VP_EXE ? { executablePath: process.env.VP_EXE } : { channel: 'chrome' });
  let 빨강 = 0; const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; };
  const c = await b.newContext({ viewport: { width: 1280, height: 700 } }), 오류 = [], 센 = { 서류: 0, 장: 0, 씀: 0 };
  let 장 = null, 판 = 0, 서류들 = [서류('a▁1', '몸통'), 서류('A_1', '몸통2')], 탈 = '', 끼어들기 = null;
  await c.route('**/*', async (r) => {
    const q = r.request(), u = new URL(q.url()), 길 = decodeURIComponent(u.pathname), 답 = (type, body) => r.fulfill({ contentType: type + '; charset=utf-8', body });
    if (u.hostname === 'vivivic-cloud.github.io') { const f = 길.split('/').pop(); try { return 답(f.endsWith('.css') ? 'text/css' : 'text/javascript', 글(f)); } catch (e) { return r.fulfill({ status: 404, body: '' }); } }
    if (u.hostname === 'vendorpia.com') return 답('text/html', '<body><form id="aspnetForm"><input id="dcStartDt" name="dcStartDt" value="2026-12-01"><input id="dcEndDt" name="dcEndDt" value="2026-12-26"><input type="image" id="btnSearch" name="btnSearch"></form></body>');
    if (u.hostname === 'identitytoolkit.googleapis.com') return r.fulfill({ json: { idToken: 'x' } });
    if (u.hostname !== 'firestore.googleapis.com') return r.abort();
    const 몸 = q.postData() || '';
    if (/docs_files/.test(몸)) { 센.서류++; if (탈 === '막힘') return r.fulfill({ status: 403, json: {} }); if (탈 === '반쪽') return r.fulfill({ json: [서류들[0], { error: { code: 14 } }] }); const 것 = 탈 === '빔' ? [{ readTime: 'x' }] : 서류들; if (끼어들기) { 끼어들기(); 끼어들기 = null; } return r.fulfill({ json: 것 }); }
    if (/:commit$/.test(길)) { const w = JSON.parse(몸).writes[0];
      if (w.transform) { 장 = { ...장, 표: 싸(Number(장?.표?.integerValue || 0) + 1) }; 판++; return r.fulfill({ json: { writeResults: [{ transformResults: [장.표] }] } }); }
      if (w.currentDocument.updateTime !== '판' + 판) return r.fulfill({ status: 400, json: { error: { status: 'FAILED_PRECONDITION' } } });
      센.씀++; 센.몸 = 몸; 장 = { ...w.update.fields, 시각: { timestampValue: '2026-12-26T06:50:00Z' } }; 판++; return r.fulfill({ json: { writeResults: [{}] } }); }
    if (/수입정보$/.test(길)) { 센.장++; return 장 ? r.fulfill({ json: { fields: 장, updateTime: '판' + 판 } }) : r.fulfill({ status: 404, json: {} }); }
    return r.fulfill({ json: /runQuery/.test(길) ? [] : { documents: [] } });
  });
  const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e && e.stack || e).slice(0, 300)));
  const 열기 = async () => {
    Object.assign(센, { 서류: 0, 장: 0, 씀: 0 });
    await p.goto('about:blank'); await p.goto('https://vendorpia.com/System/Delivery/firmDvList.aspx');
    await p.evaluate(([P, h, l]) => { const 곳 = {};
      window.VP저장 = { get: async (k) => (k === null ? { ...곳 } : k in 곳 ? { [k]: 곳[k] } : {}), set: async (o) => { Object.assign(곳, o); }, remove: async () => {} };
      window.VP_DATA = { PAGES: P, ymd: (d) => d.toISOString().slice(0, 10), list: async (a, b, s, d, cb) => { cb(h, l, l.length, l.length); return { cachedAt: null }; }, 하나찾기: async (pg, g, v, x) => { const 줄 = l.filter((z) => z[1] === x.name); return 줄.length ? { heads: h, rows: 줄, 전부: true } : null; }, prefetch() {}, clearCache: async () => {}, 받기: (u, o) => fetch(u, o) }; }, [PAGES, 단품머리, 단품들]);
    await p.addStyleTag({ content: 글('login.css') + 글('search.css') + 글('goods.css') });
    await p.addScriptTag({ url: 'https://vivivic-cloud.github.io/vivivic-apps/벤더피아연동/search.js' });
    await p.waitForFunction(() => window.VP단품단추 && /상태|않았/.test(document.querySelector('.vp-수입업데이트 span')?.textContent || ''), null, { timeout: 12000 });
  };
  const 상세 = async (이름, 코드) => {
    const 떴나 = await p.evaluate(async ([n, k]) => { document.querySelector('#시험단')?.remove();
      let x = null; for (let i = 0; i < 40 && !x; i++) { await window.VP단품찾기([{ 이름: n, 코드: k }]); x = window.VP단품단추(n, k); if (!x) await new Promise((r) => setTimeout(r, 200)); }
      if (!x) return false; const d = document.createElement('div'); d.id = '시험단'; d.className = 'vp-goods-list'; d.append(x); document.querySelector('#vp-root').append(d); x.click(); return true; }, [이름, 코드]);
    await p.waitForTimeout(400);
    return !떴나 ? '단추 안 뜸' : p.evaluate(() => { const 판 = [...document.querySelectorAll('.vp-goods-panel')].find((x) => !x.hidden); return 판 ? 판.querySelector('.vp-수입 button')?.textContent || '' : '상세 안 뜸'; });
  };
  const 글씨 = () => p.textContent('.vp-수입업데이트 span'), 누름 = async () => { await p.click('.vp-수입업데이트 button'); await p.waitForFunction(() => !document.querySelector('.vp-수입업데이트 button').disabled); return 글씨(); };

  await 열기(); 재(센.서류 === 0 && 센.장 === 1 && /않았/.test(await 글씨()), '처음 열기 = 서류 0번, 결과 한 장만');
  재(await 상세('가짜장', 'A_1') === '', '업데이트 전에는 「수입정보」 없음');
  재(/ 상태$/.test(await 누름()) && 센.서류 === 1 && 센.씀 === 1, '누르면 서류를 한 번 받아 저장: ' + await 글씨());
  재(!/77\.5|FOB|몸통|800\*400/.test(센.몸) && /"a_1\\t2"/.test(센.몸), '저장한 것 = 코드와 건수만');
  if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '수입업데이트.png') });
  await 열기(); 재(await 상세('가짜장', 'A_1') === '수입정보2건' && await 상세('가짜문', 'B_1') === '' && 센.서류 === 0, '다시 열면 결과만으로 단추가 뜸(서류 0번)');
  await 상세('가짜장', 'A_1');
  await p.evaluate(() => [...document.querySelectorAll('.vp-goods-panel')].find((x) => !x.hidden).querySelector('.vp-수입 button').click());
  await p.waitForFunction(() => /수입정보/.test([...document.querySelectorAll('.vp-modal')].find((x) => !x.hidden)?.textContent || ''));
  재(센.서류 === 1 && await p.evaluate(() => /몸통 · 몸통2/.test([...document.querySelectorAll('.vp-modal')].find((x) => !x.hidden).textContent)), '「수입정보」 를 누를 때 서류를 받아 내용을 보임');
  for (const x of ['막힘', '반쪽', '빔']) { await 열기(); const 앞 = JSON.stringify(장.값); 탈 = x; const g = await 누름(); 탈 = ''; 재(/전 상태 그대로/.test(g) && JSON.stringify(장.값) === 앞 && 센.씀 === 0, `받다 실패(${x}) → 마지막 결과 그대로`); }
  await 열기(); 끼어들기 = () => { 장 = { 표: 싸(99), 결과표: 싸(99), 값: 싸({ 코드: 'b_1\t1' }), 시각: { timestampValue: '2026-12-26T07:00:00Z' } }; 판++; };
  await 누름(); 재(장.결과표.integerValue === '99' && 센.씀 === 0, '나보다 늦게 누른 사람의 결과가 있으면 안 덮음');
  await 열기(); 서류들 = [서류('B_1', '문')]; await 누름(); 재(장.결과표.integerValue === '100' && await 상세('가짜문', 'B_1') === '수입정보', '다음에 누르면 새 결과로 바뀜');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close(); console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록'); process.exit(빨강 ? 1 : 0);
})().catch((e) => { console.log(String(e).slice(0, 500)); process.exit(1); });
