/* 고르기창.js v1 (12-27) — 로앤 · 이룸산업 · 재단 명세의 고르기 목록이 지금 보던 줄을 덮지 않게 놓는 자리 셈 + 제품명 옆 「+」 단품 찾기 창.
   사장님 12-27(그대로): 「로앤이룸에이엠티 명세서에 단품추가 칸을 긴 바형태가 아닌 원제품명 옆에+ 버튼을 두고 이것으로 검색선택이 가능하게 해주고 모든 선택목록이 현재 검색중인 내용을 가리지 않도록 나타나게 해줘」
   고르기창.놓기(창, 앵커, 처음) — 창 = position:fixed 인 목록(찾기 칸이 있으면 그 안) · 앵커 = 누른 단추 · 처음 = 막 열었을 때만 true(표를 밀어 자리를 만듦).
     그 줄(합친 칸이면 덮는 줄까지)의 아래 → 모자라면 표를 밀어 아래 자리를 만들고 → 그래도 모자라면 줄 위. 위로 연 창은 높이를 붙박아 글을 치는 동안 찾기 칸이 안 움직임.
     줄이 화면보다 커서 위·아래 다 좁으면 줄 윗부분(제품명 · 품목명 · 사이즈 첫 글)과 누른 단추만 피함. 앵커가 사라졌으면(표를 다시 그림) 있던 자리 그대로.
     쓰는 곳: 아래 단품 창 · 부속명통일.js(부속명) · 표입력.js 고르기 창(합판코드) — 이 파일이 없는 쪽은 전 자리 셈 그대로.
   고르기창.단품({ 그림:input => 목록 글, 고름:(input, 번호), 처음:p => ({ 글, 처음 }), 본:() => 지금 표 이름, 닫힘:() => … })
     → { 단추(p, 업들, 사들), 다시(), 닫기(), 이음(), 검색중() } — 창은 표 밖(body)에 하나. input.dataset = p(제품명) · u(업체) · s(사이즈) · 처음 · 친.
     표를 다시 그려도(다른 창 저장 · 보이는줄.js) 창과 치던 글이 그대로 — 쪽은 표를 그린 뒤 이음() 을 부름(다른 달·누계로 바뀌었으면 닫힘). */
