/* **입고오류** 화면을 재는 자 (12-29 [새 지시 입고오류]). 벤더피아·창고는 흉내 — 아무것도 안 나간다.
   돌리기: NODE_PATH=<playwright(-core) 있는 node_modules> [VP_EXE=<크로미움>] [그림=<폴더>] node 잰것/입고오류.cjs */
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }
const fs = require('fs'), path = require('path');
const 글 = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
(async () => {
  const b = await pw.chromium.launch(process.env.VP_EXE ? { executablePath: process.env.VP_EXE } : { channel: 'chrome' });
  let 빨강 = 0, 끊김 = false, 저장수 = 0;
  const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; };
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const 오류 = []; p.on('pageerror', (e) => 오류.push(String(e)));
  const 건 = (번호, 상태, 입력) => ({ 번호, 구분: '국내', 상태, 업체: '가업체', 입고일: '8/4', 발주: '77', 단품: [['c' + 번호, '가짜' + 번호]], 명세서: '10개', 벤더: '20개', 이유: '많음', 보정: '없음', 추천: '10개 뺌', 입력 });
  const 목록 = [건(1, '고칠것', [{ 길: '출고', 코드: 'c1', 수량: 10 }]), 건(11, '고칠것', [{ 길: '입고', 코드: 'c1', 수량: 5 }]), 건(2, '고칠것', [{ 길: '출고', 코드: 'c2', 수량: 3 }]), 건(3, '확인', []), 건(4, '고쳐짐', [])];
  const 표들 = { EOutList: [['c2', '3', '[입고오류 2] 8/4']], EWList: [['c1', '9', '[입고오류 1] 딴 건'], ['c1x', '5', '[입고오류 11] 딴 단품']] };
  const 폼칸 = '<select id="ddlWarehouse" name="w"><option value="전체">전체</option><option value="100">0.본사</option></select><select id="ddlStatus" name="s"><option value="">전체</option><option value="1" selected>판매중</option></select><input id="tbGoodsCd" name="g"><input id="dcStartDt" name="a"><input id="dcEndDt" name="z"><select id="ddlRowCnt" name="n"><option>100</option><option>700</option></select>';
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), 길 = decodeURIComponent(u.pathname), 몸 = r.request().postData() || '', 답 = (type, body) => r.fulfill({ contentType: type + '; charset=utf-8', body, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/identitytoolkit/.test(u.hostname)) return 답('application/json', '{"idToken":"t"}');
    if (/firestore/.test(u.hostname)) return 답('application/json', JSON.stringify({ fields: { 자료: { stringValue: JSON.stringify(목록) } } }));
    if (u.hostname === 'vivivic-cloud.github.io' && /\/입고오류\.js$/.test(길)) return 답('text/javascript', 글('입고오류.js'));
    if (u.hostname !== 'vendorpia.com') return r.abort();
    const 목 = 길.match(/(EOutList|EWList)/);
    if (목) {
      if (끊김) return 답('text/html', '<body><form><input id="txtID"></form></body>');
      const 찾 = new URLSearchParams(몸).get('g'), 수 = 목[1] === 'EOutList' ? '출고수량' : '입고수량';
      return 답('text/html', `<body><form>${폼칸}<input type="image" id="btnSearch" name="b"></form>${찾 ? `<table><tr><th>단품코드</th><th>${수}</th><th>비고</th></tr>${표들[목[1]].filter((x) => x[0].includes(찾)).map((x) => '<tr>' + x.map((v) => `<td>${v}</td>`).join('') + '</tr>').join('')}</table>` : ''}</body>`);
    }
    if (/EOutInsert|EWInsert/.test(길)) {
      const q = new URLSearchParams(몸);
      if (q.has('저장')) { 저장수++; 표들.EOutList.push([q.get('g'), q.get('저장'), q.get('memo')]); return 답('text/html', '<body>목록</body>'); }
      return 답('text/html', `<body><form method="post">${폼칸}<input id="qty" name="저장" disabled><input id="memo" name="memo"><input type="submit" id="btnSearch" name="b"></form>${q.has('g') ? '<table><tr id="tr"><td><input type="checkbox" id="chk"></td></tr></table>' : ''}
        <script>document.getElementById('tbGoodsCd').value=${JSON.stringify(q.get('g') || '')};window.조회=${JSON.stringify([q.get('w'), q.get('s')])};
        const 값={goodsCd:${JSON.stringify(q.get('g') || '')},wNm:'0.본사',stockStatus:'양품'};
        window.$find=()=>({get_rows:()=>({get_length:()=>1,get_row:()=>({get_element:()=>document.getElementById('tr'),get_cellByColumnKey:(k)=>({get_text:()=>값[k],set_value:(v)=>{document.getElementById(k==='memo'?'memo':'qty').value=v;}})})})});</script></body>`);
    }
    return 답('text/html', '<body><form id="aspnetForm"><input type="image" id="btnSearch" name="b"></form></body>');
  });
  const 열기 = async () => {
    await p.goto('about:blank');
    await p.goto('https://vendorpia.com/System/Sales/orderMst.aspx#vgErr');
    await p.evaluate(() => { window.VP단품단추 = (이름) => { const b = document.createElement('button'); b.textContent = 이름; return b; }; window.VP단품표끝 = () => true; });
    await p.addStyleTag({ content: 글('login.css') + 글('search.css') });
    await p.addScriptTag({ content: 글('vp-data.js') });
    await p.addScriptTag({ content: 글('search.js') });
    await p.waitForSelector('.vp-table td');
  };
  const 단추 = () => p.$$eval('.vp-오류보기 button', (l) => l.map((x) => x.textContent).join('|')), 고침 = () => p.$$eval('.vp-고침', (l) => l.map((x) => x.textContent).join('|')), 알림 = () => p.textContent('.vp-note');
  await 열기();
  await p.waitForFunction(() => document.querySelectorAll('.vp-고침').length === 2 && /고칠 것 2/.test(document.querySelector('.vp-오류보기').textContent));
  재(await 단추() === '고칠 것 2|확인할 것 1|이미 고쳐진 것 2', '벤더피아에 이미 넣은 건은 「이미 고쳐진 것」 으로: ' + await 단추());
  재(await 고침() === '예외출고 c1 10개|예외입고 c1 5개', '번호·단품이 다른 비고는 안 섞인다(1 과 11): ' + await 고침());
  if (process.env.그림) await p.screenshot({ path: path.join(process.env.그림, '입고오류.png') });
  await p.click('.vp-고침 >> nth=0');
  await p.waitForFunction(() => /저장/.test(document.querySelector('.vp-note').textContent));
  const f = p.frames().find((x) => /EOutInsert/.test(x.url()));
  재(await f.evaluate(() => [window.조회.join(), document.getElementById('qty').value, document.getElementById('memo').value, document.getElementById('chk').checked].join('|')) === '100,|10|[입고오류 1] 8/4 입고 바로잡음|true', '0.본사·전체로 조회해 수량·비고·체크를 채운다');
  재(저장수 === 0, '저장은 저절로 안 누른다');
  await f.evaluate(() => { document.getElementById('qty').disabled = false; document.forms[0].submit(); });
  await p.waitForSelector('.vp-고침틀', { state: 'detached' });
  재(await 알림() === 'c1 예외출고 10개가 들어갔습니다.' && await 단추() === '고칠 것 1|확인할 것 1|이미 고쳐진 것 3', '저장 뒤 목록에서 확인하고 옮긴다: ' + await 알림());
  끊김 = true;
  await 열기();
  await p.waitForFunction(() => /확인하지 못했습니다/.test(document.querySelector('.vp-note').textContent));
  await p.waitForTimeout(300);
  재(await 고침() === '', '벤더피아를 못 읽으면 수정요청 단추가 없다');
  재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
  await b.close();
  console.log(빨강 ? `\n빨강 ${빨강}` : '\n모두 초록');
  process.exit(빨강 ? 1 : 0);
})();
