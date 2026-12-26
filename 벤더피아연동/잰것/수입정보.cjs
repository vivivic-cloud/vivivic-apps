/* 단품 상세의 **「수입정보」·「수입내역보기」** 단추를 재는 자 (12-26 다시 씀 — 서류관리와 끊음, 0.35.76).
   단추는 자료 없이도 나오고 누르면 「아직 없음」. 서류관리 창고(docs_files·docs_단품수량)는 한 번도 안 묻는다. 벤더피아·창고는 흉내 — 아무것도 안 나간다.
   돌리기: NODE_PATH=<node_modules> [VP_EXE=<크로미움>] [그림=<폴더>] node 잰것/수입정보.cjs */
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }
const fs = require('fs'), path = require('path'), PAGES = require('./본보기/PAGES.cjs');
const 글 = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const 단품머리 = ['단품코드', '단품명', '매입처명', '판매상태', '양품수', '상품코드', '상품명'], 단품들 = [['A_1', '가짜장', '가', '판매중', '3', 'P1', '가짜세트'], ['B_1', '가짜문', '가', '판매중', '3', 'P1', '가짜세트']];
(async () => {
  const b = await pw.chromium.launch(process.env.VP_EXE ? { executablePath: process.env.VP_EXE } : { channel: 'chrome' });
  let 빨강 = 0; const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; };
  const c = await b.newContext({ viewport: { width: 1280, height: 700 } }), 오류 = [], 물음 = [];
  await c.route('**/*', async (r) => {
    const q = r.request(), u = new URL(q.url()), 길 = decodeURIComponent(u.pathname), 답 = (type, body) => r.fulfill({ contentType: type + '; charset=utf-8', body });
    if (u.hostname === 'vivivic-cloud.github.io') { const f = 길.split('/').pop(); try { return 답(f.endsWith('.css') ? 'text/css' : 'text/javascript', 글(f)); } catch (e) { return r.fulfill({ status: 404, body: '' }); } }
    if (u.hostname === 'vendorpia.com') return 답('text/html', '<body><form id="aspnetForm"><input id="dcStartDt" name="dcStartDt" value="2026-12-01"><input id="dcEndDt" name="dcEndDt" value="2026-12-26"><input type="image" id="btnSearch" name="btnSearch"><div id="divGrid"></div></form></body>');
    if (u.hostname === 'identitytoolkit.googleapis.com') return r.fulfill({ json: { idToken: 'x' } });
    if (u.hostname !== 'firestore.googleapis.com') return r.abort();
    물음.push(q.method() + ' ' + 길 + ' ' + (q.postData() || ''));
    return r.fulfill({ json: /runQuery/.test(길) ? [] : { documents: [] } });
  });
  const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e && e.stack || e).slice(0, 300)));
  const 열기 = async (쪽) => {
    await p.goto('about:blank'); await p.goto('https://vendorpia.com' + 쪽);
    await p.evaluate(([P, h, l]) => { const 곳 = {};
      window.VP저장 = { get: async (k) => (k === null ? { ...곳 } : k in 곳 ? { [k]: 곳[k] } : {}), set: async (o) => { Object.assign(곳, o); }, remove: async () => {} };
      window.VP_DATA = { PAGES: P, ymd: (d) => d.toISOString().slice(0, 10), list: async (a, b, s, d, cb) => { cb(h, l, l.length, l.length); return { cachedAt: null }; }, 하나찾기: async (pg, g, v, x) => { const 줄 = l.filter((z) => z[1] === x.name); return 줄.length ? { heads: h, rows: 줄, 전부: true } : null; }, prefetch() {}, clearCache: async () => {}, 받기: (u, o) => fetch(u, o) }; }, [PAGES, 단품머리, 단품들]);
    await p.addStyleTag({ content: 글('login.css') + 글('search.css') + 글('goods.css') });
    await p.addScriptTag({ url: 'https://vivivic-cloud.github.io/vivivic-apps/벤더피아연동/' + (/Delivery/.test(쪽) ? 'search.js' : 'goods.js') });
    await p.waitForFunction(() => window.VP단품단추 || document.querySelector('#vp-root .vp-조회단추'), null, { timeout: 12000 });
  };
  const 상세 = async (이름, 코드) => {
    const 떴나 = await p.evaluate(async ([n, k]) => { document.querySelector('#시험단')?.remove();
      let x = null; for (let i = 0; i < 40 && !x; i++) { await window.VP단품찾기([{ 이름: n, 코드: k }]); x = window.VP단품단추(n, k); if (!x) await new Promise((r) => setTimeout(r, 200)); }
      if (!x) return false; const d = document.createElement('div'); d.id = '시험단'; d.className = 'vp-goods-list'; d.append(x); document.querySelector('#vp-root').append(d); x.click(); return true; }, [이름, 코드]);
    await p.waitForTimeout(400);
    return !떴나 ? '단추 안 뜸' : p.evaluate(() => { const 판 = [...document.querySelectorAll('.vp-goods-panel')].find((x) => !x.hidden); return 판 ? 판.querySelector('.vp-수입 button')?.textContent || '' : '상세 안 뜸'; });
  };
  const 창 = () => p.evaluate(() => { const m = [...document.querySelectorAll('.vp-modal')].find((x) => !x.hidden); return m ? { 글: m.textContent, 표: m.querySelectorAll('table').length, 편것: [...m.querySelectorAll('.vp-차수통 .vp-차수들')].map((x) => !x.hidden) } : null; });
  const 재기 = async (앞) => {
    await p.evaluate(() => [...document.querySelectorAll('.vp-goods-panel')].find((x) => !x.hidden).querySelector('.vp-수입 button').click()); await p.waitForTimeout(200);
    let m = await 창(); 재(m && /수입정보/.test(m.글) && /아직 없음/.test(m.글) && /수입내역보기/.test(m.글) && !m.표 && m.편것[0] === false, 앞 + '「수입정보」 → 「아직 없음」 + 「수입내역보기」');
    await p.evaluate(() => [...document.querySelectorAll('.vp-modal')].find((x) => !x.hidden).querySelector('.vp-차수통 button').click());
    m = await 창(); 재(m.편것[0] === true, 앞 + '「수입내역보기」 → 「아직 없음」 칸이 펴짐');
    if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '수입정보-' + 앞.trim() + '.png') });
  };

  await 열기('/System/Delivery/firmDvList.aspx');
  재(await 상세('가짜장', 'A_1') === '수입정보' && await 상세('가짜문', 'B_1') === '수입정보', '배송관리: 단품마다 「수입정보」 단추');
  await 재기('배송관리 '); 재(!await p.$('.vp-수입업데이트') && !/서류관리/.test(await p.textContent('#vp-root')), '업데이트 단추·「서류관리 연결」 안내 없음');
  await 열기('/System/Master/goods.aspx'); await p.click('#vp-root .vp-조회단추:visible'); await p.waitForSelector('#vp-root .vp-goods-list button'); await p.waitForTimeout(1500);
  await p.click('#vp-root .vp-goods-list button');
  재(await p.evaluate(() => document.querySelectorAll('.vp-goods-panel:not([hidden]) .vp-수입 button').length) === 1, '단품관리: 상세에 「수입정보」 단추 하나'); await 재기('단품관리 ');
  재(!물음.some((x) => /docs_|수입정보/.test(x)), '서류관리 창고를 한 번도 안 물음 (창고 물음 ' + 물음.length + ')');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close(); console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록'); process.exit(빨강 ? 1 : 0);
})().catch((e) => { console.log(String(e).slice(0, 500)); process.exit(1); });
