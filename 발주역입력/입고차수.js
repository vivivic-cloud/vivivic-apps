/* 입고차수.js v1 (12-25) — 벤더피아 구매입고 ↔ 서류 차수를 단품별 수량으로 견줌 (수입관리 「구매입고」 박스).

   발주(PO번호) 하나의 단품별 입고수량(나눠 들어온 날은 더함)을 차수마다 서류(CI 먼저, 발주서) 하나씩과 견줘 가장 많이 맞는 차수. 한 차수가 발주 여럿으로 들어왔으면 더해서 더 잘 맞을 때만 합침.
   확 = 확정된 단품의 수량이 같음 · 다 = 다름 · 빠 = 서류에 있는데 안 들어옴 · 짐 = 확인 전 단품의 수량이 같음 · 수 = 서류에 이어지지 않은 단품의 수량이 서류의 남은 줄 수량과 같음(짐작)
   차수들 = [{차수, 서류들: [{갈: 'CI'|'PO', 날, 줄들: [{코드들, 양, 짐작}]}]}] · 입고 = [{po, 날, 코드, 입고}] → Map(PO번호 → {차수, 상: '맞음'|'일부'|'수량', 같은, 모두}) */
(function(){
  const 날수 = d => Date.parse(d) / 864e5;
  const 더하기 = (m, 들) => { for(const [c, n] of 들) m.set(c, (m.get(c) || 0) + n); return m; };
  const 적힌날 = 차수 => { const a = String(차수).match(/(?:^|\D)(2\d)([01]\d)([0-3]\d)(?!\d)/); return a ? `20${a[1]}-${a[2]}-${a[3]}` : ''; };   /* 「DELUX-04 (260820(26-4차))」 = 발주한 날 */
  function 간격(차, 문, 날){   /* 입고일 − 서류 날짜. 맞지 않으면 null, 날짜를 모르면 999 */
    const 해 = String(차.차수).match(/(?:^|\D)(2\d)-\d/); if(해 && 날 < `20${해[1]}-01-01`) return null;
    const CI = 차.서류들.filter(a => a.갈 === 'CI' && a.날).map(a => a.날).sort()[0], 날짜 = (문.갈 === 'CI' && 문.날) || CI || 문.날 || 적힌날(차.차수); if(!날짜) return 999;
    const 간 = 날수(날) - 날수(날짜); return 간 < -10 || 간 > (CI ? 90 : 200) ? null : 간;
  }
  function 견줌(수들, 문){
    const 확수 = new Map(), 짐수 = new Map(), 남 = new Set(); let 확 = 0, 짐 = 0, 다 = 0, 수 = 0, 큰 = 0;
    for(const l of 문.줄들) if(!l.코드들.some(c => 수들.has(c))) 남.add(l.양);
    for(const l of 문.줄들) 더하기(l.짐작 ? 짐수 : 확수, l.코드들.map(c => [c, l.양]));
    const 쓴 = new Set();
    for(const [c, n] of 수들){
      if(확수.has(c)){ if(확수.get(c) === n){ 확++; 큰 = Math.max(큰, n); } else 다++; }
      else if(짐수.has(c) && 짐수.get(c) === n){ 짐++; 쓴.add(n); 큰 = Math.max(큰, n); }
      else if(남.has(n)){ 수++; 쓴.add(n); 큰 = Math.max(큰, n); }
    }
    const 빠 = [...확수.keys()].filter(c => !수들.has(c)).length;
    return { 확, 짐, 다, 수, 빠, 큰, 갈래: 쓴.size, 점: 확 * 3 + 짐 * 2 + 수 - 다 * 2 - 빠 * .5 };
  }
  const 판정 = (a, 모두) => {
    const 견 = a.확 + a.다 + a.빠;
    if(a.확 && (a.확 > 1 || a.큰 >= 30) && a.확 / 견 >= .5 && a.확 >= 모두 * .25) return a.확 === 견 ? '맞음' : '일부';
    return (a.확 + a.짐 + a.수) / 모두 >= .6 && (a.확 + a.갈래 > 1 || a.큰 >= 30) && a.다 < a.확 + a.짐 + a.수 ? '수량' : '';
  };
  function 찾기(차수들, 입고){
    const po들 = new Map(), 맡음 = new Map(), 결 = new Map();
    for(const r of 입고) if(r.입고 > 0){
      const p = po들.get(r.po) || { po: r.po, 날: r.날, 수: new Map() }; if(r.날 < p.날) p.날 = r.날;
      더하기(p.수, [[r.코드, r.입고]]); po들.set(r.po, p);
    }
    const 재기 = (차, 날, 수) => 차.서류들.map(문 => { const 간 = 간격(차, 문, 날), a = 간 === null ? null : 견줌(수, 문), 상 = a && 판정(a, 수.size); return 상 && (간 < 999 || a.확 + a.짐) ? { ...a, 차, 간, 상 } : null; }).filter(Boolean).sort((a, b) => b.점 - a.점)[0];
    const 줄 = [...po들.values()].map(p => ({ p, 셈: 차수들.map(차 => 재기(차, p.날, p.수)).filter(Boolean).sort((a, b) => b.점 - a.점 || a.간 - b.간) })).filter(x => x.셈.length).sort((a, b) => b.셈[0].점 - a.셈[0].점);
    for(const { p, 셈 } of 줄) for(const 첫 of 셈){
      const 앞 = 맡음.get(첫.차), 둘 = 셈.find(x => x !== 첫 && !맡음.has(x.차));
      if(앞){ const 합 = 더하기(new Map(앞.수), p.수), a = 재기(첫.차, p.날, 합); if(a && a.점 > 앞.a.점){ 맡음.set(첫.차, { a, 수: 합, 들: [...앞.들, [p.po, 첫.확]] }); break; } continue; }
      if(둘 && 둘.점 === 첫.점 && 둘.간 === 첫.간) break;   /* 어느 차수인지 못 가름 */
      맡음.set(첫.차, { a: 첫, 수: p.수, 들: [[p.po, 첫.확]] }); break;
    }
    for(const [차, { a, 들 }] of 맡음) for(const [po, 확] of 들) 결.set(po, { 차수: 차.차수, 상: 확 ? a.상 : '수량', 같은: a.확, 모두: a.확 + a.다 + a.빠 });
    return 결;
  }
  /* v4 (12-28) 한 차수에 이어진 입고 줄들 [{po, 코드, 발주, 입고}] 이 다 들어왔나. 벤더피아 발주는 서류가 수정되기 전에 적으므로 발주수량에 모자란 단품은 서류(CI, 없으면 나중 발주서) 수량과 견주고, 서류에 없는 단품은 안 셈. 서류를 모르면 발주수량 그대로 */
  function 끝났나(들, 차){
    const 발 = new Map(), 입 = new Map(), 온 = new Map();
    for(const r of 들){ const k = r.po + '|' + r.코드; 발.set(k, Math.max(발.get(k) || 0, r.발주)); 입.set(k, (입.get(k) || 0) + r.입고); 온.set(r.코드, (온.get(r.코드) || 0) + r.입고); }
    const 양 = (문, 코) => 문.줄들.filter(l => l.코드들.includes(코)).reduce((a, l) => a + l.양, 0);
    const 서류양 = 코 => { const 있 = 차.서류들.filter(d => 양(d, 코)), CI = 있.filter(d => d.갈 === 'CI'), 볼 = CI.length ? CI : 있.filter(d => d.날 === 있.map(a => a.날).sort().at(-1)); return Math.max(0, ...볼.map(d => 양(d, 코))); };
    return 발.size > 0 && [...발].every(([k, n]) => 입.get(k) >= n || (차 && 온.get(k.split('|')[1]) >= 서류양(k.split('|')[1])));
  }
  /* v3 (12-28) 서류(CI 먼저)에 적힌 확정 단품 수량의 절반 넘게가 이 차수 입고에 없나 — 벤더피아 발주를 둘로 나눠 하나만 들어온 차수. 한 번도 입고로 잡힌 적 없는 단품(엣지필름 등)은 안 셈 */
  function 덜왔나(차, 들, 받은){
    const CI = 차.서류들.filter(a => a.갈 === 'CI'), 온 = new Set(들.map(r => r.코드)); let 모두 = 0, 빠 = 0;
    for(const l of (CI.length ? CI : 차.서류들).flatMap(a => a.줄들)) if(!l.짐작 && l.코드들.some(c => 받은.has(c))){ 모두 += l.양; if(!l.코드들.some(c => 온.has(c))) 빠 += l.양; }
    return 빠 > 모두 / 2;
  }
  /* v5 (12-28) 벤더피아 입고가 모자라도 받은 차수인가. CI 만 나오고 아직 배로 오는 차수는 아님:
     이 차수 입고가 하나라도 있고 CI 가 35일 지났거나(컨테이너가 둘이면 며칠 차이 · CI 날짜가 입고 뒤로 적힌 것도 있음), 입고가 없어도 CI 가 90일 지남(끝난 차수 150여 개의 CI→입고는 거의 다 7~57일) */
  function 받았나(차, 날들, 오늘){
    const CI날 = 차.서류들.filter(a => a.갈 === 'CI' && a.날).map(a => a.날).sort().at(-1), 지남 = CI날 ? (Date.parse(오늘) - Date.parse(CI날)) / 864e5 : 0;
    return 지남 > 90 || (지남 > 35 && 날들.length > 0);
  }
  /* v7 (1-2) 저장된 구매입고에 새로 받은 것을 이음. 지난 기록은 안 바뀌므로 그대로 두고, 마지막 입고일 14일 앞(창)부터만 새 것으로 바꿈(늦게 적거나 고친 입고).
     옛사들 = 이미 받아 둔 구매사(빈칸 뺀 이름). 처음 보는 구매사가 있으면 물을날 = ''(1년치) */
  const 맨 = t => String(t || '').replace(/\s+/g, '');
  const 열쇠 = r => [맨(r.사), r.po, r.날, String(r.코드).toLowerCase(), r.발주, r.입고].join('|');
  function 이을날(옛, 옛사들, 사들){
    const 끝 = 옛.map(r => r.날).sort().at(-1); if(!끝) return { 창: '', 물을날: '' };
    const 창 = new Date(Date.parse(끝) - 14 * 864e5).toISOString().slice(0, 10);
    return { 창, 물을날: 사들.every(a => 옛사들.includes(맨(a))) ? 창 : '' };
  }
  function 더하기만(옛, 새){   /* 없는 줄만 더함 — 똑같은 줄이 둘이면 둘 다 */
    const 수 = new Map(); for(const r of 옛) 수.set(열쇠(r), (수.get(열쇠(r)) || 0) + 1);
    return [...옛, ...새.filter(r => { const n = 수.get(열쇠(r)) || 0; 수.set(열쇠(r), n - 1); return n <= 0; })].sort((a, b) => b.날.localeCompare(a.날));
  }
  const 잇기 = (옛, 새, 창, 옛사들) => 새.length ? 더하기만(옛.filter(r => r.날 < 창), 새.filter(r => r.날 >= 창 || !옛사들.includes(맨(r.사)))) : 옛;
  const 것 = { 찾기, 끝났나, 덜왔나, 받았나, 이을날, 더하기만, 잇기 };
  if(typeof module !== 'undefined') module.exports = 것; else window.입고차수 = 것;
})();
