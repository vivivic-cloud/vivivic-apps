/* 상품매출처.js — 단품 → 벤더피아 판매 상품 → 매출처 (수입관리 단품매칭). 시험 = node tools/상품매출처시험.mjs
   사장님 12-31 「단품매칭에 상품연결해 상품마다 그리고 연결된 매출처도 찾아야해」 · 「벤더피아연동 프로그램 엠디팀 박스에 사방넷 상황을 볼 수 있어 이곳이 더 정확해」
   자료 = 엠디팀 「상품명별 매출처」 와 같은 창고 mdteam_inghome_mall (꼴은 벤더피아연동/CLAUDE.md, 저절로 안 바뀜). 읽기만.
   매출처 = 사방넷 연결(옵션까지, 또는 상품만 연결 + 그 몰 주문 있음) → `몰`
          · 벤더피아에만 있는 것(쿠팡로켓·오프라인처럼 사방넷을 안 거침) → `벤`
          · 사방넷에 상품만 연결되고 주문이 없는 것 → `전`(이 옵션이 팔리는지 모름)
          · 벤더피아 매출처가 「사방넷」 뿐이고 이어진 몰이 없는 것 → `사방넷`, 마지막 판매는 `지난`(창고 `_지난매출처`.글 = {소문자 상품코드: [[몰, 'YY.MM'], …]} 최근 먼저) */
(() => {
  const 키 = c => String(c ?? '').trim().toLowerCase();
  const 같은몰 = { 'Cafe24(신) 유튜브쇼핑': '카페24', 'GS shop': 'GSShop', '29cm': '29CM', HMall: '현대홈쇼핑', '포천_쇼룸': '포천-쇼룸', '롯데백화점-수원': '수원-롯데백화점', '스타필드-안성': '안성-스타필드', '협찬-인플루언서': '인플루언서협찬', '카카오몰': '카카오톡스토어', 'ESM지마켓': 'G마켓', 'ESM옥션': '옥션', 'CJ홈쇼핑': 'CJ온스타일' };
  const 몰이름 = t => 같은몰[t] || String(t).replace(/\((?:신|\d+|메인몰|멀티몰)\)$/, '');
  /* 문서 = {info, c1…cn, sabang} → 상품코드 → {몰, 벤, 전} */
  function 짓기(문서, 지난표 = {}){
    let j = ''; for(let i = 1; i <= Number(문서.info.n); i++) j += 문서['c' + i].j;
    const 벤 = JSON.parse(j), 사 = JSON.parse(문서.sabang.j), 맵 = new Map(), 이름들 = (번호, 표) => [...new Set((번호 || []).map(i => 몰이름(표[i])))];
    for(const [, 코드들] of 벤.줄) for(const [코드, , 매출처, 주문] of 코드들) 맵.set(키(코드), { 사방넷: (매출처 || []).some(i => 벤.매출처[i] === '사방넷'), 등록: 이름들(매출처, 벤.매출처).filter(m => m !== '사방넷'), 주문: 이름들(주문, 벤.몰) });
    for(const [코드, [연결, 상품만]] of Object.entries(사.코드)){ const r = 맵.get(키(코드)) || { 등록: [], 주문: [] }; r.연결 = 이름들(연결, 사.몰); r.상품만 = 이름들(상품만, 사.몰); 맵.set(키(코드), r); }
    return 코드 => {
      const { 사방넷 = false, 등록 = [], 주문 = [], 연결 = [], 상품만 = [] } = 맵.get(키(코드)) || {};
      const 몰 = [...new Set([...연결, ...상품만.filter(m => 주문.includes(m))])], 벤 = [...new Set([...주문, ...등록])].filter(m => !몰.includes(m));
      return { 몰, 벤, 전: 상품만.filter(m => !몰.includes(m) && !벤.includes(m)), 사방넷, 지난: 지난표[키(코드)] || [] };
    };
  }
  /* 단품코드들 → 상품명마다 한 줄 [{이름, 코드들, 몰, 벤, 전}] — 판매중만, 단품이 많이 든 상품 먼저. 개인결제·협찬·기부처럼 파는 상품이 아닌 줄은 뺌 */
  const 안팜 = /개인결제|협찬|기부|구세군|배송비/;
  function 줄들(코드들, 상품들, 매출처){
    const 맵 = new Map();
    for(const c of 코드들) for(const p of 상품들(c)){
      if(p.상태 !== '판매중' || 안팜.test(p.이름)) continue;
      const 이름 = p.이름.trim(); if(!맵.has(이름)) 맵.set(이름, { 이름, 코드들: new Set(), 든: new Set() });
      맵.get(이름).코드들.add(p.코드); 맵.get(이름).든.add(키(c));
    }
    return [...맵.values()].map(r => {
      const 답 = { 이름: r.이름, 코드들: [...r.코드들], 든: r.든.size, 몰: [], 벤: [], 전: [], 사방넷: false, 지난: null };
      if(매출처) for(const c of 답.코드들){ const m = 매출처(c); 답.사방넷 ||= m.사방넷; if(m.지난[0] && (!답.지난 || m.지난[0][1] > 답.지난[1])) 답.지난 = m.지난[0]; }
      if(매출처) for(const 갈 of ['몰', '벤', '전']) for(const c of 답.코드들) for(const m of 매출처(c)[갈]) if(![답.몰, 답.벤, 답.전].some(a => a.includes(m))) 답[갈].push(m);
      return 답;
    }).sort((a, b) => b.든 - a.든 || b.몰.length - a.몰.length);
  }
  const 것 = { 짓기, 줄들, 몰이름 };
  if(typeof module !== 'undefined') module.exports = 것; else window.상품매출처 = 것;
})();
