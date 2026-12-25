/* 발주역입력/주문묶기.js — 벤더피아 주문(하루 단위로 묶은 줄)을 단품으로 풀어 주문관리(발주준비.html?주문) 창고 문서로 묶는다. 셈만 하고 아무 데도 쓰지 않는다.
   넣는 것
     날들     [[날짜, 줄들]] — 줄 = [CS, 매출처, 상품코드, 상품명, 단품구성, 주문 줄 수, 수량] (맥 크롬 vendorpia.com IndexedDB `vg주문관리`/`날` 의 `줄`)
     상품줄   납품내역_상품목록 의 줄 "상품코드\t상품명\t판매상태\t단품코드,단품코드,…"(같은 단품 두 번 = 2개)
     단품줄   납품내역_단품목록 의 줄 "단품코드\t단품명\t판매상태\t양품수"
     매입처   {단품코드: 매입처}
   잇는 차례(짐작 없음 — 코드는 앞뒤 빈칸 떼고 소문자로 견줌)
     같음     주문의 단품구성 = 지금 연결 → 지금 연결
     다름     단품구성의 이름이 모두 단품목록에 있으나 지금 연결과 다름 → 주문 때 구성
     이름     단품구성에 단품목록에 없는 이름(또는 같은 이름의 단품이 여럿)이 있음 → 지금 연결 + 확인 필요
     단품없음 연결된 단품이 단품목록에 없음 → 지금 연결 + 확인 필요
     상품없음 상품코드가 상품목록에 없음 → 「단품 연결 없음」
   나오는 것 { 달: {월: {월, 합계, 줄}}, 상품: {월: [문서 줄 묶음…]}, 셈 } — 금액·고객·매출처 없음. */
