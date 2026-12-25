/* 표움직임.js v2 (12-25: 표기능.js 찾기로 가려진 줄은 안 셈) — 모든 표의 움직임을 외부 소스 Motion 15.0.3(MIT) 원본(motion/motion.js, 고치지 않음)의 스프링으로.
   사장님 「…사용성의 느낌을 좀 부드럽게」 · 「일단 현재 목록표의 문제점 부터 점검 수정하고 이 모션을 적용하자」. 빠르기 = 「부드럽게」(시간 .36 · 튕김 없음).
   하는 일: 누른 뒤(정렬·펼치기·고르기·지우기) 표가 다시 그려지면 같은 줄은 옛 자리에서 새 자리로 미끄러지고, 새 줄은 스르르 나타남 · 새로 열린 표·details 도 나타남 · 단추는 누르면 살짝 작아짐.
   표 코드는 안 바꿈: 누르는 순간 화면에 보이는 줄 자리만 적어 두고, 다시 그려진 다음 화면에서 견줌. 자료가 저절로 들어온 때(누름 없음)는 안 움직임.
   안 움직이는 때: 칸에 치는 중·표입력으로 칸을 고른 중·칸 넓이 끄는 중·받는 중 · 기기 「움직임 줄이기」 · Motion 을 못 읽음.
   안 움직이는 표: 합친 칸(tbody rowspan) · Tabulator(줄 자리를 스스로 정함) · data-움직임="없음".
   ⚠ style(transform·opacity)만 잠깐 쓰고 끝나면 지움 — class·data 를 붙이거나 줄 사본을 넣지 말 것(칸넓이·표입력이 class 와 줄 차례를 봄). */
