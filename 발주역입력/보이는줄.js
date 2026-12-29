/* 보이는줄.js v2 (12-25) — v2: 사장님 「각메뉴 모두 들어가서 표 점검 하라고」 — 머리 누름 정렬(오름 → 내림 → 원래)을 이 안에서: 줄 글자 전체의 차례를 바꾸고 보이는 줄만 다시 그림(표기능.js 는 그려진 줄만 보므로 정렬뺌).
     값 읽기 = 화면 글(제품명 = 이름만 · 품목명 = 명세 글 · 나뉜 수량 = 합) · 빈칸 아래 · 숫자는 수로 · tr.합 은 제자리 · 다시그림에는 누른 때 차례를 지킴(제.차 = 화면 차례 → 원래 줄 번호).
     칸 옮기기(표기능.js)는 새로 그린 줄마다 바로 입힘(높이를 재기 전) · 첫 줄 번호는 늘 짝수(줄무늬가 밀 때 안 뒤바뀜) · 줄 높이를 바꾸면 안 그린 줄 높이도 같이 고침.
     그냥 그리는 표(재단 · 규격 팝업) = 보이는줄.상(머리 글) · 값들(줄들, 열) · 차례(값들, 방) · 글정렬(h, 본) · 머리(통, 다시).
   보이는줄.js v1 (12-14) — 큰 표를 화면에 보이는 줄(+ 위아래 여유)만 그려 둔다. 로앤·이룸산업 출고내역(월별·누계)이 씀.
   까닭: 가볍게 하기 4단계 — 누계 표 전체(로앤 865줄 · 이룸 1,128줄, 화면 요소 5~7만 개)를 늘 그려 두어 크롬이 탭 메모리 경고.
   값·셈·저장은 그대로: 표 글(h)은 쪽이 전처럼 통째로 만든다. 이 파일은 그 글을 줄마다 글자로 들고 있다가 보이는 줄만 표에 넣는다.
   쓰는 법: const r = 보이는줄.넣기(속, h, { 본:고른, 고침:다시중, 살림:(trs, 뗀) => … })
     · 처음(또는 머리·줄 수가 바뀜) = 전처럼 속.innerHTML = '<div class="표통">'+h+'</div>' 로 통째 그리고, 그 자리에서 칸 넓이·줄 높이를 잰 뒤
       보이는 줄만 남김(나머지 = 같은 높이의 빈 줄 위·아래 둘). 칸 넓이 = 통째일 때 잰 넓이를 머리 칸에 박음(줄이 빠져도 열이 안 좁아짐). → '새로'
     · 고침:true 이고 같은 표(본·머리·줄 수 같음) = 다른 줄 글자만 바꿈(보이는 줄이면 그 자리 바꿔 끼움) → '고침'
     · 살림(trs, 뗀) = 줄을 다시 넣을 때(그 자리에서 고친 값 — 메모·단품 단추·합판 칸 — 을 지금 값으로). 뗀 = 표 밖 사본(찾기용).
   표통.__보이는줄 = { 수, 판(줄 글자가 바뀔 때마다 +1), 줄(i)=그려진 tr|null, 모든줄()=그려진 tr 또는 사본, 보장(i)=그 줄을 그리고 보이게, 그림후[], 글[] }
   빈 줄 = tr.보이는줄빈(칸 하나, 줄 수 셈·찾기에서 뺌). 포커스·열린 고르기 창이 있는 줄은 밀어도 남김. */
