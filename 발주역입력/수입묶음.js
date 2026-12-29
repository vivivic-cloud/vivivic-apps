/* 수입묶음.js v3 (12-27) — 서류상 제품명의 적는 꼴만 다른 것(띄어쓰기·줄바꿈·적은 차례·영어 옆에 같은 뜻 한글을 덧붙인 것)을 한 제품명으로 묶음(수입관리 「단품매칭」·월별 글 목록).
   한글에 영어에 없는 말(프레임·완조립·크기·색)이 하나라도 있으면 안 묶음 — 모르는 말도 안 묶음.
   묶기([{키, 거, 명, 홀, 표, 코드, 약, 적힌}]) → {대표: Map(명키 → 대표키), 갈린: [[키…]…], 겹: Set(키)} · 코드 = 서류 코드·사람이 이은 단품('a+b', 없으면 '') · 약 = 짐작으로 이은 단품(코드가 없을 때만 봄).
   적힌 = 그 줄 서류에 적힌 단품코드 [] — 이름에서 그 코드를 뺀 꼴이 같은 이름도 같은 제품(v2). 같은 이름에 다른 코드가 적힌 서류가 있으면 안 이음.
   꼴이 같아도 서로 다른 단품에 이어져 있으면 묶지 않고 `갈린` 으로 알림.
   홀(색·제품군이 안 적혀 도구가 차수마다 가른 이름)도 같은 이름이면 묶음(v3 — 12-27 사장님 「한번 연결하면 동일한 서류제품명이라면 동시적용되게」).
   다만 한 서류(표)에 같은 이름이 여러 줄이면 서로 다른 제품이라 안 묶고 `겹` 으로 알림(모리침대 머스타드·오트 = 이름은 같고 색은 이름 없는 칸에만 있음). */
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
  /* 이름에서 적힌 코드(뒤에 붙은 「(프레임)」 꼴 풀이까지)를 뺀 꼴 */
  const 코드뺀 = (명, 적힌) => 꼴(적힌.reduce((s, c) => s.replace(new RegExp('(?<![\\p{L}\\p{N}])' + c.split(/[^\p{L}\p{N}]+/u).filter(Boolean).join('[^\\p{L}\\p{N}\\s]') + '(?![\\p{L}\\p{N}])(\\s*\\([^)]*\\))?', 'giu'), ' '), String(명).normalize('NFKC')));
  function 묶기(이름들){
    const 위 = new Map(), 찾 = k => { while(위.get(k) !== k) k = 위.get(k); return k; }, 첫 = new Map(), 코 = new Map(), 약 = new Map();
    const 담 = (맵, k, v) => { if(!맵.has(k)) 맵.set(k, new Set()); 맵.get(k).add(v); }, 모은 = (맵, 들) => new Set(들.flatMap(k => [...(맵.get(k) || [])]));
    for(const n of 이름들){ if(!위.has(n.키)) 위.set(n.키, n.키); if(n.코드) 담(코, n.키, n.코드); else if(n.약) 담(약, n.키, n.약); }
    for(const n of 이름들){
      const f = 꼴(n.명); if(n.홀 || !f) continue;
      const a = n.거 + '\n' + f; if(첫.has(a)) 위.set(찾(n.키), 찾(첫.get(a))); else 첫.set(a, n.키);
    }
    const 모으기 = () => { const 모 = new Map(); for(const k of 위.keys()) 담(모, 찾(k), k); return [...모.values()].map(s => [...s]); }, 갈린 = [];
    for(const 들 of 모으기()){
      const 센 = 모은(코, 들); if(들.length > 1 && (센.size || 모은(약, 들).size) > 1){ 갈린.push(들); for(const k of 들) 위.set(k, k); }
    }
    const 겹 = new Set(), 같은 = new Map(); for(const n of 이름들){ const f = 꼴(n.명); if(f) 담(같은, n.거 + '\n' + f, n); }
    for(const ns of 같은.values()){
      const 들 = [...ns], 홀키 = 들.filter(n => n.홀).map(n => n.키); if(!홀키.length) continue;
      if(new Set(들.map(n => n.표 + '\n' + n.키)).size > new Set(들.map(n => n.표)).size){ for(const k of 홀키) 겹.add(k); continue; }
      const 뿌 = new Set(들.map(n => 찾(n.키))), 온 = [...위.keys()].filter(k => 뿌.has(찾(k))); if(뿌.size < 2) continue;
      if((모은(코, 온).size || 모은(약, 온).size) > 1) 갈린.push(온); else for(const k of 뿌) 위.set(k, 찾(들[0].키));
    }
    const 적 = new Map(); for(const n of 이름들) if(n.적힌 && n.적힌.length){ const f = 코드뺀(n.명, n.적힌); if(f) 담(적, n.거 + '\n' + f, n); }
    for(const [a, ns] of 적){
      const 값 = new Set([...ns].map(n => n.코드)), 들 = [첫.get(a), ...[...ns].map(n => n.키)].filter(Boolean); if(!첫.has(a) || 값.size > 1) continue;
      const 뿌 = new Set(들.map(찾)), 온 = [...위.keys()].filter(k => 뿌.has(찾(k)));
      if(모은(코, 온).size === 1) for(const k of 뿌) 위.set(k, 찾(들[0]));
    }
    const 대표 = new Map(); for(const 들 of 모으기()) for(const k of 들) 대표.set(k, 들[0]);
    return { 대표, 갈린, 겹 };
  }
  const 것 = { 꼴, 묶기 };
  if(typeof module !== 'undefined') module.exports = 것; else window.수입묶음 = 것;
})();
