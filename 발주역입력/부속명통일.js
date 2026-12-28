/* 부속명통일.js — 품목명 분할(재단.html v1.8.0~v1.8.5 그대로) · 입력폼 부속명 드롭 · 같은 품목명 전체 적용. 공용(이룸산업.html v1.6.5~ · 조혼가구부속명.html v1.1.0~).
   사장님 11-24 이룸 「…부속명을 드롭다운선택…」·「응 거기서 가져와…」·「품목명 분할…」·「다른 제품도 그렇게 되게 해줘」·「…등록대기 대기중인 것, 이후 등록완료된 것…」
   + 조혼가구 「조혼가구 부속명도 이룸가구와 동일하게 입력할 수 있도록 해줘」.
   쓰는 법(페이지):
     <script src="부속명통일.js?v=1"></script>  (모듈 스크립트가 window.폼품목받음 을 부르기 전에 — 모듈은 늦게 도니 일반 스크립트 아무 데나)
     const 부통 = 부속통일.만들기({ 자리:[…창고 모음 길…], 다시그림: () => …, 띠: 글 => … });
     부통.시작(window.db, window.fbRead);   // 창고 읽기 시작(익명 로그인 뒤)
     부통.품목칸(m) · 부통.수량칸(m, 합, 표글) · 부통.월품목칸(m) · 부통.나눈수(m, n) · 부통.값() · 부통.닫기()
   부속명 목록(한 쪽에 하나, 모든 만들기 공유) = ① 공개 `발주역입력_영림원폼/_품목_영림원품목등록` 보내기 줄 반제품(입력폼 품목등록 받기 자료)
     ② 입력폼 erp_items(페이지 모듈이 'erp-input' 로그인으로 읽어 window.폼품목받음(줄) 로 넘김) 대기·진행중·수정대기 반제품
     ③ erp_items 완료 중 createdAt ≥ 이후컷 이고 importedAt 없음. 이름 = 품명 마지막 「_」 뒤 · 같은 이름 하나.
   저장 = 창고 `<자리>/_전체` {분할:{품목명:{방식,위,원}}, 부속:{품목명 | 품목명\t위 | 품목명\t아래: 부속명}, 고친때} · 바뀐 열쇠만 setDoc merge · onSnapshot.
   11-25 사장님 「부속명이 실시간 공유되어야 합니다」 — ②③(입력폼 erp_items 에서 뽑은 이름만)을 공개 사본 `발주역입력_부속명목록/_전체` {이름:[…], 고친때}에:
     입력폼 로그인이 있는 쪽(이 파일을 쓰는 쪽 — 재단·이룸산업·로앤·조혼가구부속명)이 erp_items 를 받을 때마다 이름이 달라졌으면 씀 · 로그인 없는 쪽은 이 사본을 onSnapshot 으로 ②③ 대신 씀(①은 원래 공개). 이름 말고는 안 넣음.
   ⚠ 이벤트는 문서 전체에 한 번(#속 안 td.pm · td.qy · .속명) — 한 쪽에 만들기 하나만.
   v4(12-13, 로앤 v1.10.0): 줄마다 덧 z = {g:줄 열쇠, 자동:부속명, 목록:[…], 말} 을 품목칸(m, 덧cls, z)·월품목칸(m, z) 에 넘길 수 있음(안 넘기면 전과 같음).
     z.목록 = 그 줄 드롭 목록(없으면 전 목록) · z.자동 = 손 확정(부속[m]·분할[m])이 없을 때만 보임 — 저장 안 함, 손 확정과 구분(단추 = .on 아님 · 월 칸 = 옅은 글자 td.속자동). 고르면 전처럼 부속[m] 에 손 값.
   v5(12-13, 로앤 v1.11.0 · 이룸산업 v1.9.0 · 재단 v1.11.0): 자동 셈을 공용으로 — `부속통일.자동만들기({ 단품:p=>[{코드,이름}], 줄들:()=>null|[[제품명, 품목명, 사이즈글]…](모든 달, 다 읽기 전엔 null), 다시:()=>{} })`
     → { 듣기(db, fb), 셈(p, 품) → z|null, 비움(사이즈도) }. 테스트서버용 = 창고 발주역입력_영림원품목등록 품목등록업로드 조각(품목등록test서버용 화면과 같은 자료, onSnapshot).
     ① 제품 짝 = 고른 단품코드 = 제품 품번 · 단품명 = 제품 품명 · 제품명 = 제품 품명 ② 확정 부속명 = 그 제품 아래 반제품 중 품번 있는 줄의 품명 마지막 「_」 뒤
     ③ 그 줄 모든 사이즈(첫 숫자*숫자) ↔ 부속 규격 ±2mm(돌려도) — 맞는 부속명 하나 = z.자동 · 아니면 z.목록 = 그 제품 부속명 · 제품 짝 없음 = z.목록 = 모든 확정 부속명. */
/* v27(12-27): 부속명 목록 = 고르기창.js 로 그 줄 아래·위(줄을 안 덮음 · 그 파일이 없는 쪽은 전 자리) · 자리() = 표를 밀 때 따라감(칸이 표 밖으로 나가면 닫힘). */
/* v27(12-28, 다른명세 v1.2.0): 같은사들(m, 줄, 사) = 그 사이즈와 한 덩이인 사이즈 글자들 — 한 사이즈만 보이는 표(규격 팝업)가 씀. */
/* v26(12-27): ±2mm(가로세로 바뀐 것까지) 사이즈도 하나로 봄 — 「755*198 / 756*198」. 고른 단품에서 두 사이즈의 부속명이 다르면(1mm 차이 좌우 등) · 사람이 서로 다르게 골랐으면 나눠 둠. */
/* v25(12-27, 재단 v1.20.0): 재단도 사이즈가 둘 이상인 칸을 사이즈마다 나눔 — 만들기({…, 옛값:true}) 면 사이즈마다 사람 값(출고분할·출고부속)이 없을 때 옛 품목명 값(분할·부속, 그대로 둠)을 보임(들[].옛).
     가로세로만 바뀐 사이즈(760*445 · 445*760)와 「크기 하나 + 크기 없음」 은 사이즈 하나로 봄(줄사들) — 고르면 그 글자 모두에 씀(원들 셋째 = 원래 사이즈 글자). 사람이 서로 다르게 고른 것끼리는 안 합침.
     나뉜 줄이 따른 값·옛 값일 때 한쪽만 고르면 분할과 나머지 한쪽 이름도 같이 적음(전엔 나눔이 풀렸음). */
/* v24(12-27, 로앤 v1.63.0 · 이룸산업 v1.61.0): 사장님 「이거봐바」(가와LR 줄에 측판R 하나만) — LR 줄 = 좌우 둘(출고줄.js v4 {좌우}). 한쪽만 고른 줄의 반대쪽 = 회색 추천, 한 번 누르면 들어감(그때 출고분할 반 + 위·아래 = 원래 나눈 줄과 같은 저장 꼴).
     사장님 「부속명에 사이즈가 표기된게 두개 있으면 사이즈별로 각각 분할되개 해달라고 - 이경우 제품이 여러개가 선택될 확률이 높은데 그런건 두가지 제품의 두가지 부속을 한명세에 넣은거 같아」 — 사이즈가 둘 이상인 누계 칸 = 사이즈마다 한 덩이(글자·분할/⋈·부속명·맞는 단품). 맞는 단품 = 만들기({…, 단품별:p => [{이름, 부들}]}) 중 그 사이즈(±2mm·돌림) 부속이 있는 것 · 없으면 「맞는 제품 없음」. 부속명 ▾ 도 그 단품 부속 먼저. 수량·금액은 안 나눔(줄 전체 한 번).
     분할·수량을 고칠 때 보이던 이름(고른 것·따른 것·추천)을 위·아래에 같이 씀(전엔 이름이 사라졌음) · 「측판R」 하나인 줄을 분할하면 측판R·측판L. */
