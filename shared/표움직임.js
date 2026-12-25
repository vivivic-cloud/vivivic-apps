/* 표움직임.js v4 (12-26) — 두 프로그램 모든 화면의 움직임. 스프링 셈 = 외부 소스 Motion 15.0.3(MIT) 원본(motion/motion.js, 고치지 않음).
   사장님 「그리고 부드러운 움직임은 왜 적용안한건데」 · 「부드러운 움직임 빼먹지마」 · 「사용성의 느낌을 좀 부드럽게 지금은 뭔가 급하고 딱딱하게 반응하는 느낌이야」.
   빠르기 = 마음에 든다고 하신 미리보기의 「부드럽게」와 같음(줄 .36 · 칸 틀 .2 · 튕김 없음).
   움직이는 것
     줄      정렬 · 찾기 · 펼치기/접기 · 추가/지움 · 줄 높이 바꿈 = 옛 자리에서 새 자리로 미끄러짐. 새 줄 = 스르르(펼친 줄은 누른 줄 아래에서 내려옴). 합친 칸(rowspan) = 덩이째 같은 거리. Tabulator 줄 · 나무 목록(ul) · 같은 꼴이 늘어선 목록에서 펴고 접을 때도 같음
     화면    메뉴를 바꿔 새 표가 나오면 스르르 올라옴 · details 를 펼치면 아래 것이 밀려 내려감 · 작은 창·목록이 열리고 닫힘
     v4      사장님 12-26 「부드럽게 는 왜 적용 안되는거야」 = 입력폼은 메뉴를 바꿔도 표 없는 화면(칸·박스)이라 뚝 바뀌던 것 → 메뉴·탭·박스를 바꾸면 화면통(#main · #속)이 통째로 스르르 올라옴 · 처음 열 때와 늦게 온 자료도 처음 한 번 스르르 · 줄과 단추 위에 올리면 색이 스르르
     단추    누르면 살짝 작아짐 · 나란한 단추에서 고른 것이 바뀌면 알약이 미끄러져 감
     칸      고른 칸 테두리·채우기 범위가 미끄러짐 · 값이 들어간 칸 번쩍임(칸 옮기기는 표기능.js)
   표 코드는 안 바꿈: 누르는 순간 화면에 보이는 줄 자리를 적고, 다시 그려진 다음 화면에서 견줌.
   안 움직이는 때: 누른 지 2.5초 뒤에 저절로 들어온 자료 · 누른 뒤 사람이 화면을 밂 · 그 표에 글을 치는 중 · 칸 넓이 끄는 중 · data-움직임="없음"(보이는줄.js 가 잠깐 붙이는 것은 사람이 민 때만).
   기기의 「움직임 줄이기」(윈도 「애니메이션 효과」 끔 · 아이폰 「동작 줄이기」 켬) = 자리 옮김·작아짐은 없이 짧은 스르르만.
   누른 채 = 움직이던 줄이 그 자리에 멈춤 → 눈에 보이는 그 줄이 눌림. 놓으면 이어 감.
   시간은 화면이 그려진 만큼만 감(화면 하나 = 많아야 34ms · 늦춤은 모두 .35초까지) — 표를 그리느라 잠깐 멎어도 움직임을 건너뛰지 않음.
   ⚠ 줄에는 style(transform·opacity·translate)만 잠깐 쓰고 끝나면 지움 — class·data 를 붙이거나 줄 사본을 표에 넣지 말 것(칸넓이·표입력이 class 와 줄 차례를 봄). 나머지는 Web Animations(style 도 안 건드림). */
