/* 표기능.js v2 (12-25) — 두 프로그램의 모든 표가 같이 쓰는 기능. 사장님 「미리보기 기능들 적용안된 표 많은데?」
   표를 그리는 코드는 그대로 두고, 그려진 표(DOM)에 붙는다. 표가 다시 그려져도 고른 정렬·칸 차례·찾는 글을 다시 입힌다. 자료·저장은 안 건드림(화면 차례만).
     정렬    머리 누름 = 오름 → 내림 → 원래. 빈칸은 늘 아래 · 숫자는 수로 · 합친 칸(rowspan)과 펼친 줄은 한 덩이로 · 합계·소계·구역 줄은 제자리(그 사이에서만)
             입력 칸이 든 표 = 머리를 누른 때 차례를 지킴(값을 넣어도 줄이 안 옮겨 감) · 그 표에 치는 중이면 다 친 뒤에
     칸 옮기기 머리를 옆으로 끎(폰 = 0.3초 누르고 끎) · 첫 칸과 붙박이 칸은 제자리 · 이 기기에 기억(localStorage)
     찾기    줄이 20 이 넘고 찾기 칸이 없던 표 위에 한 칸 — 띄어 쓴 낱말이 모두 든 줄만 보임
     합계    .stkbox(재고현황) 맨 아래 — 보이는 줄만 더함
     표 모양 줄 높이(촘촘·보통·넓게) · 줄무늬 · 칸 차례 처음대로 — 단추 하나, 이 기기에 기억
     입력    칸(input·select)이 든 표: 엑셀 여러 칸 붙여넣기 · 파란 점 끌어 채우기 · Enter 와 ↑↓ = 위아래 줄 같은 칸 · Ctrl+Z = 붙여넣기·채우기 되돌리기
   쓰는 법: 표기능.달기(뿌리, { 표:고를 표, 묶음:() => 화면 이름, 열쇠:'localStorage 이름', 정렬뺌:t=>, 옮김뺌:t=>, 찾기뺌:t=>, 입력뺌:t=>, 딸림:tr=>위 줄에 딸린 줄인지, 뒤:t=>차례가 바뀐 뒤, 단추:'이 요소 뒤에 「표 모양」', 좁은단추:'폰에서는 이 메뉴 끝에' })
     표 하나만 빼기 = <table data-표기능="없음">. 표를 그린 바로 뒤 자리를 재는 코드는 표기능.바로() 를 먼저 부른다.
   ⚠ 줄·칸 차례를 DOM 에서 읽어 저장하는 표에는 달지 말 것. 칸을 번호로 고치는 코드는 표기능.원칸(tr)[번호](원래 칸 차례)를 쓴다.
   ⚠ class 를 안 붙임(칸넓이·표입력이 class 를 지켜봄) — data-표정렬·data-찾기밖·data-원칸 만. */
