/* 12-26 공용 「벤더피아 업데이트」(shared/벤더피아업데이트.js → 벤더피아실시간.js → vp-data.js → goods.js)를 처음부터 끝까지 재는 자. 바깥은 전부 가짜(vendorpia.com·github.io·창고를 가로챔).
   ① 확장 없는 기기 = 안내만, 창 안 엶  ② 로그인 화면이면 기다렸다가 로그인 뒤 단품관리로 가서 이어 받음  ③ 단품·재고·상품(판매중·중지)이 두 칸에 모두 저장 · 금액·매입처 칸 없음
   ④ 끝나면 연 창을 닫고 「바뀜」 한 번  ⑤ 다른 데서 바뀐 것 = 30초 뒤 한 번  ⑥ 벤더피아 단품관리 제 단추도 같은 저장
   쓰는 법(맥): NODE_PATH=../../에이엠티/tests/.자재/node_modules node 업데이트단추.cjs */
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const 집 = path.join(__dirname, '..', '..'), 읽 = (p) => fs.readFileSync(path.join(집, p), 'utf8');
let 초록 = 0, 빨강 = 0;
const 맞나 = (이름, 참, 덧 = '') => { console.log((참 ? '  🟩 ' : '  🟥 ') + 이름 + (덧 ? '  ' + 덧 : '')); 참 ? 초록++ : 빨강++; };
const 폼 = (칸) => `<!DOCTYPE html><html><body id="body"><form name="aspnetForm" method="post"><input type="hidden" name="__VIEWSTATE" value="x">
<select name="ddlRowCnt" id="ddlRowCnt"><option value="20">20</option><option value="700">700</option></select><input name="dcStartDt" id="dcStartDt"><input name="dcEndDt" id="dcEndDt">
<select name="ddlStatus" id="ddlStatus"><option value="전체">전체</option><option value="1">판매중</option><option value="2">중지</option></select>${칸}<input type="image" name="btnSearch" id="btnSearch"><div id="divGrid"></div></form>
<script>window.VP저장=(()=>{const m={};return {get:async k=>k===null?{...m}:{[k]:m[k]},set:async o=>{Object.assign(m,o)},remove:async k=>{for(const x of [].concat(k))delete m[x]}}})()</script>
<script src="/vp-data.js"></script><script src="/goods.js"></script></body></html>`;
const 표 = (머리, 줄) => `<html><body><form><input name="a"></form>총 ${줄.length} 건<table id="oGrid"><tr>${머리.map((h) => `<th>${h}</th>`).join('')}</tr>${줄.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></body></html>`;
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const 자료 = {
  발주: [['PO번호', '단품코드', '단품명', '발주수량', '입고수량', '단가', '입고여부'], [['1', 'T1', '단품1', '1,000', '0', '66666', 'N'], ['2', 'T1', '단품1', '30', '10', '66666', 'N'], ['2', 'T2', '단품2', '5', '5', '66666', 'N'], ['3', 'T3', '단품3', '9', '2', '66666', 'Y']]],
  단품: [['매입처명', '단품코드', '단품명', '매입단가', '판매상태'], N(150, (i) => ['가매입처', 'T' + i, '단품' + i, '77777', '판매중'])],
  재고: [['창고', '매입처', '단품코드', '단품명', '양품수'], [['본사', 'ㄱ', 'T1', '단품1', '3'], ['둘째', 'ㄱ', 't1', '단품1', '4']]],
  1: [['매출처명', '상품코드', '상품명', '판매금액', '단품코드', '판매상태'], N(120, (i) => ['가몰', 'S' + i, '상품' + i, '88888', 'T' + i, '판매중']).concat([['다른몰', 'S0', '상품0', '88888', 'T149', '판매중'], ['또다른몰', 'S0', '상품0', '88888', ' t0 ', '판매중'], ['셋째몰', 'S1', '상품1', '88888', 'T148', '중지']])],
  2: [['매출처명', '상품코드', '상품명', '판매금액', '단품코드', '판매상태'], N(30, (i) => ['가몰', 'X' + i, '옛상품' + i, '88888', 'T' + (i + 120), ''])],
};
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await b.newContext();
  let 로그인 = false, 구매막힘 = false, 저장 = [];
  await ctx.route('**/*', async (r) => {
    const q = r.request(), u = new URL(q.url()), html = (body) => r.fulfill({ contentType: 'text/html; charset=utf-8', body });
    if (u.host === 'vendorpia.com') {
      if (/\.js$/.test(u.pathname)) return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 읽('벤더피아연동' + u.pathname) });
      if (!로그인) return html(`<!DOCTYPE html><body><input id="txtID"><script src="/vp-data.js"></script></body>`);
      if (u.pathname === '/index.aspx') return html(`<!DOCTYPE html><body>메인<script src="/vp-data.js"></script></body>`);
      if (q.method() === 'POST') {
        const 값 = (n) => ((q.postDataBuffer() || '').toString('utf8').match(new RegExp('name="' + n + '"\\r\\n\\r\\n([^\\r]*)')) || [])[1];
        if (/POList/.test(u.pathname) && 구매막힘) return r.fulfill({ status: 500, body: '' });
        const 짝 = /POList/.test(u.pathname) ? (값('ddlWarehousingYn') === 'false' ? 자료.발주 : null) : /Stock/.test(u.pathname) ? 자료.재고 : /salesGoods/.test(u.pathname) ? 자료[값('ddlStatus')] : /Master\/goods/.test(u.pathname) ? 자료.단품 : null;
        return html(표(...(짝 || [[], []])));
      }
      return html(폼(/POList/.test(u.pathname) ? '<select name="ddlSupplier"><option value="전체">전체</option></select><select name="ddlWarehousingYn"><option value="전체">전체</option><option value="false">미입고</option></select>' : ''));
    }
    if (u.host === 'vivivic-cloud.github.io') {
      if (/\.js$/.test(u.pathname)) return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 읽(decodeURIComponent(u.pathname).replace('/vivivic-apps/', '')) });
      return html(`<!DOCTYPE html><html><head></head><body><h1>시험</h1><script src="/vivivic-apps/발주역입력/벤더피아실시간.js"></script><script src="/vivivic-apps/shared/벤더피아업데이트.js"></script>
        <script>window.듣=[];window.수=0;window.끝답=null;VP업데이트.달기(document.querySelector('h1'),{db:1,doc:(...a)=>a.join('/'),onSnapshot:(d,f)=>{듣.push(f);f({exists:()=>true,data:()=>({올린때:'2026-12-01T00:00:00Z'})});return()=>{}},바뀜:()=>수++,끝:x=>끝답=x})</script></body></html>`);
    }
    if (u.host === 'identitytoolkit.googleapis.com') return r.fulfill({ json: { idToken: 'x' } });
    if (u.host === 'firestore.googleapis.com') {
      if (/:commit$/.test(u.pathname)) { 저장.push(q.postDataJSON().writes); return r.fulfill({ json: {} }); }
      return r.fulfill({ json: { documents: [] } });
    }
    return r.abort();
  });
  const 쪽 = await ctx.newPage(); 쪽.on('pageerror', (e) => 맞나('오류 없음', false, String(e)));
  await 쪽.goto('https://vivivic-cloud.github.io/vivivic-apps/발주역입력/시험.html');
  const 글 = () => 쪽.textContent('.vp업뎃 span');
  맞나('단추 하나 · 목록 때', (await 쪽.$$('.vp업뎃 button')).length === 1 && /받음/.test(await 글()), await 글());
  await 쪽.click('.vp업뎃 button');
  맞나('① 확장 없는 기기 = 안내만', /벤더피아연동이 없어/.test(await 글()) && ctx.pages().length === 1, await 글());
  await 쪽.evaluate(() => document.documentElement.setAttribute('data-벤더피아연동', 'x', 끝답 = null));
  ctx.on('page', (p) => p.on('pageerror', (e) => console.log('   [벤더피아 쪽]', String(e.stack || e).slice(0, 300))));
  const [탭] = await Promise.all([ctx.waitForEvent('page'), 쪽.click('.vp업뎃 button')]);
  await 쪽.waitForFunction(() => /로그인해 주세요/.test(document.querySelector('.vp업뎃 span').textContent), null, { timeout: 15000 });
  맞나('② 로그인 기다림', true);
  로그인 = true; await 탭.evaluate(() => { location.href = '/index.aspx'; });
  const 닫힘 = 탭.waitForEvent('close', { timeout: 60000 }).then(() => true, () => false);
  await 쪽.waitForFunction(() => 끝답, null, { timeout: 40000 }).catch(async () => console.log('   멈춤:', await 글(), ctx.pages().map((p) => p.url())));
  맞나('② 로그인 뒤 이어 받음', (await 쪽.evaluate(() => (끝답 || {}).됨)) === true, JSON.stringify(await 쪽.evaluate(() => 끝답)));
  const 줄 = (n) => 저장.flat().filter((w) => w.update && w.update.name.includes(n) && w.update.fields.줄).flatMap((w) => w.update.fields.줄.arrayValue.values.map((v) => v.stringValue));
  const 단 = 줄('납품내역_단품목록'), 상 = 줄('납품내역_상품목록');
  맞나('③ 같은 상품코드라도 판매중 줄의 구성이 다르면 두 줄', 상.filter((x) => x.startsWith('S0\t')).length === 2 && 상.includes('S0\t상품0\t판매중\tT149') && 상.filter((x) => x.startsWith('S1\t')).length === 1);
  맞나('③ 단품 150 · 상품 151(중지 30)', 단.length === 150 && 상.length === 151 && 상.filter((x) => x.split('\t')[2] === '중지').length === 30, 단.length + '/' + 상.length);
  맞나('③ 양품 = 창고 합', 단.includes('T1\t단품1\t판매중\t7'), 단[1]);
  맞나('③ 금액·매입처 안 실림', !/66666|77777|88888|가매입처|가몰/.test(JSON.stringify(저장)));
  const 전들 = () => 저장.flat().filter((w) => w.update && w.update.name.endsWith('/_입고전')).map((w) => w.update.fields.발주.arrayValue.values.map((v) => v.stringValue));
  맞나('③ 입고전 = 미입고 발주의 남은 수량', JSON.stringify(전들()) === '[["T1\\t1020"]]', JSON.stringify(전들()));
  맞나('④ 연 창을 닫음', await 닫힘);
  await 쪽.evaluate(() => 듣.forEach((f) => f({ exists: () => true, data: () => ({ 올린때: '2026-12-02T00:00:00Z' }) })));
  await 쪽.waitForFunction(() => 수 === 1, null, { timeout: 5000 }).catch(() => {});
  맞나('④ 다시 읽기 한 번', (await 쪽.evaluate(() => 수)) === 1);
  await 쪽.evaluate(() => 듣.forEach((f) => f({ exists: () => true, data: () => ({ 올린때: '2026-12-03T00:00:00Z' }) })));
  await 쪽.waitForTimeout(3000); const 이른 = await 쪽.evaluate(() => 수);
  await 쪽.waitForTimeout(29000);
  맞나('⑤ 다른 데서 바뀜 = 잠잠해진 뒤 한 번', 이른 === 1 && (await 쪽.evaluate(() => 수)) === 2);
  저장 = [];
  const 벤 = await ctx.newPage(); 벤.on('pageerror', (e) => console.log('   [벤더피아 쪽]', String(e).slice(0, 160)));
  await 벤.goto('https://vendorpia.com/System/Master/goods.aspx');
  await 벤.click('.vp-업데이트 button');
  await 벤.waitForFunction(() => /업데이트했습니다/.test(document.querySelector('.vp-업데이트 span').textContent), null, { timeout: 30000 }).catch(() => {});
  맞나('⑥ 단품관리 제 단추도 같은 저장', 저장.length === 2, await 벤.textContent('.vp-업데이트 span'));
  저장 = []; 구매막힘 = true; await 벤.reload(); await 벤.click('.vp-업데이트 button');
  await 벤.waitForFunction(() => /업데이트했습니다/.test(document.querySelector('.vp-업데이트 span').textContent), null, { timeout: 30000 }).catch(() => {});
  맞나('⑦ 구매발주를 못 받아도 단품·상품은 저장, 전 값은 안 건드리고 알림', 저장.length === 2 && !전들().length && /구매발주는 받지 못했습니다/.test(await 벤.textContent('.vp-업데이트 span')), await 벤.textContent('.vp-업데이트 span'));
  if (process.env.VP_SHOT) await 벤.screenshot({ path: process.env.VP_SHOT });
  console.log(`\n★ 초록 ${초록} · 빨강 ${빨강}`); await b.close(); process.exit(빨강 ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
