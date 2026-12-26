/* 거래명세서.js v15 (12-26 사장님 「25년 자료도 여기에 정리해줘」 — 거래처 박스에 2025-MM 문서도 「25년 N월」 단추로 · 2026 월별명세와 안 맞춤) · v14 (입력폼 v595 폰 = 오른쪽 두 칸 안 붙음 · 단추 손가락 크기) · v12 (v570 경기산업 원장 고름 = 공용 고르기 창: 입력폼 자재 완료 + 거래처 체크 · 저장값 완료 아님 = 빨강) · v11 (v567 읽은 사이즈 ≠ 부속 규격 → 주황 · 실명세서 연 뒤 확인) · v10 (v564 경기산업 「제품별」 보기 — 제품 → 부속, 재단·엣지 칸 · 낱 부속 = 어느 제품의 어느 부속(제품마다 묶은 드롭) · 고르는 목록 = 실명세서 두께·사이즈로 좁힘) · v9 (v562 경기산업 낱줄 — 단일 부속 재단 줄·엣지 줄 = 사이즈·엣지 셈으로 부속 추정/후보, 재단비 줄 = 원장 고름) · v8 (v560 12-13 경기산업 묶음 연결 — 대표 제품명 줄 ↔ 테스트서버용 제품, 사이즈 줄 = 그 제품 부속 · 명세묶음.js) · v7 (12-13 명세 찾기 줄 = 출고내역 찾기 줄과 같게 · v551: 확인사항 명세번호 → 열린 건의 명세 줄 주황 칠 · v550: 확인사항 글 전체 보임(줄바꿈·높이 늘어남) · v549: 확인사항 완료 항목 감춤 · v547: 월 상세 위 「확인사항」 · v519: 보드/엣지 매입현황과 한 코드 — 모양·열·값 = 매입현황 「월별명세」+「N월 명세서」. 거래명세서.상세판 = 두 화면의 상세) · v6 (v513: 단추·드롭·입력칸·사진 작게, 줄·여백 낮게 · 도착 외주가공처 = 패스 · 스캔 · 선택 한 줄) · v5 (v506: 「동일품」 — 명세 품명 ↔ 등록 품목 연결·확인) · v4 (v505: 도착 외주가공처 = 모든 서류에서 드롭 고름·패스(확정) · 확정 = 정식 이름 한 줄, 누르면 다시 편집) · v3 (v436: 금액방식 「단가포함」 — 단가부터 부가세 포함(금액=수량×단가, |차|≤수량), 공급가·세액=서류 값) · v2 (v435: 자리 없는 칸의 스캔 = 한 장 전체를 크게 · 마우스 올려도 확인 색 그대로) · v1 (v434) — 생산/구매발주납품관리 › 거래처 박스 안 「거래명세서」.
   사장님 12-04 「이 안에 거래명세서 박스를 만들어서 나스의 서류 명세서를 2026년도분으로 정리해 줘. 엘데코처럼 월별통합 명세서와 이벤트일별 상세명세를 보여주고,
   손글씨이거나 정확하지 않은 부분은 해당 부분 스캔을 보여주고 사람이 수정하게 해 주고, 수정 완료하면 확정.」
   자료 형식 = 입력작업자/명세서-자료형식.md (창고 발주역입력_명세서/{키}_2026-MM). 원본 읽은 값(서류)은 안 고침 — 사람 결정은 결정·확정·가공처결정 칸에만.
   쓰는 법: 거래명세서.판(거래처, {db, app, 누가(), 폼거래처(): [이름], 가공처(): [이름]}) → DOM 하나(폼이 다시 그려도 같은 것). */
