/* 부속따름.js v4 (12-27) — v4: 재단 _전체 에 사이즈마다 고른 값(출고분할·출고부속, 로앤·이룸과 같은 꼴)이 있으면 그 줄은 그 값, 없으면 전처럼 품목명 값(분할·부속).
   부속따름.js v3 (12-27) — v3: 품목명 끝이 LR 인데 한쪽 이름만 고른 줄 = 좌우 둘로 봄(측판R → 측판R·측판L) · 위아래 차례만 다른 좌우는 같은 값.
   부속따름.js v2 (12-27) — v2: 품목명 끝 영어 풀이는 안 봄(「지판(bottom)」 = 「지판」).
   부속따름.js v1 (12-27) — 로앤·이룸산업·에이엠티 재단 명세의 부속설정(부속명·분할)을 제품명·품목명·사이즈가 같은 다른 줄이 따라 보임. 사장님 「이룸로앤에이엠티 명세서 동일한 제품명 사이즈 에부속설정 했는데 왜 같은곳에 전염이 안되지??」
   전: 고르는 순간 고른 단품 묶음까지 똑같은 줄에만 번짐(부속명통일 v14) — 단품이 안 골라진 줄 · 같은 제품명의 ±2mm 줄 · 나중에 들어온 줄 · 에이엠티 재단은 빠졌음.
   규칙: 사람이 부속명·분할을 넣은 적 없는 줄만 따름(회색 · 창고에 안 씀 → 원래 줄을 고치거나 풀면 같이 바뀜). 따르는 줄은 사람 값만 봄(따른 줄을 또 따르지 않음).
     같은 줄 = 제품명(띄어쓰기 무시) + 품목명(띄어쓰기·괄호 꼴 무시 · 가와 = 측판 · 속가와 = 중측판 · 끝 L/R 은 같은 쪽끼리, LR·표시 없음 = 양쪽) + 사이즈(똑같음 먼저 → ±2mm · 돌림).
     품목명을 같이 보는 까닭 = 상판·지판처럼 사이즈가 같은 다른 부속이 있음. 값이 서로 다르면 안 따르고 까닭만 남김.
     재단 부속명은 「같은 품목명 = 모든 제품」 값이라 로앤·이룸 값이 없을 때만 봄.
   쓰는 법: const 따 = 부속따름.만들기({ 쪽:'로앤'|'이룸'|'재단', 다시 }) · 따.듣기(db, fb) · 따.찾기(제 값(_전체) | null, 제품명, 품목명, 사이즈) → { 분, 부:{'', 위, 아래}, 근:[글] } | { 갈:[글] } | null */
