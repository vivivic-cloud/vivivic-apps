/* 수입단서.js v9 (1-2) — 벤더피아 구매입고를 단서로 서류상 제품명 ↔ 단품 후보 찾기 (수입관리 「단품매칭」).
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
  /* v5 서류단서(줄들) → 줄마다 [글] — 제품명 칸이 아닌 곳(제목 없는 칸·비고·재질·품번)에 적힌, 제품을 가르는 글. 적힌 글자 그대로, 없으면 [].
     뺌: 수량·AS 개수 · 선적·단가·재고 같은 진행 메모 · 제조번호 · 옆에 붙은 딴 표의 머리말 · 해보트의 갈래 이름(桌·TABLE). 합친 칸(`합`)은 윗줄 글을 이음 */
  const 단서칸 = /^\(이름 없는 칸\)|remark|remakr|비고|备注|^_$|specification|material|fabric|^image$|^size \(w|^n\.o$/i;
  const 셈글 = /^[\d.,\s*+\-()（）]*(pcs|pkgs|sets?|ctns?|kg|cbm|box|as)?[\d\s+()]*(as)?[\d\s()]*$/i, 머리글 = /^(item|total|n\/?m|quantity.*|hs code|co ?\(.*|bed ?(base|guard|parts))$/i;
  const 메모 = /선적|상차|기존생산|오더|추가|단가|제외|재고 맞춤|잔여|잔량|발송|전달 예정|단종|구매고객|실수량|제조번호|税则|运费|不算|订单|外箱|剩余|一箱|이동|수량 ?(조절|수정)|취소|결제|발주 건|적재|변경|신제품|\d *-?> *\d/;
  const 뼈글 = s => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  function 단서글(거, h, v){
    const 번 = +(h.match(/^\(이름 없는 칸\) \((\d+)\)/) || [])[1] || 1;
    if(/^\(이름/.test(h) && (거 === 'HAIBAOTE' && 번 < 3 || 거 === '청아(Hong-S)' && (번 > 4 || 번 === 4 && !/^m\w+_\w+$/.test(v)))) return [];
    return String(v).split(/\n?\s*\*\s*(?=[^\d])/).map(s => s.replace(/\s+/g, ' ').trim()).filter(s => 뼈글(s) && !셈글.test(s) && !머리글.test(s) && (!메모.test(s) || /[좌우]형/.test(s)));
  }
  function 서류단서(줄들){
    let 앞 = {}, 앞표;
    return 줄들.map(x => {
      const 표 = [x.거래처, x.표, x.파일, x.시트].join('|'); if(표 !== 앞표){ 앞 = {}; 앞표 = 표; }
      const 답 = [], 합 = x.합 || [];
      for(const h of new Set([...Object.keys(x.값), ...합])) if(단서칸.test(h)){ const v = x.값[h] || (합.includes(h) ? 앞[h] : ''); 앞[h] = v; if(v) 답.push(...단서글(x.거래처, h, v)); }
      return 답;
    });
  }
  /* 한 제품명의 단서들 → {명, 단서[]} — 제품명 끝에 붙여 둔 단서(모리 색·해보트 품번)는 옆 칸으로 옮기고, 제품명에 이미 적힌 글은 뺌 */
  function 단서가름(명, 들){
    const 조각 = 명.split(' · '), 뼈들 = new Map(); for(const s of 들) if(!뼈들.has(뼈글(s))) 뼈들.set(뼈글(s), s);
    const 남 = 조각.filter(s => !뼈들.has(뼈글(s))), 새명 = 남.length ? 남.join(' · ') : 명, 몸 = 뼈글(새명);
    const 뗀 = new Set(조각.map(뼈글));   /* 제품명에서 떼어 온 것(색·품번)이 맨 위 */
    return { 명: 새명, 단서: [...뼈들].filter(([b]) => !몸.includes(b)).sort(([a], [b]) => 뗀.has(b) - 뗀.has(a)).map(([, s]) => s) };
  }
  const 국내 = 이름 => /^\((K|30mm ?발통)\)/.test(이름 || '');   /* 12-29 앞에 (K) = 국내생산. 뒤의 킹(K) 은 크기라 아님 */
  /* 12-29 짧은이름(명) = {코드, 이름} — 되풀이된 영어 이름을 떼고 한글 이름·색·크기만. 한글 이름이 없으면 그대로 */
  function 짧은이름(명){
    const 조각 = [...new Set(명.split(' · ').map(s => s.trim()))], 코드 = 조각.filter(s => /^(?=.*[a-z])(?=.*[\d_▁])[\w▁.#+-]+$/i.test(s)), 남 = 조각.filter(s => !코드.includes(s));
    const 색못잃게 = (s, 새) => 새 && 색뽑(s).every(c => 색뽑(새).includes(c)) ? 새 : s;
    const 떼기 = s => [t => t.replace(/^(?=[^가-힣]*[a-z]{3})[^가-힣]{11,}[\s)]+(?=\S*[가-힣])/i, '').replace(/^용 (?=엣지)/, ''), t => t.replace(/\s*\([^가-힣()]*[a-z]{3}[^가-힣]*$/, ''), t => t.replace(/\s+[A-Za-z][a-z]{2,}[^가-힣]*$/, '')].reduce((t, f) => 색못잃게(t, f(t).trim()), s);
    const 한 = 남.filter(s => /[가-힣]/.test(s)).map(떼기), 몸 = 한.join(' · ');
    if(!한.some(s => (s.replace(new RegExp(모든색, 'gi'), '').match(/[가-힣]/g) || []).length > 2)) return { 코드, 이름: 남.join(' · ') };
    const 덧 = 남.filter(s => !/[가-힣]/.test(s) && (/sample/i.test(s) || (/^[\d.*x\s]+(mm|T)?$/i.test(s) ? !s.match(/[\d.]+/g).every(a => 몸.includes(a)) : 색뽑(s).length && s.replace(new RegExp(모든색, 'gi'), '').replace(/[^a-z]/gi, '').length < 6 && !색뽑(s).every(c => 색뽑(몸).includes(c)))));
    return { 코드, 이름: [...new Set([...한, ...덧])].join(' · ') };
  }
  /* v8 (12-29) 같은제품(들 [{키, 명, 코드들, 부, 양}], 꼴) → [[키…]…]. 이은 단품이 모두 같고 이름의 색·크기·부위·인용·세트/낱개가 안 어긋나면 한 제품(발주서 ↔ CI 표기만 다름).
     크기는 같은 단품코드가 두 이름에 다 적혔으면 안 봄(「리안 210」 오타). 이은 단품이 없으면 이름 꼴이 같을 때만. 양이 많은 이름부터 묶고, 묶음의 모두와 맞아야 들어감 */
  const 부위말 = [['헤드', /헤드/, /\bhead\b/i], ['풋', /풋/, /\bfoot\b/i], ['소', /소가드/, /small guard|guard - small/i], ['중', /중가드|포켓\s*가드/, /medium/i], ['대', /대가드/, /large/i], ['깔판', /깔판/, /bed base/i], ['문', /도어/, /\bdoor\b(?!\s*guard)/i], ['문가드', /도어용\s*포켓\s*가드/, /door guard/i]];
  const 부위 = (명, 줄) => 부위말.filter(m => m[줄].test(명.replace(/\(door-(?:right|left)/i, ''))).map(m => m[0]).join(), 하나만 = 명 => /[_\s-](only|dn|up)\b|\bupper\b|하부|상부/i.test(명);
  const 재질 = 명 => /stainless|스테인/i.test(명) ? '스텐' : /powder|철제|분체/i.test(명) ? '철' : '', 인용 = 명 => /sofa|소파/i.test(명) ? (명.match(/(\d)\s*(?:인|P\b)/i) || [])[1] || '' : '';
  const 둘다르 = (a, b) => !!a && !!b && a !== b;
  function 딴제품(가, 나){
    const [a, b] = [가, 나].map(n => n.명.replace(/^.*Hardware parts \(配件\) · /, '').replace(/coating/gi, '')), 밑 = t => t.replace(/[-▁]/g, '_'), 코 = n => n.코드들.filter(c => 밑(n.명).includes(밑(c))), x = 크기(a), y = 크기(b);
    return 이름색(a).length && 이름색(b).length && 이름색(a).sort().join() !== 이름색(b).sort().join() || x.length && y.length && !코(가).some(c => 코(나).includes(c)) && !x.some(v => y.some(w => Math.abs(v - w) <= 10))
      || [1, 2].some(i => 둘다르(부위(a, i), 부위(b, i))) || 둘다르(재질(a), 재질(b)) || 둘다르(인용(a), 인용(b)) || 하나만(a) !== 하나만(b);
  }
  function 같은제품(들, 꼴){
    const 칸 = new Map(), 맨꼴 = 명 => 꼴(명.replace(/[(（][^()（）]*(?:볼트|bolt)[^()（）]*[)）]/gi, ' '));
    for(const n of [...들].sort((a, b) => b.양 - a.양)){
      const 키 = (n.부 ? '부' : '') + (n.코드들.length ? [...n.코드들].sort().join('+') : '?' + 맨꼴(n.명)), 묶들 = 칸.get(키) || 칸.set(키, []).get(키), 묶 = 묶들.find(m => m.every(o => !딴제품(o, n)));
      if(묶) 묶.push(n); else 묶들.push([n]);
    }
    return [...칸.values()].flat().map(m => m.map(n => n.키));
  }
  /* v9 (1-2) 동일품(들 [{키, 명 = 제품명 · 옆 칸 글, 코드들, 단명들 = 단품명, 차수들, 날, 제코 = 서류의 제품코드}], 꼴) → [[키…]…] 늦은 차수 먼저, 둘 이상만. 제품명이 같은데(제품코드가 같으면 덧붙은 영어 이름은 안 봄) 차수에 따라 이은 단품이 다른 것.
     한 차수에 단품이 다른 같은 이름이 나란히 있으면(상부장 · 하부장을 따로 적은 줄) 바뀐 것이 아니라 뺌. 단품명의 첫 낱말·색·크기가 다르면 다른 제품. 제헤우드 서류의 「그로브/비요크」 = 「그로브」 = 「비요크」 */
  const 한말 = t => t.replace(/그로브\s*\/\s*비요크|비요크/g, '그로브').replace(/Grove\s*\/\s*Bjork|Bjork/gi, 'Grove'), 첫말 = n => 한말(n.단명들[0] || '').replace(/\([^)]*\)/g, '').trim().split(/[\s_]/)[0];
  function 동일품(들, 꼴){
    const 묶들 = [], 열 = n => [...n.코드들].sort().join('+'), 이름들 = n => [꼴(한말(n.명)), n.제코 && n.제코 + '\n' + 꼴(짧은이름(한말(n.명)).이름)].filter(Boolean);
    const 쓸 = 들.filter(n => n.코드들.length && n.차수들.length).sort((a, b) => b.날.localeCompare(a.날)).map(n => ({ n, 내: 이름들(n), 첫: 첫말(n), 열: 열(n) }));
    const 짝 = (a, b) => a.열 !== b.열 && a.첫 === b.첫 && a.내.some(t => b.내.includes(t)) && !다름(a.n.단명들.join(' '), b.n.단명들), 겹 = (a, b) => a.n.차수들.some(c => b.n.차수들.includes(c));
    for(const a of 쓸.filter(a => !쓸.some(b => b !== a && 겹(a, b) && 짝(a, b)))){ const 묶 = 묶들.find(m => m.every(b => 짝(a, b))); if(묶) 묶.push(a); else 묶들.push([a]); }
    return 묶들.filter(m => m.length > 1).map(m => m.map(a => a.n.키));
  }
  const 것 = { 같은제품, 동일품, 짧은이름, 국내, 서류단서, 단서가름, 찾기, 어긋남, 엣지필름, 다름, 고친후보, 가름 };
  if(typeof module !== 'undefined') module.exports = 것; else window.수입단서 = 것;
})();