(function(){
  if(window.보이는줄) return;
  const 여유 = 900;   /* 화면 위·아래로 더 그려 둘 px */
  const 지금들 = new Set();

  /* ── v2 정렬 — 규칙은 표기능.js 와 같음 ── */
  const 상들 = new Map();   /* 머리 글 → {열 번호(원래 칸 차례), 방, 차례들:{본: …}} */
  const 원칸 = tr => window.표기능 ? window.표기능.원칸(tr) : [...tr.cells];
  const 머글 = th => th.dataset.k || [...th.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains('칸끈'))).map(n => n.textContent).join('').trim();
  const 머이름 = 표 => 표.tHead ? 원칸(표.tHead.rows[표.tHead.rows.length - 1]).map(머글).join('·') : '';
  const 수로 = s => { const m = /^([-−]?[\d,]+(?:\.\d+)?)\s*(원|개|매|장|줄|건|면|%|M|T)?$/i.exec(s); return m ? +m[1].replace(/,/g, '').replace('−', '-') : null; };
  function 칸값(td){ if(!td) return null;
    const 반 = [...td.querySelectorAll('.반')], 칸글 = e => { const x = e.querySelector('input,textarea'); return (x ? x.value : e.textContent).trim(); };
    if(반.length && td.classList.contains('num')){ const n = 반.map(e => 수로(칸글(e))); if(n.every(x => x !== null)) return n.reduce((a, x) => a + x, 0); }
    let s; const pn = td.querySelector('.pn');
    if(td.classList.contains('pc')) s = [...td.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('');
    else if(pn) s = pn.textContent; else if(반.length) s = 반.map(e => e.textContent.trim()).join(' '); else s = 칸글(td);
    s = s.replace(/▾/g, '').trim(); if(!s || s === '—' || s === '-') return null; const n = 수로(s); return n === null ? s : n; }
  /* 줄들(합친 칸 없음) → 값 · 막 = 제자리 줄 */
  const 막줄 = tr => tr.classList.contains('합');
  const 견줌 = (a, b) => typeof a === 'number' && typeof b === 'number' ? a - b : typeof a !== typeof b ? (typeof a === 'number' ? -1 : 1) : a.localeCompare(b, 'ko', { numeric:true });
  const 견빈 = (a, b, 방) => a === null || b === null ? (a === b ? 0 : a === null ? 1 : -1) : 견줌(a, b) * 방;
  function 차례(값들, 방, 막들){ const 답 = []; let 구 = []; const 내 = () => { 구.sort((a, b) => 견빈(값들[a], 값들[b], 방) || a - b); 답.push(...구); 구 = []; };
    값들.forEach((v, i) => { if(막들 && 막들[i]){ 내(); 답.push(i); } else 구.push(i); }); 내(); return 답; }
  const 줄차례 = (줄들, 상) => 차례(줄들.map(tr => 막줄(tr) ? null : 칸값(원칸(tr)[상.열])), 상.방, 줄들.map(막줄));
  function 머리칠(표){ if(!표 || !표.tHead) return; const 상 = 상들.get(머이름(표));
    원칸(표.tHead.rows[표.tHead.rows.length - 1]).forEach((th, i) => { const v = 상 && 상.열 === i ? (상.방 > 0 ? '오름' : '내림') : ''; if(th.dataset.표정렬 !== v) th.dataset.표정렬 = v;
      if(v) th.setAttribute('aria-sort', v === '오름' ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); }); }
  { const 꼴 = document.createElement('style'); 꼴.textContent = '@media (pointer:coarse){.표통 th .칸끈{width:min(28px,42%)}}'; document.head.appendChild(꼴); }   /* 폰: 넓이 손잡이(28px)가 좁은 머리 가운데까지 덮어 눌러도 정렬이 안 되던 것 */
  let 누 = null;   /* 끌어서 놓은 것(칸 옮기기·넓이 조절)은 누름이 아님 */
  document.addEventListener('pointerdown', e => { 누 = { x:e.clientX, y:e.clientY, 때:Date.now(), 끈:!!(e.target.closest && e.target.closest('.칸끈')) }; }, true);
  /* 통 안 표의 머리 누름 → 상 바꾸고 다시(머리 이름) */
  function 머리(통, 다시){ 머리칠(통.querySelector(':scope>table'));
    const 누름 = th => {
      const 표 = th.closest('table'), 이 = 머이름(표), 열 = 원칸(th.parentNode).indexOf(th), 상 = 상들.get(이); if(표.parentNode !== 통) return;
      if(!상 || 상.열 !== 열) 상들.set(이, { 열, 방:1, 차례들:{} }); else if(상.방 > 0) 상들.set(이, { 열, 방:-1, 차례들:{} }); else 상들.delete(이);
      다시(머글(th)); };
    const 끎 = e => !!누 && Math.hypot(e.clientX - 누.x, e.clientY - 누.y) > 5;
    통.addEventListener('click', e => { const th = e.target.closest && e.target.closest('th'); if(!th || e.target.closest('button,input,select,a,.칸끈') || (e.detail && 누 && (누.끈 || 끎(e)))) return; 누름(th); });
    let 앞 = 0;   /* 폰: 손가락이 손잡이에 걸려도(좁은 머리) 짧게 한 번 누름 = 정렬 · 두 번 누름은 전처럼 넓이 처음대로 */
    통.addEventListener('pointerup', e => { const th = e.pointerType === 'touch' && 누 && 누.끈 && e.target.closest('th'); if(!th) return; if(앞){ clearTimeout(앞); 앞 = 0; return; } if(끎(e) || Date.now() - 누.때 > 300) return;
      앞 = setTimeout(() => { 앞 = 0; if(th.isConnected) 누름(th); }, 380); }); }
  /* 통째 그리는 표의 글 → 줄 차례를 바꾼 글. 줄 = tr[data-key] · 같은 본을 다시 그릴 땐 누른 때 차례 그대로 */
  function 글정렬(h, 본){ const t = document.createElement('template'); t.innerHTML = h; const 표 = t.content.firstElementChild, 상 = 표 && 표.tHead && 상들.get(머이름(표)); if(!상) return h;
    const 몸 = 표.tBodies[0], 줄 = [...몸.rows], 옛 = 상.차례들[본]; let 새;
    if(옛){ const 째 = new Map(옛.map((k, i) => [k, i])); let 앞 = -1; const 값 = 줄.map(tr => { const k = 째.get(tr.dataset.key); return k === undefined ? 앞 : (앞 = k); }); 새 = 차례(값, 1, 줄.map(막줄)); }
    else { 새 = 줄차례(줄, 상); 상.차례들[본] = 새.map(i => 줄[i].dataset.key); }
    몸.append(...새.map(i => 줄[i])); return 표.outerHTML; }
  function 칸만들기(글들){ const t = document.createElement('template'); t.innerHTML = '<table><tbody>' + 글들.join('') + '</tbody></table>'; return [...t.content.firstElementChild.tBodies[0].rows]; }
  function 빈줄(n){ const tr = document.createElement('tr'); tr.className = '보이는줄빈'; tr.setAttribute('aria-hidden', 'true');
    tr.dataset.찾기밖 = ''; tr.style.setProperty('display', 'table-row', 'important');   /* v2 줄무늬·움직임(표기능·표움직임)이 줄로 안 셈 · 그래도 자리는 차지 */
    const td = document.createElement('td'); td.colSpan = Math.max(1, n); td.style.cssText = 'padding:0!important;border:0;height:0;line-height:0;font-size:0;background:transparent'; tr.appendChild(td); return tr; }
  function 높이줌(tr, h){ tr.firstChild.style.height = Math.max(0, h) + 'px'; }   /* 숨기지 않음(display:none 이면 자리를 못 잼) */

  function 만들기(통){
    const 표 = 통.querySelector(':scope>table'), 몸 = 표 && 표.tBodies[0];
    if(!표 || !몸 || !표.tHead) return null;
    const 줄들 = [...몸.rows], n = 줄들.length;
    const 제 = { 통, 표, 몸, 글:줄들.map(r => r.outerHTML), 머리글:표.tHead.outerHTML, 높:new Array(n).fill(0), 그림:new Map(), 차:줄들.map((_, i) => i), 본:통.dataset.본 || '', 이름:머이름(표), 꼴:높이꼴(), a:0, b:n, 판:0, 그림후:[], 살림:null };
    /* 칸 넓이 = 통째 그린 지금 넓이(칸넓이.js 가 넓이를 입히기 전 — 같은 틱) · 줄 높이 */
    const 머 = 표.tHead.rows[표.tHead.rows.length - 1], 넓 = 머 ? [...머.cells].map(th => th.getBoundingClientRect().width) : [];
    줄들.forEach((r, i) => { 제.높[i] = r.getBoundingClientRect().height; 제.그림.set(i, r); 표지(제, r, i); });
    if(머) [...머.cells].forEach((th, i) => { if((th.colSpan || 1) === 1 && 넓[i] > 0){ th.style.boxSizing = 'border-box'; th.style.width = 넓[i] + 'px'; } });
    const 칸수 = 머 ? [...머.cells].reduce((s, th) => s + (th.colSpan || 1), 0) : 1;
    제.위 = 빈줄(칸수); 제.아래 = 빈줄(칸수); 몸.insertBefore(제.위, 몸.firstChild); 몸.appendChild(제.아래); 높이줌(제.위, 0); 높이줌(제.아래, 0);
    Object.defineProperty(제, '수', { get:() => 제.글.length });
    제.줄 = i => 제.그림.get(i) || null;
    제.모든줄 = () => { const 없 = []; for(let i = 0; i < 제.글.length; i++) if(!제.그림.has(i)) 없.push(i);
      const 사 = 없.length ? 칸만들기(없.map(i => 제.글[i])) : []; if(사.length && 제.살림) 제.살림(사, true);
      const o = new Array(제.글.length); 없.forEach((i, j) => { o[i] = 사[j]; }); 제.그림.forEach((tr, i) => { o[i] = tr; }); return o; };
    제.창 = () => 창(제);
    제.보장 = i => { if(i < 0 || i >= 제.글.length) return null; let tr = 제.그림.get(i);
      if(!tr){ const 앞 = 앞합(제), 몸위 = 제.위.getBoundingClientRect().top, r = 통.getBoundingClientRect();
        안움직임(제); 통.scrollTop += (몸위 + 앞[i]) - (r.top + 통.clientHeight / 2); 창(제); tr = 제.그림.get(i); }
      return tr || null; };
    제.고침 = h => 고침(제, h);
    제.정렬 = () => { const 줄 = 제.모든줄(), 원 = []; 줄.forEach((tr, i) => { 원[제.차[i]] = tr; }); const 상 = 상들.get(제.이름), 새 = 상 ? 줄차례(원, 상) : 원.map((_, i) => i);
      if(새.some((x, i) => x !== 제.차[i])){ 옮기기(제, 새); 제.판++; 창(제); } 머리칠(표); };
    통.style.overflowAnchor = 'none';   /* 빈 줄 높이로 자리를 맞추므로 브라우저 스크롤 자리 맞춤은 끔(줄을 빼고 넣을 때 튐) */
    통.__보이는줄 = 제; 지금들.add(제);
    통.addEventListener('scroll', () => { 안움직임(제); 창(제); }, { passive:true });
    const 상 = 상들.get(제.이름); if(상) 옮기기(제, 줄차례(줄들, 상));   /* 다른 달을 열어도 고른 정렬 그대로 */
    창(제);
    return 제;
  }
  const 높이꼴 = () => document.documentElement.dataset.표높이 || '';
  const 표지 = (제, tr, i) => { tr.dataset.key = 제.본 + '·' + 제.차[i]; };   /* v2 움직임이 같은 줄을 알아봄 */
  /* v2 줄 차례 바꾸기 — 새 = 화면 차례 → 원래 줄 번호. 그린 줄은 다 빼고(높이는 아래 빈 줄이 대신 — 민 자리 그대로) 창() 이 다시 그림 */
  function 옮기기(제, 새){ const 째 = new Map(제.차.map((원, i) => [원, i])), 앞 = 앞합(제), 글 = 새.map(x => 제.글[째.get(x)]), 높 = 새.map(x => 제.높[째.get(x)]);
    높이줌(제.아래, 앞[앞.length - 1]); 높이줌(제.위, 0); 제.그림.forEach(tr => tr.remove()); 제.그림.clear(); 제.a = 제.b = 0; 제.글 = 글; 제.높 = 높; 제.차 = 새; }
  /* v2 밀어서 새로 그린 줄은 움직임(표움직임.js) 없이 */
  function 안움직임(제){ 제.표.dataset.움직임 = '없음'; clearTimeout(제.움예약); 제.움예약 = setTimeout(() => { delete 제.표.dataset.움직임; }, 200); }
  const 칸입힘 = 제 => { if(제.표.dataset.원칸 != null && window.표기능) window.표기능.바로(); };   /* 새 줄 = 원래 칸 차례 → 옮긴 차례로 */
  function 앞합(제){ const n = 제.글.length, 앞 = new Array(n + 1); 앞[0] = 0; for(let i = 0; i < n; i++) 앞[i + 1] = 앞[i] + (제.높[i] || 0); return 앞; }
  function 남길줄(제){   /* 포커스 · 열린 고르기 칸(.열림) 이 든 그려진 줄 */
    const 남 = []; const ae = document.activeElement;
    제.그림.forEach((tr, i) => { if((ae && ae !== document.body && tr.contains(ae)) || tr.querySelector('.열림')) 남.push(i); });
    return 남;
  }
  function 창(제){
    const { 통, 몸 } = 제; if(!통.isConnected){ 지금들.delete(제); return; }
    let 더 = 0, 잰 = 0;
    제.그림.forEach((tr, i) => { const h = tr.getBoundingClientRect().height; if(h > 0){ 더 += h - 제.높[i]; 잰++; 제.높[i] = h; } });
    if(제.꼴 !== 높이꼴()){ 제.꼴 = 높이꼴(); if(잰) 제.높.forEach((h, i) => { if(!제.그림.has(i) && h > 0) 제.높[i] = Math.max(1, h + 더 / 잰); }); }   /* v2 표 모양 「줄 높이」 를 바꿈 */
    const n = 제.글.length, 앞 = 앞합(제);
    const r = 통.getBoundingClientRect(), 몸위 = 제.위.getBoundingClientRect().top;
    const 보위 = Math.max(r.top, 0), 보아래 = Math.min(r.bottom, window.innerHeight || r.bottom);
    let a, b;
    if(r.height <= 0 || 앞[n] <= 0){ a = 0; b = n; }   /* 안 보이는 표(잴 수 없음) = 다 그림 */
    else { const y0 = 보위 - 몸위 - 여유, y1 = Math.max(보위, 보아래) - 몸위 + 여유;
      a = 0; while(a < n && 앞[a + 1] <= y0) a++;
      b = a; while(b < n && 앞[b] < y1) b++; if(b === a && a < n) b = a + 1; }
    for(const i of 남길줄(제)){ if(i < a) a = i; if(i >= b) b = i + 1; }
    a -= a % 2;   /* v2 줄무늬 짝이 안 바뀌게 */
    if(a === 제.a && b === 제.b){ 높이줌(제.위, 앞[a]); 높이줌(제.아래, 앞[n] - 앞[b]); return; }
    /* 밖 줄 빼기 */
    제.그림.forEach((tr, i) => { if(i < a || i >= b){ tr.remove(); 제.그림.delete(i); } });
    /* 새 줄 넣기 — 위쪽(a..옛 첫 줄) · 아래쪽 */
    const 없 = []; for(let i = a; i < b; i++) if(!제.그림.has(i)) 없.push(i);
    const 새 = 없.length ? 칸만들기(없.map(i => 제.글[i])) : [];
    없.forEach((i, j) => { const tr = 새[j]; let 뒤 = null; for(let k = i + 1; k < b; k++){ const x = 제.그림.get(k); if(x){ 뒤 = x; break; } }
      몸.insertBefore(tr, 뒤 || 제.아래); 제.그림.set(i, tr); 표지(제, tr, i); });
    제.a = a; 제.b = b; if(새.length) 칸입힘(제);
    if(새.length && 제.살림) 제.살림(새, false);
    새.forEach((tr, j) => { const h = tr.getBoundingClientRect().height; if(h > 0) 제.높[없[j]] = h; });
    const 앞2 = 앞합(제); 높이줌(제.위, 앞2[a]); 높이줌(제.아래, 앞2[n] - 앞2[b]);
    if(새.length) 제.그림후.forEach(f => { try{ f(); }catch(e){} });
  }
  function 고침(제, h){
    const t = document.createElement('template'); t.innerHTML = h; const 새표 = t.content.firstElementChild;
    if(!새표 || 새표.tagName !== 'TABLE' || !새표.tHead || !새표.tBodies[0]) return false;
    const 원줄 = [...새표.tBodies[0].rows], 새줄 = 원줄.length === 제.차.length ? 제.차.map(x => 원줄[x]) : 원줄;   /* v2 정렬한 차례로 */
    if(새표.tHead.outerHTML !== 제.머리글 || 새줄.length !== 제.글.length) return false;
    const 바뀐 = []; let 수 = 0;
    새줄.forEach((tr, i) => { const s = tr.outerHTML; if(s === 제.글[i]) return; 수++; 제.글[i] = s; const 옛 = 제.그림.get(i); if(옛){ 옛.replaceWith(tr); 제.그림.set(i, tr); 표지(제, tr, i); 바뀐.push(tr); } });
    if(바뀐.length) 칸입힘(제);
    if(바뀐.length && 제.살림) 제.살림(바뀐, false);
    return { 바뀐, 수 };
  }
  /* 넣기 — 쪽의 「속.innerHTML = '<div class=표통>'+h+'</div>'」 + 줄만고침 자리 */
  function 넣기(속, h, 옵){ 옵 = 옵 || {};
    const 옛통 = 속.querySelector(':scope>.표통'), 옛 = 옛통 && 옛통.__보이는줄;
    if(옵.고침 && 옛 && 옛통.dataset.본 === String(옵.본)){
      const 결 = 고침(옛, h);
      if(결){ if(결.수){ 옛.판++; 창(옛); 옛.그림후.forEach(f => { try{ f(); }catch(e){} }); } return 결.수 ? '고침' : '같음'; }
    }
    if(옛) 지금들.delete(옛);
    속.innerHTML = '<div class="표통">' + h + '</div>';
    const 통 = 속.querySelector(':scope>.표통'); 통.dataset.본 = 옵.본 == null ? '' : String(옵.본);
    const 제 = 만들기(통); if(제) 제.살림 = 옵.살림 || null;
    if(제) 머리(통, 이름 => { if(옵.정렬전) 옵.정렬전(이름); 제.정렬(); if(window.단품찾기 && 단품찾기.다시) 단품찾기.다시(); });
    if(window.표기능) window.표기능.바로();   /* v2 옮긴 칸 차례 */
    return '새로';
  }
  let 틀 = 0;
  const 모두창 = () => { if(틀) return; 틀 = requestAnimationFrame(() => { 틀 = 0; 지금들.forEach(제 => 창(제)); }); };
  window.addEventListener('resize', 모두창);
  document.addEventListener('scroll', e => { if(e.target && e.target.classList && e.target.classList.contains('표통')) return; 지금들.forEach(제 => 창(제)); }, { capture:true, passive:true });   /* .wrap(폰) 밀기 */
  window.보이는줄 = { 넣기, 판:2, 상:표 => 상들.get(머이름(표)), 칸값, 차례, 글정렬, 머리, 처음:() => 상들.clear() };
})();