(function(){
  if(window.거래명세서) return;
  const 자리 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_명세서';
  const 글 = v => String(v == null ? '' : v).trim();
  const 정규 = t => 글(t).toLowerCase().replace(/\(주\)|㈜|주식회사|\s|[()]/g, '');
  const 수 = n => (n == null || n === '' || isNaN(n)) ? '' : Number(n).toLocaleString('ko-KR');
  const 부호 = n => (n > 0 ? '+' : n < 0 ? '−' : '') + 수(Math.abs(n));
  const 숫칸 = { 수량:1, 단가:1, 금액:1, 공급가:1, 세액:1, 합계:1 };

  function h(tag, props, ...kids){
    const e = document.createElement(tag);
    for(const k in (props || {})){
      const v = props[k]; if(v == null || v === false) continue;
      if(k === 'on') for(const n in v) e.addEventListener(n, v[n]);
      else if(k === 'class') e.className = v;
      else if(k === '표이름') e.__표이름 = v;   /* 표기능.js — 달·거래처마다 정렬 따로 */
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(9).forEach(c => { if(c != null && c !== false && c !== '') e.append(c); });
    return e;
  }
  const 꼴 = document.createElement('style');
  꼴.textContent =
    '.stm{min-width:0;max-width:100%}.stm .tw{overflow:auto;max-height:70vh;margin:0 0 12px}' +
    '.stm table{min-width:0;width:max-content}' +
    '.stm.stm table th,.stm.stm table td{text-align:left;white-space:nowrap;word-break:keep-all;vertical-align:middle}' +
    '.stm.stm table td.n,.stm.stm table th.n{text-align:right}.stm table td.n{font-variant-numeric:tabular-nums}' +
    '.stm table tbody tr:hover td{background:transparent}' +
    '.stm.stm table.명세표{width:max-content;min-width:0;border-collapse:separate;border-spacing:0;font-size:11.5px;font-variant-numeric:tabular-nums;border-top:1px solid #D6D6D3;border-left:1px solid #D6D6D3}' +
    '.stm.stm table.명세표 th,.stm.stm table.명세표 td{border:0;border-right:1px solid #D6D6D3;border-bottom:1px solid #D6D6D3;padding:2px 5px;font-size:11.5px;line-height:1.3;vertical-align:top}' +
    '.stm.stm table.명세표 th{text-align:center;vertical-align:middle;font-weight:800;color:#1d1d1f;background:#F3F3F1;padding:4px 5px}' +
    '.stm.stm table.명세표 td.n{text-align:right;font-family:inherit}' +
    '.stm.stm table.명세표 tr.sub td{background:#F3F3F1;font-weight:700}.stm.stm table.명세표 tr.sub td.빨{background:#FFD9D6}' +
    '.stm .작글{font-size:10px;line-height:1.2;font-weight:600;white-space:normal;width:0;min-width:100%}.stm .제목{font-size:12px;font-weight:700;white-space:nowrap}' +
    '.stm tr.월 td{cursor:pointer}.stm tr.월:hover td:not(.주){background:var(--fill4)}.stm tr.월.on td{font-weight:900;box-shadow:inset 0 -2px 0 var(--ink)}' +
    '.stm tr.계 td{font-weight:900;border-top:2px solid var(--ink)}' +
    '.stm table tbody tr td.자동{background:#ECECEA}.stm table tbody tr td.주{background:#FFE9C7}.stm table tbody tr td.빨{background:#FFD9D6}' +
    '.stm table tbody tr td.못{box-shadow:inset 0 0 0 2px var(--red,#d33)}' +
    '.stm .머리{display:flex;gap:8px;align-items:center;margin:4px 0 6px;flex-wrap:wrap}.stm .머리 b{font-size:14px}' +
    '.stm.stm table th,.stm.stm table td{padding:3px 5px}.stm .칸속{display:flex;flex-direction:column;gap:2px;align-items:flex-start}.stm .가로{display:flex;gap:3px;align-items:center}.stm td.n .칸속{align-items:flex-end}' +
    '.stm .단추들{display:flex;gap:2px;align-items:center}' +
    '.stm .작{height:20px;min-height:0;padding:0 5px;border:1px solid rgba(60,60,67,.18);border-radius:5px;background:#fff;color:#1d1d1f;font:inherit;font-size:11px;font-weight:600;cursor:pointer;line-height:1;white-space:nowrap}' +
    '.stm .작.월.확{background:var(--green-bg,#e7f6e9);color:var(--green,#1a7f37)}.stm .작.진{background:#1d1d1f;border-color:#1d1d1f;color:#fff}.stm .작:disabled{opacity:.35;cursor:default}' +
    '.stm .확{display:inline-block;padding:2px 9px;border-radius:9px;background:var(--green-bg,#e7f6e9);color:var(--green,#1a7f37);font-weight:800}' +
    '.stm input.고침,.stm select.고름{height:20px;min-height:0;box-sizing:border-box;border:1px solid rgba(60,60,67,.3);border-radius:5px;padding:0 3px;font:inherit;font-size:11px;background-color:#fff;width:auto}' +
    '.stm.stm select.고름[aria-label="품명"]{width:270px;flex:none}.stm.stm.명세 select.고름[aria-label="품명"]{field-sizing:content;width:auto;min-width:44px;max-width:170px}.stm.stm select.고름[aria-label="도착 외주가공처"]{width:90px}' +
    '.stm.stm.명세 select.고름[aria-label="원장"]{field-sizing:content;width:auto;min-width:44px;max-width:170px}.stm select.고름.등록아님{background-color:#FFCDD2}' +   /* v12 등록완료 자재 아닌 저장값 */
    '.stm.stm.명세 table td.품{white-space:normal;min-width:110px;max-width:170px}' +
    '.stm.stm table.제품별 td.명{white-space:normal;min-width:110px;max-width:190px}.stm.stm table.제품별 td.제,.stm.stm table.제품별 td.부{white-space:normal;min-width:120px;max-width:240px}.stm.stm table.제품별 tr.제품속 td.명{padding-left:14px}' +
    '.stm.stm.명세 select.고름[aria-label="제품"]{field-sizing:content;width:auto;min-width:44px;max-width:220px}.stm.stm.명세 table.제품별 select.고름[aria-label="품명"]{max-width:220px}' +
    '.stm.stm table th.r1,.stm.stm table td.r1,.stm.stm table th.r2,.stm.stm table td.r2{position:sticky;z-index:1;right:0}.stm.stm table th.r2,.stm.stm table td.r2{right:var(--r1,60px);border-left:1px solid var(--line)}' +
    '.stm.stm table th.r1,.stm.stm table th.r2{z-index:3}.stm table td.r1,.stm table td.r2,.stm table tbody tr:hover td.r1,.stm table tbody tr:hover td.r2{background:#fff}.stm.stm table.명세표 th.r1,.stm.stm table.명세표 th.r2{background:#F3F3F1}.stm.stm table.명세표 tr.sub td.r1,.stm.stm table.명세표 tr.sub td.r2{background:#F3F3F1}' +
    '.stm .확인줄{width:100%;align-items:flex-start}.stm .확인줄>input{flex:none;margin:3px 0 0}.stm .확인줄>button{flex:none}.stm textarea.확인글{flex:1 1 0;width:0;min-width:0;max-width:none;min-height:0;box-sizing:border-box;margin:0;border:1px solid rgba(60,60,67,.3);border-radius:5px;padding:1px 3px;font:inherit;font-size:11px;line-height:16px;background-color:#fff;resize:none;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.stm input.고침{width:76px}.stm td.n input.고침{text-align:right}.stm input.고침.나쁨{border-color:var(--red,#d33)}' +
    '.stm .조각{display:block;position:relative;overflow:hidden;border:1px solid rgba(60,60,67,.18);border-radius:4px;background:#fff;cursor:zoom-in;width:64px;height:22px;min-height:0;padding:0}' +
    '.stm .조각 img{position:absolute;max-width:none}.stm .조각.통 img{position:static;display:block;width:100%;height:100%;object-fit:contain}.stm .조각.전{height:40px}' +
    '.stm button.값{border:0;background:transparent;padding:0;font:inherit;color:inherit;cursor:pointer}.stm button.값:hover{text-decoration:underline;text-underline-offset:3px}';
  /* 명세 찾기 줄 — 로앤·이룸 출고내역 「찾기 줄」(발주역입력/단품찾기.js 달기 {전체:true}) 과 같은 모양·같은 동작: 검색 칸 · n/전체 · ‹ › · Enter 다음 / Shift+Enter 이전 · 표 칸 글자(입력·고른 값 포함) 모두 · 띄어쓰기·대소문자 무시 · 낱말 모두 든 칸 */
  꼴.textContent += '.단찾{display:flex;align-items:center;gap:6px;margin:0 0 8px}.단찾 input{width:240px;max-width:60vw;height:24px;padding:1px 6px;font:inherit;font-size:12px;border:1px solid #C7C7C3;border-radius:4px}' +
    '.단찾 .n{font-size:12px;color:var(--vg-muted,#6e6e73);min-width:44px;text-align:center}.단찾 button{height:24px;min-width:26px;padding:0 6px;font:inherit;font-size:13px;border:1px solid #C7C7C3;border-radius:4px;background:var(--vg-bg,#fff);cursor:pointer}' +
    '@media (max-width:820px){.stm.stm table :is(th,td).r1,.stm.stm table :is(th,td).r2{position:static}.stm .작,.stm input.고침,.stm.stm select.고름{height:32px}.stm .작{padding:0 9px;font-size:12.5px}.stm .조각{height:34px;width:96px}}' +   /* v595 폰 = 오른쪽 두 칸이 품목·수량·금액을 덮던 것 풂 · 단추 손가락 크기 */
    ':is(td,.vbpocard,.vbpsrow,.rowcard).찾은{box-shadow:inset 0 0 0 2px #E5B800}:is(td,.vbpocard,.vbpsrow,.rowcard).찾음{box-shadow:inset 0 0 0 2px var(--vg-ink,#1d1d1f);background:#FFF59D}@media (max-width:600px){.단찾 input{font-size:16px;height:28px}}';
  document.head.appendChild(꼴);
  const 찾칸 = 'tbody td,.vbpocard,.vbpsrow,.rowcard.pdmpo';   /* 표 칸 + 발주관리 카드·발주서 줄·들어온 발주 카드 */
  let 찾말 = '', 찾지금 = -1, 찾맞은 = [], 쪽찾기 = false;
  /* 뿌리 = 찾을 범위를 돌려주는 함수(기본 = 줄이 든 .stm). 표 칸(tbody td) 글자 + 입력·고른 값. 옵.관찰 = 뿌리가 다시 그려지면 다시 찾음(쪽·박스 공통 줄) */
  function 명세찾기줄(뿌리0, 옵){
    if(쪽찾기 && !뿌리0) return null;   // 쪽 맨 위 공통 찾기 줄이 있는 화면(매입현황)은 칸마다 줄을 또 안 만듦
    const 줄 = h('div', { class:'단찾' }, h('input', { type:'search', placeholder:'찾기', autocomplete:'off', enterkeyhint:'search' }), h('span', { class:'n' }, '0/0'),
      h('button', { type:'button', 'data-d':'-1', title:'이전' }, '‹'), h('button', { type:'button', 'data-d':'1', title:'다음' }, '›'));
    const input = 줄.querySelector('input'), 뿌리 = 뿌리0 || (() => 줄.closest('.stm') || 줄.parentNode), 글자 = t => String(t ?? '').toLowerCase().replace(/\s+/g, '');
    const 표시 = () => { 줄.querySelector('.n').textContent = (찾맞은.length ? 찾지금 + 1 : 0) + '/' + 찾맞은.length;
      (뿌리() || document).querySelectorAll('.찾음').forEach(b => b.classList.remove('찾음')); const b = 찾맞은[찾지금]; if(b) b.classList.add('찾음'); };
    const 찾 = () => { const r = 뿌리(); if(!r) return; r.querySelectorAll('.찾은,.찾음').forEach(b => b.classList.remove('찾은', '찾음'));
      const 낱 = 찾말.toLowerCase().split(/\s+/).filter(Boolean);
      찾맞은 = 낱.length ? [...r.querySelectorAll(찾칸)].filter(td => { const g = 글자(td.textContent + ' ' + [...td.querySelectorAll('input,textarea')].map(x => x.value).join(' ') + ' ' + [...td.querySelectorAll('select')].map(x => (x.selectedOptions[0] || {}).textContent || '').join(' ')); return 낱.every(w => g.includes(w)); }) : [];
      찾맞은.forEach(b => b.classList.add('찾은')); if(찾지금 >= 찾맞은.length) 찾지금 = 찾맞은.length ? 0 : -1; 표시(); };
    const 통찾기 = b => { for(let e = b.parentElement; e && e !== document.body; e = e.parentElement){ const o = getComputedStyle(e); if(/auto|scroll/.test(o.overflowX + o.overflowY) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) return e; } return null; };
    const 가기 = d => { if(찾맞은.some(b => !b.isConnected)) 찾(); if(!찾맞은.length) return; 찾지금 = 찾지금 < 0 ? (d < 0 ? 찾맞은.length - 1 : 0) : (찾지금 + d + 찾맞은.length) % 찾맞은.length; 표시();
      const b = 찾맞은[찾지금], 통 = 통찾기(b); if(!통){ b.scrollIntoView({ block:'nearest', inline:'nearest' }); return; } const rr = b.getBoundingClientRect(), t = 통.getBoundingClientRect();
      통.scrollBy({ left:(rr.left + rr.width / 2) - (t.left + t.width / 2), top:(rr.top + rr.height / 2) - (t.top + t.height / 2) }); };
    input.value = 찾말;
    input.addEventListener('input', () => { 찾말 = input.value; 찾지금 = -1; 찾(); });
    input.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); 가기(e.shiftKey ? -1 : 1); } else if(e.key === 'Escape') input.blur(); });
    줄.querySelectorAll('button[data-d]').forEach(b => b.addEventListener('click', () => 가기(+b.dataset.d)));
    if(옵 && 옵.관찰){ let 예 = 0; const r = 뿌리(); if(r && window.MutationObserver) new MutationObserver(() => { if(!예) 예 = requestAnimationFrame(() => { 예 = 0; if(줄.isConnected) 찾(); }); }).observe(r, { childList:true, subtree:true }); }
    requestAnimationFrame(찾);
    return 줄;
  }

  let 판들 = null;   /* {v, el, ctx, 문서:[…], 연결, 별칭, 월, 고치는:{id,파일,k,값}} — 지금 열린 거래처 하나 */
  const 주소들 = {};
  async function 주소(ctx, p){
    if(!주소들[p]) 주소들[p] = (async () => {
      const S = await import('https://www.gstatic.com/firebasejs/11.2.0/firebase-storage.js');
      return S.getDownloadURL(S.ref(S.getStorage(ctx.app), p));
    })().catch(e => { delete 주소들[p]; throw e; });
    return 주소들[p];
  }
  async function 실명세서(ctx, 길들){
    const w = window.open('', '실명세서', 'popup=yes,width=1000,height=760');   /* 누름 안에서 먼저 열어야 팝업이 안 막힘 */
    if(!w) return false;
    try{
      const us = await Promise.all([].concat(길들).filter(Boolean).map(p => 주소(ctx, p)));
      if(!us.length) throw new Error('없음');
      if(us.length === 1) w.location.href = us[0];
      else{ w.document.title = '실명세서'; w.document.body.replaceChildren(...us.map(u => { const i = w.document.createElement('img'); i.src = u; i.style.cssText = 'display:block;max-width:100%'; return i; })); }
      return true;
    }catch(e){ console.warn('실명세서', e); w.close(); return false; }
  }

  /* ---- 거래처 맞추기 ---- */
  const 키 = d => d.id.slice(0, -8);
  function 임자(d, 연결, 이름들){   /* 이 문서의 폼 거래처 이름 — 폼거래처 → _거래처 연결 → 같은 이름. 없으면 '' */
    if(글(d.폼거래처)) return 글(d.폼거래처);
    if(글(연결[키(d)])) return 글(연결[키(d)]);
    const a = 정규(키(d)), b = 정규(d.거래처);
    return 이름들.find(n => { const x = 정규(n); return x && (x === a || x === b); }) || '';
  }
  const 내문서 = S => S.문서.filter(d => 임자(d, S.연결, S.ctx.폼거래처().concat(S.v)) === S.v).sort((a, b) => a.id.localeCompare(b.id));

  /* ---- 셈 ---- */
  const 가공목록 = S => S.가공 && S.가공.length ? S.가공 : (S.ctx.가공처 ? S.ctx.가공처() : []);
  const 폼길 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_영림원폼';
  async function 가공받기(S){
    const d = await S.ctx.db.readDoc(폼길 + '/_영림원거래처').catch(() => null), 상호 = {};
    S.가공 = ((d && d.줄) || []).filter(z => [].concat(z.거래처종류 || []).includes('외주가공거래처') && !/^T/.test(글(z.거래처)) && z.거래처상태 !== '사용중지')
      .map(z => { 상호[글(z.거래처)] = 글(z.상호); return 글(z.거래처); }).sort((a, b) => a.localeCompare(b, 'ko'));
    S.상호 = 상호;
  }
  /* v537 워크센터등록(입력폼 완료) 전부의 창고 = 현장창고(빈칸이면 워크센터 이름). 사외외주·본사 안 가림, T 시험 이름만 뺌 — 새 등록은 저절로 나옴 */
  function 워크센터창고들(워크센터){
    return [...new Set((워크센터 || []).filter(r => r && r.status === '완료' && !r.ylwGone).map(w => 글(w.whSite) || 글(w.name)))].filter(n => n && !/^T/.test(n)).sort((a, b) => a.localeCompare(b, 'ko'));
  }
  function 가공맞춤(S, 읽음){
    const r = 정규(읽음), 목록 = 가공목록(S); if(!r) return '';
    for(const k of Object.keys(S.별칭)) if(정규(k) === r){ const n = 글(S.별칭[k]); return 목록.includes(n) ? n : null; }
    const 같 = 목록.filter(n => 정규(n) === r); if(같.length === 1) return 같[0];
    const 포 = 목록.filter(n => 정규(n).includes(r) || 정규((S.상호 || {})[n]).includes(r) || (정규(n).length >= 2 && r.includes(정규(n))));
    return 포.length === 1 ? 포[0] : null;
  }
  /* v544 확정 전 줄 삭제 · 수량 고치기 — 결정[파일]["줄.삭제"] = {방식:'삭제'} · ["줄.수량"] = {방식:'편집', 값}. 서류 원본(sv.줄)은 그대로 */
  const 삭제됨 = (결, i) => { const x = 결[i + '.삭제']; return !!x && x.방식 === '삭제'; };
  const 수량고침 = (결, i) => { const x = 결[i + '.수량']; return !!x && x.방식 === '편집'; };
  const 금액배 = sv => (sv.금액방식 === '별도' || sv.금액방식 === '단가포함') ? 1 : 1.1;
  const 파생합 = (sv, 줄합) => {   /* 줄이 바뀐 서류의 합계 — 서류에 적힌 칸만 다시 셈(없던 칸은 없는 채로). 별도: 공급가=줄 합·세액=10%·합계 · 단가포함: 합계=줄 합·공급가=합÷1.1 · 포함: 줄 합 */
    if(sv.금액방식 === '별도'){ const 세 = sv.세액 == null ? 0 : Math.round(줄합 * 0.1); return { 공급가:줄합, 세액:세, 합계:줄합 + 세 }; }
    if(sv.금액방식 === '단가포함'){ const 공 = Math.round(줄합 / 1.1), r = { 합계:줄합 }; if(sv.공급가 != null) r.공급가 = 공; if(sv.세액 != null) r.세액 = 줄합 - 공; return r; }
    return { 합계:줄합 }; };
  /* 서류 하나에 삭제·수량 결정을 입힌 사본(매입현황 옛 비교 표 등 읽기 전용 쪽이 씀) — 바뀐 게 없으면 그대로 돌려줌 */
  function 적용(d, sv){
    const 결 = ((d.결정 || {})[sv.파일]) || {}, 줄들 = sv.줄 || [];
    if(!줄들.some((_, i) => 삭제됨(결, i) || 수량고침(결, i))) return sv;
    const 줄 = []; 줄들.forEach((l, i) => { if(삭제됨(결, i)) return; const o = Object.assign({}, l);
      if(수량고침(결, i)){ o.수량 = 결[i + '.수량'].값; if(o.수량 != null && o.단가 != null) o.금액 = Math.round(o.수량 * o.단가 * 금액배(sv)); } 줄.push(o); });
    const 합 = 줄.reduce((n, l) => n + (Number(l.금액) || 0), 0);
    return Object.assign({}, sv, { 줄, 정정:(sv.정정 || []).filter(x => !삭제됨(결, Number(x.줄))) }, 파생합(sv, 합));
  }
  function 서류셈(S, d, sv){
    const 결 = ((d.결정 || {})[sv.파일]) || {}, 별도 = sv.금액방식 === '별도', 단포 = sv.금액방식 === '단가포함';
    const 원값 = (i, f) => (i < 0 ? sv : (sv.줄 || [])[i] || {})[f];
    const 편 = (i, f) => { const x = 결[i + '.' + f]; return x && x.방식 === '편집' ? x : null; };
    const 삭 = i => 삭제됨(결, i), 변경 = (sv.줄 || []).some((_, i) => 삭(i) || 수량고침(결, i));
    const 값 = (i, f) => { const x = 편(i, f); if(x) return x.값;
      if(i >= 0 && f === '금액' && 수량고침(결, i)){ const q = 편(i, '수량').값, p = 값(i, '단가'); if(q != null && p != null) return Math.round(q * p * 금액배(sv)); }   // 수량을 고치면 금액 = 단가×수량
      return 원값(i, f); };
    const 표 = new Map();   /* "줄.칸" → {줄, 칸, 까닭:[], 빨, 자리, 쪽, 사진} */
    const 넣 = (i, f, 까닭, 빨, 더) => { const k = i + '.' + f, e = 표.get(k) || { k, 줄:i, 칸:f, 까닭:[], 빨:false }; if(까닭) e.까닭.push(까닭); if(빨) e.빨 = true;
      if(더) ['자리', '쪽', '사진'].forEach(n => { if(더[n] != null && 더[n] !== '') e[n] = 더[n]; }); 표.set(k, e); };
    const 줄번 = i => (i == null || i === '') ? -1 : Number(i);
    (sv.확인 || []).forEach(c => 넣(줄번(c.줄), c.칸, 글(c.까닭), false, c));
    (sv.정정 || []).forEach(c => 넣(줄번(c.줄), c.칸, '인쇄 ' + c.인쇄 + ' → 정정 ' + c.정정, false, c));
    let 줄합 = 0, 공 = 0, 세 = 0, 금다 = true;
    (sv.줄 || []).forEach((_, i) => {
      if(삭(i)) return;   // 삭제한 줄은 합계·검산에서 뺌
      const q = 값(i, '수량'), p = 값(i, '단가'), m = 값(i, '금액'), 셈됨 = q != null && p != null;
      if(m == null) 금다 = false;
      줄합 += Number(m) || 0;
      if(셈됨 && m != null){ const c = Math.round(q * p * (별도 || 단포 ? 1 : 1.1)); if(Math.abs(Number(m) - c) > (단포 ? Math.abs(q) : 0)) 넣(i, '금액', '계산 ' + 수(c) + ' · 차 ' + 부호(m - c), true); }
      if(!별도 && !단포){ const s = 셈됨 ? Math.round(q * p) : Math.round((Number(m) || 0) / 1.1); 공 += s; 세 += (Number(m) || 0) - s; }
    });
    const 고 = f => { const x = 결['-1.' + f]; return x && x.방식 === '편집' ? x.값 : undefined; };
    const 파 = 변경 ? 파생합(sv, 줄합) : {}, 총 = f => 고(f) ?? (변경 && 파[f] != null ? 파[f] : 원값(-1, f));   // 줄이 바뀌면 합계 칸은 줄 합에서 다시 셈(사람이 고친 칸은 그대로)
    let 공급가, 세액, 합계;
    if(별도){
      공급가 = 총('공급가') ?? 줄합; 세액 = 총('세액') ?? 0; 합계 = 총('합계') ?? (Number(공급가) + Number(세액));
      if(금다 && (sv.줄 || []).length && Number(공급가) !== 줄합) 넣(-1, '공급가', '줄 합 ' + 수(줄합) + ' · 차 ' + 부호(공급가 - 줄합), true);
      const t = Number(공급가) + Number(세액); if(Number(합계) !== t) 넣(-1, '합계', '공급가+세액 ' + 수(t) + ' · 차 ' + 부호(합계 - t), true);
    }else if(단포){
      공급가 = 총('공급가'); 세액 = 총('세액'); 합계 = 총('합계') ?? 줄합;
      if(공급가 == null) 넣(-1, '공급가', '서류 값 없음', false);
      if(세액 == null) 넣(-1, '세액', '서류 값 없음', false);
      if(금다 && Number(합계) !== 줄합) 넣(-1, '합계', '줄 합 ' + 수(줄합) + ' · 차 ' + 부호(합계 - 줄합), true);
      else if(공급가 != null && 세액 != null){ const t = Number(공급가) + Number(세액); if(Number(합계) !== t) 넣(-1, '합계', '공급가+세액 ' + 수(t) + ' · 차 ' + 부호(합계 - t), true); }
    }else{
      공급가 = 고('공급가') ?? 공; 세액 = 고('세액') ?? 세; 합계 = 총('합계') ?? 줄합;
      if(금다 && Number(합계) !== 줄합) 넣(-1, '합계', '줄 합 ' + 수(줄합) + ' · 차 ' + 부호(합계 - 줄합), true);
    }
    /* 도착 외주가공처 — 결정은 보드/엣지 매입현황과 같은 가공처결정 */
    const 가 = ((d.가공처결정 || {})[sv.파일]) || {}, 읽 = 글(가.읽음 ?? sv.가공처읽음), 맞 = 가공맞춤(S, 읽);
    const 가공처 = 글(가.고름) || 맞 || 읽;
    if(읽 && 맞 === null) 넣(-1, '가공처', '읽은 글자 「' + 읽 + '」 — 등록 외주가공처와 안 맞음', false);
    if(표.has('-1.가공처') && sv.가공처사진 && !표.get('-1.가공처').사진) 표.get('-1.가공처').사진 = sv.가공처사진;
    [...표.keys()].forEach(k => { const j = 표.get(k).줄; if(j >= 0 && 삭(j)) 표.delete(k); });   // 삭제한 줄의 확인 칸은 확정 조건에서 뺌
    const 끝남 = k => !!결[k] || (k === '-1.가공처' && !!글(가.고름));
    const 남음 = [...표.keys()].filter(k => !끝남(k)).length;
    return { 값, 결, 표, 끝남, 남음, 공급가, 세액, 합계, 가공처, 가, 맞, 삭, 수고침:i => 수량고침(결, i), 읽은:원값 };
  }

  /* ---- 저장 ---- */
  async function 저장(S, d, 바꿈, td){
    try{
      await S.ctx.db.pubMerge(자리 + '/' + d.id, 바꿈);
      const 섞 = (a, b) => { for(const k in b){ if(b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') 섞(a[k], b[k]); else a[k] = b[k]; } };
      섞(d, 바꿈); S.다시(); return true;
    }catch(e){ console.warn('거래명세서 저장', e); if(td){ td.classList.add('못'); td.title = '저장 못 함 ' + (e && (e.code || e.message) || ''); } return false; }
  }
  const 때 = () => new Date().toISOString();
  const 결정 = (S, d, sv, k, x, td) => 저장(S, d, { 결정:{ [sv.파일]:{ [k]:x && Object.assign(x, { 때:때(), 누가:S.ctx.누가() }) } } }, td);

  /* ---- 칸 ---- */
  function 조각(S, sv, e){
    const 사진들 = [].concat(sv.사진 || []), 길 = e.사진 || 사진들[e.쪽 || 0]; if(!길) return null;
    const img = h('img', { alt:'' }), box = h('button', { type:'button', class:'조각' + (e.사진 || !e.자리 ? ' 통' : '') + (!e.사진 && !e.자리 ? ' 전' : ''), 'aria-label':'스캔 크게', on:{ click:ev => { ev.stopPropagation(); 실명세서(S.ctx, e.사진 ? 사진들 : 길).then(ok => { if(ok && !e.자리) 실명봄(S, sv); }); } } }, img);
    if(!e.사진 && e.자리) img.addEventListener('load', () => {
      const [x, y, w, hh] = e.자리.map(Number), W = img.naturalWidth, H = img.naturalHeight; if(!(w > 0 && hh > 0 && W)) return;
      const s = Math.min(90 / (w * W), 28 / (hh * H));
      box.style.width = Math.round(w * W * s) + 'px'; box.style.height = Math.round(hh * H * s) + 'px';
      img.style.width = (W * s) + 'px'; img.style.left = (-x * W * s) + 'px'; img.style.top = (-y * H * s) + 'px';
    });
    주소(S.ctx, 길).then(u => { img.src = u; }, () => { box.title = '스캔 없음'; box.style.background = '#FFD9D6'; });
    return box;
  }
  /* 도착 외주가공처 — 모든 서류에서 고름(예전 보드매입현황과 같은 가공처결정). 확인 칸(c.표)이 아닌 서류는 흰 바탕이고 월 「확정」 잠금에 안 셈 */
  function 가공칸(S, d, sv, c, 잠김, rowspan){
    const k = '-1.가공처', e = c.표.get(k), 가 = c.가, td = h('td', { class:'r2', rowspan:rowspan > 1 ? rowspan : null });
    const 이름 = 글(가.고름) || c.맞 || '';
    const 끝 = !!c.결[k] || (!!글(가.고름) && 가.패스 !== false);
    if(e) td.title = e.까닭.join(' · ');
    if(잠김){ td.textContent = c.가공처; if(e && !c.끝남(k)) td.classList.add('주'); return td; }
    if(끝){
      td.append(h('button', { type:'button', class:'값', on:{ click:() => 저장(S, d, { 결정:{ [sv.파일]:{ [k]:null } }, 가공처결정:{ [sv.파일]:{ 패스:false } } }, td) } }, c.가공처 || '—'));
      return td;
    }
    if(e && !c.끝남(k)) td.classList.add(e.빨 ? '빨' : '주');
    const 확정 = n => 저장(S, d, Object.assign({ 결정:{ [sv.파일]:{ [k]:{ 방식:n ? '편집' : '패스', 값:n || null, 때:때(), 누가:S.ctx.누가() } } } }, n ? { 가공처결정:{ [sv.파일]:{ 고름:n, 패스:true } } } : {}), td);
    const sel = h('select', { class:'고름', 'aria-label':'도착 외주가공처', on:{ change:ev => 저장(S, d, { 가공처결정:{ [sv.파일]:{ 고름:ev.target.value, 패스:false } }, 결정:{ [sv.파일]:{ [k]:null } } }, td) } },
      h('option', { value:'' }, ''), [...new Set(가공목록(S).concat((S.ctx.센터창고 && S.ctx.센터창고()) || []))].map(n => h('option', { value:n, selected:n === 이름 }, n)));   // 고르는 목록에만 워크센터 창고를 더함(글자 자동 맞춤은 외주 업체만)
    const 읽 = 글(가.읽음 ?? sv.가공처읽음), 사진 = (e && e.사진) || sv.가공처사진;
    const 크롭 = e ? 조각(S, sv, e) : 사진 ? 조각(S, sv, { 사진 }) : null;
    td.append(h('div', { class:'가로' },
      h('button', { type:'button', class:'작', on:{ click:() => { if(sel.value || e) 확정(sel.value); else sel.focus(); } } }, '패스'),
      크롭 || '', sel, !크롭 && 읽 && 읽 !== 이름 ? h('span', {}, 읽) : ''));
    return td;
  }
  function 칸(S, d, sv, c, i, f, 보임, 잠김, rowspan){
    let e = c.표.get(i + '.' + f), 임시 = false;
    const 오른 = !!숫칸[f], 속값 = 보임 !== undefined ? 보임 : c.값(i, f);
    const 글자 = 오른 ? 수(속값) : 글(속값);
    const td = h('td', { class:오른 ? 'n' : null, rowspan:rowspan > 1 ? rowspan : null });
    const 읽 = i >= 0 ? (sv.줄 || [])[i] : null;   // v544 고친 수량·그에 따라 다시 셈한 금액은 마우스 올릴 때 읽은 값을 보여 줌
    const 원제 = !읽 ? '' : f === '수량' && c.수고침(i) ? '읽은 수량 ' + 수(읽.수량) : f === '금액' && c.수고침(i) && !c.결[i + '.금액'] ? '읽은 금액 ' + 수(읽.금액) : '';
    if(!e){
      if(f !== '수량' || i < 0 || !(sv.줄 || []).length){ td.textContent = 글자; if(원제) td.title = 원제; return td; }
      e = { k:i + '.' + f, 줄:i, 칸:f, 까닭:[], 빨:false }; 임시 = true;   // 확인할 일 없는 수량도 확정 전엔 고칠 수 있음(색·확정 조건엔 안 셈)
    }
    const 작 = e.까닭.filter(t => /^(인쇄 |계산 |줄 합 |공급가\+세액 )/.test(t)).join(' · ').replace(/\b\d{4}-(?=\d\d-\d\d)/g, '');
    const 덧 = () => { if(작) td.append(h('div', { class:'작글' }, 작)); };
    const k = e.k, 까닭 = e.까닭.join(' · '), 끝 = c.끝남(k);
    const 고 = S.고치는 && S.고치는.id === d.id && S.고치는.파일 === sv.파일 && S.고치는.k === k && !잠김;
    td.title = [까닭, 원제].filter(Boolean).join(' · ');
    const 고치기 = () => { S.고치는 = { id:d.id, 파일:sv.파일, k, 값:속값 == null ? '' : String(속값) }; S.다시(); };
    if(임시 && 잠김){ td.textContent = 글자; return td; }
    if(끝 && !고){
      if(잠김){ td.textContent = 글자; 덧(); return td; }
      if(임시){ td.append(h('div', { class:'칸속' }, h('button', { type:'button', class:'값', on:{ click:고치기 } }, 글자 || '—'), h('button', { type:'button', class:'작', on:{ click:() => 결정(S, d, sv, k, null, td) } }, '원래대로'))); return td; }
      td.append(h('button', { type:'button', class:'값', on:{ click:() => {
        결정(S, d, sv, k, null, td); } } }, 글자 || '—'));
      덧(); return td;
    }
    if(!임시) td.classList.add(e.빨 ? '빨' : '주');
    const 속 = h('div', { class:'칸속' });
    if(임시 && !고){ td.append(h('button', { type:'button', class:'값', title:[원제, '눌러 수량 고치기'].filter(Boolean).join(' · '), on:{ click:고치기 } }, 글자 || '—')); return td; }
    if(고){
      const inp = h('input', { class:'고침', type:'text', inputmode:오른 ? 'decimal' : null, value:S.고치는.값 });
      const 끝내기 = () => { S.고치는 = null; S.다시(); };
      const 담기 = () => {
        let v = inp.value.trim();
        if(오른){ const t = v.replace(/,/g, ''); if((t === '' && 임시) || (t !== '' && isNaN(Number(t)))){ inp.classList.add('나쁨'); return; } v = t === '' ? null : Number(t); }
        else if(f === '날짜' && !/^\d{4}-\d{2}-\d{2}$/.test(v)){ inp.classList.add('나쁨'); inp.title = 'YYYY-MM-DD'; return; }
        S.고치는 = null; 결정(S, d, sv, k, { 방식:'편집', 값:v }, td);
      };
      inp.addEventListener('input', () => { if(S.고치는) S.고치는.값 = inp.value; inp.classList.remove('나쁨'); });
      inp.addEventListener('keydown', ev => { if(ev.key === 'Enter' && !ev.isComposing){ ev.preventDefault(); 담기(); } else if(ev.key === 'Escape') 끝내기(); });
      속.append(inp, 임시 ? '' : 조각(S, sv, e) || '', h('div', { class:'단추들' }, h('button', { type:'button', class:'작 진', on:{ click:담기 } }, '저장'), h('button', { type:'button', class:'작', on:{ click:끝내기 } }, '취소'),
        임시 && 끝 ? h('button', { type:'button', class:'작', on:{ click:() => { S.고치는 = null; 결정(S, d, sv, k, null, td); } } }, '원래대로') : ''));
      requestAnimationFrame(() => requestAnimationFrame(() => { if(inp.isConnected && document.activeElement !== inp) inp.focus(); }));
    }else{
      속.append(h('span', {}, 글자), h('div', { class:'단추들' },
        h('button', { type:'button', class:'작', disabled:잠김, on:{ click:() => { S.고치는 = { id:d.id, 파일:sv.파일, k, 값:속값 == null ? '' : String(속값) }; S.다시(); } } }, '편집'),
        h('button', { type:'button', class:'작', disabled:잠김, on:{ click:() => 결정(S, d, sv, k, { 방식:'패스' }, td) } }, '패스')), 조각(S, sv, e) || '');
    }
    td.append(속); 덧(); return td;
  }

  /* ---- 화면 ---- */
  function 월셈(S, d){
    const 서류 = (d.서류 || []).slice().map(sv => ({ sv, c:서류셈(S, d, sv) }))
      .sort((a, b) => 글(a.c.값(-1, '날짜')).localeCompare(글(b.c.값(-1, '날짜'))) || 글(a.sv.파일).localeCompare(글(b.sv.파일)));
    const 합 = f => 서류.reduce((n, x) => n + (Number(x.c[f]) || 0), 0);
    return { d, 월:d.id.slice(-7), 서류, 건:서류.length, 공급가:합('공급가'), 세액:합('세액'), 합계:합('합계'), 남음:서류.reduce((n, x) => n + x.c.남음, 0) };
  }
  function 폴더잇기(S){
    const 이름들 = S.ctx.폼거래처().concat(S.v), 남 = new Map();
    S.문서.forEach(d => { if(!임자(d, S.연결, 이름들)) 남.set(키(d), 글(d.NAS폴더) || 글(d.거래처) || 키(d)); });
    if(!남.size) return null;
    const sel = h('select', { class:'고름', title:'나스 폴더 잇기', on:{ change:async ev => {
      const k = ev.target.value; if(!k) return;
      try{ await S.ctx.db.pubMerge(자리 + '/_거래처', { 연결:{ [k]:S.v } }); S.연결[k] = S.v; 그림(S); }
      catch(e){ sel.style.borderColor = '#d33'; sel.title = '저장 못 함 ' + (e && (e.code || e.message) || ''); } } } },
      h('option', { value:'' }, '나스 폴더'), [...남].sort((a, b) => a[1].localeCompare(b[1], 'ko')).map(([k, n]) => h('option', { value:k }, n)));
    return h('div', { class:'머리' }, sel);
  }
  /* ---- v539 현진산업 「구매+가공품목 만들기」 — 1~12월 명세에서 고른(동일품) 월별 품목 중 가공 줄을 구매+가공품목(_가공품목_현진산업.줄)에 줄로 더함. 영림원 등록·보내기는 안 건드림.
     후보 = 고른 품목이 월별명세 품목(자재번호 없는 「월품」)이고 ① 영림원보내기에서 「가공」 표시 ② 소재 표기 「(M2.7(E0)…」 있음 ③ 시트·엣지·원장(가공민판·민판) 아님 ④ 기존 구매+가공품목 줄에 없음.
     원장 = 기존 줄 중 같은 소재 표기(M2.7·P15…)의 원장 자재번호(하나로 같을 때만 — 아니면 빈칸=임시). 가공 자재번호·이름·분류는 지어 넣지 않음(빈칸=임시). 달이 달라도 같은 품목은 한 줄 ---- */
  /* v543 제외 낱말 = 영림원 공정등록(_공정)의 실제 공정명에서 뽑음: T조립·조립 → 조립, NC·NC멤브레인 → NC, 경첩보링·보링 → 보링, 엣지(곡면엣지 포함), 재단(재공품재단 포함), 우라홈 + 사장님 말씀 「엣징」. 품명에 있으면 재단/엣지 업체 등 공정 품목이라 현진 구매+가공품이 아님.
     「오버레이」는 현진 자신의 가공 공정(기존 줄 proc)이라 넣지 않음 · 「백색코(M2.7(E0))」·「조혼가공통합」은 공정 이름이지만 소재·다른 거래처 것이라 넣지 않음 */
  const 공정낱말 = /재단|엣지|엣징|보링|조립|우라홈|(^|[^A-Za-z])NC/;
  const 소재표 = t => (글(t).match(/\(([A-Za-z]+\d+(?:\.\d+)?)\(E0\)/) || [])[1] || '';
  async function 가공후보(S){
    const 길 = 폼길 + '/_가공품목_' + S.v, 문서 = (await S.ctx.db.readDoc(길).catch(() => null)) || {}, 줄들 = Array.isArray(문서.줄) ? 문서.줄 : [];
    const t = ((S.원 && S.원.표) || []).find(x => x.이름 === '월별'); if(!t) return { 줄들, 새:[], 길, 까닭:'월별 원자료 없음' };
    const 칸 = t.칸 || [], 품 = 칸.findIndex(k => k === '납품제품명(품목)' || k === '제품명'), 규 = 칸.findIndex(k => k === '규격' || k === '옵션'), 라벨 = new Map();
    (t.줄 || []).forEach(z => { if(z.소) return; const a = 글((z.v || [])[품]), b = 규 >= 0 ? 글(z.v[규]) : ''; if(a) 라벨.set(a + (b ? ' / ' + b : ''), a + '\t' + b); });
    const 고름 = new Set();
    let 문서들 = S.문서 ? 내문서(S) : [];
    if(!S.문서 && S.접두) 문서들 = (await Promise.all(Array.from({ length:12 }, (_, i) => { const id = S.접두 + '_2026-' + String(i + 1).padStart(2, '0'); return S.ctx.db.readDoc(자리 + '/' + id).then(x => x && (x.서류 || []).length ? Object.assign({ id }, x) : null, () => null); }))).filter(Boolean);   // 매입현황 = 문서 목록이 없어 1~12월을 이름으로 읽음
    문서들.forEach(d => 월셈(S, d).서류.forEach(({ sv, c }) => (sv.줄 || []).forEach((_, i) => {
      if(c.삭(i)) return;
      const 이름 = 글(c.값(i, '품목')), own = ((d.줄동일 || {})[sv.파일] || {})[i], l = own && 같은글(own.명세품명) === 같은글(이름) ? own : (S.동일 || {})[동일열쇠(S.v, 이름)];
      if(l && !l.품번 && l.월품 && l.품명) 고름.add(l.품명); })));
    const 있 = new Set(줄들.map(r => r.가공)), 가공 = new Set(((S.폼 && S.폼.줄) || []).filter(z => z.값 && z.값.x_kind === '가공').map(z => 글(z.품목) + '\t' + 글(z.규격)));
    const 원장 = {}; 줄들.forEach(r => { const k = 소재표(글(r.가공).split('\t')[0]), o = 글(r.값 && r.값.o_code); if(k && o) (원장[k] = 원장[k] || new Set()).add(o); });
    const 새 = [], 못 = {}, 셈 = n => { 못[n] = (못[n] || 0) + 1; };
    [...고름].forEach(라 => { const k = 라벨.get(라); if(!k){ 셈('월별 품목 아님'); return; } if(있.has(k)){ 셈('이미 줄 있음'); return; } if(!가공.has(k)){ 셈('가공 표시 없음'); return; } const 이름 = k.split('\t')[0], 소 = 소재표(이름);
      if(공정낱말.test(이름)){ 셈('공정 낱말 포함'); return; }
      if(!소 || /^(가공민판|민판)/.test(이름) || /\(시트\)|^엣지|\(엣지\)/.test(이름)){ 셈('원장·시트·엣지·소재표기 없음'); return; }
      새.push({ 가공:k, 원장:'', 값:(원장[소] && 원장[소].size === 1) ? { o_code:[...원장[소]][0] } : {} }); });
    return { 줄들, 새, 길, 까닭:'고른 월별 품목 ' + 고름.size + ' · ' + (Object.entries(못).map(([n, c]) => n + ' ' + c).join(' · ') || '없음') };
  }
  function 가공단추(S){
    const b = h('button', { type:'button', class:'작' }, '구매+가공품목 만들기');
    b.addEventListener('click', async () => { b.disabled = true;
      try{ const x = await 가공후보(S);   // 누를 때 창고를 다시 읽음(기존 줄은 그대로)
        if(!x.새.length) S.가공알림 = { 글:'새 줄 0', 까닭:x.까닭 };
        else if(confirm('새 ' + x.새.length + '줄을 현진산업 › 구매+가공품목에 추가할까요?')){
          await S.ctx.db.pubMerge(x.길, { 거래처:S.v, 줄:x.줄들.concat(x.새), 고친때:때() });
          S.가공알림 = { 글:x.새.length + '줄 추가 · 현진산업 › 구매+가공품목' }; } }
      catch(e){ console.warn('구매+가공품목 만들기', e); S.가공알림 = { 글:'저장 못 함', 까닭:(e && (e.code || e.message) || '') }; }
      b.disabled = false; S.다시(); });   // 화면이 다시 그려져도 알림은 S 에서 다시 그림
    return b;
  }
  /* ---- v547 「확인사항」 — 월 상세명세서 바로 위. 창고 발주역입력_명세서/{키}_2026-MM 의 새 칸 확인사항:{항목id:{글,완료,때,누가,끝낸때}} (지운 항목 = null). 확정과 무관하게 적을 수 있음 · v549 완료 항목은 창고에 남기고 화면(목록·건수)에서 감춤 ---- */
  /* v550 사장님 12-10 「이 칸에 가려져 읽기가 매우 불편합니다」 — 폭은 화면 따라, 높이는 글 길이만큼(칸 안 스크롤 없음). Enter = 끝냄 */
  function 확인칸(값, 이름, 엔터){
    const t = h('textarea', { class:'확인글', rows:'1', 'aria-label':이름 }); t.value = 값;
    let 폭 = -1; const 맞춤 = () => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + t.offsetHeight - t.clientHeight) + 'px'; };
    t.addEventListener('input', 맞춤);
    t.addEventListener('keydown', ev => { if(ev.key === 'Enter' && !ev.isComposing){ ev.preventDefault(); 엔터(); } });
    if(window.ResizeObserver) new ResizeObserver(() => { if(t.offsetWidth && t.offsetWidth !== 폭){ 폭 = t.offsetWidth; 맞춤(); } }).observe(t);   // 화면에 붙을 때·폭이 바뀔 때
    return t;
  }
  const 한줄로 = t => t.replace(/\s*\n\s*/g, ' ').trim();
  function 확인사항(S, d){
    const 목록 = Object.entries(d.확인사항 || {}).filter(([, x]) => x && typeof x === 'object' && !x.완료).sort((a, b) => 글(a[1].때).localeCompare(글(b[1].때)));
    const 열 = !!(S.확인열림 && S.확인열림[d.id]);
    const 닫열 = () => { S.확인열림 = S.확인열림 || {}; S.확인열림[d.id] = !열; S.다시(); };
    const 머리 = h('button', { type:'button', class:'작', title:목록.length ? '확인사항 · 미처리 ' + 목록.length + '건' : '확인사항', on:{ click:닫열 } }, '확인사항 ' + 목록.length);
    if(!열) return h('div', { class:'머리' }, 머리);
    const 담 = (id, 바꿈) => 저장(S, d, { 확인사항:{ [id]:바꿈 } });
    const 칸줄 = 목록.map(([id, x]) => {
      const inp = 확인칸(x.글 || '', '확인사항', () => inp.blur()); inp.dataset.확인 = id + '|글';
      inp.addEventListener('change', () => { const v = 한줄로(inp.value); if(v && v !== x.글) 담(id, { 글:v }); else if(!v) inp.value = x.글 || ''; });
      const 체크 = h('input', { type:'checkbox', 'aria-label':'처리' });
      체크.addEventListener('change', () => 담(id, 체크.checked ? { 완료:true, 끝낸때:때(), 완료누가:S.ctx.누가() } : { 완료:false, 끝낸때:null, 완료누가:null }));
      const 번 = h('input', { class:'고침', type:'text', value:(Array.isArray(x.명세) ? x.명세 : []).join(' '), 'aria-label':'명세번호', title:'명세번호', style:'width:90px;flex:none' });
      번.dataset.확인 = id + '|번';
      번.addEventListener('change', () => 담(id, { 명세:번.value.split(/[,\s]+/).filter(Boolean) }));
      return h('div', { class:'가로 확인줄' }, 체크, inp, 번, h('button', { type:'button', class:'작', on:{ click:() => { if(confirm('이 확인사항을 지울까요?')) 담(id, null); } } }, '삭제'));
    });
    const 쓰던 = S.새확인 = S.새확인 || {}, 친 = 쓰던[d.id] || {}, 담친 = () => { 쓰던[d.id] = { 글:새.value, 번:새번.value }; };   // 추가 전 치던 글 — 다시 그려도 남김
    const 새 = 확인칸(친.글 || '', '확인사항 추가', () => 더함());
    const 새번 = h('input', { class:'고침', type:'text', value:친.번 || '', 'aria-label':'명세번호', title:'명세번호', style:'width:90px;flex:none' });
    [새, 새번].forEach((t, i) => { t.dataset.확인 = '새|' + i; t.addEventListener('input', 담친); });
    const 더함 = () => { const v = 한줄로(새.value); if(!v) return; const 앞 = { 글:새.value, 번:새번.value }; delete 쓰던[d.id];
      담('t' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), { 글:v, 명세:새번.value.split(/[,\s]+/).filter(Boolean), 완료:false, 때:때(), 누가:S.ctx.누가() }).then(ok => { if(!ok && !쓰던[d.id]) 쓰던[d.id] = 앞; }); };
    return h('div', { class:'칸속', style:'margin:0 0 6px;max-width:100%' }, 머리, 칸줄, h('div', { class:'가로 확인줄' }, 새, 새번, h('button', { type:'button', class:'작', on:{ click:더함 } }, '추가')));
  }
  /* ---- 「N월 명세서」 상세 — 입력폼 거래처 박스와 보드/엣지 매입현황이 같이 씀 ---- */
  function 상세(S, m, 소계){
    const d = m.d, 잠김 = !!d.확정, 달 = Number(m.월.slice(5)) + '월';
    const 확정단추 = 잠김
      ? [h('span', { class:'확', title:[d.확정.누가, 글(d.확정.때).slice(0, 10)].filter(Boolean).join(' · ') }, '확정'),
         h('button', { type:'button', class:'작', on:{ click:() => { if(confirm('확정을 취소할까요?')) 저장(S, d, { 확정:null }); } } }, '확정 취소')]
      : [h('button', { type:'button', class:'작 진', disabled:m.남음 > 0, title:m.남음 ? '확인할 칸 ' + m.남음 : null, on:{ click:ev => 저장(S, d, { 확정:{ 때:때(), 누가:S.ctx.누가() } }, ev.target) } }, '확정')];
    /* v564 경기산업(ctx.묶음 있는 거래처) = 「제품별」 보기가 먼저 · 「명세서」 = 금액 확인 표(전과 같음) */
    const 묶 = S.ctx.묶음 && window.명세묶음 && S.ctx.묶음(S.v), 보기 = 묶 ? S.보기 || '제품별' : '명세서';
    const 보기단추 = 묶 ? ['제품별', '명세서'].map(t => h('button', { type:'button', class:'작' + (t === 보기 ? ' 진' : ''), on:{ click:() => { S.보기 = t; S.고치는 = null; S.다시(); } } }, t)) : null;
    if(보기 === '제품별') return [h('div', { class:'머리' }, h('span', { class:'제목' }, 달 + ' 명세서'), 확정단추, 보기단추), 확인사항(S, d), 명세찾기줄(), 제품별표(S, 묶, m)];
    const 몸 = [];
    let 수합 = 0, 금합 = 0;
    const 열린 = Object.values(d.확인사항 || {}).filter(x => x && typeof x === 'object' && !x.완료 && Array.isArray(x.명세) && x.명세.length);   // v551 열린 확인사항이 가리키는 명세 = 주황 칠, 마우스 올리면 내용
    m.서류.forEach(({ sv, c }) => {
      const 시작 = 몸.length, 글들 = 열린.filter(x => x.명세.some(n => 글(n) === 글(sv.파일))).map(x => 글(x.글));
      const 줄 = (sv.줄 || []).length ? sv.줄 : [{}], n = 줄.length;
      const 돈문제 = [...c.표.values()].some(e => e.빨);
      const 차들 = [];
      if(돈문제) (sv.정정 || []).forEach(x => {
        if(c.삭(Number(x.줄))) return;
        if(x.칸 === '날짜') 차들.push('날짜 ' + 부호(Math.round((Date.parse(x.정정) - Date.parse(x.인쇄)) / 86400000)) + '일');
        if(x.칸 === '수량') 차들.push((n > 1 ? (Number(x.줄) + 1) + '번줄 ' : '') + '수량 ' + 부호(Number(x.정정) - Number(x.인쇄)));
      });
      c.표.forEach(e => { if(!e.빨) return; const t = e.까닭.map(x => (x.match(/ · 차 (.+)$/) || [])[1]).filter(Boolean).pop();
        if(t) 차들.push((e.줄 >= 0 && n > 1 ? (e.줄 + 1) + '번줄 ' : '') + e.칸 + ' ' + t); });
      줄.forEach((_, i) => {
        const tr = h('tr', { 'data-m':sv.파일 + '|' + i }), 삭 = c.삭(i);   /* data-m = 표기능 줄 열쇠(정렬한 채 저장해도 줄 자리 그대로) */
        if(!삭){ 수합 += Number(c.값(i, '수량')) || 0; 금합 += Number(c.값(i, '금액')) || 0; }
        if(i === 0) tr.append(칸(S, d, sv, c, -1, '날짜', undefined, 잠김, n), 칸(S, d, sv, c, -1, '번호', undefined, 잠김, n));
        if(삭){   // v544 삭제한 줄 — 합계·검산·확정 조건에서 빠짐. 확정 전엔 「되돌리기」
          const 품 = h('td', { class:'품', title:'삭제됨' }, h('div', { class:'칸속' }, h('span', {}, 글(c.값(i, '품목'))), h('div', { class:'작글' }, '삭제됨'),
            잠김 ? '' : h('button', { type:'button', class:'작', on:{ click:() => 결정(S, d, sv, i + '.삭제', null, 품) } }, '되돌리기')));
          tr.append(품, ...['수량', '단가', '금액'].map(f => h('td', { class:'n' }, 수(c.값(i, f)))));
          if(i === 0){ const 합 = 칸(S, d, sv, c, -1, '합계', c.합계, 잠김, n); tr.append(합, h('td', { class:'n', rowspan:n > 1 ? n : null }), 가공칸(S, d, sv, c, 잠김, n), h('td', { class:'r1', rowspan:n > 1 ? n : null }, 실명단추(S, sv))); }
          몸.push(tr); return;
        }
        const 품 = 칸(S, d, sv, c, i, '품목', undefined, 잠김, 1); 품.classList.add('품');
        const 붙 = (td, 더) => { if(더.className.includes('주') || 더.className.includes('빨') || 더.querySelector('button')){
          td.append(h('div', { class:'작글' }, 더.dataset.칸, ' '), ...더.childNodes); ['주', '빨'].forEach(x => { if(더.classList.contains(x)) td.classList.add(x); }); if(더.title) td.title = [td.title, 더.title].filter(Boolean).join(' · '); } };
        /* 매입현황 열에 없는 칸(규격·공급가·세액)은 확인할 것이 있을 때만 품목·합계 칸에 붙임 */
        const 있 = (j, f) => c.표.has(j + '.' + f);
        const 얹 = (td, j, f, 보임) => { if(있(j, f)){ const x = 칸(S, d, sv, c, j, f, 보임, 잠김, 1); x.dataset.칸 = f; 붙(td, x); } };
        얹(품, i, '규격');
        const 품칸 = S.ctx.품목 ? 동일칸(S, 품, c.값(i, '품목'), c.값(i, '규격'), m, d, sv, i) : 품;
        if(!잠김 && (sv.줄 || []).length) 품칸.append(h('div', { class:'단추들' }, h('button', { type:'button', class:'작', title:'이 줄을 명세서에서 뺌 · 확정 전엔 되돌릴 수 있음', on:{ click:() => 결정(S, d, sv, i + '.삭제', { 방식:'삭제' }, 품칸) } }, '삭제')));
        tr.append(품칸);
        ['수량', '단가', '금액'].forEach(f => tr.append(칸(S, d, sv, c, i, f, undefined, 잠김, 1)));
        if(i === 0){
          const 합 = 칸(S, d, sv, c, -1, '합계', c.합계, 잠김, n); 얹(합, -1, '공급가', c.공급가); 얹(합, -1, '세액', c.세액);
          const 차 = h('td', { class:'n' + (차들.length ? (돈문제 && !잠김 && c.남음 ? ' 빨' : '') : ''), rowspan:n > 1 ? n : null }, 차들.map(t => h('div', {}, t)));
          tr.append(합, 차, 가공칸(S, d, sv, c, 잠김, n),
            h('td', { class:'r1', rowspan:n > 1 ? n : null }, 실명단추(S, sv)));
        }
        몸.push(tr);
      });
      if(글들.length) 몸.slice(시작).forEach(tr => [...tr.children].forEach(td => { td.classList.add('주'); td.title = [td.title, ...글들].filter(Boolean).join(' · '); }));
    });
    const 차 = 소계 == null || isNaN(소계) ? 0 : m.합계 - 소계;
    몸.push(h('tr', { class:'sub' }, h('td', { colspan:'3' }, '[' + 달 + ' 합계] ' + m.건 + '장'), h('td', { class:'n' }, 수(수합)), h('td', {}), h('td', { class:'n' }, 수(금합)),
      h('td', { class:'n' + (차 ? ' 빨' : ''), title:차 ? '월별명세 소계 ' + 수(소계) + ' · 차 ' + 부호(차) : null }, 수(m.합계), 차 ? h('div', { class:'작글' }, '소계 ' + 수(소계) + ' · 차 ' + 부호(차)) : ''),
      h('td', { class:'n' }, 차 ? '합계 ' + 부호(차) : ''), h('td', { class:'r2' }), h('td', { class:'r1' })));
    const 숫 = { 수량:1, 단가:1, 금액:1, 합계:1, 차이:1 };
    const 알 = S.가공알림, 알림 = 알 ? h('span', { class:'작글', title:알.까닭 || null }, 알.글) : null;
    return [h('div', { class:'머리' }, h('span', { class:'제목' }, 달 + ' 명세서'), 확정단추, 보기단추, /현진/.test(S.v) && S.원 ? [가공단추(S), 알림] : null),
      확인사항(S, d),
      명세찾기줄(),
      h('div', { class:'tw' }, h('table', { class:'dpr-t 명세표', 표이름:'명세서|' + d.id },
        h('thead', {}, h('tr', {}, ['날짜', '번호', '품목', '수량', '단가', '금액', '합계', '차이', '도착 외주가공처', '실명세서'].map(t => h('th', { class:t === '도착 외주가공처' ? 'r2' : t === '실명세서' ? 'r1' : null }, t)))),
        h('tbody', {}, 몸)))];
  }
  function 틀고정(el){   /* 오른쪽 두 칸 — 실명세서 칸 폭을 따라감 */
    el.querySelectorAll('th.r1').forEach(t => { if(window.ResizeObserver) new ResizeObserver(() => t.closest('table').style.setProperty('--r1', t.offsetWidth + 'px')).observe(t); });
  }
  /* v542 공용 「자리지킴」(뿌리, 다시 그리는 함수) — 다시 그리기 앞뒤로 쪽 스크롤 · 표 안 가로·세로 스크롤을 재어 두었다 되돌림(바로 + 다음 화면 한 번 더: 칸넓이가 입혀져 폭이 바뀐 뒤).
     입력폼·매입현황의 명세서·구매+가공품목이 같이 씀. 열린 상태·고르던 줄은 각 화면 상태(S·가공고친)에 있어 그대로. */
  const 자리칸 = '.tw, .표통, .표통>.표';
  function 자리지킴(뿌리, 그림){
    const 옛 = [...뿌리.querySelectorAll(자리칸)].map(t => [t.scrollLeft, t.scrollTop]), x = window.scrollX, y = window.scrollY;
    const 복 = () => { [...뿌리.querySelectorAll(자리칸)].forEach((t, i) => { if(옛[i] && (t.scrollLeft !== 옛[i][0] || t.scrollTop !== 옛[i][1])){ t.scrollLeft = 옛[i][0]; t.scrollTop = 옛[i][1]; } });
      if(window.scrollX !== x || window.scrollY !== y) window.scrollTo(x, y); };
    const 값 = 그림(); 복(); requestAnimationFrame(복); return 값;
  }
  function 다시그림(S, 그리){
    const a = document.activeElement, 열 = S.el.contains(a) && a.dataset.확인, 든 = 열 && [a.value, a.selectionStart, a.selectionEnd];   // 확인사항 칸을 치는 중 — 글·초점·커서를 새 칸으로 옮김
    자리지킴(S.el, () => { S.el.replaceChildren(...그리()); 틀고정(S.el); });
    const n = 열 && [...S.el.querySelectorAll('[data-확인]')].find(x => x.dataset.확인 === 열); if(!n) return;
    if(n.value !== 든[0]){ let 됨 = false; n.value = 든[0]; n.addEventListener('change', () => { 됨 = true; }); n.addEventListener('blur', () => { if(!됨) n.dispatchEvent(new Event('change')); }, { once:true }); }   // 옮긴 글은 더 안 쳐도 칸을 나갈 때 저장
    n.focus({ preventScroll:true }); n.setSelectionRange(든[1], 든[2]);
  }

  /* ---- 월별명세 (거래처 박스) — 매입현황 원자료(발주역입력_보드매입/{시트})와 같은 표. 원자료에 그 달이 없으면 명세서 서류로 같은 모양 ---- */
  const 표기열쇠 = (품목, 규격) => [품목, 규격].map(t => String(t ?? '').normalize('NFKC').replace(/\s+/g, '').toLowerCase()).join('|');
  const 월칸 = ['월', '납품제품명(품목)', '자재명', '자재번호', '수량', '규격', '공급가액(원)', '부가세(원)', '합계금액(원)', '품목별 구매비율(%)', '단가(원)'];
  function 등록자재(S){
    const 표 = new Map(), f = S.폼 || {}, 목록 = (S.ctx.품목 && S.ctx.품목()) || [];
    (Array.isArray(f.연결) ? f.연결 : []).forEach(x => {
      if(표.has(x.열쇠)) return;
      const 자 = (((f.결과 || {})[x.줄품목 + '\t' + x.줄규격]) || {}).자재;
      if(자 && 자.상태 === '완료'){ 표.set(x.열쇠, [x.자재명, 자.자재번호 || x.자재번호]); return; }
      const 번 = (((f.완료보관 || {})[x.줄품목 + '\t' + x.줄규격]) || {}).자재번호 || x.자재번호;   // 매입현황 월별명세와 같게 — 완료보관 번호(지금도 등록 품목일 때)
      if(번 && 목록.some(v => v.code === 번)) 표.set(x.열쇠, [x.자재명, 번]);
    });
    return 표;
  }
  function 서류월표(S, m){
    const 모 = new Map(), 합 = { 수:0, 공:0, 세:0, 합:0 }, 달 = Number(m.월.slice(5)) + '월';
    m.서류.forEach(({ sv, c }) => {
      const 별도 = sv.금액방식 === '별도', 단포 = sv.금액방식 === '단가포함';
      (sv.줄 || []).forEach((_, i) => {
        if(c.삭(i)) return;
        const 품 = 글(c.값(i, '품목')), 규 = 글(c.값(i, '규격')), q = Number(c.값(i, '수량')) || 0, 단 = c.값(i, '단가'), 금 = Number(c.값(i, '금액')) || 0;
        const k = [품, 규, 단].join('\t'), z = 모.get(k) || { 품, 규, 단, 수:0, 공:별도 || !단포 ? 0 : null, 세:별도 || 단포 ? null : 0, 합:별도 ? null : 0 };
        z.수 += q;
        if(별도) z.공 += 금;
        else if(단포) z.합 += 금;
        else { const g = 단 != null ? Math.round(q * 단) : Math.round(금 / 1.1); z.공 += g; z.세 += 금 - g; z.합 += 금; }
        모.set(k, z); 합.수 += q;
      });
      합.공 += Number(c.공급가) || 0; 합.세 += Number(c.세액) || 0; 합.합 += Number(c.합계) || 0;
    });
    const 율 = v => v == null || !합.합 ? '' : (v / 합.합 * 100).toFixed(1) + '%';
    const 줄 = [...모.values()].map((z, i) => ({ v:[i ? '' : 달, z.품, '', '', 수(z.수), z.규, 수(z.공), 수(z.세), 수(z.합), 율(z.합), 수(z.단)] }));
    줄.push({ 소:true, v:['', '[' + 달 + ' 소계]', '', '', 수(합.수), '', 수(합.공), 수(합.세), 수(합.합), '100.0%', ''] });
    return { 제목:'', 칸:월칸, 줄 };
  }
  function 월명세(S, m){
    const 달 = Number(m.월.slice(5)) + '월', t = m.월 < '2026' ? null : ((S.원 && S.원.표) || []).find(x => x.이름 === '월별');   // v15 2025 문서 = 2026 월별명세와 안 맞춤(서류로 만든 표)
    let 칸들, 줄, 제목, 수칸 = [], 원 = false;
    const 있 = t && (t.줄 || []).filter(z => z.월 === 달);
    if(있 && 있.length){
      원 = true; 제목 = 글(S.원.제목); 수칸 = t.수 || [];
      const 품 = (t.칸 || []).findIndex(k => k === '납품제품명(품목)' || k === '제품명'), 규 = (t.칸 || []).findIndex(k => k === '규격' || k === '옵션');
      칸들 = t.칸.slice(); 칸들.splice(품 + 1, 0, '자재명', '자재번호');
      줄 = 있.map(z => { const v = (z.v || []).slice(), 이름 = 글(v[품]), x = !z.소 && 이름 && 등록자재(S).get(표기열쇠(이름, 규 >= 0 ? 글(v[규]) : '')) || ['', ''];
        v.splice(품 + 1, 0, x[0], x[1]); return { 소:z.소, v }; });
      수칸 = 수칸.slice(); 수칸.splice(품 + 1, 0, 0, 0);
    }else{ const x = 서류월표(S, m); 칸들 = x.칸; 줄 = x.줄; 제목 = x.제목; 수칸 = x.칸.map(k => /수량|\(원\)|%/.test(k)); }
    const i합 = 칸들.findIndex(k => /합계금액/.test(k));
    const 소줄 = 줄.find(z => z.소 && z.v.some(v => 글(v) === '[' + 달 + ' 소계]'));
    const 소계 = 원 && 소줄 && i합 >= 0 ? Number(String(소줄.v[i합]).replace(/[^0-9.-]/g, '')) : null;
    return { 소계, el:[제목 ? h('div', { class:'머리' }, h('span', { class:'제목' }, 제목)) : '',
      h('div', { class:'tw' }, h('table', { class:'dpr-t 명세표' }, h('thead', {}, h('tr', {}, 칸들.map(k => h('th', {}, k)))),
        h('tbody', {}, 줄.map(z => h('tr', { class:z.소 ? 'sub' : null }, 칸들.map((_, i) => h('td', { class:수칸[i] ? 'n' : null }, 글(z.v[i]))))))))] };
  }
  function 그림(S){
    const 월들 = 내문서(S).map(d => 월셈(S, d));
    if(!월들.length){ S.el.replaceChildren(폴더잇기(S) || h('div', { class:'empty' }, '없습니다.')); return; }
    const m = 월들.find(x => x.월 === S.월) || 월들.find(x => x.월 >= '2026') || 월들[0]; S.월 = m.월;
    다시그림(S, () => {
      const 고름 = h('div', { class:'머리' }, 월들.map(x => h('button', { type:'button', class:'작 월' + (x === m ? ' 진' : x.d.확정 ? ' 확' : ''),
        title:x.d.확정 ? '확정' : x.남음 ? '확인할 칸 ' + x.남음 : null, on:{ click:() => { S.월 = x.월; S.고치는 = null; 그림(S); } } }, (x.월 < '2026' ? x.월.slice(2, 4) + '년 ' : '') + Number(x.월.slice(5)) + '월')));
      const w = 월명세(S, m);
      return [고름, ...w.el.filter(Boolean), ...상세(S, m, w.소계)];
    });
  }
  const 시트키 = t => 정규(글(t).replace(/\([^)]*\)/g, ''));
  async function 원읽기(S){
    const 길 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_보드매입';
    const 다 = await S.ctx.db.readCol(길).catch(() => []);
    const 이름 = new Set([시트키(S.v)].concat(내문서(S).map(d => 시트키(키(d)))));
    const x = 다.find(d => 이름.has(시트키(d.id)) && (d.표 || []).some(t => t.이름 === '월별'));
    S.원 = x || null;
    S.폼 = x ? await S.ctx.db.readDoc(폼길 + '/' + x.id).catch(() => null) : null;
  }
  async function 읽기(S){
    try{
      const 다 = await S.ctx.db.readCol(자리);
      S.연결 = ((다.find(d => d.id === '_거래처') || {}).연결) || {};
      S.별칭 = ((다.find(d => d.id === '_별칭') || {}).별칭) || {};
      S.동일 = ((다.find(d => d.id === '_동일품') || {}).줄) || {};
      S.문서 = 다.filter(d => /_202[56]-\d{2}$/.test(d.id));   // v15 2025년도(다성씨앤씨 12-26)
      await Promise.all([가공받기(S), 원읽기(S)]);
      그림(S);
    }catch(e){ console.warn('거래명세서 읽기', e); S.el.replaceChildren(h('div', { class:'empty', style:'background:#FFD9D6', title:e && (e.code || e.message) || '' }, '—')); }
  }
  /* ---- 동일품 (v506) — 명세서에 적힌 품명 ↔ 입력폼 등록완료 품목. 창고 발주역입력_명세서/_동일품 {줄:{열쇠:{거래처, 명세품명, 품번, 품명, 확인:{때,누가}|null}}}.
     연결을 읽는 곳 = 동일품.찾기 하나(발주등록도 이것을 쓴다). 품목목록 = [{code,name,spec}] (아직 못 읽었으면 null). */
  const 같은글 = t => 글(t).toLowerCase().replace(/\s+/g, '');
  const 동일열쇠 = (거, 품명) => 정규(거) + '|' + 같은글(품명);
  function 찾기(줄들, 거, 품명, 규격, 목록){
    const a = 같은글(품명), 붙 = a + 같은글(규격);
    const 그 = 목록.find(x => { const n = 같은글(x.name), sp = 같은글(x.spec); return n && (n === a || (sp && (n + '(' + sp + ')' === a || n + sp === 붙))); });
    if(그) return { 상태:'등록', 품번:그.code, 품명:그.name };
    const l = (줄들 || {})[동일열쇠(거, 품명)], x = l && 목록.find(v => v.code === l.품번);
    if(l && l.월품 && !l.품번 && l.품명) return { 상태:l.확인 ? '확인' : '미확인', 품번:'', 품명:l.품명, 확인:l.확인 || null };   // 월별명세에는 있고 자재번호가 아직 없는 품목
    if(!x) return { 상태:'없음', 품번:'', 품명:'' };
    return { 상태:l.확인 ? '확인' : '미확인', 품번:x.code, 품명:x.name, 확인:l.확인 || null };
  }
  function 품고름(목록, 품번){
    const sel = h('select', { class:'고름', 'aria-label':'품명' }, h('option', { value:'' }, ''), 목록.slice().sort((a, b) => 글(a.name).localeCompare(글(b.name), 'ko')).map(x => h('option', { value:x.code }, x.name)));
    sel.value = 품번 || ''; return sel;
  }
  async function 동일저장(ctx, 줄들, 거, 품명, 바꿈, td, 다시){
    const k = 동일열쇠(거, 품명), 새 = Object.assign({ 거래처:거, 명세품명:품명 }, 바꿈);
    try{ await ctx.db.pubMerge(자리 + '/_동일품', { 줄:{ [k]:새 } }); 줄들[k] = Object.assign({}, 줄들[k], 새); 다시(); }
    catch(e){ console.warn('동일품 저장', e); td.classList.add('못'); td.title = '저장 못 함 ' + (e && (e.code || e.message) || ''); }
  }
  /* 「N월 명세서」의 고르는 목록 = 그 거래처 그 달 월별명세 표의 품목(원자료에 그 달이 없으면 명세서 서류로 만든 월별 표) */
  function 월목록(S, m){
    const 달 = Number(m.월.slice(5)) + '월', t = m.월 < '2026' ? null : ((S.원 && S.원.표) || []).find(x => x.이름 === '월별'), 모 = new Map();
    const 담 = (이름, 규, 번) => { if(!이름) return; const 이 = 이름 + (규 ? ' / ' + 규 : ''), 값 = 번 || '~' + 이; if(!모.has(값)) 모.set(값, { code:값, name:이 }); };
    const 있 = t && (t.줄 || []).filter(z => z.월 === 달 && !z.소);
    if(있 && 있.length){
      const 품 = (t.칸 || []).findIndex(k => k === '납품제품명(품목)' || k === '제품명'), 규 = (t.칸 || []).findIndex(k => k === '규격' || k === '옵션'), 등 = 등록자재(S);
      있.forEach(z => { const 이름 = 글((z.v || [])[품]), g = 규 >= 0 ? 글(z.v[규]) : ''; 담(이름, g, 글((등.get(표기열쇠(이름, g)) || [])[1])); });
    }else m.서류.forEach(({ sv, c }) => (sv.줄 || []).forEach((_, i) => { if(!c.삭(i)) 담(글(c.값(i, '품목')), 글(c.값(i, '규격')), ''); }));
    return [...모.values()];
  }
  /* 고름 + 「확인」 — 고르기만 하면 미확인. 월 = 「N월 명세서」의 월목록(없으면 「동일품」 메뉴 = 그 거래처 품목) */
  function 동일단추(ctx, 줄들, 거, 품명, r, 목록, td, 다시, 월, 담길){   /* 담길 = 명세 줄 하나에 저장(없으면 「동일품」 메뉴의 품명 연결) */
    const 연 = ctx.연결목록 && ctx.연결목록(거);   // 진아산업 = 품목등록업로드 공정흐름 NC멤브레인 품목만(월별명세 목록 대신). 이미 고른 값은 남김
    const 내 = ctx.거래처품목 && new Set(ctx.거래처품목(거));   // 고르는 목록 = 그 거래처 품목만(이미 고른 값은 남김). 맞춰 보기(찾기)는 전체 목록 그대로
    const 값 = r.품번 || (r.품명 ? '~' + r.품명 : '');
    const 고를 = (연 ? 목록.filter(x => 연.some(y => y.code === x.code)) : 월 || (내 ? 목록.filter(x => 내.has(x.code)) : 목록)).slice();
    if(값 && !고를.some(x => x.code === 값)) 고를.push(목록.find(x => x.code === 값) || { code:값, name:r.품명 });   // 이미 고른 값은 남김
    const sel = 품고름(고를, 값), b = h('button', { type:'button', class:'작', disabled:!sel.value }, '확인');
    const 담 = 확 => { const o = 고를.find(v => v.code === sel.value), 월품 = !!o && o.code.startsWith('~'), x = o && !월품 ? 목록.find(v => v.code === o.code) : null;
      const 바꿈 = { 품번:o && !월품 ? o.code : '', 품명:o ? (x || o).name : '', 월품, 확인:확 && o ? { 때:때(), 누가:ctx.누가() } : null };
      if(담길) 담길(바꿈); else 동일저장(ctx, 줄들, 거, 품명, 바꿈, td, 다시); };
    sel.addEventListener('change', () => 담(false)); b.addEventListener('click', () => 담(true));
    return h('div', { class:'단추들' }, sel, b);
  }
  /* v538 「N월 명세서」에서 고름·확인·풀기 = 그 줄만: 그 달 문서 줄동일.{파일}.{줄}. 줄 값이 없으면 앞서 저장한 품명 연결(_동일품, 읽기만)을 보여 줌 */
  /* v560 묶음 연결 — ctx.묶음(거래처) 이 {제품들, 원장(두께)} 를 주는 거래처(입력폼 = 경기산업)만. 셈 = 명세묶음.js.
     머리줄(대표 제품명) = 제품 고름 + 원장 고름(그 두께 입력폼 완료 보드) · 속줄(사이즈) = 그 제품 부속(같은 규격 부속 모두 한 칸)만.
     저장 = 그 달 문서 줄동일.{파일}.{줄} (다른 거래처 「N월 명세서」 줄 연결과 같은 자리) · 자동 = {때, 근거} 가 있으면 자동으로 넣은 값.
     색: 회색 = 자동(확실 — 저장 전이어도 셈으로 보임) · 주황 = 애매·사람이 고름(확인 전) · 빨강 = 못 찾음 · 색 없음 = 확인. 까닭·후보는 마우스. */
  const 짧 = n => 글(n).split('_').pop();
  function 묶음보기(S, 묶, d, sv){
    const 결 = ((d.결정 || {})[sv.파일]) || {}, 빼 = (sv.줄 || []).map((_, i) => 삭제됨(결, i) ? 1 : 0).join(''), 캐 = S.묶캐 = S.묶캐 || new WeakMap(), x = 캐.get(sv);
    if(x && x.P === 묶.제품들 && x.빼 === 빼) return x;
    const y = { P:묶.제품들, 빼, 머리:new Map(), 속:new Map() };
    window.명세묶음.묶기(sv.줄, i => 삭제됨(결, i)).forEach(g => { g.판 = 묶.제품들 ? window.명세묶음.맞추기(g, 묶.제품들) : null; y.머리.set(g.i, g); g.줄.forEach(l => y.속.set(l.i, { g, l })); });
    /* v562 낱줄 — 묶음 아닌 줄(재단 단일 부속 · 엣지 · 재단비) */
    const 묶인 = new Set([...y.머리.keys(), ...y.속.keys()]); y.낱 = new Map();
    if(window.명세묶음.낱줄) window.명세묶음.낱줄(sv.줄, i => 삭제됨(결, i), 묶인).forEach(o => { o.판 = 묶.제품들 ? window.명세묶음.낱맞추기(o, 묶.제품들, 묶.엣지단가) : null; y.낱.set(o.i, o); });
    캐.set(sv, y); return y;
  }
  const 원 = n => Number(n || 0).toLocaleString('ko-KR');
  function 엣지글(e){ if(!e) return '';
    return '엣지 ' + e.한 + 'mm/개 ≈ ' + [e.a ? 'W' + e.a : '', e.b ? 'D' + e.b : ''].filter(Boolean).join('·') + ' ' + e.L + 'mm' + (e.두께 == null ? ' · 두께 ?(단가 ' + 원(e.단가) + ')' : ' · ' + e.두께 + 'T(M당 ' + 원(e.단가) + ')') + ' · 차 ' + e.차 + 'mm' + (e.맞 ? '' : ' (안 맞음)'); }
  /* 원장 고름 — 묶음 머리줄·재단비 줄 같은 칸(그 줄 줄동일 .원장) */
  function 원장고름(S, 묶, d, sv, i, t, 품목, td, 머값){
    const 원목 = (묶.원장 && 묶.원장(t)) || [], 원값 = (머값 && 머값.원장 && 머값.원장.code) || '';
    const os = 원목.slice(); if(원값 && !os.some(o => o.code === 원값)) os.unshift({ code:원값, name:머값.원장.name || 원값 });
    const sel = h('select', { class:'고름', 'aria-label':'원장', title:t + 'T 원장' }, h('option', { value:'' }, ''), os.map(o => h('option', { value:o.code }, o.name)));
    sel.value = 원값;
    /* v12(v570) 분배 방 사장님 「선택목록에 등록완료된 거래처필터링으로 필터링되게 해주세요 이와관련 모든 선택목록 거래처 필터링은 기본 입니다.」
       — 누르면 공용 고르기 창(../발주역입력/표입력.js 표입력.창: 찾기 · 거래처 체크 기본 모두 · 이 기기 기억) · 줄 = 그 두께 입력폼 자재 완료 원장 · 업 = 구매단가 완료 거래처.
       저장값이 입력폼 자재 완료 아님 = 빨강(지우지 않음 · 마우스 까닭). 창이 없으면(표입력.js 못 받음) 원래 select 그대로. */
    if(원값 && 묶.완료 && 묶.완료(원값) === false){ sel.classList.add('등록아님'); sel.title = '입력폼 자재등록 완료 아님 — ' + 원값 + '\n' + t + 'T 원장'; }
    const 빈 = '\u0000빈', 업 = c => (묶.업 && 묶.업(c)) || [];
    const 열 = e => { if(!window.표입력 || !표입력.창) return; e.preventDefault(); e.stopPropagation();
      표입력.창(sel, [{ v:빈, 표:'\u00a0' }].concat(원목.map(o => { const u = 업(o.code); return { v:o.code, 글:o.name, 업:u, 덧:u.join(' · ') }; })), '입력폼:경기산업원장', v => {
        const c = v === 빈 ? '' : v; if(sel.value === c) return; sel.value = c; sel.dispatchEvent(new Event('change')); }); };
    sel.addEventListener('mousedown', 열); sel.addEventListener('touchend', 열);
    sel.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') 열(e); });
    sel.addEventListener('change', () => { const o = os.find(z => z.code === sel.value);
      저장(S, d, { 줄동일:{ [sv.파일]:{ [i]:{ 거래처:S.v, 명세품명:품목, 원장:o ? { code:o.code, name:o.name, 때:때(), 누가:S.ctx.누가() } : null } } } }, td); });
    return h('div', { class:'단추들' }, sel);
  }
  /* v564 고르는 목록 좁히기 — 실명세서 두께·사이즈(+색) 기준.
     낱줄: 셈 후보(사이즈 10mm·두께·색·이름·엣지)가 있으면 그것만 · 없으면 같은 두께(+색) 부속 중 차 30mm → 60mm 안 → 그래도 없으면 가까운 10.
     묶음 제품: 셈 후보 + 사이즈 줄 반 이상이 그 두께 부속에 맞는 제품(색 맞음) · 없으면 한 줄이라도 맞는 제품. 고른 것이 목록 밖이면 맨 앞에 더함. */
  const 사차 = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  const 글색2 = n => /아이보리/.test(n) ? ['iv'] : /발리/.test(n) ? ['bo'] : /백|화이트/.test(n) ? ['wt', 'wta', 'wth', 'uv'] : null;
  const 판색 = q => 글(q.판).split('_').pop();
  function 낱고를(o, P){
    if(o.판 && o.판.후보.length) return o.판.후보;
    const 색 = 글색2(o.종류 === '엣지' ? o.짝이름 || '' : o.이름 || '');
    for(const 색씀 of 색 ? [true, false] : [false]){
      const 다 = [];
      P.forEach(p => p.부.forEach(q => { if(!q.s || (o.t != null && q.t !== o.t)) return; if(색씀 && !색.includes(판색(q))) return; 다.push({ p, q, d:사차(o.s, q.s) }); }));
      if(!다.length) continue;
      다.sort((a, b) => a.d - b.d);
      for(const 한 of [30, 60]){ const f = 다.filter(x => x.d <= 한); if(f.length) return f.slice(0, 40); }
      return 다.slice(0, 10);
    }
    return [];
  }
  function 제품고를(g, P, 고른){
    const M = window.명세묶음, 후 = g.판 ? g.판.후보.map(c => c.p) : [], 색 = 글색2(g.이름);
    const 맞 = p => { const 부 = M.부속들(p, g.t); return g.줄.filter(l => 부.some(q => 사차(l.s, q.s) <= M.허용)).length; };
    let 덧 = P.filter(p => !후.includes(p) && (!색 || 색.some(c => p.색.has(c)))).map(p => [p, 맞(p)]).filter(x => x[1] > 0);
    const 반 = 덧.filter(x => x[1] * 2 >= g.줄.length); if(반.length) 덧 = 반;
    const 다 = 후.concat(덧.sort((a, b) => b[1] - a[1] || 글(a[0].품명).localeCompare(글(b[0].품명), 'ko')).map(x => x[0]));
    if(고른 && !다.some(p => p.품번 === 고른.품번)) 다.unshift(고른);
    return 다;
  }
  /* v567 사장님 12-14 「실명세서를 읽은 사이즈 표기 자체가 틀리네요 800*480 을 810*480으로 읽고 확정했어요 사이즈도 확실하지 않으면 실명세를 보고 확정하게 합시다」
     읽은 사이즈 ≠ 부속 규격(차 1mm 이상) = 회색 자동 아님 → 주황 · 그 서류 「실명세서」를 연 뒤에만 「확인」 눌림(S.본[파일]). 원본 읽은 값·저장값은 안 고침. */
  const 규차 = (s, 규) => { const b = s && window.명세묶음.크기(규); return b ? 사차(s, b) : 0; };
  const 차글 = (s, 규, d) => '읽음 ' + s.join('×') + ' · 부속 ' + 규 + ' · 차 ' + d + 'mm';
  function 실명막(S, sv, b){ if(S.본 && S.본[sv.파일]) return b; b.disabled = true; b.title = '실명세서 먼저';
    S.막힌 = S.막힌 || {}; (S.막힌[sv.파일] = S.막힌[sv.파일] || []).push(b); return b; }
  function 실명봄(S, sv){ (S.본 = S.본 || {})[sv.파일] = 1; ((S.막힌 || {})[sv.파일] || []).forEach(b => { if(b.isConnected){ b.disabled = false; b.title = ''; } }); if(S.막힌) delete S.막힌[sv.파일]; }
  const 실명단추 = (S, sv) => h('button', { type:'button', class:'작', on:{ click:ev => { const b = ev.currentTarget; 실명세서(S.ctx, sv.사진 || sv.원본).then(ok => { b.style.background = ok ? '' : '#FFD9D6'; b.title = ok ? '' : '열지 못함(팝업 허용 확인)'; if(ok) 실명봄(S, sv); }); } } }, '실명세서');
  /* 낱줄 고름 드롭 — 제품마다 묶음(optgroup = 제품명) · 줄 = 부속 짧은 이름 + 규격 + 엣지 면·두께. 값 = 제품 품번|부속 */
  const 낱키 = (p, q) => (p ? p.품번 : '') + '|' + (q.품번 || '~' + q.품명);
  function 부엣글(q){ const M = window.명세묶음, e = M.부속엣지 && M.부속엣지(q), t = M.엣두께 && M.엣두께(q.필);
    return e ? [e.a ? 'W' + e.a : '', e.b ? 'D' + e.b : ''].filter(Boolean).join('·') + (t ? ' ' + t + 'T' : '') : ''; }
  function 낱드롭(고를, 값키){
    const 묶 = new Map(); 고를.forEach(x => { const k = x.p ? x.p.품번 : ''; if(!묶.has(k)) 묶.set(k, { p:x.p, xs:[] }); if(!묶.get(k).xs.some(y => 낱키(y.p, y.q) === 낱키(x.p, x.q))) 묶.get(k).xs.push(x); });
    const sel = h('select', { class:'고름', 'aria-label':'품명' }, h('option', { value:'' }, ''),
      [...묶.values()].map(b => h('optgroup', { label:b.p ? b.p.품명 : '—' }, b.xs.map(x => h('option', { value:낱키(x.p, x.q) }, [짧(x.q.품명), x.q.규, 부엣글(x.q)].filter(Boolean).join(' '))))));
    sel.value = 값키 || ''; return sel;
  }
  /* 낱줄 값 풀기 — 저장값(내) → {p, q} · 자동(추정) → {p, q} */
  function 낱값(o, P, 내, 고를){
    const 자동 = o.판 && o.판.판정 === '추정' ? { p:o.판.후보[0].p, q:o.판.후보[0].q } : null;
    if(!(내 && (내.품번 || 내.품명))) return { 고른:null, 자동 };
    const 같 = q => (내.품번 && q.품번 === 내.품번) || (!내.품번 && q.품명 === 내.품명);
    let x = 고를.find(y => 같(y.q) && (!내.제품 || (y.p && y.p.품번 === 내.제품)));
    if(!x){ const p = (내.제품 && P.find(p => p.품번 === 내.제품)) || P.find(p => p.부.some(같)); const q = p && p.부.find(같); x = { p:p || null, q:q || { 품번:내.품번, 품명:내.품명, 규:내.규 || '' } }; }
    return { 고른:{ p:x.p, q:x.q }, 자동 };
  }
  const 줄값 = (S, sv, o, p, q, 확) => ({ 거래처:S.v, 명세품명:글(((sv.줄 || [])[o.i] || {}).품목), 종류:o.종류, 제품:p ? p.품번 : '', 품번:q ? q.품번 : '', 품명:q ? q.품명 : '', 규:q ? q.규 : '', 월품:!!q && !q.품번,
    엣지:o.판 && o.판.엣 ? { 면:[o.판.엣.a ? 'W' + o.판.엣.a : '', o.판.엣.b ? 'D' + o.판.엣.b : ''].filter(Boolean).join('·'), 길이:o.판.엣.L, 두께:o.판.엣.두께 } : null,
    확인:확 && q ? { 때:때(), 누가:S.ctx.누가() } : null, 자동:null });

  /* v564 경기산업 「제품별」 보기 — 사장님 12-13 「경기산업 월별 상세 제품별 부속/ 재단,엣지 공정별 보기좋게 구성 … 이 제품명 아래에 이 부속들이 있는 거다~ 라는 게 명세서에서 잘 보여야지 …
     특정 부속 몇 개만 시킨 발주도 이 부속이 어느 제품의 어느 부속이다~ 이걸 알 수 있게 확정 … 확정시 선택목록은 되도록 실명세서에 나타난 두께 표시 사이즈 표시를 최대한 적용하여 선택폭을 줄여 … 지금의 폼을 유지할 필요 없어」.
     열 = 날짜 · 명세서(적힌 글) · 제품 · 부속 · 재단 · 엣지 · 원장. 서류마다 줄:
     묶음(대표 제품명 + 사이즈 줄) = 제품 칸 하나(행 합침) 아래 부속 줄 · 낱 재단 줄 = 같은 사이즈 엣지 줄과 한 줄(재단·엣지 칸) · 붙은 낱줄이 같은 제품이면 제품 칸 합침 ·
     재단비 줄 = 재단 칸(매 × 단가) + 원장 고름 · 그 밖 줄 = 명세서 글만. 저장 = 「명세서」 보기와 같은 줄동일 칸(낱 재단 줄 고름·확인 = 짝 엣지 줄도 같은 부속). 확정 단추·확인 칸 셈 안 바뀜. */
  function 제품별표(S, 묶, m){
    const d = m.d, M = window.명세묶음, P = 묶.제품들 || [], 몸 = [];
    const 명글 = z => [글(z.품목), 글(z.규격)].filter(Boolean).join(' · ');
    const 누 = () => ({ 때:때(), 누가:S.ctx.누가() });
    m.서류.forEach(({ sv, c }) => {
      const x = 묶음보기(S, 묶, d, sv), 줄동 = (d.줄동일 || {})[sv.파일] || {}, 줄들 = sv.줄 || [];
      const 내 = j => { const z = 줄동[j]; return z && 같은글(z.명세품명) === 같은글(글((줄들[j] || {}).품목)) ? z : null; };
      const 줄 = [], 붙은엣 = new Set();
      줄들.forEach((z, i) => {
        if(c.삭(i) || x.속.has(i)) return;
        if(x.머리.has(i)){ 줄.push({ 꼴:'묶', g:x.머리.get(i) }); return; }
        const o = x.낱.get(i);
        if(!o){ 줄.push({ 꼴:'기타', i }); return; }
        if(o.종류 === '재단비'){ 줄.push({ 꼴:'재단비', o }); return; }
        if(o.종류 === '재단' && o.짝엣지 && !붙은엣.has(o.짝엣지.i)){ const e = x.낱.get(o.짝엣지.i), 나 = 내(o.i), 저 = e && 내(e.i);
          if(e && (!저 || 저.자동 || (나 && 저.품번 === 나.품번))){ 붙은엣.add(e.i); 줄.push({ 꼴:'낱', o, e }); return; } }
        줄.push({ 꼴:'낱', o });
      });
      const 남 = 줄.filter(r => !(r.꼴 === '낱' && r.o.종류 === '엣지' && 붙은엣.has(r.o.i)));
      /* 줄 → tr 들 */
      const trs = [], 제품칸 = [];   // 제품칸 = [{td, 키}] 낱줄 붙은 같은 제품 합침
      남.forEach(r => {
        if(r.꼴 === '기타'){ const tr = h('tr', {}, h('td', { class:'명' }, 명글(줄들[r.i])), h('td', {}), h('td', {}), h('td', {}), h('td', {}), h('td', {})); trs.push(tr); 제품칸.push(null); return; }
        if(r.꼴 === '재단비'){ const o = r.o, z = 줄들[o.i], 나 = 내(o.i);
          const 원td = h('td', {}); if(o.t) 원td.append(원장고름(S, 묶, d, sv, o.i, o.t, 글(z.품목), 원td, 나));
          trs.push(h('tr', {}, h('td', { class:'명' }, 명글(z)), h('td', {}), h('td', {}), h('td', { class:'n' }, 수(c.값(o.i, '수량')) + '매 × ' + 수(c.값(o.i, '단가')) + ' = ' + 수(c.값(o.i, '금액'))), h('td', {}), 원td)); 제품칸.push(null); return; }
        if(r.꼴 === '묶'){ const g = r.g, 머값 = 내(g.i), 고른 = 머값 && 머값.품번 ? P.find(p => p.품번 === 머값.품번) || { 품번:머값.품번, 품명:머값.품명, 부:[], 색:new Set() } : null;
          const 자동 = g.판 && g.판.판정 === '확실' ? g.판.후보[0].p : null, 제품 = 고른 || 자동, 확인됨 = !!(머값 && 머값.확인 && 고른);
          const 줄규 = l => { if(!제품 || !묶.제품들) return ''; const 옛 = 내(l.i), 손 = 옛 && 옛.제품 === 제품.품번 && (옛.품번 || 옛.품명) ? 옛 : null, 자 = M.부속찾기(l.s, 제품, g.t);
            return 손 ? 글(손.규) || ((제품.부.find(q => (q.품번 && q.품번 === 손.품번) || q.품명 === 손.품명) || {}).규 || '') : 자[0] ? 자[0].규 : ''; };
          const 사차들 = g.줄.map(l => 규차(l.s, 줄규(l))), 큰차 = Math.max(0, ...사차들);   // v567 읽은 사이즈 ≠ 부속 규격
          const 속값 = (l, p, 확) => { const 자 = M.부속찾기(l.s, p, g.t), 옛 = 내(l.i), 손 = 옛 && !옛.자동 && 옛.제품 === p.품번 && (옛.품번 || 옛.품명) ? 옛 : null;
            if(손) return Object.assign({}, 손, { 확인:확 ? 누() : null });
            return { 거래처:S.v, 명세품명:l.품목, 제품:p.품번, 품번:자[0] ? 자[0].품번 : '', 품명:자[0] ? 자[0].품명 : '', 같은규격:자.map(q => q.품명), 규:자[0] ? 자[0].규 : '', 월품:!!자[0] && !자[0].품번, 확인:확 && 자.length ? 누() : null,
              자동:{ 때:때(), 근거:p.품명 + ' · ' + (자[0] ? 자[0].규 + ' · 차 ' + 자[0].차 + 'mm' : '맞는 부속 없음') } }; };
          const 묶저장 = (p, 확, 칸) => { const 바 = { [g.i]:{ 거래처:S.v, 명세품명:g.이름, 품번:p ? p.품번 : '', 품명:p ? p.품명 : '', 월품:false, 확인:확 && p ? 누() : null, 자동:null } };
            g.줄.forEach(l => { 바[l.i] = p ? 속값(l, p, 확) : { 거래처:S.v, 명세품명:l.품목, 제품:'', 품번:'', 품명:'', 같은규격:[], 규:'', 확인:null, 자동:null }; });
            저장(S, d, { 줄동일:{ [sv.파일]:바 } }, 칸); };
          const 제td = h('td', { class:'제', rowspan:g.줄.length + 1 });
          if(!묶.제품들){ 제td.title = '테스트서버용 제품 읽는 중'; }
          else if(확인됨) 제td.append(h('button', { type:'button', class:'값', title:'확인 ' + [머값.확인.누가, 글(머값.확인.때).slice(0, 10)].filter(Boolean).join(' · '), on:{ click:() => {
            const 바 = { [g.i]:{ 확인:null } }; g.줄.forEach(l => { if(내(l.i)) 바[l.i] = { 확인:null }; }); 저장(S, d, { 줄동일:{ [sv.파일]:바 } }, 제td); } } }, 고른.품명));
          else{
            const 사람 = 고른 && !머값.자동, 후 = g.판.후보.map(c => c.p);
            제td.classList.add(사람 || g.판.판정 === '애매' || (제품 && 큰차) ? '주' : 제품 ? '자동' : '빨');
            제td.title = [사람 ? '고름(확인 전)' : 머값 && 머값.자동 ? '자동 · ' + 머값.자동.근거 : g.판.판정 + ' · ' + g.판.근거 + (후.length > 1 ? ' · 후보 ' + 후.map(p => p.품명).join(' / ') : ''), 제품 && 큰차 ? '사이즈 차 ' + 큰차 + 'mm' : ''].filter(Boolean).join(' · ');
            const 고를 = 제품고를(g, P, 고른);
            const sel = h('select', { class:'고름', 'aria-label':'제품' }, h('option', { value:'' }, ''), 고를.map(p => h('option', { value:p.품번 }, p.품명)));
            sel.value = 제품 ? 제품.품번 : '';
            sel.addEventListener('change', () => 묶저장(P.find(p => p.품번 === sel.value) || null, false, 제td));
            const 확b = h('button', { type:'button', class:'작', disabled:!제품, on:{ click:() => 묶저장(제품, true, 제td) } }, '확인'); if(제품 && 큰차) 실명막(S, sv, 확b);
            제td.append(h('div', { class:'칸속' }, h('div', { class:'단추들' }, sel, 확b)));
          }
          const 원td = h('td', {}); 원td.append(원장고름(S, 묶, d, sv, g.i, g.t, g.이름, 원td, 머값));
          const 머z = 줄들[g.i];
          trs.push(h('tr', { class:'제품머리' }, h('td', { class:'명' }, 명글(머z)), 제td, h('td', {}), h('td', { class:'n' }, 머z.수량 != null ? 수(머z.수량) + '매' : ''), h('td', {}), 원td)); 제품칸.push(null);
          g.줄.forEach(l => {
            const z = 줄들[l.i], 부td = h('td', { class:'부' }), 개m = 글(z.규격).match(/(\d+)\s*개/);
            if(제품 && 묶.제품들){
              const 옛 = 내(l.i), 손 = 옛 && 옛.제품 === 제품.품번 && (옛.품번 || 옛.품명) ? 옛 : null, 자 = M.부속찾기(l.s, 제품, g.t);
              const 규묶 = new Map(); M.부속들(제품, g.t).forEach(q => { if(!규묶.has(q.규)) 규묶.set(q.규, []); 규묶.get(q.규).push(q); });
              const 규 = 손 ? 글(손.규) || ((제품.부.find(q => (q.품번 && q.품번 === 손.품번) || q.품명 === 손.품명) || {}).규 || '') : 자[0] ? 자[0].규 : '';
              const 이름 = r => (규묶.get(r) || []).map(q => 짧(q.품명)).join(' · ');
              if(확인됨 && 손 && 손.확인) 부td.append((이름(규) || 짧(손.품명)) + ' ' + 규);
              else{
                const 이차 = 규차(l.s, 규);
                부td.classList.add(!규 ? '빨' : (손 && !손.자동) || 이차 ? '주' : '자동');
                부td.title = !규 ? '그 제품에 맞는 부속 없음(허용 ' + M.허용 + 'mm)' : 이차 ? 차글(l.s, 규, 이차) : 손 && !손.자동 ? '고름(확인 전)' : '자동 · ' + (손 && 손.자동 ? 손.자동.근거 : 제품.품명 + ' · ' + (자[0] ? 자[0].규 + ' · 차 ' + 자[0].차 + 'mm' : ''));
                const 규들 = [...규묶.keys()].sort((a, b) => { const sa = M.크기(a), sb = M.크기(b); return (sa ? 사차(l.s, sa) : 999) - (sb ? 사차(l.s, sb) : 999); });
                const sel = h('select', { class:'고름', 'aria-label':'품명' }, h('option', { value:'' }, ''), 규들.map(r => h('option', { value:r }, 이름(r) + ' ' + r)));
                sel.value = 규;
                sel.addEventListener('change', () => { const qs = 규묶.get(sel.value) || [];
                  저장(S, d, { 줄동일:{ [sv.파일]:{ [l.i]:{ 거래처:S.v, 명세품명:l.품목, 제품:제품.품번, 품번:qs[0] ? qs[0].품번 : '', 품명:qs[0] ? qs[0].품명 : '', 같은규격:qs.map(q => q.품명), 규:sel.value, 월품:!!qs[0] && !qs[0].품번, 확인:null, 자동:null } } } }, 부td); });
                부td.append(h('div', { class:'단추들' }, sel));
              }
            }else if(묶.제품들) 부td.classList.add(g.판.판정 === '못찾음' ? '빨' : '주');
            trs.push(h('tr', { class:'제품속' }, h('td', { class:'명' }, 명글(z)), 부td, h('td', { class:'n' }, [개m ? 개m[1] + '개' : '', z.수량 != null ? 수(z.수량) + '매' : ''].filter(Boolean).join(' · ')), h('td', {}), h('td', {}))); 제품칸.push(null);
          });
          return;
        }
        /* 낱줄(재단 + 짝 엣지 · 또는 엣지 줄 홀로) */
        const o = r.o, e = r.e, z = 줄들[o.i], ez = e ? 줄들[e.i] : null, 나 = 내(o.i);
        const 제td = h('td', { class:'제' }), 부td = h('td', { class:'부' }), 재td = h('td', { class:'n' }), 엣td = h('td', { class:'n' });
        const 엣o = o.종류 === '엣지' ? o : e, 엣 = 엣o && 엣o.판 && 엣o.판.엣;
        if(o.종류 === '재단') 재td.append([o.개 ? o.개 + '개' : '', o.수량 != null ? 수(o.수량) + '매' : ''].filter(Boolean).join(' · '));
        if(엣){ 엣td.append([[엣.a ? 'W' + 엣.a : '', 엣.b ? 'D' + 엣.b : ''].filter(Boolean).join('·') + ' ' + 엣.L + 'mm', 엣.두께 != null ? 엣.두께 + 'T' : '', 수(엣o.수량) + 'm', 수(엣.금액)].filter(Boolean).join(' · '));
          엣td.title = 엣지글(엣) + ' · ' + 수(엣o.수량) + 'm × ' + 수(엣o.단가) + ' = ' + 수(엣.금액); }
        else if(엣o) 엣td.append(수(엣o.수량) + 'm · ' + 수(c.값(엣o.i, '금액')));
        let 키 = null;
        if(!묶.제품들 || !o.판){ 부td.title = '테스트서버용 제품 읽는 중'; }
        else{
          const 고를0 = 낱고를(o, P), v = 낱값(o, P, 나, 고를0), 값 = v.고른 || v.자동;
          const 고를 = v.고른 && !고를0.some(y => 낱키(y.p, y.q) === 낱키(v.고른.p, v.고른.q)) ? [{ p:v.고른.p, q:v.고른.q, d:0 }].concat(고를0) : 고를0;
          const 담 = (p, q, 확, 칸) => { const 바 = { [o.i]:줄값(S, sv, o, p, q, 확) }; if(e) 바[e.i] = 줄값(S, sv, e, p, q, 확); 저장(S, d, { 줄동일:{ [sv.파일]:바 } }, 칸); };
          if(값 && 값.p) { 제td.append(값.p.품명); 키 = 값.p.품번; }
          if(v.고른 && 나.확인){
            부td.append(h('button', { type:'button', class:'값', title:'확인 ' + [나.확인.누가, 글(나.확인.때).slice(0, 10)].filter(Boolean).join(' · '),
              on:{ click:() => { const 바 = { [o.i]:{ 확인:null } }; if(e && 내(e.i)) 바[e.i] = { 확인:null }; 저장(S, d, { 줄동일:{ [sv.파일]:바 } }, 부td); } } }, [짧(v.고른.q.품명), v.고른.q.규].filter(Boolean).join(' ')));
          }else{
            const 사람 = v.고른 && !나.자동, 이차 = 값 ? 규차(o.s, 값.q.규) : 0;
            부td.classList.add(사람 || o.판.판정 === '후보' || 이차 ? '주' : 값 ? '자동' : '빨');
            부td.title = [사람 ? '고름(확인 전)' : o.판.판정 + ' · ' + (나 && 나.자동 ? 나.자동.근거 : o.판.근거), 이차 ? 차글(o.s, 값.q.규, 이차) : ''].filter(Boolean).join(' · ');
            const sel = 낱드롭(고를, 값 ? 낱키(값.p, 값.q) : '');
            sel.addEventListener('change', () => { const y = 고를.find(t => 낱키(t.p, t.q) === sel.value); 담(y ? y.p : null, y ? y.q : null, false, 부td); });
            const 확b = h('button', { type:'button', class:'작', disabled:!값, on:{ click:() => 담(값.p, 값.q, true, 부td) } }, '확인'); if(이차) 실명막(S, sv, 확b);
            부td.append(h('div', { class:'단추들' }, sel, 확b));
          }
        }
        const 명td = h('td', { class:'명' }, h('div', {}, 명글(z)), ez ? h('div', {}, 명글(ez)) : '');
        trs.push(h('tr', {}, 명td, 제td, 부td, 재td, 엣td, h('td', {}))); 제품칸.push(키 ? { td:제td, 키 } : null);
      });
      /* 붙은 낱줄 같은 제품 = 제품 칸 합침 */
      for(let a = 0; a < 제품칸.length; a++){ const x = 제품칸[a]; if(!x) continue; let b = a + 1;
        while(b < 제품칸.length && 제품칸[b] && 제품칸[b].키 === x.키){ 제품칸[b].td.remove(); b++; }
        if(b - a > 1) x.td.rowSpan = b - a; a = b - 1; }
      if(!trs.length) trs.push(h('tr', {}, h('td', {}), h('td', {}), h('td', {}), h('td', {}), h('td', {}), h('td', {})));
      const 날td = h('td', { rowspan:trs.length > 1 ? trs.length : null }, h('div', { class:'칸속' }, h('span', {}, 글(c.값(-1, '날짜'))),
        실명단추(S, sv)));
      trs[0].prepend(날td); trs.forEach((tr, i) => { tr.dataset.m = sv.파일 + '|' + i; }); 몸.push(...trs);
    });
    return h('div', { class:'tw' }, h('table', { class:'dpr-t 명세표 제품별', 표이름:'명세서제품별|' + d.id },
      h('thead', {}, h('tr', {}, ['날짜', '명세서', '제품', '부속', '재단', '엣지', '원장'].map(t => h('th', {}, t)))), h('tbody', {}, 몸)));
  }
  function 낱칸(S, 묶, td, d, sv, o){
    const 품목 = 글(((sv.줄 || [])[o.i] || {}).품목), z = ((d.줄동일 || {})[sv.파일] || {})[o.i], 내 = z && 같은글(z.명세품명) === 같은글(품목) ? z : null;
    let 칸속 = td.querySelector('.칸속'); if(!칸속){ 칸속 = h('div', { class:'칸속' }, h('span', {}, ...td.childNodes)); td.append(칸속); }
    if(o.종류 === '재단비'){ if(o.t) 칸속.append(원장고름(S, 묶, d, sv, o.i, o.t, 품목, td, 내)); return td; }
    if(!묶.제품들 || !o.판){ td.title = [td.title, '테스트서버용 제품 읽는 중'].filter(Boolean).join(' · '); return td; }
    const 판 = o.판, P = 묶.제품들, 고를0 = 낱고를(o, P), v = 낱값(o, P, 내, 고를0), 값 = v.고른 || v.자동;
    const 고를 = v.고른 && !고를0.some(y => 낱키(y.p, y.q) === 낱키(v.고른.p, v.고른.q)) ? [{ p:v.고른.p, q:v.고른.q, d:0 }].concat(고를0) : 고를0;
    const 엣 = 판.엣 ? 엣지글(판.엣) + (o.종류 === '엣지' ? ' · ' + 원(o.수량) + 'm × ' + 원(o.단가) + ' = ' + 원(판.엣.금액) : '') : '';
    const 담 = (p, q, 확) => 저장(S, d, { 줄동일:{ [sv.파일]:{ [o.i]:줄값(S, sv, o, p, q, 확) } } }, td);
    if(v.고른 && 내.확인){
      칸속.append(h('button', { type:'button', class:'값', title:['확인 ' + [내.확인.누가, 글(내.확인.때).slice(0, 10)].filter(Boolean).join(' · '), v.고른.q.규, 엣].filter(Boolean).join(' · '),
        on:{ click:() => 저장(S, d, { 줄동일:{ [sv.파일]:{ [o.i]:{ 확인:null } } } }, td) } }, '= ' + [v.고른.p ? v.고른.p.품명 : '', 짧(v.고른.q.품명)].filter(Boolean).join(' › ')));
      return td;
    }
    const 사람 = v.고른 && !내.자동, 이차 = 값 ? 규차(o.s, 값.q.규) : 0;
    td.classList.add(사람 || 판.판정 === '후보' || 이차 ? '주' : 값 ? '자동' : '빨');
    td.title = [td.title, 사람 ? '고름(확인 전)' : (판.판정 + ' · ' + (내 && 내.자동 ? 내.자동.근거 : 판.근거)), 이차 ? 차글(o.s, 값.q.규, 이차) : '', 엣].filter(Boolean).join(' · ');
    const sel = 낱드롭(고를, 값 ? 낱키(값.p, 값.q) : '');
    sel.addEventListener('change', () => { const y = 고를.find(t => 낱키(t.p, t.q) === sel.value); 담(y ? y.p : null, y ? y.q : null, false); });
    const 확b = h('button', { type:'button', class:'작', disabled:!값, on:{ click:() => 담(값.p, 값.q, true) } }, '확인'); if(이차) 실명막(S, sv, 확b);
    칸속.append(h('div', { class:'단추들' }, sel, 확b));
    return td;
  }
  function 묶음칸(S, 묶, td, d, sv, i){
    const M = window.명세묶음, x = 묶음보기(S, 묶, d, sv), 머 = x.머리.get(i), 속 = x.속.get(i); if(!머 && !속) return x.낱 && x.낱.has(i) ? 낱칸(S, 묶, td, d, sv, x.낱.get(i)) : null;
    const g = 머 || 속.g, P = 묶.제품들 || [], 줄동 = (d.줄동일 || {})[sv.파일] || {};
    const 내 = j => { const z = 줄동[j], 원 = 글(((sv.줄 || [])[j] || {}).품목); return z && 같은글(z.명세품명) === 같은글(원) ? z : null; };
    const 머값 = 내(g.i), 고른 = 머값 && 머값.품번 ? P.find(p => p.품번 === 머값.품번) || { 품번:머값.품번, 품명:머값.품명, 부:[], 색:new Set() } : null;
    const 자동 = g.판 && g.판.판정 === '확실' ? g.판.후보[0].p : null, 제품 = 고른 || 자동, 확인됨 = !!(머값 && 머값.확인 && 고른);
    let 칸속 = td.querySelector('.칸속'); if(!칸속){ 칸속 = h('div', { class:'칸속' }, h('span', {}, ...td.childNodes)); td.append(칸속); }
    if(!묶.제품들){ td.title = [td.title, '테스트서버용 제품 읽는 중'].filter(Boolean).join(' · '); return td; }
    const 누 = () => ({ 때:때(), 누가:S.ctx.누가() });
    const 규묶 = p => { const m = new Map(); M.부속들(p, g.t).forEach(q => { if(!m.has(q.규)) m.set(q.규, []); m.get(q.규).push(q); }); return m; };
    const 속값 = (l, p, 확) => { const 자 = M.부속찾기(l.s, p, g.t), 옛 = 내(l.i), 손 = 옛 && !옛.자동 && 옛.제품 === p.품번 && (옛.품번 || 옛.품명) ? 옛 : null;
      if(손) return Object.assign({}, 손, { 확인:확 ? 누() : null });
      return { 거래처:S.v, 명세품명:l.품목, 제품:p.품번, 품번:자[0] ? 자[0].품번 : '', 품명:자[0] ? 자[0].품명 : '', 같은규격:자.map(q => q.품명), 규:자[0] ? 자[0].규 : '', 월품:!!자[0] && !자[0].품번, 확인:확 && 자.length ? 누() : null,
        자동:{ 때:때(), 근거:p.품명 + ' · ' + (자[0] ? 자[0].규 + ' · 차 ' + 자[0].차 + 'mm' : '맞는 부속 없음') } }; };
    const 묶저장 = (p, 확, 칸) => { const 바 = { [g.i]:{ 거래처:S.v, 명세품명:g.이름, 품번:p ? p.품번 : '', 품명:p ? p.품명 : '', 월품:false, 확인:확 && p ? 누() : null, 자동:null } };
      g.줄.forEach(l => { 바[l.i] = p ? 속값(l, p, 확) : { 거래처:S.v, 명세품명:l.품목, 제품:'', 품번:'', 품명:'', 같은규격:[], 규:'', 확인:null, 자동:null }; });
      저장(S, d, { 줄동일:{ [sv.파일]:바 } }, 칸); };
    const 줄규 = l => { if(!제품) return ''; const 옛 = 내(l.i), 손 = 옛 && 옛.제품 === 제품.품번 && (옛.품번 || 옛.품명) ? 옛 : null, 자 = M.부속찾기(l.s, 제품, g.t);
      return 손 ? 글(손.규) || ((제품.부.find(q => (q.품번 && q.품번 === 손.품번) || q.품명 === 손.품명) || {}).규 || '') : 자[0] ? 자[0].규 : ''; };
    if(머){
      const 큰차 = Math.max(0, ...g.줄.map(l => 규차(l.s, 줄규(l))));   // v567
      const 후 = g.판.후보.map(c => c.p), 고를 = 제품고를(g, P, 고른);   // v564 실명세서 두께·사이즈로 좁힘
      const 판글 = g.판.판정 + ' · ' + g.판.근거 + (후.length > 1 || (g.판.판정 === '못찾음' && 후.length) ? ' · 후보 ' + 후.map(p => p.품명).join(' / ') : '');
      if(확인됨) 칸속.append(h('button', { type:'button', class:'값', title:'확인 ' + [머값.확인.누가, 글(머값.확인.때).slice(0, 10)].filter(Boolean).join(' · '), on:{ click:() => {
        const 바 = { [g.i]:{ 확인:null } }; g.줄.forEach(l => { if(내(l.i)) 바[l.i] = { 확인:null }; }); 저장(S, d, { 줄동일:{ [sv.파일]:바 } }, td); } } }, '= ' + 고른.품명));
      else{
        const 사람 = 고른 && !머값.자동;
        td.classList.add(사람 || g.판.판정 === '애매' || (제품 && 큰차) ? '주' : 제품 ? '자동' : '빨');
        td.title = [td.title, 사람 ? '고름(확인 전)' : (머값 && 머값.자동 ? '자동 · ' + 머값.자동.근거 : 판글), 제품 && 큰차 ? '사이즈 차 ' + 큰차 + 'mm' : ''].filter(Boolean).join(' · ');
        const sel = h('select', { class:'고름', 'aria-label':'품명' }, h('option', { value:'' }, ''), 고를.map(p => h('option', { value:p.품번 }, p.품명)));
        sel.value = 제품 ? 제품.품번 : '';
        sel.addEventListener('change', () => 묶저장(P.find(p => p.품번 === sel.value) || null, false, td));
        const 확b = h('button', { type:'button', class:'작', disabled:!제품, on:{ click:() => 묶저장(제품, true, td) } }, '확인'); if(제품 && 큰차) 실명막(S, sv, 확b);
        칸속.append(h('div', { class:'단추들' }, sel, 확b));
      }
      const 원 = (묶.원장 && 묶.원장(g.t)) || [], 원값 = (머값 && 머값.원장 && 머값.원장.code) || '';
      const os = 원.slice(); if(원값 && !os.some(o => o.code === 원값)) os.unshift({ code:원값, name:머값.원장.name || 원값 });
      const 원sel = h('select', { class:'고름', 'aria-label':'원장', title:g.t + 'T 원장' }, h('option', { value:'' }, ''), os.map(o => h('option', { value:o.code }, o.name)));
      원sel.value = 원값;
      원sel.addEventListener('change', () => { const o = os.find(z => z.code === 원sel.value);
        저장(S, d, { 줄동일:{ [sv.파일]:{ [g.i]:{ 거래처:S.v, 명세품명:g.이름, 원장:o ? { code:o.code, name:o.name, 때:때(), 누가:S.ctx.누가() } : null } } } }, td); });
      칸속.append(h('div', { class:'단추들' }, 원sel));
      return td;
    }
    const l = 속.l;
    if(!제품){ td.classList.add(g.판.판정 === '못찾음' ? '빨' : '주'); td.title = [td.title, '대표 제품 고르기 전'].filter(Boolean).join(' · '); return td; }
    const 옛 = 내(i), 손 = 옛 && 옛.제품 === 제품.품번 && (옛.품번 || 옛.품명) ? 옛 : null, 자 = M.부속찾기(l.s, 제품, g.t);
    const 규 = 손 ? 글(손.규) || ((제품.부.find(q => (q.품번 && q.품번 === 손.품번) || q.품명 === 손.품명) || {}).규 || '') : 자[0] ? 자[0].규 : '';
    const 묶들 = 규묶(제품), 이름 = r => (묶들.get(r) || []).map(q => 짧(q.품명)).join(' · ');
    if(확인됨 && 손 && 손.확인){ 칸속.append(h('span', { title:(손.같은규격 && 손.같은규격.length ? 손.같은규격 : [손.품명]).join(' · ') + ' ' + 규 }, '= ' + (이름(규) || 짧(손.품명)))); return td; }
    const 이차 = 규차(l.s, 규);
    td.classList.add(!규 ? '빨' : (손 && !손.자동) || 이차 ? '주' : '자동');
    td.title = [td.title, !규 ? '그 제품에 맞는 부속 없음(허용 ' + M.허용 + 'mm)' : 이차 ? 차글(l.s, 규, 이차) : 손 && !손.자동 ? '고름(확인 전)' : '자동 · ' + (손 ? 손.자동.근거 : 제품.품명 + ' · ' + 자[0].규 + ' · 차 ' + 자[0].차 + 'mm')].filter(Boolean).join(' · ');
    const sel = h('select', { class:'고름', 'aria-label':'품명' }, h('option', { value:'' }, ''), [...묶들.keys()].map(r => h('option', { value:r }, 이름(r) + ' ' + r)));
    sel.value = 규;
    sel.addEventListener('change', () => { const qs = 묶들.get(sel.value) || [];
      저장(S, d, { 줄동일:{ [sv.파일]:{ [i]:{ 거래처:S.v, 명세품명:l.품목, 제품:제품.품번, 품번:qs[0] ? qs[0].품번 : '', 품명:qs[0] ? qs[0].품명 : '', 같은규격:qs.map(q => q.품명), 규:sel.value, 월품:!!qs[0] && !qs[0].품번, 확인:null, 자동:null } } } }, td); });
    칸속.append(h('div', { class:'단추들' }, sel));
    return td;
  }
  function 동일칸(S, td, 품명, 규격, m, d, sv, i){
    const 묶 = S.ctx.묶음 && window.명세묶음 && S.ctx.묶음(S.v);
    if(묶){ const r = 묶음칸(S, 묶, td, d, sv, i); if(r) return r; }
    let 목록 = S.ctx.품목 && S.ctx.품목(); if(!목록 || !글(품명)) return td;
    const 연 = S.ctx.연결목록 && S.ctx.연결목록(S.v); if(연) 목록 = 목록.concat(연.filter(y => !목록.some(x => x.code === y.code)));   // 연결목록 품목은 입력폼 완료 목록에 없어도 고르고 알아봄
    const 내줄 = ((d.줄동일 || {})[sv.파일] || {})[i];
    const r = 찾기(내줄 && 같은글(내줄.명세품명) === 같은글(품명) ? { [동일열쇠(S.v, 품명)]:내줄 } : S.동일, S.v, 품명, 규격, 목록); if(r.상태 === '등록') return td;
    const 담길 = 바꿈 => 저장(S, d, { 줄동일:{ [sv.파일]:{ [i]:Object.assign({ 거래처:S.v, 명세품명:글(품명) }, 바꿈) } } }, td);
    let 속 = td.querySelector('.칸속'); if(!속){ 속 = h('div', { class:'칸속' }, h('span', {}, ...td.childNodes)); td.append(속); }
    if(r.상태 === '확인'){
      속.append(h('button', { type:'button', class:'값', title:'동일품 확인 ' + [r.확인.누가, 글(r.확인.때).slice(0, 10)].filter(Boolean).join(' · '),
        on:{ click:() => 담길({ 품번:r.품번, 품명:r.품명, 월품:!r.품번, 확인:null }) } }, '= ' + r.품명));
      return td;
    }
    td.classList.add(r.상태 === '없음' ? '빨' : '주');
    td.title = [td.title, r.상태 === '없음' ? '등록 품목과 이름이 다름 · 동일품 연결 없음' : '동일품 미확인'].filter(Boolean).join(' · ');
    속.append(동일단추(S.ctx, S.동일, S.v, 품명, r, 목록, td, null, 월목록(S, m), 담길));
    return td;
  }
  /* 「동일품」 메뉴 — 모든 거래처 연결 한 표 */
  let 메뉴 = null;
  function 메뉴그림(M){
    if(!M.줄 || M.el.contains(document.activeElement)) return;
    const 목록 = M.ctx.품목();
    if(!목록){ M.el.replaceChildren(h('div', { class:'empty' }, '…')); return; }
    const 다시 = () => { if(document.activeElement) document.activeElement.blur(); 메뉴그림(M); };
    const 몸 = Object.values(M.줄).sort((a, b) => 글(a.거래처).localeCompare(글(b.거래처), 'ko') || 글(a.명세품명).localeCompare(글(b.명세품명), 'ko')).map(l => {
      const x = 목록.find(v => v.code === l.품번) || (l.월품 && !l.품번 && l.품명 ? { code:'', name:l.품명 } : null), r = { 품번:x ? x.code : '', 품명:x && !x.code ? x.name : '' }, 명 = h('td', {}), 확 = h('td', {});
      if(x && l.확인){
        명.textContent = x.name;
        확.append(h('button', { type:'button', class:'값', on:{ click:() => 동일저장(M.ctx, M.줄, l.거래처, l.명세품명, { 확인:null }, 확, 다시) } }, [l.확인.누가, 글(l.확인.때).slice(0, 10)].filter(Boolean).join(' · ')));
      }else{
        명.className = x ? '주' : '빨'; 명.title = x ? '미확인' : '연결 없음';
        명.append(동일단추(M.ctx, M.줄, l.거래처, l.명세품명, r, 목록, 명, 다시));
      }
      return h('tr', { 'data-m':동일열쇠(l.거래처, l.명세품명) }, h('td', {}, l.거래처), h('td', {}, l.명세품명), 명, h('td', {}, r.품번), 확);
    });
    자리지킴(M.el, () => M.el.replaceChildren(몸.length ? h('div', { class:'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['거래처', '품목(명세서)', '품명', '품번', '확인'].map(t => h('th', {}, t)))), h('tbody', {}, 몸))) : h('div', { class:'empty' }, '없습니다.')));   /* 고르거나 확인한 뒤 표가 맨 위로 튀지 않게 */
  }
  window.동일품 = {
    찾기, 열쇠:동일열쇠,
    판(ctx){
      const M = 메뉴 = { ctx, 줄:null, el:h('div', { class:'stm' }, h('div', { class:'empty' }, '…')) };
      ctx.db.readCol(자리).then(다 => { M.줄 = ((다.find(d => d.id === '_동일품') || {}).줄) || {}; 메뉴그림(M); },
        e => { console.warn('동일품 읽기', e); M.el.replaceChildren(h('div', { class:'empty', style:'background:#FFD9D6', title:e && (e.code || e.message) || '' }, '—')); });
      return M.el;
    },
    다시(){ if(메뉴 && 메뉴.el.isConnected) 메뉴그림(메뉴); }
  };
  /* 보드/엣지 매입현황의 「N월 명세서」 — ctx {db:{readDoc, pubMerge}, app, 누가()}. 옵 {소계, 바뀜(서류별 가공처)} */
  async function 상세판(id, ctx, 옵){   /* 옵.원 = 매입현황 원자료 · 옵.시트 = 그 시트 이름(월목록) */
    const d0 = await ctx.db.readDoc(자리 + '/' + id); if(!d0 || !(d0.서류 || []).length) return null;
    const d = Object.assign({ id }, d0), el = h('div', { class:'stm 명세' });
    const S = { ctx, el, v:글(d.폼거래처) || 글(옵 && 옵.거래처), 고치는:null, 별칭:((await ctx.db.readDoc(자리 + '/_별칭').catch(() => null)) || {}).별칭 || {},
      동일:((await ctx.db.readDoc(자리 + '/_동일품').catch(() => null)) || {}).줄 || {} };   // 동일품 = 거래처 박스와 같은 저장
    S.접두 = id.replace(/_2026-\d\d$/, ''); S.원 = (옵 && 옵.원) || null;
    S.폼 = S.원 ? await ctx.db.readDoc(폼길 + '/' + 옵.시트).catch(() => null) : null;
    await 가공받기(S);
    S.다시 = () => { const m = 월셈(S, d); 다시그림(S, () => 상세(S, m, 옵 && 옵.소계)); if(옵 && 옵.바뀜) 옵.바뀜(m); };
    S.다시();
    return { el, d, 다시:S.다시 };
  }
  window.거래명세서 = {
    상세판, 워크센터창고들, 자리지킴, 적용, 찾기줄:명세찾기줄, 쪽찾기:v => { 쪽찾기 = !!v; },
    판(v, ctx){
      if(판들 && 판들.v === v && 판들.el.isConnected){   /* 폼이 다시 그림 — 같은 것(읽기 다시 안 함) */
        판들.ctx = ctx; const S = 판들; if(S.문서) requestAnimationFrame(() => { if(S.el.isConnected && !S.el.contains(document.activeElement)) 그림(S); }); return S.el;
      }
      const S = 판들 = { v, ctx, 다시:() => 그림(S), el:h('div', { class:'stm 명세' }, h('div', { class:'empty' }, '…')), 문서:null, 연결:{}, 별칭:{}, 동일:{}, 월:판들 && 판들.v === v ? 판들.월 : '', 고치는:null };
      if(ctx.db && ctx.db.readCol) 읽기(S); else S.el.replaceChildren(h('div', { class:'empty' }, '…'));
      return S.el;
    }
  };
})();
