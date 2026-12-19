/* 칸말.js v1 (12-12) — 표 칸 마우스 글(title) = 바로 뜨는 말풍선
   사장님 「마우스올려도 -자동 이런 표기 안나타나」 · 「전부터 커서올리면 나오는표시 잘안됬었음」
   까닭: 브라우저 기본 말풍선은 ① 칸을 한 번 누르면 그 칸을 떠났다 올 때까지 다시 안 뜸(칸 고르기 = 누름) ② 1초 가까이 늦게 뜸
         ③ 칸을 다시 그리면(저장 뒤 칠) 사라지고 마우스를 움직여야 다시 셈 ④ 폰·태블릿엔 없음.
   이 파일: 표(table) 안 title 있는 요소에 마우스를 올리면 0.15초 뒤 그 title 글 그대로 띄움(새 글 없음) · 누름·글쇠·굴림 = 숨김, 움직이면 다시.
     올린 동안 기본 말풍선이 겹치지 않게 title 속성을 잠깐 떼어 두고, 그 칸의 title 읽기·쓰기(td.title · get/set/has/removeAttribute)는 맡아 둔 값으로 그대로 됨 → 떠나면 되돌림(쪽 코드 셈 그대로).
     칸이 다시 그려져 갈렸으면 같은 자리의 새 칸으로 이어감.
   폰·태블릿: 칸을 0.5초 누르고 있으면(10px 안 움직임) 같은 글 · 다음 누름에 숨김. 누름 막지 않음 → 고르기·목록·복사 띠 그대로.
   쓰는 법: <script src="칸말.js?v=2"></script> 한 줄(한 쪽에 한 번).
   v2 (12-19) 덧말: 쪽이 window.칸말덧 = { 곳:'CSS 고르개', 글:el => 글 } 를 두면 그 칸(title 없어도)에 마우스 = title 글 밑에 덧 글을 더 띄움(title 값·쪽 셈은 그대로). 안 두면 v1 그대로.
   v3 (12-19) 칸말덧.만 = true 면 그 칸 말풍선 = 덧 글만(title 글은 안 띄움 · title 값·쪽 셈은 그대로). */
