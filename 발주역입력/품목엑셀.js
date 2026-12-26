/* 품목엑셀.js v2 (12-22) — 영림원품목등록 「엑셀 내려받기 · 엑셀 올리기 · 구글 시트」
   v2: 사장님 「스프레드시트링크로 주면 안될까」 — 「구글 시트」 = 같은 양식을 누른 사람 구글 드라이브에 시트로 만들고(본인만 봄) 링크를 줌 · 「가져오기」 = 그 시트를 그대로 읽어 엑셀 올리기와 같은 길.
       구글 허락 = 동영상업로드와 같은 클라이언트 · drive.file(이 프로그램이 만든 파일만) · 시트 주소는 저장 안 함(드라이브에서 표시 `appProperties` 로 찾음)
   사장님 「품목등록 업로드에 입력하는 내용을 엑셀에서 가볍게 입력하고 등록 흐름에 맞게 한품목당 한줄 입력으로 끝낼 수 … 테스트 서버용의 등록전 모든 제품을 스프레드시트로 다운받고
   동일 양식으로 업로드시 … 업로드로 품목등록업로드에 나타난 제품 테스트서버용에도 연결되어 체크표시」 · 「자동입력되는 부분은 자동 입력 상황에 맞는 표기과 각 입력별 선택목록 모두」 · 「비워두는 칸은 양식에 안나오게」
   등록 전 = 품목등록test서버용 줄 중 제품 품번에 입력폼 품목 문서(대기·진행중·완료)가 없는 제품(조혼생산제품정보 줄 뺌).
   칸 상태(자동·고정·넣을 칸·안 쓰는 칸) = 화면 표를 그 제품들로 한 번 그려서(붙이지 않음) td 에서 읽음 → 화면 규칙이 바뀌면 저절로 따라감.
   올리기 = 숨긴 시트 `_원본`(내려받을 때 글자)과 다른 칸만 넣음 · 빈칸 = 그대로 둠(지우지 않음) · 줄 짝 = 행 번호 + 모품목(품번은 비거나 겹칠 수 있음) · 저장은 화면과 같은 `바꿈`·`단품고.쓰기`.
   뺀 칸 = 품목설명 · 기본구매처(반제품 = 손으로 넣은 적 없음, 제품 = 자동) · 영림원 나머지 열. 시험 = node tools/품목엑셀시험.mjs */
