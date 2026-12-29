/* 단품추천.js v2 (12-27) — v2: 처음차례 = 단품을 안 고른 제품명에서 「단품 추가」 를 막 열었을 때(글을 치기 전) 목록 차례: 이름 겹침 + 제품명 사이즈가 맞는 만큼 + 색. 글을 치면 전 차례 그대로 · 저절로 고르지 않음.
     잰 값(고른 제품명으로): 첫째에 정답 로앤 71 → 80% · 이룸 70 → 83% · 재단 39 → 71%, 다섯 안 95 → 99% · 95 → 98% · 70 → 92%.
   단품추천.js v1 (12-27) — 로앤 · 이룸산업 · 재단 명세의 빈 제품명에, 다른 명세의 같은 제품명(띄어쓰기 무시)에서 사람이 고른 단품을 회색 점선으로 추천. 사장님 「통계를 계산해서 선택을 추천해주는 방식」 · 「점차 적용 범위를 넓히면서 계속 작업해」.
   잰 값(12-27): 재단과 로앤·이룸에서 다 고른 제품명은 하나 이상 같은 단품이 42/42 · 묶음까지 같은 것은 29/42 → 하나씩 사람이 누름. (로앤 ↔ 이룸 148/148 · 150/150 은 저장이 두 쪽에 같이 가기 때문이라 근거로 안 봄)
   ⚠ 로앤 ↔ 이룸(짝) = 한쪽에서 고르면 다른 쪽 같은 제품명 문서가 그 목록으로 덮임 → 짝 쪽이 이미 고른 제품명은 그 묶음 전부를 단추 하나로(하나만 골라 짝 쪽 단품이 사라지지 않게).
   보이기만: 저장 · 자동 셈 · 줄 묶기는 추천을 안 봄. 누르면 그 쪽 「단품 추가」 로 고른 것과 똑같이 저장. 글은 ::before 라 칸 글(찾기 · 복사)에 안 섞임.
   안 보임: 고른(또는 자동 · 따름) 단품이 있는 제품명 · 사람이 단품을 뺀 제품명(막음) · 업체별 단품명에 없는 코드 · 공유 주소(?공유=에이엠티).
     추천으로 하나 고른 제품명은 나머지 추천을 그 창에서 계속 보임(단품이 여럿인 제품명).
   이름 · 사이즈가 비슷한 단품은 여기서 안 냄(잰 값 80%대 — 3단 A형 옐로우 → 화이트처럼 틀림).
   쓰는 법: const 단추 = 단품추천.만들기({ 쪽들:['이룸', …], 고른:p => [{코드}…], 막음:p => bool, 짝:'이룸'(로앤 쪽일 때 — 저장이 늘 두 쪽에 같이 가는 쪽), 더하기:(p, [{코드, 이름}…]) => …, 다시:() => … })
            단추.듣기(db, fb)(업체단품.듣기 · 연결 읽은 뒤) · 단추.다시()(업체별 단품명이 온 뒤) · 단추.줄(p) → 단품줄 뒤에 붙일 글 · 콘솔 단품추천.몇개([제품명…]) */
