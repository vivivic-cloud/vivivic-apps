/* 명세묶음.js v1 (v560, 12-13) — 거래명세서 「대표 제품명 줄 + 그 아래 부속 사이즈 줄」 묶음 ↔ 테스트서버용(품목등록업로드) 제품의 반제품 부속 규격 맞추기.
   사장님 12-13 「경기산업 명세서 품목에 사의 동그라미 친 곳이 제품명인데 테스트서버용에 올라가있는 제품중에 저 동그라미친 하단에 포함된 사이즈의 부속이 입력되게 할 수 있나 사이즈 비교해서
   … 애매하면 내가 확인해서 확정 … 18T라는 표시는 원장의 두께니까 해당 원장중에 선택하게 해주고」 · 「응 대표 제품명 아래에 포함하는 부속명으로만 사이즈쪽에 입력해주면된다」
   자료만 받아 셈(창고·화면 없음). 거래명세서.js 가 ctx.묶음(거래처) 이 있는 거래처(입력폼 = 경기산업만)에서 씀. 같은 셈을 scratch 파이썬으로 1~11월 셈 → 영림원외주입력/CLAUDE.md v560.
   규칙(CLAUDE.md v560 근거):
   - 머리줄 = 품목에 사이즈 없음 · 규격이 「18T」 꼴(두께만) · 단가·금액 없음. 속줄 = 품목이 사이즈뿐(762×460) · 단가·금액 없음. 다른 줄이 오면 묶음 끝.
   - 사이즈 = 큰 쪽×작은 쪽(가로·세로 뒤바뀜 같음). 차 = 두 변 차 중 큰 것. 같음 = 차 ≤ 허용(10mm).
   - 제품 부속 = 그 제품 반제품 줄(모품목 = 제품 품번) 중 규격 있는 것 · 합판코드 두께(pb_18 → 18, md_27 → 2.7)가 머리줄 두께와 같거나 비었음.
   - 후보 = 속줄 모두가 부속에 있는 제품 → 색(백·화이트 = wt·wta·wth·uv, 아이보리 = iv, 발리 = bo; 머리줄 글자에 있을 때만) → 이름 낱말(제품명 낱말이 머리줄 글자에 든 수, 많은 것) 차례로 좁힘.
     하나 = 확실 · 여럿 = 애매 · 없음 = 못찾음(반 이상 맞는 제품을 맞는 줄 많은 차례로 보여 줌). */