(function(){
  if(window.표움직임) return;
  const M = window.Motion; if(!M || !M.spring) return;
  const 줄임 = matchMedia('(prefers-reduced-motion:reduce)'), 뒤 = 2500, 많음 = 120, 멀리 = 120, 곁 = 200;   /* 곁 = 화면 바로 밖 줄도 같이(밀려 나가는 줄이 뚝 사라지지 않게) */
  let 누른때 = -1e9, 친때 = -1e9, 적음 = new Map(), 틀 = 0, 민 = false, 누른 = null;   /* 적음: 표 이름 → {줄:열쇠 → {y, e}, 본:요소 → 줄, 차례, …} */
  const 지금 = () => performance.now(), 창안 = () => 지금() - 누른때 < 뒤;

  /* ── 스프링 하나로 다 돌림 ── */
  const 도는 = new Map();   /* 요소 → {g, t, 값, 속, 늦, 그, 끝} */
  let 돎 = 0, 앞 = 0, 멈춤 = false, 빚 = 0;   /* 빚 = 화면이 멎어 늦춘 시간 — 느린 기기에서 한없이 늘어지지 않게 모두 .35초까지 */
  const 스프링 = (가, 나, 초, 속, 끝폭) => M.spring({ keyframes:[가, 나], visualDuration:초, bounce:0, velocity:속 || 0, restDelta:끝폭, restSpeed:끝폭 * 8 });
  const 곡선 = new Map();   /* Web Animations 용 같은 스프링 */
  const 곡 = 초 => { let c = 곡선.get(초); if(!c){ const m = /^(\d+)ms (.*)$/.exec(M.spring({ keyframes:[0, 1], visualDuration:초, bounce:0 }).toString()); c = m ? { duration:+m[1], easing:m[2] } : { duration:초 * 1500, easing:'ease-out' }; 곡선.set(초, c); } return c; };
  const 웹 = (e, 틀들, 옵) => { try{ return e.animate(틀들, 옵); }catch(_){ try{ return e.animate(틀들, Object.assign({}, 옵, { easing:'ease-out' })); }catch(__){ return null; } } };
  function 돌림(e, 가, 나, 초, 속, 늦, 끝폭, 그, 치움){ 끝(e); const a = { g:스프링(가, 나, 초, 속, 끝폭), t:0, 값:가, 속:속 || 0, 늦:늦 || 0, 그, 치움, 줄:끝폭 >= .2, 올:끝폭 === .1 }; 도는.set(e, a); 그(가); if(!돎){ 앞 = 지금(); 돎 = requestAnimationFrame(틱); } }
  function 틱(){ const 이제 = 지금(), 참 = 이제 - 앞, 만 = 빚 < 350 ? Math.min(34, 참) : 참; 빚 += 참 - 만; 앞 = 이제; 돎 = 0;
    도는.forEach((a, e) => { if(멈춤 && (a.줄 || a.올)) return; a.t += 만; const t = a.t - a.늦; if(t <= 0) return; const r = a.g.next(t); a.속 = (r.value - a.값) / 만 * 1000; a.값 = r.value; if(r.done) 끝(e); else a.그(r.value); });
    if(!도는.size){ 빚 = 0; 미리치움(); 뒷일(); return; } 틀따라(); 돎 = requestAnimationFrame(틱); }
  const 방금 = new Set();   /* 방금 끝나 style 을 치운 줄 = 그 치움을 표가 바뀐 것으로 보지 않게 */
  function 끝(e){ const a = 도는.get(e); if(!a) return; 도는.delete(e); a.치움(); if(a.줄){ if(!방금.size) setTimeout(() => 방금.clear(), 0); 방금.add(e); } }
  const 씻음 = e => { if(e.getAttribute('style') === '') e.removeAttribute('style'); };
  const 모두끝 = () => { [...도는.keys()].forEach(끝); 멈춤 = false; };
  function 옮김(tr, 부터, 속, 스르){ 돌림(tr, 부터, 0, .36, 속, 0, .3, y => { tr.style.transform = 'translateY(' + y.toFixed(2) + 'px)'; if(스르) tr.style.opacity = Math.min(1, 1 - Math.abs(y / 부터)).toFixed(3); }, () => { tr.style.transform = ''; if(스르) tr.style.opacity = ''; 씻음(tr); }); }
  function 나타남(e, 초, 늦춤, 부터){ if(도는.has(e)) return; const 옛 = e.style.opacity; 돌림(e, 부터 || 0, 1, 초, 0, 늦춤, .01, x => { e.style.opacity = Math.max(0, Math.min(1, x)).toFixed(3); }, () => { e.style.opacity = 옛; 씻음(e); }); }
  /* 새 화면 = 스르르 + 살짝 올라옴 */
  function 올라옴(e){ if(줄임.matches){ 나타남(e, .18, 0, .3); return; } if(도는.has(e)) return; const 옛 = e.style.opacity, 옛2 = e.style.translate;
    돌림(e, 12, 0, .34, 0, 0, .1, y => { e.style.translate = '0 ' + y.toFixed(2) + 'px'; e.style.opacity = Math.max(0, Math.min(1, 1 - y / 12)).toFixed(3); }, () => { e.style.translate = 옛2; e.style.opacity = 옛; 씻음(e); }); }
  function 밀림(e, 부터){ const 옛 = e.style.translate; 돌림(e, 부터, 0, .36, 0, 0, .3, y => { e.style.translate = '0 ' + y.toFixed(2) + 'px'; }, () => { e.style.translate = 옛; 씻음(e); }); }

  /* ── 표와 줄 ── */
  const 막힘 = t => { const x = t.closest('[data-움직임="없음"]'); if(!x) return false; const 통 = t.parentElement; return !(통 && 통.__보이는줄) || 민; };   /* 보이는줄.js 표 = 사람이 민 때만 */
  const 머리들 = new WeakMap();
  const 머리 = t => { const h = t.tHead; if(!h) return ''; let a = 머리들.get(h); if(!a || a.n !== h.textContent.length){ a = { n:h.textContent.length, s:[...h.querySelectorAll('th')].map(x => x.dataset.k || x.textContent.replace(/[\d\s▴▾▲▼↕]/g, '')).join('|') }; 머리들.set(h, a); } return a.s; };
  function 표들(){ const 셈 = new Map(), 답 = [], 넣 = (h, t) => { const n = 셈.get(h) || 0; 셈.set(h, n + 1); 답.push([h + '#' + n, t]); };
    document.querySelectorAll('table,.tabulator').forEach(t => { if(t.tagName !== 'TABLE') 넣('통', t); else if(t.tBodies[0] && !t.closest('.tabulator')) 넣(머리(t), t); });
    if(누른 && 누른.나무 && 누른.나무.isConnected) 넣('나무', 누른.나무);
    return 답; }
  const 창표 = t => { const z = t.parentElement && t.parentElement.__보이는줄; return !!(z && z.차 && t.tBodies[0].querySelector('tr[data-key]')); };
  const 꼴 = t => t.tagName === 'TABLE' ? (창표(t) ? 창꼴 : 표꼴) : t.classList.contains('tabulator') ? 통꼴 : 나무꼴;
  const 표꼴 = { 줄:t => t.tBodies.length === 1 ? t.tBodies[0].rows : [...t.tBodies].flatMap(b => [...b.rows]), 상:t => t.closest('.tw,.표통') || t.parentElement, 몸:t => [...t.tBodies], 칸:tr => tr.cells };
  const 창꼴 = Object.assign({}, 표꼴, { 쇠:tr => 'v' + tr.dataset.key, 다쇠:t => { const z = t.parentElement.__보이는줄; return z.차.map(n => 'v' + z.본 + '·' + n); } });   /* 보이는줄.js = 안 그린 줄도 차례를 알아 있던 쪽에서 들어옴 */
  const 통꼴 = { 줄:t => t.querySelectorAll('.tabulator-table>.tabulator-row'), 상:t => t.querySelector('.tabulator-tableholder') || t, 몸:t => [...t.querySelectorAll('.tabulator-table')], 칸:tr => tr.children };
  const 나무꼴 = { 줄:t => t.querySelectorAll(누른 && 누른.찾 || 'li>:first-child'), 상:t => t.parentElement || t, 몸:t => [t], 칸:tr => [tr.querySelector('button:not([aria-expanded]),a') || tr] };
  const 칸글 = td => td.querySelector && td.querySelector('select') ? '' : td.textContent.replace(/[▸▾▴▲▼\s]/g, '');
  const 열쇠 = tr => { const d = tr.dataset; return d.줄행 != null || d.행 != null || d.key || d.원 ? [d.줄행, d.p, d.행, d.key, d.원].join('·') : null; };
  function 줄이름(tr, 칸){ const k = 열쇠(tr); if(k != null) return k; let s = tr.dataset.p || ''; for(let i = 0; i < 칸.length && i < 6; i++) s += '|' + 칸글(칸[i]); return s; }
  const 뜬줄 = tr => !tr.hidden && tr.dataset.찾기밖 == null && tr.style.display !== 'none';
  /* 재기 → 줄:열쇠 → {y(제자리), e, 뜬(지금 어긋난 만큼), 속} · 차례 = 모든 줄의 차례(화면 밖에서 들어오는 줄의 방향) */
  function 재기(t){ const 줄 = new Map(), 답 = { 줄, 본:new WeakMap(), 차례:new Map(), 차본:new WeakMap(), 첫:0, t, 보임:t.getClientRects().length > 0 }; if(!답.보임) return 답;
    const K = 꼴(t), 상 = K.상(t), a = 상.getBoundingClientRect(), 위 = Math.max(0, a.top), 아래 = Math.min(innerHeight, a.bottom), 표냐 = t.tagName === 'TABLE', 몸도 = 표냐 && 도는.get(t.tBodies[0]), 기 = (표냐 ? t : K.몸(t)[0] || t).getBoundingClientRect().top + (몸도 && 몸도.올 ? 몸도.값 : 0);
    if(아래 <= 위) return 답; 답.위 = 상.scrollTop;
    const 모두 = K.줄(t), 다 = []; for(let i = 0; i < 모두.length; i++) if(뜬줄(모두[i])) 다.push(모두[i]);
    let 가 = 0, 나 = 다.length; while(가 < 나){ const m = (가 + 나) >> 1; if(다[m].getBoundingClientRect().bottom <= 위 - 곁) 가 = m + 1; else 나 = m; }
    const 보 = []; for(; 가 < 다.length && 보.length < 많음; 가++){ const r = 다[가].getBoundingClientRect(), d = 도는.get(다[가]), 뜬 = d && d.줄 ? d.값 : 0; if(r.top - 뜬 >= 아래 + 곁) break; if(r.height) 보.push([다[가], r.top - 뜬 - 기, 뜬, d && d.줄 ? d.속 : 0, 가]); }
    답.첫 = 보.length ? 보[0][4] : 0; 다.forEach((tr, i) => 답.차본.set(tr, i));
    const 셈 = new Map(), 이름 = new Map(), 다셈 = 다.length <= 500 || (다[0] && 열쇠(다[0]) != null);
    (다셈 ? 다 : 보.map(x => x[0])).forEach((tr, i) => { const k0 = K.쇠 ? K.쇠(tr) : 줄이름(tr, K.칸(tr)), n = 셈.get(k0) || 0; 셈.set(k0, n + 1); 이름.set(tr, k0 + '#' + n); if(다셈) 답.차례.set(k0 + '#' + n, i); });
    if(K.다쇠){ 답.차례.clear(); K.다쇠(t).forEach((k, i) => 답.차례.set(k + '#0', i)); 답.차본 = new WeakMap(); if(보.length) 답.첫 = 답.차례.get(이름.get(보[0][0])) || 0; }
    보.forEach(([e, y, 뜬, 속]) => { const x = { y, e, 뜬, 속 }; 줄.set(이름.get(e), x); 답.본.set(e, x); });
    답.순 = 보.map(x => x[0]); 답.수 = 다.length; return 답; }

  /* 합친 칸 = 보이는 줄마다 덩이 머리 줄 */
  function 덩이(t, 줄들){ const 답 = new Map(); if(t.tagName !== 'TABLE' || !줄들.length || !t.querySelector('tbody td[rowspan]:not([rowspan="1"])')) return 답;
    for(const b of t.tBodies){ const R = b.rows, 안 = 줄들.filter(x => x.parentNode === b); if(!안.length) continue; const 마 = 안[안.length - 1].sectionRowIndex; let 머 = null, 까 = -1;
      for(let i = Math.max(0, 안[0].sectionRowIndex - 200); i <= 마; i++){ if(i > 까){ 머 = R[i]; 까 = i; } for(const td of R[i].cells) if(td.rowSpan > 1) 까 = Math.max(까, i + td.rowSpan - 1); 답.set(R[i], 머); } }
    return 답; }

  /* ── 견주기 ── */
  const 글칸 = 'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]),textarea,[contenteditable=true]';
  function 치는곳(){ const a = document.activeElement; if(!a || !a.matches) return null; if(a.classList.contains('표입력칸')){ if(a.classList.contains('숨음')) return null; const z = window.표입력 && window.표입력.지금 && window.표입력.지금(); return z ? { 표:z.표, 침:true } : null; }
    if(!a.matches(글칸)) return null; const tr = a.closest('tbody>tr'); return tr ? { 표:tr.closest('table'), tr, 침:친때 > 누른때 } : null; }
  function 적기(){ 적음 = new Map(); 표들().forEach(([이름, t]) => { if(!막힘(t)) 적음.set(이름, 재기(t)); }); }
  /* ── v4 화면 바뀜 — 메뉴(주소·data-step) · 탭(.탭단추 .on) · 발주납품관리의 한 단계(history.state) ── */
  const 화면통 = () => document.getElementById('main') || document.getElementById('속');
  const 장면 = () => { let st = ''; try{ st = JSON.stringify(history.state) || ''; }catch(_){} return [document.body.dataset.step || '', location.hash, st, ...[...document.querySelectorAll('.탭단추 .on')].map(x => x.textContent.replace(/[\d\s,.]/g, ''))].join('|'); };
  let 앞장면 = null, 장면때 = 지금(), 온통 = new WeakSet();
  function 장면바뀜(){ const 새 = 장면(); if(앞장면 == null || 새 === 앞장면){ 앞장면 = 새; return false; } 앞장면 = 새; 장면때 = 지금(); 온통 = new WeakSet(); const 통 = 화면통(); if(!통 || !통.childElementCount) return false; 끝(통); 올라옴(통); return true; }
  /* 처음 열 때·늦게 온 자료: 화면이 바뀐 지 10초 안, 빈 자리에 큰 덩이가 처음 들어올 때 한 번만 */
  function 처음옴(목){ if(지금() - 장면때 > 10000) return; const 통 = 화면통(); if(!통) return; const 할 = new Set();
    for(const m of 목){ const x = m.target; if(m.type !== 'childList' || !m.addedNodes.length || !통.contains(x) || x.closest('table') || 온통.has(x)) continue; 할.add(x); }
    할.forEach(x => { if(!x.isConnected || x.offsetHeight < 120) return; 온통.add(x); if(위도는(x) || x.contains(document.activeElement) && document.activeElement !== document.body) return; for(const y of 할) if(y !== x && y.contains(x) && y.offsetHeight >= 120) return; 올라옴(x); }); }

  function 견주기(){ 틀 = 0; if(!창안() || document.body.classList.contains('칸끄는중')) return;
    if(장면바뀜()){ 블록 = null; 적기(); return; }
    블록견줌(); const 침 = 치는곳(), 새적 = new Map(); let 순 = 0;
    표들().forEach(([이름, t]) => { let a = 적음.get(이름); if(a && a.t !== t && a.t.isConnected && a.t.getClientRects().length) a = null;
      if(!a) for(const x of 적음.values()) if(x.t === t){ a = x; break; }
      if(막힘(t)) return; const 새 = 재기(t); 새적.set(이름, 새); if(!새.보임) return;
      if(침 && 침.침 && 침.표 === t) return;
      if(!a || !a.보임){ if(!t.closest('td') && 꼴(t) !== 나무꼴 && !위도는(t)) 올라옴(t); return; }
      if(!새.줄.size) return;
      let 같음 = 0; const 짝 = new Map();
      새.줄.forEach((x, k) => { const o = a.본.get(x.e) || a.줄.get(k); if(o){ 짝.set(x.e, o); 같음++; } else if(a.차본.has(x.e) || a.차례.has(k)) 같음++; });
      /* 첫 칸들의 글이 바뀐 줄(값을 넣음) = 같은 자리·같은 줄 수면 같은 줄 */
      if(같음 && a.수 === 새.수){ const 남 = new Map(); const 쓴 = new Set(짝.values()); a.줄.forEach(o => { if(!쓴.has(o)) 남.set(Math.round(o.y), o); }); 새.줄.forEach((x, k) => { if(짝.has(x.e) || a.차본.has(x.e) || a.차례.has(k)) return; const o = 남.get(Math.round(x.y)); if(o) 짝.set(x.e, o); }); }
      if(!같음){ if(a.줄.size) 꼴(t).몸(t).forEach(b => { if(!도는.has(b)) 올라옴(b); }); return; }
      const 밀 = 민 || Math.abs((새.위 || 0) - (a.위 || 0)) > 4, 할 = [];
      const 옛째 = (e, k) => { const n = a.차본.get(e); return n == null ? a.차례.get(k) : n; };
      const 이어 = o => { const d = 도는.get(o.e); return d && d.줄 ? d : null; };   /* 도는 중 또 그려짐 = 지금 보이는 자리와 속도에서 이어 감 */
      const 부모 = 누른 && (누른.tr && 새.본.get(누른.tr) || 누른.k && 새.줄.get(누른.k)); let 자식 = false;
      새.줄.forEach((x, k) => { const o = 짝.get(x.e), 아이 = 자식 && !o && 옛째(x.e, k) == null; 자식 = x === 부모 || 아이;
        if(o){ const 끈 = 이어(o); 할.push({ x, d:o.y + (끈 ? 끈.값 : 0) - x.y, 속:끈 ? 끈.속 : 0 }); return; }
        const n = 옛째(x.e, k); if(n != null){ if(!밀) 할.push({ x, d:n < a.첫 ? -멀리 : 멀리, 속:0, 밖:true }); return; }
        if(!밀 || 아이) 할.push({ x, 새:true, d:아이 ? Math.max(-멀리, 부모.y - x.y) : 0 }); });
      if(줄임.matches){ if(할.some(h => h.새 || Math.abs(h.d) > 1)) 꼴(t).몸(t).forEach(b => 나타남(b, .18, 0, .35)); return; }
      const 덩 = 덩이(t, 새.순), 머 = new Map(); if(덩.size) 할.forEach(h => { const m = 덩.get(h.x.e), 옛 = 머.get(m); if(!옛 || (옛.새 && !h.새) || (옛.밖 && !h.밖 && !h.새)) 머.set(m, h); });
      할.forEach(h => { const e = h.x.e, 본 = 덩.size ? 머.get(덩.get(e)) || h : h; if(침 && 침.tr && 침.tr.contains(e)) return;
        if(본.새){ if(본.d) 옮김(e, 본.d, 0, true); else 나타남(e, .3, Math.min(순++, 12) * 10); return; }
        const 지 = 도는.get(e), 뜬 = 지 && 지.줄 ? 지.값 : 0; if(지 && 지.줄 ? Math.abs(본.d - 뜬) > 2 : Math.abs(본.d) > 1) 옮김(e, 본.d, 본.속); });
    });
    적음.forEach((a, k) => { if(!새적.has(k) && a.t.isConnected) 새적.set(k, a); });
    적음 = 새적; 번쩍보기(); }
  const 위도는 = t => { for(let p = t; p; p = p.parentElement) if(도는.has(p)) return true; return false; };
  /* 줄이 많은 표: 줄에 transform 이 처음 붙으면 표 전체를 다시 셈함 → 표가 바뀐 바로 뒤(화면이 자리를 셈하기 전)에 곧 보일 줄에 0 을 미리 붙여 한 번에 셈하게 함 */
  const 미리들 = new Set();
  function 미리(큰){ if(줄임.matches) return; const 침 = 치는곳(); let 붙 = false;
    표들().forEach(([이름, t]) => { const a = 큰.has(t) && 적음.get(이름); if(!a || !a.보임 || a.수 < 300 || t.tagName !== 'TABLE' || 침 && 침.표 === t || 막힘(t)) return;
      const R = 꼴(t).줄(t), 까 = a.첫 + a.순.length + 2; for(let i = 0, n = 0; i < R.length && n < 까; i++){ const e = R[i]; if(!뜬줄(e)) continue; if(n++ < a.첫 - 2 || 도는.has(e) || e.style.transform) continue; 미리들.add(e); e.style.transform = 'translateY(0px)'; 붙 = true; } });
    if(붙) setTimeout(미리치움, 400); }
  function 미리치움(){ if(도는.size || !미리들.size) return; const 다 = [...미리들]; 다.forEach(e => { e.style.transform = ''; 씻음(e); }); setTimeout(() => 다.forEach(e => 미리들.delete(e)), 0); }
  const 예약 = () => { if(!틀) 틀 = requestAnimationFrame(견주기); };

  /* ── 펼침(details)·aria-expanded: 아래 것이 밀려 감 ── */
  let 블록 = null;
  function 블록적기(e){ 블록 = null; const s = e.closest('summary,[aria-expanded]') || e.closest('button'); if(!s || s.closest('table') || 줄임.matches) return; const 상 = s.tagName === 'SUMMARY' ? s.parentElement : null, 답 = []; let d = 상 || s;
    for(let n = 0; d && d !== document.body && n < 12; d = d.parentElement, n++) for(let x = d.nextElementSibling; x && 답.length < 40; x = x.nextElementSibling){ const r = x.getBoundingClientRect(); if(r.top > innerHeight * 2) break; if(r.height && !['fixed', 'sticky', 'absolute'].includes(getComputedStyle(x).position)) 답.push([x, r.top - (x.style.translate ? (도는.get(x) || {}).값 || 0 : 0)]); }
    블록 = { 답, s, 참:!!상 || s.hasAttribute('aria-expanded'), d:상, 열:상 && 상.open, 위:s.getBoundingClientRect().top }; }
  function 블록견줌(){ const b = 블록; if(b && !b.d && 누른 && 누른.나무 && 누른.나무.contains(b.s)){ 블록 = null; return; } if(!b || !b.참 || !b.s.isConnected || (b.d ? b.d.open === b.열 : !b.답.some(([x, y]) => x.isConnected && Math.abs(x.getBoundingClientRect().top - y) > 1))) return; 블록 = null; const 밀 = b.s.getBoundingClientRect().top - b.위;
    b.답.forEach(([x, y]) => { if(!x.isConnected) return; const d = y + 밀 - x.getBoundingClientRect().top; if(Math.abs(d) > 1) 밀림(x, Math.max(-innerHeight, Math.min(innerHeight, d))); });
    if(b.d && b.d.open) [...b.d.children].forEach(c => { if(c.tagName !== 'SUMMARY') 올라옴(c); }); }
  addEventListener('toggle', e => { const d = e.target; if(!(d instanceof HTMLDetailsElement) || !창안()) return; if(블록 && 블록.d === d) 블록견줌(); else if(d.open) [...d.children].forEach(c => { if(c.tagName !== 'SUMMARY') 올라옴(c); }); }, true);

  /* ── 값이 들어간 칸 번쩍임 ── */
  let 값적 = null;
  const 칸값 = td => { const x = td.querySelector('input:not([type=checkbox]),select,textarea'); return x ? x.value : td.textContent; };
  function 값적기(){ const z = window.표입력 && window.표입력.지금 && window.표입력.지금(), a = document.activeElement, t = z ? z.표 : a && a.closest ? a.closest('table') : null; if(!t || !t.tBodies[0]){ 값적 = null; return; }
    let 이름 = null; for(const [k, x] of 표들()) if(x === t) 이름 = k; const 새 = 재기(t); 값적 = { 이름, 때:지금(), 줄:new Map() }; 새.줄.forEach((x, k) => 값적.줄.set(k, { e:x.e, v:[...x.e.cells].map(칸값) })); setTimeout(번쩍보기, 60); setTimeout(번쩍보기, 260); }
  function 번쩍보기(){ const w = 값적; if(!w) return; if(지금() - w.때 > 뒤){ 값적 = null; return; } let t = null; for(const [k, x] of 표들()) if(k === w.이름) t = x; if(!t) return; const 새 = 재기(t), 칸들 = []; const 본 = new Map([...w.줄.values()].map(o => [o.e, o]));
    새.줄.forEach((x, k) => { const o = 본.get(x.e) || w.줄.get(k), c = x.e.cells; if(!o || o.v.length !== c.length) return; for(let i = 0; i < c.length; i++){ const v = 칸값(c[i]); if(v !== o.v[i]){ o.v[i] = v; 칸들.push(c[i]); } } o.e = x.e; });
    if(칸들.length <= 400) 칸들.forEach(번쩍); }
  function 번쩍(td){ const x = td.querySelector && td.querySelector('input:not([type=checkbox]),select,textarea'); [td, x].forEach(e => { if(e && e.animate) e.animate([{ boxShadow:'inset 0 0 0 60px rgba(35,131,226,.28)' }, { boxShadow:'inset 0 0 0 60px rgba(35,131,226,0)' }], { duration:800, easing:'ease-out' }); }); }

  /* ── 고른 칸 테두리 · 채우기 범위 ── */
  const 틀이름 = '.표입력틀,.표입력손,.표입력채움,.표채움줄,.표채움점,.터치틀,.터치손', 틀들 = new Map(); let 밀때 = -1e9;
  const 자리 = e => e.hidden || e.style.display === 'none' || !e.style.left ? null : [e.style.left, e.style.top, e.style.width, e.style.height];
  const 고른것 = () => { const z = window.표입력 && window.표입력.지금 && window.표입력.지금(); return z ? String(z.범위) : ''; };
  const 틀봄 = new MutationObserver(목 => { const 본 = new Set(목.map(m => m.target)); 본.forEach(e => { const s = 틀들.get(e), 새 = 자리(e), 옛 = s.자리; s.자리 = 새; if(!새 || !옛 || String(새) === String(옛)) return;
    const 고 = 고른것(), 바뀜 = !e.className.startsWith('표입력') || e.className === '표입력채움' || 고 !== s.고; s.고 = 고; const 도 = s.판 && s.판.playState === 'running';
    if(!바뀜 || 줄임.matches || 지금() - 밀때 < 90 || 틀도는()){ if(s.판) s.판.cancel(); return; }   /* 화면을 밀거나 줄이 움직이는 중 = 칸에 딱 붙어 감 */
    let 부터 = 옛; if(도){ const c = getComputedStyle(e); 부터 = [c.left, c.top, c.width, c.height]; s.판.cancel(); }
    const 꼴로 = a => { const o = { left:a[0], top:a[1] }; if(새[2]){ o.width = a[2]; o.height = a[3]; } return o; }; s.판 = 웹(e, [꼴로(부터), 꼴로(새)], 곡(.2)); }); });
  function 틀찾기(){ document.querySelectorAll(틀이름).forEach(e => { if(틀들.has(e)) return; 틀들.set(e, { 자리:자리(e), 고:'' }); 틀봄.observe(e, { attributes:true, attributeFilter:['style', 'hidden'] }); }); }
  const 틀도는 = () => { const z = window.표입력 && window.표입력.지금 && window.표입력.지금(), 점 = !z && document.querySelector('.표채움점:not([hidden])'), t = z ? z.표 : 점 && document.activeElement ? document.activeElement.closest('table') : null; if(!t) return false; for(const [e, a] of 도는) if((a.줄 || a.올) && t.contains(e)) return true; return false; };
  const 알림 = () => { const e = document.querySelector('.표입력틀') || document.querySelector('.표채움점'); if(e) e.dispatchEvent(new Event('scroll')); };   /* 두 파일이 듣는 「밀림」 = 칸 테두리를 지금 자리에 다시 놓음 */
  let 따라 = false;
  function 틀따라(){ if(틀도는()){ 따라 = true; 알림(); } else if(따라) 뒷일(); }
  function 뒷일(){ if(따라){ 따라 = false; 알림(); } }
  /* 입력 칸이 든 표: 초점 테두리가 앞 칸에서 새 칸으로 */
  let 고리 = null, 앞칸 = null;
  addEventListener('focusin', e => { const x = e.target; if(!x.matches || !x.matches(글칸 + ',select') || !x.closest('tbody td') || x.classList.contains('표입력칸')){ 앞칸 = null; return; } const t = x.closest('table'), 앞 = 앞칸; const r = x.getBoundingClientRect(); 앞칸 = { t };
    if(!앞 || 앞.t !== t || 줄임.matches || 앞.밈 !== 밀때 || 지금() - 앞.때 > 60 || !r.width) return;
    if(!고리){ 고리 = document.createElement('i'); 고리.setAttribute('aria-hidden', 'true'); 고리.style.cssText = 'position:fixed;z-index:38;pointer-events:none;box-sizing:border-box;border:2px solid #2383e2;border-radius:3px;opacity:0;left:0;top:0'; } if(!고리.isConnected) document.body.appendChild(고리);
    const q = z => ({ left:z.left - 2 + 'px', top:z.top - 2 + 'px', width:z.width + 4 + 'px', height:z.height + 4 + 'px' }); 고리.getAnimations().forEach(a => a.cancel()); 웹(고리, [Object.assign({ opacity:1 }, q(앞.r)), Object.assign({ opacity:1 }, q(r))], 곡(.2)); }, true);
  addEventListener('focusout', e => { const x = e.target; if(앞칸 && x.closest && x.closest('table') === 앞칸.t) 앞칸 = { t:앞칸.t, r:x.getBoundingClientRect(), 때:지금(), 밈:밀때 }; }, true);

  /* ── 나란한 단추: 고른 알약이 미끄러짐 ── */
  const 켠 = '.on,[aria-pressed="true"],[aria-selected="true"],[aria-current]:not([aria-current="false"])', 색 = s => (s.match(/[\d.]+/g) || []).map(Number), 밝 = s => { const c = 색(s); return c.length > 3 && c[3] === 0 ? 255 : (c[0] * 3 + c[1] * 6 + c[2]) / 10; };
  let 알 = null, 알약 = null;
  function 알적기(e){ 알 = null; const b = e.closest('button,a,[role=tab],.chip'); if(!b || b.closest('table') || !b.parentElement || b.matches(켠)) return; const on = [...b.parentElement.children].find(x => x !== b && x.matches(켠)); if(!on) return;
    const s = getComputedStyle(b), o = getComputedStyle(on); 알 = { b, 부:b.parentElement, 글:b.textContent, 옛:on, r:on.getBoundingClientRect(), 꺼:{ backgroundColor:s.backgroundColor, color:s.color, borderColor:s.borderColor }, 켜:{ backgroundColor:o.backgroundColor, color:o.color, borderColor:o.borderColor }, 둥:o.borderRadius, 때:지금() }; requestAnimationFrame(알견줌); }
  function 알견줌(){ const w = 알; if(!w) return; let b = w.b; if(!b.isConnected){ b = [...document.querySelectorAll(켠)].find(x => x.textContent === w.글 && x.tagName === w.b.tagName && !x.closest('table')); } if(!b || !b.matches(켠)){ if(지금() - w.때 < 1500) requestAnimationFrame(알견줌); else 알 = null; return; }
    알 = null; const r = b.getBoundingClientRect(); if(!r.width) return; const 옛 = w.옛.isConnected ? w.옛 : null, 앞r = 옛 ? 옛.getBoundingClientRect() : w.r; if(옛 && 옛.matches(켠)) return;   /* 여러 개를 켜는 단추 */
    const 색바꿈 = () => { 웹(b, [w.꺼, w.켜], { duration:260, easing:'ease-out' }); if(옛) 웹(옛, [w.켜, w.꺼], { duration:260, easing:'ease-out' }); };
    if(줄임.matches || !(window.CSS && CSS.supports('backdrop-filter', 'invert(1)')) && !(window.CSS && CSS.supports('-webkit-backdrop-filter', 'invert(1)')) || 밝(w.켜.backgroundColor) > 70 || 밝(w.꺼.backgroundColor) < 235 || Math.abs(앞r.top - r.top) > innerHeight / 2){ 색바꿈(); return; }
    /* 검은 알약 = 글 위를 지나도 글이 보이게 뒤집힌 색(backdrop-filter — 붉은 띠도 잿빛) 상자 하나를 화면 위에 — 끝나면 지움 */
    if(!알약){ 알약 = document.createElement('i'); 알약.setAttribute('aria-hidden', 'true'); 알약.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;left:0;top:0;width:0;height:0;-webkit-backdrop-filter:grayscale(1) invert(.93);backdrop-filter:grayscale(1) invert(.93);display:none'; }
    if(!알약.isConnected) document.body.appendChild(알약); 알약.getAnimations().forEach(a => a.cancel()); 알약.style.borderRadius = w.둥; 알약.style.display = 'block';
    const c = 곡(.34), q = z => ({ transform:`translate(${z.left}px,${z.top}px)`, width:z.width + 'px', height:z.height + 'px' }), 길 = { duration:Math.min(c.duration, 420), easing:c.easing };
    const 판 = 웹(알약, [q(앞r), q(r)], 길); 웹(b, [w.꺼, w.꺼], { duration:길.duration }); if(판) 판.onfinish = () => { 알약.style.display = 'none'; }; else 알약.style.display = 'none'; }

  /* ── 작은 창·목록 열림/닫힘 ── */
  const 내것 = e => e === 고리 || e === 알약 || e.matches('.표입력세모,.표입력칸,.칸넓이선,.칸말,.칸끈,.띠,.표입력틀,.표입력손,.표입력채움,.표채움줄,.표채움점,.터치틀,.터치손,script,style');
  const 창상 = new WeakMap(), 연때 = new WeakMap(), 연꼴 = new WeakMap(), 닫는 = new WeakMap();
  const 뜸 = e => !e.hidden && e.getClientRects().length > 0;
  const 뜬창 = e => { if(e.nodeType !== 1 || 내것(e) || e.closest('tbody')) return false; if(e.tagName === 'DIALOG') return true; const p = getComputedStyle(e); return (p.position === 'fixed' || p.position === 'absolute' && p.zIndex !== 'auto') && p.display !== 'none'; };
  function 열림(e){ if(지금() - (연때.get(e) || -1e9) < 300) return; 연때.set(e, 지금()); 연꼴.set(e, getComputedStyle(e).display); if(닫는.has(e)) 닫는.get(e).cancel(); const r = e.getBoundingClientRect(); if(r.width < 40 || r.height < 20) return;
    const 큰 = 줄임.matches || !!e.querySelector('iframe') || r.width >= innerWidth * .95 && r.height >= innerHeight * .95; const c = 곡(.28);
    웹(e, 큰 ? [{ opacity:0 }, { opacity:1 }] : [{ opacity:0, scale:.96, translate:'0 -8px', transformOrigin:'50% 0' }, { opacity:1, scale:1, translate:'0 0', transformOrigin:'50% 0' }], c); }
  function 닫힘(e){ const 꼴 = 연꼴.get(e); if(줄임.matches || !꼴 || 꼴 === 'none') return; const a = 웹(e, [{ opacity:1, scale:1, display:꼴, pointerEvents:'none' }, { opacity:0, scale:.98, display:꼴, pointerEvents:'none' }], { duration:140, easing:'ease-out' }); if(a) 닫는.set(e, a); }
  const 창봄 = new MutationObserver(목 => { new Set(목.map(m => m.target)).forEach(e => { if(내것(e)) return; const 뜬 = !e.hidden && e.style.display !== 'none' && 뜸(e), 전 = 창상.get(e); 창상.set(e, 뜬); if(뜬 === 전 || 지금() - 누른때 > 700) return; if(!뜬) 닫힘(e); else if(뜬창(e)) 열림(e); }); });
  const 창붙임 = e => { if(e.nodeType !== 1 || 창상.has(e) || 내것(e)) return; 창상.set(e, 뜸(e)); 창봄.observe(e, { attributes:true, attributeFilter:['style', 'hidden', 'class'] }); };

  /* ── 언제 ── */
  function 누름(e, 센){ if(!e.isTrusted) return; const el = e.target && e.target.closest ? e.target : null; 틀찾기(); const tr = el && el.closest('tbody>tr'); 누른 = { tr, 나무:null };
    if(el && 센 === 'click'){ const x = el.closest('[aria-expanded]') || el.closest('li button'), li = x && x.closest('li'); if(li && !x.closest('table')){ let u = li.parentElement; while(u.parentElement.closest('ul')) u = u.parentElement.closest('ul'); 누른.나무 = u.parentElement; 누른.tr = li.firstElementChild; }
      else if(el.closest('button') && !el.closest('table,summary')) for(let a = el.closest('button').parentElement, n = 0; a && a.parentElement && n < 4; a = a.parentElement, n++){   /* 같은 꼴이 셋 넘게 늘어선 목록의 한 줄 */
        if(!a.classList.length || a.offsetWidth < 200 || [...a.parentElement.children].filter(z => z.tagName === a.tagName && z.classList[0] === a.classList[0]).length < 3) continue;
        const u = a.parentElement.closest('[id]'); if(u && u !== document.body && !a.querySelector('table')){ 누른.나무 = u; 누른.찾 = a.tagName + '.' + CSS.escape(a.classList[0]); 누른.tr = a; } break; }
       블록적기(el); 알적기(el); }
    if(e.type !== 'popstate') 앞장면 = 장면(); 누른때 = 지금(); 민 = false; 적기(); if(누른.tr) for(const a of 적음.values()) if(a.t.contains(누른.tr)) for(const [k, x] of a.줄) if(x.e === 누른.tr) 누른.k = k;
    예약(); }
  addEventListener('click', e => 누름(e, 'click'), true); addEventListener('popstate', e => 누름(e), true);
  addEventListener('keydown', e => { if(e.isComposing) return; const k = e.key, 명 = e.ctrlKey || e.metaKey; if(['PageUp', 'PageDown', 'Home', 'End'].includes(k)) 민 = true; const 숨 = document.activeElement && document.activeElement.matches && document.activeElement.matches('.표입력칸.숨음');
    if(k === 'Enter' || k === 'Tab' || 숨 && (k === 'Delete' || k === 'Backspace') || 명 && /^[zyd]$/i.test(k)){ if(e.isTrusted) 값적기(); if(k !== 'Tab') 누름(e); else 틀찾기(); } }, true);
  addEventListener('paste', e => { 값적기(); 누름(e); }, true);
  addEventListener('change', e => { const x = e.target; if(!x || !x.matches) return; if(x.matches('select,input[type=checkbox],input[type=radio]')) 누름(e); if(e.isTrusted && !x.matches('[type=checkbox],[type=radio]')){ const td = x.closest('tbody td'); if(td) 번쩍(td); } }, true);
  addEventListener('input', e => { const x = e.target; if(!e.isTrusted || !x || !x.matches) return; if(x.closest('tbody') || x.classList.contains('표입력칸')){ 친때 = 지금(); return; } if(x.matches('input:not([type=checkbox]):not([type=radio])')) 누름(e); }, true);   /* 표 밖 칸 = 찾기 */
  let 채운 = false;
  addEventListener('pointerdown', e => { const x = e.target; if(!x.closest) return; 채운 = !!x.closest('.표입력손,.표채움점,.터치손'); if(채운 || window.표입력 && window.표입력.지금 && window.표입력.지금() && window.표입력.지금().편집) 값적기(); 틀찾기();
    if(x.scrollHeight > x.clientHeight + 1 && e.offsetX > x.clientWidth) 민 = true;   /* 밀기 막대 */
    if(도는.size && x.closest('table,.tabulator,ul')) 멈춤 = true; }, true);
  const 이어감 = () => { if(멈춤) setTimeout(() => { 멈춤 = false; }, 30); };
  addEventListener('pointerup', e => { if(채운){ 채운 = false; 누름(e); } 이어감(); }, true); addEventListener('pointercancel', 이어감, true); addEventListener('dragend', 이어감, true); addEventListener('blur', e => { if(e.target === window) 이어감(); });
  const 밈 = () => { 민 = true; }; addEventListener('wheel', 밈, { capture:true, passive:true }); addEventListener('touchmove', 밈, { capture:true, passive:true });
  addEventListener('scroll', e => { if(e.isTrusted) 밀때 = 지금(); }, { capture:true, passive:true });
  new MutationObserver(목 => { 처음옴(목); if(!창안()) return; let 할 = false, 창 = [], 큰 = null; const 편것 = new Set();   /* hidden 이 풀린 것 = 스르르 */
    for(const m of 목){ const x = m.target; if(m.type === 'childList'){ const 큰표 = x.tagName === 'TBODY' ? x.parentElement : x.tagName === 'TABLE' ? x : m.addedNodes.length && m.addedNodes[0].tagName === 'TABLE' ? m.addedNodes[0] : null; if(큰표 && 큰표.rows.length >= 300) (큰 = 큰 || new Set()).add(큰표); if(x !== document.body && x !== document.head) 할 = 할 || !(x.closest && x.closest('.표입력목록')); if(m.addedNodes.length < 6 && !(x.closest && x.closest('tbody'))) for(const n of m.addedNodes) if(n.nodeType === 1 && n.isConnected) 창.push(n); }
      else if(m.attributeName === 'style' || m.attributeName === 'class'){ if(x.tagName === 'TR' && (m.attributeName === 'class' || !도는.has(x) && !미리들.has(x) && !방금.has(x))) 할 = true; }
      else { 할 = true; if(m.attributeName === 'hidden' && 블록 && !블록.참 && 블록.s.parentElement && (블록.s.parentElement.parentElement || x).contains(x)) 블록.참 = true;   /* 바로 곁의 것을 펴고 접는 단추 */
        if((m.attributeName === 'hidden' || m.attributeName === 'open') && !x.closest('table') && x.tagName !== 'DETAILS' && !창상.has(x)){ if(!x.hidden && 뜸(x)){ 창.push(x); 편것.add(x); } else if(x.hidden && 연꼴.has(x) && 지금() - 누른때 < 700) 닫힘(x); } } }
    if(큰) 미리(큰); if(할) 예약(); if(창.length && 지금() - 누른때 < 1500) 창.slice(0, 12).forEach(n => { if(!n.isConnected) return; if(뜬창(n)) 열림(n); else if(편것.has(n) && !n.contains(document.activeElement) && n.offsetHeight >= 20 && !위도는(n)) 나타남(n, .3); }); })
    .observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['hidden', 'open', 'data-찾기밖', 'data-표높이', 'style', 'class'] });
  const 몸시작 = () => { [...document.body.children].forEach(창붙임); new MutationObserver(목 => 목.forEach(m => m.addedNodes.forEach(창붙임))).observe(document.body, { childList:true }); };
  if(document.body) 몸시작(); else addEventListener('DOMContentLoaded', 몸시작);

  /* v4 줄·단추 위에 올리면 색이 스르르 (화면마다 정한 transition 이 있으면 그것이 이김) */
  const 색결 = document.createElement('style'); 색결.textContent = '@media(prefers-reduced-motion:no-preference){:where(tbody td,button,summary,nav a,.chip,.btn){transition:background-color .18s ease-out,color .18s ease-out,border-color .18s ease-out}}'; document.head.prepend(색결);

  /* ── 단추 눌림 — 가장자리를 눌러도 빗나가지 않게 한쪽 2px 까지만 작아짐 ── */
  let 눌림 = null;
  const 놓음 = () => { const 나 = 눌림; if(!나) return; 눌림 = null; const b = 나.b, a = 도는.get(나), 값 = a ? a.값 : 나.작; 끝(나); if(!b.isConnected){ return; } 도는.delete(나); const g = M.spring({ keyframes:[값, 1], visualDuration:.3, bounce:.2, restDelta:.001, restSpeed:.01 }); 도는.set(나, { g, t:0, 값, 속:0, 늦:0, 그:x => { b.style.scale = x.toFixed(4); }, 치움:() => { b.style.scale = 나.옛; 씻음(b); } }); if(!돎){ 앞 = 지금(); 돎 = requestAnimationFrame(틱); } };
  addEventListener('pointerdown', e => { if(e.button || 줄임.matches || !e.target.closest) return; const b = e.target.closest('button,a.btn,.btn,.chip,[role=button],[role=tab]');
    if(!b || b.disabled || b.closest('td.표입력칸,.칸끈,.표입력창') || b.classList.contains('칸끈')) return; 놓음();
    const r = b.getBoundingClientRect(); if(!r.width) return; const 나 = { b, 옛:b.style.scale, 작:Math.max(.94, 1 - 4 / Math.max(r.width, r.height)) }; for(const [k] of 도는) if(k.b === b){ 나.옛 = k.옛; 도는.delete(k); }
    눌림 = 나; const g = M.spring({ keyframes:[1, 나.작], visualDuration:.14, bounce:0, restDelta:.0005, restSpeed:.005 }); 도는.set(나, { g, t:0, 값:1, 속:0, 늦:0, 그:x => { b.style.scale = x.toFixed(4); }, 치움:() => {} }); if(!돎){ 앞 = 지금(); 돎 = requestAnimationFrame(틱); } }, true);
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, 놓음, true)); addEventListener('blur', e => { if(e.target === window) 놓음(); });   /* v3 앞 칸이 초점을 잃는 것까지 놓음으로 봐서 눌림이 안 보이던 것 */

  window.표움직임 = { 끝:모두끝, 도는:() => 도는.size, 판:4 };
})();
