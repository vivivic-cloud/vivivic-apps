/* 수입단서.js v4 (12-28) — 벤더피아 구매입고를 단서로 서류상 제품명 ↔ 단품 후보 찾기 (수입관리 「단품매칭」).
   ① 차수마다 그 서류와 수량·이름이 가장 많이 겹치는 구매입고(PO번호) 하나를 고르고(이름이 하나도 안 겹치면 안 씀) ② 그 안에서 수량이 같은 단품을 후보로 낸다. v2(12-25): 품번(적힌)이나 이름이 비슷한 단품(후보)이 있으면 그 이름 후보 안에서만 고름 — 수량만 같은 딴 제품은 안 냄.
   색이나 크기 숫자가 서로 다르게 적힌 단품은 뺀다. 후보만 내고 연결은 사람이 누른다. 단가는 받지도 쓰지도 않는다.
   이름들 = [{키, 명, 색[], 후보[] = 이름이 비슷하거나 이미 맞은 단품코드, 나온:[{차수, 날짜, 양}]}] · 입고 = [{po, 코드, 이름, 날, 발주, 입고}] → Map(키 → [{코드, 번, 이름도, 까닭}])
   v3(12-27): 엣지필름(명, 코드명) — 서류 이름의 색·두께·폭(「엣지필름(화이트) · 1*18T 용」)이 단품명(「수입1T*18mm용 화이트」)과 모두 같은 단품코드들. 색은 글자까지 같아야(화이트 ≠ 화이트오크).
   v4(12-28): 다름(명, 단품명들) → '색' | '크기' | '' — 서류 코드로 저절로 이은 단품을 서류 제품명과 견줌. 고친후보(명, 코드들, 코드명) = 그 단품과 이름은 같고 색·크기만 다른 것 중 서류 제품명과 맞는 단품코드들. */