(function(뿌리){
  const 표식 = '품목엑셀v1', 자앞 = '자동 · ', 고앞 = '자동고정 · ', 빠름 = new Set(['공정흐름','색상','품목대분류','품목중분류','품목소분류']), 자재 = ['합판코드','필름코드'];
  const 글 = v => String(v ?? '').trim();
  /* [묶음, 머리, 너비, 목록 열쇠, 목록 밖도 받음] — 등록 흐름 차례 */
  const 칸들 = [['줄','행',6],['줄','제품 품번',16],['줄','품번',20],['줄','품명',54],['줄','규격',16],['올리기','올리기',8,'올'],
    ['품목등록업로드','부속명',14,'부'],['품목등록업로드','색상',12,'색'],['품목등록업로드','품목대분류',16,'대',1],['품목등록업로드','품목중분류',20,'중',1],['품목등록업로드','품목소분류',24,'소',1],
    ['BOM등록업로드','합판코드',30,'합'],['BOM등록업로드','보드두께',12],['BOM등록업로드','필름코드',30,'필'],['BOM등록업로드','엣지두께',12],['BOM등록업로드','투입수량',12],
    ['품목별공정흐름','공정흐름',26,'공'],['소요자재','엣지W',10,'엣'],['소요자재','엣지D',10,'엣'],['소요자재','결보호',10,'결'],['외주계약','보링수량',12,'보',1],['외주계약','경첩보링수량',14]];
  const 머리 = 칸들.map(c => c[1]), 참고 = 5, 숫칸 = new Set(['보드두께','엣지두께','투입수량','보링수량','경첩보링수량']);
  const 열글 = i => { let s = ''; for(i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };

  /* 올린 표에서 고친 칸만 — 줄 = 2차원 글자, 원 = _원본 2차원 글자([행, 칸…]) → { 고침:[{행,제품,품번,품명,칸,v}], 못:[…까닭] } */
  function 고친칸(줄, 원){
    const hi = 줄.findIndex(r => 머리.every(h => h === '경첩보링수량' || r.some(x => 글(x) === h))); if(hi < 0) throw new Error('머리 칸이 내려받은 양식과 다름');
    const 자 = 머리.map(h => 줄[hi].findIndex(x => 글(x) === h)), 옛 = new Map(원.map(r => [글(r[0]), r])), 고침 = [], 못 = [], 본 = new Set();
    for(const r of 줄.slice(hi + 1)){ if(!r.some(x => 글(x))) continue; const z = 자.map(i => 글(r[i])), 행 = z[0], o = 옛.get(행), 이 = { 행, 제품:z[1], 품번:z[2], 품명:z[3] };
      if(!o || 글(o[1]) !== z[1]){ 못.push({ ...이, 칸:'', v:'', 왜:'내려받은 줄이 아님' }); continue; }
      if(본.has(행)){ 못.push({ ...이, 칸:'', v:'', 왜:'같은 줄이 두 번 있음' }); continue; } 본.add(행);
      for(let i = 참고; i < 머리.length; i++) if(z[i] && z[i] !== 글(o[i]) && !z[i].startsWith(자앞) && !z[i].startsWith(고앞)) 고침.push({ ...이, 품번:글(o[2]), 품명:글(o[3]), 칸:머리[i], v:z[i] }); }
    return { 고침, 못 }; }

  /* xlsx 글 — 선택목록(dataValidation)·칸 색은 SheetJS 무료판이 못 써서 시트 글을 직접 씀 · zip 은 SheetJS CFB */
  const 탈 = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const 칸글 = (r, i, v, s = 0) => { const a = `r="${열글(i)}${r}" s="${s}"`; v = v == null ? '' : v; return v === '' ? `<c ${a}/>` : (typeof v === 'number' || (/^\d{1,9}(\.\d{1,6})?$/.test(v) && String(Number(v)) === v)) ? `<c ${a}><v>${v}</v></c>` : `<c ${a} t="inlineStr"><is><t xml:space="preserve">${탈(v)}</t></is></c>`; };
  const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', 앞 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', 맨시트 = 줄 => `${앞}<worksheet ${NS}><sheetData>${줄.map((r, n) => `<row r="${n+1}">${r.map((v, i) => 칸글(n + 1, i, v)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const 꼴 = { 맨:0, 머리:1, 빈:2, 꼭:3, 자:4, 없:5, 손:6, 참:7, 제:8, 안:9 };
  function 꼴글(){ const 색 = ['FFFFF59D','FFEDEDEA','FFBDBDBD','FFE3F2FD','FFDDE3EA'], f = (fo, fi, 덧 = '') => `<xf numFmtId="0" fontId="${fo}" fillId="${fi}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"${덧 ? ' applyAlignment="1">' + 덧 + '</xf>' : '/>'}`;
    return `${앞}<styleSheet ${NS}><fonts count="4"><font><sz val="11"/><name val="맑은 고딕"/></font><font><b/><sz val="11"/><name val="맑은 고딕"/></font><font><sz val="11"/><color rgb="FF757575"/><name val="맑은 고딕"/></font><font><sz val="11"/><color rgb="FF1565C0"/><name val="맑은 고딕"/></font></fonts>`
      + `<fills count="${색.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${색.map(c => `<fill><patternFill patternType="solid"><fgColor rgb="${c}"/></patternFill></fill>`).join('')}</fills>`
      + `<borders count="2"><border/><border>${['left','right','top','bottom'].map(s => `<${s} style="thin"><color rgb="FFD0D0CC"/></${s}>`).join('')}</border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
      + `<cellXfs count="10"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${f(1, 6, '<alignment horizontal="center" vertical="center"/>')}${f(0, 0)}${f(0, 2)}${f(2, 3)}${f(0, 4)}${f(3, 0)}${f(0, 0)}${f(1, 5)}${f(0, 0, '<alignment vertical="center" wrapText="1"/>')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`; }
  const 안내 = '노랑 = 넣어야 할 칸 · 흰 칸 = 넣어도 되는 칸 · 「자동 · 값」 = 그대로 두면 이 값이 저절로 들어감(다르게 하려면 덮어 쓰기) · 「자동고정 · 값」 = 여기서 못 바꿈 · 짙은 회색 = 지금 공정흐름에서는 안 쓰는 칸 · 파란 글자 = 이미 넣은 값\n'
    + '고친 칸이 있는 제품만 올라갑니다. 고칠 것이 없는 제품을 올리려면 제품 줄 「올리기」에 O. 칸을 지워도 이미 넣은 값은 지워지지 않습니다. 행(숨김)·제품 품번 칸은 고치지 마십시오.';
  /* 못 바꾸는 칸(자동고정)은 선택목록에서 뺌 — 구글 시트가 목록 밖 값마다 빨간 세모를 다는 것 막음 */
  function 칸범위(줄, i, 첫){ const 밖 = [], L = 열글(i); let 시 = -1; for(let m = 0; m <= 줄.length; m++){ const 됨 = m < 줄.length && !String(줄[m].v[i]).startsWith(고앞); if(됨 && 시 < 0) 시 = m; if(!됨 && 시 >= 0){ 밖.push(`${L}${첫 + 시}:${L}${첫 + m - 1}`); 시 = -1; } } return 밖; }
  /* 줄 = [{v:[글자…], s:[꼴…], 제:bool, 보:[보링 후보]}] · 목록 = {열쇠:[글자…]} */
  function 엑셀글(줄, 목록, 시트){
    if(시트) 목록 = Object.fromEntries(Object.entries(목록).map(([k, a]) => [k, a.concat([...new Set(칸들.flatMap((c, i) => c[3] === k ? 줄.map(z => z.v[i]).filter(v => v.startsWith(자앞)) : []))])]));   /* 구글 시트 = 「자동 · 값」도 목록 끝에(올릴 때는 안 씀) */
    const 첫 = 4, 끝 = 첫 + 줄.length - 1, n = 머리.length, 키 = Object.keys(목록), 길 = Math.max(1, ...키.map(k => 목록[k].length)), 검 = [];
    칸들.forEach((c, i) => { const k = c[3]; if(!k || k === '보') return; const j = 키.indexOf(k); if(j < 0 || !목록[k].length) return;
      for(let 곳 = 칸범위(줄, i, 첫); 곳.length; 곳 = 곳.slice(200)) 검.push(`<dataValidation type="list" allowBlank="1" showErrorMessage="1"${c[4] ? ' errorStyle="warning"' : ''} errorTitle="${탈(c[1])}" error="${c[4] ? '선택목록에 없는 새 이름입니다. 그대로 넣겠습니까?' : '선택목록에서 고르십시오.'}" sqref="${곳.slice(0, 200).join(' ')}"><formula1>'선택목록'!$${열글(j)}$2:$${열글(j)}$${목록[k].length + 1}</formula1></dataValidation>`); });
    const bi = 칸들.findIndex(c => c[3] === '보'); 줄.forEach((z, m) => { let t = (z.보 || []).join(','); const 자 = z.v[bi]; if(/^[\d.,]+$/.test(t) && 시트 && 자.startsWith(자앞)) t += ',' + 자; if(/^[\d.,]+(,자동 · [\d.]+)?$/.test(t) && t.length < 250) 검.push(`<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorStyle="warning" errorTitle="보링수량" error="선택목록에 없는 값입니다. 그대로 넣겠습니까?" sqref="${열글(bi)}${첫 + m}"><formula1>"${t}"</formula1></dataValidation>`); });
    const 합 = [`A1:${열글(n - 1)}1`]; for(let i = 0, j; i < n; i = j){ for(j = i + 1; j < n && 칸들[j][0] === 칸들[i][0]; j++); if(j - i > 1) 합.push(`${열글(i)}2:${열글(j - 1)}2`); }
    const 본 = `${앞}<worksheet ${NS}><sheetViews><sheetView workbookViewId="0" tabSelected="1"><pane xSplit="4" ySplit="3" topLeftCell="E4" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>${칸들.map((c, i) => `<col min="${i+1}" max="${i+1}" width="${c[2]}" customWidth="1"${i ? '' : ' hidden="1"'}/>`).join('')}</cols><sheetData>`
      + `<row r="1" ht="52" customHeight="1">${칸글(1, 0, 안내, 꼴.안)}</row>`
      + `<row r="2">${칸들.map((c, i) => 칸글(2, i, i && 칸들[i - 1][0] === c[0] ? '' : c[0], 꼴.머리)).join('')}</row><row r="3">${머리.map((h, i) => 칸글(3, i, h, 꼴.머리)).join('')}</row>`
      + 줄.map((z, m) => `<row r="${첫 + m}">${z.v.map((v, i) => 칸글(첫 + m, i, v, z.s[i])).join('')}</row>`).join('')
      + `</sheetData><autoFilter ref="A3:${열글(n - 1)}${끝}"/><mergeCells count="${합.length}">${합.map(r => `<mergeCell ref="${r}"/>`).join('')}</mergeCells>${검.length ? `<dataValidations count="${검.length}">${검.join('')}</dataValidations>` : ''}</worksheet>`;
    const 이 = { 올:'올리기', 부:'부속명', 색:'색상', 대:'품목대분류', 중:'품목중분류', 소:'품목소분류', 합:'합판코드', 필:'필름코드', 공:'공정흐름', 엣:'엣지W · 엣지D', 결:'결보호' };
    const 목 = [키.map(k => 이[k] || k)]; for(let r = 0; r < 길; r++) 목.push(키.map(k => 목록[k][r] ?? ''));
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
    return { '[Content_Types].xml':`${앞}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${[1,2,3].map(i => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
      '_rels/.rels':`${앞}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      'xl/workbook.xml':`${앞}<workbook ${NS} xmlns:r="${R}"><sheets><sheet name="품목등록" sheetId="1" r:id="rId1"/><sheet name="선택목록" sheetId="2" r:id="rId2"/><sheet name="_원본" sheetId="3" state="hidden" r:id="rId3"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'품목등록'!$A$3:$${열글(n - 1)}$${끝}</definedName></definedNames></workbook>`,
      'xl/_rels/workbook.xml.rels':`${앞}<Relationships xmlns="${P}relationships">${[1,2,3].map(i => `<Relationship Id="rId${i}" Type="${R}/worksheet" Target="worksheets/sheet${i}.xml"/>`).join('')}<Relationship Id="rId4" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
      'xl/styles.xml':꼴글(), 'xl/worksheets/sheet1.xml':본, 'xl/worksheets/sheet2.xml':맨시트(목), 'xl/worksheets/sheet3.xml':맨시트([[표식]].concat(줄.map(z => z.v))) }; }
  function 엑셀묶기(X, 파일){ const c = X.CFB.utils.cfb_new({ root:'R' }); for(const [k, v] of Object.entries(파일)) X.CFB.utils.cfb_add(c, '/' + k, new TextEncoder().encode(v)); X.CFB.utils.cfb_del(c, '/\u0001Sh33tJ5'); return new Uint8Array(X.CFB.write(c, { fileType:'zip', type:'array', compression:true })); }
  function 엑셀읽기(X, 바이트){ const wb = X.read(바이트, { type:'array' }), 표 = n => wb.Sheets[n] ? X.utils.sheet_to_json(wb.Sheets[n], { header:1, raw:true, defval:'', blankrows:true }) : null, 원 = 표('_원본'), 본 = 표('품목등록');
    if(!원 || !본 || 글((원[0] || [])[0]) !== 표식) throw new Error('「엑셀 내려받기」로 받은 양식이 아님'); return 고친칸(본, 원.slice(1)); }

  뿌리.품목엑셀 = { 머리, 고친칸, 엑셀글, 엑셀묶기, 엑셀읽기 };
  if(typeof document === 'undefined' || 뿌리.작업쪽) return;

  /* ── 화면 ── */
  const 칸값 = (r, k) => { const i = 품목칸.indexOf(k); return i < 0 ? '' : 글(r.v[i]); }, 모칸 = '모품목(상위 품번)', 쉼 = ms => new Promise(f => setTimeout(f, ms));
  const 엑꼴 = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 제품인 = r => 칸값(r, '품목자산분류') === '제품', 제키 = r => 원번(칸값(r, 제품인(r) ? '품번' : 모칸));
  const 줄들 = () => [].concat(...품목조각).filter(r => !r.조혼), 자재글 = m => m.code + (m.name ? ' · ' + m.name : '');
  const 준비안됨 = () => !window.폼로그인 ? '입력폼 로그인이 필요합니다' : !(window.폼결과 && 폼결과.다()) || !뺌정함 || 입력새 === null || !품목조각.length || 품목조각.some(x => !x) || !등록자재번 || !공정목록.length || !색설정.목록 || !폼품목분류 || !로앤읽음 ? '자료를 읽는 중입니다. 잠시 뒤 다시 눌러 주십시오' : '';
  const 등록전 = c => !!c && !등록잠긴번(c) && !제품완료(c);
  function 목록들(){ const 분 = j => [...new Set(폼품목분류.map(x => x[j]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));
    return { 올:['O'], 부:[...단품고.등약().keys()].sort((a, b) => a.localeCompare(b, 'ko')), 색:색설정.목록.map(c => c.이름), 대:분(0), 중:분(1), 소:분(2), 합:자재목록.합판.map(자재글), 필:자재목록.필름.map(자재글), 공:공정목록.slice(), 엣:엣지수.slice(), 결:결보호값.slice() }; }
  /* 등록 전 제품만 고른 것으로 치고 화면 표를 그려 봄(화면에 안 붙임 · 저장 없음) — 품번 없는 줄은 임시 품번으로 셈 · 끝나면 원래 값으로 다시 그림 */
  function 그려봄(제품들){
    const 옛 = { 고:고른제품, 조:품목조각, 통:받은[품목시트], 억:new Map(자동기억) }, pi = 품목칸.indexOf('품번');
    try{ 고른제품 = new Set(제품들); 품목조각 = 품목조각.map(z => z.map(r => r.조혼 || 제품인(r) || 칸값(r, '품번') ? r : Object.assign({}, r, { v:r.v.map((x, i) => i === pi ? '~' + r.행 : x) })));
      return 거름으로('기존', () => { const 통 = 받은[품목시트] = 표만들기(품목칸, 줄들(), 품목시트); 공정칠(); return new Map([...통.querySelectorAll('tr[data-줄행]')].map(tr => [tr.dataset.줄행, tr])); }); }
    finally{ 고른제품 = 옛.고; 품목조각 = 옛.조; 받은[품목시트] = 옛.통; 자동기억 = 옛.억; 캐시비움(); setTimeout(고른제품바뀜); } }
  const td찾 = (tr, k) => tr && tr.querySelector(k === '투입수량' ? 'td[data-k^="투입수량@"]' : `td[data-k="${k}"]`);
  async function 양식(시트){
    const 왜 = 준비안됨(); if(왜) return void 알림창(왜); 등록잠금셈(); 알림창(시트 ? '시트를 만드는 중입니다…' : '엑셀을 만드는 중입니다…'); await 쉼(50);
    const X = await 엑셀부품(), 들 = 줄들(), 제 = 들.filter(제품인).filter(r => 등록전(칸값(r, '품번'))), 순 = 제.map(제키); if(!순.length) return void 알림창('등록 전 제품이 없습니다');
    const tr들 = 그려봄(순), 묶 = new Map(순.map(c => [c, []])), 목 = 목록들(), 합이 = new Map(자재목록.합판.concat(자재목록.필름).map(m => [m.code, 자재글(m)])), 고 = 고른제품 || new Set();
    for(const r of 들) if(묶.has(제키(r))) 제품인(r) ? 묶.get(제키(r)).unshift(r) : 묶.get(제키(r)).push(r);
    const 줄 = [].concat(...묶.values()).map(r => { const tr = tr들.get(String(r.행)), 제 = 제품인(r), 번 = 칸값(r, '품번'), z = { v:[String(r.행), 제 ? 번 : 칸값(r, 모칸), 번, 칸값(r, '품명'), 칸값(r, '규격')], s:Array(참고).fill(제 ? 꼴.제 : 꼴.참), 보:[] }, 흐td = td찾(tr, '공정흐름'), 흐빈 = !제 && !!흐td && 흐td.classList.contains('편') && !글(흐td.textContent), 놓 = (v, s) => { z.v.push(v); z.s.push(s); };
      for(const k of 머리.slice(참고)){
        if(k === '올리기'){ 놓(제 && 고.has(제키(r)) ? 'O' : '', 제 ? (고.has(제키(r)) ? 꼴.손 : 꼴.빈) : 꼴.없); continue; }
        if(k === '부속명'){ if(제) 놓('', 꼴.없); else if(번){ const n = 칸값(r, '품명'), j = n.lastIndexOf('_'); 놓(고앞 + (j < 0 ? '' : n.slice(j + 1)), 꼴.자); } else { const 부 = (단품고.상.고름[r.행] || {}).부 || ''; 단품고.드롭(r, '부') ? 놓(부, 부 ? 꼴.손 : 꼴.꼭) : 놓('', 꼴.없); } continue; }
        const td = td찾(tr, k), v0 = td ? 글(td.textContent) : '', v = 자재.includes(k) ? 합이.get(v0) || v0 : v0;
        if(!td || !td.classList.contains('편')){ v ? 놓(고앞 + v, 꼴.자) : 놓('', td && 흐빈 ? 꼴.빈 : 꼴.없); continue; }   /* 공정흐름을 아직 안 넣은 줄 = 흐름을 넣으면 열리는 칸 */
        if(k === '보링수량') z.보 = 보링목록(td).map(x => 글(x.v)).filter((x, i, a) => a.indexOf(x) === i);
        if(!v) 놓('', td.classList.contains('꼭') || td.classList.contains('보링없음') ? 꼴.꼭 : 꼴.빈); else td.classList.contains('저장값') ? 놓(v, 꼴.손) : 놓(자앞 + v, 꼴.자); }
      return z; });
    const d = new Date(), 두 = n => String(n).padStart(2, '0'), 이름 = `품목등록_등록전_${d.getFullYear()}${두(d.getMonth() + 1)}${두(d.getDate())}_${두(d.getHours())}${두(d.getMinutes())}`;
    return { 이름, 줄, 말:`등록 전 제품 ${순.length}개, 품목 ${줄.length}줄`, 파일:new Blob([엑셀묶기(X, 엑셀글(줄, 목, 시트))], { type:엑꼴 }) }; }
  async function 내려받기(){ const 양 = await 양식(); if(!양) return; const a = document.createElement('a');
    a.href = URL.createObjectURL(양.파일); a.download = 양.이름 + '.xlsx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    알림창(양.말 + '을 내려받았습니다'); return 양.줄; }

  /* 엑셀 글자 → 저장 값 — {v} 또는 {왜} */
  function 값맞춤(k, v, 목){ const 키 = 칸들.find(c => c[1] === k)[3];
    if(자재.includes(k)){ const m = 자재목록[k === '합판코드' ? '합판' : '필름'].find(x => x.code === v || 자재글(x) === v); return m ? { v:m.code } : { 왜:'선택목록에 없는 자재' }; }
    if(숫칸.has(k)) return /^\d+(\.\d+)?$/.test(v) && (k === '보링수량' || Number(v) > 0) ? { v } : { 왜:'숫자가 아님' };
    if(k === '결보호' || k === '올리기') v = v.toUpperCase();
    return 품분류칸.includes(k) || 목[키].includes(v) ? { v } : { 왜:'선택목록에 없음' }; }
  async function 될때까지(f, ms){ for(const 끝 = Date.now() + ms; Date.now() < 끝; await 쉼(200)) if(f()) return true; return !!f(); }
  async function 올리기(파일){
    const 왜 = 준비안됨(); if(왜) return 알림창(왜); 등록잠금셈(); 알림창('엑셀을 읽는 중입니다…');
    const X = await 엑셀부품(), { 고침, 못 } = 엑셀읽기(X, new Uint8Array(await 파일.arrayBuffer())), 목 = 목록들(), 낼못 = (x, 왜) => 못.push(Object.assign({}, x, { 왜 }));
    const 줄 = () => new Map(줄들().map(r => [String(r.행), r])), 처 = 줄(); let 할 = [];
    for(const x of 고침){ const r = 처.get(x.행), c = r && 제키(r);
      if(!r || (제품인(r) ? 칸값(r, '품번') : 칸값(r, 모칸)) !== x.제품){ 낼못(x, '테스트서버용에 이 줄이 없음(그사이 바뀜)'); continue; }
      if(!등록전(칸값(r, 제품인(r) ? '품번' : 모칸))){ 낼못(x, '이미 등록 대기·진행중·완료인 제품'); continue; }
      if(x.칸 === '올리기' && !제품인(r)){ 낼못(x, '제품 줄에만 넣는 칸'); continue; }
      if(x.칸 === '부속명' && 칸값(r, '품번') && 칸값(r, '품명').endsWith('_' + x.v)) continue;   /* 전에 올린 파일을 이어 쓰고 다시 올림 */
      if(x.칸 === '부속명' && (제품인(r) || 칸값(r, '품번') || !단품고.드롭(r, '부'))){ 낼못(x, '품번이 정해진 줄은 부속명을 여기서 못 바꿈'); continue; }
      const m = 값맞춤(x.칸, x.v, 목); if(m.왜){ 낼못(x, m.왜); continue; } 할.push(Object.assign({}, x, { v:m.v, 제:c })); }
    if(!할.length) return 결과창(0, 0, 못);
    if(보기흐름 !== '기존') 흐름전환('기존');
    /* ① 부속명 → 품번 (엑셀에서 고른 줄만 — 화면처럼 같은 이름 다른 제품 줄까지 번지지 않음) */
    const 부 = 할.filter(x => x.칸 === '부속명'); let 넣음 = 0;
    if(부.length){ 알림창('부속명으로 품번을 만드는 중입니다…'); await 단품고.쓰기(부.map(x => ({ 행:x.행, k:'부', v:x.v, 홑:true })));
      await 될때까지(() => { const m = 줄(); return 부.every(x => m.has(x.행) && ((단품고.상.고름[x.행] || {}).부 === x.v)); }, 8000);
      const m = 줄(); for(const x of 부){ const r = m.get(x.행); (단품고.상.고름[x.행] || {}).부 !== x.v ? 낼못(x, '저장하지 못함') : 칸값(r, '품번') ? 넣음++ : 낼못(x, '품번이 안 만들어짐 — 같은 제품에 같은 부속명이 있거나 이미 있는 품번'); } }
    /* ② 품목등록업로드에 나타나게 = 테스트서버용 체크(_고른제품) — 있던 체크는 그대로, 새 제품만 끝에 */
    const 제품 = [...new Set(할.map(x => x.제))], 새 = 제품.filter(c => !(고른제품 && 고른제품.has(c)));
    if(새.length){ 알림창('테스트서버용에 체크하는 중입니다…'); const { doc, runTransaction } = window.fbRead, 곳 = doc(window.db, ...창고자리, '_고른제품');
      await runTransaction(window.db, async 한 => { const d = await 한.get(곳), a = d.exists() && Array.isArray(d.data().제품) ? d.data().제품.map(String) : []; 한.set(곳, { 제품:a.concat(제품.filter(c => !a.includes(c))), 고친때:new Date().toISOString() }); }); }
    const 표줄 = () => new Map([...(받은[품목시트] && 받은[품목시트].querySelectorAll ? 받은[품목시트].querySelectorAll('tr[data-줄행]') : [])].map(tr => [tr.dataset.줄행, tr]));
    할 = 할.filter(x => x.칸 !== '부속명' && x.칸 !== '올리기');
    await 될때까지(() => { if(!제품.every(c => 고른제품 && 고른제품.has(c))) return false; const t = 표줄(); return 할.every(x => t.has(x.행)); }, 30000);
    /* ③ 칸 값 — 흐름·분류·색상 → 자재 → 나머지(앞 값에 따라 칸이 열리고 닫힘) · 화면에서 지금 고칠 수 있는 칸만 */
    for(const 단 of [x => 빠름.has(x.칸), x => 자재.includes(x.칸), x => !빠름.has(x.칸) && !자재.includes(x.칸)]){ const 이번 = 할.filter(단); if(!이번.length) continue;
      알림창('값을 넣는 중입니다…'); await 쉼(30); 캐시비움(); 칸칠(); const t = 표줄(), 쓸 = new Map(), 겹 = new Set();
      for(const x of 이번){ const tr = t.get(x.행), td = td찾(tr, x.칸); if(!tr || !td){ 낼못(x, '품번이 없어 넣을 자리가 없음'); continue; }
        if(!td.classList.contains('편') || tr.dataset.p.startsWith('#')){ 낼못(x, td.dataset.알림 || td.title || '지금 못 바꾸는 칸'); continue; }
        if(x.칸 === '보링수량'){ const g = 보링고름(tr.dataset.p, td.dataset.모, td.dataset.규); if(g.팝 || (g.a && g.a.들.length && !g.a.옛 && !g.a.전들.some(([v]) => v === x.v))){ 낼못(x, '로앤 값 ' + g.v + ' 이 먼저'); continue; } }
        x.p = tr.dataset.p; x.k = td.dataset.k; const 키 = x.p + '\t' + x.k, 앞 = 쓸.get(키) || []; if(앞.length && 앞[0].v !== x.v) 겹.add(키); 쓸.set(키, 앞.concat(x)); }
      for(const 키 of 겹){ 쓸.get(키).forEach(x => 낼못(x, '같은 품번(공통반자재) 줄끼리 값이 다름')); 쓸.delete(키); }
      if(!쓸.size) continue; 바꿈([...쓸.values()].map(a => ({ p:a[0].p, k:a[0].k, v:a[0].v }))); 캐시비움();
      for(const a of 쓸.values()) for(const x of a){ const w = 원값(x.p, x.k), 됨 = w === x.v || 자동같음(x, w); 됨 ? 넣음++ : 낼못(x, '화면 규칙에 막힘'); } }
    const 저장됨 = await 될때까지(() => !더럽.size, 20000); if(!저장됨) for(const x of 할) if(x.p && 더럽.has(열쇠(x.p, x.k))){ 넣음--; 낼못(x, '저장하지 못함'); }
    if(고른 !== 품목시트) 시트고름(품목시트);
    return 결과창(제품.filter(c => 고른제품 && 고른제품.has(c)).length, 넣음, 못); }
  const 자동같음 = (x, w) => x.칸 === '색상' ? 색이름(w) === x.v : 품분류칸.includes(x.칸) ? w === x.v || w.endsWith('_' + x.v) : false;

  let 창 = null;
  function 알림창(t){ if(!창){ 창 = document.createElement('div'); 창.id = '엑셀알림'; 창.style.cssText = 'position:fixed;left:50%;top:60px;transform:translateX(-50%);z-index:9000;width:min(560px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:var(--vg-bg,#fff);border:1px solid var(--vg-edge,#E2E2DF);border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:14px 16px;font-size:13px;line-height:1.5'; document.body.appendChild(창); }
    창.innerHTML = '<div class="말"></div><div class="표통" style="max-height:none"></div><div style="text-align:right;margin-top:8px"><button type="button" class="chip">닫기</button></div>'; 창.querySelector('.말').textContent = t; 창.querySelector('button').onclick = () => { 창.remove(); 창 = null; }; return 창; }
  function 결과창(제, 칸, 못){ const c = 알림창(칸 || 제 ? `제품 ${제}개를 품목등록업로드에 올리고 테스트서버용에 체크했습니다. 넣은 칸 ${칸}개` + (못.length ? `, 못 넣은 칸 ${못.length}개` : '') : 못.length ? `넣은 칸이 없습니다. 못 넣은 칸 ${못.length}개` : '고친 칸이 없습니다');
    if(못.length){ const t = document.createElement('table'); t.className = 'dpr-t'; t.innerHTML = '<thead><tr><th>품명</th><th>칸</th><th>엑셀 값</th><th>까닭</th></tr></thead>'; const b = t.createTBody(); for(const x of 못){ const r = b.insertRow(); for(const v of [x.품명 || x.행, x.칸, x.v, x.왜]) r.insertCell().textContent = v; } c.querySelector('.표통').appendChild(t); }
    return { 제품:제, 칸, 못 }; }
  /* ── 구글 시트 ── */
  const 구글글 = 'https://www.googleapis.com/', 구글손님 = '830175660542-r1fiqhs9jc5g33t6t7aeqhm0e7r4ru2p.apps.googleusercontent.com', 시트표 = '품목등록시트'; let 열쇠표 = null, 구글됨 = null;   /* 동영상업로드와 같은 클라이언트 */
  const 구글부품 = () => 구글됨 = 구글됨 || new Promise((됨, 안) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = 됨; s.onerror = () => { 구글됨 = null; 안(new Error('구글 연결 창을 못 불러옴')); }; document.head.appendChild(s); });
  const 허락 = () => new Promise((됨, 안) => google.accounts.oauth2.initTokenClient({ client_id:구글손님, scope:구글글 + 'auth/drive.file',
    callback:r => r.error ? 안(new Error('구글 허락을 못 받음 ' + r.error)) : !google.accounts.oauth2.hasGrantedAllScopes(r, 구글글 + 'auth/drive.file') ? 안(new Error('구글 창에서 드라이브 칸을 체크해야 함')) : (열쇠표 = { 값:r.access_token, 끝:Date.now() + (r.expires_in - 60) * 1000 }, 됨()),
    error_callback:e => 안(new Error(e.type === 'popup_failed_to_open' ? '팝업이 막힘. 팝업을 허용하고 다시 누르십시오' : '구글 창이 닫힘')) }).requestAccessToken());
  async function 구글(길, 더 = {}){ const r = await fetch(구글글 + 길, Object.assign({}, 더, { headers:Object.assign({ Authorization:'Bearer ' + 열쇠표.값 }, 더.headers) })); if(r.status === 401) 열쇠표 = null; if(!r.ok) throw new Error('구글 드라이브 오류 ' + r.status); return r; }
  const 단추 = (글자, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = 글자; b.onclick = f; return b; };
  async function 시트창(말 = ''){
    if(!열쇠표 || Date.now() > 열쇠표.끝){ const c = 알림창('구글 드라이브에 연결하면 시트를 만들 수 있습니다. 시트는 연결한 구글 계정만 봅니다.'); await 구글부품(); c.querySelector('.표통').append(단추('구글 연결', () => 품목엑셀.시트연결())); return; }
    const q = `appProperties has { key='vivivic' and value='${시트표}' } and trashed=false`, 들 = (await (await 구글('drive/v3/files?pageSize=5&orderBy=createdTime%20desc&fields=files(id,name,webViewLink)&q=' + encodeURIComponent(q))).json()).files || [];
    const c = 알림창(말 || (들.length ? '시트에 다 적은 뒤 「가져오기」를 누르면 품목등록업로드에 올라갑니다' : '아직 만든 시트가 없습니다')), 통 = c.querySelector('.표통');
    for(const x of 들){ const d = document.createElement('div'), a = document.createElement('a'); d.style.cssText = 'display:flex;gap:10px;align-items:center;margin-top:8px'; a.href = x.webViewLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = x.name; d.append(a, 단추('가져오기', () => 품목엑셀.시트가져오기(x.id))); 통.append(d); }
    const d = document.createElement('div'); d.style.marginTop = '12px'; d.append(단추('새 시트 만들기', () => 품목엑셀.시트만들기())); 통.append(d); }
  async function 시트연결(){ await 허락(); return 시트창(); }
  async function 시트만들기(){ const 양 = await 양식(true); if(!양) return; const 금 = 'vvv' + Date.now(), 머 = { name:양.이름, mimeType:'application/vnd.google-apps.spreadsheet', appProperties:{ vivivic:시트표 } };
    const 몸 = new Blob([`--${금}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(머)}\r\n--${금}\r\nContent-Type: ${엑꼴}\r\n\r\n`, 양.파일, `\r\n--${금}--`]);
    await 구글('upload/drive/v3/files?uploadType=multipart&fields=id', { method:'POST', headers:{ 'Content-Type':'multipart/related; boundary=' + 금 }, body:몸 }); return 시트창(양.말 + '로 시트를 만들었습니다. 맨 위 이름을 누르면 열립니다'); }
  async function 시트가져오기(id){ 알림창('시트를 읽는 중입니다…'); return 올리기(await (await 구글(`drive/v3/files/${id}/export?mimeType=${encodeURIComponent(엑꼴)}`)).blob()); }
  let 하는중 = false; const 한번 = f => async (...a) => { if(하는중) return; 하는중 = true; try{ return await f(...a); }catch(e){ console.warn('품목엑셀', e); 알림창('하지 못했습니다. ' + ((e && (e.message || e.code)) || '')); } finally{ 하는중 = false; } };
  Object.assign(뿌리.품목엑셀, { 내려받기:한번(내려받기), 올리기:한번(올리기), 시트:한번(() => 시트창()), 시트연결:한번(시트연결), 시트만들기:한번(시트만들기), 시트가져오기:한번(시트가져오기) });
  const 받 = document.getElementById('엑셀내려'), 올 = document.getElementById('엑셀올려'), 칸 = document.createElement('input'); 칸.type = 'file'; 칸.accept = '.xlsx'; 칸.hidden = true; document.body.appendChild(칸);
  const 시 = document.getElementById('구글시트'); if(시) 시.onclick = () => 품목엑셀.시트();
  if(받) 받.onclick = () => 품목엑셀.내려받기(); if(올) 올.onclick = () => 칸.click();
  칸.onchange = () => { const f = 칸.files[0]; 칸.value = ''; if(f) 품목엑셀.올리기(f); };
})(typeof window === 'undefined' ? globalThis : window);
