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
   v8(12-11): 사장님 「테스트서버용 이미 품번이 확정된 품목도 부속명 신규등록으로 변경할 수 있게 해줘」 — 품번 있는 반제품 줄(원 기록 없는 옛 줄도)의 ▾ 에도 「신규등록」·부속명 목록(쪽.확정 = 품목등록test서버용만)
      품번 있는 줄 = 누른 줄 하나만(`이름바꿈`) — 품명 끝 부속명 · 품번 약자 자리. 안 정해진 줄의 「함께」 는 그대로, 품번 있는 줄은 따라 바뀌지 않음
      따라가는 것: 손 값(입력 문서 어디에 있든) · 품목별 기본값 · 고정값 바꿈 · 폐기 품번 바꾸기 · 공통반자재 줄@ · 진아 단가표 묶음 부속. 막는 것(`막힘`, ▾ 마우스 까닭): 그 줄 품번·공통 품번이 입력폼에 있음 · 진아 구매+가공 보내기에 든 품번 · 로그인 전 · 이미 쓰는 품번 · 같은 제품 같은 부속명
      되돌리기 = `바꿈`[행][때] {전, 후, 고, 명, 값} — 분할과 때로 견줘 가장 나중 것부터 하나씩(`되돌대상`). 바꾼 뒤 고친 손 값은 돌아간 품번으로 이어짐
   v9(12-14): 사장님 「현재 입력값이 실제 선택목록의 값과 동일한 값들이 많습니다. 이렇게 동일한 값이 매칭이 있는 경우 자동으로 선택되어 품번이 적용되게 해주세요」 — `자동셈`·`자동`
      대상 = 품번 빈칸 반제품 새 줄 중 사람이 고른 적 없는 줄(고름[행].부 없음) · 분할한 줄 아님 · 첫고를수 · 품명 끝(꼬리 — 앞뒤 빈칸만 무시) = 부속명 ▾ 목록 값 하나와 글자 그대로 같음(같은 값 둘 이상 = 안 고름)
      고르는 길 = 사람이 ▾ 로 고른 것과 같은 `쓴다`(runTransaction 한 번 · 고름셈 · 손값셈) — 다만 함께(v2)는 안 씀(같은 이름 줄은 모두 자동 대상에 이미 듦 · 사람이 고른 줄은 안 건드림)
      품번이 빈칸으로 셈되는 줄(같은 제품 같은 부속명 · 이미 쓰는 품번) = 고르지 않고 빨강 그대로. 기록 = _업체별단품고름.자동[행] {부, 번, 때} (사람 고름과 따로)
   자료: 발주역입력_영림원품목등록 / 품목등록업로드_n 줄 v[품번] · v[합판코드](시트 코드 — 영림원 자재 코드 아님) · _업체별단품고름 { 원:{행:{…, 명(원래 품명)}}, 신규:{부속명:{약, 때}}, 고름:{행:{부, 합, 번(빈칸이 되기 전 품번), 손(그때 손 값)}} }
   v12(12-23): 사장님 「서랍재 속고는 모든 다 X」 · 「서랍재는 모두 w1  1면 이어야 함」 — 다른 부속(마이다 등)이 서랍재·속고로 바뀔 때 옛 부속의 손 결보호(서랍재W·D 는 엣지W·D 도)는 안 옮김 → 영림원품목등록 규칙(X · W1·D0). 옛 품번 값은 그대로 둠(되돌리기)
   v13(12-23): 서랍재·속고로 바뀔 때 옛 부속의 손 보드두께·엣지두께도 안 옮김(루네 400 블랙 서랍재가 18·1 로 남음) → 자재매칭 두께
   쓰는 법: const 고 = 업체단품고름.만들기({ 칸:()=>칸, 조각:()=>창고 줄 그대로의 조각들, 잠김:제품=>까닭, 분할:true(▾ 에 분할), 확정:true(품번 있는 줄도 ▾), 앞:async()=>{}, 바뀜:()=>{}, 알림:글=>{}, 새번:제품=>바뀐 제품 품번 }); 고.구독();
   v10(12-22): 쓰기 목 {홑:true} = 엑셀 올리기 — 그 줄만(같은 원래 부속명의 다른 줄로 안 번짐)
   v11(12-22): 사장님 「테스트서버용 부속검색에 품목삭제 선택이 가능하게 해서 선택시 해당 품목 삭제 되게 해주고 삭제된 부속은 비활성 줄 삭제된줄로 표기해줘」 — 부속명 ▾ 「품목삭제」(쪽.확정 = 품목등록test서버용만) · `지운다`
      지운 줄 = 품목등록업로드 조각에서 빼고(그 조각을 읽는 모든 곳에서 저절로 빠짐) `삭제`[행] {줄, 앞(같은 제품의 바로 윗줄 행 · 0 = 맨 위), 때} 로 옮김. 되돌리기 = 그 자리로. 원·고름·손 값·공통반자재 줄@ 은 그대로 둠(되돌리면 이어짐 · 다른 제품 안 바뀜)
      막음 = 제품 잠김 · 그 품번에 입력폼 문서(재공품 포함) · 진아 구매+가공 보내기 · 반제품 아닌 줄 */
