/* 코티등록점검.js v5 (12-31) — 코티등록점검.html 의 셈만(화면·창고 없음). 시험 = node 발주역입력/tools/코티등록점검시험.mjs
   상품·매출처·판매가 셈 = 수입상품등록.js 것을 그대로 씀(상품읽기 · 코드몰 · 판매값). 짐작한 값은 넣지 않고 빈칸으로 둔다. */
(function(뿌리){
  const S = 뿌리.수입상품등록, 키 = S.키, 숫 = c => /\p{N}/u.test(c || '');
  /* 코티단품연결.js 「열쇠」와 똑같아야 한다 — 같은 창고 발주역입력_코티출고_단품 의 연결을 읽음 */
  const 열쇠 = p => String(p ?? '').normalize('NFKC').toLowerCase().replace(/\s+|,/g, '').replace(/[^\p{L}\p{N}]+/gu, (m, i, t) => 숫(t[i - 1]) && 숫(t[i + m.length]) ? m : '');
  const 열 = (명, 규) => 열쇠(명) + '\t' + 열쇠(규);
  const 덤 = 명 => /^as|^\[교환\]/i.test(명);   /* 수리·교환 줄 = 낱개 값이라 단가로 안 봄 */
  const 아님 = (명, 구분) => 구분 === '매입 공제' || /택배|보상|운임|배송|부가세/.test(명);   /* 단품이 아닌 명세 줄 */
  const 수리 = 'kt-as', 방문 = 'ec-as00';   /* 벤더피아 「코티가구-AS」·「기사방문 AS」 = 제품 아님 */
  const 갈래 = [['일반형', '와이드형', '구름형', '하우스형'], ['좌형', '우형'], ['크림버치', '라이트핑크', '스카이블루']];
  /* 상품명에 적힌 꼴이 든 단품에는 없고 다른 꼴이 들어 있음 → 그 두 낱말 */
  function 이름다름(명, 단품명들){ const n = s => s.replace(/\s+/g, '');
    for(const g of 갈래){ const 내 = g.filter(w => n(명).includes(w)), 든 = g.filter(w => 단품명들.some(t => n(t).includes(w))); if(내.length === 1 && 든.length && !든.includes(내[0])) return [내[0], 든.join(', ')]; }
    return null; }

  /* 세트구성품 단가 비율 = 매입 단가에 비례한 정수, 합 100(나머지는 큰 것부터). 단가가 하나도 없으면 null */
  function 비율(들){ const w = 들.map(([값, 수]) => (Number(String(값 ?? '').replace(/,/g, '')) || 0) * 수), 합 = w.reduce((a, b) => a + b, 0); if(!합) return null;
    const x = w.map(v => v * 100 / 합), r = x.map(Math.floor), 남 = 100 - r.reduce((a, b) => a + b, 0);
    x.map((v, i) => i).sort((a, b) => (x[b] - r[b]) - (x[a] - r[a])).slice(0, 남).forEach(i => r[i]++); return r; }

  /* 명세 = [{달, 칸, 줄:[{v}]}] · 연결 = [{제품명, 규격, 단품들:[{단품코드, 단품명}]}] · 상품줄 = 납품내역_상품목록 줄 · 주문 = 벤더피아연동_주문상품 문서들(올해)
     품목 = Map(소문자 품번 → erp_items) | null(입력폼 로그인 전 → 등록·폐기 = 마지막 업데이트의 품번) · 이름 = 단품코드 → 단품명 · 온 = 금액을 읽었나
     링크 = 영림원상품연결.html 이 저장한 {상품코드 키: {상품명, 단품:[{코드, 수}]}} — 상품명째 하나만 저장되므로 같은 상품명·구성인 다른 코드도 이어진 것. 저장된 구성이 있으면 그것을 보임 */
  function 점검({ 명세, 연결, 상품줄, 몰자료, 주문, 품목, 등록, 폐기, 이름, 판매, 온, 링크 = {} }){
    const 연 = new Map(연결.map(d => [열(d.제품명, d.규격), (d.단품들 || []).filter(x => x && x.단품코드)])), 단 = new Map(), 명세들 = new Map();   /* 명세들 = 명세 제품명·규격마다 한 줄 */
    const 상태 = 코드 => { const k = 키(코드), v = 품목 && 품목.get(k); if(품목) return !v ? '등록 전' : v.ylwGone ? '영림원에 없음' : v.status !== '완료' ? '입력폼 ' + (v.status || '작성중') : v.state === '사용' ? '등록됨' : v.state || '등록됨';
      return !등록 ? '' : 등록.has(k) ? '등록됨' : 폐기.has(k) ? '폐기' : '등록 전'; };
    const 칸 = (코드, c) => { const v = 품목 && 품목.get(키(코드)); return v ? String(v[c] || '').trim() : ''; };
    for(const d of [...명세].sort((a, b) => a.달 < b.달 ? -1 : 1)){ const i = Object.fromEntries(d.칸.map((c, j) => [c, j]));
      for(const { v } of d.줄){ const 명 = v[i['제품명']], 규 = v[i['규격']]; if(!명) continue;
        const k = 열(명, 규), 이 = 연.get(k) || [], 뺌 = 아님(명, v[i['구분']]), y = 명세들.get(k) || { k, 줄:0, 수:0 }; y.명 = 명; y.규 = 규 || ''; y.줄++; y.수 += +String(v[i['수량']] ?? '').replace(/,/g, '') || 0;
        y.코드들 = 이.map(x => x.단품코드); y.갈래 = 이.length ? (이.every(x => 키(x.단품코드) === 수리) ? 'AS' : '연결됨') : 뺌 ? '단품 아님' : '연결 전'; 명세들.set(k, y);
        if(!이.length || 뺌 || 덤(명)) continue;
        for(const x of 이){ const k = 키(x.단품코드); if(k === 수리) continue;
          const z = 단.get(k) || { 코드:x.단품코드, 이름:이름(x.단품코드) || x.단품명, 명세:new Map(), 단가:'', 단가때:'' };
          z.명세.set(열(명, 규), { 명, 규 }); const p = v[i['단가']]; if(온 && String(p ?? '').trim() !== ''){ z.단가 = p; z.단가때 = d.달; } 단.set(k, z); } } }

    const 팔 = new Map(), 원 = new Map();   /* 상품코드 → 달 → 단품 → 량. 량 = 상품 수 × 든 수라 달마다 가장 큰 것 */
    for(const d of 주문) for(const r of d.줄 || []) for(const x of r.상 || []){ 원.set(키(r.번), r.번); const k = 키(x.코), m = 팔.get(k) || {}, 달 = m[d.월] = m[d.월] || {}; 달[키(r.번)] = (달[키(r.번)] || 0) + (+x.량 || 0); 팔.set(k, m); }
    const 팔린 = p => { const 든 = Object.fromEntries(p.구성.map(z => [키(z.코드), z.수])); return Object.values(팔.get(키(p.코드)) || {}).reduce((a, 달) => a + Math.max(0, ...Object.entries(달).map(([c, n]) => Math.round(n / (든[c] || 1)))), 0); };

    const 나간 = p => [...new Set(Object.values(팔.get(키(p.코드)) || {}).flatMap(달 => Object.keys(달)))].filter(c => c !== 수리 && c !== 방문 && !p.구성.some(z => 키(z.코드) === c)).map(c => 원.get(c));   /* 올해 이 상품으로 나갔는데 지금 구성에는 없는 단품 */

    const 묶 = new Map();
    for(const p of S.상품읽기(상품줄, new Set(팔.keys()))){ if(!p.구성.some(z => 단.has(키(z.코드)))) continue;
      const 몰 = S.코드몰(몰자료, p.코드), 줄 = { 코드:p.코드, 명:p.상품명, 둘:p.둘, 중지:!!p.중지, 옛:나간(p), 량:팔린(p), 몰, 판매가:온 ? 몰.map(m => ({ 몰:m.몰, 값:(S.판매값(판매, p.코드, m.몰) || {}).값 || '' })) : null,
        상태:상태(p.코드), 분류:칸(p.코드, 'small'), 다름:이름다름(p.상품명, p.구성.map(z => 이름(z.코드) || '')) };
      if(!묶.has(p.꼴)) 묶.set(p.꼴, { 꼴:p.꼴, 구성:p.구성.map(z => ({ ...z, 이름:이름(z.코드) || z.코드, 상태:상태(z.코드), 밖:!단.has(키(z.코드)) })), 줄:[] });
      묶.get(p.꼴).줄.push(줄); }
    const 링 = k => 링크[k] || Object.entries(링크).filter(([c]) => c.startsWith(k + '\t')).map(([, v]) => v)[0], 맨 = s => String(s).replace(/\s+/g, '');
    for(const g of 묶.values()){ for(const r of g.줄){ const 짝 = g.줄.find(q => 맨(q.명) === 맨(r.명) && 링(키(q.코드))); r.이음 = !!짝; if(짝 && !r.다름) g.저장 = 링(키(짝.코드)).단품; }
      if(g.저장) g.구성 = g.저장.map(z => ({ 코드:z.코드, 수:z.수, 이름:이름(z.코드) || z.코드, 상태:상태(z.코드), 밖:!단.has(키(z.코드)) })); }
    const 세트 = [...묶.values()].map(g => { g.줄.sort((a, b) => b.량 - a.량); const 대 = g.줄.find(r => !r.다름) || g.줄[0];
      return { ...g, 명:대.명, 량:g.줄.reduce((a, r) => a + r.량, 0), 상태:(g.줄.find(r => r.상태 === '등록됨') || 대).상태, 분류:(g.줄.find(r => r.분류) || {}).분류 || '', 밖:g.구성.filter(z => z.밖), 중지:g.줄.every(r => r.중지), 준비:g.구성.every(z => z.상태 === '등록됨'), 옛:[...new Set(g.줄.flatMap(r => r.옛))].map(c => ({ 코드:c, 이름:이름(c) || c, 상태:상태(c) })),
        비율:온 && g.구성.every(z => 단.has(키(z.코드))) ? 비율(g.구성.map(z => [단.get(키(z.코드)).단가, z.수])) : null }; })
      .sort((a, b) => a.중지 - b.중지 || !!a.밖.length - !!b.밖.length || b.량 - a.량);
    const 단품 = [...단.values()].map(z => ({ ...z, 명세:[...z.명세.values()], 상태:상태(z.코드), 분류:칸(z.코드, 'small'), 구매처:칸(z.코드, 'buyVendor') || '코티퍼', 세트수:세트.filter(g => g.구성.some(c => 키(c.코드) === 키(z.코드))).length }))
      .sort((a, b) => a.이름.localeCompare(b.이름, 'ko', { numeric:true }));

    const 밖 = new Map(); for(const g of 세트) for(const z of [...g.밖, ...g.옛]){ if(단.has(키(z.코드))) continue; const v = 밖.get(키(z.코드)) || { 코드:z.코드, 이름:z.이름, 상태:z.상태, 세트수:0 }; v.세트수++; 밖.set(키(z.코드), v); }
    const 줄들 = 세트.flatMap(g => g.줄);
    return { 명세:[...명세들.values()].sort((a, b) => b.수 - a.수), 단품, 다른:[...밖.values()].sort((a, b) => a.이름.localeCompare(b.이름, 'ko', { numeric:true })), 세트, 문제:[
      { 말:'이름과 다른 단품이 연결됨', 줄:줄들.filter(r => r.다름).map(r => ({ 명:r.명, 코드:r.코드, 값:`상품명 ${r.다름[0]} · 단품 ${r.다름[1]}` })) },
      { 말:'한 상품코드에 구성이 둘', 줄:줄들.filter(r => r.둘).map(r => ({ 명:r.명, 코드:r.코드, 값:'' })) },
      { 말:'영림원에 없는 다른 단품이 든 세트품', 줄:[...밖.values()].filter(z => z.상태 && z.상태 !== '등록됨').map(z => ({ 명:z.이름, 코드:z.코드, 값:`세트품 ${z.세트수}개` })) },
      { 말:'매출처 확인 안 됨', 줄:줄들.filter(r => !r.몰.length).map(r => ({ 명:r.명, 코드:r.코드, 값:`올해 판매 ${r.량.toLocaleString()}개` })) },
      { 말:'단품에 연결 안 된 명세 이름', 줄:[...명세들.values()].filter(y => y.갈래 === '연결 전').map(r => ({ 명:r.명, 코드:r.규 || '', 값:`${r.줄}줄` })) },
    ].filter(g => g.줄.length) };
  }
  뿌리.코티등록점검 = { 점검, 이름다름, 열쇠, 비율 };
})(typeof window === 'undefined' ? globalThis : window);
