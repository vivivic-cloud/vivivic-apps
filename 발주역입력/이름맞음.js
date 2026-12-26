/* 이름맞음.js v1 (12-27) — 명세 제품명 ↔ 우리 제품명 이름이 얼마나 겹치나(0~1). 규격 팝업(로앤 · 이룸산업) 줄 차례 · 「단품 추가」 목록 차례만 — 저장·자동 값에는 안 씀.
   사장님(그대로): 「로앤이룸에이엠티 명세서 팝업에서 사이즈선택한 품목명에 그로잉핏이라는 말이 있도 등등 관련 단어가 있는데 왜 상단에 추천 제품이 다른게 있고 그 목록 하단에 목표제품이 나오나」
   겹침 = 이웃 두 글자(숫자는 한 덩어리)의 드문 만큼 무게 준 코사인 — 띄어쓰기가 달라도 맞고(베이비 옷장 = 베이비옷장), 흔한 「옷장」 보다 드문 「그로잉핏」 이 무거움.
   색 = 이름에서 떼어 따로(같은 이름끼리 차례만): GIV·C = 크림버치 · W = 화이트 · BK·B = 블랙 · NO = 내추럴오크. 「+블랙필름」 같은 필름 글은 이름도 색도 아님.
   쓰는 법: const 잼 = 이름맞음.만들기([모든 이름]); 잼.점(가, 나) → 0~1 · 이름맞음.색(글) → 'giv'|'w'|'bk'|'no'|'' */
(function(root){
  'use strict';
  const 표시 = 글 => '[(_]\\s*(?:' + 글 + ')(?=[)_\\s]|$)';   /* (W) · _W … — 「B형」 은 색 아님 */
  const 색표 = [['giv', '크림\\s*버치|' + 표시('giv|c')], ['no', '내[추츄]럴\\s*오크|' + 표시('no')], ['bk', '블랙|' + 표시('bk?')], ['w', '화이트|' + 표시('wt?')]].map(([c, r]) => [c, new RegExp(r, 'i')]);
  const 폄 = s => String(s ?? '').normalize('NFC').replace(/\+[^+]*필름/g, ' ').replace(/\(\s*(?:리뉴얼|h)\s*\)/gi, ' ');
  function 색(s){ const t = 폄(s); for(const [c, re] of 색표) if(re.test(t)) return c; return ''; }
  function 몸(s){ return 폄(s).replace(/크림\s*버치|내[추츄]럴\s*오크|화이트|블랙/g, ' ').replace(/[_(][a-z]{1,3}(?=[)\s_]|$)/gi, ' ').toLowerCase(); }
  function 조각(s){   /* 이웃 두 덩어리 + 숫자 덩어리 */
    const 들 = 몸(s).match(/[가-힣]|\d+|[a-z]+/g) || [], o = new Set();
    for(let i = 0; i < 들.length; i++){ if(/\d/.test(들[i])) o.add(들[i]); if(i) o.add(들[i - 1] + ' ' + 들[i]); }
    return o; }
  function 만들기(이름들){
    const 기 = new Map(), 수 = new Map(), 다 = new Set(이름들), 재 = s => 기.get(s) || (기.set(s, 조각(s)), 기.get(s));
    for(const s of 다) for(const k of 재(s)) 수.set(k, (수.get(k) || 0) + 1);
    const 무 = k => Math.log(1 + (다.size + 1) / ((수.get(k) || 0) + 1)) ** 2, 합 = m => { let t = 0; for(const k of m) t += 무(k); return t; };
    return { 점(가, 나){ const a = 재(가), b = 재(나); if(!a.size || !b.size) return 0; let t = 0; for(const k of a) if(b.has(k)) t += 무(k); return t ? t / Math.sqrt(합(a) * 합(b)) : 0; } };
  }
  /* 차례 = 배열 앞 칸부터 큰 것 먼저(다 같으면 원래 차례) */
  const 견줌 = (a, b) => { for(let i = 0; i < a.length; i++) if(a[i] !== b[i]) return b[i] - a[i]; return 0; };
  const 차례 = (들, 잰) => 들.map(x => [x, 잰(x)]).sort((a, b) => 견줌(a[1], b[1])).map(x => x[0]);
  const 색점 = (가, 나) => { const a = 색(가), b = 색(나); return !a || !b ? 1 : a === b ? 2 : 0; };   /* 같은 색 → 색 모름 → 다른 색 */
  /* 규격 팝업 명세 줄: 연 제품 이름 ↔ 명세 제품명, 또는 색만 다른 같은 명세 이름에 연결된 우리 제품 이름(「베이비옷장(W)」 에 그로잉핏이 연결 → 「베이비옷장(GIV)」 도 그로잉핏) 중 가장 많이 겹치는 것 */
  function 명세잼(제들, 연결이름, 이름){
    const 묶 = new Map(), 열 = p => [...조각(p)].join('|') || p; for(const p of new Set(제들)){ const k = 열(p); (묶.get(k) || 묶.set(k, new Set()).get(k)).add(p); 연결이름(p).forEach(x => 묶.get(k).add(x)); }
    const 잼 = 만들기([...[...묶.values()].flatMap(s => [...s]), 이름]), 기 = new Map();
    return p => { const k = 열(p); if(!기.has(k)) 기.set(k, Math.max(0, ...[...(묶.get(k) || [p])].map(x => 잼.점(이름, x)))); return 기.get(k); };
  }
  /* 규격 팝업 「단품 추가」 목록: 팝업을 연 제품 → 명세 제품명·연 제품 이름과 많이 겹치는 것 → 명세와 색 같은 것 → 원래 차례(사이즈) */
  function 단품차례(목, 줄, 명세){
    const 소 = c => String(c ?? '').trim().toLowerCase(), 모 = new Set((줄.모들 || []).map(소)), 잼 = 만들기([...목.map(d => d.이름), 명세, 줄.이름 || '']);
    return 차례(목, d => [+모.has(소(d.코드)), 잼.점(d.이름, 명세) + 잼.점(d.이름, 줄.이름 || ''), 색점(명세, d.이름)]);
  }
  root.이름맞음 = { 만들기, 색, 조각, 견줌, 차례, 색점, 명세잼, 단품차례 };
})(typeof window === 'undefined' ? globalThis : window);