(function(){
  if(window.고르기창) return;
  const 틈 = 8, 가 = 4, 넉넉 = 220, 최소 = 120;
  const 글 = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  const 보틀 = () => { const v = window.visualViewport; return v ? { 위:v.offsetTop, 끝:v.offsetTop + v.height } : { 위:0, 끝:innerHeight }; };   /* 폰 자판 위까지 */
  const 머끝 = 통 => { const 머 = 통 && 통.querySelector('thead tr:last-child th'); return 머 ? 머.getBoundingClientRect().bottom : 통 ? 통.getBoundingClientRect().top : 0; };
  /* 피할 자리 {위, 끝} — 다 = 줄 전체, 아니면 윗부분 + 누른 단추 */
  function 피할(앵커, 다){
    const tr = 앵커.closest('tr'), a = 앵커.getBoundingClientRect(); if(!tr) return { 위:a.top, 끝:a.bottom };
    const r = tr.getBoundingClientRect(), td = 앵커.closest('td').getBoundingClientRect();
    return { 위:Math.min(r.top, a.top), 끝:다 ? Math.max(r.bottom, td.bottom) : Math.max(Math.min(r.top + 24, r.bottom), a.bottom) }; }
  const 상태 = new WeakMap();   /* 창 → { 쪽:'아래'|'위', 높 } */
  function 놓기(창, 앵커, 처음){
    if(!앵커 || !앵커.isConnected) return;
    const { 위:화위, 끝:화끝 } = 보틀(), 통 = 앵커.closest('.표통'), 민 = [창, ...창.children].map(x => [x, x.scrollTop]);   /* 높이를 재는 동안 목록 민 자리가 풀림 → 되돌림 */
    창.style.height = ''; 창.style.maxHeight = 'none'; const 바람 = Math.min(360, 창.scrollHeight + 2), 폭 = 창.offsetWidth;
    const 잼 = 다 => { const p = 피할(앵커, 다), 끝 = Math.min(Math.max(p.끝, 통 ? Math.min(머끝(통), 화끝) : 화위), 화끝), 위 = Math.max(화위, Math.min(p.위, 화끝));   /* 줄이 화면 밖으로 밀렸으면 화면 끝 */
      return { 위, 끝, 아래칸:화끝 - 가 - 틈 - 끝, 윗칸:위 - 틈 - 화위 - 가 }; };
    let z = 잼(true), 옛 = 처음 ? null : 상태.get(창);
    if(처음) for(const 상 of [통, document.querySelector('.wrap')]){   /* 아래가 모자라면 줄을 머리 밑까지만 올림 */
      const 모 = Math.min(바람, 넉넉) - z.아래칸; if(!상 || 모 <= 0) continue;
      const 줄위 = 피할(앵커, true).위, 갈 = 줄위 - (상 === 통 ? 머끝(통) : 화위 + 가); if(갈 > 0){ 상.scrollTop += Math.ceil(Math.min(모, 갈)); z = 잼(true); } }
    if(Math.max(z.아래칸, z.윗칸) < Math.min(바람, 최소)) z = 잼(false);
    let 쪽 = 옛 ? 옛.쪽 : z.아래칸 >= Math.min(바람, 넉넉) || z.아래칸 >= z.윗칸 ? '아래' : '위';
    if(옛){ const 칸 = 쪽 === '아래' ? z.아래칸 : z.윗칸, 딴 = 쪽 === '아래' ? z.윗칸 : z.아래칸; if(칸 < Math.min(바람, 최소) && 딴 > 칸) 쪽 = 쪽 === '아래' ? '위' : '아래'; }
    const 칸 = Math.max(60, 쪽 === '아래' ? z.아래칸 : z.윗칸);
    let 높 = Math.min(바람, 칸);
    if(쪽 === '위'){ if(옛 && 옛.쪽 === '위') 높 = Math.min(칸, Math.max(높, 옛.높)); 창.style.height = 높 + 'px'; }
    상태.set(창, { 쪽, 높 });
    const y = 쪽 === '아래' ? Math.min(z.끝 + 틈, 화끝 - 가 - 높) : z.위 - 틈 - 높, a = 앵커.getBoundingClientRect();
    Object.assign(창.style, { maxHeight:칸 + 'px', top:Math.max(화위 + 가, y) + 'px', left:Math.max(가, Math.min(a.left, innerWidth - 폭 - 가)) + 'px' });
    for(const [x, t] of 민) if(x.scrollTop !== t) x.scrollTop = t;
  }

  const st = document.createElement('style');
  st.textContent = `
.단더{position:sticky;right:2px;display:inline-block;width:18px;height:18px;margin:0 0 0 6px;padding:0;font:700 14px/15px -apple-system,sans-serif;text-align:center;vertical-align:middle;color:var(--vg-ink);background:var(--vg-bg);border:1px solid #C7C7C3;border-radius:4px;cursor:pointer;-webkit-appearance:none}
table.dpr-t.칸고정>tbody>tr>td.pc,table.dpr-t.고정>tbody>tr>td.pc{text-overflow:clip}   /* 칸을 좁혀도 + 가 「…」 에 안 숨음 */
.단더::before{content:"+"}
.단더::after{content:"";position:absolute;inset:-4px -6px}
.단더:hover,.단더.켜짐{color:#fff;background:var(--vg-ink);border-color:var(--vg-ink)}
.단창{position:fixed;z-index:50;display:flex;flex-direction:column;width:min(380px,calc(100vw - 16px));overflow:hidden;background:var(--vg-bg);border:1px solid #C7C7C3;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.단창 input{flex:none;display:block;width:100%;height:28px;padding:1px 8px;font:inherit;font-size:12px;color:var(--vg-body);background:var(--vg-bg);border:0;border-bottom:1px solid #C7C7C3;border-radius:0;outline:none;-webkit-appearance:none}
.단창 .vpd{position:static;flex:1 1 auto;min-height:0;border:0;border-radius:0;box-shadow:none}
@media (pointer:coarse){.단더{width:24px;height:24px;line-height:21px;font-size:17px}.단더::after{inset:-8px -8px}.단창 .vpd div[data-i]{padding:9px 8px}}
@media (max-width:600px){.단창 input{font-size:16px;height:36px}}`;
  document.head.appendChild(st);

  function 단품(o){
    let 창 = null, 칸 = null, 목 = null, 앵 = null, 줄열 = '', 연본 = '';
    const 검색중 = () => !!칸 && document.activeElement === 칸;
    const 열쇠 = b => { const tr = b.closest('tr'); return (tr && tr.dataset.key) || ''; };
    const 같은 = b => b.dataset.p === 칸.dataset.p;
    function 앵커(){ if(앵 && 앵.isConnected) return 앵;   /* 줄을 다시 그렸으면 같은 줄 → 같은 제품명 단추 */
      const 들 = [...document.querySelectorAll('#속 .단더')].filter(같은); 앵 = 들.find(b => 열쇠(b) === 줄열) || (줄열 ? null : 들[0]) || null; return 앵; }
    function 자리(처음){ if(!창) return; const b = 앵커(); document.querySelectorAll('.단더.켜짐').forEach(x => { if(x !== b) x.classList.remove('켜짐'); }); if(b){ b.classList.add('켜짐'); 놓기(창, b, 처음); } }
    function 다시(처음){ if(!창) return; const 밀 = 목.scrollTop; 목.innerHTML = o.그림(칸); 목.scrollTop = 처음 ? 0 : 밀; 자리(처음 === true); }
    let 본자 = '';   /* 줄이 움직이거나(밀기 · 창 크기 · 줄 움직임 표움직임.js) 커지면(단품이 늘어남) 따라감 — 열려 있는 동안만 */
    function 따라감(){ if(!창) return; const b = 앵커(); if(b){ const r = b.getBoundingClientRect(), p = 피할(b, true), k = [r.left, p.위, p.끝, innerWidth, 보틀().끝].map(Math.round).join(); if(k !== 본자){ 본자 = k; 자리(); } } requestAnimationFrame(따라감); }
    function 닫기(){ if(!창) return; const c = 창; 창 = 칸 = 목 = 앵 = null; c.remove(); document.querySelectorAll('.단더.켜짐').forEach(x => x.classList.remove('켜짐')); o.닫힘(); }
    function 열기(b){
      if(!창){
        창 = document.createElement('div'); 창.className = '단창';
        창.innerHTML = '<input type="search" placeholder="단품 검색" aria-label="단품 검색" autocomplete="off" spellcheck="false" enterkeyhint="search"><div class="vpd"></div>';
        [칸, 목] = 창.children; const 내 = 칸;
        목.addEventListener('pointerdown', e => e.preventDefault()); 목.addEventListener('mousedown', e => e.preventDefault());   /* 찾기 칸 초점 그대로 */
        목.addEventListener('click', e => { const d = e.target.closest('div[data-i]'); if(!d || !칸) return; o.고름(칸, d.dataset.i); 다시(); });
        칸.addEventListener('input', () => { 칸.dataset.친 = '1'; 다시(); 목.scrollTop = 0; });
        칸.addEventListener('keydown', e => { if(e.isComposing) return;
          if(e.key === 'Escape'){ e.preventDefault(); 닫기(); }
          else if(e.key === 'Enter' && 칸.value.trim() && 목.querySelector('[data-i="0"]')){ e.preventDefault(); o.고름(칸, 0); 다시(); } });
        칸.addEventListener('focusout', () => setTimeout(() => { if(칸 === 내 && document.activeElement !== 내) 닫기(); }, 0));
        document.body.appendChild(창); requestAnimationFrame(따라감);
      }
      앵 = b; 줄열 = 열쇠(b); 연본 = o.본(); 상태.delete(창);
      const z = o.처음(b.dataset.p); delete 칸.dataset.친; delete 칸.dataset.처음; Object.assign(칸.dataset, { p:b.dataset.p, u:b.dataset.u || '', s:b.dataset.s || '' }); if(z.처음) 칸.dataset.처음 = '1';
      칸.value = z.글; 칸.focus({ preventScroll:true }); 칸.select(); 다시(true);
    }
    document.addEventListener('mousedown', e => { if(e.target.closest && e.target.closest('.단더')) e.preventDefault(); });   /* 다시 누름 = 닫음(초점을 먼저 잃지 않게) */
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.단더'); if(b){ if(창 && 앵커() === b) 닫기(); else 열기(b); return; }
      if(창 && e.target.isConnected && !창.contains(e.target)) 닫기(); });
    if(window.visualViewport) visualViewport.addEventListener('resize', () => 자리(true));   /* 자판이 올라오면 자리를 다시 만듦 */
    return { 검색중, 닫기, 다시:() => 다시(),
      단추:(p, 업들, 사들) => `<button type="button" class="단더" data-p="${글(p)}" data-u="${글((업들 || []).join('|'))}"${사들 ? ` data-s="${글(사들.join('|'))}"` : ''} title="단품 추가" aria-label="단품 추가"></button>`,
      이음(){ if(!창) return; if(연본 !== o.본()) 닫기(); else requestAnimationFrame(() => 다시()); } };
  }
  window.고르기창 = { 놓기, 단품 };
})();
