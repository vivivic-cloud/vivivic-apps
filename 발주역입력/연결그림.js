/* 연결그림.js — 상품 · 단품 · 명세서 제품명 세 줄 그림의 자리와 움직임 (코티등록점검 · 수입관리 단품매칭). 표움직임.js 를 쓰는 화면은 `.그림` 에 id 와 data-움직임="없음" 을 줄 것(안 그러면 칸 자리를 지움). 시험 = node tools/연결그림시험.mjs

   자리 = 이어진 것끼리 한 덩어리로 두고, 줄마다 이웃 가운데로 가장 가깝게(안 겹치게) 놓기를 되풀이해 선 길이 합이 가장 짧은 것. 고르면 이어진 것이 고른 칸 옆으로 옴 */
(() => {
  const 줄들 = ['상', '단', '명'], 틈 = 4, 덩틈 = 16;
  /* 차례는 그대로, 안 겹치게, 바라는 자리(원)에서 가장 덜 벗어나게 */
  function 밀착(들){
    const 블 = []; let 앞 = 0;
    들.forEach((x, i) => { x.밀 = 앞; 앞 += x.h + 틈; let b = { 합:(x.원 - x.a - x.밀) * x.무, 무:x.무, 첫:i };
      while(블.length && 블.at(-1).합 / 블.at(-1).무 > b.합 / b.무){ const c = 블.pop(); b = { 합:b.합 + c.합, 무:b.무 + c.무, 첫:c.첫 }; } 블.push(b); });
    블.forEach((b, j) => { for(let i = b.첫; i < (블[j + 1] ? 블[j + 1].첫 : 들.length); i++) 들[i].y = b.합 / b.무 + 들[i].밀; });
  }
  const 점 = x => x.y + x.a, 길이 = 선 => 선.reduce((s, [a, b]) => s + Math.abs(점(a) - 점(b)), 0);
  /* 칸 = [{id, 줄, h 높이, a 선 닿는 높이}] · 선 = [[id, id]] · 고른 = id · 이은 = Set(id) → Map(id → y), 맨 위 0 */
  /* 묶 = [[id…]…] 위아래로 붙여 둘 칸들(차례대로) — 한 칸으로 놓은 뒤 나눔. 선 닿는 높이 = 고른 칸, 없으면 이어진 칸들 가운데 */
  function 자리(칸, 선, 고른, 이은, 묶 = []){
    if(묶.length){
      const 찾 = new Map(칸.map(c => [c.id, c])), 대 = new Map(), 밀 = new Map(), 큰 = new Map();
      for(const ids of 묶){ let h = 0; for(const id of ids){ 대.set(id, ids[0]); 밀.set(id, h); h += 찾.get(id).h; } const 진 = ids.filter(id => id === 고른), 볼 = 진.length ? 진 : ids.filter(id => 이은 && 이은.has(id)), 점들 = (볼.length ? 볼 : ids).map(id => 밀.get(id) + 찾.get(id).a); 큰.set(ids[0], { ...찾.get(ids[0]), h, a:점들.reduce((a, b) => a + b, 0) / 점들.length }); }
      const 큰이 = id => 대.get(id) || id, y = 자리(칸.filter(c => 큰이(c.id) === c.id).map(c => 큰.get(c.id) || c), 선.map(([a, b]) => [큰이(a), 큰이(b)]), 고른 && 큰이(고른), 이은 && new Set([...이은].map(큰이)));
      return new Map(칸.map(c => [c.id, y.get(큰이(c.id)) + (밀.get(c.id) || 0)]));
    }
    const 들 = 칸.map(c => ({ ...c, 무:1, 옆:[], 뿌:null })), 찾 = new Map(들.map(x => [x.id, x])), 끝 = x => { while(x.뿌) x = x.뿌; return x; }, 줄 = 선.map(s => s.map(id => 찾.get(id)));
    for(const [a, b] of 줄){ a.옆.push(b); b.옆.push(a); const p = 끝(a), q = 끝(b); if(p !== q){ if(들.indexOf(p) < 들.indexOf(q)) q.뿌 = p; else p.뿌 = q; } }
    const 덩 = new Map(); for(const x of 들){ const k = 끝(x); if(!덩.has(k)) 덩.set(k, []); 덩.get(k).push(x); }
    let 아래 = 0;
    for(const 속 of 덩.values()){
      const 열 = 줄들.map(j => 속.filter(x => x.줄 === j)), 내선 = 줄.filter(([a]) => 끝(a) === 끝(속[0])), 적 = () => 열.map(c => c.map(x => [x, x.y])); let 좋 = Infinity, 남;
      for(const c of 열){ c.forEach(x => { x.원 = 0; }); 밀착(c); }
      const 바람 = c => c.forEach(x => { if(x.옆.length) x.원 = x.옆.reduce((s, o) => s + 점(o), 0) / x.옆.length; }), 재 = () => { const l = 길이(내선); if(l < 좋 - .5){ 좋 = l; 남 = 적(); return true; } return false; }; 재();
      for(let i = 0; i < 16; i++) for(const j of i % 2 ? [2, 1, 0, 1] : [0, 1, 2, 1]){ const c = 열[j]; 바람(c); c.sort((a, b) => a.원 - b.원); 밀착(c); 재(); }
      const 되 = () => 열.forEach((c, j) => { c.splice(0, c.length, ...남[j].map(([x, y]) => { x.y = y; return x; })); }); 되();
      /* 이웃한 둘을 바꿔 더 짧아지면 바꿈 */
      if(내선.length < 400) for(let 번 = 0, 나 = true; 나 && 번 < 4; 번++){ 나 = false; for(const c of 열) for(let i = 1; i < c.length; i++){ 바람(c); [c[i - 1], c[i]] = [c[i], c[i - 1]]; 밀착(c); if(재()) 나 = true; else 되(); } }
      const 위 = Math.min(...속.map(x => x.y)); for(const x of 속) x.y += 아래 - 위; 아래 = Math.max(...속.map(x => x.y + x.h)) + 덩틈;
    }
    const 골 = 찾.get(고른);
    if(골){
      const 가 = 점(골), 놓 = (j, 원) => { const c = 들.filter(x => x.줄 === j), 진 = c.filter(x => 이은.has(x.id)); if(!진.length) return;
        for(const x of c) x.원 = 점(x); const 위 = c.filter(x => !이은.has(x.id) && x.원 < 가).sort((a, b) => a.원 - b.원), 밑 = c.filter(x => !이은.has(x.id) && x.원 >= 가).sort((a, b) => a.원 - b.원);
        const 앞 = new Map(진.map(x => [x, x.원])); 진.forEach(x => { x.원 = 원(x); x.무 = 1e4; }); 진.sort((a, b) => a.원 - b.원 || 앞.get(a) - 앞.get(b)); 밀착([...위, ...진, ...밑]); };
      놓('단', () => 가); for(const j of ['상', '명']) 놓(j, x => { if(x === 골) return 가; const o = x.옆.filter(o => 이은.has(o.id)); return o.length ? o.reduce((s, o) => s + 점(o), 0) / o.length : 가; });
    }
    const 위 = Math.min(...들.map(x => x.y)); return new Map(들.map(x => [x.id, x.y - 위]));
  }
  if(typeof module !== 'undefined'){ module.exports = { 자리, 밀착 }; return; }

  const 때 = 520, 부드 = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  let 앞 = { 이름:null, y:new Map(), 자료:null, 통:null }, 돌 = 0, 손 = false;
  for(const e of ['wheel', 'touchstart']) addEventListener(e, () => { 손 = true; }, { passive:true, capture:true });   /* 직접 스크롤하면 따라 스크롤하지 않음 */
  const 스통 = e => { for(let p = e.parentElement; p; p = p.parentElement) if(/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p; return document.scrollingElement; };
  const 아이 = e => e.dataset.칸, 칸들 = 판 => [...판.querySelectorAll('[data-칸]')];
  /* 통 안을 html 로 바꾸고 `.그림` 속 칸([data-칸=id])을 놓음. 자료 = {이름, 선:[[id, id, 진]], 고른, 이은:Set(id), 묶:[[id…]…] 붙여 둘 칸, 잡이: 제자리에 둘 칸 id} — 이름이 앞과 같으면 앞자리에서 미끄러져 옴 */
  function 그리기(통, html, 자료){
    const 옛판 = 통.querySelector('.그림'), 이음 = !!옛판 && 앞.이름 === 자료.이름, 옛y = 이음 ? 앞.y : new Map(), 옛칸 = 이음 && 자료.잡이 && 칸들(옛판).find(e => 아이(e) === 자료.잡이), 눈 = 옛칸 ? 옛칸.getBoundingClientRect().top : null, 옛스 = 옛판 && 스통(옛판), 옛위 = 옛스 ? 옛스.scrollTop : 0, 초점 = 이음 && 옛판.contains(document.activeElement) ? 아이(document.activeElement.closest('[data-칸]') || 옛판) : '';
    cancelAnimationFrame(돌); 통.innerHTML = html; 앞 = { 이름:자료.이름, y:옛y, 자료, 통 }; 지켜.disconnect(); 지켜.observe(통.querySelector('.그림'));
    놓기(이음 && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden, 눈, 옛위);
    if(초점) 칸들(통).find(e => 아이(e) === 초점)?.querySelector('button')?.focus({ preventScroll:true });
  }
  function 놓기(움직임, 눈, 옛위){
    const { 통, 자료, y:옛 } = 앞, 판 = 통.querySelector('.그림'), 폭 = 판.clientWidth; 앞.폭 = 폭; if(!폭) return;
    const 터 = 판.getBoundingClientRect(), 재 = new Map(칸들(판).map(e => { const r = e.getBoundingClientRect(), b = e.querySelector('[data-종]').getBoundingClientRect(), 가 = (b.top + b.bottom) / 2 - r.top;
      return [아이(e), { e, id:아이(e), 줄:e.dataset.줄, h:r.height, a:가, 왼:b.left - 터.left, 오:b.right - 터.left, 밑:b.bottom - r.top, 가지:[...e.querySelectorAll('[data-가지]')].map(l => { const q = l.getBoundingClientRect(); return (q.top + q.bottom) / 2 - r.top; }) }]; }));
    const 새 = 자리([...재.values()], 자료.선, 자료.고른, 자료.이은 || new Set(), 자료.묶), 높 = Math.max(0, ...[...재.values()].map(c => 새.get(c.id) + c.h));
    const svg = 판.querySelector('svg'); let 스 = null, 부터 = 0, 까지 = 0; 판.style.height = 높 + 'px';
    if(눈 !== null && 눈 !== undefined){ 스 = 스통(판); 까지 = Math.max(0, Math.min(스.scrollHeight - 스.clientHeight, (스.scrollTop = 옛위, 스.scrollTop) + 판.getBoundingClientRect().top + 새.get(자료.잡이) - 눈)); 부터 = 옛위; }
    else if(옛위){ 스 = 스통(판); 부터 = 까지 = 옛위; }   /* 자료가 새로 와 다시 그려도 보던 자리 */
    const 첫 = new Map([...새].map(([id, y]) => [id, 움직임 && 옛.has(id) ? 옛.get(id) : y]));
    const 칠 = t => {
      const y = new Map([...새].map(([id, b]) => [id, 첫.get(id) + (b - 첫.get(id)) * t])); 앞.y = y; let 진 = '', 흐 = '';
      for(const c of 재.values()) c.e.style.transform = `translateY(${y.get(c.id).toFixed(2)}px)`;
      for(const [p, q, 굵] of 자료.선){ const a = 재.get(p), b = 재.get(q), y1 = y.get(p) + a.a, y2 = y.get(q) + b.a, x1 = a.오, x2 = b.왼, m = (x1 + x2) / 2, r = Math.min(8, Math.abs(y2 - y1) / 2) * Math.sign(y2 - y1), n = v => v.toFixed(1);
        const d = a.줄 === '상' ? `M${n(x1)} ${n(y1)}H${n(m - Math.abs(r))}Q${n(m)} ${n(y1)} ${n(m)} ${n(y1 + r)}V${n(y2 - r)}Q${n(m)} ${n(y2)} ${n(m + Math.abs(r))} ${n(y2)}H${n(x2)}` : `M${n(x1)} ${n(y1)}C${n(m)} ${n(y1)} ${n(m)} ${n(y2)} ${n(x2)} ${n(y2)}`;
        if(굵) 진 += d; else 흐 += d; }
      for(const c of 재.values()) for(const g of c.가지) 진 += `M${c.왼 + 12} ${y.get(c.id) + c.밑}V${y.get(c.id) + g - 6}q0 6 6 6h4`;
      svg.innerHTML = `<path class="흐" d="${흐}"/><path d="${진}"/>`;
    };
    if(!움직임){ 칠(1); if(스) 스.scrollTop = 까지; return; }
    판.style.height = Math.max(높, ...[...첫].map(([id, y]) => y + 재.get(id).h)) + 'px'; if(스){ 스.scrollTop = 부터; const 모 = 스.scrollTop - 부터; if(모){ 부터 += 모; for(const [id, y] of 첫) if(옛.has(id)) 첫.set(id, y + 모); } }   /* 그림이 짧아져 덜 내려가면 그만큼 칸을 옮겨 시작 */
    칠(0); 손 = false; let 시 = 0;
    const 돌림 = 이제 => { 시 = 시 || 이제; const t = Math.min(1, (이제 - 시) / 때), k = 부드(t); 칠(k); if(스 && !손) 스.scrollTop = 부터 + (까지 - 부터) * k; if(t < 1) 돌 = requestAnimationFrame(돌림); else 판.style.height = 높 + 'px'; };
    돌 = requestAnimationFrame(돌림);
  }
  const 지켜 = new ResizeObserver(() => { const 판 = 앞.통 && 앞.통.querySelector('.그림'); if(판 && 판.clientWidth !== 앞.폭){ cancelAnimationFrame(돌); 놓기(false); } });
  document.fonts?.ready.then(() => { if(앞.통 && 앞.통.querySelector('.그림')){ cancelAnimationFrame(돌); 놓기(false); } });
  window.연결그림 = { 그리기 };
})();