(function(){
  if(window.명세묶음) return;
  const 허용 = 10;
  const 글 = v => String(v == null ? '' : v).trim();
  const 크기 = s => { const m = 글(s).match(/(\d{2,4})\s*[×xX*]\s*(\d{2,4})/); if(!m) return null; const a = +m[1], b = +m[2]; return [Math.max(a, b), Math.min(a, b)]; };
  const 판두께 = c => { const m = 글(c).match(/^(pb|md)_(\d+)_/); if(!m) return null; const t = +m[2]; return m[1] === 'md' && t === 27 ? 2.7 : t; };
  const 차 = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  const 흰 = ['wt', 'wta', 'wth', 'uv'];
  const 글색 = n => /아이보리/.test(n) ? ['iv'] : /발리/.test(n) ? ['bo'] : /백/.test(n) ? 흰 : null;
  const 빼낱 = new Set(['화이트', '올화이트', '발리오크', '크림버치', '서랍장', '수납장', '거실장', '무광', '공통']);
  const 낱말 = n => new Set((글(n).replace(/\(.*?\)/g, '').match(/[가-힣]{2,}|\d+단|\d{3,4}/g) || []).filter(t => !빼낱.has(t)));

  /* 품목등록업로드 줄들([{행, v:[칸…]}], 칸 = _시트목록 품목등록업로드 칸) → 제품 [{품번, 품명, 부:[{품번, 품명, 규, s, t, 판}], 색:Set}] */
  function 제품표(줄들, 칸){
    const ix = n => (칸 || []).indexOf(n), 명 = ix('품명'), 번 = ix('품번'), 규 = ix('규격'), 자 = ix('품목자산분류'), 모 = ix('모품목(상위 품번)'), 판 = ix('합판코드');
    if([명, 번, 규, 자, 모, 판].some(x => x < 0)) return [];
    const P = new Map(), 제 = c => { if(!P.has(c)) P.set(c, { 품번:c, 품명:'', 부:[] }); return P.get(c); };
    (줄들 || []).forEach(r => { const v = r.v || []; if(글(v[자]) === '제품' && 글(v[번])) 제(글(v[번])).품명 = 글(v[명]); });
    (줄들 || []).forEach(r => { const v = r.v || []; if(글(v[자]) !== '반제품' || !글(v[모])) return;
      제(글(v[모])).부.push({ 품번:글(v[번]), 품명:글(v[명]), 규:글(v[규]), s:크기(v[규]), t:판두께(v[판]), 판:글(v[판]) }); });
    return [...P.values()].map(p => Object.assign(p, { 색:new Set(p.부.filter(q => q.판 && q.t !== 2.7 && q.t !== 12).map(q => q.판.split('_').pop())) }));
  }
  /* 서류 줄들 → 묶음 [{i, 이름, t, 줄:[{i, s, 품목}]}] (속줄 있는 것만) · 빼기(i) = 참이면 그 줄 건너뜀(삭제한 줄) */
  function 묶기(줄들, 빼기){
    const 다 = []; let 지금 = null;
    (줄들 || []).forEach((z, i) => {
      if(빼기 && 빼기(i)) return;
      const n = 글(z.품목), g = 글(z.규격), 돈 = z.단가 != null || z.금액 != null, s = 크기(n);
      if(!돈 && !s && /^\d+(\.\d+)?T$/.test(g)){ 지금 = { i, 이름:n, t:Number(g.slice(0, -1)), 줄:[] }; 다.push(지금); return; }
      if(s && !돈 && 지금 && /^[\d\s×xX*]+$/.test(n)){ 지금.줄.push({ i, s, 품목:n }); return; }
      지금 = null;
    });
    return 다.filter(g => g.줄.length);
  }
  const 부속들 = (p, t) => p.부.filter(q => q.s && (q.t == null || q.t === t));
  /* 묶음 하나 → {판정:'확실'|'애매'|'못찾음', 후보:[{p, 차:[줄마다]}], 근거} */
  function 맞추기(g, 제품들){
    const 셈 = (제품들 || []).map(p => { const 부 = 부속들(p, g.t); return { p, 차:g.줄.map(l => 부.reduce((m, q) => Math.min(m, 차(l.s, q.s)), 999)) }; });
    const 색 = 글색(g.이름), 이름 = 글(g.이름).replace(/\s+/g, ''), 맞색 = x => !색 || 색.some(c => x.p.색.has(c));
    const 낱수 = x => [...낱말(x.p.품명)].filter(t => 이름.includes(t)).length;
    let 다 = 셈.filter(x => Math.max(...x.차) <= 허용);
    const 근 = ['사이즈 ' + g.줄.length + '줄 모두 든 제품 ' + 다.length];
    if(색){ 다 = 다.filter(맞색); 근.push('색 ' + 색.join('·') + ' → ' + 다.length); }
    if(다.length > 1){ const 큰 = Math.max(...다.map(낱수)); if(큰 > 0){ 다 = 다.filter(x => 낱수(x) === 큰); 근.push('이름 낱말 ' + 큰 + '개 → ' + 다.length); } }
    if(다.length === 1) return { 판정:'확실', 후보:다, 근거:근.join(' · ') + ' · 차 최대 ' + Math.max(...다[0].차) + 'mm' };
    if(다.length) return { 판정:'애매', 후보:다, 근거:근.join(' · ') };
    const 맞수 = x => x.차.filter(d => d <= 허용).length;
    const 반 = 셈.filter(x => 맞수(x) * 2 >= g.줄.length && 맞색(x)).sort((a, b) => 맞수(b) - 맞수(a));
    return { 판정:'못찾음', 후보:반.slice(0, 6), 근거:근.join(' · ') };
  }
  /* 속줄 사이즈 → 그 제품 부속 중 가장 가까운 것들(같은 차 모두 — 측판L·R) · 허용 넘으면 [] */
  function 부속찾기(s, p, t){
    const 부 = 부속들(p, t).map(q => ({ q, d:차(s, q.s) })), m = 부.reduce((a, x) => Math.min(a, x.d), 999);
    return m > 허용 ? [] : 부.filter(x => x.d === m).map(x => Object.assign({ 차:x.d }, x.q));
  }
  /* 입력폼 자재 분류(small 「pb > pb_LPM > pb_LPM_18」) → 원장 두께(보드 pb·md 만, md 27 = 2.7) */
  function 원장두께(small){
    const 층 = 글(small).split('>').map(글); if(!/^(pb|md)$/.test(층[0])) return null;
    const m = (층[층.length - 1] || '').match(/_(\d+(?:\.\d+)?)/); if(!m) return null;
    const t = Number(m[1]); return 층[0] === 'md' && t === 27 ? 2.7 : t;
  }
  window.명세묶음 = { 허용, 크기, 제품표, 묶기, 맞추기, 부속찾기, 부속들, 원장두께 };
})();