(function(){
  if(window.표움직임) return;
  const M = window.Motion; if(!M || !M.animate || !M.motionValue) return;
  const 줄임 = matchMedia('(prefers-reduced-motion:reduce)'), 뒤 = 1200, 많음 = 60, 멀리 = 120;
  const 스프링 = (초, 더) => Object.assign({ type:'spring', visualDuration:초, bounce:0 }, 더);
  let 누른때 = -1e9, 적음 = new Map(), 틀 = 0, 도는 = new Map();   /* 적음: 표 이름 → {줄: 열쇠 → 자리, 수} · 도는: tr → 끝내기 */

  /* ── 표와 줄의 이름 ── */
  const 뺄표 = t => t.dataset.움직임 === '없음' || t.closest('.tabulator,[data-움직임="없음"]') || !t.tBodies[0];
  const 머리 = t => [...(t.tHead ? t.tHead.querySelectorAll('th') : [])].map(h => h.dataset.k || h.textContent.replace(/[\d\s▴▾▲▼↕]/g, '')).join('|');
  function 표들(){ const 셈 = new Map(), 답 = [];
    document.querySelectorAll('table').forEach(t => { if(뺄표(t)) return; const h = 머리(t), n = 셈.get(h) || 0; 셈.set(h, n + 1); 답.push([h + '#' + n, t]); });
    return 답; }
  const 칸글 = td => td.querySelector('select') ? '' : td.textContent.replace(/[▸▾▴▲▼\s]/g, '');
  function 줄이름(tr){ const d = tr.dataset; if(d.줄행 != null || d.행 != null || d.key || d.원) return [d.줄행, d.p, d.행, d.key, d.원].join('·');
    let s = d.p || ''; for(let i = 0; i < tr.cells.length && i < 6; i++) s += '|' + 칸글(tr.cells[i]); return s; }
  /* 화면에 보이는 줄만 — 표가 길어도 처음 보이는 줄을 반씩 나눠 찾음 */
  function 보이는줄(t){ const 상 = t.closest('.tw,.표통') || t.parentElement, a = 상.getBoundingClientRect(), 위 = Math.max(0, a.top), 아래 = Math.min(innerHeight, a.bottom);
    if(!t.getClientRects().length || 아래 <= 위) return [];
    const 줄 = [...t.tBodies].flatMap(b => [...b.rows]).filter(r => !r.hidden && r.dataset.찾기밖 == null), 답 = [];
    let 가 = 0, 나 = 줄.length; while(가 < 나){ const m = (가 + 나) >> 1; if(줄[m].getBoundingClientRect().bottom <= 위) 가 = m + 1; else 나 = m; }
    for(; 가 < 줄.length && 답.length < 많음; 가++){ const r = 줄[가].getBoundingClientRect(); if(r.top >= 아래) break; if(r.height) 답.push([줄[가], r]); }
    return 답; }
  /* 줄 = 보이는 줄의 열쇠 → 자리 · 차례 = 모든 줄의 차례(500줄까지, 화면 밖에서 들어오는 줄의 방향) */
  function 재기(t){ const 줄 = new Map(), 셈 = new Map(), 이름 = new Map(), 차례 = new Map(), 위 = t.getBoundingClientRect().top, 보임 = 보이는줄(t);
    const 다 = [...t.tBodies].flatMap(b => [...b.rows]), 볼 = 다.length <= 500 ? 다 : 보임.map(x => x[0]);
    볼.forEach((tr, i) => { const k0 = 줄이름(tr), n = 셈.get(k0) || 0; 셈.set(k0, n + 1); 이름.set(tr, k0 + '#' + n); if(볼 === 다 && !tr.hidden && tr.dataset.찾기밖 == null) 차례.set(k0 + '#' + n, i); });
    let 첫 = null; 보임.forEach(([tr, r]) => { const k = 이름.get(tr); if(첫 == null) 첫 = 차례.get(k); 줄.set(k, { tr, y:r.top - 위 }); });
    줄.차례 = 차례; 줄.첫 = 첫 || 0; return 줄; }

  /* ── 움직임 ── */
  function 끝(tr){ const f = 도는.get(tr); if(f) f(); }
  const 모두끝 = () => [...도는.keys()].forEach(끝);
  function 옮김(tr, 부터, 속도){ 끝(tr); const v = M.motionValue(부터); let 판 = null;
    const 그림 = y => { tr.style.transform = Math.abs(y) < .1 ? '' : 'translateY(' + y + 'px)'; }; 그림(부터); v.on('change', 그림);
    const 다 = () => { if(도는.get(tr) !== 다) return; 도는.delete(tr); if(판) 판.stop(); v.destroy(); tr.style.transform = ''; };
    다.v = v; 도는.set(tr, 다); 판 = M.animate(v, 0, 스프링(.36, { velocity:속도 || 0 })); 판.then(다); }
  function 나타남(e, 초, 늦춤){ if(도는.has(e)) return; const 옛 = e.style.opacity, v = M.motionValue(0); let 판 = null; e.style.opacity = 0; v.on('change', x => { e.style.opacity = x; });
    const 다 = () => { if(도는.get(e) !== 다) return; 도는.delete(e); if(판) 판.stop(); v.destroy(); e.style.opacity = 옛; };
    도는.set(e, 다); 판 = M.animate(v, 1, 스프링(초, { delay:늦춤 || 0 })); 판.then(다); }

  const 바쁨 = () => { const c = document.body.classList; if(줄임.matches || c.contains('칸끄는중') || c.contains('받는중')) return true;
    const p = window.표입력 && 표입력.지금 && 표입력.지금(); if(p) return true;
    const a = document.activeElement; return !!(a && a.matches && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea,select,[contenteditable=true]') && a.closest('table')); };
  function 적기(){ 적음 = new Map(); if(줄임.matches) return; const 속 = new Map(); 도는.forEach((f, tr) => { if(f.v) 속.set(tr, f.v.getVelocity()); });
    표들().forEach(([이름, t]) => { const 줄 = 재기(t); 줄.forEach(x => { x.속 = 속.get(x.tr) || 0; delete x.tr; }); 적음.set(이름, { 줄, t, 보임:줄.size > 0 || t.getClientRects().length > 0 }); }); }
  function 견주기(){ 틀 = 0; if(performance.now() - 누른때 > 뒤 || 바쁨()) return;
    const 옛 = 적음;
    /* 도는 중 또 그려짐 → 지금 보이는 자리와 속도에서 이어 감 */
    표들().forEach(([이름, t]) => { const a = 옛.get(이름);
      if(!a || !a.보임){ if(t.getClientRects().length && !t.closest('td')) 나타남(t, .3); if(t.getClientRects().length) 옛.set(이름, { 줄:새자리(t), t, 보임:true }); return; }
      if([...t.tBodies].some(b => b.querySelector('td[rowspan]:not([rowspan="1"])'))) return;
      const 움 = new Map(); 보이는줄(t).forEach(([tr]) => { const f = 도는.get(tr); if(f && f.v) 움.set(tr, f.v.get()); });
      const 새 = 재기(t); let 같음 = 0; 새.forEach((x, k) => { x.y -= 움.get(x.tr) || 0; if(a.줄.has(k) || a.줄.차례.has(k)) 같음++; });
      if(!같음){ if(새.size && a.줄.size) [...t.tBodies].forEach(b => 나타남(b, .28)); }
      else { let n = 0; 새.forEach((x, k) => { const o = a.줄.get(k);
        if(o){ const d = o.y - x.y; const m = 움.get(x.tr); if(m == null ? Math.abs(d) > 1 : Math.abs(d - m) > 2) 옮김(x.tr, d, o.속); }
        else if(a.줄.차례.has(k)) 옮김(x.tr, a.줄.차례.get(k) < a.줄.첫 ? -멀리 : 멀리);   /* 화면 밖에 있던 줄 = 있던 쪽에서 */
        else 나타남(x.tr, .3, Math.min(n++, 10) * .012); }); }
      const 다음 = new Map(); 새.forEach((x, k) => 다음.set(k, { y:x.y, tr:x.tr })); 다음.차례 = 새.차례; 다음.첫 = 새.첫; 옛.set(이름, { 줄:다음, t, 보임:true }); }); 
    /* 다음 다시 그리기를 위해 지금 보이는 자리로 고쳐 둠 */
    이어적기(); }
  const 새자리 = t => { const m = 재기(t); m.forEach(x => { x.속 = 0; }); return m; };
  let 이음 = 0;
  function 이어적기(){ if(이음) return; const 돎 = () => { 이음 = 0; if(!도는.size || performance.now() - 누른때 > 뒤) return;
      적음.forEach(a => a.줄.forEach(x => { if(!x.tr) return; const f = 도는.get(x.tr); x.기 = x.기 == null ? x.y : x.기; x.y = x.기 + (f && f.v ? f.v.get() : 0); x.속 = f && f.v ? f.v.getVelocity() : 0; })); 이음 = requestAnimationFrame(돎); };
    이음 = requestAnimationFrame(돎); }

  /* ── 언제 ── */
  const 누름 = e => { if(!e.isTrusted) return; 적기(); 누른때 = performance.now(); };
  addEventListener('click', 누름, true);
  addEventListener('keydown', e => { if(e.key === 'Enter' && !e.isComposing) 누름(e); }, true);
  addEventListener('change', e => { if(e.target && e.target.matches && e.target.matches('select,input[type=checkbox],input[type=radio]')) 누름(e); }, true);
  addEventListener('pointerdown', e => { if(도는.size && window.표입력 && e.target.closest && e.target.closest('.표통')) 모두끝(); }, true);   /* 표입력 칸 = 자리를 바로 재므로 제자리로 */
  new MutationObserver(() => { if(!틀 && performance.now() - 누른때 < 뒤) 틀 = requestAnimationFrame(견주기); })
    .observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['hidden'] });
  addEventListener('toggle', e => { const d = e.target; if(!(d instanceof HTMLDetailsElement) || !d.open || 줄임.matches || performance.now() - 누른때 > 뒤) return;
    [...d.children].forEach(c => { if(c.tagName !== 'SUMMARY') 나타남(c, .32); }); }, true);

  /* ── 단추 눌림 — 가장자리를 눌러도 빗나가지 않게 한쪽 2px 까지만 작아짐 ── */
  let 눌림 = null;
  const 놓음 = () => { const 나 = 눌림; if(!나) return; 눌림 = null; M.animate(나.v, 1, 스프링(.3, { bounce:.2 })).then(() => { if(!눌림 || 눌림.b !== 나.b){ 나.b.style.scale = 나.옛; } 나.v.destroy(); }); };
  addEventListener('pointerdown', e => { if(e.button || 줄임.matches || !e.target.closest) return; const b = e.target.closest('button,a.btn,.btn,.chip,[role=button]');
    if(!b || b.disabled || b.closest('td.표입력칸,.칸끈,.표입력창') || b.classList.contains('칸끈')) return; 놓음();
    const r = b.getBoundingClientRect(); if(!r.width) return; const v = M.motionValue(1), 옛 = b.style.scale; v.on('change', x => { b.style.scale = x; });
    눌림 = { b, v, 옛 }; M.animate(v, Math.max(.94, 1 - 4 / Math.max(r.width, r.height)), 스프링(.14)); }, true);
  ['pointerup', 'pointercancel', 'blur'].forEach(t => addEventListener(t, 놓음, true));

  window.표움직임 = { 끝:모두끝, 도는:() => 도는.size };
})();
