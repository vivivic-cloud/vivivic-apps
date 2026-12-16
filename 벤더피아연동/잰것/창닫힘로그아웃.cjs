/* 12-16 [창닫힘로그아웃] 0.35.49 — 우리 창이 모두 닫히면 벤더피아 LogOut.aspx. 틀은 단품다리.cjs 와 같음(진짜 확장 + 가짜 벤더피아).
   쓰는 법(맥): NODE_PATH=<playwright-core 깐 곳> VP_EXE=<Chromium> node 잰것/창닫힘로그아웃.cjs */
const { chromium } = require(process.env.NODE_PATH ? 'playwright-core' : 'playwright');
const fs = require('fs'), os = require('os'), path = require('path'), https = require('https'), { execSync } = require('child_process');
const 확장 = path.join(__dirname, '..'), 저장소 = path.join(확장, '..');
const EXE = process.env.VP_EXE || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p));
let 초록 = 0, 빨강 = 0;
const 맞나 = (이름, 참, 덧 = '') => { console.log((참 ? '  🟩 ' : '  🟥 ') + 이름 + (덧 ? '  ' + 덧 : '')); 참 ? 초록++ : 빨강++; };

let 로그인됨 = false, POST수 = 0, 끊음 = 0;
const 로그인쪽 = `<html><body><form id="frmSign"><input id="txtID"><input id="txtPWD" type="password"></form></body></html>`;
const 메인쪽 = `<html><body><a href="#">배송관리</a></body></html>`;
const 단품폼 = `<html><body><form method="post"><input type="hidden" name="__VIEWSTATE" value="x">
<select name="ddlRowCnt" id="ddlRowCnt"><option value="20">20</option><option value="700">700</option></select>
<input name="dcStartDt" id="dcStartDt" value="2026-01-01"><input name="dcEndDt" id="dcEndDt" value="2026-11-16">
<select name="ddlStatus" id="ddlStatus"><option value="전체">전체</option><option value="1">판매중</option></select>
<input type="image" name="btnSearch" id="btnSearch"></form></body></html>`;
const 단품표 = `<html><body><form method="post"><input type="hidden" name="__VIEWSTATE" value="y"></form><div>총 4 건</div>
<table><tr><th>No</th><th>단품코드</th><th>단품명</th><th>매입처명</th><th>판매상태</th></tr>
<tr><td>1</td><td>zz-01</td><td>가나 서랍장 중지품</td><td>에이</td><td>중지</td></tr>
<tr><td>2</td><td>ab-02</td><td>킨포크 1200 상부장 W</td><td>비</td><td>판매중</td></tr>
<tr><td>3</td><td>ab-01</td><td>가나 서랍장</td><td>씨</td><td>판매중</td></tr>
<tr><td>4</td><td>ab-01</td><td>가나 서랍장</td><td>디</td><td>판매중</td></tr></table></body></html>`;

(async () => {
  const d0 = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-cert-'));
  execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${d0}/k.pem -out ${d0}/c.pem -days 2 -subj "/CN=vendorpia.com" 2>/dev/null`);
  const 서버 = https.createServer({ key: fs.readFileSync(d0 + '/k.pem'), cert: fs.readFileSync(d0 + '/c.pem') }, (q, r) => {
    r.setHeader('content-type', 'text/html; charset=utf-8');
    const u = q.url.split('?')[0];
    if (u === '/LogOut.aspx') { 끊음++; 로그인됨 = false; }
    if (!로그인됨) return r.end(로그인쪽);
    if (u === '/System/Master/goods.aspx') {
      if (q.method === 'POST') { POST수++; let b = ''; q.on('data', (c) => b += c); q.on('end', () => r.end(단품표)); return; }
      return r.end(단품폼);
    }
    return r.end(메인쪽);
  }).listen(8443);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-ext-'));
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: EXE, headless: false, ignoreDefaultArgs: ['--disable-extensions'], ignoreHTTPSErrors: true,
    args: ['--headless=new', '--no-sandbox', '--ignore-certificate-errors', '--host-resolver-rules=MAP vendorpia.com 127.0.0.1:8443, MAP www.vendorpia.com 127.0.0.1:8443',
      '--disable-extensions-except=' + 확장, '--load-extension=' + 확장] });
  let sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const 열린창 = [];
  ctx.on('page', (p) => 열린창.push(p.url()));
  await ctx.route('**://vivivic-cloud.github.io/**', async (r) => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname);
    if (p === '/vivivic-apps/발주역입력/시험.html' || p === '/vivivic-apps/납품내역/시험.html')
      return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><meta charset="utf-8"><title>t</title><p>시험</p>' });
    const 자리 = path.join(저장소, p.replace(/^\/vivivic-apps\//, ''));
    if (p.startsWith('/vivivic-apps/') && fs.existsSync(자리) && fs.statSync(자리).isFile())
      return r.fulfill({ status: 200, contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript', body: fs.readFileSync(자리) });
    return r.fulfill({ status: 404, body: 'x' });
  });
  const 깃 = 'https://vivivic-cloud.github.io/vivivic-apps/발주역입력/시험.html', 쉼 = (ms) => new Promise((r) => setTimeout(r, ms));
  const 열기 = async (u) => { const p = await ctx.newPage(); await p.goto(u); return p; };
  const 로그인 = async () => { 로그인됨 = true; 끊음 = 0; await sw.evaluate(() => chrome.storage.local.set({ vpWho: { id: 'hong1', at: 1 } })); };
  const 누구 = () => sw.evaluate(() => chrome.storage.local.get('vpWho').then((x) => !!x.vpWho));
  await 로그인();
  let a = await 열기(깃), b = await 열기('https://vendorpia.com/index.aspx');
  await b.reload(); await b.goto('https://vendorpia.com/a.aspx'); await 쉼(700); 맞나('새로고침·이동 = 그대로', 끊음 === 0);
  await b.close(); await 쉼(700); 맞나('벤더피아 창만 닫음(발주역입력 남음) = 그대로', 끊음 === 0 && 로그인됨);
  const 답 = await a.evaluate(() => new Promise((f) => { addEventListener('message', (e) => { if (e.data && e.data.__vp === '단품목록답') f(e.data.답); }); postMessage({ __vp: '단품목록', 표: '1' }, location.origin); }));
  맞나('답에 벤더피아 아이디', 답.로그인 === true && 답.아이디 === 'hong1', JSON.stringify(답).slice(0, 90));
  b = await 열기('https://vendorpia.com/index.aspx'); await a.close(); await 쉼(700); 맞나('발주역입력만 닫음(벤더피아 남음) = 그대로', 끊음 === 0);
  await b.close(); await 쉼(1200); 맞나('모두 닫음 = 로그아웃 한 번', 끊음 === 1 && !로그인됨 && !(await 누구()), '끊음 ' + 끊음);
  b = await ctx.newPage(); await b.close(); await 쉼(700); 맞나('그 뒤 다른 탭 닫아도 다시 안 부름', 끊음 === 1);
  await 로그인(); await sw.evaluate(() => chrome.runtime.onStartup.dispatch()); await 쉼(1000); 맞나('크롬 켤 때 = 로그아웃', 끊음 === 1 && !로그인됨);
  console.log(`\n초록 ${초록} · 빨강 ${빨강}`);
  await ctx.close(); 서버.close(); process.exit(빨강 ? 1 : 0);
})().catch((e) => { console.error('터짐', e); process.exit(2); });