(function (밖) {
  const 트 = v => String(v ?? '').trim(), 키 = v => 트(v).toLowerCase(), 이름키 = v => 트(v).replace(/\s+/g, ' ');
  const 연결없음 = '단품 연결 없음', 매입처없음 = '매입처 없음', 문서크기 = 700000;

  /* 「가+나+다」 → 등록된 단품명 목록. 이름 안에도 + 가 있어 긴 이름부터 맞춰 본다. 다 못 맞추면 null */
  function 구성끊기(글, 이름들) {
    const 조각 = 트(글).split('+'), 못 = new Set();
    const 간다 = i => {
      if (i === 조각.length) return [];
      if (못.has(i)) return null;
      for (let j = 조각.length; j > i; j--) {
        const 이름 = 이름키(조각.slice(i, j).join('+'));
        if (이름 && 이름들.has(이름)) { const 뒤 = 간다(j); if (뒤) return [이름, ...뒤]; }
      }
      못.add(i); return null;
    };
    return 간다(0);
  }

  function 묶기({ 날들, 상품줄, 단품줄, 매입처 = {} }) {
    const 단품 = new Map(), 이름들 = new Map(), 상품 = new Map(), 매 = new Map(Object.entries(매입처).map(([c, v]) => [키(c), 트(v)]));
    for (const s of 단품줄) { const [c, n] = s.split('\t'), k = 키(c); if (!k || 단품.has(k)) continue;
      단품.set(k, { 번: 트(c), 명: 트(n) }); const 이 = 이름키(n); if (!이름들.has(이)) 이름들.set(이, []); 이름들.get(이).push(k); }
    for (const s of 상품줄) { const [c, , , 들] = s.split('\t'); if (키(c)) 상품.set(키(c), (들 || '').split(',').map(키).filter(Boolean)); }

    const 외움 = new Map(), 꼴 = 들 => [...들].sort().join('\n');
    const 풀기 = (코드, 구성) => {
      const 열쇠 = 키(코드) + '\t' + 구성; if (외움.has(열쇠)) return 외움.get(열쇠);
      const 연결 = 상품.get(키(코드)); let 답;
      if (!연결 || !연결.length) 답 = { 갈래: '상품없음', 단: [] };
      else if (연결.some(k => !단품.has(k))) 답 = { 갈래: '단품없음', 단: 연결 };
      else {
        const 이름 = 구성끊기(구성, 이름들), 지금 = 연결.map(k => 이름키(단품.get(k).명));
        if (!이름) 답 = { 갈래: '이름', 단: 연결, 개수다름: 트(구성).split('+').length !== 지금.join('+').split('+').length };
        else if (꼴(이름) === 꼴(지금)) 답 = { 갈래: '같음', 단: 연결 };
        else { const 코들 = 이름.map(n => { const 후 = 이름들.get(n), 이은 = 후.filter(k => 연결.includes(k)); return 후.length === 1 ? 후[0] : 이은.length === 1 ? 이은[0] : null; });
          답 = 코들.includes(null) ? { 갈래: '이름', 단: 연결, 같은이름: true } : { 갈래: '다름', 단: 코들 }; }
      }
      외움.set(열쇠, 답); return 답;
    };

    const 달 = new Map(), 셈 = { 전체: {}, 정상: {}, 같은이름: 0, 개수다름: 0 };
    for (const [날, 줄들] of 날들) {
      const m = 날.slice(0, 7); if (!달.has(m)) 달.set(m, { 합계: { 주문: 0, 정상: 0, 취소등: 0, 확인: 0 }, 줄: new Map() });
      const 이달 = 달.get(m);
      for (const [cs, , 코드, 상명, 구성, 건, 량] of 줄들) {
        const { 갈래, 단, 같은이름, 개수다름 } = 풀기(코드, 구성), 정 = !트(cs), 확 = 갈래 !== '같음' && 갈래 !== '다름';
        셈.전체[갈래] = (셈.전체[갈래] || 0) + 건; if (정) 셈.정상[갈래] = (셈.정상[갈래] || 0) + 건;
        if (같은이름) 셈.같은이름 += 건; if (개수다름) 셈.개수다름 += 건;
        const 합 = 이달.합계; 합.주문 += 건; if (정) 합.정상 += 건; else 합.취소등 += 건; if (확) 합.확인 += 건;
        const 수 = new Map(); for (const k of 단) 수.set(k, (수.get(k) || 0) + 1);
        if (갈래 === '상품없음') 수.set('\n' + 키(코드), 1);   /* 줄바꿈 = 단품코드와 안 겹치는 표식 */
        for (const [k, n] of 수) {
          const 없 = k[0] === '\n', d = 단품.get(k);
          if (!이달.줄.has(k)) 이달.줄.set(k, { 사: 없 ? 연결없음 : 매.get(k) || 매입처없음, 번: 없 ? 트(코드) : d ? d.번 : k, 명: 없 ? 트(상명) : d ? d.명 : '', 건: 0, 량: 0, 취: 0, 확: 0, 상: new Map() });
          const r = 이달.줄.get(k), 상키 = 키(코드); if (!r.상.has(상키)) r.상.set(상키, { 명: 트(상명), 코: 트(코드), 건: 0, 량: 0, 확: 0 });
          const 상 = r.상.get(상키);
          if (정) { r.건 += 건; r.량 += 량 * n; 상.건 += 건; 상.량 += 량 * n; } else r.취 += 건;
          if (확) { r.확 += 건; 상.확 += 건; }
        }
      }
    }
    const 답 = { 달: {}, 상품: {}, 셈 };
    for (const [m, { 합계, 줄 }] of 달) {
      const 들 = [...줄.values()].sort((a, b) => b.량 - a.량 || (키(a.번) < 키(b.번) ? -1 : 1));
      답.달[m] = { 월: m, 합계, 줄: 들.map(({ 상, ...r }) => r) };
      const 묶 = [[]]; let 크 = 0;
      for (const r of 들) { const 한 = { 번: r.번, 상: [...r.상.values()].sort((a, b) => b.량 - a.량 || b.건 - a.건) }, n = new TextEncoder().encode(JSON.stringify(한)).length;
        if (크 + n > 문서크기 && 묶.at(-1).length) { 묶.push([]); 크 = 0; } 묶.at(-1).push(한); 크 += n; }
      답.상품[m] = 묶;
    }
    return 답;
  }
  const 낼 = { 묶기, 구성끊기, 연결없음, 매입처없음 };
  if (typeof module === 'object' && module.exports) module.exports = 낼; else 밖.주문묶기 = 낼;
})(typeof window === 'object' ? window : globalThis);