(function(){
  if(window.표기능) return;
  const 달린 = [], 정렬들 = new Map(), 찾기들 = new Map();   /* 정렬들: 표 이름 → {열, 방, 차례} · 찾기들: 표 이름 → {q, 바} */
  const 원차 = new WeakMap(), 원칸 = new WeakMap(), 머리원 = new WeakMap();   /* 줄 → 원래 차례 · 칸 → 원래 칸 차례 · 표 → 원래 머리 이름들 */
  const 읽 = (k, d) => { try{ const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } };
  const 씀 = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
  const 모양 = Object.assign({ 높이:'보통', 무늬:true }, 읽('표기능_모양', {}));

  const 꼴 = document.createElement('style');
  꼴.textContent =
    '[data-찾기밖]{display:none!important}' +
    'th[data-표정렬]{cursor:pointer}th[data-표정렬]:active{color:var(--ink,#111110)}th[data-표정렬="오름"]::after{content:"▲";font-size:8px;margin-left:2px}th[data-표정렬="내림"]::after{content:"▼";font-size:8px;margin-left:2px}' +
    /* ↑ :active 가 있어야 폰 브라우저가 머리를 누를 수 있는 칸으로 봄 — 없으면 좁은 머리를 누를 때 아래 줄 칸이 눌림 */
    '@media (hover:hover){th[data-표정렬]:hover{color:var(--ink,#111110)}}' +
    'html[data-표무늬] :where(table:not(.표기능밖)>tbody>tr:nth-child(even of :not([hidden]):not([data-찾기밖]))>td){background-image:linear-gradient(rgba(30,60,120,.035),rgba(30,60,120,.035))}' +
    'html[data-표높이="촘촘"] :is(.tw,.표통,.표)>table>tbody>tr>td{padding-top:1px!important;padding-bottom:1px!important}' +
    'html[data-표높이="넓게"] :is(.tw,.표통,.표)>table>tbody>tr>td{padding-top:10px!important;padding-bottom:10px!important}' +
    'tr:has(>td input.pk:checked)>td{background-image:linear-gradient(rgba(35,131,226,.12),rgba(35,131,226,.12))}' +
    'table>tfoot[data-표합]>tr>td{position:sticky;bottom:0;z-index:2;background:var(--fill2,#f4f4f2);font-weight:800;border-top:1px solid var(--line,#ddd)}' +
    '.표찾기{display:flex;align-items:center;gap:8px;margin:8px 0;flex:none}.표찾기 input{font:inherit;font-size:13px;min-height:36px;flex:1 1 auto;min-width:0;max-width:320px;box-sizing:border-box;padding:6px 12px;border:1px solid var(--line,#ddd);border-radius:8px;background:#fff;color:inherit}.표찾기 span{font-size:12px;color:var(--muted,#787774);white-space:nowrap}' +
    '@media (pointer:coarse){.표찾기 input{font-size:16px;min-height:44px}}' +
    '.표모양{position:relative;display:inline-block}.표모양창{position:fixed;z-index:130;background:#fff;color:#111110;border:1px solid #ddd;border-radius:12px;box-shadow:0 10px 30px #0003;padding:10px;display:grid;gap:8px;font-size:13px}.표모양창[hidden]{display:none}' +
    '.표모양창 div{display:flex;gap:4px;align-items:center}.표모양창 b{font-weight:600;min-width:52px}.표모양창 button{font:inherit;min-height:36px;padding:0 12px;border:1px solid #ddd;border-radius:8px;background:#fff;color:inherit;cursor:pointer}.표모양창 button[aria-pressed=true]{background:#E8F1FD;border-color:#2383e2;font-weight:700}' +
    '@media (pointer:coarse){.표모양창 button{min-height:44px}}' +
    'body.표칸끄는중{cursor:grabbing;user-select:none;-webkit-user-select:none}body.표칸끄는중 *{cursor:grabbing!important}' +
    '.표채움점{position:fixed;z-index:40;width:11px;height:11px;margin:-6px 0 0 -6px;border-radius:50%;background:#2383e2;border:2px solid #fff;box-shadow:0 0 0 1px #2383e2;cursor:crosshair;touch-action:none}.표채움점::before{content:"";position:absolute;inset:-11px}.표채움점[hidden]{display:none}' +
    '.표채움줄{position:fixed;z-index:39;border:2px dashed #2383e2;border-radius:3px;pointer-events:none}.표채움줄[hidden]{display:none}';
  document.head.appendChild(꼴);
  const 끔 = document.createElement('style'); document.head.appendChild(끔);

  /* ── 표 읽기 ── */
  const 머글 = th => th.dataset.k || [...th.childNodes].filter(n => !(n.nodeType === 1 && (n.classList.contains('열빨') || n.classList.contains('칸끈')))).map(n => n.textContent).join('').replace(/[▴▾▲▼]/g, '').trim();
  /* 줄들 → 칸 자리(합친 칸 포함) */
  function 자리표(줄들){ const g = []; 줄들.forEach((tr, r) => { g[r] = g[r] || []; let c = 0;
    for(const td of tr.cells){ while(g[r][c]) c++; const rs = td.rowSpan || 1, cs = td.colSpan || 1; for(let y = 0; y < rs; y++){ const z = g[r + y] = g[r + y] || []; for(let x = 0; x < cs; x++) z[c + x] = td; } c += cs; } }); return g; }
  /* 열마다 그 열 하나만 덮는 가장 아래 머리 칸 */
  function 머리칸(t){ if(!t.tHead || !t.tHead.rows.length) return []; const g = 자리표([...t.tHead.rows]).slice(0, t.tHead.rows.length), 끝 = g[g.length - 1] || [];
    return [...끝].map((_, c) => { for(let r = g.length - 1; r >= 0; r--){ const th = g[r][c]; if(th && th.colSpan === 1) return th; } return null; }); }
  const 몸 = t => t.tBodies[0];
  const 담김 = t => t.closest('.tw,.표통') || t.parentElement;
  function 원머리(t){ let a = 머리원.get(t); if(!a){ a = 머리칸(t).map(th => th ? 머글(th) : ''); 머리원.set(t, a); } return a; }
  function 이름(d, t){ if(t.__표이름) return t.__표이름; return (d.묶음 ? d.묶음(t) : '') + '|' + 원머리(t).join('·'); }
  /* 정렬·찾기 = 표마다 따로(같은 머리의 표가 여럿이면 카드 번호·몇 번째) · 칸 차례 = 머리가 같으면 같이 */
  function 곳(d, t){ const 이 = 이름(d, t); if(t.__표이름) return 이; const 카 = t.closest('details[data-id]'), 앞 = 카 ? 이 + '|' + 카.dataset.id : 이;
    let n = 0; for(const x of (카 || d.뿌리).querySelectorAll(d.표)){ if(x === t) break; if((카 || !x.closest('details[data-id]')) && !밖표(x) && 이름(d, x) === 이) n++; } return n ? 앞 + '#' + n : 앞; }
  const 값글 = td => { if(td.dataset.값 != null) return td.dataset.값; const x = td.querySelector('input,select,textarea'); const 글만 = () => { let s = ''; td.childNodes.forEach(n => { if(!(n.nodeType === 1 && n.tagName === 'BUTTON')) s += n.textContent + ' '; }); return s.trim(); };
    if(x){ if(x.type === 'checkbox') return 글만() || (x.checked ? '1' : '0'); return x.tagName === 'SELECT' ? (x.selectedOptions[0] || {}).textContent || '' : x.value; }
    return 글만() || td.textContent; };
  const 정렬값 = td => { let s = String(td.dataset.정렬 ?? 값글(td)).trim(); if(/^\([\d,]+(\.\d+)?\)$/.test(s)) s = '-' + s.slice(1, -1); if(!s || s === '—' || s === '-') return null; const m = /^([-−]?[\d,]+(?:\.\d+)?)\s*(원|개|장|줄|건|%|M|T)?$/i.exec(s) || (/(^|\s)(n|num)(\s|$)/.test(td.className) && /^([-−]?[\d,]+(?:\.\d+)?)(?=\D|$)/.exec(s)); return m ? +m[1].replace(/,/g, '').replace('−', '-') : s; };
  const 견줌 = (a, b) => typeof a === 'number' && typeof b === 'number' ? a - b : typeof a !== typeof b ? (typeof a === 'number' ? -1 : 1) : a.localeCompare(b, 'ko', { numeric:true });
  const 넣는표 = t => !!t.querySelector('tbody input:not([type=checkbox]),tbody select,tbody td.편,tbody [contenteditable=true]');

  /* ── 원래 차례 ── */
  function 원차달기(t){ let 앞 = -1, 덧 = 0; const 처음 = ![...몸(t).rows].some(tr => 원차.has(tr));
    [...몸(t).rows].forEach((tr, i) => { if(원차.has(tr)){ 앞 = 원차.get(tr); 덧 = 0; return; } 원차.set(tr, 처음 ? i : 앞 + ++덧 / 1000); }); }
  function 줄열쇠(줄들){ const 센 = new Map(); return 줄들.map(tr => { const d = tr.dataset; let k = [d.p, d.key, d.행, d.줄행, d.m].filter(x => x != null).join('·');
    if(!k){ const 칸 = 원래칸(tr); k = 칸.filter(td => !td.matches('[contenteditable=true]') && !td.querySelector('input,select,textarea,[contenteditable=true]')).slice(0, 5).map(td => td.textContent.trim()).join('\t'); }
    const n = 센.get(k) || 0; 센.set(k, n + 1); return k + '\n' + n; }); }
  const 합줄 = tr => tr.matches('.sub,.합,.출처줄,.완줄,[data-표막]') || (tr.cells.length && tr.cells[0].tagName === 'TH') || [...tr.cells].slice(0, 3).some(td => /^\[?[^\s]{0,10}\s?(합계|소계|총계|총합계)\]?(\s|$)/.test(td.textContent.trim().replace(/^총\s*합\s*계/, '총합계').replace(/^(합|소|총)\s+계/, '$1계')));

  function 줄차례(d, t, 상){   /* 새 줄 차례를 돌려줌 */
    const 줄 = [...몸(t).rows].sort((a, b) => 원차.get(a) - 원차.get(b)); if(!상) return 줄;
    const n = 원머리(t).length, g = 자리표(줄), ci = 열자리(t, 상.열); if(ci < 0) return 줄;
    const 덩 = [], 열쇠 = d.지킴 || 넣는표(t) ? 줄열쇠(줄) : null;
    for(let r = 0; r < 줄.length;){ const tr = 줄[r];
      if(합줄(tr)){ 덩.push({ 막:true, 줄:[tr] }); r++; continue; }
      let 끝 = r; for(let x = r; x <= 끝; x++) for(const td of 줄[x].cells) 끝 = Math.max(끝, Math.min(줄.length - 1, x + (td.rowSpan || 1) - 1));
      const 딸 = y => y < 줄.length && !합줄(줄[y]) && ((줄[y].cells.length === 1 && 줄[y].cells[0].colSpan >= n && n > 1) || (d.딸림 && d.딸림(줄[y])));
      while(딸(끝 + 1)) 끝++;
      let v = null; for(let x = r; x <= 끝 && v === null; x++){ const td = (g[x] || [])[ci]; if(td && td.colSpan < 2) v = 정렬값(td); if(d.딸림) break; }
      덩.push({ 줄:줄.slice(r, 끝 + 1), v, n:r, 키:열쇠 && 열쇠[r] }); r = 끝 + 1; }
    if(열쇠 && 상.차례){ const 덩이 = 덩.filter(x => !x.막); if(덩이.filter(x => !상.차례.has(x.키)).length * 2 > 덩이.length) 상.차례 = null; }   /* 다른 문서의 줄로 바뀜 = 새로 차례 셈 */
    const 옛 = 열쇠 && 상.차례; let 앞 = -1;
    if(옛) for(const x of 덩){ if(x.막) continue; const k = 옛.get(x.키); x.앞 = k === undefined ? 앞 : (앞 = k); }   /* 새로 생긴 줄 = 바로 윗줄 뒤 */
    const 새 = []; let 구 = [];
    const 내 = () => { 구.sort(옛 ? (a, b) => a.앞 - b.앞 || a.n - b.n : (a, b) => (a.v === null || b.v === null ? (a.v === b.v ? 0 : a.v === null ? 1 : -1) : 견줌(a.v, b.v) * 상.방) || a.n - b.n); 구.forEach(x => 새.push(...x.줄)); 구 = []; };
    덩.forEach(x => { if(x.막){ 내(); 새.push(...x.줄); } else 구.push(x); }); 내();
    if(열쇠 && !옛){ const 째 = new Map(새.map((tr, i) => [tr, i])); 상.차례 = new Map(덩.filter(x => !x.막).map(x => [x.키, 째.get(x.줄[0])])); }
    return 새; }
  const 열자리 = (t, 열) => { const a = 원머리(t), 지 = 머리칸(t); let i = -1, 셈 = 0; a.forEach((k, j) => { if(k === 열[0] && 셈++ === 열[1]) i = j; }); if(i < 0) return -1;
    const th = 지.findIndex(x => x && (원칸.has(x) ? 원칸.get(x) : 지.indexOf(x)) === i); return th; };
  const 열이름 = (t, i) => { const a = 원머리(t); return [a[i], a.slice(0, i).filter(k => k === a[i]).length]; };

  /* ── 칸 차례 ── */
  function 원래칸(tr){ const c = [...tr.cells]; return c.some(x => 원칸.has(x)) ? c.map((x, i) => [원칸.has(x) ? 원칸.get(x) : i, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : c; }
  function 옮길수(d, t){   /* 옮길 수 있는 칸의 머리들(원래 차례) · 못 옮기는 표 = null */
    if((d.옮김뺌 && d.옮김뺌(t)) || !t.tHead || t.tHead.rows.length !== 1) return null;
    const 머 = [...t.tHead.rows[0].cells], n = 머.length; if(n < 3 || 머.some(th => th.colSpan > 1)) return null;
    for(const tr of 몸(t).rows){ if(tr.cells.length === 1 && tr.cells[0].colSpan >= n) continue; if(tr.cells.length !== n) return null; for(const td of tr.cells) if(td.colSpan > 1 || td.rowSpan > 1) return null; }
    return true; }
  const 붙박 = th => { if(th.querySelector('input,select')) return true; const s = getComputedStyle(th); return s.position === 'sticky' && (s.left !== 'auto' || s.right !== 'auto'); };
  function 칸맞춤(d, t){
    const 저 = (읽(d.열쇠 + '_차례', {}))[이름(d, t)]; const 켰 = t.dataset.원칸 != null; if(!저 && !켰) return;
    if(!옮길수(d, t)) return;
    const n = t.tHead.rows[0].cells.length, 차 = 저 && 저.length === n && new Set(저).size === n && 저.every(i => i >= 0 && i < n) ? 저 : [...Array(n).keys()];
    let 바뀜 = false;
    for(const tr of [t.tHead.rows[0], ...몸(t).rows, ...(t.tFoot ? t.tFoot.rows : [])]){ if(tr.cells.length !== n) continue; const 원 = 원래칸(tr); 원.forEach((c, i) => 원칸.set(c, i));
      if(차.every((i, j) => tr.cells[j] === 원[i])) continue; const f = document.createDocumentFragment(); 차.forEach(i => f.appendChild(원[i])); tr.appendChild(f); 바뀜 = true; }
    if(저) t.dataset.원칸 = ''; else delete t.dataset.원칸; return 바뀜; }

  /* ── 찾기 · 합계 ── */
  const 낱말 = q => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  function 거르기(d, t, 상){ const 낱 = 낱말(상.q); let 앞보 = true, n = 0, 수 = 0; const 칸수 = 원머리(t).length, 줄 = [...몸(t).rows], g = 낱.length ? 자리표(줄) : [];
    const 딸 = (tr, r) => (tr.cells.length === 1 && tr.cells[0].colSpan >= 칸수 && 칸수 > 1 && r > 0) || (d.딸림 && d.딸림(tr)), 보임 = [];
    줄.forEach((tr, r) => { let 보 = true;
      if(낱.length && !합줄(tr)){ if(딸(tr, r) && !d.딸림) 보 = 앞보; else { const s = [...new Set(g[r])].map(값글).join(' ').toLowerCase(); 보 = 낱.every(w => s.includes(w)); 앞보 = 보; } } 보임[r] = 보; });
    if(낱.length) for(let r = 0; r < 줄.length;){ let 끝 = r; for(let x = r; x <= 끝; x++) for(const td of 줄[x].cells) 끝 = Math.max(끝, Math.min(줄.length - 1, x + (td.rowSpan || 1) - 1));   /* 합친 칸 = 한 덩이로 보이거나 숨음 */
      if(끝 > r){ const 하나 = 보임.slice(r, 끝 + 1).some(Boolean); for(let x = r; x <= 끝; x++) 보임[x] = 하나; } r = 끝 + 1; }
    줄.forEach((tr, r) => { const 보 = 보임[r]; if(!딸(tr, r) && !합줄(tr)){ 수++; if(보) n++; }
      if(보){ if(tr.dataset.찾기밖 != null) delete tr.dataset.찾기밖; } else if(tr.dataset.찾기밖 == null) tr.dataset.찾기밖 = ''; });
    상.바.lastChild.textContent = 낱.length ? `찾음 ${n.toLocaleString()} / ${수.toLocaleString()}` : ''; 합계(t); }
  function 찾기맞춤(d, t, 이){ let 상 = 찾기들.get(이); const 통 = 담김(t);
    const 뺌 = !통 || 통 === document.body || t.parentElement.closest('table') || (d.찾기뺌 && d.찾기뺌(t)) || t.tHead && t.tHead.querySelector('input[type=checkbox]') || (!d.찾기입력 && t.querySelector('tbody td.편'));
    if(!상){ if(뺌 || !t.tHead || 몸(t).rows.length < 20) return; const 구 = 통.parentElement; if(!구 || 통.closest('.vbfind,.단찾') || [...구.querySelectorAll('input[type=search]')].some(x => !x.closest('.표찾기'))) return;
      const 바 = document.createElement('div'), 칸 = document.createElement('input'), 말 = document.createElement('span'); 바.className = '표찾기'; 칸.type = 'search'; 칸.placeholder = '찾기'; 칸.autocomplete = 'off'; 칸.setAttribute('aria-label', '표에서 찾기'); 말.setAttribute('aria-live', 'polite'); 바.append(칸, 말);
      상 = { q:'', 바, 칸 }; 찾기들.set(이, 상); 칸.addEventListener('input', () => { 상.q = 칸.value; const x = 상.t; if(x && x.isConnected) 조용히(() => 거르기(d, x, 상)); }); }
    else if(뺌) return;
    상.t = t; let 앞 = 통.querySelectorAll(':scope>table').length > 1 ? t : 통; if(통.previousElementSibling && 통.previousElementSibling.classList.contains('hbar')) 앞 = 통.previousElementSibling;
    if(앞.previousElementSibling !== 상.바){ const 친 = document.activeElement === 상.칸, a = 상.칸.selectionStart, b = 상.칸.selectionEnd; 앞.before(상.바); if(친){ 상.칸.focus({ preventScroll:true }); try{ 상.칸.setSelectionRange(a, b); }catch(e){} } }
    if(상.q || t.querySelector('tr[data-찾기밖]')) 거르기(d, t, 상); }
  function 바치우기(){ document.querySelectorAll('.표찾기').forEach(바 => { let 뒤 = 바.nextElementSibling; if(뒤 && 뒤.classList.contains('hbar')) 뒤 = 뒤.nextElementSibling; if(!뒤 || !(뒤.matches('table') || 뒤.querySelector(':scope>table'))) 바.remove(); }); }
  function 합계(t){ if(!t.closest('.stkbox') || !몸(t).rows.length) return; const 줄 = [...몸(t).rows].filter(tr => !tr.hidden && tr.dataset.찾기밖 == null), n = 원머리(t).length;
    if(몸(t).rows[0].cells.length !== n) return; const 본 = 몸(t).rows[0]; let 발 = t.tFoot;
    if(!발){ 발 = t.createTFoot(); 발.dataset.표합 = ''; const tr = 발.insertRow(); for(let i = 0; i < n; i++) tr.insertCell().className = 본.cells[i].className; const i = 원머리(t).indexOf('품명'); tr.cells[i < 0 ? 0 : i].textContent = '합계'; }
    [...발.rows[0].cells].forEach((c, i) => { if(!본.cells[i].classList.contains('n')) return; const s = 줄.reduce((a, tr) => a + (Number(tr.cells[i].textContent.replace(/,/g, '')) || 0), 0), g = (Math.round(s * 1e4) / 1e4).toLocaleString('ko-KR', { maximumFractionDigits:4 }); if(c.textContent !== g) c.textContent = g; }); }

  /* ── 표 하나 맞추기 ── */
  const 밖표 = t => t.dataset.표기능 === '없음' || t.closest('.tabulator') || !t.tBodies[0];
  function 맞춤(d, t){
    if(밖표(t)) return;
    원머리(t); const 이 = 곳(d, t), 뺌 = d.정렬뺌 && d.정렬뺌(t), b = 몸(t);
    if(칸맞춤(d, t) && d.뒤) d.뒤(t);
    if(!뺌){ 원차달기(t); const 상 = 정렬들.get(이) || null, a = document.activeElement, 치는 = a && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]),select,textarea,[contenteditable=true]') && b.contains(a);
      const 머 = 머리칸(t), ci = 상 ? 열자리(t, 상.열) : -1;
      머.forEach((th, i) => { if(!th || th.querySelector('.lsh-sort,input,select')) return; const v = i === ci ? (상.방 > 0 ? '오름' : '내림') : ''; if(th.dataset.표정렬 !== v) th.dataset.표정렬 = v; if(v) th.setAttribute('aria-sort', v === '오름' ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
      if(치는) t.dataset.표밀림 = ''; else if(상 || t.dataset.표섞임 != null){ const 새 = 줄차례(d, t, 상), 지 = [...b.rows];
        if(새.length === 지.length && !새.every((tr, i) => tr === 지[i])){ const f = document.createDocumentFragment(); 새.forEach(tr => f.appendChild(tr)); b.appendChild(f); if(d.뒤) d.뒤(t); }
        if(상) t.dataset.표섞임 = ''; else delete t.dataset.표섞임; } }
    찾기맞춤(d, t, 이); 합계(t); }

  /* ── 지켜보기 ── */
  const 조용히 = f => { try{ return f(); } finally { 달린.forEach(d => d.봄 && d.봄.takeRecords()); } };
  function 살피기(d){ d.예약 = 0; 조용히(() => { d.뿌리.querySelectorAll(d.표).forEach(t => { try{ 맞춤(d, t); }catch(e){ console.warn('표기능', e); } }); 바치우기(); }); }
  function 바뀐것(d, 목){   /* 표 안의 줄이나 표째 바뀐 때만 */
    for(const m of 목){ if(m.target.nodeType !== 1) continue; if(m.target.closest('td')){ if([...m.addedNodes].some(n => n.nodeType === 1 && (n.tagName === 'TABLE' || n.querySelector('table')))) return true; continue; }
      if(m.target.closest('table')) return true; for(const n of [...m.addedNodes, ...m.removedNodes]) if(n.nodeType === 1 && (n.tagName === 'TABLE' || n.classList.contains('tw') || n.classList.contains('표통') || n.querySelector('table'))) return true; }
    return false; }

  function 달기(뿌리, 옵){
    const d = Object.assign({ 표:'table', 열쇠:'표기능', 예약:0 }, 옵, { 뿌리 }); 달린.push(d);
    d.봄 = new MutationObserver(목 => { if(바뀐것(d, 목) && !d.예약){ d.예약 = 1; queueMicrotask(() => 살피기(d)); } }); d.봄.observe(뿌리, { childList:true, subtree:true });
    뿌리.addEventListener('focusout', () => setTimeout(() => { const t = 뿌리.querySelector('table[data-표밀림]'); if(t && !(document.activeElement && t.contains(document.activeElement))){ delete t.dataset.표밀림; 살피기(d); } }, 0));
    const 정렬누름 = (e, 톡) => { const el = 톡 && document.elementFromPoint(끈자리[0], 끈자리[1]) || e.target, th = el.closest && el.closest('th');   /* 폰은 브라우저가 누름을 옆 칸 손잡이로 옮겨 줌 → 정말 누른 자리의 칸 */
      if(!th || 막누름){ 막누름 = false; return; } const t = th.closest('table'), 단 = 톡 && 뿌리.contains(t) && th.querySelector('.lsh-sort'); if(단){ 단.click(); return; }   /* 제 정렬 단추가 있는 표(시트로 보기)도 손잡이 자리를 톡 = 정렬 */
      if(!뿌리.contains(t) || !t.matches(d.표) || 밖표(t) || th.dataset.표정렬 == null || (d.정렬뺌 && d.정렬뺌(t))) return;
      if(e.target.closest(톡 ? 'button,input,select,a' : 'button,input,select,a,.칸끈') || document.body.classList.contains('칸끄는중') || (끈눌림 && !톡)) return;
      const i = 머리칸(t).indexOf(th); if(i < 0) return; const 열 = 열이름(t, 원칸.has(th) ? 원칸.get(th) : i), 이 = 곳(d, t), 상 = 정렬들.get(이);
      if(!상 || 상.열[0] !== 열[0] || 상.열[1] !== 열[1]) 정렬들.set(이, { 열, 방:1 }); else if(상.방 > 0) 정렬들.set(이, { 열, 방:-1 }); else 정렬들.delete(이);
      살피기(d); };
    뿌리.addEventListener('click', e => 정렬누름(e, false));
    document.addEventListener('pointerup', e => { if(끈톡 && performance.now() - 끈톡 < 300 && e.target.closest && e.target.closest('.칸끈,.열손') && Math.hypot(e.clientX - 끈자리[0], e.clientY - 끈자리[1]) < 6) setTimeout(() => 정렬누름(e, true), 0); }, true);   /* 폰 = 넓이 손잡이(28px)를 짧게 누름도 정렬 — 좁은 칸은 머리가 다 손잡이 · click 이 아니라 pointerup: 꾹 아닌 쪽은 칸넓이가 touchstart 를 막아 click 이 안 옴 */
    if(!d.입력뺌 || d.입력뺌 !== true) 입력달기(d);
    if(d.단추) 모양단추(d);
    살피기(d); return { 다시:() => 살피기(d) }; }
  let 막누름 = false, 끈눌림 = false, 끈톡 = 0, 끈자리 = [0, 0];
  addEventListener('pointerdown', e => { 막누름 = false; { const k = e.target.closest && e.target.closest('.칸끈,.열손'); 끈눌림 = !!k; 끈톡 = k && e.pointerType === 'touch' ? performance.now() : 0; 끈자리 = [e.clientX, e.clientY]; } 끌기시작(e); }, true);

  /* ── 칸 옮기기 — 끄는 동안은 화면만 밀고(style 규칙 한 벌) 놓을 때 한 번 옮김 ── */
  const M = () => window.Motion, 느림 = matchMedia('(prefers-reduced-motion:reduce)');
  let 끌 = null;
  function 끌기시작(e){
    if(끌 || e.button || !e.target.closest || e.target.closest('.칸끈,.열손,input,select,a')) return; const th = e.target.closest('th'); if(!th) return; const t = th.closest('table'), d = 달린.find(x => x.뿌리.contains(t) && t.matches(x.표)); if(!d || 밖표(t) || !옮길수(d, t)) return;
    const 머 = [...t.tHead.rows[0].cells], i = 머.indexOf(th); let 첫 = 1; 머.forEach((x, j) => { if(j && 붙박(x) && j === 첫) 첫 = j + 1; }); let 끝 = 머.length; while(끝 > 첫 && 붙박(머[끝 - 1])) 끝--;
    if(i < 첫 || i >= 끝) return;
    끌 = { d, t, th, 머, i, j:i, 첫, 끝, x:e.clientX, y:e.clientY, id:e.pointerId, 손:e.pointerType !== 'mouse', 켬:false }; const 내 = 끌;
    if(끌.손) 끌.꾹 = setTimeout(() => { if(끌 === 내) 끌켬(); }, 300); }
  function 끌켬(){ const k = 끌; k.켬 = true; k.통 = 담김(k.t); k.밀 = k.통.scrollLeft; document.body.classList.add('표칸끄는중'); try{ k.th.setPointerCapture(k.id); }catch(e){}
    const 왼 = k.t.getBoundingClientRect().left; k.칸 = k.머.map(x => { const r = x.getBoundingClientRect(); return { x:r.left - 왼, w:r.width }; }); k.값 = k.머.map(() => 밀값(k.t)); 끌규칙(k.t, k.머.length, k.i); }
  const 밀값 = t => ({ v:0, 목:0 });
  function 끌규칙(t, n, 잡){ t.dataset.표끎 = ''; let s = ''; for(let c = 1; c <= n; c++) s += `table[data-표끎]>*>tr>:nth-child(${c}):not([colspan]){transform:translateX(var(--표m${c},0px))}`;
    if(잡 != null) s += `table[data-표끎]>tbody>tr>:nth-child(${잡 + 1}):not([colspan]){position:relative;z-index:1;background-color:#EAF2FD!important}table[data-표끎]>thead>tr>:nth-child(${잡 + 1}){z-index:4!important;background-color:#D6E6FB!important}`; 끔.textContent = s; }
  function 밀기(t, c, z, x){ if(z.목 === x && z.판) return; z.목 = x; const 그 = v => { z.v = v; t.style.setProperty('--표m' + (c + 1), v + 'px'); }; if(z.판) z.판.stop(); const m = M(); if(!m || !m.animate || 느림.matches){ z.판 = null; 그(x); return Promise.resolve(); }
    z.판 = m.animate(z.v, x, { type:'spring', visualDuration:.3, bounce:0, onUpdate:그 }); return z.판.then(() => 그(x)); }
  function 끌움직(e){ const k = 끌; if(!k || e.pointerId !== k.id) return; const dx = e.clientX - k.x;
    if(!k.켬){ if(k.손){ if(Math.hypot(dx, e.clientY - k.y) > 8){ clearTimeout(k.꾹); 끌 = null; } return; } if(Math.abs(dx) < 5) return; 끌켬(); }
    if(e.cancelable) e.preventDefault(); k.지 = e.clientX; 끌자리(); if(!k.틀) k.틀 = requestAnimationFrame(가장자리); }
  function 가장자리(){ const k = 끌; if(!k || !k.켬) return; k.틀 = 0; const r = k.통.getBoundingClientRect(), v = k.지 > r.right - 36 ? 12 : k.지 < r.left + 36 ? -12 : 0; if(!v) return; const 앞 = k.통.scrollLeft; k.통.scrollLeft += v; if(k.통.scrollLeft === 앞) return; 끌자리(); k.틀 = requestAnimationFrame(가장자리); }
  function 끌자리(){ const k = 끌, c = k.칸[k.i], 왼 = Math.max(k.칸[k.첫].x, Math.min(k.칸[k.끝 - 1].x + k.칸[k.끝 - 1].w - c.w, c.x + k.지 - k.x + k.통.scrollLeft - k.밀));
    k.값[k.i].v = 왼 - c.x; k.t.style.setProperty('--표m' + (k.i + 1), k.값[k.i].v + 'px'); k.j = k.i;
    for(let a = k.첫; a < k.끝; a++){ if(a === k.i) continue; const z = k.칸[a], 가 = z.x + z.w / 2; let m = 0; if(a > k.i && 왼 + c.w > 가){ m = -c.w; k.j = Math.max(k.j, a); } else if(a < k.i && 왼 < 가){ m = c.w; k.j = Math.min(k.j, a); } if(k.값[a].목 !== m) 밀기(k.t, a, k.값[a], m); } }
  function 끌끝(e){ const k = 끌; if(!k || e.pointerId !== k.id) return; 끌 = null; clearTimeout(k.꾹); if(!k.켬) return; 막누름 = true; setTimeout(() => { 막누름 = false; }, 60); document.body.classList.remove('표칸끄는중'); cancelAnimationFrame(k.틀);
    const t = k.t, n = k.머.length, 지울 = () => { if(t.dataset.표끎 !== undefined){ delete t.dataset.표끎; 끔.textContent = ''; } for(let c = 1; c <= n; c++) t.style.removeProperty('--표m' + c); }; k.값.forEach(z => z.판 && z.판.stop());
    if(!t.isConnected){ 지울(); return; }
    const 왼 = () => t.getBoundingClientRect().left, 옛 = new Map(k.머.map((th, a) => [th, k.칸[a].x + k.값[a].v]));
    if(e.type === 'pointerup' && k.j !== k.i){ const 원 = k.머.map((th, a) => 원칸.has(th) ? 원칸.get(th) : a), [x] = 원.splice(k.i, 1); 원.splice(k.j, 0, x); const 키 = k.d.열쇠 + '_차례', 저 = 읽(키, {}), 이 = 이름(k.d, t);
      if(원.every((v, a) => v === a)) delete 저[이]; else 저[이] = 원; 씀(키, 저); 살피기(k.d); }
    지울(); const 새 = [...t.tHead.rows[0].cells]; 끌규칙(t, n, 새.indexOf(k.th)); const 기 = 왼(), 새x = 새.map(th => th.getBoundingClientRect().left - 기);
    Promise.all(새.map((th, a) => { const z = { v:(옛.get(th) ?? 새x[a]) - 새x[a], 목:null }; t.style.setProperty('--표m' + (a + 1), z.v + 'px'); return Math.abs(z.v) < .5 ? 0 : 밀기(t, a, z, 0); })).then(() => { if(!(끌 && 끌.켬)) 지울(); }); }
  addEventListener('pointermove', 끌움직, true); addEventListener('pointerup', 끌끝, true); addEventListener('pointercancel', 끌끝, true);
  addEventListener('touchmove', e => { if(끌 && 끌.켬 && e.cancelable) e.preventDefault(); }, { capture:true, passive:false });
  addEventListener('contextmenu', e => { if(끌 && 끌.켬) e.preventDefault(); }, true);

  /* ── 입력 칸(input·select)이 든 표 ── */
  const 칸꼴 = 'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=file]),select', 되 = [];
  let 쓰는중 = false;
  function 입력달기(d){
    const 볼 = el => { if(!el || !el.matches || !el.matches(칸꼴) || !d.뿌리.contains(el)) return null; const td = el.closest('td'), t = td && td.closest('table'); if(!t || !t.matches(d.표) || 밖표(t) || !몸(t).contains(td) || (d.입력뺌 && d.입력뺌(t))) return null; return { td, t, tr:td.parentNode, c:td.cellIndex }; };
    const 줄들 = t => [...몸(t).rows].filter(tr => !tr.hidden && tr.dataset.찾기밖 == null && !(tr.cells.length === 1 && tr.cells[0].colSpan > 1));
    /* 넣을 자리 = 줄(요소·열쇠·원래 차례)과 원래 칸 번호 — 값 하나마다 다시 그려지거나 정렬이 바뀌어도 같은 줄에 들어감 */
    const 합침 = t => !!t.querySelector('tbody td[rowspan]:not([rowspan="1"])');
    function 판짜기(t){ const 줄 = [...몸(t).rows].map((tr, i) => [원차.has(tr) ? 원차.get(tr) : i, tr]).sort((a, b) => a[0] - b[0]).map(x => x[1]), 화 = [...몸(t).rows]; return { t, 줄, 키:줄열쇠(줄), 격:합침(t) ? new Map(자리표(화).slice(0, 화.length).map((g, i) => [화[i], g])) : null }; }
    const 그칸 = (판, tr, 열) => 판.격 ? (판.격.get(tr) || [])[열] : 원래칸(tr)[열];
    const 원열 = (판, tr, td) => 판.격 ? (판.격.get(tr) || []).indexOf(td) : 원칸.has(td) ? 원칸.get(td) : td.cellIndex;
    const 자리 = (판, tr, 열) => { const i = 판.줄.indexOf(tr); return { tr, 키:판.키[i], i, 수:판.줄.length, 키들:판.키들 || (판.키들 = new Set(판.키)), 열 }; };
    const 닮 = (a, b) => { const x = a.split('\t'), y = b.split('\t'); return x.length > 1 && x.filter((v, i) => v && v === y[i]).length * 2 >= x.length; };   /* 글이 조금 바뀐 같은 줄(상태 칸 등)인지 — 지워진 자리에 온 딴 줄이면 안 씀 */
    const 그줄 = (판, z) => { if(z.tr.isConnected && 판.t.contains(z.tr)) return z.tr; const i = 판.키.indexOf(z.키); const w = z.tr.dataset; return i >= 0 ? 판.줄[i] : [w.p, w.key, w.행, w.줄행, w.m].every(x => x == null) && 판.줄.length === z.수 && !z.키들.has(판.키[z.i]) && 닮(z.키, 판.키[z.i]) ? 판.줄[z.i] : null; };   /* 제 열쇠가 있는 줄이 없어졌으면 다른 줄에 쓰지 않음(하나 지우고 하나 더한 표) */
    const 쓸칸 = td => { const el = td && td.querySelector(칸꼴); return el && !el.disabled && !el.readOnly ? el : null; };
    const 칸 = (t, r, c) => { const tr = 줄들(t)[r]; return 쓸칸(tr && tr.cells[c]); };
    function 넣(el, v, 되돌){ v = String(v ?? '').trim(); if(el.tagName === 'SELECT'){ let o = [...el.options].find(o => o.value === v || o.textContent.trim() === v); if(!o && 되돌) el.add(o = new Option(v, v)); if(!o) return false; if(el.value === o.value) return true; el.value = o.value; }
      else { if(el.type === 'number'){ v = v.replace(/,/g, ''); if(v !== '' && !isFinite(v)) return false; } if(el.value === v) return true; el.value = v; if(el.value !== v) return false; }
      쓰는중 = true; try{ if(el.tagName !== 'SELECT') el.dispatchEvent(new Event('input', { bubbles:true })); if(el.isConnected) el.dispatchEvent(new Event('change', { bubbles:true })); } finally { 쓰는중 = false; } return true; }
    function 여럿(t, 목, 기억){ const 이 = 곳(d, t), 옛 = [], 쓴 = new Set(); let 판 = null;   /* 목 = [자리, 값] */
      목.forEach(([z, v]) => { if(!판 || !판.t.isConnected || !판.줄.every(tr => tr.isConnected) || 판.줄.length !== 몸(판.t).rows.length){ const x = 판 && 판.t.isConnected ? 판.t : t.isConnected ? t : [...d.뿌리.querySelectorAll(d.표)].find(x => !밖표(x) && 곳(d, x) === 이); if(!x){ 판 = null; return; } 판 = 판짜기(x); }
        const tr = 그줄(판, z), td = tr && 그칸(판, tr, z.열), el = 쓸칸(td); if(!el || 쓴.has(td)) return; 쓴.add(td); const 전 = el.value; if(넣(el, v, !기억)) 옛.push([z, 전]); });
      if(기억 && 옛.length){ 되.push({ d, t, 이, 옛 }); if(되.length > 20) 되.shift(); } return 옛.length; }
    d.되돌림 = z => { const t = z.t.isConnected ? z.t : [...d.뿌리.querySelectorAll(d.표)].find(x => !밖표(x) && 곳(d, x) === z.이); if(t) 여럿(t, z.옛, false); };
    let 앞붙 = null;   /* 표가 스스로 하는 붙여넣기(수정 시트) = 붙기 앞 값을 떠 두었다가 바뀐 칸만 되돌리기에 */
    d.뿌리.addEventListener('paste', e => { 앞붙 = null; const b = 볼(e.target); if(!b) return; const 글 = (e.clipboardData && e.clipboardData.getData('text/plain') || '').replace(/\r/g, '').replace(/\n$/, ''); if(!/[\t\n]/.test(글)) return;
      const 판 = 판짜기(b.t), 줄 = 줄들(b.t), r0 = 줄.indexOf(b.tr), 목 = [], l = 글.split('\n'), w = Math.max(...l.map(x => x.split('\t').length)); l.forEach((_, i) => { const tr = 줄[r0 + i]; if(tr) [...tr.cells].slice(b.c, b.c + w).forEach(td => { const el = 쓸칸(td); if(el) 목.push([자리(판, tr, 원열(판, tr, td)), el.value]); }); }); 앞붙 = { t:b.t, 이:곳(d, b.t), 목 }; }, true);
    d.뿌리.addEventListener('paste', e => { if(e.defaultPrevented){ if(!앞붙) return; const { t, 이, 목 } = 앞붙, x = t.isConnected ? t : [...d.뿌리.querySelectorAll(d.표)].find(x => !밖표(x) && 곳(d, x) === 이), 판 = x && 판짜기(x); 앞붙 = null; 되.length = 0;
        const 옛 = 판 ? 목.filter(([z, v]) => { const tr = 그줄(판, z), el = tr && 쓸칸(그칸(판, tr, z.열)); return el && el.value !== v; }) : []; if(옛.length) 되.push({ d, t:x, 이, 옛 }); return; }
      const b = 볼(e.target); if(!b) return; const 글 = (e.clipboardData && e.clipboardData.getData('text/plain') || '').replace(/\r/g, '').replace(/\n$/, ''); if(!/[\t\n]/.test(글)) return; e.preventDefault();
      const 판 = 판짜기(b.t), 줄 = 줄들(b.t), r0 = 줄.indexOf(b.tr), 열0 = 원열(판, b.tr, b.td), 보열 = 판.격 ? null : [...b.tr.cells].map(td => 원열(판, b.tr, td)), 목 = [];
      글.split('\n').forEach((l, i) => { const tr = 줄[r0 + i]; if(tr) l.split('\t').forEach((v, j) => { const 열 = 보열 ? 보열[b.c + j] : 열0 + j; if(열 != null) 목.push([자리(판, tr, 열), v]); }); }); 여럿(b.t, 목, true); });
    d.뿌리.addEventListener('keydown', e => { if(e.defaultPrevented || e.isComposing || e.altKey) return;
      if((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && 되.length && 되[되.length - 1].d === d && !(e.target.matches && e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea,[contenteditable=true]') && !볼(e.target))){   /* 표 밖 글칸의 Ctrl+Z 는 그 칸 것 */ e.preventDefault(); d.되돌림(되.pop()); return; }
      const b = 볼(e.target); if(!b || e.ctrlKey || e.metaKey || e.shiftKey) return; const el = e.target; if(el.tagName === 'SELECT' || el.type === 'date' || el.hasAttribute('list') || el._업고르기) return; const 방 = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if(!방) return;
      const 줄 = 줄들(b.t); for(let r = 줄.indexOf(b.tr) + 방; r >= 0 && r < 줄.length; r += 방){ const x = 칸(b.t, r, b.c); if(x){ e.preventDefault(); x.focus(); if(x.select) x.select(); return; } }
      if(e.key !== 'Enter') e.preventDefault(); });   /* 끝 줄에서 ↑↓ 가 숫자를 바꾸지 않게 */
    d.뿌리.addEventListener('input', e => { if(!쓰는중 && e.isTrusted && 볼(e.target)) 되.length = 0; });   /* 찾기 등 표 밖에 친 것은 되돌리기를 안 지움 */
    /* 파란 점 */
    const 점 = document.createElement('span'), 줄 = document.createElement('span'); 점.className = '표채움점'; 줄.className = '표채움줄'; 점.hidden = 줄.hidden = true; 점.setAttribute('aria-hidden', 'true'); document.body.append(점, 줄); let 있는 = null, 채 = null;
    const 점자리 = () => { const el = 있는; if(!el) return; const b = el.isConnected && document.activeElement === el && 볼(el), 통 = b && 담김(b.t), r = b && el.getBoundingClientRect(), z = 통 && 통.getBoundingClientRect(); const 보 = b && !el.disabled && 줄들(b.t).length > 1 && r.bottom <= z.bottom + 2 && r.right <= z.right + 2 && r.top >= z.top; 점.hidden = !보; if(보){ 점.style.left = r.right + 'px'; 점.style.top = r.bottom + 'px'; } if(!el.isConnected) 있는 = null; };
    d.뿌리.addEventListener('focusin', e => { 있는 = 볼(e.target) ? e.target : null; if(있는) 점자리(); else 점.hidden = true; }); d.뿌리.addEventListener('focusout', () => setTimeout(() => { if(!채){ if(document.activeElement !== 있는) 점.hidden = true; } }, 0));
    addEventListener('scroll', () => { if(있는 && !채) 점자리(); }, true); addEventListener('resize', 점자리);
    점.addEventListener('pointerdown', e => { const b = 볼(있는); if(!b) return; e.preventDefault(); e.stopPropagation(); 점.setPointerCapture(e.pointerId); const 판 = 판짜기(b.t); 채 = { b, 판, 열:원열(판, b.tr, b.td), v:있는.value, r0:줄들(b.t).indexOf(b.tr), r1:줄들(b.t).indexOf(b.tr) }; });
    점.addEventListener('pointermove', e => { if(!채) return; const a = 줄들(채.b.t), 통 = 담김(채.b.t), z = 통.getBoundingClientRect(); if(e.clientY > z.bottom - 24) 통.scrollTop += 14; else if(e.clientY < z.top + 40) 통.scrollTop -= 14;
      let r = 채.r0; a.forEach((tr, i) => { const q = tr.getBoundingClientRect(); if(e.clientY >= q.top && (e.clientY < q.bottom || i === a.length - 1)) r = i; }); 채.r1 = r; const 틀 = tr => (그칸(채.판, tr, 채.열) || 채.b.td).getBoundingClientRect(), g = 틀(a[Math.min(채.r0, r)]), h = 틀(a[Math.max(채.r0, r)]); 줄.hidden = r === 채.r0; Object.assign(줄.style, { left:g.left + 'px', top:Math.max(z.top, g.top) + 'px', width:g.width - 4 + 'px', height:Math.min(z.bottom, h.bottom) - Math.max(z.top, g.top) - 4 + 'px' }); });
    const 채끝 = e => { if(!채) return; const x = 채; 채 = null; 줄.hidden = true; if(e.type === 'pointerup' && x.r1 !== x.r0){ const 목 = [], 방 = x.r1 > x.r0 ? 1 : -1, 줄 = 줄들(x.b.t); for(let r = x.r0 + 방; r !== x.r1 + 방; r += 방) if(줄[r]) 목.push([자리(x.판, 줄[r], x.열), x.v]); 여럿(x.b.t, 목, true); } 점자리(); };
    점.addEventListener('pointerup', 채끝); 점.addEventListener('pointercancel', 채끝); }
  /* 체크 칸(.pk) Shift+누름 = 그 사이 모두 */
  let 앞체크 = null;
  addEventListener('click', e => { const x = e.target; if(!x.matches || !x.matches('td input.pk')) return; const t = x.closest('table'); if(e.shiftKey && 앞체크 && 앞체크.t === t && 앞체크.x.isConnected){ const a = [...t.querySelectorAll('tbody tr:not([data-찾기밖]) input.pk')], i = a.indexOf(앞체크.x), j = a.indexOf(x); a.slice(Math.min(i, j), Math.max(i, j) + 1).forEach(y => { if(y !== x && y.checked !== x.checked) y.click(); }); } 앞체크 = { t, x }; });

  /* ── 표 모양 ── */
  function 모양칠(){ document.documentElement.dataset.표높이 = 모양.높이; if(모양.무늬) document.documentElement.dataset.표무늬 = ''; else delete document.documentElement.dataset.표무늬; }
  function 모양단추(d){ const 옆 = document.querySelector(d.단추); if(!옆) return; const b = document.createElement('button'), 창 = document.createElement('div'); b.type = 'button'; b.className = d.단추꼴 || 'btn small'; b.textContent = '표 모양'; b.style.marginTop = 옆.style.marginTop; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); 창.className = '표모양창'; 창.hidden = true; 창.setAttribute('role', 'dialog'); 창.setAttribute('aria-label', '표 모양');
    const 그림 = () => { const 단 = (글, 켬, f) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = 글; if(켬 != null) x.setAttribute('aria-pressed', String(켬)); x.onclick = () => { f(); 씀('표기능_모양', 모양); 모양칠(); 그림(); dispatchEvent(new Event('resize')); }; return x; }, 줄 = (이, ...x) => { const p = document.createElement('div'); if(이){ const h = document.createElement('b'); h.textContent = 이; p.append(h); } p.append(...x); return p; };
      창.replaceChildren(줄('줄 높이', ...['촘촘', '보통', '넓게'].map(v => 단(v, 모양.높이 === v, () => { 모양.높이 = v; }))), 줄('줄무늬', 단('켬', 모양.무늬, () => { 모양.무늬 = true; }), 단('끔', !모양.무늬, () => { 모양.무늬 = false; })), 줄('', 단('칸 차례 처음대로', null, () => { 달린.forEach(x => { try{ localStorage.removeItem(x.열쇠 + '_차례'); }catch(e){} 살피기(x); }); }))); };
    const 닫 = () => { 창.hidden = true; b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', e => { e.stopPropagation(); if(!창.hidden){ 닫(); return; } 그림(); 창.hidden = false; b.setAttribute('aria-expanded', 'true'); const r = b.getBoundingClientRect(), w = 창.offsetWidth; 창.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'; 창.style.top = Math.max(8, Math.min(r.bottom + 6, innerHeight - 창.offsetHeight - 8)) + 'px'; });
    창.addEventListener('click', e => e.stopPropagation()); document.addEventListener('click', 닫); document.addEventListener('keydown', e => { if(e.key === 'Escape' && !창.hidden){ 닫(); b.focus(); } }); document.body.append(창);
    const 좁 = matchMedia('(max-width:600px)'), 놓 = () => { const m = 좁.matches && d.좁은단추 && document.querySelector(d.좁은단추); if(m) m.append(b); else 옆.after(b); }; 놓(); 좁.addEventListener('change', 놓); }
  모양칠();

  window.표기능 = { 달기, 원칸:원래칸, 바로:() => 달린.forEach(살피기),
    살핌:() => 달린.flatMap(d => [...d.뿌리.querySelectorAll(d.표)].filter(t => t.getClientRects().length).map(t => ({ 이름:이름(d, t), 줄:t.tBodies[0] ? t.tBodies[0].rows.length : 0, 정렬:!밖표(t) && !!t.querySelector('thead [data-표정렬],thead .lsh-sort'), 옮김:!밖표(t) && !!옮길수(d, t), 찾기:!!(찾기들.get(곳(d, t)) || {}).바?.isConnected, 입력:넣는표(t) }))) };
})();