/* v23(12-27, 로앤 v1.61.0 · 이룸산업 v1.59.0): 합친 줄 단추 마우스 글 = 고르면 들어가는 원래 줄 모두 · ▾ 목록 = 묶인 제품명들의 단품 부속 모두(단품이 다른 줄도 합치므로). */
/* v22(12-27, 로앤 v1.59.0 · 이룸산업 v1.57.0): 누계 줄 = {p, 사들, 원:Map(사이즈 → [[제품명, 품목명]…])} 를 넘기면(누계묶음.js 가 합친 줄) 사람 값이 있는 원래 줄의 값을 보이고, 고르기·분할·지우기는 그 사이즈의 원래 줄 모두에 씀. */
/* v21(12-27): 사장님 「로앤이룸에이엠티 출고내역등 부속명 선택할때 가와를 분할 하면 측판류가 상위선택에 나오게 해줘」 — 품목명에 「가와」 가 든 줄의 부속명 ▾ 목록 = 이름에 「측판」 이 든 부속 먼저(그 안 차례·나머지 차례는 그대로 · 나뉜 줄·안 나뉜 줄 같음 · 자동으로 고르지 않음). */
/* v20(12-27, 로앤 v1.58.0 · 이룸산업 v1.56.0): 사장님 「이룸로앤에이엠티 명세서 동일한 제품명 사이즈 에부속설정 했는데 왜 같은곳에 전염이 안되지??」 — 만들기({…, 남따름:부속따름.만들기(…)}) 를 준 쪽은 사람 값(부속명·분할)이 하나도 없는 줄이 제품명·품목명·사이즈가 같은 줄의 사람 값을 따라 보임(회색 · 저장 안 함 · 규칙 = 부속따름.js). 차례 = 사람 값 → 따름 → 고른 단품 자동. v14(고를 때 같이 씀)는 그대로.
   줄셈(m, 줄, 사) 내보냄 — 합판 따름·규격 팝업이 화면과 같은 부속명을 봄. */
/* v19(12-26, 재단 v1.14.0 · 로앤 · 이룸산업): 사장님 「입력폼도 입력폼업데이트 통해서 새로읽고 그전까지는 마지막 기록을 보게 하면?」 — 세 쪽은 erp_items 를 지켜보지 않음(열 때마다 1,592건이었음).
     재단 = 「입력폼 업데이트」 결과(부속통일.이름뽑기 → 부속통일.이름받음) · 결과가 아직 없으면 공개 사본. 로앤·이룸 = ▾ 목록에 입력폼 이름을 안 쓰므로(v15) 아예 안 읽음.
     공개 사본은 이제 조혼가구부속명(실시간 그대로)을 열 때와 재단에서 업데이트를 누를 때 고쳐짐 — 보링변환이 읽음. */
/* v13(12-16, 로앤 v1.42.0 · 이룸산업 v1.41.0): 사장님 「다시 처음부터 모든 논리를 정한다는 생각으로 바꿔야 할것 같습니다」 — 로앤·이룸 줄의 분할·부속명 = 공용 출고줄.js 규칙 하나.
     만들기({…, 출고: 제품명 => 고른 단품 부속들, 메아리거름:true}) 를 켠 쪽(로앤·이룸)은 칸 함수 끝에 줄 = {p:제품명, 사들:[사이즈…]}(누계) · {p, 사}(월 줄)를 넘김.
       사람 값 = 제 창고 _전체 `출고분할`·`출고부속`(제품명⇥품목명⇥사이즈) — 단품을 바꿔도 그대로 · 다른 제품명·다른 쪽으로 안 번짐. 자동 = 화면 셈만(저장 안 함).
       누계 칸에 나뉜 사이즈와 안 나뉜 사이즈가 섞이면 안 나뉜 사이즈 단추는 위 칸에 · 수량은 합으로만.
     v6~v12 의 줄부속·줄자동·줄분할·제부속·제분할·단품셈·짝자리 연동은 없앰(깃 기록). 줄을 안 넘기는 쪽(재단·조혼가구부속명) = 전과 같음. */
/* v18(12-23, 로앤 v1.55.3 · 이룸산업 v1.53.3): 사장님 「저 사이즈표기는 명세성에 있는 표기고 왜 그표기가 명세서의 부속명으로 남아야지 왜 자동선택된 부속명이 되어 있나」 — 누계 품목명 칸에 사이즈가 여럿이면 사이즈를 부속명 단추 안이 아니라 명세 품목명 뒤에 씀(「가와LRR 748*400」 + 그 아래 단추 = 부속명만). 값·저장 그대로. */
/* v17(12-23, 로앤 v1.55.2 · 이룸산업 v1.53.2): 사장님 「이게 왜 자동들옥되는건데 자동등록 오류를 풀어」 · 「여기는 테스트 서버용 부속명만 온다니까」 — 만들기({…, 자동끔:(제품명, 품목명) => bool}) 가 참인 줄 = 자동 이름을 비움(사람 값·분할·▾ 목록·저장 그대로). 판단 = 단품자동.js v34 `섞임`: 한 제품명·품목명 줄에 사이즈가 여럿인데 고른 단품 하나가 그 사이즈를 모두(±2mm·돌림) 갖고 있지 않으면(다른 제품이 섞인 줄) 부속명을 저절로 붙이지 않음. */
/* v16(12-23, 로앤 v1.55.0 · 이룸산업 v1.53.0): 사장님 「단품명 부속 연결 안된줄 붉게 나타나게 해줘」 — 빈부속(m, 줄) = 그 줄에 부속명이 빈 칸이 있나(사람 값·자동 이름이 있으면 연결된 것). 빈 단추·월 칸 = class 「빈」 · 쪽이 tr 에 「연결없음」(단품도 없으면 「단품없음」)을 붙이면 줄이 붉음. 값·저장 그대로. */
/* v15(12-23, 로앤 v1.54.1 · 이룸산업 v1.52.1): 사장님 「여기는 테스트서버용에서 사용한 부속명만 선택목록에 있는건데」 — 만들기({…, 목록:() => 부속명들}) 를 준 쪽(로앤·이룸)은 부속명 ▾ 목록 = 고른 단품 부속 + 테스트서버용 부속명만(입력폼 이름 안 붙임). 안 주면 전과 같음. */
/* v14(12-18, 로앤 v1.50.0 · 이룸산업 v1.48.0): 사장님 「선택된 값이 같고 최초 부속명이 같고 사이즈가 동일 또는 유사 2MM 면 한쪽 부속명 구성을 따르도록 해줘」
     만들기({…, 따름:{짝자리, 짝연결자리, 내줄:()=>[[제품명,품목명,품목글]]|null, 짝줄:()=>…|null, 단:p=>고른 단품들}}) — 사람이 출고분할·출고부속을 쓰면 짝 줄(고른 단품 묶음 같음 · 품목명 같음 · 사이즈 ±2mm 돌림)도
     그 줄 구성 통째(출고분할 · 부속 하나·위·아래, 없는 칸 = 지움)를 같이 씀 — 이 쪽 다른 제품명 = 제 창고 · 다른 쪽 = 짝자리 _전체. 나중에 넣은 쪽이 이김. 자동 값·단품·합판은 안 건드림.
   v8(12-14) 메아리거름:true = _전체 onSnapshot 값이 지금 값과 같으면(방금 이 창이 쓴 값) 다시그림 안 부름. */
