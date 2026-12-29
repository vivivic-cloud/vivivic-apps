/* 수입관리 「라트생성」(v1.67.0)을 처음부터 끝까지 — 벤더피아는 전부 가짜, 창고는 읽기만(쓰기는 기억 속). 실제 라트는 안 만듦.
   쓰는 법: PLAYWRIGHT=… CHROME=… S=그림자리/(선택) node 발주역입력/tools/라트생성시험.mjs (저장소 뿌리에서) */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT), 뿌리 = path.resolve(import.meta.dirname, '..', '..');
let 나쁨 = 0; const 재 = (n, ok, x = '') => { if (!ok) 나쁨++; console.log(ok ? '  🟩' : '  🟥', n, typeof x === 'string' ? x : JSON.stringify(x)); };
const b = await chromium.launch({ executablePath: process.env.CHROME, headless: true });
const 코드들 = ['GR_SSB1', 'GR_SSB2', '1-HT14An'], 머 = (표, l) => '<tr>' + l.map((k, i) => `<th data-ig="x:adr:${i}:key:${k}:hdr:1">${k}</th>`).join('') + '</tr>', 몸줄 = l => l.map(x => '<tr role="row">' + x.map(v => `<td>${v}</td>`).join('') + '</tr>').join('');
for (const w of [1280, 375]) {
  console.log(w); const ctx = await b.newContext({ viewport: { width: w, height: 850 }, acceptDownloads: true });
  let 로그인 = true, 끊기 = 0, 번 = 1, 보냄 = []; const Lot = {};
  const 답표 = (f, id, 열, 줄) => `<body><form>${f}</form><table id="${id}">${머(id, 열)}${몸줄(줄)}</table></body>`;
  await ctx.route('**/*', async r => {
    const q = r.request(), u = new URL(q.url()), html = body => r.fulfill({ contentType: 'text/html; charset=utf-8', body }), js = f => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: fs.readFileSync(path.join(뿌리, f)) });
    if (u.host === 'vivivic-cloud.github.io') { const f = path.join(뿌리, decodeURIComponent(u.pathname).replace('/vivivic-apps/', '')); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); }
    if (u.host === 'vendorpia.com') {
      if (/\.js$/.test(u.pathname)) return js('벤더피아연동' + u.pathname);
      if (q.resourceType() === 'document') return html('<!DOCTYPE html><body>벤더피아<script src="/vp-data.js"></script></body>');
      if (!로그인) return html("<html><script>top.location.href = 'https://vendorpia.com/SignIn.aspx'</script></html>");
      const 몸 = new URLSearchParams(q.postData() || ''), 단 = u.searchParams.get('goodsNo');
      if (/goodsLot\.aspx/.test(u.pathname)) return html(`<script>var VP_PAGE_ACCOUNT='177|x'</script><select id="ddlSupplier"><option value="55">E공장2 -HPO</option></select>` + 답표('', 'oGrid', ['goodsNo', 'goodscd', 'supplierNm', 'optionvalue'], 코드들.map((c, i) => [i + 1, c, 'E공장2 -HPO', ''])));
      if (/LotNoCheckingList/.test(u.pathname)) return html(답표('<input id="dcStartDt" name="a"><input id="dcEndDt" name="b"><input id="txtInvoiceNo" name="c"><input type="image" id="btnSearch" name="s">', 'oGrid', ['memo', 'totalQty'], 몸.get('c') ? [[몸.get('c') + '1', 3]] : []));
      if (/goodsLotAddPopup/.test(u.pathname)) {
        if (q.method() === 'POST') { 보냄.push([단, 몸.get('n'), 몸.get('m')]); Lot[몸.get('no')] = { 단, 수: +몸.get('n'), 송: 몸.get('m') }; if (끊기 && --끊기 === 0) { 로그인 = false; return r.abort(); } }
        return html(`<body><form><input type="hidden" name="x$hdMODE" value="NEW"><input id="tbLotNo" name="no" value="L${String(번++).padStart(4, '0')}"><input id="tbSeq" name="n"><input id="tbMemo" name="m"><input type="image" id="btnSave" name="sv"></form></body>`);
      }
      if (/goodsLotPopup/.test(u.pathname)) { const 열 = 몸.get('h'); return html(`<body><form><input id="hdLotNo" name="h"><input type="submit" id="btnLotDetailSearch" name="d"></form><table id="oGrid">${머('', ['lotNo', 'qty', 'memo'])}${몸줄(Object.entries(Lot).filter(([, v]) => v.단 === 단).reverse().map(([n, v]) => [n, v.수.toLocaleString(), v.송]))}</table><table id="dGrid">${머('', ['lotNo', 'seqNo', 'barcode'])}${열 ? 몸줄(Array.from({ length: Lot[열].수 }, (_, i) => [열, String(i + 1).padStart(3, '0'), '177' + 열 + String(i + 1).padStart(3, '0')])) : ''}</table></body>`); }
      return html('');
    }
    return /documents:commit|\/Write\/channel/.test(q.url()) ? r.abort() : r.continue();
  });
  const p = await ctx.newPage(); p.on('pageerror', e => 재('오류', false, String(e).slice(0, 200))); p.on('dialog', d => d.accept());
  await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.documentElement.setAttribute('data-벤더피아연동', '1')));
  await p.goto('https://vivivic-cloud.github.io/vivivic-apps/' + encodeURIComponent('발주역입력') + '/' + encodeURIComponent('수입관리.html') + encodeURI('#HAPPYCO/영림원')); await p.waitForTimeout(8000);
  await p.evaluate(() => { const 줄 = 발줄들('HAPPYCO', 발주틀.HAPPYCO.새), 키 = c => [...줄].find(([, x]) => 발단품(x).includes(c)), 제 = (c, 양, 코드들) => ({ 키: 키(c)[0], 명: 키(c)[1].값[발명], 양, 코드들 });
    window.저장 = {}; const 원 = { ...window.fbRead }; const 곳 = d => d.path || (d._key && d._key.path.toString()) || '';
    window.fbRead = { ...원, setDoc: async (d, v) => { 저장[곳(d)] = v; }, getDoc: async d => { const v = 저장[곳(d)]; return v ? { exists: () => true, data: () => v } : 원.getDoc(d); }, runTransaction: async (db, f) => f({ get: async () => ({ exists: () => true, data: () => ({ 차수: 확정들.HAPPYCO }) }), set: (d, v) => { 확정들.HAPPYCO = v.차수; } }) };
    확정들.HAPPYCO = { '26-98': { 발주일: '2026-12-29', 상차일: '2027-01-28', 틀: 발주틀.HAPPYCO.새, 벤: { 상태: '안됨', 때: 이때() }, 제품: [제('GR_SSB1', 3, ['GR_SSB1'])] }, '26-99': { 발주일: '2026-12-29', 상차일: '2027-01-28', 틀: 발주틀.HAPPYCO.새, 벤: { 상태: '등록됨', 번호: '1', 때: 이때() }, 제품: [제('GR_SSB1', 1200, ['GR_SSB1', 'GR_SSB2']), 제('1-HT14An', 30, ['1-HT14An'])] } }; 그리기(); });
  const 글 = () => p.evaluate(() => ({ 셈: (document.getElementById('발셈') || {}).textContent, 표: [...document.querySelectorAll('.확표 tbody tr')].map(t => t.cells[2].textContent.trim()), 넘: document.documentElement.scrollWidth - innerWidth }));
  const 끝 = () => p.waitForFunction(() => 확정들.HAPPYCO['26-99'].라트 && 확정들.HAPPYCO['26-99'].라트.상태 !== '만드는중', null, { timeout: 60000 });
  재('등록된 발주만 「라트생성」', JSON.stringify((await 글()).표) === '["라트생성",""]', await 글());
  끊기 = 2; await p.click('[data-라트]'); await 끝(); let v = await 글();
  재('중간에 끊김 = 까닭 표시, 다시 누를 수 있음', /라트생성.*로그인/.test(v.표[0]) && 보냄.length === 2, [v, 보냄]);
  로그인 = true; const 받 = p.waitForEvent('download', { timeout: 60000 }); await p.click('[data-라트]'); const d = await 받; v = await 글();
  const 합 = {}; for (const x of Object.values(Lot)) 합[x.단] = (합[x.단] || 0) + x.수;
  재('다시 누름 = 모자란 만큼만, 두 번 안 만듦', JSON.stringify(합) === '{"1":1200,"2":1200,"3":30}' && 보냄.every(x => x[1] <= 999), 보냄);
  재('송장번호 = 매입처번호+오늘+차수 하나', new Set(보냄.map(x => x[2])).size === 1 && /^55\d{8}2$/.test(보냄[0][2]), 보냄[0][2]);
  재('표 = 장수와 엑셀', /^2,430장 엑셀$/.test(v.표[0]) && !v.넘, v); 재('파일 이름', d.suggestedFilename() === 'HPC-26-99차_LOT.xlsx', d.suggestedFilename());
  if (process.env.S) { await d.saveAs(process.env.S + 'lot.xlsx'); await p.locator('.확표').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.S}lot_${w}.png` }); }
  const 다시 = p.waitForEvent('download', { timeout: 30000 }); await p.click('[data-라트엑셀]'); 재('엑셀 다시 받기(벤더피아 안 물음)', !!(await 다시));
  await p.click('[data-확취소="26-99"]'); await p.waitForFunction(() => /초기화/.test(document.getElementById('발셈').textContent), null, { timeout: 20000 }).catch(() => {}); 재('라트가 있으면 확정 취소를 막음', /2,430장.*초기화/.test((await 글()).셈), (await 글()).셈);
  await ctx.close();
}
await b.close(); console.log(나쁨 ? '빨강 ' + 나쁨 : '모두 초록'); process.exit(나쁨 ? 1 : 0);