(function(){
  const 자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록'], 손자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록_입력'], 폼자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원폼'];
  const 파 = 'https://www.gstatic.com/firebasejs/11.2.0/';
  const 시트 = '품목등록업로드', 이름꼴 = s => String(s).replace(/\//g, '／'), 글 = v => String(v ?? '').trim();
  const 꼬리 = n => { const t = 글(n), j = t.lastIndexOf('_'); return j < 0 ? '' : t.slice(j + 1).trim(); }, 붙임 = s => String(s ?? '').replace(/\s+/g, ''), 신규글 = '\u0001신규등록', 분할글 = '\u0001분할', 취소글 = '\u0001분할취소', 삭제글 = '\u0001품목삭제', 조각한도 = 500000;   /* 조각한도 = tools/영림원품목등록읽기.py 와 같음 */
  function 만들기(쪽){
    const 상 = { 원:{}, 고름:{}, 신규:{}, 바꿈:{}, 삭제:{}, 원부:[], 공:null, 진:null, 가:null }; let 줄서기 = Promise.resolve();
    const I = k => 쪽.칸().indexOf(k), 트 = (r, k) => { const i = I(k); return i < 0 ? '' : 글(r.v[i]); }, 줄들 = () => [].concat(...쪽.조각().filter(Boolean)), 모 = r => 트(r, '모품목(상위 품번)');
    const 지금것 = () => ({ 줄:줄들(), 원:상.원, 신규:상.신규 });   /* 저장할 땐 창고에서 방금 읽은 것으로 바꿔 씀 */
    const 원래 = (r, 원) => 꼬리((원[r.행] || {}).명 || 트(r, '품명'));   /* 원래 부속명 = 바뀌기 전 품명 마지막 _ 뒤 */
    function 구독(){ const { doc, onSnapshot } = window.fbRead; let 끊기 = [];
      onSnapshot(doc(window.db, ...자리, '_시트목록'), m => { 끊기.forEach(f => f()); 끊기 = [];
        const s = ((m.exists() && m.data().시트들) || []).find(x => x.이름 === '원부자재'), 조 = new Array((s && s.조각) || 0).fill(null);
        for(let k = 0; k < 조.length; k++) 끊기.push(onSnapshot(doc(window.db, ...자리, `원부자재_${k+1}`), d => { 조[k] = (d.exists() && d.data().줄) || []; if(조.every(Boolean)) 상.원부 = [].concat(...조).map(r => ({ 번:글(r.v[1]), 명:글(r.v[0]) })).filter(x => /^(pb|md)_/.test(x.번)); }, () => {})); }, () => {});
      onSnapshot(doc(window.db, ...자리, '_업체별단품고름'), d => { const x = d.exists() ? d.data() : {}; 상.원 = x.원 || {}; 상.고름 = x.고름 || {}; 상.신규 = x.신규 || {}; 상.바꿈 = x.바꿈 || {}; 상.삭제 = x.삭제 || {}; 쪽.바뀜(); }, () => {});
      if(!쪽.확정) return; let 앞글 = '';   /* v8 막힘 까닭에 쓰는 자료 */
      const 다시 = () => { const 글 = JSON.stringify([[...잠근번()], !!window.폼로그인, !!(window.폼결과 && 폼결과.다()), 상.공 && [상.공['#공통'], 상.공['#품번바꿈']], 상.진 && 상.진.묶음, !!상.가]); if(글 === 앞글) return; 앞글 = 글; 쪽.바뀜(); };
      onSnapshot(doc(window.db, ...손자리, '_공통'), d => { 상.공 = (d.exists() && d.data().값) || {}; 다시(); }, () => {});
      onSnapshot(doc(window.db, ...폼자리, '_진아거래명세'), d => { 상.진 = d.exists() ? d.data() : {}; 다시(); }, () => {});
      onSnapshot(doc(window.db, ...폼자리, '_가공품목_진아산업'), d => { 상.가 = d.exists() ? d.data() : {}; 다시(); }, () => {});
      if(window.폼결과) 폼결과.듣기(다시); }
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
    const 새약번 = (번, m, 약) => { const 새 = 약바꿈(번, m, 약); if(새 !== 번 || !번.match(/-([A-Za-z0-9]+)(_[A-Za-z0-9]+)?$/)) return 새; return 번.replace(/-([A-Za-z0-9]+)(_[A-Za-z0-9]+)?$/, (_, a, 끝) => `-${약}${끝 || ''}`); };   /* v8 옛 줄 = 앞부분이 제품 품번이 아니어도 약자 자리만 */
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
    const 첫고를수 = (r, k, 원 = 상.원) => { const o = 원[r.행]; return !!o && !쪽.잠김(모(r)) && (k === '부' ? !o.부 || !!o.겹 || 나뉨(r.행, 원) : !!o.합없음); };
    /* v8 품번 있는 반제품 줄 — 품번에 걸린 것: 바 = 폐기 품번 바꾸기로 보이는 품번 · 번들 = 그 줄이 쓰는 모든 품번(원래 · 바꾼 · 손 공통 묶음 · 진아 묶음) */
    const 확정 = r => 트(r, '품목자산분류') === '반제품' && !!트(r, '품번'), 나눔글 = v => String(v || '').split('|').map(글).filter(Boolean);
    function 걸린(번, 공, 진){ const 바 = 글((공['#품번바꿈'] || {})['번@' + 번]), 유 = 바 && 바 !== 번 ? 바 : '', 내 = [번, 유].filter(Boolean), 묶 = 공['#공통'] || {}, 공번 = [], 진번 = [];
      for(const [k, v] of Object.entries(묶)) if(k.startsWith('줄@') && 나눔글(v).some(q => 내.includes(q))) 공번.push(글(묶['번@' + k.slice(2)]));
      for(const z of Object.values(진.묶음 || {})) if(z && [].concat(z.부속 || []).some(q => 내.includes(q) || 공번.includes(q))) 진번.push(글(z.번));
      return { 유, 번들:[...new Set([...내, ...공번, ...진번].filter(Boolean))] }; }
    /* 입력폼 문서가 있는 품번 → 까닭(상태 무엇이든 — 품번이 바뀌면 그 문서가 끊김). 열쇠 = 품번 · 「품번⇥공정…」 · 재공품 「품번_c」 · 외주계약 = 거래처마다 계약 줄 */
    let 잠판 = null, 잠번 = new Map(); function 잠근번(){ const 다 = window.폼결과 && 폼결과.다(); if(!다) return new Map(); if(잠판 === 다) return 잠번; const m = new Map(), 넣 = (q, n, st) => { if(q && !m.has(q)) m.set(q, `입력폼 ${n} ${st} — ${q}`); };
      for(const [n, o] of Object.entries(다)){ if(n === '창고' || n === '워크센터등록') continue;
        if(n === '외주계약'){ for(const v of Object.keys(o)) for(const [k, st] of Object.entries((폼결과.계약줄 && 폼결과.계약줄(v)) || {})) 넣(k.split('\t')[0], n, st); continue; }
        for(const [k, x] of Object.entries(o)){ const q = k.split('\t')[0], st = typeof x.상태 === 'string' ? x.상태 : ((Object.values(x)[0] || {}).상태 || ''); 넣(q, n, st); if(n === '재공품') 넣(q.replace(/_[A-Za-z]+$/, ''), n, st); } }
      잠판 = 다; return 잠번 = m; }
    function 막힘(r, 공 = 상.공, 진 = 상.진, 가 = 상.가, 지움 = false){ const 번 = 트(r, '품번'); if(!window.폼로그인) return '입력폼 로그인 필요'; if(!window.폼결과 || !폼결과.다()) return '입력폼 상태 읽는 중'; if(!공 || !진 || !가) return '자료 읽는 중';
      const 잠 = 쪽.잠김(모(r)); if(잠) return 잠; if(지움 && !번) return ''; if(!지움){ if(!모(r)) return '모품목 없음'; if(꼬리(r.v[I('품명')]) === '') return '품명에 부속명 자리 없음'; if(!/-[A-Za-z0-9]+(_[A-Za-z0-9]+)?$/.test(번)) return '품번에 약자 자리 없음 — ' + 번; }
      const g = 걸린(번, 공, 진), m = 잠근번(), q = (지움 ? [번, g.유] : g.번들).find(x => m.has(x)); if(q) return m.get(q); if(!지움 && g.유 && !g.유.startsWith(번)) return '폐기 품번 바꾸기로 다른 품번을 씀 — ' + g.유;
      const z = ((가.보내기 || {}).줄 || []).find(z => [z.열쇠].concat(z.부속 || []).some(x => x === 번 || (g.유 && x === g.유))); return z ? '진아산업 구매+가공 보내기에 든 품번 — ' + 번 : ''; }
    /* v11 삭제 — 공통 품번의 입력폼 문서는 안 봄(다른 제품 것, 이 줄만 빠짐) */
    const 지움막힘 = (r, 공, 진, 가) => 트(r, '품목자산분류') !== '반제품' ? '반제품 줄만 삭제할 수 있음' : 막힘(r, 공, 진, 가, true), 지울수 = r => !!쪽.확정 && !!r && !지움막힘(r);
    const 고를수 = (r, k, 원 = 상.원) => 쪽.확정 && k === '부' && 확정(r) ? !막힘(r) : 첫고를수(r, k, 원);
    const 드롭말 = r => 쪽.확정 && 확정(r) ? 막힘(r) : '';   /* ▾ 마우스 까닭 */
    const 나눌수 = (r, 원 = 상.원) => !!원[r.행] && 트(r, '품목자산분류') === '반제품' && !쪽.잠김(모(r));
    const 드롭 = (r, k) => (k === '부' && !!쪽.확정 && 확정(r) ? !쪽.잠김(모(r)) : 고를수(r, k)) || (k === '부' && ((!!쪽.분할 && 나눌수(r)) || 지울수(r)));   /* ▾ 있는 줄 */
    const 지금 = (행, k) => { const r = k === '부' && 쪽.확정 && 줄들().find(x => x.행 === +행); return r && 확정(r) ? 꼬리(r.v[I('품명')]) : (상.고름[행] || {})[k] || ''; }, 원명 = 행 => (상.원[행] || {}).명 || '';
    function 목록(행, k){ if(k === '부'){ const r = 줄들().find(x => x.행 === +행), 고 = !!r && 고를수(r, '부'), 나 = !!r && !!쪽.분할 && 나눌수(r);
        return [...(고 ? [[신규글, '신규등록']] : []), ...(나 ? [[분할글, '분할']] : []), ...(되돌수(r) ? [[취소글, '되돌리기']] : []), ...(지울수(r) ? [[삭제글, '품목삭제']] : []), ...(고 ? [...등약().keys()].sort((a, c) => a.localeCompare(c, 'ko')).map(v => [v, v]) : [])]; }
      const o = 상.원[행] || {}, 같 = o.판 ? 상.원부.filter(x => x.번.startsWith(o.판 + '_')) : []; return (같.length ? 같 : 상.원부).map(x => [x.번, x.명 + ' · ' + x.번]); }
    const 할것 = r => 고를수(r, '부') || (!!쪽.분할 && 나눌수(r)) || 되돌수(r) || 지울수(r);   /* v8 ▾ 에 나올 것이 하나라도 있나 */
    /* 부속명을 고른 줄 → 함께 바뀌는 줄들(원래 부속명이 같은 다른 제품 새 줄). 누른 제품에 같은 원래 이름이 둘 이상 = 누른 줄만 */
    function 함께(r, 것 = 지금것()){ const n = 원래(r, 것.원); if(!n) return [r]; const 제별 = new Map();
      for(const x of 것.줄){ if(!것.원[x.행] || 트(x, '품목자산분류') === '제품' || 원래(x, 것.원) !== n) continue; const m = 모(x); 제별.set(m, (제별.get(m) || []).concat(x)); }
      if((제별.get(모(r)) || []).length !== 1) return [r];
      return [r, ...[...제별.values()].filter(v => v.length === 1 && v[0].행 !== r.행 && !트(v[0], '품번') && 첫고를수(v[0], '부', 것.원)).map(v => v[0])]; }
    /* 품번이 바뀐 줄의 영림원품목등록 손 값(_입력/{제품} · _공통)을 새 품번으로 — 옛 품번 값은 안 지움 · 남의 값은 안 따라옴. 여러 제품을 한 번에 셈(옮 = Map 제품 → [{행, 전, 후, 빔}]) */
    function 손값셈(옮, 공, 제값, 고옛, 쓸고){ const 짝 = new Map(), 나짝 = [], 새제들 = new Map(), 새공 = {};
      for(const [m, 목] of 옮){ const 제 = 제값.get(m) || {}, 새제 = {};
        for(const { 행, 전, 후, 빔, 본, 뺄 = [] } of 목){ if(전 && 후 && 전 !== 후) 짝.set(전, 후); if(!전 && 본 && 후 && 본 !== 후) 나짝.push([본, 후]); const 값 = 빔 ? Object.assign({}, (고옛[행] || {}).손) : Object.assign({}, 공[전], 제[전]);
          if(후 && 뺄.length){ for(const k of 뺄) delete 값[k]; }   /* v12 */
          if(!후){ 쓸고[행] = Object.assign({}, 쓸고[행], { 번:전, 손:값 }); continue; }   /* 품번이 빈칸이 됨 = 손 값을 고름에 맡겨 둠(다른 줄이 그 품번을 써도 안 잃음) */
          const 줄 = {}; for(const k of Object.keys(제[후] || {})) 줄[k] = '';   /* 그 품번에 남은 다른 줄 값은 안 따라옴 */
          Object.assign(줄, 값); if(Object.keys(줄).length) 새제[후] = 줄; }
        if(Object.keys(새제).length) 새제들.set(m, 새제); }
      for(const [전, 후] of [...나짝, ...짝]){ const g = 공['#품목기본번@' + 전]; if(g) 새공['#품목기본번@' + 후] = g;
        for(const [k, v] of Object.entries(공['#고정바꿈'] || {})) if(v && k.endsWith('@' + 전)) (새공['#고정바꿈'] ||= {})[k.slice(0, -전.length) + 후] = v; }
      for(const [k, v] of Object.entries(공['#공통'] || {})){ if(!k.startsWith('줄@')) continue; const 새 = String(v || '').split('|').map(q => 짝.get(q.trim()) || q).join('|'); if(새 !== String(v || '')) (새공['#공통'] ||= {})[k] = 새; }
      return { 새제들, 새공 }; }
    /* ── v8 품번 있는 줄 하나의 부속명·품번 바꾸기 ── */
    const 맵인 = x => !!x && typeof x === 'object' && !Array.isArray(x), 사본 = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
    function 맞춤(지, 전){ const { deleteField } = window.fbRead;   /* merge 로 지금 → 전 이 되게 할 값(같으면 undefined · 전에 없던 칸 = 지움 · 빈 {} 는 안 씀) */
      if(전 === undefined || (맵인(전) && !Object.keys(전).length)) return 지 === undefined ? undefined : deleteField();
      if(!맵인(지) || !맵인(전)) return JSON.stringify(지) === JSON.stringify(전) ? undefined : 전;
      const o = {}; for(const k of new Set([...Object.keys(지), ...Object.keys(전)])){ const y = 맞춤(지[k], 전[k]); if(y !== undefined) o[k] = y; } return Object.keys(o).length ? o : undefined; }
    async function 손문서들(){ const { getDocs, collection } = window.fbRead; return (await getDocs(collection(window.db, ...손자리))).docs.map(d => [d.id, Object.keys((d.data() || {}).값 || {})]); }   /* 어느 문서에 어느 품번 값이 있나(값은 트랜잭션 안에서 다시 읽음) */
    /* 트랜잭션 안에서 읽음(쓰기 전) — 손 값 문서(그 품번 값이 든 것 모두 · 이름 차례 = 영림원품목등록이 겹쳐 읽는 차례) · 진아 단가표 · 진아 보내기 */
    async function 걸린읽기(한, m, 번들, 손들){ const { doc } = window.fbRead, 제이름 = 이름꼴((쪽.새번 && 쪽.새번(m)) || m), 이름들 = [...new Set(['_공통', 제이름, ...손들.filter(([, ks]) => 번들.some(q => ks.includes(q))).map(x => x[0])])].sort(), 곳 = n => doc(window.db, ...손자리, n), 진곳 = doc(window.db, ...폼자리, '_진아거래명세');
      const [진d, 가d, ...들] = await Promise.all([한.get(진곳), 한.get(doc(window.db, ...폼자리, '_가공품목_진아산업')), ...이름들.map(n => 한.get(곳(n)))]), 값 = {}; 들.forEach((d, i) => { 값[이름들[i]] = (d.exists() && d.data().값) || {}; });
      return { 제이름, 이름들, 곳, 값, 공:값._공통, 진곳, 진:진d.exists() ? 진d.data() : {}, 가:가d.exists() ? 가d.data() : {} }; }
    const 쓰는번들 = (r, 것, 읽, 등록목) => { const s = new Map(), 넣 = (q, 왜) => { q = 글(q).toLowerCase(); if(q && !s.has(q)) s.set(q, 왜); }, 내 = 걸린(트(r, '품번'), 읽.공, 읽.진).유, 나 = [트(r, '품번'), 내], 묶 = 읽.공['#공통'] || {};
      for(const x of 것.줄) if(x !== r) 넣(트(x, '품번'), '다른 줄'); for(const [k, v] of Object.entries(읽.공['#품번바꿈'] || {})) if(k.startsWith('번@') && 글(v) && k.slice(2) !== 나[0]){ 넣(k.slice(2), '폐기 품번'); 넣(v, '다른 줄'); }
      for(const [k, v] of Object.entries(묶)) if(k.startsWith('줄@') && 글(v)){ 넣(묶['번@' + k.slice(2)], '공통반자재'); if(!나눔글(v).some(q => 나.includes(q))) 넣(k.slice(2), '공통반자재'); } for(const z of Object.values(읽.진.묶음 || {})) 넣(z && z.번, '진아 단가표');
      for(const q of 잠근번().keys()) 넣(q, '입력폼'); for(const q of 등록목) 넣(q, '입력폼'); return s; };
    const 서속 = t => (글(t).match(/^(서랍재|속고)/) || [''])[0], 뺄칸 = (옛, 새) => !서속(새) || 서속(옛) === 서속(새) ? [] : /^서랍재[WD]$/.test(글(새)) ? ['결보호', '보드두께', '엣지두께', '엣지W', '엣지D'] : ['결보호', '보드두께', '엣지두께'];   /* v12 · v13 두께 = 자재매칭 자동 */
    /* 품번 가 → 나 로 걸린 것을 모두 옮김. 되 = 되돌릴 기록(없으면 새로 옮기며 기록을 만듦) */
    function 옮긴다(한, 읽, 가, 나, 때, 되, 뺄 = []){ const { deleteField } = window.fbRead, 쓸 = {}, 공 = 읽.공, 유 = 걸린(가, 공, 읽.진).유, 나유 = 되 ? 되.유전 || '' : 유 ? 나 + 유.slice(가.length) : '', 쌍 = [], 기록 = [];
      const 씀 = (n, k, v) => { if(v !== undefined) (쓸[n] ||= {})[k] = v; }, 든 = (q, n) => (읽.값[n] || {})[q];
      if(가 !== 나){ 쌍.push([가, 나, 읽.제이름]); if(유) 쌍.push([유, 나유, 읽.제이름]); for(const [a, b] of 쌍.slice()) 쌍.push(['#품목기본번@' + a, '#품목기본번@' + b, '_공통']); }
      for(const [a, b, 둘] of 쌍){ const 모은 = q => { const 들 = 읽.이름들.map(n => 든(q, n)).filter(Boolean); return 들.length ? 사본(Object.assign({}, ...들)) : undefined; }, 지 = 모은(a); if(지) for(const k of 뺄) delete 지[k];   /* v12 */
        if(!되){ const 전 = {}; for(const n of 읽.이름들){ if(든(b, n) !== undefined) 전[n] = 사본(든(b, n)); 씀(n, b, 맞춤(든(b, n), n === 둘 ? 지 : undefined)); } if(지 || Object.keys(전).length) 기록.push({ 전:a, 후:b, 둘, 썼:지 || {}, 남:전 }); continue; }
        const 옛 = 되.값.find(x => x.후 === a && x.전 === b) || { 썼:{}, 남:{} }, 새 = 지 || {};
        for(const k of new Set([...Object.keys(새), ...Object.keys(옛.썼)])) if(JSON.stringify(새[k]) !== JSON.stringify(옛.썼[k])){ const 곳들 = 읽.이름들.filter(n => k in (든(b, n) || {})); for(const n of 곳들.length ? 곳들 : [둘]) 씀(n, b, Object.assign({}, (쓸[n] || {})[b], { [k]:새[k] ?? '' })); }   /* 바꾼 뒤 고친 값은 이어짐 */
        for(const n of 읽.이름들) 씀(n, a, 맞춤(든(a, n), 옛.남[n])); }
      if(가 !== 나){ const 공쓸 = (자, k, v) => { ((쓸._공통 ||= {})[자] ||= {})[k] = v; }, 짝 = new Map([[가, 나]]); if(유) 짝.set(유, 나유);
        const 고 = 공['#고정바꿈'] || {}; for(const [a, b] of 짝) for(const [k, v] of Object.entries(고)) if(k.endsWith('@' + a)){ 공쓸('#고정바꿈', k.slice(0, -a.length) + b, v); 공쓸('#고정바꿈', k, deleteField()); }
        if(유){ 공쓸('#품번바꿈', '번@' + 나, 나유); 공쓸('#품번바꿈', '번@' + 가, deleteField()); }
        for(const [k, v] of Object.entries(공['#공통'] || {})) if(k.startsWith('줄@') && 나눔글(v).some(q => 짝.has(q))) 공쓸('#공통', k, 나눔글(v).map(q => 짝.get(q) || q).join('|'));
        const 묶 = {}; for(const [k, z] of Object.entries(읽.진.묶음 || {})) if(z && Array.isArray(z.부속) && z.부속.some(q => 짝.has(q))) 묶[k] = { 부속:z.부속.map(q => 짝.get(q) || q) };
        if(Object.keys(묶).length) 한.set(읽.진곳, { 묶음:묶, 고친때:때 }, { merge:true }); }
      for(const [n, 값] of Object.entries(쓸)) if(Object.keys(값).length) 한.set(읽.곳(n), { 값, 고친때:때 }, { merge:true });
      return { 값:기록, 유전:유, 유후:나유 }; }
    const 새번살핌 = (r, 부, 후, 것, 읽, 등록목) => { const m = 모(r), 번 = 트(r, '품번'); if(것.줄.some(x => x !== r && 모(x) === m && 트(x, '품목자산분류') === '반제품' && 꼬리(x.v[I('품명')]) === 부)) throw new Error('같은 제품에 같은 부속명 — ' + 부);
      if(등록목.some(q => q.toLowerCase() === 번.toLowerCase())) throw new Error('입력폼 품목에 있는 품번 — ' + 번);
      if(후.toLowerCase() === 번.toLowerCase()) return; const 쓴 = 쓰는번들(r, 것, 읽, 등록목), 유 = 걸린(번, 읽.공, 읽.진).유; for(const q of [후, 유 && 후 + 유.slice(번.length)]) if(q && 쓴.has(q.toLowerCase())) throw new Error('이미 있는 품번(' + 쓴.get(q.toLowerCase()) + ') — ' + q); };
    async function 이름바꿈(한, { 문, 것, 고옛, 바꿈, r, v, 신규, 등록목, 때, 손들 }){ const { doc } = window.fbRead, 고곳 = doc(window.db, ...자리, '_업체별단품고름'), m = 모(r), ni = I('품명'), pi = I('품번'), 번 = 트(r, '품번'), 품 = r.v[ni], 약 = 등약(것).get(v), 유 = 상.공 ? 걸린(번, 상.공, {}).유 : '';
      if(!첫고를수(r, '부', 것.원) && !쪽.확정) throw new Error('이 줄은 지금 고를 수 없음'); if(!약) throw new Error('품번 약자가 없는 부속명 — ' + v);
      const 후 = 새약번(번, m, 약); if(꼬리(품) === v && 후 === 번) return;
      const 후들 = [번, 후, 유, 유 && 후 + 유.slice(번.length)].filter(Boolean), 읽 = await 걸린읽기(한, m, 후들, 손들), 막 = 막힘(r, 읽.공, 읽.진, 읽.가); if(막) throw new Error(막); 새번살핌(r, v, 후, 것, 읽, 등록목);
      if(걸린(번, 읽.공, 읽.진).유 !== 유) throw new Error('그사이 품번 바꾸기가 바뀜');
      const 옮 = 옮긴다(한, 읽, 번, 후, 때, undefined, 뺄칸(꼬리(품), v)), o = 것.원[r.행], 옛명 = 꼬리(품), 옛약 = 약셈(것).get(옛명); r.v[ni] = String(품).slice(0, String(품).lastIndexOf('_') + 1) + v; r.v[pi] = 후;
      const 새규 = 신규 ? { [신규.명]:것.신규[신규.명] } : {}; let 남김 = ''; if(옛약 && !약셈(것).has(옛명) && !것.신규[옛명]){ 남김 = 옛명; 새규[옛명] = { 약:[...옛약].sort((a, c) => c[1] - a[1])[0][0], 때 }; }   /* 옛 부속명의 마지막 줄이었으면 목록에 남김 */
      const 기 = { 때, 전:{ 품명:품, 품번:번 }, 후:{ 품명:r.v[ni], 품번:후 }, 고:사본(고옛[r.행]) || {}, 명:(o || {}).명 || '', 남김, ...옮 };
      const z = 문.find(z => z.들.includes(r)); 한.set(z.곳, { 줄:z.들 }, { merge:true });
      한.set(고곳, Object.assign({ 고친때:때, 바꿈:{ [r.행]:{ [때]:기 } } }, o ? { 고름:{ [r.행]:Object.assign({}, 고옛[r.행], { 부:v }) } } : {}, o && !o.명 ? { 원:{ [r.행]:{ 명:글(품) } } } : {}, Object.keys(새규).length ? { 신규:새규 } : {}), { merge:true }); }
    const 끝기록 = (행, 바꿈) => Object.entries(바꿈[행] || {}).filter(([, x]) => x && x.때).sort((a, b) => a[0] < b[0] ? 1 : -1)[0] || null;
    /* 되돌릴 것 = 그 줄과 나뉜 식구 줄에서 가장 나중 일 · 이름 바꾼 적이 없으면 v7 차례 그대로. {행, 이름:때} | {행}(그 줄을 만든 분할) | null */
    function 되돌대상(행, 원, 바꿈){ 행 = +행; const 식 = new Set([행]), 나 = Object.entries(원).filter(([, o]) => o && o.나눔).map(([h, o]) => [+h, +o.나눔.행, o.나눔.때 || '']); for(let n = 0; n !== 식.size;){ n = 식.size; for(const [a, b] of 나) if(식.has(a) || 식.has(b)){ 식.add(a); 식.add(b); } }
      const 이 = [...식].map(h => [h, 끝기록(h, 바꿈)]).filter(x => x[1]).sort((a, b) => a[1][0] < b[1][0] ? 1 : -1)[0]; if(!이){ const h = 되돌줄(행, 원); return h ? { 행:h } : null; }
      const 분 = 나.filter(x => 식.has(x[0])).sort((a, b) => a[2] < b[2] ? 1 : a[2] > b[2] ? -1 : b[0] - a[0])[0]; return 분 && 분[2] > 이[1][0] ? { 행:분[0] } : { 행:이[0], 이름:이[1][0] }; }
    function 되돌수(r){ if(!r || !쪽.분할 || 쪽.잠김(모(r))) return false; const t = 되돌대상(r.행, 상.원, 상.바꿈); if(!t) return false; if(!t.이름) return 나눌수(r) && [t.행, +상.원[t.행].나눔.행].every(h => 줄들().some(y => y.행 === h));   /* v11 짝 줄이 삭제됨 = 못 되돌림 */ const x = 줄들().find(y => y.행 === t.행); return !!x && !막힘(x); }
    async function 이름되돌림(한, { 문, 것, 고옛, 바꿈, 대상, 등록목, 때, 손들 }){ const { doc, deleteField } = window.fbRead, 고곳 = doc(window.db, ...자리, '_업체별단품고름'), r = 것.줄.find(x => x.행 === 대상.행), 기 = (바꿈[대상.행] || {})[대상.이름]; if(!r || !기) throw new Error('되돌릴 기록이 없음');
      if(트(r, '품번') !== 기.후.품번 || r.v[I('품명')] !== 기.후.품명) throw new Error('그 뒤 품명·품번이 또 바뀜 — ' + 트(r, '품번'));
      const 읽 = await 걸린읽기(한, 모(r), [기.전.품번, 기.후.품번, 기.유전, 기.유후].filter(Boolean), 손들), 막 = 막힘(r, 읽.공, 읽.진, 읽.가); if(막) throw new Error(막); 새번살핌(r, 꼬리(기.전.품명), 기.전.품번, 것, 읽, 등록목);
      옮긴다(한, 읽, 기.후.품번, 기.전.품번, 때, 기); r.v[I('품명')] = 기.전.품명; r.v[I('품번')] = 기.전.품번;
      const z = 문.find(z => z.들.includes(r)); 한.set(z.곳, { 줄:z.들 }, { merge:true }); const 고전 = Object.assign({}, 고옛[r.행]); if(기.고.부) 고전.부 = 기.고.부; else delete 고전.부; const 고 = 맞춤(고옛[r.행], 고전), 원 = 것.원[r.행] ? 맞춤(것.원[r.행].명, 기.명 || undefined) : undefined;
      한.set(고곳, Object.assign({ 고친때:때, 바꿈:{ [r.행]:{ [대상.이름]:deleteField() } } }, 고 !== undefined ? { 고름:{ [r.행]:고 } } : {}, 원 !== undefined ? { 원:{ [r.행]:{ 명:원 } } } : {}, 기.남김 && 것.신규[기.남김] ? { 신규:{ [기.남김]:deleteField() } } : {}), { merge:true }); }
    /* v9 자동 고름 셈 — 고를 = [{행, v(부속명), 번(새 품번)}] · 남 = 빨강으로 남는 까닭별 행(없음 = 같은 값 없음 · 여럿 = 같은 값 둘 이상 · 겹침 = 고르면 품번이 빈칸) */
    function 자동셈(것 = 지금것(), 고옛 = 상.고름, 등록목 = []){ const 표 = 등약(것), 같 = new Map(), 후 = [], 고를 = [], 남 = { 없음:[], 여럿:[], 겹침:[] }, ni = I('품명');
      for(const 명 of 표.keys()){ const t = 글(명); 같.set(t, (같.get(t) || []).concat(명)); }
      for(const r of 것.줄){ if(트(r, '품목자산분류') !== '반제품' || 트(r, '품번') || (고옛[r.행] || {}).부 || !첫고를수(r, '부', 것.원) || 나뉨(r.행, 것.원)) continue;
        const 들 = 같.get(꼬리(r.v[ni])) || []; if(들.length === 1) 후.push([r, 들[0]]); else (들.length ? 남.여럿 : 남.없음).push(r.행); }
      const 셀 = new Set(후.map(([r]) => String(r.행))); let 결 = new Map();
      for(let n = -1; n !== 셀.size;){ n = 셀.size; const 고새 = Object.assign({}, 고옛); for(const [r, v] of 후) if(셀.has(String(r.행))) 고새[r.행] = Object.assign({}, 고새[r.행], { 부:v });
        결 = 셀.size ? 고름셈(셀, 고새, 것, 표, 등록목) : new Map(); for(const [r] of 후) if(셀.has(String(r.행)) && !결.get(r.행)) 셀.delete(String(r.행)); }
      for(const [r, v] of 후) if(셀.has(String(r.행))) 고를.push({ 행:r.행, v, 번:결.get(r.행) }); else 남.겹침.push(r.행);
      return { 고를, 남 }; }
    async function 쓴다(목, 신규, 자동){ const { doc, runTransaction } = window.fbRead; if(쪽.앞) await 쪽.앞(); if(자동 && (!window.폼로그인 || !window.폼결과 || !폼결과.다())) return; const 등록목 = 자동 || 목.some(x => x.k !== '합') ? await 등록번들() : [], 손들 = 쪽.확정 && 목.some(x => x.k === '부') ? await 손문서들() : [];
      const n = 쪽.조각().length, 곳들 = Array.from({ length:n }, (_, i) => doc(window.db, ...자리, `${시트}_${i+1}`)), 고곳 = doc(window.db, ...자리, '_업체별단품고름'), 공곳 = doc(window.db, ...손자리, '_공통');
      await runTransaction(window.db, async 한 => {   /* 읽기 모두 먼저 → 쓰기 모두 한 번에 · 그사이 누가 바꾸면 저절로 다시 */
        const 문 = (await Promise.all(곳들.map(c => 한.get(c)))).map((d, i) => ({ 곳:곳들[i], 들:(d.exists() && d.data().줄) || [], 바:false })), gd = await 한.get(고곳), g = gd.exists() ? gd.data() : {}, 고옛 = g.고름 || {};
        const 것 = { 줄:[].concat(...문.map(z => z.들)), 원:g.원 || {}, 신규:Object.assign({}, g.신규) }, 때 = new Date().toISOString();
        if(신규){ const 막 = 신규막음(신규.명, 신규.약, 것); if(막.명 || 막.약) throw new Error(막.명 || 막.약); 것.신규[신규.명] = { 약:신규.약, 때 }; }
        const 자기 = 자동 ? 자동셈(것, 고옛, 등록목).고를 : null; if(자기){ if(!자기.length) return; 목 = 자기.map(x => ({ 행:x.행, k:'부', v:x.v })); }   /* v9 창고에서 방금 읽은 것으로 다시 셈 */
        { const 들 = 목.filter(x => x.k === '부' && x.v).map(x => [것.줄.find(r => r.행 === +x.행), x.v]).filter(([r]) => r && 확정(r)); if(들.length && 쪽.확정){ if(목.length > 1) throw new Error('품번이 있는 줄은 하나씩'); return 이름바꿈(한, { 문, 것, 고옛, 바꿈:g.바꿈 || {}, r:들[0][0], v:들[0][1], 신규, 등록목, 때, 손들 }); } }   /* v8 */
        const 할 = new Set(), 셀 = new Set(), 합고 = new Map(), 고새 = Object.assign({}, 고옛), 바뀐 = new Set();
        for(const { 행, k, v, 홑 } of 목){ const r = 것.줄.find(x => x.행 === +행); if(!r || !v) continue;
          if(k === '번'){ if(것.원[r.행] && 트(r, '품목자산분류') === '반제품' && !트(r, '품번') && !쪽.잠김(모(r))){ 할.add(모(r)); 셀.add(String(r.행)); } continue; }
          if(!첫고를수(r, k, 것.원)) continue;
          for(const x of k === '부' && !자기 && !홑 ? 함께(r, 것) : [r]){ 할.add(모(x)); 고새[x.행] = Object.assign({}, 고새[x.행], { [k]:v }); 바뀐.add(String(x.행)); if(k === '부') 셀.add(String(x.행)); else 합고.set(x.행, v); } }
        if(!할.size){ if(신규) throw new Error('이 줄은 지금 고를 수 없음'); return; }
        const ni = I('품명'), pi = I('품번'), hi = I('합판코드'), 쓸고 = {}, 쓸원 = {}, 옮 = new Map(); 바뀐.forEach(h => { 쓸고[h] = 고새[h]; });
        const 결들 = 고름셈(셀, 고새, 것, 등약(것), 등록목);
        for(const z of 문) for(const r of z.들){ const 부 = (고새[r.행] || {}).부, 품 = 글(r.v[ni]), j = 품.lastIndexOf('_');
          if(부 && 것.원[r.행] && j >= 0 && 꼬리(품) !== 부 && 첫고를수(r, '부', 것.원)){ if(!것.원[r.행].명) 쓸원[r.행] = { 명:품 }; r.v[ni] = 품.slice(0, j + 1) + 부; z.바 = true; }   /* 품명 = 고른 부속명 · 전에 고른 줄도 맞춤 */
          if(합고.has(r.행) && 글(r.v[hi]) !== 합고.get(r.행)){ r.v[hi] = 합고.get(r.행); z.바 = true; }   /* 합판코드 = 그 칸만 */
          const 번 = 결들.get(r.행), 옛 = 글(r.v[pi]); if(번 === undefined || 번 === 옛) continue;
          const m = 모(r); 옮.set(m, (옮.get(m) || []).concat({ 행:r.행, 전:옛 || (고옛[r.행] || {}).번 || '', 후:번, 빔:!옛, 본:(고옛[r.행] || {}).본 || '', 뺄:뺄칸(!옛 && !(고옛[r.행] || {}).번 ? 꼬리((것.원[r.행] || {}).명 || 품) : 꼬리(품), 부) })); r.v[pi] = 번 || null; z.바 = true; }
        const 제들 = [...옮.keys()], 제곳 = new Map(제들.map(m => [m, doc(window.db, ...손자리, 이름꼴((쪽.새번 && 쪽.새번(m)) || m))])), 제값 = new Map(); let 공 = {};
        if(제들.length){ const [a, ...b] = await Promise.all([한.get(공곳), ...제들.map(m => 한.get(제곳.get(m)))]); 공 = (a.exists() && a.data().값) || {}; b.forEach((d, i) => 제값.set(제들[i], (d.exists() && d.data().값) || {})); }
        const { 새제들, 새공 } = 손값셈(옮, 공, 제값, 고옛, 쓸고);
        for(const [m, 값] of 새제들) 한.set(제곳.get(m), { 값, 고친때:때 }, { merge:true });
        if(Object.keys(새공).length) 한.set(공곳, { 값:새공, 고친때:때 }, { merge:true });
        for(const z of 문) if(z.바) 한.set(z.곳, { 줄:z.들 }, { merge:true });
        const 쓸자 = {}; if(자기) for(const x of 자기){ const r = 것.줄.find(y => y.행 === x.행); if(r && 글(r.v[pi]) === x.번) 쓸자[x.행] = { 부:x.v, 번:x.번, 때 }; }   /* v9 자동으로 고른 줄 기록(사람 고름과 따로) */
        if(자기 && Object.keys(쓸자).length !== 자기.length) throw new Error('자동 고름 셈이 맞지 않음');
        한.set(고곳, Object.assign({ 고친때:때 }, Object.keys(쓸고).length ? { 고름:쓸고 } : {}, Object.keys(쓸원).length ? { 원:쓸원 } : {}, 신규 ? { 신규:{ [신규.명]:것.신규[신규.명] } } : {}, Object.keys(쓸자).length ? { 자동:쓸자 } : {}), { merge:true }); }); }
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
    async function 나눈다(행, 취소){ const { doc, runTransaction, deleteField } = window.fbRead; if(쪽.앞) await 쪽.앞(); const 이름수 = 취소 && Object.keys(상.바꿈).length, 등록목 = 이름수 ? await 등록번들() : [], 손들 = 이름수 ? await 손문서들() : [];
      const n = 쪽.조각().length, 조곳 = i => doc(window.db, ...자리, `${시트}_${i+1}`), 고곳 = doc(window.db, ...자리, '_업체별단품고름'), 목곳 = doc(window.db, ...자리, '_시트목록'), 공곳 = doc(window.db, ...손자리, '_공통');
      await runTransaction(window.db, async 한 => {
        const 문 = (await Promise.all(Array.from({ length:n }, (_, i) => 한.get(조곳(i))))).map((d, i) => ({ 곳:조곳(i), 들:(d.exists() && d.data().줄) || [], 바:false })), gd = await 한.get(고곳), md = await 한.get(목곳), g = gd.exists() ? gd.data() : {}, 원 = g.원 || {}, 고옛 = g.고름 || {}, 시트들 = (md.exists() && md.data().시트들) || [], 시 = 시트들.find(x => x.이름 === 시트), 때 = new Date().toISOString();
        if(!시 || (시.조각 || 1) !== n) throw new Error('시트가 새로 올라옴');
        const 줄 = [].concat(...문.map(z => z.들)), r = 줄.find(x => x.행 === +행), 있 = r && 문.find(z => z.들.includes(r)), 대상 = 취소 && r ? 되돌대상(r.행, 원, g.바꿈 || {}) : null;
        if(대상 && 대상.이름) return 이름되돌림(한, { 문, 것:{ 줄, 원, 신규:g.신규 || {} }, 고옛, 바꿈:g.바꿈 || {}, 대상, 등록목, 때, 손들 });   /* v8 */
        if(!r || !나눌수(r, 원)) throw new Error('이 줄은 지금 나눌 수 없음');
        const m = 모(r), pi = I('품번'), qi = I('투입수량'), 투키 = '투입수량@' + m, 제곳 = doc(window.db, ...손자리, 이름꼴((쪽.새번 && 쪽.새번(m)) || m)), [ad, bd] = await Promise.all([한.get(공곳), 한.get(제곳)]), 공 = (ad.exists() && ad.data().값) || {}, 제 = (bd.exists() && bd.data().값) || {}, 바꿈 = 공['#품번바꿈'] || {};
        const 번들 = x => { const p = 트(x, '품번'), q = p && 글(바꿈['번@' + p]); return [p, q].filter(Boolean); };
        const 손of = x => { const p = 번들(x); return p.length ? Object.assign({}, ...p.map(q => 공[q]), ...p.map(q => 제[q])) : Object.assign({}, (고옛[x.행] || {}).손); };
        const 쓸고 = {}, 쓸원 = {}, 쓸공 = {}, 쓸제 = {};
        const 손투 = (x, v) => { const p = 번들(x); if(!p.length){ 쓸고[x.행] = { 손:{ [투키]:v } }; return; } for(const q of p){ if((제[q] || {})[투키] != null) 쓸제[q] = { [투키]:v }; if((공[q] || {})[투키] != null) 쓸공[q] = { [투키]:v }; } };
        if(취소){ const x = 대상 && 줄.find(y => y.행 === 대상.행), 나 = x && 원[x.행].나눔, s = 나 && 줄.find(y => y.행 === +나.행); if(!s || !나눌수(s, 원)) throw new Error('나눈 줄이 없음');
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
          쓸원[새행] = Object.assign({}, o, { 나눔:{ 행:r.행, 반:!!반, 손반:!!손반, 때, 전 } });
          const 새고 = Object.assign({}, 기), 본 = 트(r, '품번') || 기.번 || 기.본 || ''; delete 새고.번; delete 새고.손; if(본) 새고.본 = 본; if(Object.keys(손).length) 새고.손 = 손; if(Object.keys(새고).length) 쓸고[새행] = 새고;
          있.들.splice(있.들.indexOf(r) + 1, 0, 새); 있.바 = true; }
        for(let i = 0; i < 문.length; i++){ const z = 문[i]; let 합 = z.바 ? z.들.reduce((t, x) => t + 크기(x), 0) : 0; while(합 > 조각한도 && z.들.length > 1){ const x = z.들.pop(); 합 -= 크기(x); if(!문[i+1]) 문.push({ 곳:조곳(i + 1), 들:[], 바:true }); 문[i+1].들.unshift(x); 문[i+1].바 = true; } }   /* 조각이 넘치면 끝 줄부터 다음 조각 앞으로 */
        for(const z of 문) if(z.바) 한.set(z.곳, { 줄:z.들 }, { merge:true });
        if(문.length !== n) 한.set(목곳, { 시트들:시트들.map(x => x === 시 ? Object.assign({}, x, { 조각:문.length, 줄수:문.reduce((t, z) => t + z.들.length, 0) }) : x) }, { merge:true });
        if(Object.keys(쓸공).length) 한.set(공곳, { 값:쓸공, 고친때:때 }, { merge:true });
        if(Object.keys(쓸제).length) 한.set(제곳, { 값:쓸제, 고친때:때 }, { merge:true });
        한.set(고곳, Object.assign({ 고친때:때, 원:쓸원 }, Object.keys(쓸고).length ? { 고름:쓸고 } : {}), { merge:true }); }); }
    /* v11 한 제품의 줄들에 삭제된 줄을 제자리로 끼움(화면 · 되돌릴 자리) */
    function 끼움(들, m, 삭제 = 상.삭제){ const 다 = 들.slice(); let 남 = Object.values(삭제).filter(x => x && x.줄 && 모(x.줄) === m && !들.some(r => r.행 === x.줄.행));
      for(let n = -1; n !== 남.length;){ n = 남.length; 남 = 남.filter(x => { const j = x.앞 ? 다.findIndex(r => r.행 === x.앞) : -1; if(x.앞 && j < 0) return true; 다.splice(j + 1, 0, x.줄); return false; }); }
      return 다.concat(남.map(x => x.줄)); }
    function 삭제물음(r){ const 번 = 트(r, '품번'), 줄 = 줄들(), 내 = [번, 걸린(번, 상.공, 상.진).유].filter(Boolean), 묶 = 상.공['#공통'] || {}, 함 = new Set(내), 이름 = [];
      for(const [k, v] of Object.entries(묶)) if(k.startsWith('줄@') && 나눔글(v).some(q => 내.includes(q))){ 나눔글(v).forEach(q => 함.add(q)); 이름.push(글(묶['명@' + k.slice(2)]) || 글(묶['번@' + k.slice(2)]) || '이름 없음'); }
      for(const z of Object.values(상.진.묶음 || {})) if(z && [].concat(z.부속 || []).some(q => 함.has(q))){ [].concat(z.부속).forEach(q => 함.add(q)); 이름.push(글(z.번)); }
      const 제 = [...new Set(줄.filter(x => x !== r && 모(x) !== 모(r) && 함.has(트(x, '품번'))).map(모))].map(m => { const x = 줄.find(y => 트(y, '품목자산분류') === '제품' && 트(y, '품번') === m); return x ? 글(x.v[I('품명')]) : m; });
      return [`「${글(r.v[I('품명')])}」${번 ? ' (' + 번 + ')' : ''} 품목을 삭제하겠습니까?`, 이름.length || 제.length ? `공통부속${이름.length ? ' 「' + [...new Set(이름)].join('」 「') + '」' : ''}${제.length ? '\n함께 쓰는 제품(그대로 둠): ' + 제.join(', ') : ''}` : '', 쪽.삭제말 ? 쪽.삭제말(모(r)) : ''].filter(Boolean).join('\n\n'); }
    async function 지운다(행, 되살){ const { doc, runTransaction, deleteField } = window.fbRead; if(쪽.앞) await 쪽.앞(); const 등록목 = 되살 ? [] : await 등록번들(), 고곳 = doc(window.db, ...자리, '_업체별단품고름'), 곳들 = 쪽.조각().map((_, i) => doc(window.db, ...자리, `${시트}_${i+1}`));
      await runTransaction(window.db, async 한 => {
        const 문 = (await Promise.all(곳들.map(c => 한.get(c)))).map((d, i) => ({ 곳:곳들[i], 들:(d.exists() && d.data().줄) || [] })), gd = await 한.get(고곳), g = gd.exists() ? gd.data() : {}, 삭제 = g.삭제 || {}, 줄 = [].concat(...문.map(z => z.들)), 때 = new Date().toISOString();
        const r = 되살 ? (삭제[행] || {}).줄 : 줄.find(x => x.행 === +행); if(!r){ if(되살) return; throw new Error('줄을 찾지 못함'); }
        const m = 모(r), 번 = 트(r, '품번'), 읽 = await 걸린읽기(한, m, [], []), 막 = 지움막힘(r, 읽.공, 읽.진, 읽.가); if(막) throw new Error(막);
        const 식 = 끼움(줄.filter(x => 모(x) === m && 트(x, '품목자산분류') !== '제품'), m, 삭제), 자 = 식.findIndex(x => x.행 === r.행), 쓸 = {};
        if(되살){ if(줄.some(x => x.행 === r.행)) throw new Error('같은 행 번호의 줄이 있음 — ' + r.행);
          if(번 && 줄.some(x => [트(x, '품번'), 글((읽.공['#품번바꿈'] || {})['번@' + 트(x, '품번')])].some(q => q.toLowerCase() === 번.toLowerCase()))) throw new Error('되돌릴 품번을 다른 줄이 씀 — ' + 번);
          const 앞 = 식.slice(0, 자).reverse().find(x => 줄.includes(x)) || 줄.find(x => 트(x, '품목자산분류') === '제품' && 트(x, '품번') === m); if(!앞) throw new Error('제품 줄이 없음 — ' + m);
          const z = 문.find(z => z.들.includes(앞)); z.들.splice(z.들.indexOf(앞) + 1, 0, r); 한.set(z.곳, { 줄:z.들 }, { merge:true }); 쓸.삭제 = { [r.행]:deleteField() }; }
        else { if(번 && 등록목.some(q => q.toLowerCase() === 번.toLowerCase())) throw new Error('입력폼 품목에 있는 품번 — ' + 번);
          const z = 문.find(z => z.들.includes(r)), 것 = { 줄, 원:g.원 || {} }, 명 = 꼬리(r.v[I('품명')]), 약 = 약셈(것).get(명); z.들.splice(z.들.indexOf(r), 1); 한.set(z.곳, { 줄:z.들 }, { merge:true });
          쓸.삭제 = { [r.행]:{ 줄:r, 앞:자 > 0 ? 식[자 - 1].행 : 0, 때 } };
          if(약 && !(g.신규 || {})[명] && !약셈({ 줄:줄.filter(x => x !== r), 원:것.원 }).has(명)) 쓸.신규 = { [명]:{ 약:[...약].sort((a, c) => c[1] - a[1])[0][0], 때 } }; }   /* 그 부속명의 마지막 줄이었으면 ▾ 목록에 남김 */
        한.set(고곳, Object.assign({ 고친때:때 }, 쓸), { merge:true }); }); }
    const 차례로 = 일 => (줄서기 = 줄서기.then(일).then(() => 쪽.알림(''), er => 쪽.알림('저장하지 못했습니다 — 새로고침 뒤 다시 해 보십시오 ' + ((er && (er.code || er.message)) || ''))));   /* 앞 고름이 끝난 뒤 다음 */
    const 쓰기 = (목, 신규) => 차례로(() => 쓴다(목, 신규)), 자동 = () => 차례로(() => 쓴다([], null, true));   /* v9 */
    /* 목록에서 고름 = 저장 · 「신규등록」 = 새 부속명 · 품번 약자 칸(쪽.창꼴 = 그 쪽 드롭 모양) */
    function 고르기(앵커, 행, k, v){ if(v === 분할글 || v === 취소글) return 차례로(() => 나눈다(행, v === 취소글)); if(v === 삭제글){ const r = 줄들().find(x => x.행 === +행); return r && 지울수(r) && confirm(삭제물음(r)) ? 차례로(() => 지운다(행)) : undefined; } if(v !== 신규글) return 쓰기([{ 행, k, v }]); 신규창(앵커, (명, 약) => 쓰기([{ 행, k, v:명 }], { 명, 약 })); }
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
    return { 상, 구독, 등약, 고름셈, 드롭, 드롭말, 할것, 지금, 원명, 목록, 함께, 신규막음, 고르기, 쓰기, 자동셈, 자동, 끼움, 지움막힘, 되살림:행 => 차례로(() => 지운다(행, true)) };
  }
  window.업체단품고름 = { 만들기 };
})();