(function(){
  const 뿌리 = ['artifacts','vivivic-4b7ef','public','data'];
  const 두수 = s => { const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*[*xX×]\s*(\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
  const 제열 = p => String(p ?? '').normalize('NFC').replace(/\s+/g, '').toLowerCase();
  const 별명 = { '가와':'측판', '속가와':'중측판' };
  function 품열(m){
    let t = String(m ?? '').normalize('NFC').replace(/\([A-Za-z]{3,}\)/g, '').replace(/[\s()[\]/]/g, '').toUpperCase(), 쪽 = '';
    const 양 = t.replace(/LR+$/, ''); if(양 !== t) t = 양; else { const x = t.match(/^(.+)([LR])$/); if(x){ t = x[1]; 쪽 = x[2]; } }
    return (별명[t] || t) + '\t' + 쪽;
  }
  const 차 = (a, b) => Math.min(Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1])), Math.max(Math.abs(a[1]-b[0]), Math.abs(a[0]-b[1])));
  const 찬 = o => Object.keys(o).length > 0;
  /* 로앤·이룸 _전체 → 사람이 넣은 줄 */
  function 줄값(값, 쪽){
    const 표 = new Map(), 줄 = k => { const b = k.split('\t').slice(0, 3).join('\t'); return 표.get(b) || 표.set(b, { 분:null, 부:{} }).get(b); };
    for(const [k, v] of Object.entries((값 && 값.출고분할) || {})) if(v) 줄(k).분 = v;
    for(const [k, v] of Object.entries((값 && 값.출고부속) || {})) if(v) 줄(k).부[k.split('\t')[3] || ''] = String(v);
    const o = [];
    for(const [k, x] of 표){ const [p, m, 사] = k.split('\t'), s = 두수(사); if(!p || !s || (!x.분 && !찬(x.부))) continue;
      const 하 = x.부['']; if(!x.분 && 하 && !x.부.위 && !x.부.아래 && /(L\/?R|R\/?L|좌\/?우)$/.test(m.trim()) && /[^LR][LR]$/.test(하)){ const 바 = 하.slice(0, -1); x.분 = { 방식:'반' }; x.부 = { 위:바 + 'R', 아래:바 + 'L' }; }   /* v3 */
      o.push({ 쪽, p, m, 사, s, 분:x.분 || (x.부.위 || x.부.아래 ? { 방식:'반' } : null), 부:x.부 }); }   /* 자동분할 위에 이름만 넣은 줄 = 나눔 */
    return o;
  }
  /* 재단 달 문서 → [[제품명, 품목, 사이즈]] — 합친 칸(g)은 윗줄 값 */
  function 재단줄(d){
    const 칸 = d.칸 || [], 자 = ['제품명', '품목', '사이즈'].map(k => 칸.indexOf(k)), 앞 = ['', '', '']; if(자.some(i => i < 0)) return [];
    let 윗 = null; return (d.줄 || []).map(r => { 자.forEach((i, j) => { if(!(윗 && r.g && 윗.g && r.g[i] === 윗.g[i])) 앞[j] = String(r.v[i] ?? '').trim(); }); 윗 = r; return [...앞]; });
  }
  function 재단값(값, 줄들){
    const 분 = (값 && 값.분할) || {}, 부 = (값 && 값.부속) || {}, 본 = new Set(), o = 줄값(값, '재단'), 새 = new Set(['출고분할', '출고부속'].flatMap(칸 => Object.keys((값 && 값[칸]) || {}).map(k => k.split('\t').slice(0, 3).join('\t'))));   /* v4 */
    for(const [p, m, 사] of 줄들 || []){ const k = [p, m, 사].join('\t'), s = 두수(사); if(!p || !s || 본.has(k) || 새.has([p, m, s.join('*')].join('\t'))) continue; 본.add(k);
      const 나 = 분[m] || null, b = {}; for(const 반 of 나 ? ['위', '아래'] : ['']){ const v = 부[m + (반 ? '\t' + 반 : '')]; if(v) b[반] = String(v); }
      if(나 || 찬(b)) o.push({ 쪽:'재단', p, m, 사, s, 분:나, 부:b }); }
    return o;
  }
  function 만들기(o){
    const 남 = {}, 재 = { 값:null, 줄:null }; let 표 = null, 표값 = null, 기 = new Map();
    const 바뀜 = () => { 표 = null; if(o.다시) o.다시(); };
    function 듣기(db, fb){
      for(const 쪽 of ['로앤', '이룸']) if(쪽 !== o.쪽) fb.onSnapshot(fb.doc(db, ...뿌리, `발주역입력_${쪽}_품목명`, '_전체'), s => { 남[쪽] = (s.exists() && s.data()) || {}; 바뀜(); }, () => {});
      if(o.쪽 === '재단') return;
      fb.onSnapshot(fb.doc(db, ...뿌리, '발주역입력_재단_품목명', '_전체'), s => { 재.값 = (s.exists() && s.data()) || {}; if(재.줄) 바뀜(); }, () => {});
      fb.getDocs(fb.collection(db, ...뿌리, '발주역입력_재단')).then(q => { 재.줄 = q.docs.filter(d => !d.id.startsWith('_')).flatMap(d => 재단줄(d.data() || {})); 바뀜(); }).catch(() => {});
    }
    function 찾기(값, p, m, 사){
      const s = 두수(사); if(!p || !s) return null;
      if(!표 || 표값 !== 값){ 표 = new Map(); 표값 = 값; 기 = new Map();
        for(const x of [...(o.쪽 === '재단' ? [] : 줄값(값, o.쪽)), ...Object.entries(남).flatMap(([쪽, v]) => 줄값(v, 쪽)), ...재단값(재.값, 재.줄)]){ const k = 제열(x.p) + '\t' + 품열(x.m); (표.get(k) || 표.set(k, []).get(k)).push(x); } }
      const k = [p, m, 사].join('\t'); if(기.has(k)) return 기.get(k);
      const 다 = 표.get(제열(p) + '\t' + 품열(m)) || []; let 맞 = [];
      for(const f of [x => 차(x.s, s) === 0, x => 차(x.s, s) <= 2]) for(const 재쪽 of [false, true]) if(!맞.length) 맞 = 다.filter(x => (x.쪽 === '재단') === 재쪽 && f(x));
      const 꼴 = x => JSON.stringify([!!x.분 && x.분.방식 !== '안나눔', x.부[''] || '', ...[x.부.위 || '', x.부.아래 || ''].sort()]);
      const 글 = x => `${x.쪽 === '재단' ? '에이엠티 재단' : x.쪽} · ${x.p} · ${x.m} ${x.사}`, 가 = new Set(맞.map(꼴));
      let r = null;
      if(가.size > 1) r = { 갈:맞.map(x => (Object.values(x.부).join('·') || (x.분 ? '분할' : '')) + ' ← ' + 글(x)) };
      else if(맞.length) r = { 분: 맞.every(x => JSON.stringify(x.분) === JSON.stringify(맞[0].분)) ? 맞[0].분 : { 방식:'반' }, 부:맞[0].부, 근:맞.map(글) };
      기.set(k, r); return r;
    }
    return { 듣기, 찾기, _넣기(쪽, 값, 줄){ if(쪽 === '재단'){ 재.값 = 값; 재.줄 = 줄; } else 남[쪽] = 값; 표 = null; } };   /* _넣기 = 시험 */
  }
  const 몇줄 = l => [...new Set(l)].slice(0, 5).concat(new Set(l).size > 5 ? ['외 ' + (new Set(l).size - 5) + '줄'] : []).join('\n');
  window.부속따름 = { 만들기, 몇줄, 재단줄 };
})();
