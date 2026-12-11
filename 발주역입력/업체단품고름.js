/* 업체단품고름.js — 새로 올린 업체별단품 줄의 부속명 · 합판코드 고름 → 품번 · 합판코드(한 벌)
   쓰는 쪽 = 품목등록test서버용 · 영림원품목등록 품목등록업로드(기존). 셈·목록·저장을 고칠 땐 이 파일만 고치고 두 쪽 ?v= 를 같이 올린다.
   v1(12-10): 품목등록test서버용 v1.12.0 의 등약 · 고름셈 · 고름쓰기 · 목록을 그대로 옮김 + 다른 부속명이 같은 품번이 되면 둘 다 빈칸 + 품번이 바뀌면 영림원품목등록 손 값을 새 품번으로 옮김
   v2(12-10): 사장님 「부속명선택시 이 목록에서도 같이 변경되게 … 선택목록에 신규등록을 선택하면 새로운 부속명을 입력 … 다음 선택목록에 나타나게」 · 「부속명 선택시 다른 동일한 부속명도 함께 변경」
      고른 부속명 = 품명 마지막 _ 뒤도 바뀜(원래 품명 = 원[행].명 — 처음 바뀔 때 한 번 남김) · 원래 부속명이 같은 다른 제품 새 줄도 함께(한 제품 안에 같은 원래 이름이 둘 이상이면 누른 줄만, 다른 제품에서도 그런 제품은 뺌) · 신규 {부속명:{약}} = 목록에 남음
      저장 = runTransaction 한 번(읽기 → 셈 → 모든 문서 같이 쓰기 — 일부만 바뀐 채 안 남음)
   v3(12-10): 사장님 「합판이 없어도 신규 입력이 적용되게 해줘」 — 덜번(r) = 사람이 부속명을 고른(신규등록 포함) 줄이 합판코드만 없을 때 보여 줄 `제품품번_제품색-약`. 화면에만 — 창고 품번은 합판코드를 고를 때까지 빈칸(덜 된 품번이 BOM·보내기로 안 넘어감)
   v4(12-11): 사장님 「품번은 함부로 건드리면 안된다」 — 고른 줄(함께 바뀌는 줄 포함) 말고 다른 줄의 품번·합판코드는 안 바뀜. 품번이 하나라도 있는 제품 = 그 품번들의 제품색 약자(다르면 많은 쪽)를 그대로 씀 · 하나도 없는 제품만 전처럼 품명·합판색으로 셈. 같은 부속명·같은 품번 겹침 = 새로 고른 쪽만 빈칸
   v5(12-11): 사장님 「합판코드를 왜 자꾸 채우려고 하죠?」 「품목등록업로드에서 채우면 되잖아요」 · 「야 품번에 색정보 넣지마 … 품번은 함부로 건드리면 안된다」 — 품번 빈칸 줄 = 부속명·약자만 있으면 `제품품번-약자`(합판코드·제품색 안 봄). 있는 품번 = 부속명을 다시 고른 줄(함께 바뀌는 줄 포함)만 약자 자리만 바뀜. 합판코드 고름 = 그 칸만(품번 안 바뀜)
      빈칸으로 두는 때 = 부속명·약자 없음 · 같은 제품에 같은 부속명 둘 · 만들 품번이 다른 줄(제품 포함)·입력폼 품목 품번과 같음(대소문자 안 가림). 덜번(v3)은 없앰. 쓰기 k '번' = 빈칸 품번만 셈해 채움(화면 단추 없음)
      v5.1: 고름이 빈 {} 이면 안 씀 — merge 로 빈 {} 를 쓰면 저장된 고름이 모두 지워짐
   v6(12-11): 사장님 「테스트서버용 - 붉은색 제품들 부속을 좌우로 나누기 위함 입니다.분할 할 수 있게 해주세요 분할시 다른 속성은 모두 동일합니다」 — 부속명 ▾ 목록에 「분할」(쪽.분할 = 품목등록test서버용만) · 분할로 생긴 줄만 「분할 취소」
      새 줄 = 원래 줄 바로 아래 · 모든 칸·원·고름 같음 · 품번만 빈칸 · 투입수량 짝수 = 반씩(그 밖 = 두 줄 같은 값) · 행 = 90001 부터(엑셀 행 번호와 안 겹침) · 원[새행].나눔 = {행:나눈 줄, 반, 손반} · 새 줄에 뿌리 = 원본에서 온 줄 행(행 번호로 정한 규칙이 봄)
      손 값 = 고름[새행].손 에 맡겨 두고 품번이 생길 때 그 품번으로(고름[새행].본 = 원래 줄 품번 — 품목별 기본값·고정값 바꿈도 따라감 · 공통 묶음 자리는 원래 줄 그대로). 나뉜 두 줄은 부속명을 다시 고를 수 있음 · 누른 줄만 바뀜
   v7(12-11): 사장님 「테스트서버용 분할 한 품목 되돌리기 만들어줘」 — 「분할 취소」 → 「되돌리기」(나눈 두 줄 어느 쪽 ▾ 에서도). 분할 직전 값 = 원[새행].나눔.전 {칸(품명·품번·투입수량·합판코드), 명, 고(고름), 번들, 제·공(그 품번 손 값)} → 되돌리면 그대로
      윗줄에서 누름 = 그 줄에서 나뉜 것 중 가장 나중 분할부터 하나씩 · 아래 줄에서 누름 = 그 줄의 분할(그 줄을 또 나눴으면 그것부터) · 나중에 나뉜 형제가 남아 있으면 윗줄 이름·품번은 그대로 두고 직전 값을 그 형제에게 넘김
      v6 때 나뉜 줄(전 없음) = 옛전 — 남은 기록으로 셈, 확실하지 않으면 안 되돌림. 되돌릴 품번을 다른 줄이 쓰면 저장 안 함
   자료: 발주역입력_영림원품목등록 / 품목등록업로드_n 줄 v[품번] · v[합판코드](시트 코드 — 영림원 자재 코드 아님) · _업체별단품고름 { 원:{행:{…, 명(원래 품명)}}, 신규:{부속명:{약, 때}}, 고름:{행:{부, 합, 번(빈칸이 되기 전 품번), 손(그때 손 값)}} }
   쓰는 법: const 고 = 업체단품고름.만들기({ 칸:()=>칸, 조각:()=>창고 줄 그대로의 조각들, 잠김:제품=>까닭, 분할:true(▾ 에 분할), 앞:async()=>{}, 바뀜:()=>{}, 알림:글=>{}, 새번:제품=>바뀐 제품 품번 }); 고.구독(); */