(function(){
  if(window.칸말) return; window.칸말 = 1;
  const 꼴 = document.createElement('style');
  꼴.textContent = '.칸말{position:fixed;z-index:2147483000;max-width:440px;padding:3px 7px;background:#FFFFF0;color:#1A1A19;border:1px solid #A3A39F;border-radius:3px;box-shadow:0 2px 6px rgba(0,0,0,.18);font:12px/1.45 -apple-system,"Apple SD Gothic Neo",sans-serif;white-space:pre-wrap;word-break:break-all;pointer-events:none;display:none}';
  document.head.appendChild(꼴);
  const 풍 = document.createElement('div'); 풍.className = '칸말';
  const 붙임 = () => { if(!풍.isConnected) document.body.appendChild(풍); };
  if(document.body) 붙임(); else document.addEventListener('DOMContentLoaded', 붙임);

  const 원 = { get:Element.prototype.getAttribute, set:Element.prototype.setAttribute, rm:Element.prototype.removeAttribute, has:Element.prototype.hasAttribute };
  let 지금 = null, 값 = null, 틀 = 0, 지킴 = 0, x = 0, y = 0, 눌림 = false;
  const 덧곳 = t => { const h = window.칸말덧; return h && h.곳 && t && t.closest ? t.closest(h.곳) : null; };
  const 덧 = el => { const h = window.칸말덧, c = h && h.곳 && el && el.closest ? el.closest(h.곳) : null; if(!c) return ''; try{ return String(h.글(c) ?? '').trim(); }catch(e){ return ''; } };
  const 합글 = (el, n) => { const h = window.칸말덧, b = 덧(el); if(h && h.만 && el && el.closest && h.곳 && el.closest(h.곳)) return b; const a = String(n ?? '').trim(); return a && b ? n + '\n\n' + b : a ? n : b; };
  const 대상 = t => { if(지금 && t && 지금.contains(t)) return 지금; const a = t && t.closest ? t.closest('[title]') : null, b = 덧곳(t), el = a && (!b || b.contains(a)) ? a : b; return el && el !== 풍 && el.closest('table') ? el : null; };
  const 놓기 = (el, n) => { n = 합글(el, n); const tx = String(n ?? '').trim(); if(!tx){ 숨김(); return; }
    붙임(); 풍.textContent = n; 풍.style.display = 'block';
    const w = 풍.offsetWidth, h = 풍.offsetHeight, W = innerWidth, H = innerHeight;
    let l = x + 12, t = y + 18; if(l + w > W - 4) l = Math.max(4, W - w - 4); if(t + h > H - 4) t = Math.max(4, y - h - 10);
    풍.style.left = l + 'px'; 풍.style.top = t + 'px'; };
  function 숨김(){ clearTimeout(틀); 풍.style.display = 'none'; }
  function 잡기(el){   /* title 을 떼어 두고 그 칸 title 읽기·쓰기를 맡음 */
    지금 = el; 값 = 원.get.call(el, 'title'); 원.rm.call(el, 'title');
    Object.defineProperty(el, 'title', { configurable:true, get(){ return 값 ?? ''; }, set(v){ 값 = String(v); 새글(); } });
    el.getAttribute = function(n){ return String(n).toLowerCase() === 'title' ? 값 : 원.get.call(this, n); };
    el.setAttribute = function(n, v){ if(String(n).toLowerCase() === 'title'){ 값 = String(v); 새글(); } else 원.set.call(this, n, v); };
    el.removeAttribute = function(n){ if(String(n).toLowerCase() === 'title'){ 값 = null; 새글(); } else 원.rm.call(this, n); };
    el.hasAttribute = function(n){ return String(n).toLowerCase() === 'title' ? 값 != null : 원.has.call(this, n); };
    clearInterval(지킴); 지킴 = setInterval(갈림, 300); }
  function 풀기(){ const el = 지금; if(!el) return; 지금 = null; clearInterval(지킴);
    delete el.title; delete el.getAttribute; delete el.setAttribute; delete el.removeAttribute; delete el.hasAttribute;
    if(값 != null) 원.set.call(el, 'title', 값); 값 = null; 숨김(); }
  function 새글(){ if(풍.style.display === 'block'){ const n = 합글(지금, 값); if(!String(n).trim()) 숨김(); else 풍.textContent = n; } }
  function 보이기예약(){ clearTimeout(틀); 틀 = setTimeout(() => { if(지금 && !눌림) 놓기(지금, 값); }, 150); }
  function 들어감(el){ if(el === 지금) return; 풀기(); if(!el) return; 잡기(el); 보이기예약(); }
  function 갈림(){   /* 칸이 다시 그려져 갈렸으면 같은 자리 새 칸으로 */
    if(!지금 || 지금.isConnected) return; const 보임 = 풍.style.display === 'block'; 풀기();
    const el = 대상(document.elementFromPoint(x, y)); if(el){ 잡기(el); if(보임) 놓기(el, 값); } }
  document.addEventListener('pointerover', e => { if(e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; 들어감(대상(e.target)); }, true);
  document.addEventListener('pointermove', e => { if(e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY;
    if(지금 && !눌림 && 풍.style.display !== 'block') 보이기예약(); }, true);
  document.addEventListener('pointerout', e => { if(e.pointerType !== 'mouse' || !지금) return; const to = e.relatedTarget; if(to && 지금.contains(to)) return; 들어감(대상(to)); }, true);
  document.addEventListener('pointerdown', e => { if(e.pointerType === 'mouse'){ 눌림 = true; 숨김(); } }, true);
  addEventListener('pointerup', e => { if(e.pointerType === 'mouse') 눌림 = false; }, true);
  for(const n of ['keydown', 'wheel']) document.addEventListener(n, 숨김, { capture:true, passive:true });
  addEventListener('scroll', 숨김, { capture:true, passive:true });
  addEventListener('blur', () => { 숨김(); 풀기(); });

  /* 폰·태블릿 — 길게 누름 */
  let 길 = null;
  document.addEventListener('pointerdown', e => { if(e.pointerType === 'mouse') return; 숨김(); clearTimeout(길 && 길.t);
    const el = 대상(e.target); if(!el) { 길 = null; return; }
    길 = { el, x0:e.clientX, y0:e.clientY, t:setTimeout(() => { if(!길 || 길.el !== el) return; x = 길.x0; y = 길.y0 - 30; 놓기(el, el.getAttribute('title')); 길 = null; }, 500) }; }, true);
  document.addEventListener('pointermove', e => { if(!길 || e.pointerType === 'mouse') return; if(Math.abs(e.clientX - 길.x0) > 10 || Math.abs(e.clientY - 길.y0) > 10){ clearTimeout(길.t); 길 = null; } }, true);
  for(const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { if(길 && e.pointerType !== 'mouse'){ clearTimeout(길.t); 길 = null; } }, true);
})();
