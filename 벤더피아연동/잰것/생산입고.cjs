/* **생산입고** 「최근 3개월만 먼저 · 나머지는 눌러서」 · 「입력폼 업데이트」 를 누를 때만 발주가능을 새로 읽는지 재는 자 (12-26). 벤더피아·창고는 흉내, 자료는 가짜.
   돌리기: NODE_PATH=<node_modules> [VP_EXE=<크로미움>] [그림=<폴더>] node 잰것/생산입고.cjs */
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }
const fs = require('fs'), path = require('path');
const 글 = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
/* 틀(발주가능다리.html)의 창고 흉내 — c1 = 부속 모두 완료, c2 = 하나 대기. 결과 문서·로그인은 틀 localStorage 에 */
const 가짜창고 = `const D={erp_items:[{code:'b1',asset:'반제품',status:'완료'},{code:'b2',asset:'반제품',status:'대기'}],erp_materials:[{code:'m1',status:'완료'}],erp_boms:[{pcode:'C1',status:'완료',rows:[{ccode:'b1'},{ccode:'m1'}]},{pcode:'c2',status:'완료',rows:[{ccode:'b1'},{ccode:'b2'}]}]};
window.__읽기=0;const 폼=()=>localStorage.getItem('로그인')?{uid:'u'}:null,본=[];
export const initializeApp=(c,n)=>({n}),getAuth=a=>({currentUser:a.n?폼():{isAnonymous:true},authStateReady:async()=>{}}),signInAnonymously=async()=>{},onAuthStateChanged=(a,f)=>setTimeout(()=>f(a.currentUser),20);
export const getFirestore=a=>a,doc=()=>0,collection=(d,k)=>k,serverTimestamp=()=>'2026-12-26T10:05:00';
const 장=()=>{const v=JSON.parse(localStorage.getItem('결과')||'null');return{exists:()=>!!v,data:()=>v&&{...v,시각:v.시각&&{toDate:()=>new Date(v.시각)}}}};
export const onSnapshot=(r,f)=>{본.push(f);setTimeout(()=>f(장()),20);return()=>{}};
export const getDocsFromServer=async k=>{window.__읽기+=D[k].length;if(localStorage.getItem('탈')===k)throw Error('끊김');return{docs:D[k].map((x,i)=>({id:''+i,data:()=>x}))}};
export const runTransaction=async(d,일)=>{let v=null;const 답=await 일({get:async()=>장(),set:(r,x,o)=>{v=o?{...JSON.parse(localStorage.getItem('결과')||'{}'),...x}:x}});if(v){localStorage.setItem('결과',JSON.stringify(v));본.forEach(f=>f(장()))}return 답};`;
(async () => {
  const b = await pw.chromium.launch(process.env.VP_EXE ? { executablePath: process.env.VP_EXE } : { channel: 'chrome' });
  let 빨강 = 0;
  const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; };
  const p = await b.newPage({ viewport: { width: 1280, height: 700 } });
  await p.clock.install({ time: new Date('2026-12-26T10:00:00') });
  const 오류 = [], 물음 = [];
  let 막힘 = false;
  p.on('pageerror', (e) => 오류.push(String(e)));
  const 머리 = ['창고번호', '구매사명', '단품코드', '단품명', '입고일자', '입고수량'];
  const 모두 = [['1', '가가구', 'c1', '가짜1', '2026-12-22', '55'], ['2', '가가구', 'c1', '가짜1', '2026-12-02', '5'], ['3', '가가구', 'c2', '가짜2', '2026-10-01', '1,000'],
    ['4', '가가구', 'c2', '가짜2', '2026-09-30', '7'], ['5', '나공장', 'c3', '가짜3', '2026-03-05', '9']];
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), 답 = (body) => r.fulfill({ contentType: 'text/html; charset=utf-8', body });
    if (u.hostname === 'www.gstatic.com') return r.fulfill({ contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: 가짜창고 });
    if (u.hostname === 'vivivic-cloud.github.io') { const f = path.join(__dirname, '../..', decodeURIComponent(u.pathname).replace('/vivivic-apps/', '')); return r.fulfill({ contentType: f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8', body: fs.readFileSync(f) }); }
    if (u.hostname !== 'vendorpia.com') return r.abort();
    if (!/POWList/i.test(u.pathname)) return 답('<body><form id="aspnetForm"><input type="image" id="btnSearch" name="b"></form></body>');
    const 폼 = '<input name="c$dcStartDt"><input name="c$dcEndDt"><select name="c$ddlRowCnt"><option>100</option><option>700</option></select><input type="image" id="btnSearch" name="c$btnSearch">';
    if (r.request().method() !== 'POST') return 답(`<body><form>${폼}</form></body>`);
    const 몸 = r.request().postData(), 날 = (k) => (몸.match(new RegExp(k + '"\\r\\n\\r\\n([\\d-]+)')) || [])[1], 부터 = 날('dcStartDt'), 까지 = 날('dcEndDt');
    물음.push(부터 + '~' + 까지);
    if (막힘) return 답('<body><form><input type="password"></form></body>');
    const 몫 = 모두.filter((x) => x[4] >= 부터 && x[4] <= 까지);
    return 답(`<body><form>${폼}</form>총 ${몫.length}건<div id="oGrid"><table><tr>${머리.map((h) => `<th class="igg_HeaderCaption">${h}</th>`).join('')}</tr>${몫.map((x) => '<tr>' + x.map((v) => `<td>${v}</td>`).join('') + '</tr>').join('')}</table></div></body>`);
  });
  const 열기 = async (저장) => {
    물음.length = 0;
    await p.goto('about:blank');
    await p.goto('https://vendorpia.com/System/Sales/orderMst.aspx#vgProd');
    if (저장 !== undefined) await p.evaluate((d) => (d ? localStorage.setItem('vp생산입고', JSON.stringify(d)) : localStorage.removeItem('vp생산입고')), 저장);
    await p.evaluate(() => { window.VP저장 = { get: async () => ({}), set: async () => {}, remove: async () => {} }; });
    await p.addStyleTag({ content: 글('login.css') + 글('search.css') });
    await p.addScriptTag({ content: 글('vp-data.js') });
    await p.addScriptTag({ content: 글('생산입고.js') });
    await p.waitForSelector('.vp-table tbody tr', { timeout: 5000 }).catch(async (e) => { console.log('  안 뜸: ' + await p.textContent('.vp-note') + ' ' + 물음 + ' ' + 오류); throw e; });
  };
  const 표 = () => p.$$eval('.vp-table tbody tr:not([hidden])', (l) => l.map((t) => [...t.cells].slice(0, 3).map((c) => c.textContent).join('|')).join('/'));
  const 달들 = () => p.$$eval('select.vp-월고름:not(.vp-업체고름) option', (l) => l.map((x) => x.textContent).join());
  const 셋 = '2026-10|가짜2|1,000/2026-12|가짜1|60', 다 = '2026-03|가짜3|9/2026-09|가짜2|7/' + 셋;

  console.log('\n■ 저장본 없음');
  await 열기(null);
  재(물음.join() === '2026-10-01~2026-12-26', '처음 = 이번 달과 앞 두 달만 받는다: ' + 물음);
  재(await 표() === 셋 && await 달들() === '전체,2026-10,2026-11,2026-12', '표·달 고르기도 석 달: ' + await 표());
  if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '생산입고3개월.png') });
  막힘 = true; await p.click('.vp-이전내역');
  await p.waitForFunction(() => /불러오지 못했습니다/.test(document.querySelector('.vp-note').textContent));
  재(await 표() === 셋 && await p.isVisible('.vp-이전내역'), '이전 내역을 못 받아도 표는 그대로, 다시 누를 수 있다');
  막힘 = false; 물음.length = 0;
  await p.selectOption('select.vp-월고름:not(.vp-업체고름)', '2026-12');
  await p.click('.vp-이전내역');
  await p.waitForFunction(() => document.querySelectorAll('.vp-table tbody tr').length === 4);
  재(물음.join() === '2026-01-01~2026-09-30', '나머지만 받는다: ' + 물음);
  재(await 표() === '2026-12|가짜1|60', '고르던 달 그대로');
  await p.selectOption('select.vp-월고름:not(.vp-업체고름)', '');
  재(await 표() === 다 && !(await p.isVisible('.vp-이전내역')), '전체 = 올해 다: ' + await 표());

  console.log('\n■ 다시 열기 (저장본 = 올해 다)');
  await 열기();
  재(물음.join() === '2026-12-20~2026-12-26' && await 표() === 셋, '최근 7일만 받고 석 달만 보인다: ' + 물음);
  물음.length = 0; await p.click('.vp-이전내역');
  await p.waitForFunction(() => document.querySelectorAll('.vp-table tbody tr').length === 4);
  재(!물음.length && await 표() === 다, '이전 내역은 저장본에서 바로(벤더피아 요청 0)');

  console.log('\n■ 저장본이 석 달치일 때 · 옛 저장본(부터 없음)');
  const 저장줄 = 모두.map((x) => [x[0], x[4], x[3], x[2], x[5], x[1]]);
  await 열기({ v: 1, 첫날: '2026-01-01', 부터: '2026-10-01', 끝: '2026-12-25', 줄: 저장줄.slice(0, 3) });
  물음.length = 0; await p.click('.vp-이전내역');
  await p.waitForFunction(() => document.querySelectorAll('.vp-table tbody tr').length === 4);
  재(물음.join() === '2026-01-01~2026-09-30' && await 표() === 다, '석 달치 저장본이면 빈 앞달을 받아 채운다: ' + 물음);
  await 열기({ v: 1, 첫날: '2026-01-01', 끝: '2026-12-25', 줄: 저장줄 });
  물음.length = 0; await p.click('.vp-이전내역');
  await p.waitForFunction(() => document.querySelectorAll('.vp-table tbody tr').length === 4);
  재(!물음.length && await 표() === 다, '옛 저장본 = 올해 다 있는 것으로 본다');

  console.log('\n■ 발주가능 = 「입력폼 업데이트」 를 누를 때만 새로 읽음');
  const 틀 = () => p.frames().find((f) => f.url().includes('github.io')), 발주 = () => p.$$eval('.vp-table tbody tr', (l) => l.filter((t) => t.querySelector('.vp-발주가능')).map((t) => t.cells[1].textContent).join());
  const 틀글 = async (꼴) => { await 틀().waitForFunction((x) => new RegExp(x).test(document.querySelector('.폼업뎃 span')?.textContent || ''), 꼴, { polling: 50 }); return 틀().textContent('.폼업뎃 span'); };
  await 틀글('아직'); 재(await 발주() === '' && await 틀().isVisible('#go') && !(await 틀().isVisible('.폼업뎃 button')), '로그인 전 = 「로그인 이어받기」 만');
  await 틀().evaluate(() => localStorage.setItem('로그인', '1'));
  await 열기(); await 틀글('아직'); 재(!(await 틀().isVisible('#go')) && await 틀().evaluate(() => window.__읽기) === 0, '로그인 있음 = 업데이트 단추만, 연 것만으로는 읽기 0');
  await 틀().click('.폼업뎃 button'); await 틀글('상태$'); await p.waitForSelector('.vp-발주가능');
  재(await 발주() === '가짜1' && await 틀().evaluate(() => window.__읽기) === 5, '누르면 새로 읽고 부속이 다 된 단품에만 발주가능');
  if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '생산입고업데이트.png') });
  await 틀().evaluate(() => localStorage.setItem('탈', 'erp_materials')); await 틀().click('.폼업뎃 button'); await 틀글('못했습니다'); 재(await 발주() === '가짜1', '읽다 실패해도 발주가능 그대로');
  await 틀().evaluate(() => localStorage.removeItem('로그인')); await 열기(); await 틀글('상태$'); await p.waitForSelector('.vp-발주가능');
  재(await 발주() === '가짜1' && await 틀().evaluate(() => window.__읽기) === 0, '다시 열면(로그인 없어도) 마지막 결과와 시각: ' + await 틀글('상태$'));
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})();