(function(){
  const 자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록'], 손자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록_입력'];
  const 파 = 'https://www.gstatic.com/firebasejs/11.2.0/';
  const 시트 = '품목등록업로드', 이름꼴 = s => String(s).replace(/\//g, '／'), 글 = v => String(v ?? '').trim();
  const 꼬리 = n => { const t = 글(n), j = t.lastIndexOf('_'); return j < 0 ? '' : t.slice(j + 1).trim(); }, 붙임 = s => String(s ?? '').replace(/\s+/g, ''), 신규글 = '\u0001신규등록', 분할글 = '\u0001분할', 취소글 = '\u0001분할취소', 조각한도 = 500000;   /* 조각한도 = tools/영림원품목등록읽기.py 와 같음 */
  function 만들기(쪽){
    const 상 = { 원:{}, 고름:{}, 신규:{}, 원부:[] }; let 줄서기 = Promise.resolve();
    const I = k => 쪽.칸().indexOf(k), 트 = (r, k) => { const i = I(k); return i < 0 ? '' : 글(r.v[i]); }, 줄들 = () => [].concat(...쪽.조각().filter(Boolean)), 모 = r => 트(r, '모품목(상위 품번)');
    const 지금것 = () => ({ 줄:줄들(), 원:상.원, 신규:상.신규 });   /* 저장할 땐 창고에서 방금 읽은 것으로 바꿔 씀 */
    const 원래 = (r, 원) => 꼬리((원[r.행] || {}).명 || 트(r, '품명'));   /* 원래 부속명 = 바뀌기 전 품명 마지막 _ 뒤 */
    function 구독(){ const { doc, onSnapshot } = window.fbRead; let 끊기 = [];
      onSnapshot(doc(window.db, ...자리, '_시트목록'), m => { 끊기.forEach(f => f()); 끊기 = [];
        const s = ((m.exists() && m.data().시트들) || []).find(x => x.이름 === '원부자재'), 조 = new Array((s && s.조각) || 0).fill(null);
        for(let k = 0; k < 조.length; k++) 끊기.push(onSnapshot(doc(window.db, ...자리, `원부자재_${k+1}`), d => { 조[k] = (d.exists() && d.data().줄) || []; if(조.every(Boolean)) 상.원부 = [].concat(...조).map(r => ({ 번:글(r.v[1]), 명:글(r.v[0]) })).filter(x => /^(pb|md)_/.test(x.번)); }, () => {})); }, () => {});
      onSnapshot(doc(window.db, ...자리, '_업체별단품고름'), d => { const x = d.exists() ? d.data() : {}; 상.원 = x.원 || {}; 상.고름 = x.고름 || {}; 상.신규 = x.신규 || {}; 쪽.바뀜(); }, () => {}); }
    function 약셈(것){ const 셈 = new Map();
      for(const r of 것.줄){ if(것.원[r.행] || 트(r, '품목자산분류') !== '반제품') continue; const 번 = 트(r, '품번'), n = 글(r.v[0]), g = 번.match(/-([A-Za-z0-9]+)_[A-Za-z0-9]+$/), j = n.lastIndexOf('_'); if(!g || j < 0) continue;
        const 명 = n.slice(j + 1), m = 셈.get(명) || 셈.set(명, new Map()).get(명); m.set(g[1], (m.get(g[1]) || 0) + 1); }
      return 셈; }
    function 등약(것 = 지금것()){ const o = new Map(); for(const [명, m] of 약셈(것)) o.set(명, [...m].sort((a, c) => c[1] - a[1])[0][0]);
      const 있 = new Set([...o.keys()].map(붙임)); for(const [명, x] of Object.entries(것.신규)) if(x && x.약 && !있.has(붙임(명))) o.set(명, x.약);   /* 새로 등록한 이름 — 옛 줄에 같은 이름이 있으면 옛 줄 약이 먼저 */
      return o; }
    /* 새 부속명·약자 막는 까닭 — {명, 약} 빈칸 = 됨. 띄어쓰기만 다른 이름 · 대소문자만 다른 약자도 같은 것 */
    function 신규막음(명, 약, 것 = 지금것()){ const 셈 = 약셈(것), 이름 = new Set(), 약들 = new Map();
      for(const [n, m] of 셈){ 이름.add(붙임(n)); for(const y of m.keys()) 약들.set(y.toLowerCase(), n); }
      for(const o of Object.values(것.원)) if(o && o.부){ 이름.add(붙임(o.부)); if(o.약 && !약들.has(o.약.toLowerCase())) 약들.set(o.약.toLowerCase(), o.부); }
      for(const [n, x] of Object.entries(것.신규)){ 이름.add(붙임(n)); if(x && x.약) 약들.set(x.약.toLowerCase(), n); }
      const t = 글(명), y = 글(약);
      return { 명:!t ? '빈칸' : t.includes('_') ? '_ 는 품명 나눔 글자' : /[\u0000-\u001f]/.test(t) ? '못 쓰는 글자' : 이름.has(붙임(t)) ? '이미 있는 부속명' : '',
        약:!y ? '빈칸' : !/^[A-Za-z0-9]+$/.test(y) ? '영문·숫자만' : 약들.has(y.toLowerCase()) ? '이미 있는 약자 — ' + 약들.get(y.toLowerCase()) : '' }; }
    const 약바꿈 = (번, m, 약) => { const g = 번.startsWith(m) && 번.slice(m.length).match(/^(_[A-Za-z0-9]+)?-[A-Za-z0-9]+(_[A-Za-z0-9]+)?$/); return g ? `${m}${g[1] || ''}-${약}${g[2] || ''}` : 번; };   /* 있는 품번 = 약자 자리만 */
    /* 입력폼 품목(erp_items) 모든 품번 — 로그인 기기만 · 쪽마다 한 번 읽음(그 뒤 새로 보낸 것 = 폼결과) · 못 읽으면 저장 안 함 */
    let 등록 = null; const 등록번들 = () => !window.폼로그인 ? Promise.resolve([]) : (등록 = 등록 || Promise.all([import(파 + 'firebase-app.js'), import(파 + 'firebase-firestore.js')]).then(([a, f]) => f.getDocs(f.collection(f.getFirestore(a.getApp('erp-input')), 'erp_items'))).then(s => s.docs.map(d => 글(d.data().code)).filter(Boolean)).catch(e => { 등록 = null; throw e; }));
    /* 고른 줄(셀 = 행 글자 Set)만 새 품번 — Map 행 → 품번('' = 빈칸). 안 고른 줄은 안 셈 */
    function 고름셈(셀, 고새, 것 = 지금것(), 약표 = 등약(것), 등록목 = []){ const 낮 = s => s.toLowerCase(), 부of = r => (고새[r.행] || {}).부 || (것.원[r.행] || {}).부 || '', 약of = r => (고새[r.행] || {}).부 ? (약표.get(고새[r.행].부) || '') : (것.원[r.행] || {}).약 || '';
      const 수 = new Map(), 쓴 = new Set(), 결 = new Map(), 폼 = (window.폼결과 && 폼결과.결과 && 폼결과.결과('품목')) || {}; for(const k of Object.keys(폼).concat(등록목)) 쓴.add(낮(k.trim()));
      for(const r of 것.줄){ const 번 = 트(r, '품번'); if(번 && !셀.has(String(r.행))) 쓴.add(낮(번));
        if(것.원[r.행] && 트(r, '품목자산분류') !== '제품' && 부of(r)){ const k = 모(r) + '\t' + 부of(r); 수.set(k, (수.get(k) || 0) + 1); } }
      const 들 = 것.줄.filter(r => 셀.has(String(r.행)) && 것.원[r.행]).map(r => { const m = 모(r), 옛 = 트(r, '품번'), 부 = 부of(r), 약 = 약of(r), 새 = !m || !부 || !약 ? '' : 옛 ? 약바꿈(옛, m, 약) : `${m}-${약}`;
        return { r, 옛, 새:새 === 옛 || 수.get(m + '\t' + 부) === 1 ? 새 : '' }; });
      const 번수 = {}; for(const y of 들) if(y.새) 번수[낮(y.새)] = (번수[낮(y.새)] || 0) + 1;
      for(const y of 들) 결.set(y.r.행, y.새 && y.새 !== y.옛 && (번수[낮(y.새)] > 1 || 쓴.has(낮(y.새))) ? '' : y.새);
      return 결; }
    let 나뉜원 = null, 나뉜 = new Set(); const 나뉨 = (행, 원) => { if(나뉜원 !== 원){ 나뉜 = new Set(Object.entries(원).filter(([, o]) => o && o.나눔).flatMap(([h, o]) => [h, String(o.나눔.행)])); 나뉜원 = 원; } return 나뉜.has(String(행)); };   /* 분할로 생긴 줄 + 나눈 줄 */
    const 고를수 = (r, k, 원 = 상.원) => { const o = 원[r.행]; return !!o && !쪽.잠김(모(r)) && (k === '부' ? !o.부 || !!o.겹 || 나뉨(r.행, 원) : !!o.합없음); };
    const 나눌수 = (r, 원 = 상.원) => !!원[r.행] && 트(r, '품목자산분류') === '반제품' && !쪽.잠김(모(r));
    const 드롭 = (r, k) => 고를수(r, k) || (k === '부' && !!쪽.분할 && 나눌수(r));   /* ▾ 있는 줄 */
    const 지금 = (행, k) => (상.고름[행] || {})[k] || '', 원명 = 행 => (상.원[행] || {}).명 || '';
    function 목록(행, k){ if(k === '부'){ const r = 줄들().find(x => x.행 === +행), 고 = !!r && 고를수(r, '부'), 나 = !!r && !!쪽.분할 && 나눌수(r);
        return [...(고 ? [[신규글, '신규등록']] : []), ...(나 ? [[분할글, '분할']] : []), ...(나 && 나뉨(행, 상.원) ? [[취소글, '되돌리기']] : []), ...(고 ? [...등약().keys()].sort((a, c) => a.localeCompare(c, 'ko')).map(v => [v, v]) : [])]; }
      const o = 상.원[행] || {}, 같 = o.판 ? 상.원부.filter(x => x.번.startsWith(o.판 + '_')) : []; return (같.length ? 같 : 상.원부).map(x => [x.번, x.명 + ' · ' + x.번]); }
    /* 부속명을 고른 줄 → 함께 바뀌는 줄들(원래 부속명이 같은 다른 제품 새 줄). 누른 제품에 같은 원래 이름이 둘 이상 = 누른 줄만 */
    function 함께(r, 것 = 지금것()){ const n = 원래(r, 것.원); if(!n) return [r]; const 제별 = new Map();
      for(const x of 것.줄){ if(!것.원[x.행] || 트(x, '품목자산분류') === '제품' || 원래(x, 것.원) !== n) continue; const m = 모(x); 제별.set(m, (제별.get(m) || []).concat(x)); }
      if((제별.get(모(r)) || []).length !== 1) return [r];
      return [r, ...[...제별.values()].filter(v => v.length === 1 && v[0].행 !== r.행 && 고를수(v[0], '부', 것.원)).map(v => v[0])]; }
    /* 품번이 바뀐 줄의 영림원품목등록 손 값(_입력/{제품} · _공통)을 새 품번으로 — 옛 품번 값은 안 지움 · 남의 값은 안 따라옴. 여러 제품을 한 번에 셈(옮 = Map 제품 → [{행, 전, 후, 빔}]) */
    function 손값셈(옮, 공, 제값, 고옛, 쓸고){ const 짝 = new Map(), 나짝 = [], 새제들 = new Map(), 새공 = {};
      for(const [m, 목] of 옮){ const 제 = 제값.get(m) || {}, 새제 = {};
        for(const { 행, 전, 후, 빔, 본 } of 목){ if(전 && 후 && 전 !== 후) 짝.set(전, 후); if(!전 && 본 && 후 && 본 !== 후) 나짝.push([본, 후]); const 값 = 빔 ? (고옛[행] || {}).손 || {} : Object.assign({}, 공[전], 제[전]);
          if(!후){ 쓸고[행] = Object.assign({}, 쓸고[행], { 번:전, 손:값 }); continue; }   /* 품번이 빈칸이 됨 = 손 값을 고름에 맡겨 둠(다른 줄이 그 품번을 써도 안 잃음) */
          const 줄 = {}; for(const k of Object.keys(제[후] || {})) 줄[k] = '';   /* 그 품번에 남은 다른 줄 값은 안 따라옴 */
          Object.assign(줄, 값); if(Object.keys(줄).length) 새제[후] = 줄; }
        if(Object.keys(새제).length) 새제들.set(m, 새제); }
      for(const [전, 후] of [...나짝, ...짝]){ const g = 공['#품목기본번@' + 전]; if(g) 새공['#품목기본번@' + 후] = g;
        for(const [k, v] of Object.entries(공['#고정바꿈'] || {})) if(v && k.endsWith('@' + 전)) (새공['#고정바꿈'] ||= {})[k.slice(0, -전.length) + 후] = v; }
      for(const [k, v] of Object.entries(공['#공통'] || {})){ if(!k.startsWith('줄@')) continue; const 새 = String(v || '').split('|').map(q => 짝.get(q.trim()) || q).join('|'); if(새 !== String(v || '')) (새공['#공통'] ||= {})[k] = 새; }
      return { 새제들, 새공 }; }
    async function 쓴다(목, 신규){ const { doc, runTransaction } = window.fbRead; if(쪽.앞) await 쪽.앞(); const 등록목 = 목.some(x => x.k !== '합') ? await 등록번들() : [];
      const n = 쪽.조각().length, 곳들 = Array.from({ length:n }, (_, i) => doc(window.db, ...자리, `${시트}_${i+1}`)), 고곳 = doc(window.db, ...자리, '_업체별단품고름'), 공곳 = doc(window.db, ...손자리, '_공통');
      await runTransaction(window.db, async 한 => {   /* 읽기 모두 먼저 → 쓰기 모두 한 번에 · 그사이 누가 바꾸면 저절로 다시 */
        const 문 = (await Promise.all(곳들.map(c => 한.get(c)))).map((d, i) => ({ 곳:곳들[i], 들:(d.exists() && d.data().줄) || [], 바:false })), gd = await 한.get(고곳), g = gd.exists() ? gd.data() : {}, 고옛 = g.고름 || {};
        const 것 = { 줄:[].concat(...문.map(z => z.들)), 원:g.원 || {}, 신규:Object.assign({}, g.신규) }, 때 = new Date().toISOString();
        if(신규){ const 막 = 신규막음(신규.명, 신규.약, 것); if(막.명 || 막.약) throw new Error(막.명 || 막.약); 것.신규[신규.명] = { 약:신규.약, 때 }; }
        const 할 = new Set(), 셀 = new Set(), 합고 = new Map(), 고새 = Object.assign({}, 고옛), 바뀐 = new Set();
        for(const { 행, k, v } of 목){ const r = 것.줄.find(x => x.행 === +행); if(!r || !v) continue;
          if(k === '번'){ if(것.원[r.행] && 트(r, '품목자산분류') === '반제품' && !트(r, '품번') && !쪽.잠김(모(r))){ 할.add(모(r)); 셀.add(String(r.행)); } continue; }
          if(!고를수(r, k, 것.원)) continue;
          for(const x of k === '부' ? 함께(r, 것) : [r]){ 할.add(모(x)); 고새[x.행] = Object.assign({}, 고새[x.행], { [k]:v }); 바뀐.add(String(x.행)); if(k === '부') 셀.add(String(x.행)); else 합고.set(x.행, v); } }
        if(!할.size){ if(신규) throw new Error('이 줄은 지금 고를 수 없음'); return; }
        const ni = I('품명'), pi = I('품번'), hi = I('합판코드'), 쓸고 = {}, 쓸원 = {}, 옮 = new Map(); 바뀐.forEach(h => { 쓸고[h] = 고새[h]; });
        const 결들 = 고름셈(셀, 고새, 것, 등약(것), 등록목);
        for(const z of 문) for(const r of z.들){ const 부 = (고새[r.행] || {}).부, 품 = 글(r.v[ni]), j = 품.lastIndexOf('_');
          if(부 && 것.원[r.행] && j >= 0 && 꼬리(품) !== 부 && 고를수(r, '부', 것.원)){ if(!것.원[r.행].명) 쓸원[r.행] = { 명:품 }; r.v[ni] = 품.slice(0, j + 1) + 부; z.바 = true; }   /* 품명 = 고른 부속명 · 전에 고른 줄도 맞춤 */
          if(합고.has(r.행) && 글(r.v[hi]) !== 합고.get(r.행)){ r.v[hi] = 합고.get(r.행); z.바 = true; }   /* 합판코드 = 그 칸만 */
          const 번 = 결들.get(r.행), 옛 = 글(r.v[pi]); if(번 === undefined || 번 === 옛) continue;
          const m = 모(r); 옮.set(m, (옮.get(m) || []).concat({ 행:r.행, 전:옛 || (고옛[r.행] || {}).번 || '', 후:번, 빔:!옛, 본:(고옛[r.행] || {}).본 || '' })); r.v[pi] = 번 || null; z.바 = true; }
        const 제들 = [...옮.keys()], 제곳 = new Map(제들.map(m => [m, doc(window.db, ...손자리, 이름꼴((쪽.새번 && 쪽.새번(m)) || m))])), 제값 = new Map(); let 공 = {};
        if(제들.length){ const [a, ...b] = await Promise.all([한.get(공곳), ...제들.map(m => 한.get(제곳.get(m)))]); 공 = (a.exists() && a.data().값) || {}; b.forEach((d, i) => 제값.set(제들[i], (d.exists() && d.data().값) || {})); }
        const { 새제들, 새공 } = 손값셈(옮, 공, 제값, 고옛, 쓸고);
        for(const [m, 값] of 새제들) 한.set(제곳.get(m), { 값, 고친때:때 }, { merge:true });
        if(Object.keys(새공).length) 한.set(공곳, { 값:새공, 고친때:때 }, { merge:true });
        for(const z of 문) if(z.바) 한.set(z.곳, { 줄:z.들 }, { merge:true });
        한.set(고곳, Object.assign({ 고친때:때 }, Object.keys(쓸고).length ? { 고름:쓸고 } : {}, Object.keys(쓸원).length ? { 원:쓸원 } : {}, 신규 ? { 신규:{ [신규.명]:것.신규[신규.명] } } : {}), { merge:true }); }); }
    /* v7 되돌릴 분할 = 그 줄 아래로 나뉜 것 중 가장 나중 것(행 번호 = 나눈 차례) · 없으면 그 줄을 만든 분할 */
    function 되돌줄(행, 원){ const 아래 = h => Object.keys(원).filter(k => +k > h && 원[k] && 원[k].나눔 && +원[k].나눔.행 === h).map(Number), 볼 = [+행]; let 끝 = 0;
      while(볼.length) for(const k of 아래(볼.pop())){ 끝 = Math.max(끝, k); 볼.push(k); }
      return 끝 || ((원[행] || {}).나눔 ? +행 : 0); }
    /* v6 때 나뉜 줄 x(윗줄 s)의 직전 값 — 본 = 윗줄의 직전 품번. 손 값은 그 품번 자리에 그대로 남아 있음(품번이 바뀌어도 옛 자리는 안 지움) */
    const 전꼴 = 전 => Object.assign({ 명:'', 고:{}, 번들:[], 제:{}, 공:{} }, JSON.parse(JSON.stringify(전)));
    function 옛전(x, s, 원, 고옛){ const 모름 = () => { throw new Error('분할 전 값을 모름 — 행 ' + s.행); }, 나 = 원[x.행].나눔, 고x = 고옛[x.행] || {}, 고s = 고옛[s.행] || {}, 원s = 원[s.행] || {}, 본 = 고x.본 || '', 투 = x.v[I('투입수량')] ?? null; let 품명;
      if(나.손반) 모름();
      if(!고s.부 && !원s.명){ if(트(s, '품번') !== 본) 모름(); 품명 = s.v[I('품명')]; }
      else { const 약 = (본.match(/-([A-Za-z0-9]+)(?:_[A-Za-z0-9]+)?$/) || [])[1]; if(!원s.명 || (본 ? 약 !== 원s.약 : 고x.부 && x.행 > 90010)) 모름(); 품명 = 원s.명; }   /* 90001~90010 = 이 판 전에 나뉜 줄 — 나눌 때 이름을 안 바꾼 줄임을 백업으로 봄 */
      const 고 = Object.assign({}, 고s); delete 고.부; if(고.번){ delete 고.번; delete 고.손; }
      return { 칸:{ 품명, 품번:본 || null, 투입수량:나.반 ? 꼴로(Number(투) * 2, 투) : 투 }, 명:'', 고, 번들:[], 제:{}, 공:{} }; }
    /* 한 줄 → 두 줄(취소 = 되돌리기 — 분할로 생긴 줄을 없애고 윗줄을 분할 직전 값으로) — runTransaction 한 번 */
    const 크기 = r => new TextEncoder().encode(JSON.stringify(r)).length, 반셈 = x => { const n = Number(x); return 글(x) !== '' && Number.isInteger(n) && n > 0 && n % 2 === 0 ? n / 2 : 0; }, 꼴로 = (n, 본보기) => typeof 본보기 === 'number' ? n : String(n);
    async function 나눈다(행, 취소){ const { doc, runTransaction, deleteField } = window.fbRead; if(쪽.앞) await 쪽.앞();
      const n = 쪽.조각().length, 조곳 = i => doc(window.db, ...자리, `${시트}_${i+1}`), 고곳 = doc(window.db, ...자리, '_업체별단품고름'), 목곳 = doc(window.db, ...자리, '_시트목록'), 공곳 = doc(window.db, ...손자리, '_공통');
      await runTransaction(window.db, async 한 => {
        const 문 = (await Promise.all(Array.from({ length:n }, (_, i) => 한.get(조곳(i))))).map((d, i) => ({ 곳:조곳(i), 들:(d.exists() && d.data().줄) || [], 바:false })), gd = await 한.get(고곳), md = await 한.get(목곳), g = gd.exists() ? gd.data() : {}, 원 = g.원 || {}, 고옛 = g.고름 || {}, 시트들 = (md.exists() && md.data().시트들) || [], 시 = 시트들.find(x => x.이름 === 시트), 때 = new Date().toISOString();
        if(!시 || (시.조각 || 1) !== n) throw new Error('시트가 새로 올라옴');
        const 줄 = [].concat(...문.map(z => z.들)), r = 줄.find(x => x.행 === +행), 있 = r && 문.find(z => z.들.includes(r)); if(!r || !나눌수(r, 원)) throw new Error('이 줄은 지금 나눌 수 없음');
        const m = 모(r), pi = I('품번'), qi = I('투입수량'), 투키 = '투입수량@' + m, 제곳 = doc(window.db, ...손자리, 이름꼴((쪽.새번 && 쪽.새번(m)) || m)), [ad, bd] = await Promise.all([한.get(공곳), 한.get(제곳)]), 공 = (ad.exists() && ad.data().값) || {}, 제 = (bd.exists() && bd.data().값) || {}, 바꿈 = 공['#품번바꿈'] || {};
        const 번들 = x => { const p = 트(x, '품번'), q = p && 글(바꿈['번@' + p]); return [p, q].filter(Boolean); };
        const 손of = x => { const p = 번들(x); return p.length ? Object.assign({}, ...p.map(q => 공[q]), ...p.map(q => 제[q])) : Object.assign({}, (고옛[x.행] || {}).손); };
        const 쓸고 = {}, 쓸원 = {}, 쓸공 = {}, 쓸제 = {};
        const 손투 = (x, v) => { const p = 번들(x); if(!p.length){ 쓸고[x.행] = { 손:{ [투키]:v } }; return; } for(const q of p){ if((제[q] || {})[투키] != null) 쓸제[q] = { [투키]:v }; if((공[q] || {})[투키] != null) 쓸공[q] = { [투키]:v }; } };
        const 맵 = x => !!x && typeof x === 'object' && !Array.isArray(x), 맞춤 = (지, 전) => {   /* merge 로 지금 → 전 이 되게 할 값(같으면 undefined · 전에 없던 칸 = 지움 · 빈 {} 는 안 씀) */
          if(전 === undefined || (맵(전) && !Object.keys(전).length)) return 지 === undefined ? undefined : deleteField();
          if(!맵(지) || !맵(전)) return JSON.stringify(지) === JSON.stringify(전) ? undefined : 전;
          const o = {}; for(const k of new Set([...Object.keys(지), ...Object.keys(전)])){ const y = 맞춤(지[k], 전[k]); if(y !== undefined) o[k] = y; } return Object.keys(o).length ? o : undefined; };
        if(취소){ const x = 줄.find(y => y.행 === 되돌줄(r.행, 원)), 나 = x && 원[x.행].나눔, s = 나 && 줄.find(y => y.행 === +나.행); if(!s || !나눌수(s, 원)) throw new Error('나눈 줄이 없음');
          const 전 = 전꼴(나.전 || 옛전(x, s, 원, 고옛)), 옛번 = 트(s, '품번'), 없앨 = new Set([트(x, '품번')]), 형제 = Object.keys(원).map(Number).filter(h => h > x.행 && 원[h] && 원[h].나눔 && +원[h].나눔.행 === s.행).sort((a, b) => a - b); let 새번 = 옛번;
          if(형제.length){   /* 나중 분할이 남음 = 윗줄은 투입수량만 · 직전 값은 바로 다음 분할이 이어받음 */
            const 더 = (a, b) => 글(a) !== '' && 글(b) !== '' && isFinite(+a + +b) ? 꼴로(+a + +b, a) : a, 몫 = x.v[qi], 손몫 = 손of(x)[투키];
            if(나.반 && qi >= 0) s.v[qi] = 더(s.v[qi], 몫); if(나.손반) 손투(s, 더(손of(s)[투키], 손몫));
            형제.forEach((h, i) => { const 옛 = 원[h].나눔; let 새 = 전; if(i){ if(!옛.전) return; 새 = 전꼴(옛.전); if(나.반) 새.칸.투입수량 = 더(새.칸.투입수량, 몫);
                if(나.손반) for(const o of [새.고.손, ...Object.values(새.제), ...Object.values(새.공)]) if(o && o[투키] != null) o[투키] = 더(o[투키], 손몫); }
              const y = 맞춤(옛.전, 새); if(y !== undefined) 쓸원[h] = { 나눔:{ 전:y } }; }); }
          else { 새번 = 글(전.칸.품번); if(새번 && 새번 !== 옛번 && 줄.some(y => y !== s && y !== x && 번들(y).some(q => q.toLowerCase() === 새번.toLowerCase()))) throw new Error('되돌릴 품번을 다른 줄이 씀 — ' + 새번);
            for(const [k, v] of Object.entries(전.칸)) if(I(k) >= 0) s.v[I(k)] = v;
            const 명 = 맞춤((원[s.행] || {}).명, 전.명 || undefined); if(명 !== undefined) 쓸원[s.행] = { 명 };
            const 고 = 맞춤(고옛[s.행], 전.고); if(고 !== undefined) 쓸고[s.행] = 고;
            for(const q of 전.번들){ const a = 맞춤(제[q], 전.제[q]), b = 맞춤(공[q], 전.공[q]); if(a !== undefined) 쓸제[q] = a; if(b !== undefined) 쓸공[q] = b; } }
          없앨.delete(''); if(옛번 && !새번) 없앨.add(옛번);   /* 공통반자재 묶음 = 윗줄 자리는 되돌린 품번으로 · 없어진 품번은 뺌 */
          for(const [k, v] of Object.entries(공['#공통'] || {})){ if(!k.startsWith('줄@') || !글(v)) continue; const 들 = String(v).split('|').map(글); if(!들.some(q => 없앨.has(q) || (새번 !== 옛번 && q === 옛번))) continue;
            (쓸공['#공통'] ||= {})[k] = [...new Set(들.filter(q => !없앨.has(q)).map(q => q === 옛번 ? 새번 : q))].join('|'); }
          for(const y of [x, s]) 문.find(z => z.들.includes(y)).바 = true; const z = 문.find(z => z.들.includes(x)); z.들.splice(z.들.indexOf(x), 1);
          쓸원[x.행] = deleteField(); if(고옛[x.행]) 쓸고[x.행] = deleteField(); }
        else { const 새행 = Math.max(90000, ...줄.map(x => Number(x.행) || 0), ...Object.keys(원).map(Number).filter(isFinite), ...Object.keys(고옛).map(Number).filter(isFinite)) + 1, 새 = Object.assign({}, r, { 행:새행, 뿌리:r.뿌리 || r.행, v:[...r.v] }), o = 원[r.행], 기 = 고옛[r.행] || {}, 손 = 손of(r), 반 = qi >= 0 ? 반셈(r.v[qi]) : 0, 손반 = 반셈(손[투키]), 번목 = 번들(r), 담 = o => Object.fromEntries(번목.filter(q => o[q]).map(q => [q, o[q]])),
            전 = JSON.parse(JSON.stringify({ 칸:Object.fromEntries(['품명', '품번', '투입수량', '합판코드'].filter(k => I(k) >= 0).map(k => [k, r.v[I(k)] ?? null])), 명:(o || {}).명 || '', 고:기, 번들:번목, 제:담(제), 공:담(공) }));   /* v7 분할 직전 값 */
          새.v[pi] = null; if(반) r.v[qi] = 새.v[qi] = 꼴로(반, r.v[qi]);
          if(손반){ 손[투키] = String(손반); 손투(r, String(손반)); }
          쓸원[새행] = Object.assign({}, o, { 나눔:{ 행:r.행, 반:!!반, 손반:!!손반, 전 } });
          const 새고 = Object.assign({}, 기), 본 = 트(r, '품번') || 기.번 || 기.본 || ''; delete 새고.번; delete 새고.손; if(본) 새고.본 = 본; if(Object.keys(손).length) 새고.손 = 손; if(Object.keys(새고).length) 쓸고[새행] = 새고;
          있.들.splice(있.들.indexOf(r) + 1, 0, 새); 있.바 = true; }
        for(let i = 0; i < 문.length; i++){ const z = 문[i]; let 합 = z.바 ? z.들.reduce((t, x) => t + 크기(x), 0) : 0; while(합 > 조각한도 && z.들.length > 1){ const x = z.들.pop(); 합 -= 크기(x); if(!문[i+1]) 문.push({ 곳:조곳(i + 1), 들:[], 바:true }); 문[i+1].들.unshift(x); 문[i+1].바 = true; } }   /* 조각이 넘치면 끝 줄부터 다음 조각 앞으로 */
        for(const z of 문) if(z.바) 한.set(z.곳, { 줄:z.들 }, { merge:true });
        if(문.length !== n) 한.set(목곳, { 시트들:시트들.map(x => x === 시 ? Object.assign({}, x, { 조각:문.length, 줄수:문.reduce((t, z) => t + z.들.length, 0) }) : x) }, { merge:true });
        if(Object.keys(쓸공).length) 한.set(공곳, { 값:쓸공, 고친때:때 }, { merge:true });
        if(Object.keys(쓸제).length) 한.set(제곳, { 값:쓸제, 고친때:때 }, { merge:true });
        한.set(고곳, Object.assign({ 고친때:때, 원:쓸원 }, Object.keys(쓸고).length ? { 고름:쓸고 } : {}), { merge:true }); }); }
    const 차례로 = 일 => (줄서기 = 줄서기.then(일).then(() => 쪽.알림(''), er => 쪽.알림('저장하지 못했습니다 — 새로고침 뒤 다시 해 보십시오 ' + ((er && (er.code || er.message)) || ''))));   /* 앞 고름이 끝난 뒤 다음 */
    const 쓰기 = (목, 신규) => 차례로(() => 쓴다(목, 신규));
    /* 목록에서 고름 = 저장 · 「신규등록」 = 새 부속명 · 품번 약자 칸(쪽.창꼴 = 그 쪽 드롭 모양) */
    function 고르기(앵커, 행, k, v){ if(v === 분할글 || v === 취소글) return 차례로(() => 나눈다(행, v === 취소글)); if(v !== 신규글) return 쓰기([{ 행, k, v }]); 신규창(앵커, (명, 약) => 쓰기([{ 행, k, v:명 }], { 명, 약 })); }
    function 신규창(앵커, 됨){ const 꼴 = 쪽.창꼴 || {}, d = document.createElement('div'); d.className = 꼴.틀 || 'vpd'; d.style.display = 'block'; let q = 앵커.getBoundingClientRect();
      d.innerHTML = `<input type="text" class="${꼴.칸 || ''}" placeholder="부속명" autocomplete="off" spellcheck="false"><input type="text" class="${꼴.칸 || ''}" placeholder="품번 약자" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="url"><div class="act 지금" role="button" tabindex="0">저장</div>`;
      document.body.appendChild(d); const [명, 약] = d.querySelectorAll('input'), 단 = d.querySelector('.act'), 볼 = window.visualViewport; let 손댐 = new Set();
      const 놓기 = () => { if(앵커.isConnected) q = 앵커.getBoundingClientRect(); const 위 = 볼 ? 볼.offsetTop : 0, 끝 = 위 + (볼 ? 볼.height : innerHeight), w = d.offsetWidth, h = d.offsetHeight; let x = q.right + 10; if(x + w > innerWidth - 4) x = q.left - 10 - w >= 4 ? q.left - 10 - w : Math.max(4, innerWidth - w - 4);
        d.style.left = x + 'px'; d.style.top = Math.max(위 + 4, Math.min(q.top, 끝 - h - 4)) + 'px'; };
      const 칠 = 다 => { const 막 = 신규막음(명.value, 약.value); [[명, 막.명], [약, 막.약]].forEach(([el, 왜]) => { const 빨 = 왜 && (다 || 손댐.has(el)) && (다 || el.value.trim()); el.style.boxShadow = 빨 ? 'inset 0 0 0 2px var(--vg-red)' : ''; el.title = 빨 ? 왜 : ''; }); return !막.명 && !막.약; };
      const 닫기 = () => { document.removeEventListener('pointerdown', 밖, true); removeEventListener('scroll', 놓기, true); removeEventListener('resize', 놓기); if(볼){ 볼.removeEventListener('resize', 놓기); 볼.removeEventListener('scroll', 놓기); } d.remove(); }, 밖 = e => { if(!d.contains(e.target)) 닫기(); };
      const 저장 = () => { if(!칠(true)) return; const a = 글(명.value), b = 글(약.value); 닫기(); 됨(a, b); };
      d.addEventListener('input', e => { 손댐.add(e.target); 칠(); }); 단.addEventListener('click', 저장);
      d.addEventListener('keydown', e => { e.stopPropagation(); if(e.isComposing) return; if(e.key === 'Escape') 닫기(); else if(e.key === 'Enter'){ e.preventDefault(); if(e.target === 명) 약.focus(); else 저장(); } });
      document.addEventListener('pointerdown', 밖, true); addEventListener('scroll', 놓기, true); addEventListener('resize', 놓기); if(볼){ 볼.addEventListener('resize', 놓기); 볼.addEventListener('scroll', 놓기); }
      놓기(); 명.focus({ preventScroll:true }); return d; }
    return { 상, 구독, 등약, 고름셈, 드롭, 지금, 원명, 목록, 함께, 신규막음, 고르기, 쓰기 };
  }
  window.업체단품고름 = { 만들기 };
})();
