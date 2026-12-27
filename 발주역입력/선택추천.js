/* 선택추천.js v5 — 과거 선택을 단서별로 미리 세어 두고, 표만 찾아 추천한다. 보여 주기만 하고 값을 넣지 않는다.
   배움(기록) 한 건 = { 제품, 단서:{…}, 값, 무게 }  무게 = 등록 완료 2 · 사람이 고른 값 1 · 자동으로 따라온 값은 넣지 않음
   단계 = 단서를 자세한 것부터 묶은 목록. 자세한 묶음에 자료가 모자라면 다음 묶음으로 물러난다.
   한 제품이 같은 값을 여러 줄에 써도 한 번만 센다(많이 만든 제품에 끌려가지 않게). */
(function(뿌리){
  function 만들기({ 단계, 최소제품 = 5, 비율 = 0.9, 적은제품 = 3 }){
    const 표 = 단계.map(() => new Map());                     // 묶음 열쇠 → { 값들:Map(값 → {점, 수, 제:Map(제품 → [무게…])}), 제품:Map(제품 → 건수) }
    const 열쇠 = (단, c) => { const v = 단.map(k => c[k]); return v.some(x => x == null || x === '') ? null : v.join('\t'); };
    const 큰 = 목 => 목 && 목.length ? Math.max(...목) : 0;
    function 고침(r, 방향){                                    // 합계를 그때그때 고쳐 두므로 찾을 때 과거 줄을 다시 훑지 않는다
      if(r.값 == null || r.값 === '') return;                  // 일부러 비운 칸은 세지 않음
      단계.forEach((단, i) => { const k = 열쇠(단, r.단서); if(k === null) return;
        let 묶 = 표[i].get(k); if(!묶){ if(방향 < 0) return; 표[i].set(k, 묶 = { 값들:new Map(), 제품:new Map() }); }
        let x = 묶.값들.get(r.값); if(!x){ if(방향 < 0) return; 묶.값들.set(r.값, x = { 점:0, 수:0, 제:new Map() }); }
        const w = r.무게 || 1, 목 = x.제.get(r.제품) || [], 앞 = 큰(목);
        if(방향 > 0) 목.push(w); else { const j = 목.indexOf(w); if(j < 0) return; 목.splice(j, 1); }
        const 뒤 = 큰(목); x.점 += 뒤 - 앞; x.수 += (뒤 > 0) - (앞 > 0);
        if(목.length) x.제.set(r.제품, 목); else x.제.delete(r.제품);
        const n = (묶.제품.get(r.제품) || 0) + 방향; if(n) 묶.제품.set(r.제품, n); else 묶.제품.delete(r.제품);
        if(!x.수) 묶.값들.delete(r.값); if(!묶.값들.size) 표[i].delete(k); });
    }
    /* 고를수있는 = 그 칸 드롭 목록(Set). 목록에 없는 값은 추천하지 않는다. */
    function 찾기(단서, { 고를수있는 = null } = {}){
      let 적음 = null;
      for(let i = 0; i < 단계.length; i++){
        const k = 열쇠(단계[i], 단서), 묶 = k === null ? null : 표[i].get(k); if(!묶) continue;
        const 줄 = []; let 합 = 0, 수합 = 0;
        for(const [값, x] of 묶.값들){ if(고를수있는 && !고를수있는.has(값)) continue; 줄.push({ 값, 수:x.수, 점:x.점 }); 합 += x.점; 수합 += x.수; }
        if(!줄.length) continue; 줄.sort((a, b) => b.점 - a.점 || b.수 - a.수 || (a.값 < b.값 ? -1 : 1));
        const r = { 줄, 제품수:Math.min(묶.제품.size, 수합), 단서:단계[i], 비율:줄[0].점 / 합 };
        if(r.제품수 >= 최소제품) return { ...r, 뜻:r.비율 >= 비율 ? '추천' : '갈림' };   // 갈리면 덜 자세한 묶음으로 숨기지 않고 갈렸다고 알림
        if(!적음 && r.제품수 >= 적은제품) 적음 = { ...r, 뜻:'적음' };
      }
      return 적음;
    }
    return { 넣기:r => 고침(r, 1), 빼기:r => 고침(r, -1), 찾기, 크기:() => 표.map(m => m.size) };
  }
  /* 기록에서 한 제품씩 가리고 맞혀 봄 → { 줄, 추천, 맞음, 갈림, 부속:{ 부속명:[맞음, 추천] } } */
  function 재기(기록, 설정){
    const t = 만들기(설정), 모 = new Map(), 결 = { 줄:기록.length, 추천:0, 맞음:0, 갈림:0, 부속:{} };
    for(const r of 기록){ t.넣기(r); if(!모.has(r.제품)) 모.set(r.제품, []); 모.get(r.제품).push(r); }
    for(const 들 of 모.values()){ 들.forEach(t.빼기);
      for(const r of 들){ const x = t.찾기(r.단서); if(!x) continue; if(x.뜻 === '갈림') 결.갈림++; if(x.뜻 !== '추천') continue;
        const b = 결.부속[r.단서.부속명] ||= [0, 0], 맞 = x.줄[0].값 === r.값; 결.추천++; b[1]++; if(맞){ 결.맞음++; b[0]++; } }
      들.forEach(t.넣기); }
    return 결;
  }
  const 것 = { 만들기, 재기 };
  if(typeof module !== 'undefined') module.exports = 것; else 뿌리.선택추천 = 것;
})(typeof window !== 'undefined' ? window : globalThis);

