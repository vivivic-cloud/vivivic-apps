/* 수입단서.js v3 (12-27) — 벤더피아 구매입고를 단서로 서류상 제품명 ↔ 단품 후보 찾기 (수입관리 「단품매칭」).
   ① 차수마다 그 서류와 수량·이름이 가장 많이 겹치는 구매입고(PO번호) 하나를 고르고(이름이 하나도 안 겹치면 안 씀) ② 그 안에서 수량이 같은 단품을 후보로 낸다. v2(12-25): 품번(적힌)이나 이름이 비슷한 단품(후보)이 있으면 그 이름 후보 안에서만 고름 — 수량만 같은 딴 제품은 안 냄.
   색이나 크기 숫자가 서로 다르게 적힌 단품은 뺀다. 후보만 내고 연결은 사람이 누른다. 단가는 받지도 쓰지도 않는다.
   이름들 = [{키, 명, 색[], 후보[] = 이름이 비슷하거나 이미 맞은 단품코드, 나온:[{차수, 날짜, 양}]}] · 입고 = [{po, 코드, 이름, 날, 발주, 입고}] → Map(키 → [{코드, 번, 이름도, 까닭}])
   v3(12-27): 엣지필름(명, 코드명) — 서류 이름의 색·두께·폭(「엣지필름(화이트) · 1*18T 용」)이 단품명(「수입1T*18mm용 화이트」)과 모두 같은 단품코드들. 색은 글자까지 같아야(화이트 ≠ 화이트오크). */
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
  const 것 = { 찾기, 어긋남, 엣지필름 };
  if(typeof module !== 'undefined') module.exports = 것; else window.수입단서 = 것;
})();
