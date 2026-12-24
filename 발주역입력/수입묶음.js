/* 수입묶음.js v1 (12-24) — 서류상 제품명의 적는 꼴만 다른 것(띄어쓰기·줄바꿈·적은 차례·영어 옆에 같은 뜻 한글을 덧붙인 것)을 한 제품명으로 묶음(수입관리 「단품매칭」·월별 글 목록).
   한글에 영어에 없는 말(프레임·완조립·크기·색)이 하나라도 있으면 안 묶음 — 모르는 말도 안 묶음.
   묶기([{키, 거, 명, 홀, 코드}]) → {대표: Map(명키 → 대표키), 갈린: [[키…]…]} · 코드 = 이미 이은 단품('a+b', 없으면 '').
   꼴이 같아도 서로 다른 단품에 이어져 있으면 묶지 않고 `갈린` 으로 알림. 홀(그 차수에서만 묶는 이름)은 안 묶음. */
(function(){
  const 뜻 = { 모든랙: '', 올: '', 시스템: 'system', 단: 'tier', 행거: 'hanger', 책장: 'bookshelf', 코너: 'corner', 독립형: 'corner', 연결형: 'connector', 바퀴형: 'rolling', 서랍: 'drawer',
    화이트: 'white', 블랙: 'black', 실버: 'silver', 엣지: 'edge', 철제: 'steel', 스테인리스: 'stainless', 프레임: 'frame', 선반: 'shelf', 측면: 'side', 공용: 'common', 책상: 'desk', 상판: 'top' };
  const 말들 = Object.keys(뜻).sort((a, b) => b.length - a.length), 색 = new Set(['white', 'black', 'silver']);
  const 색줄 = 들 => 들.filter(w => 색.has(w)).filter((w, i, a) => w !== a[i - 1]).join();
  function 옮기기(글){   /* 한글·숫자 → 영어 낱말들, 모르는 말이 있으면 null */
    const 결 = [];
    for(let t of 글.match(/[가-힣]+|\d+|[^가-힣\d\s\p{P}\p{S}]+/gu) || []){
      if(/^\d/.test(t)){ 결.push(t); continue; }
      while(t){ const w = 말들.find(w => t.startsWith(w)); if(!w) return null; if(뜻[w]) 결.push(뜻[w]); t = t.slice(w.length); }
    }
    return 결;
  }
  function 꼴(명){
    const 조각 = String(명).normalize('NFKC').split(' · ').map(s => s.trim()).filter(Boolean), 한 = s => /[가-힣]/.test(s), 영 = 조각.filter(s => !한(s)), 영말 = 영.join(' ').toLowerCase().match(/[a-z]+|\d+/g) || [];
    const 덧 = 조각.filter(한).map(옮기기), 같음 = 영말.some(w => w.length > 3) && 덧.every(d => d && d.every(w => 영말.includes(w)) && (!색줄(d) || 색줄(d) === 색줄(영말)));
    return (같음 ? 영 : 조각).flatMap(s => {
      const 결 = []; let 앞 = null;
      for(const t of s.toLowerCase().replace(/(\d)\s*mm(?![a-z])/g, '$1').match(/[가-힣]+|[^가-힣\s\p{P}\p{S}]+/gu) || []){ const h = 한(t); if(h === 앞) 결[결.length - 1] += t; else 결.push(t); 앞 = h; }
      return 결;
    }).sort().join('|');
  }
  function 묶기(이름들){
    const 위 = new Map(), 찾 = k => { while(위.get(k) !== k) k = 위.get(k); return k; }, 첫 = new Map(), 코 = new Map();
    for(const n of 이름들){ if(!위.has(n.키)) 위.set(n.키, n.키); if(n.코드){ if(!코.has(n.키)) 코.set(n.키, new Set()); 코.get(n.키).add(n.코드); } }
    for(const n of 이름들){
      const f = 꼴(n.명); if(n.홀 || !f) continue;
      const a = n.거 + '\n' + f; if(첫.has(a)) 위.set(찾(n.키), 찾(첫.get(a))); else 첫.set(a, n.키);
    }
    const 모 = new Map(), 대표 = new Map(), 갈린 = [];
    for(const k of 위.keys()){ const r = 찾(k); if(!모.has(r)) 모.set(r, []); 모.get(r).push(k); }
    for(const 들 of 모.values()){
      const 다름 = 들.length > 1 && new Set(들.flatMap(k => [...(코.get(k) || [])])).size > 1; if(다름) 갈린.push(들);
      for(const k of 들) 대표.set(k, 다름 ? k : 들[0]);
    }
    return { 대표, 갈린 };
  }
  const 것 = { 꼴, 묶기 };
  if(typeof module !== 'undefined') module.exports = 것; else window.수입묶음 = 것;
})();
