/* 누계묶음.js v2 (12-27) — v2: 단품이나 메모만 다른 줄도 합침(누계에 같은 줄이 두 번 나오면 안 됨). 단품이 서로 다르면 단다름 = true → 쪽이 원래 제품명마다 단품을 따로 보임(단품칸들) · 메모는 다른 것마다 칸 하나(메모들).
   누계묶음.js v1 (12-27) — 로앤·이룸산업·재단 누계에서 같은 줄을 한 줄로. 사장님 「로앤이룸 명세서에서온 신규 제품들 같은데 명세서 이름과 부속명이 동일한데 왜 누계에서 계속 반복적으로 나오지? 누계는 중복없는거잖아」
   전: 누계 = 제품명·품목명 글자가 똑같은 줄만 한 줄 → 「플레인600책장」/「플레인 600책장」, 「가와」/「가와LR」 이 따로 나옴(달·단가로는 안 나뉨).
   합치는 줄(제품명은 띄어쓰기만 다른 것까지): ① 품목명도 띄어쓰기·영어 풀이(「지판(bottom)」)만 다름 ② 품목명 글자는 달라도 사이즈(±2mm)와 사람이 정한(또는 따른) 부속명이 같음 · 자동 부속명이면 품목명이 L/R 표시만 다를 때.
   안 합치는 줄: 같은 사이즈의 부속명이 서로 다름(상판·지판). 한쪽만 빈칸이면 합침.
   화면만 — 명세·저장 값 그대로, 수량·금액은 더하고 사이즈·규격·단가·업체는 모두 모음. 단품·부속명·합판을 고르면 묶인 줄 모두에 씀.
   쓰는 법: 누계묶음.묶기(줄들, { 사들:g => [사정…], 이름:(g, 사) => {글, 찬, 손}|null, 단:p => [코드…], 품같음:true=품목명 글자까지 같을 때만 })
     → 줄들(합친 줄 = {…, 원들:[원래 줄…], 원:Map(사 → [[제품명, 품목명]…])}, 하나뿐인 줄은 그대로). 대표 이름 = 단품이 있는 줄 → 줄 수 많은 줄. */
(function(){
  const 제열 = p => String(p ?? '').normalize('NFC').replace(/\s+/g, '').toLowerCase();
  const 품열 = m => 제열(String(m ?? '').replace(/\([A-Za-z]{3,}\)/g, ''));
  const 쪽뺌 = m => 품열(m).replace(/[\/()]/g, '').replace(/lr+$/, '');
  const 두수 = s => { const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
  const 같은사 = (a, b) => { if(a === b) return true; const x = 두수(a), y = 두수(b); return !!x && !!y && Math.max(Math.abs(x[0]-y[0]), Math.abs(x[1]-y[1])) <= 2; };
  const 더하기 = (a, b) => { for(const [k, v] of b) a.set(k, v instanceof Map ? 더하기(a.get(k) || new Map(), v) : typeof v === 'number' ? (a.get(k) || 0) + v : a.has(k) ? a.get(k) : v); return a; };
  function 합침(들, o){
    const 수 = g => [...g.사.values()].reduce((a, x) => a + x, 0);
    const 대 = [...들].sort((a, b) => (o.단(b.p).length > 0) - (o.단(a.p).length > 0) || 수(b) - 수(a))[0], 차 = [대, ...들.filter(g => g !== 대)], 새 = { ...대, 원들:차, 원:new Map() };
    const 단다름 = new Set(들.map(g => [...o.단(g.p)].sort().join('|')).filter(Boolean)).size > 1;
    for(const k of new Set(들.flatMap(g => Object.keys(g)))){ const 값 = 차.map(g => g[k]).filter(v => v != null), v = 값[0];
      if(v instanceof Map) 새[k] = 값.reduce(더하기, new Map());
      else if(Array.isArray(v)) 새[k] = v.map((_, i) => 값.reduce((a, x) => a + x[i], 0));
      else if(typeof v === 'number') 새[k] = 값.reduce((a, x) => a + x, 0);
      else if(typeof v === 'boolean') 새[k] = 값.some(Boolean); }
    for(const g of 차) for(const s of o.사들(g)) (새.원.get(s) || 새.원.set(s, []).get(s)).push([g.p, g.품]);
    새.단다름 = 단다름; return 새;
  }
  /* 합친 줄의 단품 칸 — 단품이 다르면 원래 제품명마다 따로(고른 단품은 그 제품명에만 들어감) · 칸(p) = 쪽의 단품칸 */
  const 글 = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  const 제들 = g => [...new Set((g.원들 || [g]).map(x => x.p))];
  const 단품칸들 = (g, 칸) => !g.단다름 ? 칸(g.p) : `<div style="color:#B25E00;font-size:10.5px;font-weight:700" title="${글('띄어쓰기만 다른 제품명에 단품이 다르게 연결되어 있음\n' + 제들(g).join('\n'))}">단품 다름</div>` + 제들(g).map(p => `<div style="display:inline-block;color:var(--vg-muted);font-size:10.5px;margin-top:3px" title="여기서 고른 단품은 이 제품명에만 들어감">「${글(p)}」</div>` + 칸(p)).join('');
  /* 단품을 고르면 같이 들어갈 제품명 — 단품이 다른 묶음은 빼고 */
  function 묶제(들){ const o = new Map(); for(const g of 들) if(g.원들 && !g.단다름) for(const x of 제들(g)) for(const y of 제들(g)) if(x !== y) (o.get(x) || o.set(x, new Set()).get(x)).add(y);
    for(const g of 들) if(g.단다름) for(const p of 제들(g)) o.delete(p); return o; }
  function 묶기(줄들, o){
    const 제 = new Map(); for(const g of 줄들){ const k = 제열(g.p); (제.get(k) || 제.set(k, []).get(k)).push(g); }
    const 답 = [];
    for(const 들 of 제.values()){
      if(들.length < 2){ 답.push(...들); continue; }
      const 정 = new Map(들.map(g => [g, { 품:품열(g.품), 쪽:쪽뺌(g.품), 사:o.사들(g).map(s => [s, o.이름 ? o.이름(g, s) : null]) }]));
      const 갈림 = (a, b) => a.사.some(([s, x]) => b.사.some(([t, y]) => s === t && x && y && x.찬 && y.찬 && x.글 !== y.글));
      const 같음 = (a, b) => a.품 === b.품 || a.사.some(([s, x]) => b.사.some(([t, y]) => s && 같은사(s, t) && x && y && x.찬 && y.찬 && x.글 === y.글 && ((x.손 && y.손) || a.쪽 === b.쪽)));
      const 묶 = [];
      for(const g of 들){ const a = 정.get(g);
        const c = 묶.find(c => (!o.품같음 || c[0].품 === g.품) && c.every(x => !갈림(정.get(x), a)) && c.some(x => 같음(정.get(x), a)));
        if(c) c.push(g); else 묶.push([g]); }
      for(const c of 묶) 답.push(c.length > 1 ? 합침(c, o) : c[0]);
    }
    return 답;
  }
  window.누계묶음 = { 묶기, 제열, 단품칸들, 묶제 };
})();