(function(){
  if(window.단품추천) return;
  const 글 = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]), 소 = c => String(c ?? '').trim().toLowerCase();
  const 이름글 = { 로앤:'로앤', 이룸:'이룸산업', 재단:'재단 세부내역', 에이엠티:'에이엠티 그외가공' };
  const st = document.createElement('style');
  st.textContent = '.vk .추단{display:block;box-sizing:border-box;width:100%;margin-top:2px;padding:2px 6px;border:1px dashed #C7C7C3;border-radius:4px;background:none;color:var(--vg-muted);font:inherit;font-size:11px;line-height:1.35;text-align:left;white-space:normal;cursor:pointer}.vk .추단::before{content:attr(data-추천)}.vk .추단:hover{border-color:var(--vg-ink);color:var(--vg-ink)}';
  document.head.appendChild(st);
  function 만들기(o){
    const 서들 = [], 이어 = new Set(); let 예약 = 0;
    const 다시 = () => { clearTimeout(예약); 예약 = setTimeout(o.다시, 200); };
    function 듣기(db, fb){ if(document.documentElement.classList.contains('공유에이엠티')) return;
      for(const 쪽 of o.쪽들) 서들.push([쪽, 단품서로.듣기(db, fb, 쪽, 다시)]); }
    function 추천(p){   /* → 단추마다 { 단품들:[{ 코드, 이름 }], 쪽들 } */
      const 고른 = o.고른(p); if(!서들.length || (고른.length && !이어.has(p)) || o.막음(p)) return [];
      const 남 = 서들.map(([쪽, 서]) => [쪽, 쪽 === o.짝 && 서.똑(p).length ? 서.똑(p) : 서.단품(p)]).filter(x => x[1].length), 목 = 남.length && 업체단품.목록(업체단품.문서들()); if(!목) return [];
      const 표 = new Map(목.map(d => [소(d.코드), d])), 본 = new Set(고른.map(d => 소(d.코드))), 답 = new Map(), 짝단 = (남.find(x => x[0] === o.짝) || [])[1];
      if(짝단 && !고른.length) return 짝단.every(d => 표.has(소(d.코드))) ? [{ 단품들:짝단.map(d => 표.get(소(d.코드))), 쪽들:[이름글[o.짝]] }] : [];   /* 짝 쪽이 고른 묶음 = 단추 하나 */
      for(const [쪽, 들] of 남) for(const d of 들){ const c = 소(d.코드), z = 표.get(c); if(!z || 본.has(c)) continue; (답.get(c) || 답.set(c, { 단품들:[z], 쪽들:[] }).get(c)).쪽들.push(이름글[쪽]); }
      return [...답.values()]; }
    const 열 = r => r.단품들.map(d => d.코드).join('|');
    const 줄 = p => 추천(p).map(r => { const 말 = '추천 ' + r.단품들.map(d => `${d.이름 || d.코드} ${d.코드}`).join(' + '); return `<button type="button" class="추단" data-c="${글(열(r))}" data-추천="${글(말)}" aria-label="${글(말)}" title="${글(r.쪽들.join(' · ') + ' 명세의 같은 제품명에서 고른 단품 — 누르면 고름')}"></button>`; }).join('');
    document.addEventListener('click', e => { const b = e.target.closest('.vk .추단'); if(!b) return; const p = b.closest('.vk').dataset.p, r = 추천(p).find(x => 열(x) === b.dataset.c); if(!r) return; 이어.add(p); o.더하기(p, r.단품들.map(d => ({ 코드:d.코드, 이름:d.이름 }))); });
    window.단품추천.몇개 = 제들 => { const 뜬 = [...new Set(제들)].map(p => [p, 추천(p)]).filter(x => x[1].length); return { 제품명:뜬.length, 보기:뜬.map(([p, l]) => p + ' → ' + l.map(r => r.단품들.map(d => d.이름).join(' + ')).join(', ')) }; };
    return { 듣기, 줄, 추천, 다시 };
  }
  /* 목 = 단품들, p = 명세 제품명, 줄들 = [[제품명, 품목, 사이즈 글]…](이 쪽 모든 달), 부 = 단품들 => [{부, 규}], 고른 = 제품명 => [{이름}] */
  function 처음차례(목, p, { 줄들, 부, 고른 }){
    const 돌차 = (a, b) => Math.min(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])), Math.max(Math.abs(a[1] - b[0]), Math.abs(a[0] - b[1]))), 제들 = new Set(), 사들 = new Map();
    for(const [q, , 사] of 줄들 || []){ if(!q) continue; 제들.add(q); const s = q === p && 출고줄.두수(사); if(s) 사들.set([...s].sort((a, b) => a - b).join('*'), s); }
    const 조 = x => [...이름맞음.조각(x)].sort().join('|'), 내 = 조(p), 식구 = 내 ? [...제들].filter(q => q !== p && 조(q) === 내).flatMap(q => 고른(q).map(d => d.이름)).filter(Boolean) : [];   /* 색만 다른 같은 명세 이름에 고른 단품 이름도 견줌 */
    const 잼 = 이름맞음.만들기([...목.map(d => d.이름), ...제들, ...식구]), 규들 = [...사들.values()];
    return 이름맞음.차례(목, d => { const 하 = 규들.length ? 부([d]).filter(x => x.규) : [], 이 = Math.max(잼.점(p, d.이름), ...식구.map(n => 잼.점(n, d.이름))), 덮 = 규들.length ? 규들.filter(s => 하.some(y => 돌차(y.규, s) <= 2)).length / 규들.length : 0; return [이 + 덮 + (이름맞음.색점(p, d.이름) - 1) * .3]; }); }
  window.단품추천 = { 만들기, 처음차례 };
})();
