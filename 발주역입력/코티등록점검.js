/* 코티등록점검.js v10 (1-1) — 코티등록점검.html 의 셈만(화면·창고 없음). 시험 = node 발주역입력/tools/코티등록점검시험.mjs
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
     링크 = 영림원상품연결.html 이 저장한 {상품코드 키: {상품명, 단품:[{코드, 수}]}} — 저장된 구성이 있으면 그것을 보임. 세트 = 상품코드마다 하나(12-31 사장님 「코드가 두개고 출고기록이 있으면 둘로 나ㅣ눠야지」 — 상품명·단품이 같아도 안 묶음) */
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
      const 코 = 키(p.코드); 묶.set(코, { 구성:p.구성.map(z => ({ ...z, 이름:이름(z.코드) || z.코드, 상태:상태(z.코드), 밖:!단.has(키(z.코드)) })), 줄:[] });
      묶.get(코).줄.push(줄); }
    const 링 = k => 링크[k] || Object.entries(링크).filter(([c]) => c.startsWith(k + '\t')).map(([, v]) => v)[0];
    for(const g of 묶.values()){ for(const r of g.줄){ const 이 = 링(키(r.코드)); r.이음 = !!이; if(이 && !r.다름) g.저장 = 이.단품; }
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
      { 말:'매출처 확인 안 됨', 줄:줄들.filter(r => !r.몰.length).map(r => ({ 명:r.명, 코드:r.코드, 값:`2026년 판매 ${r.량.toLocaleString()}개` })) },
      { 말:'단품에 연결 안 된 명세 이름', 줄:[...명세들.values()].filter(y => y.갈래 === '연결 전').map(r => ({ 명:r.명, 코드:r.규 || '', 값:`${r.줄}줄` })) },
    ].filter(g => g.줄.length) };
  }
  /* 벤더피아 상품명 × 매출처 한 줄씩. 판매수 = {'소문자 상품코드|몰': 올해 정상 주문 수량} · 몰표 = 매출처 공통표(수입상품등록 `_몰연결`.몰) · 다른업체 = 코티가 아닌 업체 단품의 소문자 코드.
     매출처 = 코드몰(주문 「몰」·사방넷 옵션 연결) + 판매수에 있는 곳. 「사방넷」은 매출처 이름이 아니라 안 씀 → 다른 곳이 없으면 몰 '' 한 줄 */
  function 매출줄(세트, { 판매수 = {}, 몰표 = {}, 거래처 = new Set(), 판매 = {}, 다른업체 = new Set() } = {}){
    const 답 = [], 맨 = s => String(s).replace(/\s+/g, ''), 판몰 = new Map(); for(const [k, n] of Object.entries(판매수)){ const i = k.indexOf('|'), c = k.slice(0, i); if(!판몰.has(c)) 판몰.set(c, []); 판몰.get(c).push([k.slice(i + 1), n]); }
    for(const g of 세트){ const 이름들 = new Map(); for(const r of g.줄){ if(!이름들.has(맨(r.명))) 이름들.set(맨(r.명), []); 이름들.get(맨(r.명)).push(r); }
      const 남단 = g.구성.some(z => z.밖 || 다른업체.has(키(z.코드)));
      for(const 줄 of 이름들.values()){ const 몰들 = new Map(), 넣 = (몰, r, 량) => { if(몰 === '사방넷') return; const z = 몰들.get(몰) || new Map(); z.set(r.코드, (z.get(r.코드) || 0) + 량); 몰들.set(몰, z); };
        for(const r of 줄){ for(const m of r.몰) 넣(m.몰, r, 0); for(const [몰, n] of 판몰.get(키(r.코드)) || []) 넣(몰, r, n); }
        if(!몰들.size) 몰들.set('', new Map(줄.map(r => [r.코드, 0])));
        for(const [몰, 코] of 몰들){ const 표 = 몰표[몰] || {}, 값 = [...코.keys()].map(c => 몰 && S.판매값(판매, c, 몰)).filter(Boolean), 거 = String(표.거래처 || '').trim();
          답.push({ 명:줄[0].명, 몰, 코드:[...코].map(([코드, 량]) => ({ 코드, 량 })).sort((a, b) => b.량 - a.량), 량:[...코.values()].reduce((a, b) => a + b, 0), 품:줄[0].코드, 팔:줄.reduce((a, r) => a + r.량, 0), 값:[...new Set(값.map(v => v.값))], 확실:값.every(v => v.확실), 거래처:거, 거래처있음:거래처.has(거), 구성:g.구성, 준비:g.준비, 상태:(줄.find(r => r.상태 === '등록됨') || 줄[0]).상태, 중지:줄.every(r => r.중지), 다름:줄.some(r => r.다름), 남단 }); } } }
    return 답;
  }
  /* 줄들 → [[묶음 이름, 줄들]] 많이 팔린 묶음 먼저, 매출처 없는 묶음은 맨 뒤 */
  function 묶어(줄들, 칸){ const m = new Map(); for(const r of 줄들){ if(!m.has(r[칸])) m.set(r[칸], []); m.get(r[칸]).push(r); } const 합 = 들 => 들.reduce((a, r) => a + r.량, 0);
    return [...m].map(([n, 들]) => [n, 들.sort((a, b) => b.량 - a.량), 합(들)]).sort((a, b) => !a[0] - !b[0] || b[2] - a[2]); }
  /* 연결 그림 = 판매처 · 상품 — 단품 — 명세서 제품명. 단품을 같이 쓰는 묶음마다 하나(기둥 단품이 먼저 맞는 묶음) */
  const 기둥 = [['그로잉 슬라이딩침대', 'gro4-1'], ['토리 침대 좌형', 'bd_torl1'], ['토리 침대 우형', 'bd_torr1'], ['그로잉 침대가드', 'be_ryeg2'], ['토리 침대가드', 'bd_torg2'], ['그 밖', '']];
  const 짧상 = 명 => { const 가 = 명.match(/^.*침대가드 (.+)$/); if(가) return 가[1]; const 매 = 명.match(/^.*?SS(?: [좌우]형)?(?: \(가드1개\))?\s*[+-]\s*(.+)$/); return 매 ? '+ ' + 매[1].replace(/_/g, ' ') : 명; };
  function 그림(줄들, 단품, 업체 = {}){
    const 명세 = new Map(단품.map(z => [키(z.코드), z.명세])), 답 = 기둥.map(([이름, 코드]) => ({ 이름, 코드, 상품:new Map(), 단품:new Map(), 명세:new Map() }));
    for(const r of 줄들){ const 든 = r.구성.map(z => 키(z.코드)), 묶 = 답.find(g => !g.코드 || 든.includes(g.코드)), 열쇠 = r.품;
      if(!묶.상품.has(열쇠)) 묶.상품.set(열쇠, { 열쇠, 팔:r.팔, 명:r.명, 짧:짧상(r.명), 상태:r.상태, 중지:r.중지, 다름:r.다름, 량:0, 단:든, 몰:[] });
      const p = 묶.상품.get(열쇠); p.량 += r.량; if(r.몰) p.몰.push({ 몰:r.몰, 량:r.량, 있음:r.거래처있음 });
      for(const z of r.구성){ const k = 키(z.코드); if(묶.단품.has(k)) continue; const u = 업체[k];
        묶.단품.set(k, { 열쇠:k, 명:z.이름, 상태:z.상태 });
        for(const m of [...(명세.get(k) || []), ...(u && u.명세명 ? [{ 명:u.명세명, 규:u.업체 }] : [])]){ const n = m.명 + '\t' + (m.규 || ''); if(!묶.명세.has(n)) 묶.명세.set(n, { 열쇠:n, 명:m.명, 규:m.규 || '', 단:[] }); 묶.명세.get(n).단.push(k); } } }
    return 답.filter(g => g.상품.size).map(g => ({ 이름:g.이름, 상품:[...g.상품.values()].sort((a, b) => a.중지 - b.중지 || a.다름 - b.다름 || b.팔 - a.팔), 단품:[...g.단품.values()], 명세:[...g.명세.values()] })).map(g => ({ ...g, 덩이:덩이(g) }));
  }
  /* 서로 이어진 것끼리 한 덩어리 → [{공통, 상품, 단품, 명세}]. 모든 상품에 드는 단품은 어느 덩어리도 아니라 맨 앞 「공통」(그것만 든 상품도 여기) */
  function 덩이({ 상품, 단품, 명세 }){
    const 공 = new Set(단품.map(z => z.열쇠).filter(k => 상품.every(p => p.단.includes(k)))), 짝 = new Map(), 끝 = k => { while(짝.has(k)) k = 짝.get(k); return k; };
    for(const 들 of [...상품, ...명세].map(x => x.단.filter(k => !공.has(k)))) for(const k of 들.slice(1)){ const a = 끝(들[0]), b = 끝(k); if(a !== b) 짝.set(b, a); }
    const 답 = new Map([['', { 공통:true, 상품:[], 단품:[], 명세:[] }]]), 넣 = (단, 칸, x) => { const k = 단.find(k => !공.has(k)), 열 = k ? 끝(k) : ''; if(!답.has(열)) 답.set(열, { 공통:false, 상품:[], 단품:[], 명세:[] }); 답.get(열)[칸].push(x); };
    상품.forEach(p => 넣(p.단, '상품', p)); 단품.forEach(z => 넣([z.열쇠], '단품', z)); 명세.forEach(m => 넣(m.단, '명세', m));
    return [...답.values()].filter(d => d.단품.length);
  }
  /* 누른 것 하나 → 이어진 것의 열쇠 {상, 단, 명}. 상품 = 든 단품과 그 명세 · 단품 = 쓰는 상품과 명세 · 명세 = 그 단품과 쓰는 상품 */
  function 이어짐(g, 종류, 열쇠){
    const 단 = new Set(종류 === '상' ? g.상품.find(p => p.열쇠 === 열쇠).단 : 종류 === '단' ? [열쇠] : g.명세.find(m => m.열쇠 === 열쇠).단), 걸 = 들 => 들.some(k => 단.has(k));
    return { 단, 상:new Set(종류 === '상' ? [열쇠] : g.상품.filter(p => 걸(p.단)).map(p => p.열쇠)), 명:new Set(종류 === '명' ? [열쇠] : g.명세.filter(m => 걸(m.단)).map(m => m.열쇠)) };
  }
  뿌리.코티등록점검 = { 점검, 이름다름, 열쇠, 비율, 매출줄, 묶어, 그림, 이어짐 };
})(typeof window === 'undefined' ? globalThis : window);
