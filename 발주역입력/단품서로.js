/* 단품서로.js v2 (12-27) — v2: 다른 쪽에 로앤 · 이룸 더함 · 서.똑(제품명)(단품추천.js 가 읽기만 · 서로 따르는 것은 전처럼 재단 ↔ 에이엠티만).
   단품서로.js v1 (12-23) — 재단 세부내역 ↔ 에이엠티 그외가공 단품 연결을 서로 적용(보이기). 사장님 「에이엠티 단품 선택시 동일한 제품명의 재단에 적용되는지」 · 「또는 재단에서 상호적용」 → 「확인 (서로 적용)」.
   규칙: 제품명이 같으면(띄어쓰기 무시) 이 쪽에서 사람이 고른 적 없는 제품명은 다른 쪽에서 고른 단품을 그대로 따른다. 이 쪽에서 고르거나 뺀 제품명(단품들 칸이 있음 — 다 빼서 비어도)은 안 따름.
   따른 단품은 창고에 안 쓴다 → 다른 쪽에서 바꾸거나 빼면 같이 바뀌고, 따른 것끼리 돌지 않는다. 이 쪽에서 더하거나 빼는 순간 그 목록이 이 쪽 값으로 저장된다.
   쓰는 법: const 서 = 단품서로.듣기(db, fb, 다른 쪽 '재단'|'에이엠티'|'로앤'|'이룸', 바뀐 열쇠 Set => …) · 서.단품(제품명) → [{코드, 이름}] · 서.열쇠들() · 서.약(처음 읽음 — 못 읽어도 풀림) */
(function(){
  if(window.단품서로) return;
  const 자리 = n => ['artifacts','vivivic-4b7ef','public','data', { 재단:'발주역입력_단품연결', 에이엠티:'발주역입력_에이엠티가공_단품', 로앤:'발주역입력_로앤_단품', 이룸:'발주역입력_이룸_단품' }[n]];
  const 열쇠 = p => String(p ?? '').normalize('NFC').replace(/\s+/g, '');
  const 고른적 = x => Array.isArray(x.단품들) || !!x.단품코드;
  const 단품들 = x => (Array.isArray(x.단품들) ? x.단품들 : x.단품코드 ? [x] : []).filter(d => d && d.단품코드).map(d => ({ 코드:String(d.단품코드), 이름:String(d.단품명 || '') }));
  function 듣기(db, fb, 쪽, 바뀌면){
    let 표 = new Map(), 똑표 = new Map(), 풀; const 약 = new Promise(r => 풀 = r);
    fb.onSnapshot(fb.collection(db, ...자리(쪽)), q => {
      const 새 = new Map(), 때 = new Map(); 똑표 = new Map();
      q.docs.forEach(c => { const x = c.data() || {}, k = 열쇠(x.제품명), 들 = 단품들(x), t = String(x.고친때 || ''); if(들.length) 똑표.set(String(x.제품명), 들); if(!k || !들.length || (때.has(k) && 때.get(k) >= t)) return; 새.set(k, 들); 때.set(k, t); });   /* 띄어쓰기만 다른 제품명이 여럿 = 나중에 고친 것 */
      const 글 = l => JSON.stringify(l || []), 바뀐 = new Set([...표.keys(), ...새.keys()].filter(k => 글(표.get(k)) !== 글(새.get(k))));
      표 = 새; 풀(); if(바뀐.size && 바뀌면) 바뀌면(바뀐);
    }, () => 풀());
    return { 단품:p => 표.get(열쇠(p)) || [], 똑:p => 똑표.get(String(p)) || [],   /* 똑 = 글자까지 같은 제품명 */
      열쇠들:() => [...표.keys()], 약 };
  }
  window.단품서로 = { 듣기, 열쇠, 고른적 };
})();
