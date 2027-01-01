/* 단품검색.js v1 (12-23) — 단품 검색 글 → 맞는 단품(한 벌). 로앤·이룸산업·에이엠티가공 「단품 추가」 칸 + 단품찾기.js 드롭이 같이 씀.

   맞음 = 띄어 친 낱말이 모두 단품명 또는 단품코드에 든 것(차례·띄어쓰기·대소문자 상관없음).
     하나도 없으면 붙여 친 글로 보고 한글·숫자·영문 조각으로 나눠(「렌지대600」 → 렌지대 · 600, 기호는 안 봄) 조각이 모두 든 것. 그것도 없으면 빈 목록 — 일부만 맞는 단품은 안 넣음.
   쓰는 법: 단품검색.찾기([{이름, 코드}…], 글) → 맞는 것(차례 그대로, 글이 비면 전부) */
(function(){
  const 펴 = s => String(s ?? '').normalize('NFC').toLowerCase();   /* NFC = 맥에서 복사한 풀어쓴 한글 */
  const 붙 = s => 펴(s).replace(/\s+/g, '');
  function 찾기(목, 글){
    const 낱 = 펴(글).split(/\s+/).filter(Boolean); if(!낱.length) return 목.slice();
    const 표 = 목.map(d => [d, 붙(d.이름), 붙(d.코드)]);
    const 고름 = 들 => 표.filter(([, 이, 코]) => 들.every(w => 이.includes(w) || 코.includes(w))).map(x => x[0]);
    const 맞 = 고름(낱); if(맞.length) return 맞;
    const 조 = 펴(글).match(/[가-힣]+|[0-9]+|[a-z]+/g) || [];
    return 조.length ? 고름(조) : [];
  }
  window.단품검색 = { 찾기 };
})();