(function(){
  const 정글 = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(n => [n, x[n]])) : x);   /* v8 칸 차례 상관없이 견줌 */
  if(window.부속통일) return;
  const 이후컷 = '2026-11-24T13:50:00Z';
  const 꼬리 = n => { n = String(n || ''); const i = n.lastIndexOf('_'); return i >= 0 ? n.slice(i+1).trim() : ''; };
  const 글 = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const 나눔이름표 = { '상지판':['상판','지판'] };   /* 재단.html v1.8.5 그대로 */
  const 나눈이름 = m => 나눔이름표[String(m).trim()] || [m + 'R', m + 'L'];
  function 위수(나, n){
    switch(나 && 나.방식){
      case '위3': return Math.ceil(n/3);
      case '아래3': return n - Math.floor(n/3);
      case '직접': { if(!(나.원 > 0)) return Math.ceil(n/2);
        const w = 나.원 === n ? 나.위 : Math.round(나.위 * n / 나.원);   /* 「임시」 원래 수량이 다른 줄은 같은 비율 */
        return Math.max(0, Math.min(n, Math.round(w) || 0)); }
      default: return Math.ceil(n/2);   /* 반반, 홀수면 위 +1 */
    }
  }
  /* ── 부속명 목록 ── */
  let 목록 = [], 읽음 = false, 폼줄 = null, 받기줄 = null, 받기켬 = false, 사본 = null, 사본글 = '', 낸이름 = null, 공db = null, 공fb = null;
  const 사본자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_부속명목록'];
  const 듣는이 = [];
  function 폼이름(줄들 = 폼줄){   /* ②③ — 입력폼 erp_items 에서 뽑은 부속명 */
    const 다 = new Set();
    for(const x of 줄들 || []){ if(!x || x.ylwGone || String(x.asset||'').trim()!=='반제품') continue;
      const st = String(x.status||''), 새완료 = st==='완료' && !x.importedAt && String(x.createdAt||'') >= 이후컷;
      if(!['대기','진행중','수정대기'].includes(st) && !새완료) continue;
      const t = 꼬리(x.name); if(t) 다.add(t); }
    return [...다].sort((a,b) => a.localeCompare(b, 'ko'));
  }
  function 사본쓰기(이름){   /* 로그인 쪽 — 달라졌을 때만 */
    if(!공fb || !공db) return; const 글 = JSON.stringify(이름); if(글 === 사본글) return; 사본글 = 글;
    공fb.setDoc(공fb.doc(공db, ...사본자리, '_전체'), { 이름, 고친때:new Date().toISOString() }).catch(() => { 사본글 = ''; });
  }
  function 셈(){
    읽음 = 폼줄 != null || 받기줄 != null || 낸이름 != null || 사본 != null;
    const 다 = new Set();
    for(const z of 받기줄 || []){ const 품 = z && z.품목등록 || {}; if(String(품.품목자산분류||'').trim()==='반제품'){ const t = 꼬리(품.품명); if(t) 다.add(t); } }
    if(폼줄 != null){ const 이 = 폼이름(); 이.forEach(t => 다.add(t)); 사본쓰기(이); }   /* 로그인 있음 = 입력폼 그대로 + 사본 고침 */
    else for(const t of 낸이름 || 사본 || []) 다.add(t);   /* v19 「입력폼 업데이트」 결과 · 없으면 공개 사본 */
    목록 = [...다].sort((a,b) => a.localeCompare(b, 'ko'));
    듣는이.forEach(f => { try{ f(); }catch(e){} });
  }
  window.폼품목받음 = (줄) => { 폼줄 = 줄; 셈(); };
  if(window.폼품목대기) window.폼품목받음(...window.폼품목대기);
  function 받기듣기(db, fb){
    if(받기켬) return; 받기켬 = true; 공db = db; 공fb = fb;
    fb.onSnapshot(fb.doc(db, ...사본자리, '_전체'), d => { const x = d.exists() ? d.data() : null;
      사본 = x && Array.isArray(x.이름) ? x.이름.map(String) : []; 사본글 = JSON.stringify(사본); 셈(); }, () => {});
    /* 11-25 영림원품목등록 v2.105.0 보내기 나눔 — 발주역입력_영림원품목등록_보내기/품목(머리 제품들) + /품목/제품/{조각}(줄·차례) 를 모아 읽음. 머리가 없으면 옛 문서 */
    const 자 = ['artifacts','vivivic-4b7ef','public','data'], 받 = { 옛:[], 머:undefined, 조:null };
    const 모 = () => { const b = 받.머 && 받.머.보내기;
      if(b && b.나눔 && 받.조){ const 쌍 = []; for(const k of (b.제품들 || [])){ const x = 받.조.get(k); if(x) (x.줄 || []).forEach((r, i) => 쌍.push([(x.차례 || [])[i] ?? 0, r])); }
        받기줄 = 쌍.sort((a, c) => a[0] - c[0]).map(z => z[1]); }
      else 받기줄 = 받.옛; 셈(); };
    fb.onSnapshot(fb.doc(db, ...자, '발주역입력_영림원폼', '_품목_영림원품목등록'), d => { 받.옛 = (d.exists() && d.data().보내기 && d.data().보내기.줄) || []; 모(); }, () => {});
    if(fb.collection){ fb.onSnapshot(fb.doc(db, ...자, '발주역입력_영림원품목등록_보내기', '품목'), d => { 받.머 = d.exists() ? d.data() : null; 모(); }, () => {});
      fb.onSnapshot(fb.collection(db, ...자, '발주역입력_영림원품목등록_보내기', '품목', '제품'), q => { 받.조 = new Map(q.docs.map(d => [d.id, d.data()])); 모(); }, () => {}); }
  }
  /* ── 모양(한 번) ── */
  function 모양(){
    if(document.getElementById('부속통일모양')) return;
    const st = document.createElement('style'); st.id = '부속통일모양';
    st.textContent = `
.dpr-t td.pm .품줄{display:flex;align-items:center}
.dpr-t td .작{font:inherit;font-size:10.5px;line-height:14px;height:16px;padding:0 4px;margin-left:6px;border:1px solid var(--vg-edge);border-radius:4px;background:var(--vg-bg);color:var(--vg-muted);cursor:pointer;flex:0 0 auto}
.dpr-t td .작:hover{color:var(--vg-ink);border-color:var(--vg-ink)}
.dpr-t td.qy .작{margin:0}
.dpr-t td .반{display:block;min-height:20px;margin:0 -5px;padding:1px 5px}
.dpr-t td .반.위{border-bottom:1px solid #D6D6D3}
.dpr-t td .반 .품줄{display:flex;align-items:center}
.dpr-t td.qy .반{display:flex;align-items:center;justify-content:flex-end;gap:4px}
.dpr-t td.qy input.수{width:52px;height:18px;padding:0 4px;font:inherit;font-size:11.5px;text-align:right;border:1px solid #C7C7C3;border-radius:4px}
.속명{display:block;min-width:90px;height:18px;margin:2px 0 1px;padding:0 5px;font:inherit;font-size:11px;line-height:16px;text-align:left;border:1px dashed #C7C7C3;border-radius:4px;background:var(--vg-bg);color:var(--vg-muted);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.속명.on{border-style:solid;color:#1565c0;font-weight:700}
.속명.없음{background:#FFF1E0;cursor:default}
.vpd{position:fixed;z-index:50;background:var(--vg-bg);border:1px solid #C7C7C3;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.12);overflow-y:auto;-webkit-overflow-scrolling:touch}
.vpd div{padding:4px 8px;font-size:11.5px;line-height:1.3;border-bottom:1px solid #EDEDEA;cursor:pointer;white-space:nowrap}
.vpd div:hover,.vpd div.on{background:var(--vg-fill)}
.vpd div.후{background:#FFF1E0}
.vpd div.act{font-weight:700;color:var(--vg-ink);background:var(--vg-fill)}
.dpr-t .속자동{color:var(--vg-muted)}
.dpr-t .속손{color:#1565c0}
.dpr-t td.pm .품줄.다음{margin-top:4px}
.dpr-t td.pm .크기+.크기{margin:5px -5px 0;padding:4px 5px 0;border-top:1px solid #D6D6D3}
.dpr-t td.pm .맞단{font-size:10.5px;line-height:14px;color:var(--vg-muted);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dpr-t td.pm .맞단.못{color:#B25E00}
.dpr-t tr.연결없음 td:not(.업체없음):not(.여럿):not(.틀림){background:#FFF0EE}
.dpr-t tr.연결없음 td.dpr-k{box-shadow:inset 3px 0 0 #E5484D}
.dpr-t tr.연결없음 .속명.빈,.dpr-t tr.단품없음 .단더:not(.켜짐){border:1px solid #E5484D;color:#C81E14}
.dpr-t tr.연결없음 td.빈,.dpr-t tr.연결없음 .반.빈{color:#C81E14}
.dpr-t tr.연결없음 td.틀림{box-shadow:inset 0 0 0 1.5px #C81E14}`;   /* v16 계산 틀림(⚠)은 테를 둘러 줄 붉은색과 가름 */
    document.head.appendChild(st);
  }
  const 자동비움 = x => ({ ...x, 들:x.들.map(y => y.손 || !y.v ? y : { ...y, v:'', 끔:true }) });   /* v17 자동 이름만 비움 — 나눔은 그대로 */
  const 화면끝 = () => window.visualViewport ? visualViewport.offsetTop + visualViewport.height : innerHeight;

  function 만들기(o){
    모양();
    let 값 = {분할:{}, 부속:{}, 출고분할:{}, 출고부속:{}}, db = null, fb = null, 창 = null, 창앵 = null;
    const 부값 = k => 값.부속[k] || '';
    const 줄표 = new Map();   /* v4 줄 열쇠 → z(그 줄 드롭 목록) */
    const 단표 = new Map();   /* v13 출고 부속명 단추 → { m, 줄, 사, 반 } */
    const 다시 = () => { if(document.activeElement && document.activeElement.matches && document.activeElement.matches('#속 input.수')) return; o.다시그림(); };
    듣는이.push(다시);
    const 분표 = new Map();   /* v13 출고 품목·수량 칸 → { m, 줄 } */
    const 사묶들 = (m, 줄) => {   /* v25 → [[대표 사이즈, 같은 사이즈 글자…]…] */
      const 날 = 줄.사들 && 줄.사들.length ? 줄.사들 : [줄.사 ?? '']; if(날.length < 2) return [날];
      const 사람글 = s => new Set(((줄.원 && 줄.원.get(s)) || [[줄.p, m]]).filter(([p, q]) => 사람줄(p, q, s)).map(([p, q]) => { const k = 출고줄.열(p, q, s); return JSON.stringify([((값.출고분할 || {})[k] || {}).방식 || '', ...['', '\t위', '\t아래'].map(끝 => (값.출고부속 || {})[k + 끝] ?? null)]); }));
      const 제들 = [...new Set(날.flatMap(s => ((줄.원 && 줄.원.get(s)) || [[줄.p]]).map(x => x[0])))], 부들 = 제들.flatMap(p => o.출고(p) || []).filter(x => x.규);
      const 맞이름 = s => { const a = 두수(s); for(const f of [x => x.규[0] === a[0] && x.규[1] === a[1], x => 사차(a, x.규) === 0, x => 사차(a, x.규) <= 2]){ const n = 부들.filter(f).map(x => x.부); if(n.length) return [...new Set(n)].sort().join('|'); } return ''; };   /* v26 */
      const 같은사 = (s, t) => { if(사차(두수(s), 두수(t)) > 2) return false; const a = 맞이름(s), b = 맞이름(t); return !a || !b || a === b; };
      const 묶 = [], 넣 = (c, s) => { if(new Set([...c.flatMap(t => [...사람글(t)]), ...사람글(s)]).size > 1) return false; c.push(s); return true; };
      for(const s of 날.filter(Boolean))if(!묶.some(c => c.every(t => 같은사(s, t)) && 넣(c, s))) 묶.push([s]);
      if(날.includes('') && !(묶.length === 1 && 넣(묶[0], ''))) 묶.push(['']);
      return 묶; };
    const 줄사들 = (m, 줄) => 사묶들(m, 줄).map(c => c[0]);
    const 이름있나 = (p, n) => { const 들 = o.출고(p) || []; return 들.length ? 들.some(x => x.부 === n) : !o.목록 || o.목록().includes(n); };   /* v24 */
    const 제줄셈 = (m, 줄, 사, 값) => { const x = 출고줄.셈(값, 줄.p, m, 사, o.출고(줄.p) || [], { 좌우:true, 이름있나:n => 이름있나(줄.p, n) }); return !x.좌우 && o.자동끔 && o.자동끔(줄.p, m) ? 자동비움(x) : x; };   /* v17 */
    const 사람줄 = (p, m, 사) => { const k = 출고줄.열(p, m, 사); return (값.출고분할 || {})[k] != null || ['', '\t위', '\t아래'].some(끝 => (값.출고부속 || {})[k + 끝] != null); };
    const 원들 = (m, 줄, 사) => (사묶들(m, 줄).find(c => c.includes(사)) || [사]).flatMap(t => ((줄.원 && 줄.원.get(t)) || [[줄.p, m]]).map(([p, q]) => [p, q, t]));   /* v22 합친 줄의 원래 줄 */
    const 줄셈 = (m, 줄, 사) => { const 원 = 원들(m, 줄, 사); if(원.length === 1) return 한줄셈(원[0][1], { p:원[0][0] }, 원[0][2]);
      const 셈들 = 원.map(([p, q, t]) => 한줄셈(q, { p }, t)), i = 원.findIndex(([p, q, t]) => 사람줄(p, q, t)); return i >= 0 ? 셈들[i] : 셈들.find(x => x.들.every(y => y.v)) || 셈들[0]; };
    const 옛줄셈 = (m, 줄, 사) => { const 나 = 값.분할[m]; if(!나 && !부값(m)) return null;   /* v25 */
      const k = 출고줄.열(줄.p, m, 사), x = 제줄셈(m, 줄, 사, { 출고분할:나 ? { [k]:나 } : {}, 출고부속:Object.fromEntries((나 ? ['\t위', '\t아래'] : ['']).filter(끝 => 부값(m + 끝)).map(끝 => [k + 끝, 부값(m + 끝)])) });
      return { ...x, 옛:true, 들:x.들.map(y => y.손 ? { ...y, 옛:true } : y) }; };
    const 한줄셈 = (m, 줄, 사) => {   /* v20 사람 값이 없는 줄 = 같은 제품명·품목명·사이즈 줄의 사람 값을 따름(화면만) */
      const 옛 = o.옛값 && !사람줄(줄.p, m, 사) ? 옛줄셈(m, 줄, 사) : null; if(옛) return 옛;
      const t = o.남따름 && !사람줄(줄.p, m, 사) ? o.남따름.찾기(값, 줄.p, m, 사) : null; if(!t) return 제줄셈(m, 줄, 사, 값);
      if(t.갈){ const x = 제줄셈(m, 줄, 사, 값); return { ...x, 들:x.들.map(y => y.v ? y : { ...y, 갈:t.갈 }) }; }
      const k = 출고줄.열(줄.p, m, 사), x = 제줄셈(m, 줄, 사, { 출고분할:t.분 ? { [k]:t.분 } : {}, 출고부속:Object.fromEntries(Object.entries(t.부).map(([반, v]) => [k + (반 ? '\t' + 반 : ''), v])) });
      return { ...x, 따:!!t.분, 들:x.들.map(y => y.손 ? { ...y, 손:false, 따:t.근 } : y) }; };
    const 나뉨 = (m, 줄) => { if(!줄) return 값.분할[m]; const 들 = 줄사들(m, 줄).map(s => 줄셈(m, 줄, s).나); return 들.every(Boolean) ? 들[0] : null; };   /* 수량을 나눌 수 있음 = 모든 사이즈가 나뉨 */
    const 피분 = (m, 줄) => { if(!줄) return ''; const id = 출고줄.열(줄.p, m, 줄사들(m, 줄).join('|')); 분표.set(id, { m, 줄 }); return ` data-f="${글(id)}"`; };
    function 단추(k, z){
      const v = 부값(k);
      if(z && z.목록){ 줄표.set(z.g, z); const 자 = !v && z.자동 ? z.자동 : '';   /* v4 그 줄 목록 · 자동 */
        return `<button type="button" class="속명${v?' on':''}${z.목록.length || v ? '' : ' 없음'}" data-k="${글(k)}" data-g="${글(z.g)}"${v ? ` title="${글('입력폼 부속명 ' + v)}"` : 자 ? ` title="${글('자동 — ' + (z.말 || ''))}"` : ''}>${v ? 글(v) : 자 ? 글(자) : '▾'}</button>`; }
      if(!읽음 || !목록.length) return `<button type="button" class="속명 없음${v?' on':''}" data-k="${글(k)}" title="${글(읽음 ? '입력폼 등록대기·받기 반제품 부속명 0건' : '부속명 목록을 아직 못 읽음')}">${v ? 글(v) : '▾'}</button>`;
      return `<button type="button" class="속명${v?' on':''}" data-k="${글(k)}"${v?` title="${글('입력폼 부속명 ' + v)}"`:''}>${v ? 글(v) : '▾'}</button>`;
    }
    /* v13 출고 부속명 단추 — 사람 값(파랑) · 고른 단품에서 온 자동 값(회색) */
    const 자동말 = (사, 칸) => 칸 && 칸.추 ? 'LR 줄의 반대쪽 추천 — 누르면 들어감' : 칸 && 칸.따 ? '같은 제품명·품목명·사이즈 줄을 따름(저장 안 함)\n' + 부속따름.몇줄(칸.따) : '자동 — 고른 단품 부속 ' + 사;
    function 줄단추(m, 줄, 사, 칸){
      단표.set(칸.열, { m, 줄, 사, 반:칸.반 });
      const t = !칸.v ? (칸.갈 ? '같은 줄의 부속명이 서로 달라 비워 둠\n' + 부속따름.몇줄(칸.갈) : 칸.끔 ? '이 품목명에 다른 제품 사이즈가 섞여 있어 저절로 고르지 않음' : '') : 칸.옛 ? '품목명 전체에 고른 부속명 ' + 칸.v + '\n여기서 고르면 이 제품·사이즈에만 들어감' : 칸.손 ? '입력폼 부속명 ' + 칸.v : 자동말(사, 칸), 묶 = 원들(m, 줄, 사), 말 = [t, 묶.length > 1 ? '고르면 이 줄 모두에 들어감\n' + 묶.map(([p, q, t]) => p + ' · ' + q + ' ' + t).join('\n') : ''].filter(Boolean).join('\n');
      return `<button type="button" class="속명${!칸.v ? ' 빈' : 칸.손 ? ' on' : ''}" data-b="${글(칸.열)}"${말 ? ` title="${글(말)}"` : ''}>${칸.v ? 글(칸.v) : '▾'}</button>`;
    }
    /* v24 그 사이즈 부속이 있는 고른 단품들 | null(단품 없음 · 아직 못 읽음) */
    function 맞단들(b){ const 단 = new Map(), s = 두수(b.사); if(!o.단품별 || !s) return null;
      for(const p of new Set(원들(b.m, b.줄, b.사).map(x => x[0]))) for(const d of o.단품별(p)) if(d.부들.length) 단.set(d.이름, d);
      return 단.size ? [...단.values()].filter(d => d.부들.some(x => x.규 && 사차(s, x.규) <= 2)) : null; }
    const 맞단글 = b => { const 들 = 맞단들(b); if(!들) return ''; const 이름 = 들.map(d => d.이름).join(' · ');
      return 들.length ? `<div class="맞단" title="${글('이 사이즈 부속이 있는 제품\n' + 들.map(d => d.이름).join('\n'))}">${글(이름)}</div>` : '<div class="맞단 못" title="고른 단품 가운데 이 사이즈(2mm 안) 부속이 있는 제품이 없음">맞는 제품 없음</div>'; };
    const 단칸 = b => 줄셈(b.m, b.줄, b.사).들.find(x => x.반 === b.반) || { v:'', 손:false };
    /* v24 나눌 때 위·아래에 쓸 이름 [위, 아래] | null */
    function 나눔이름(x){ if(x.들.length === 2) return x.들.some(y => y.손 || y.따) ? x.들.map(y => y.v || null) : null; const y = x.들[0], 옆 = (y.손 || y.따) ? 출고줄.반대(y.v) : ''; return 옆 ? (y.v.endsWith('R') ? [y.v, 옆] : [옆, y.v]) : null; }
    const 나눔쓸 = (열, 이름, 나) => [['출고분할', 열, 나], ...(이름 ? [['출고부속', 열, null], ['출고부속', 열 + '\t위', 이름[0]], ['출고부속', 열 + '\t아래', 이름[1]]] : [])];
    function 한쪽넣기(b){ const x = 줄셈(b.m, b.줄, b.사); 쓰기들(원들(b.m, b.줄, b.사).flatMap(([p, m, 사]) => 나눔쓸(출고줄.열(p, m, 사), 나눔이름(x), { 방식:'반' }))); }
    function 줄쓰기(b, v){ const x = 단칸(b), 전 = 줄셈(b.m, b.줄, b.사);
      if(전.한쪽 && x.손){ 쓰기들(원들(b.m, b.줄, b.사).map(([p, m, 사]) => ['출고부속', 출고줄.열(p, m, 사), v || (x.옛 ? '' : null)])); return; }   /* 한쪽만 고른 줄의 고른 쪽 = 원래 자리 */
      const 나눈 = 전.들.length === 2 && (전.옛 || 전.따) ? 전.들.map(y => y.반 === b.반 ? v : y.v) : null;   /* v25 나눔·나머지 한쪽도 같이 */
      쓰기들(원들(b.m, b.줄, b.사).flatMap(([p, m, 사]) => 나눈 && !사람줄(p, m, 사) ? 나눔쓸(출고줄.열(p, m, 사), 나눈, 전.나) : [['출고부속', 출고줄.열(p, m, 사, b.반), v ? v : x.손 && !x.옛 ? null : '']])); }   /* × = 사람 값 지움(자동으로) · 자동 값이면 빈칸으로 */
    function 줄목록(b){   /* 드롭 차례 = 사이즈 ±2mm 그 단품 부속(둘 이상 = 주황) → 그 단품 부속 → 나머지 */
      const 부들 = [...new Set(원들(b.m, b.줄, b.사).map(x => x[0]))].flatMap(p => o.출고(p) || []), 사 = 두수(b.사);
      const 앞 = 사 ? [...new Set(부들.filter(x => x.규 && 사차(사, x.규) <= 2).sort((a, c) => 사차(사, a.규) - 사차(사, c.규)).map(x => x.부))] : [], 맞 = (줄사들(b.m, b.줄).length > 1 && 맞단들(b)) || [], 목 = [...new Set([...앞, ...맞.flatMap(d => d.부들.map(x => x.부)), ...부들.map(x => x.부), ...(o.목록 ? o.목록() : 목록)])];   /* v15 */
      목.후 = 앞.length > 1 ? new Set(앞) : new Set(); return 목;
    }
    const 쓰기 = (칸, k, v) => 쓰기들([[칸, k, v]]);
    function 쓰기들(들){   /* [[칸, 열쇠, 값|null(지움)]…] 한 번에 */
      const 새 = JSON.parse(JSON.stringify(값)), 쓸 = {}, 바닥 = new Set(), 짝쓸 = {};
      const 놓기 = (칸, k, v) => { if(JSON.stringify(v ?? null) === JSON.stringify((새[칸] || {})[k] ?? null)) return;
        새[칸] = 새[칸] || {}; if(v == null) delete 새[칸][k]; else 새[칸][k] = v; (쓸[칸] = 쓸[칸] || {})[k] = v == null ? fb.deleteField() : v; };
      for(const [칸, k, v] of 들){ 놓기(칸, k, v); if(o.따름 && 칸.startsWith('출고')) 바닥.add(k.split('\t').slice(0, 3).join('\t')); }
      for(const b of 바닥){ const [p, m, 사] = b.split('\t');   /* v14 짝 줄 = 이 줄 구성(분할·위·아래·하나) 통째로 */
        for(const z of 짝들(p, m, 사)){ const nb = 출고줄.열(z.p, m, z.사);
          for(const [칸, 끝] of [['출고분할', ''], ['출고부속', ''], ['출고부속', '\t위'], ['출고부속', '\t아래']]){ const v = (새[칸] || {})[b + 끝] ?? null;
            if(z.짝) (짝쓸[칸] = 짝쓸[칸] || {})[nb + 끝] = v == null ? fb.deleteField() : v; else 놓기(칸, nb + 끝, v); } } }
      const 때 = new Date().toISOString(), 못 = e => o.띠 && o.띠('저장하지 못했습니다 — 새로고침 뒤 다시 해 보십시오 ' + ((e&&(e.code||e.message))||''));
      if(Object.keys(짝쓸).length) fb.setDoc(fb.doc(db, ...o.따름.짝자리, '_전체'), {...짝쓸, 고친때:때}, {merge:true}).catch(못);
      if(!Object.keys(쓸).length) return;
      값 = 새; 다시();
      fb.setDoc(fb.doc(db, ...o.자리, '_전체'), {...쓸, 고친때:때}, {merge:true}).then(() => o.띠 && o.띠(''), 못);
    }
    /* v14(12-18) 사장님 「선택된 값이 같고 최초 부속명이 같고 사이즈가 동일 또는 유사 2MM 면 한쪽 부속명 구성을 따르도록 해줘」
       짝 줄 = 고른 단품(사람 + 보이는 자동) 묶음이 똑같고 · 품목명(명세 첫 사이즈 앞 글자)이 같고 · 사이즈 ±2mm(돌림) 인 다른 줄(이 쪽 다른 제품명 · 다른 쪽 모든 제품명) */
    const 품목명 = s => { s = String(s ?? ''); const m = s.match(/\d+(?:\.\d+)?\s*\*\s*\d/); return (m ? s.slice(0, m.index) : s).trim(); };
    const 단열 = 들 => [...new Set((들 || []).map(d => String(d.코드).toLowerCase()))].sort().join('|');
    let 짝단 = null;   /* 다른 쪽 제품명 → 단열 */
    function 짝들(p, m, 사){
      const 따 = o.따름, a = 두수(사), d = 단열(따.단(p)); if(!a || !d) return [];
      const 본 = new Set(), 나 = [], 줄 = [[false, 따.내줄()], [true, 짝단 && 따.짝줄()]];
      for(const [짝, 들] of 줄) for(const r of 들 || []){ const q = r[0], 글자 = r[2], s = 출고줄.사정(글자), b = 두수(s);
        if(!q || !b || (!짝 && q === p) || 품목명(글자) !== m || 사차(a, b) > 2) continue;
        const k = (짝 ? '짝' : '나') + '\t' + q + '\t' + s; if(본.has(k)) continue; 본.add(k);
        if((짝 ? 짝단[q] || '' : 단열(따.단(q))) === d) 나.push({ 짝, p:q, 사:s }); }
      return 나;
    }
    function 짝단듣기(d, f){
      const 해석 = x => { const 들 = l => Array.isArray(l) ? l.filter(y => y && y.단품코드).map(y => ({ 코드:y.단품코드 })) : [];
        const 사 = Array.isArray(x.단품들) ? 들(x.단품들) : x.단품코드 ? [{ 코드:x.단품코드 }] : [], 뺀 = new Set((x.뺀단품들 || []).map(c => String(c).toLowerCase()));
        const 자 = 들(x.자동단품 ? [x.자동단품] : []).filter(y => !뺀.has(String(y.코드).toLowerCase()));
        return 단열([...사, ...자]); };
      f.onSnapshot(f.collection(d, ...o.따름.짝연결자리), q => { const n = {}; q.docs.forEach(x => { const v = x.data() || {}; if(v.제품명) n[String(v.제품명).trim()] = 해석(v); }); 짝단 = n; }, () => {});
    }
    const 출고줄옆 = n => window.출고줄 ? 출고줄.반대(n) : '';
    function 분할바꾸기(k, 나, f, 안나뉜것만, 한사){   /* v24 한사 = 그 사이즈만 */
      if(f){ const 쓸 = [], { m, 줄 } = f;   /* v13 사이즈마다 */
        for(const s of 한사 == null ? 줄사들(m, 줄) : [한사]) for(const [p, q, t] of 원들(m, 줄, s)){ const x = 줄셈(m, 줄, s), 열 = 출고줄.열(p, q, t);
          if(나){ if(!(안나뉜것만 && x.나)) 쓸.push(...나눔쓸(열, 나눔이름(x), 나)); }
          else if(x.나) 쓸.push(['출고분할', 열, x.짝 || x.따 || x.한쪽 || o.남따름 ? {방식:'안나눔'} : null], ['출고부속', 열 + '\t위', null], ['출고부속', 열 + '\t아래', null]); }
        쓰기들(쓸); return; }
      const 하 = 나 && !값.분할[k] ? 부값(k) : '', 옆 = 출고줄옆(하);   /* v24 */
      쓰기들([['분할', k, 나], ...(옆 ? [['부속', k + '\t위', 하.endsWith('R') ? 하 : 옆], ['부속', k + '\t아래', 하.endsWith('R') ? 옆 : 하]] : []), ...(나 ? [] : [['부속', k + '\t위', null], ['부속', k + '\t아래', null]])]);
    }
    const 측판먼저 = (m, 목) => { if(!String(m).normalize('NFC').replace(/\s/g, '').includes('가와')) return 목; const 측 = v => String(v).includes('측판'), 새 = [...목.filter(측), ...목.filter(v => !측(v))]; 새.후 = 목.후; return 새; };   /* v21 */
    function 닫기(){ if(창){ 창.remove(); 창 = null; } }
    function 자리(){ if(!창) return; const 통 = 창앵.isConnected && 창앵.closest('.표통'); if(!통 || !window.고르기창){ 닫기(); return; }
      const r = 창앵.getBoundingClientRect(), t = 통.getBoundingClientRect(); if(r.bottom < t.top || r.top > t.bottom || r.right < t.left || r.left > t.right) 닫기(); else 고르기창.놓기(창, 창앵); }
    function 열기(b){
      닫기();
      const 줄 = b.dataset.b != null ? 단표.get(b.dataset.b) : null;
      const k = 줄 ? b.dataset.b : b.dataset.k, 지금 = 줄 ? 단칸(줄).v : 부값(k), z = !줄 && b.dataset.g != null ? 줄표.get(b.dataset.g) : null, 목 = 측판먼저(줄 ? 줄.m : k.split('\t')[0], 줄 ? 줄목록(줄) : z && z.목록 ? z.목록 : 목록);
      const d = document.createElement('div'); d.className = 'vpd'; d.dataset.k = k;
      const 후 = 목.후 || new Set();
      d.innerHTML = (지금 ? `<div class="act" data-v="" title="풀기">×</div>` : '') + 목.map(v => { const c = [v===지금 ? 'on' : '', 후.has(v) ? '후' : ''].filter(Boolean).join(' '); return `<div data-v="${글(v)}"${c ? ` class="${c}"` : ''}>${글(v)}</div>`; }).join('');
      document.body.appendChild(d); 창 = d; 창앵 = b;
      if(window.고르기창){ d.style.minWidth = '160px'; 고르기창.놓기(d, b, true); } else {
      const q = b.getBoundingClientRect(), 끝 = 화면끝(); d.style.maxHeight = Math.max(80, Math.min(360, 끝 - 8)) + 'px';
      const w = d.offsetWidth, h = d.offsetHeight;
      let x = q.right + 10, y = Math.max(4, Math.min(q.top, 끝 - h - 4));   /* 칸 옆 10px(오른쪽, 자리 없으면 왼쪽) */
      if(x + w > innerWidth - 4) x = q.left - 10 - w >= 4 ? q.left - 10 - w : Math.max(4, innerWidth - w - 4);
      d.style.left = x + 'px'; d.style.top = y + 'px'; }
      d.addEventListener('mousedown', e => e.preventDefault());
      d.addEventListener('click', e => { const it = e.target.closest('[data-v]'); if(!it) return; 닫기(); if(줄) 줄쓰기(줄, it.dataset.v || ''); else 쓰기('부속', k, it.dataset.v || null); });
    }
    document.addEventListener('click', e => {
      const t = e.target;
      if(창 && !t.closest('.vpd') && !t.closest('.속명')) 닫기();
      const b = t.closest('#속 .속명'); if(b){ if(b.classList.contains('없음')) return; const 단 = b.dataset.b != null && 단표.get(b.dataset.b); if(단 && 단칸(단).추 && 줄셈(단.m, 단.줄, 단.사).들.some(y => y.손)){ 닫기(); 한쪽넣기(단); return; } if(창 && 창.dataset.k === (b.dataset.b != null ? b.dataset.b : b.dataset.k)){ 닫기(); return; } 열기(b); return; }
      const pm = t.closest('#속 td.pm');
      if(pm){ const f = 분표.get(pm.dataset.f); if(t.closest('.나눔')) 분할바꾸기(pm.dataset.k, {방식:'반'}, f, true, t.closest('.나눔').dataset.s); else if(t.closest('.합')) 분할바꾸기(pm.dataset.k, null, f, false, t.closest('.합').dataset.s); return; }
      const 셋 = t.closest('#속 td.qy .셋');
      if(셋){ const td = 셋.closest('td'); 분할바꾸기(td.dataset.k, {방식: 셋.dataset.w==='위' ? '위3' : '아래3'}, 분표.get(td.dataset.f)); }
    });
    document.addEventListener('keydown', e => { if(e.key==='Escape') 닫기(); });
    function 수량고침(input, 저장){
      const td = input.closest('td.qy'), n = +td.dataset.n;
      let v = parseInt(String(input.value).replace(/[^\d]/g,''), 10); if(isNaN(v)) v = 0;
      v = Math.max(0, Math.min(n, v));
      const 남 = td.querySelector(`input.수[data-w="${input.dataset.w==='위'?'아래':'위'}"]`); if(남) 남.value = n - v;
      if(!저장) return;
      input.value = v;
      const 위 = input.dataset.w==='위' ? v : n - v, f = 분표.get(td.dataset.f), 나 = 나뉨(td.dataset.k, f && f.줄);
      if(나 && 위수(나, n) === 위) return;
      input.blur();
      분할바꾸기(td.dataset.k, {방식:'직접', 위, 원:n}, f);
    }
    document.addEventListener('input', e => { if(e.target.matches('#속 td.qy input.수')) 수량고침(e.target, false); });
    document.addEventListener('change', e => { if(e.target.matches('#속 td.qy input.수')) 수량고침(e.target, true); });
    document.addEventListener('keydown', e => { if(e.key==='Enter' && e.target.matches('#속 td.qy input.수')){ e.preventDefault(); 수량고침(e.target, true); } });

    return {
      시작(d, f){ db = d; fb = f; 받기듣기(d, f); if(o.따름) 짝단듣기(d, f);
        if(o.남따름) o.남따름.듣기(d, f);
        f.onSnapshot(f.doc(d, ...o.자리, '_전체'), s => {
          const x = (s.exists() && s.data()) || {}, 판 = k => (x[k] && typeof x[k]==='object') ? x[k] : {};
          const 새값 = {분할:판('분할'), 부속:판('부속'), 출고분할:판('출고분할'), 출고부속:판('출고부속')};
          if(o.메아리거름 && 정글(새값) === 정글(값)){ 값 = 새값; return; }   /* v8 같은 값 = 다시 안 그림 */
          값 = 새값;
          다시();
        }, () => {}); },
      값: () => 값, 줄셈, 사람줄, 사이즈수: (m, 줄) => 사묶들(m, 줄).length, 같은사들: (m, 줄, 사) => 사묶들(m, 줄).find(c => c.includes(사)) || [사], 다시,
      빈부속: (m, 줄) => 줄사들(m, 줄).some(s => 줄셈(m, 줄, s).들.some(x => !x.v)),   /* v16 */
      닫기, 자리,
      위수, 나눈이름,
      /* 고치는 품목 칸 — 「분할」 · 나뉘면 위·아래 + 「⋈」 · 칸마다 아래 부속명 드롭 */
      품목칸(m, 덧cls, z, 줄){
        const c = ('pm ' + (덧cls || '')).trim(), zz = z && { ...z, 자동:null }, [위, 아래] = 나눈이름(m);   /* v4 나뉜 칸 = 목록만 */
        const 합침 = '<button type="button" class="작 합" title="합치기">⋈</button>', 나눔 = '<button type="button" class="작 나눔">분할</button>';
        const 둘 = (단, 위들, 아래들) => `<div class="반 위"><div class="품줄"><span class="pn">${글(위)}</span>${단}</div>${위들}</div><div class="반 아래"><div class="품줄"><span class="pn">${글(아래)}</span></div>${아래들}</div>`;
        if(줄){   /* v13 사이즈마다 단추 */
          const 사들 = 줄사들(m, 줄), 셈들 = 사들.map(s => 줄셈(m, 줄, s)), 나들 = 셈들.filter(x => x.나).length;
          if(사들.length > 1) return `<td class="${c}" data-k="${글(m)}"${피분(m, 줄)}>${셈들.map((x, j) => { const 사 = 사들[j], 끝 = 사 ? ' ' + 사 : '';   /* v24 사이즈마다 한 덩이 */
            const 단추글 = `<button type="button" class="작 ${x.나 ? '합' : '나눔'}" data-s="${글(사)}" title="${글((x.나 ? '합치기' : '분할') + (사 ? ' — ' + 사 + ' 만' : ''))}">${x.나 ? '⋈' : '분할'}</button>`;
            return `<div class="크기">${x.들.map((y, i) => `<div class="품줄${i ? ' 다음' : ''}"><span class="pn">${글((x.나 ? [위, 아래][i] : m) + 끝)}</span>${i ? '' : 단추글}</div>${i ? '' : 맞단글({ m, 줄, 사 })}${줄단추(m, 줄, 사, y)}`).join('')}</div>`; }).join('')}</td>`;
          /* v18 명세 글자(품목명) 한 줄 · 그 아래 부속명 단추 */
          const 들 = (i, 이름, 단) => `<div class="품줄"><span class="pn">${글(이름)}</span>${단}</div>` + 줄단추(m, 줄, 사들[0], 셈들[0].들[i]);
          return `<td class="${c}" data-k="${글(m)}"${피분(m, 줄)}>${나들 ? `<div class="반 위">${들(0, 위, 합침)}</div><div class="반 아래">${들(1, 아래, '')}</div>` : 들(0, m, 나눔)}</td>`;
        }
        if(나뉨(m)) return `<td class="${c}" data-k="${글(m)}">${둘(합침, 단추(m + '\t위', zz), 단추(m + '\t아래', zz))}</td>`;
        return `<td class="${c}" data-k="${글(m)}"><div class="품줄"><span class="pn">${글(m)}</span>${나눔}</div>${단추(m, z)}</td>`;
      },
      /* 고치는 수량 칸 — 나뉘면 위·아래 수(「3」·직접 고침), 아니면 표글(합) */
      수량칸(m, 합, 표글, 줄){
        const 나 = 나뉨(m, 줄), n = Math.round(합);
        if(!나 || n !== 합) return `<td class="num">${표글 ? 표글(합) : 글(합)}</td>`;
        const 위 = 위수(나, n);
        return `<td class="num qy" data-k="${글(m)}"${피분(m, 줄)} data-n="${n}"><div class="반 위"><button type="button" class="작 셋" data-w="위">3</button><input class="수" type="text" inputmode="numeric" data-w="위" value="${위}"></div>`
             + `<div class="반 아래"><button type="button" class="작 셋" data-w="아래">3</button><input class="수" type="text" inputmode="numeric" data-w="아래" value="${n-위}"></div></td>`;
      },
      /* 보기만 하는 품목 칸(월별 명세) — 고른 부속명 또는 나눈이름 */
      월품목칸(m, z, 줄){
        if(줄){ const [사] = 줄사들(m, 줄), x = 줄셈(m, 줄, 사), 말 = y => 글(y.손 ? '입력폼 부속명 ' + y.v : 자동말(사, y)), 이름 = x.나 ? 나눈이름(m) : [m];   /* v13 사람 값(파랑) · 자동(회색) · 없으면 명세 글자 */
          if(!x.나){ const y = x.들[0]; return y.v ? `<td class="${y.손 ? '속손' : '속자동'}" title="${말(y)}">${글(y.v)}</td>` : `<td class="빈">${글(m)}</td>`; }
          return `<td title="${글('품목명 ' + m + ' — 나눔')}">${x.들.map((y, i) => `<div class="반 ${y.반}${y.v ? '' : ' 빈'}">${y.v ? `<span class="${y.손 ? '속손' : '속자동'}" title="${말(y)}">${글(y.v)}</span>` : 글(이름[i])}</div>`).join('')}</td>`; }
        const 나 = 나뉨(m);
        if(나){ const [위, 아래] = 나눈이름(m), a = 부값(m + '\t위'), b = 부값(m + '\t아래');
          return `<td title="${글('품목명 ' + m + ' — 누계에서 나눔')}"><div class="반 위">${글(a || 위)}</div><div class="반 아래">${글(b || 아래)}</div></td>`; }
        const v = 부값(m);
        if(!v && z && z.자동) return `<td class="속자동" title="${글('품목명 ' + m + ' → 자동 — ' + (z.말 || ''))}">${글(z.자동)}</td>`;   /* v4 */
        return v ? `<td title="${글('품목명 ' + m + ' → 입력폼 부속명')}">${글(v)}</td>` : `<td>${글(m)}</td>`;
      },
      /* 나뉜 품목이면 [위, 아래] 수(n 정수일 때), 아니면 null */
      나눈수(m, n, 줄){ const 나 = 나뉨(m, 줄); if(!나 || n == null || !Number.isInteger(n) || n <= 0) return null; const 위 = 위수(나, n); return [위, n - 위]; },
    };
  }
  /* ── v5 자동 셈(테스트서버용) ── */
  const 두수 = s => { const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
  const 사차 = (a, b) => Math.min(Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1])), Math.max(Math.abs(a[1]-b[0]), Math.abs(a[0]-b[1])));
  function 자동만들기(o){
    let 테 = null, 사표 = null; const 표 = new Map();
    const 테자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록'];
    function 테셈(칸, 줄){
      const I = k => 칸.indexOf(k), 트 = (r, k) => { const i = I(k); return i < 0 ? '' : String(r.v[i] ?? '').trim(); };
      const 번제 = new Map(), 명제 = new Map(), 아래 = new Map(), 모든 = new Set();
      for(const r of 줄) if(트(r, '품목자산분류') === '제품'){ const b = 트(r, '품번'), n = 트(r, '품명'); if(!b) continue; 번제.set(b, n); (명제.get(n) || 명제.set(n, []).get(n)).push(b); }
      for(const r of 줄){ if(트(r, '품목자산분류') !== '반제품' || !트(r, '품번')) continue;   /* 확정 = 품번 있음 */
        const 부 = 꼬리(트(r, '품명')); if(!부) continue; 모든.add(부);
        const m = 트(r, '모품목(상위 품번)'); const x = { 부, 규:두수(트(r, '규격')), 규글:트(r, '규격') }; (아래.get(m) || 아래.set(m, []).get(m)).push(x); }
      테 = { 번제, 명제, 아래, 모든:[...모든].sort((a,b) => a.localeCompare(b, 'ko')) };
      표.clear(); o.다시();
    }
    function 듣기(db, fb){ let 끊 = [];
      fb.onSnapshot(fb.doc(db, ...테자리, '_시트목록'), m => {
        const s = ((m.exists() && m.data().시트들) || []).find(x => x.이름 === '품목등록업로드');
        끊.forEach(f => f()); 끊 = []; if(!s) return;
        const 칸 = s.칸 || [], 조 = new Array(s.조각 || 1).fill(null);
        for(let k = 0; k < 조.length; k++) 끊.push(fb.onSnapshot(fb.doc(db, ...테자리, `품목등록업로드_${k+1}`), d => { 조[k] = (d.exists() && d.data().줄) || []; if(조.every(Boolean)) 테셈(칸, [].concat(...조)); }, () => {}));
      }, () => {});
    }
    function 사이즈들(열){
      if(!사표){ const 줄 = o.줄들(); if(!줄) return null; 사표 = new Map();
        for(const [p, 품, 사글] of 줄){ if(!p) continue; const k = p + '\t' + 품, 사 = 두수(사글);
          if(!사표.has(k)) 사표.set(k, []); if(사 && !사표.get(k).some(x => x[0] === 사[0] && x[1] === 사[1])) 사표.get(k).push(사); } }
      return 사표.get(열) || [];
    }
    function 셈(p, 품){
      if(!테 || !p) return null;
      const 열 = p + '\t' + 품; if(표.has(열)) return 표.get(열);
      const 번 = new Set();
      for(const d of o.단품(p) || []){ if(테.번제.has(d.코드)) 번.add(d.코드); (테.명제.get(String(d.이름 || '').trim()) || []).forEach(b => 번.add(b)); }
      (테.명제.get(p) || []).forEach(b => 번.add(b));
      if(!번.size){ const z = { g:열, 목록:테.모든, 말:'', 종:'없음' }; 표.set(열, z); return z; }
      const 하 = [...번].flatMap(b => 테.아래.get(b) || []), 목 = [...new Set(하.map(x => x.부))], 사들 = 사이즈들(열);
      const 맞 = new Map(); for(const a of 사들 || []) for(const x of 하) if(x.규 && 사차(a, x.규) <= 2 && !맞.has(x.부)) 맞.set(x.부, x.규글);
      const 하나 = 맞.size === 1 ? [...맞][0] : null;
      const z = { g:열, 부들:하, 자동: 하나 ? 하나[0] : null, 목록:목, 종: 하나 ? '자동' : '애매', 말: 하나 ? '테스트서버용 ' + [...번].map(b => 테.번제.get(b)).join(' · ') + ' · ' + 하나[0] + ' ' + 하나[1] : '' };
      if(사들) 표.set(열, z); return z;
    }
    const 부속들 = 단품들 => 테 ? [...new Set(단품들.flatMap(d => [...(테.번제.has(d.코드) ? [d.코드] : []), ...(테.명제.get(String(d.이름 || '').trim()) || [])]))].flatMap(b => 테.아래.get(b) || []) : [];   /* v25 고른 단품들의 부속(셈과 같은 짝) */
    return { 듣기, 셈, 부속들, 모든: () => 테 ? 테.모든 : [], 사이즈글: (p, 품) => (사이즈들(p + '\t' + 품) || []).map(s => s.join('*')), 비움(사도, 제품들){ if(제품들 && !사도){ const 앞 = new Set(제품들); for(const k of [...표.keys()]) if(앞.has(k.slice(0, k.indexOf('\t')))) 표.delete(k); return; } 표.clear(); if(사도) 사표 = null; }, 읽음:() => !!테 };   /* v8 제품들 = 그 제품만 */
  }
  window.부속통일 = { 사차, 이름뽑기:폼이름, 이름받음(이름){ 낸이름 = 이름; 셈(); }, 사본쓰기, 자동비움, 만들기, 위수, 나눈이름, 자동만들기 };
})();