/* ── 품목등록업로드에 붙이는 자리(영림원품목등록.js 가 있을 때만) ──
   보여 주기만 함: 칸 글·보내기·복사는 그대로이고, 드롭에서 골라야 손 값으로 저장됨.
   안 보임 = 손 값·자동 값(공정흐름) 있음 · 등록된(입력폼 대기·진행중·완료) 줄 · 조혼 줄 · NC멤브레인 · 통합가공 제품 · 사용자 규칙이 정한 칸 · 짝·공통 줄의 손 값을 받은 칸 · 자료 적음 · 갈림 · 그 부속에서 맞은 비율이 모자람.
   추천이 보일 때 고른 값 = 「추천@칸」(그때 추천 값)도 같은 문서에 같이 저장 → 그대로 고른 줄은 다시 세지 않음(숫자 부풀림 막음) · 다르게 고른 줄은 셈 · 맞는 비율. */
(function(뿌리){
  if(typeof document === 'undefined') return;
  const 시험수 = 5, 통과 = .95;   /* 부속마다: 그 제품만 가리고, 또 품명 앞 두 낱말이 같은 제품을 다 가리고 맞혀 봐서 둘 다 95% 이상인 부속만 냄 */
  const 문부속 = p => /도어|문짝|^문/.test(공꼬리.get(p) || '');   /* v3 도어류 공정흐름 = 지난 선택 통계로는 추천 안 냄(명세 추천만): 보링 없이 경첩보링만 하는 문이 많아 지난 값이 틀렸을 수 있음(12-27 「재단-엣지-경첩보링」 더함) */
  const 칸들 = {   /* 칸을 더할 때 = 먼저 추천재기() 로 재고, 추천까닭() 으로 지금 빈칸에 뜨는지 봄 */
    결보호:{ 단계:[['부속명', '자재']], 최소제품:5, 비율:.9, 값들:() => 결보호값, 자동:p => (시트속성(p, '결보호') || {}).v || '', 막음:p => 서속결(p, '결보호') },
    공정흐름:{ 단계:[['부속명', '자재'], ['부속명', '두께']], 최소제품:5, 비율:.95, 값들:p => 공정목록.filter(c => c !== AMT조립 && !통합흐름(c) && (c === '재단' || !백재단(p))), 자동:() => '', 막음:p => 문부속(p) || 제통합줄(p) || 공자동(p),
      뺌:c => c.단서.length === 2 && c.단서[1] === '두께' && /^(측판|지판)/.test(c.부속명) } };   /* 측판·지판 = 두께만으로는 틀림(12-27 잼) */
  const 표식 = k => '추천@' + k, 셈 = new Map();   /* 칸 → { 판, 표, 줄:Map(품번 → { 글, r }), 믿음 } */
  const 두께of = c => { const m = /^(?:pb|md)[-_]?(\d+(?:\.\d+)?)/i.exec(c); return m ? (m[1] === '27' ? '2.7' : m[1]) : ''; };
  const 제품of = p => [...(색모.get(p) || [])].sort()[0] || p;
  /* 등록된 줄의 합판 = 입력폼 소요자재 문서(완료 줄은 이 화면 합판코드 자동 값이 멈춰 빔) */
  const 폼합판 = p => { const d = 등록잠긴번(p) && window.폼로그인 && window.폼결과 ? 폼결과.문서('소요자재', p) : null, m = ((d && d.mats) || []).find(m => /^(pb|md)/i.test(String(m.ccode || '').trim())); return m ? String(m.ccode).trim() : ''; };
  function 단서(p){ const 부속명 = 부속열쇠(공꼬리.get(p)), 자재 = 폼합판(p) || String(값(p, '합판코드') ?? '').trim();
    return { 부속명, 자재, 두께:두께of(자재) || 두께of(시트코(p, '합판코드')) || String(값(p, '보드두께') ?? '').trim() || (/(\d+(?:\.\d+)?)\s*t/i.exec(부속명) || [])[1] || '' }; }
  const 준비 = () => !!(품목칸 && 품목조각.length && 품목조각.every(x => x) && 공꼬리.size && 등록자재번 && 입력쓸만());
  let 가족판 = null, 가족표 = null;
  const 가족of = 제 => { if(가족판 !== 품목원){ 가족판 = 품목원; 가족표 = new Map(); const pi = 품목칸.indexOf('품번'), ni = 품목칸.indexOf('품명'); for(const r of [].concat(...품목원.filter(Boolean))) 가족표.set(String(r.v[pi] ?? '').trim(), String(r.v[ni] ?? '').normalize('NFC').trim().split(/\s+/).slice(0, 2).join(' ')); } return 가족표.get(제) || 제; };
  function 세기(k){   /* 처음 한 번 다 세고, 뒤에는 손 값·합판코드가 바뀐 줄만 다시 셈 */
    const 설 = 칸들[k], 판 = [등록자재번.size, 공꼬리.size, 조혼값.size, !!(window.폼결과 && 폼결과.다()), 공정목록.length].join(); let s = 셈.get(k);
    if(!s || s.판 !== 판) 셈.set(k, s = { 판, 표:선택추천.만들기(설), 줄:new Map(), 믿음:null });
    const 봄 = p => { if(p.startsWith('#') || !공꼬리.has(p) || 조혼값.has(p)) return;
      const v = 원값(p, k).trim(), 옛 = s.줄.get(p); if(!v && !옛) return; const 따름 = v && 원값(p, 표식(k)).trim() === v, 글 = v && !따름 && !통합흐름(v) ? [v, 원값(p, '합판코드'), 완료잠긴번(p) ? 2 : 1].join('\t') : '';
      if(옛 ? 옛.글 === 글 : !글) return; if(옛 && 옛.r) s.표.빼기(옛.r);
      const r = 글 ? { 제품:제품of(p), 값:v, 무게:완료잠긴번(p) ? 2 : 1, 단서:단서(p) } : null; if(r) s.표.넣기(r); s.줄.set(p, { 글, r }); s.믿음 = null; };
    for(const p in 입력) 봄(p); for(const x of 더럽.keys()){ const [p, 칸] = x.split('\t'); if(칸 === k && !(p in 입력)) 봄(p); }
    return s; }
  function 믿을까(s, k, 부속명, i){   /* 단계마다 부속별로 맞혀 본 비율 — 셈이 바뀌었을 때만 다시 잼 */
    if(!s.믿음){ const 설 = 칸들[k], 줄 = [...s.줄.values()].map(x => x.r).filter(Boolean); s.믿음 = 설.단계.map(단 => [제 => 제, 가족of].map(묶 => 선택추천.재기(줄.map(r => ({ ...r, 제품:묶(r.제품) })), { ...설, 단계:[단] }).부속)); }
    return s.믿음[i].every(x => { const [맞, 냄] = x[부속명] || [0, 0]; return 냄 >= 시험수 && 맞 / 냄 >= 통과; }); }
  /* v4 명세 단서(명세흐름.js) = 공정흐름에서 지난 선택 통계보다 먼저 · 값이 이미 있는 칸도 명세와 다르면 보임(값은 그대로) · 등록된 줄에는 안 냄.
     명세와 같은 흐름 = 아무것도 안 보임(통계도 안 봄) · 추천을 보고도 다른 값을 다시 고른 칸(추천@공정흐름) = 그 추천은 다시 안 보임 */
  function 명세셈(p, k){ const 명세흐름 = window.명세흐름; if(k !== '공정흐름' || !명세흐름 || !명세흐름.준비() || 자리잠김왜(p, k)) return null; const g = 명세흐름.추천(p); if(!g || !g.v) return g; if(!설고를(p).includes(g.v)) return { 왜:'고를 수 없는 흐름' };
    return 원값(p, k).trim() && 원값(p, 표식(k)).trim() === g.v ? { 왜:'추천을 보고 다른 값을 고름' } : { 추천:{ v:g.v, 명세:g.근거, 글:g.글 } }; }
  const 설고를 = p => 칸들.공정흐름.값들(p), 까닭글 = r => r.명세 ? r.글 : `${r.모두}제품 중 ${r.수}`;
  const 막힘 = (p, k) => 자리잠김왜(p, k) ? '등록된 줄' : 조혼값.has(p) ? '조혼 줄' : NC흐름(p) ? 'NC멤브레인' : 원값(p, k).trim() !== '' ? '손 값 있음' : 칸들[k].막음(p) || (동일값(p, k) || {}).v ? '규칙·짝 값' : '';
  function 살핌(s, p, k){   /* → { 추천 } 또는 { 왜 } */
    if(!공꼬리.has(p)) return { 왜:'부속명 없음' }; const 명 = 명세셈(p, k); if(명) return 명; const 막 = 막힘(p, k); if(막) return { 왜:막 };
    const 지금 = String(값(p, k) ?? '').trim(), 설 = 칸들[k]; if(지금 && 설.자동(p) !== 지금) return { 왜:'값 있음' };
    const c = 단서(p), x = s.표.찾기(c, { 고를수있는:new Set(설.값들(p)) }); if(!x) return { 왜:[...s.줄.values()].some(z => z.r && z.r.단서.부속명 === c.부속명) ? '같은 자재·두께로 쓴 제품이 3개 안 됨' : '처음 보는 부속명' };
    if(x.뜻 !== '추천') return { 왜:x.뜻 === '갈림' ? '지난 값이 갈림' : '자료 5제품 안 됨' };
    if((설.뺌 && 설.뺌({ 단서:x.단서, 부속명:c.부속명 })) || !믿을까(s, k, c.부속명, 설.단계.indexOf(x.단서))) return { 왜:'그 부속에서 맞은 비율 95% 안 됨' };
    return x.줄[0].값 === 지금 ? { 왜:'값 있음' } : { 추천:{ v:x.줄[0].값, 수:x.줄[0].수, 모두:x.제품수 } }; }
  const 추천 = (p, k) => 칸들[k] && 준비() ? 살핌(세기(k), p, k).추천 || null : null;
  function 칠(통, 목){ if(!통 || !통.querySelectorAll || !준비()) return; const 만 = 목 && new Set(목.map(x => x.p));
    for(const k in 칸들){ if(목 && !목.some(x => x.k === k)) continue; const s = 세기(k);
      통.querySelectorAll(`td[data-k="${k}"]`).forEach(td => { const p = td.parentNode.dataset.p; if(만 && !만.has(p)) return;
        const r = td.classList.contains('편') ? 살핌(s, p, k).추천 : null, 말 = r ? `추천 ${r.v} · ${까닭글(r)}` : ''; if((td.dataset.추천 || '') === 말) return; if(말) td.dataset.추천 = 말; else delete td.dataset.추천; }); } }
  function 맞는비율(k){ let 모두 = 0, 그대로 = 0; for(const p in 입력){ const r = 원값(p, 표식(k)).trim(), v = 원값(p, k).trim(); if(!r || !v) continue; 모두++; if(r === v) 그대로++; } return { 모두, 그대로 }; }
  뿌리.추천칠 = 칠;
  뿌리.추천머리 = td => { const k = td.dataset.k, r = 추천(td.parentNode.dataset.p, k); if(!r) return ''; const n = 맞는비율(k); return `추천 ${r.v} · ${r.명세 ? r.명세.join(' · ') : 까닭글(r)}` + (n.모두 ? ` · 지금까지 ${n.모두}번 중 ${n.그대로}번 추천대로` : ''); };
  뿌리.추천먼저 = (td, 목) => { const r = 추천(td.parentNode.dataset.p, td.dataset.k); if(!r) return 목; return 목.filter(x => x.v === r.v).map(x => ({ ...x, 글:'추천' })).concat(목.filter(x => x.v !== r.v)); };
  뿌리.추천붙임 = 목 => 목.flatMap(x => { if(!칸들[x.k]) return [x]; const k = 표식(x.k), 빈 = !String(x.v ?? '').trim(), r = 빈 ? null : 추천(x.p, x.k);
    return r ? [x, { p:x.p, k, v:r.v }] : 원값(x.p, k) !== '' && (빈 || 원값(x.p, x.k).trim() === '') ? [x, { p:x.p, k, v:'' }] : [x]; });   /* 값을 지우면 표시도 지움 · 추천 없이 새로 넣은 값에 옛 표시가 안 붙게 */

  /* 까닭 — 크롬 콘솔에서 추천까닭('공정흐름') · 읽기만 함. 지금 비어 보이는 칸마다 추천이 뜨는지, 안 뜨면 왜인지 셈(화면 = 품목등록업로드에 보이는 줄) */
  뿌리.추천까닭 = (k = '공정흐름') => { const s = 세기(k), 화면 = new Set([...document.querySelectorAll(`#속 td[data-k="${k}"]`)].map(t => t.parentNode.dataset.p)), 묶 = { 화면:new Map(), 밖:new Map() }, 뜸 = new Map();
    for(const p of 공꼬리.keys()){ if(String(값(p, k) ?? '').trim() || (k === '공정흐름' && 공자동(p)) || 등록잠긴번(p) || 조혼값.has(p)) continue; const z = 살핌(s, p, k), 말 = z.추천 ? '추천 뜸' : z.왜 + ' [' + 공꼬리.get(p) + ']', m = 묶[화면.has(p) ? '화면' : '밖']; m.set(말, (m.get(말) || 0) + 1); if(z.추천){ const n = 공꼬리.get(p) + ' → ' + z.추천.v + ` (${z.추천.모두}제품 중 ${z.추천.수})` + (화면.has(p) ? ' 화면' : ''); 뜸.set(n, (뜸.get(n) || 0) + 1); } }
    const 글 = m => [...m].sort((a, b) => b[1] - a[1]).map(([a, n]) => a + ' ' + n).join(', ') || '없음', 합 = m => [...m.values()].reduce((a, b) => a + b, 0);
    return `${k} 빈칸 — 화면 ${합(묶.화면)}: ${글(묶.화면)}\n${k} 빈칸 — 화면 밖 ${합(묶.밖)}: ${글(묶.밖)}\n뜨는 추천: ${글(뜸)}`; };

  /* 재기 — 크롬 콘솔에서 추천재기() · 읽기만 함. 제품 하나(또는 품명 앞 두 낱말이 같은 제품들)를 가리고 나머지로 맞혀 봄. 칸 = 저장된 손 값만 */
  뿌리.추천재기 = (칸 = '공정흐름', { 단계 = [['부속명', '두께']], 비율 = .95, 최소제품 = 5 } = {}) => {
    const pi = 품목칸.indexOf('품번'), ni = 품목칸.indexOf('품명'), 명 = new Map([].concat(...품목조각).map(r => [String(r.v[pi] ?? '').trim(), String(r.v[ni] ?? '').normalize('NFC').trim()])), 줄 = [];
    for(const p in 입력){ if(p.startsWith('#') || !공꼬리.has(p) || 조혼값.has(p) || (칸 === '공정흐름' && 백재단(p))) continue; const v = 원값(p, 칸).trim(); if(!v || 원값(p, 표식(칸)).trim() === v) continue;
      const 제 = 제품of(p), n = 명.get(제) || 제; 줄.push({ 제품:제, 가족:n.split(/\s+/).slice(0, 2).join(' '), 값:v, 무게:완료잠긴번(p) ? 2 : 1, 단서:단서(p) }); }
    return ['제품', '가족'].map(묶 => ({ 묶, ...선택추천.재기(줄.map(r => ({ ...r, 제품:r[묶] })), { 단계, 비율, 최소제품 }) })); };
})(typeof window !== 'undefined' ? window : globalThis);