(function(){
  const 색들 = ['내추럴오크', '내추럴', '블랙', '화이트', '크림버치', '토피', '오트베이지', '베이지', '웜그레이', '샌드그레이', '그레이', '플레인우드', '크림아이보리', '머스타드', '브라운', '그린', '오렌지', '마젠타핑크', '실버', '크림'];
  const 날수 = d => Date.parse(d) / 864e5, 숫자 = t => (String(t).match(/\d{3,}/g) || []);
  function 어긋남(명, 색, 단품명){
    const 단색 = 색들.filter(c => 단품명.includes(c)), 수1 = 숫자(명), 수2 = 숫자(단품명);
    return (색.length > 0 && 단색.length > 0 && !색.some(c => 단색.some(d => c.includes(d) || d.includes(c)))) || (수1.length > 0 && 수2.length > 0 && !수2.some(n => 수1.includes(n)));
  }
  function 찾기(이름들, 입고){
    const po들 = new Map(), 차들 = new Map(), 결 = new Map();
    for(const r of 입고){   /* 한 발주가 나눠 들어오면 입고수량을 더함 */
      if(!po들.has(r.po)) po들.set(r.po, new Map());
      const m = po들.get(r.po), a = m.get(r.코드) || { 코드: r.코드, 이름: r.이름, 발주: 0, 입고: 0, 날: r.날 };
      a.발주 = Math.max(a.발주, r.발주); a.입고 += r.입고; if(r.날 > a.날) a.날 = r.날; m.set(r.코드, a);
    }
    for(const n of 이름들) for(const x of n.나온){
      if(!(x.양 > 0)) continue;
      if(!차들.has(x.차수)) 차들.set(x.차수, { 날들: [], 줄: new Map() });
      const 차 = 차들.get(x.차수); if(x.날짜) 차.날들.push(x.날짜); 차.줄.set(n.키 + '|' + x.양, { n, 양: x.양 });
    }
    for(const [차수, 차] of 차들){
      const 줄 = [...차.줄.values()], 첫날 = 차.날들.sort()[0], 맞는 = (l, 단) => 단.filter(a => (a.발주 === l.양 || a.입고 === l.양) && !어긋남(l.n.명, l.n.색, a.이름));
      const 셈 = [...po들].map(([po, m]) => {
        const 단 = [...m.values()], 간 = 첫날 ? 날수(단[0].날) - 날수(첫날) : 0;
        if(간 < -20 || 간 > 270) return null;
        const 코 = new Set(); let 수 = 0, 이 = 0; for(const l of 줄){ const g = 맞는(l, 단); if(g.length){ 수++; if(g.some(a => l.n.후보.includes(a.코드))) 이++; g.forEach(a => 코.add(a.코드)); } }
        return { po, 단, 수: 이 / (수 || 1) < .3 ? 0 : 수, 점: 수 / 줄.length * .4 + 코.size / m.size * .3 + 이 / (수 || 1) * .3, 코: 코.size };
      }).filter(x => x && x.수).sort((a, b) => b.점 - a.점);
      const 첫 = 셈[0]; if(!첫 || 첫.점 < .5 || (셈[1] && 셈[1].점 > 첫.점 * .85)) continue;   /* 어느 입고인지 뚜렷할 때만 */
      if(첫.코 < 2 && 줄.every(l => l.양 < 30)) continue;                                        /* 한 가지·적은 수량은 우연히 같기 쉬움 */
      for(const l of 줄){
        const g = 맞는(l, 첫.단).filter(a => l.n.후보.includes(a.코드) || !(l.n.적힌 || l.n.후보.length)); if(!g.length || g.length > 4) continue;
        if(!결.has(l.n.키)) 결.set(l.n.키, new Map());
        for(const a of g){
          const 표 = 결.get(l.n.키), b = 표.get(a.코드) || { 코드: a.코드, 번: 0, 이름도: l.n.후보.includes(a.코드), 까닭: [] };
          b.번++; b.까닭.push(`${차수.split(/[ (]/)[0]} ${l.양}개 = ${a.날} 입고${g.length > 1 ? ` (같은 수량 단품 ${g.length}개)` : ''}`); 표.set(a.코드, b);
        }
      }
    }
    return new Map([...결].map(([k, m]) => [k, [...m.values()].sort((a, b) => b.이름도 - a.이름도 || b.번 - a.번).slice(0, 4)]));
  }
  const 엣지색 = t => t.replace(/\s/g, '').replace(/(에찌|엣지)$/, '');   /* 서류의 「자작에찌」 = 자작 */
  function 엣지필름(명, 코드명){
    const 색 = String(명).match(/엣지필름\s*[(（]([^)）]+)[)）]/), 크 = String(명).match(/(\d+(?:\.\d+)?)\s*T?\s*[*×xX]\s*(\d+(?:\.\d+)?)\s*(?:T|mm)/i);
    if(!색 || !크) return [];
    return [...코드명].filter(([, 이름]) => { const m = 이름.match(/^수입(\d+(?:\.\d+)?)T\s*\*\s*(\d+(?:\.\d+)?)mm용\s*(.+)$/); return m && +m[1] === +크[1] && +m[2] === +크[2] && 엣지색(m[3]) === 엣지색(색[1]); }).map(([코드]) => 코드);
  }
  const 색꼴 = { 화이트버치: '화이트\\s*버치', 화이트: '화이트|white|白', 블랙: '블랙|black|balck|黑', 크림: '크림|cream|奶油', 내추럴: '내추럴|네츄럴|네추럴|natural|natrual|原木', 발리: '발리|bali', 그레이: '그레이|gr[ae]y|灰', 베이지: '베이지|오트|beige|oat',
    머스타드: '머스타드|mustard', 핑크: '핑크|pink|粉', 블루: '블루|blue|蓝', 그린: '그린|green|绿', 브라운: '브라운|brown|棕', 오렌지: '오렌지|orange', 실버: '실버|silver|银' };
  const 모든색 = Object.values(색꼴).join('|'), 엣지 = new RegExp(`\\(?(?:${모든색})\\)?\\s*(?:엣지|edge)`, 'gi');
  const 색뽑 = 글 => { let t = 글.replace(엣지, ' '); return Object.entries(색꼴).filter(([, 꼴]) => { const r = new RegExp(꼴, 'gi'), 있 = r.test(t); t = t.replace(r, ' '); return 있; }).map(([c]) => c); };
  const 이름색 = 명 => { const 한 = 색뽑(명.replace(/[a-z\u4e00-\u9fff]+/gi, ' ')); return 한.length ? 한 : 색뽑(명); };   /* 해피코 서류는 영어 색이 틀린 채 복사된 줄이 많음 → 한글 색 먼저 */
  const 크기 = t => (t.match(/(?<![\d.a-z-])\d{3,4}(?![\d.])/gi) || []).map(Number);
  function 다름(명, 단품명들){
    const a = 이름색(명), b = [...new Set(단품명들.flatMap(이름색))]; if(a.length && b.length && (a.length !== b.length || a.some(c => !b.includes(c)))) return '색';
    const x = 크기(명); return 단품명들.some(n => { const y = 크기(n); return x.length && y.length && !y.some(v => x.some(w => Math.abs(v - w) <= 10)); }) ? '크기' : '';   /* 모리침대 735 = 단품명 730 */
  }
  const 뼈 = 명 => 명.replace(/크림버치/g, '크림').replace(new RegExp(모든색, 'gi'), '').replace(/(?<!\d)\d{3,4}(?!\d)|[^\p{L}\p{N}()]/gu, '');
  function 고친후보(명, 코드들, 코드명){
    const 뼈들 = new Set(코드들.map(c => 코드명.get(c)).filter(Boolean).map(뼈));
    return [...코드명].filter(([c, n]) => !코드들.includes(c) && 뼈들.has(뼈(n)) && !다름(명, [n])).map(([c]) => c);
  }
  const 가름 = 명 => [...이름색(명).sort(), ...크기(명).sort()].join();   /* 같은 코드가 적힌 다른 색·크기 줄을 따로 두는 열쇠 */
  const 것 = { 찾기, 어긋남, 엣지필름, 다름, 고친후보, 가름 };
  if(typeof module !== 'undefined') module.exports = 것; else window.수입단서 = 것;
})();
