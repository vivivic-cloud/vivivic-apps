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
     ③ 그 줄 모든 사이즈(첫 숫자*숫자) ↔ 부속 규격 ±2mm(돌려도) — 맞는 부속명 하나 = z.자동 · 아니면 z.목록 = 그 제품 부속명 · 제품 짝 없음 = z.목록 = 모든 확정 부속명.
   v6(12-14, 로앤 v1.16.0 · 이룸산업 v1.14.0): 사장님 「네 그래서 제품명을 선택하고 부속명을 맞췄잖아요」·「그건 오류잖아요 그렇게 안되게 해주시면 되잖아요?」(로앤 블랑 속가와 410·694 가 품목명 하나에 묶임)
     — 줄 열쇠 저장 `줄부속:{"단품코드\t품목명\t사이즈(a*b)"[\t위|\t아래]: 부속명}`(같은 _전체 문서). 단품코드 = 그 제품명에 고른 단품(사람 → 보이는 자동) · 단품 없으면 「제품:제품명」.
     줄 = { 단들:[찾을 차례 — 첫째 = 저장 자리], 사:'a*b' }(월) · { 단들, 사들:[…] }(누계 — 사이즈마다 단추, 둘 이상이면 단추 앞 사이즈). 줄을 안 넘기면(재단·조혼가구) 전과 똑같음.
     보임 = 줄부속(파랑 .on · 월 td.속손) → 없으면 옛 부속[품목명](회색 — 지우지 않음, 기본값) → 없으면 자동. 고르면 그 줄 열쇠에만 · × = 줄 값 지움(옛 값 다시) · 옛 값만 보이는 줄의 × = 그 줄 빈 값('').
     드롭 = 그 줄 단품 테스트서버용 부속 중 사이즈 ±2mm 맞는 것(가까운 차례) → 그 단품 나머지 부속 → 나머지 모든 부속명. 분할(수량 나눔) 방식은 전처럼 품목명 하나.
     부속통일.사정(글) = 'a*b' · 부속통일.줄찾기(문서값, 단들, 품목명, 사, 반) = 다른 파일(단품자동.js · 영림원품목등록.js)이 같은 셈으로 읽음.
   v7(12-14, 로앤 v1.17.0 · 이룸산업 v1.15.0): 사장님 「이렇게 찾을 수 있고 입력할 수 있는 것들을 더 찾아서 로앤 이룸에 적용시켜 줄 수 있나요?」
     — 새 칸 `줄자동:{줄 열쇠:{v, 말}}`(고른 단품의 품목등록업로드 부속 중 사이즈 ±2mm 맞는 것이 하나 = 미리 셈해 넣은 값, CLAUDE.md 셈 규칙).
     보임 차례 = 줄부속(사람, 파랑) → 줄자동(회색, 마우스 「자동 — 근거」) → 옛 부속[품목명](회색) → 화면 자동. 줄찾기(…, 자뺌) = 줄자동 안 봄(단품자동.js — 단품에서 나온 값이라 돌고 돎).
     드롭: 사이즈 맞는 부속이 둘 이상이면 그 후보 = 맨 위 주황(.후). */
/* v8(12-14, 로앤 v1.20.0 · 이룸산업 v1.18.0): 사장님 「드롭 칸 하나를 고를 때마다 화면이 잠시 멈춥니다」 — 둘 다 쓰는 쪽이 켤 때만(재단·조혼가구부속명 = 전과 같음):
     만들기({…, 메아리거름:true}) = _전체 onSnapshot 값이 지금 값과 같으면(방금 이 창이 쓴 값이 되돌아옴 등) 다시그림 안 부름.
     자동만들기 비움(사도, 제품들) = 제품명 목록을 주면 그 제품 계산 기억만 비움(셈(p, 품) 은 그 제품 단품만 봄). 안 주면 전과 같이 통째. */
/* v10(12-15, 로앤 v1.28.0 · 이룸산업 v1.26.0): 사장님(그대로) 「로앤/이룸 양쪽이 제품명 /부속명이 동일한 부분은 선택이 동일하게 연동되게 해주세요」
     — 만들기({…, 짝자리:[…다른 쪽 품목명 창고]}) = 손 선택 칸(제분할·제부속·줄부속)을 쓸 때 같은 열쇠·같은 값을 짝자리 _전체 에도 씀(지움도 같이).
       제분할·제부속 열쇠 = 「제품명⇥품목명」이라 같은 제품명+품목명 줄만 맞물림 · 줄부속(단품⇥품목명⇥사이즈) = 단품 선택이 같이 가므로 같은 줄.
       분할·부속(옛 칸)·줄자동(셈 값) = 안 씀. 짝자리를 안 넘기면(재단·조혼가구부속명) 전과 같음. 받는 쪽은 제 창고 onSnapshot 그대로(바로 보임). */
/* v9(12-14, 로앤 v1.25.0 · 이룸산업 v1.23.0): 사장님(그대로) 「부속명 분할  부속선택은 - 해당제품명+해당 부속명 동일표기였을때 같이 분할 선택 되어야 해」
     — 만들기({…, 제품별:true}) 를 켠 쪽(로앤·이룸만)은 분할·옛 부속 값을 「제품명⇥품목명」 열쇠로 — 같은 _전체 문서의 새 칸 `제분할:{"제품명\t품목명":{방식,위,원}}` · `제부속:{"제품명\t품목명"[\t위|\t아래]: 부속명}`.
       옛 칸 분할·부속(품목명 하나 열쇠)은 지우지 않고 안 봄(12-14 옮김 때 백업 · 재단·조혼가구부속명 = 제품별 안 켬, 전과 같음).
       API 끝에 제품명 p 하나 더: 품목칸(m, 덧, z, 줄, p) · 수량칸(m, 합, 표글, p) · 월품목칸(m, z, 줄, p) · 나눈수(m, n, p) · 줄찾기(x, 단들, m, 사, 반, 자뺌, p — p 를 주면 옛 값 = 제부속[p⇥…]).
       줄부속·줄자동(단품⇥품목명⇥사이즈) 그대로. 칸에 data-p(제품명). */
/* v11(12-15, 로앤 v1.30.0 · 이룸산업 v1.28.0): 사장님(그대로) 「부속명 선택: 고른 단품 + 품목명 + 사이즈가 같은 줄로 퍼집니다. 그래서 제품명이 달라도 같은 단품을 골라 두었으면 그 줄에도 적용됩니다. ---분할도 이논리로 퍼지게 해주세요」
     — 제품별 켠 쪽(로앤·이룸)의 분할 = 새 칸 `줄분할:{"단품코드\t품목명\t사이즈": {방식,위,원}}`(줄부속과 같은 열쇠, 반 없음). 찾는 차례 = 줄.단들(고른 단품 → 보이는 자동 단품 → 「제품:제품명」) × 사이즈.
       누계 칸(사이즈 여럿) = 그 사이즈 중 하나라도 나뉘면 나뉨 · 분할 = 사이즈마다 있던 열쇠 그대로, 없으면 단들[0] 열쇠에 씀 · ⋈ = 그 칸 단들×사이즈 열쇠 모두 지움.
       월 줄 = 그 줄 사이즈 하나. 제분할(제품명⇥품목명) = 12-15 줄분할로 옮김 뒤 안 봄(지우지 않음 · 줄을 안 넘긴 칸만 전처럼).
       API: 수량칸(m, 합, 표글, p, 줄) · 나눈수(m, n, p, 줄) · 부속통일.분찾기(문서값, 단들, 품목명, 사들) → {v, k}|null. 짝자리 연동에 줄분할 더함. */
/* v12(12-15, 로앤 v1.41.0 · 이룸산업 v1.40.0): 사장님(분배 방) 「밀키/킨포700-화이트_중측판」이 「중측판(하)」로 잡히던 것 「네 작업해 주세요」
     — 보임 차례 = 줄부속(사람) → 줄자동 → 단품셈(고른 단품의 테스트서버용 부속 중 사이즈 ±2mm 부속명이 하나일 때) → 옛 제부속 → 화면 자동. 저장 안 함.
       단품셈(단들, 사, 부속) = 부속(코드) → [{부, 규:[a,b], 규글}] · 맞는 이름이 둘 이상(단품끼리 다름도) = null. 나뉜 줄(위·아래)은 안 봄.
       만들기({…, 단품부속: 코드 => 자셈.부속(코드)}) 를 켠 쪽(로앤·이룸)만 · 줄찾기 끝 인자 부속 = 같은 길(자뺌이면 안 봄 — 돌고 돎 막음). 안 넘기면(재단·조혼가구부속명) 전과 같음. */
(function(){
  const 정글 = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(n => [n, x[n]])) : x);   /* v8 칸 차례 상관없이 견줌 */
  if(window.부속통일) return;
  const 이후컷 = '2026-11-24T13:50:00Z';
  const 꼬리 = n => { n = String(n || ''); const i = n.lastIndexOf('_'); return i >= 0 ? n.slice(i+1).trim() : ''; };
  const 글 = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const 나눔이름표 = { '상지판':['상판','지판'] };   /* 재단.html v1.8.5 그대로 */
  const 나눈이름 = m => 나눔이름표[String(m).trim()] || [m + 'R', m + 'L'];
  /* v6 줄 열쇠 */
  const 사정 = s => { const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/); return m ? (+m[1]) + '*' + (+m[2]) : ''; };
  const 줄열 = (c, m, 사, 반) => [c, m, 사].join('\t') + (반 ? '\t' + 반 : '');
  function 줄찾기(x, 단들, m, 사, 반, 자뺌, p, 부속){   /* → { v, 새, k } — 새 = 줄 값 · 아니면 옛 부속[품목명] · v9 p 있으면 제부속[p⇥품목명] */
    const 줄 = (x && x.줄부속) || {}, 부 = (x && x.부속) || {};
    for(const c of 단들 || []){ const k = 줄열(c, m, 사, 반); if(줄[k] != null) return { v:String(줄[k]), 새:true, k }; }
    if(!자뺌){ const 자 = (x && x.줄자동) || {}; for(const c of 단들 || []){ const z = 자[줄열(c, m, 사, 반)]; if(z && z.v) return { v:String(z.v), 새:false, 자:true, 말:String(z.말 || ''), k:null }; } }   /* v7 */
    if(!자뺌 && !반 && 부속){ const z = 단품셈(단들, 사, 부속); if(z) return { v:z.v, 새:false, 자:true, 말:z.말, k:null }; }   /* v12 */
    if(p != null) return { v:((x && x.제부속) || {})[p + '\t' + (반 ? m + '\t' + 반 : m)] || '', 새:false, k:null };   /* v9 */
    return { v:부[반 ? m + '\t' + 반 : m] || '', 새:false, k:null };
  }
  function 단품셈(단들, 사, 부속){   /* v12 → { v, 말 } | null */
    const s = 두수(사); if(!s) return null; let z = null;
    for(const c of 단들 || []) for(const x of 부속(c) || []){ if(!x.규 || 사차(s, x.규) > 2) continue;
      if(z && z.v !== x.부) return null; if(!z) z = { v:x.부, 말:'테스트서버용 ' + c + ' · ' + x.부 + ' ' + x.규글 }; }
    return z;
  }
  function 분찾기(x, 단들, m, 사들){   /* v11 → { v:{방식,…}, k } | null */
    const 분 = (x && x.줄분할) || {}, 사 = 사들 && 사들.length ? 사들 : [''];
    for(const c of 단들 || []) for(const s of 사){ const k = 줄열(c, m, s); if(분[k]) return { v:분[k], k }; }
    return null;
  }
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
  let 목록 = [], 읽음 = false, 폼줄 = null, 받기줄 = null, 받기켬 = false, 사본 = null, 사본글 = '', 공db = null, 공fb = null;
  const 사본자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_부속명목록'];
  const 듣는이 = [];
  function 폼이름(){   /* ②③ — 입력폼 erp_items 에서 뽑은 부속명 */
    const 다 = new Set();
    for(const x of 폼줄 || []){ if(!x || x.ylwGone || String(x.asset||'').trim()!=='반제품') continue;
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
    읽음 = 폼줄 != null || 받기줄 != null || 사본 != null;
    const 다 = new Set();
    for(const z of 받기줄 || []){ const 품 = z && z.품목등록 || {}; if(String(품.품목자산분류||'').trim()==='반제품'){ const t = 꼬리(품.품명); if(t) 다.add(t); } }
    if(폼줄 != null){ const 이 = 폼이름(); 이.forEach(t => 다.add(t)); 사본쓰기(이); }   /* 로그인 있음 = 입력폼 그대로 + 사본 고침 */
    else for(const t of 사본 || []) 다.add(t);   /* 로그인 없음 = 공개 사본 */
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
.속명 .사{margin-right:4px;font-weight:400;color:var(--vg-muted)}`;
    document.head.appendChild(st);
  }
  const 화면끝 = () => window.visualViewport ? visualViewport.offsetTop + visualViewport.height : innerHeight;

  function 만들기(o){
    모양();
    let 값 = {분할:{}, 부속:{}, 줄부속:{}, 줄자동:{}, 제분할:{}, 제부속:{}, 줄분할:{}}, db = null, fb = null, 창 = null;
    /* v9 제품별 — 분할·옛 부속 열쇠 = 제품명⇥품목명(p 없으면 '') · 안 켬 = 품목명 */
    const 제 = !!o.제품별, 분칸 = 제 ? '제분할' : '분할', 부칸 = 제 ? '제부속' : '부속';
    const 열 = (k, p) => 제 ? String(p ?? '') + '\t' + k : k;
    const 부값 = (k, p) => (값[부칸] || {})[열(k, p)] || '';
    const 찾기 = (단들, m, 사, 반, p) => 줄찾기(값, 단들, m, 사, 반, false, 제 ? String(p ?? '') : undefined, o.단품부속);
    const 피 = p => 제 ? ` data-p="${글(p ?? '')}"` : '';
    const 줄표 = new Map();   /* v4 줄 열쇠 → z(그 줄 드롭 목록) */
    const 단표 = new Map();   /* v6 단추 → { m, 단들, 사, 반, z } */
    const 다시 = () => { if(document.activeElement && document.activeElement.matches && document.activeElement.matches('#속 input.수')) return; o.다시그림(); };
    듣는이.push(다시);
    const 분사 = 줄 => 줄.사들 && 줄.사들.length ? 줄.사들 : [줄.사 ?? ''];
    const 분표 = new Map();   /* v11 칸 → { m, 단들, 사들, p } */
    const 줄분 = 줄 => 제 && 줄 && 줄.단들 && 줄.단들.length;
    const 나뉨 = (m, p, 줄) => 줄분(줄) ? (분찾기(값, 줄.단들, m, 분사(줄)) || {}).v : (값[분칸] || {})[열(m, p)];
    const 피분 = (m, p, 줄) => { if(!줄분(줄)) return ''; const 사들 = 분사(줄), id = 줄열(줄.단들.join('|'), m, 사들.join('|')) + '\t\t' + String(p ?? ''); 분표.set(id, { m, 단들:줄.단들, 사들, p }); return ` data-f="${글(id)}"`; };
    function 단추(k, z, p){
      const v = 부값(k, p);
      if(z && z.목록){ 줄표.set(z.g, z); const 자 = !v && z.자동 ? z.자동 : '';   /* v4 그 줄 목록 · 자동 */
        return `<button type="button" class="속명${v?' on':''}${z.목록.length || v ? '' : ' 없음'}" data-k="${글(k)}"${피(p)} data-g="${글(z.g)}"${v ? ` title="${글('입력폼 부속명 ' + v)}"` : 자 ? ` title="${글('자동 — ' + (z.말 || ''))}"` : ''}>${v ? 글(v) : 자 ? 글(자) : '▾'}</button>`; }
      if(!읽음 || !목록.length) return `<button type="button" class="속명 없음${v?' on':''}" data-k="${글(k)}"${피(p)} title="${글(읽음 ? '입력폼 등록대기·받기 반제품 부속명 0건' : '부속명 목록을 아직 못 읽음')}">${v ? 글(v) : '▾'}</button>`;
      return `<button type="button" class="속명${v?' on':''}" data-k="${글(k)}"${피(p)}${v?` title="${글('입력폼 부속명 ' + v)}"`:''}>${v ? 글(v) : '▾'}</button>`;
    }
    /* v6 줄 단추 — 줄 값(파랑) · 옛 공유 값(회색) · 자동(회색 점선) */
    function 줄단추(m, 단들, 사, 반, z, 사표시, p){
      const id = 줄열((단들 || []).join('|'), m, 사, 반) + (제 ? '\t\t' + String(p ?? '') : ''); 단표.set(id, { m, 단들, 사, 반, z, p });
      if(z) 줄표.set(z.g, z);
      const f = 찾기(단들, m, 사, 반, p), 손 = f.새 && f.v, 옛 = !f.새 && f.v, 자 = !f.v && !반 && z && z.자동 ? z.자동 : '';
      const 목있 = !z || !z.목록 || z.목록.length || 목록.length, 앞 = 사표시 && 사 ? `<span class="사">${글(사)}</span>` : '';
      const t = 손 ? '입력폼 부속명 ' + f.v : f.자 ? '자동 — ' + f.말 : 옛 ? '품목명 ' + m + ' 공유 값 ' + f.v : 자 ? '자동 — ' + ((z && z.말) || '') : '';
      return `<button type="button" class="속명${손 ? ' on' : ''}${목있 || f.v ? '' : ' 없음'}" data-k="${글(반 ? m + '\t' + 반 : m)}" data-b="${글(id)}"${t ? ` title="${글(t)}"` : ''}>${앞}${f.v ? 글(f.v) : 자 ? 글(자) : '▾'}</button>`;
    }
    function 줄쓰기(b, v){   /* v6 고름 = 그 줄 열쇠(단들[0]) · × = 줄 값 지움, 줄 값 없고 옛 값만 있으면 '' */
      const f = 찾기(b.단들, b.m, b.사, b.반, b.p), 저 = 줄열(b.단들[0], b.m, b.사, b.반);
      if(v){ if(f.새 && f.k !== 저) 쓰기('줄부속', f.k, null); 쓰기('줄부속', 저, v); return; }
      if(f.새 && f.v) 쓰기('줄부속', f.k, null); else if(f.v) 쓰기('줄부속', 저, '');
    }
    function 줄목록(b){   /* v6 드롭 차례 = 사이즈 맞는 그 단품 부속 → 그 단품 부속 → 나머지 */
      const z = b.z, 사 = 두수(b.사), 앞 = [];
      if(z && z.부들 && 사){ const 맞 = z.부들.filter(x => x.규).map(x => [x.부, 사차(사, x.규)]).filter(x => x[1] <= 2).sort((a, c) => a[1] - c[1]); for(const [n] of 맞) if(!앞.includes(n)) 앞.push(n); }
      앞.후 = 앞.length > 1 ? new Set(앞) : new Set();   /* v7 사이즈 맞는 후보 둘 이상 = 주황 */
      for(const n of (z && z.목록) || []) if(!앞.includes(n)) 앞.push(n);
      for(const n of 목록) if(!앞.includes(n)) 앞.push(n);
      return 앞;
    }
    function 쓰기(칸, k, v){
      const 새 = JSON.parse(JSON.stringify(값));
      새[칸] = 새[칸] || {};
      if(v == null) delete 새[칸][k]; else 새[칸][k] = v;
      if(JSON.stringify(새[칸][k] ?? null) === JSON.stringify((값[칸] || {})[k] ?? null)) return;
      값 = 새; 다시();
      const 때 = new Date().toISOString();
      if(o.짝자리 && (칸 === '제분할' || 칸 === '제부속' || 칸 === '줄부속' || 칸 === '줄분할')) fb.setDoc(fb.doc(db, ...o.짝자리, '_전체'), {[칸]:{[k]: v == null ? fb.deleteField() : v}, 고친때:때}, {merge:true})   /* v10 로앤↔이룸 연동 */
        .catch(e => o.띠 && o.띠('다른 쪽(로앤/이룸)에 같이 저장하지 못했습니다 ' + ((e&&(e.code||e.message))||'')));
      fb.setDoc(fb.doc(db, ...o.자리, '_전체'), {[칸]:{[k]: v == null ? fb.deleteField() : v}, 고친때:때}, {merge:true})
        .then(() => o.띠 && o.띠(''), e => o.띠 && o.띠('저장하지 못했습니다 — 새로고침 뒤 다시 해 보십시오 ' + ((e&&(e.code||e.message))||'')));
    }
    function 분할바꾸기(k, 나, p, f){
      if(f){ const 분 = () => 값.줄분할 || {};   /* v11 줄 열쇠 */
        if(나) for(const s of f.사들){ const x = 분찾기(값, f.단들, f.m, [s]); 쓰기('줄분할', x ? x.k : 줄열(f.단들[0], f.m, s), 나); }
        else for(const s of f.사들) for(const c of f.단들){ const kk = 줄열(c, f.m, s); if(분()[kk] != null) 쓰기('줄분할', kk, null); }
      } else 쓰기(분칸, 열(k, p), 나);
      const 부 = 값[부칸] || {};
      if(!나){ if(부[열(k + '\t위', p)] != null) 쓰기(부칸, 열(k + '\t위', p), null); if(부[열(k + '\t아래', p)] != null) 쓰기(부칸, 열(k + '\t아래', p), null); }
    }
    function 닫기(){ if(창){ 창.remove(); 창 = null; } }
    function 열기(b){
      닫기();
      const 줄 = b.dataset.b != null ? 단표.get(b.dataset.b) : null, 줄f = 줄 ? 찾기(줄.단들, 줄.m, 줄.사, 줄.반, 줄.p) : null;   /* v6 */
      const bp = b.dataset.p, k = 줄 ? b.dataset.b : b.dataset.k, 지금 = 줄 ? 줄f.v : 부값(k, bp), z = !줄 && b.dataset.g != null ? 줄표.get(b.dataset.g) : null, 목 = 줄 ? 줄목록(줄) : z && z.목록 ? z.목록 : 목록;
      const d = document.createElement('div'); d.className = 'vpd'; d.dataset.k = k;
      const 후 = 목.후 || new Set();
      d.innerHTML = (지금 ? `<div class="act" data-v="" title="풀기">×</div>` : '') + 목.map(v => { const c = [v===지금 ? 'on' : '', 후.has(v) ? '후' : ''].filter(Boolean).join(' '); return `<div data-v="${글(v)}"${c ? ` class="${c}"` : ''}>${글(v)}</div>`; }).join('');
      document.body.appendChild(d); 창 = d;
      const q = b.getBoundingClientRect(), 끝 = 화면끝(); d.style.maxHeight = Math.max(80, Math.min(360, 끝 - 8)) + 'px';
      const w = d.offsetWidth, h = d.offsetHeight;
      let x = q.right + 10, y = Math.max(4, Math.min(q.top, 끝 - h - 4));   /* 칸 옆 10px(오른쪽, 자리 없으면 왼쪽) */
      if(x + w > innerWidth - 4) x = q.left - 10 - w >= 4 ? q.left - 10 - w : Math.max(4, innerWidth - w - 4);
      d.style.left = x + 'px'; d.style.top = y + 'px';
      d.addEventListener('mousedown', e => e.preventDefault());
      d.addEventListener('click', e => { const it = e.target.closest('[data-v]'); if(!it) return; 닫기(); if(줄) 줄쓰기(줄, it.dataset.v || ''); else 쓰기(부칸, 열(k, bp), it.dataset.v || null); });
    }
    document.addEventListener('click', e => {
      const t = e.target;
      if(창 && !t.closest('.vpd') && !t.closest('.속명')) 닫기();
      const b = t.closest('#속 .속명'); if(b){ if(b.classList.contains('없음')) return; if(창 && 창.dataset.k === (b.dataset.b != null ? b.dataset.b : b.dataset.k)){ 닫기(); return; } 열기(b); return; }
      const pm = t.closest('#속 td.pm');
      if(pm){ const f = 분표.get(pm.dataset.f); if(t.closest('.나눔')) 분할바꾸기(pm.dataset.k, {방식:'반'}, pm.dataset.p, f); else if(t.closest('.합')) 분할바꾸기(pm.dataset.k, null, pm.dataset.p, f); return; }
      const 셋 = t.closest('#속 td.qy .셋');
      if(셋){ const td = 셋.closest('td'); 분할바꾸기(td.dataset.k, {방식: 셋.dataset.w==='위' ? '위3' : '아래3'}, td.dataset.p, 분표.get(td.dataset.f)); }
    });
    document.addEventListener('keydown', e => { if(e.key==='Escape') 닫기(); });
    function 수량고침(input, 저장){
      const td = input.closest('td.qy'), n = +td.dataset.n;
      let v = parseInt(String(input.value).replace(/[^\d]/g,''), 10); if(isNaN(v)) v = 0;
      v = Math.max(0, Math.min(n, v));
      const 남 = td.querySelector(`input.수[data-w="${input.dataset.w==='위'?'아래':'위'}"]`); if(남) 남.value = n - v;
      if(!저장) return;
      input.value = v;
      const 위 = input.dataset.w==='위' ? v : n - v, f = 분표.get(td.dataset.f), 나 = 나뉨(td.dataset.k, td.dataset.p, f);
      if(나 && 위수(나, n) === 위) return;
      input.blur();
      분할바꾸기(td.dataset.k, {방식:'직접', 위, 원:n}, td.dataset.p, f);
    }
    document.addEventListener('input', e => { if(e.target.matches('#속 td.qy input.수')) 수량고침(e.target, false); });
    document.addEventListener('change', e => { if(e.target.matches('#속 td.qy input.수')) 수량고침(e.target, true); });
    document.addEventListener('keydown', e => { if(e.key==='Enter' && e.target.matches('#속 td.qy input.수')){ e.preventDefault(); 수량고침(e.target, true); } });

    return {
      시작(d, f){ db = d; fb = f; 받기듣기(d, f);
        f.onSnapshot(f.doc(d, ...o.자리, '_전체'), s => {
          const x = (s.exists() && s.data()) || {};
          const 새값 = {분할:(x.분할 && typeof x.분할==='object') ? x.분할 : {}, 부속:(x.부속 && typeof x.부속==='object') ? x.부속 : {}, 줄부속:(x.줄부속 && typeof x.줄부속==='object') ? x.줄부속 : {}, 줄자동:(x.줄자동 && typeof x.줄자동==='object') ? x.줄자동 : {}, 제분할:(x.제분할 && typeof x.제분할==='object') ? x.제분할 : {}, 제부속:(x.제부속 && typeof x.제부속==='object') ? x.제부속 : {}, 줄분할:(x.줄분할 && typeof x.줄분할==='object') ? x.줄분할 : {}};   /* v9 · v11 줄분할 */
          if(o.메아리거름 && 정글(새값) === 정글(값)){ 값 = 새값; return; }   /* v8 같은 값 = 다시 안 그림 */
          값 = 새값;
          다시();
        }, () => {}); },
      값: () => 값,
      닫기,
      위수, 나눈이름,
      /* 고치는 품목 칸 — 「분할」 · 나뉘면 위·아래 + 「⋈」 · 칸마다 아래 부속명 드롭 */
      품목칸(m, 덧cls, z, 줄, p){
        const c = ('pm ' + (덧cls || '')).trim(), zz = z && { ...z, 자동:null };   /* v4 나뉜 칸 = 목록만 */
        if(줄 && 줄.단들 && 줄.단들.length){   /* v6 사이즈마다 단추(같은 단품·품목명·사이즈 = 같은 값) */
          const 사들 = (줄.사들 && 줄.사들.length) ? 줄.사들 : [''], 표 = 사들.length > 1, 들 = 반 => 사들.map(s => 줄단추(m, 줄.단들, s, 반, 반 ? zz : z, 표, p)).join('');
          const 피f = 피분(m, p, 줄);
          if(나뉨(m, p, 줄)){ const [위, 아래] = 나눈이름(m);
            return `<td class="${c}" data-k="${글(m)}"${피(p)}${피f}><div class="반 위"><div class="품줄"><span class="pn">${글(위)}</span><button type="button" class="작 합" title="합치기">⋈</button></div>${들('위')}</div><div class="반 아래"><div class="품줄"><span class="pn">${글(아래)}</span></div>${들('아래')}</div></td>`; }
          return `<td class="${c}" data-k="${글(m)}"${피(p)}${피f}><div class="품줄"><span class="pn">${글(m)}</span><button type="button" class="작 나눔">분할</button></div>${들('')}</td>`;
        }
        if(나뉨(m, p)){ const [위, 아래] = 나눈이름(m);
          return `<td class="${c}" data-k="${글(m)}"${피(p)}><div class="반 위"><div class="품줄"><span class="pn">${글(위)}</span><button type="button" class="작 합" title="합치기">⋈</button></div>${단추(m + '\t위', zz, p)}</div><div class="반 아래"><div class="품줄"><span class="pn">${글(아래)}</span></div>${단추(m + '\t아래', zz, p)}</div></td>`; }
        return `<td class="${c}" data-k="${글(m)}"${피(p)}><div class="품줄"><span class="pn">${글(m)}</span><button type="button" class="작 나눔">분할</button></div>${단추(m, z, p)}</td>`;
      },
      /* 고치는 수량 칸 — 나뉘면 위·아래 수(「3」·직접 고침), 아니면 표글(합) */
      수량칸(m, 합, 표글, p, 줄){
        const 나 = 나뉨(m, p, 줄), n = Math.round(합);
        if(!나 || n !== 합) return `<td class="num">${표글 ? 표글(합) : 글(합)}</td>`;
        const 위 = 위수(나, n);
        return `<td class="num qy" data-k="${글(m)}"${피(p)}${피분(m, p, 줄)} data-n="${n}"><div class="반 위"><button type="button" class="작 셋" data-w="위">3</button><input class="수" type="text" inputmode="numeric" data-w="위" value="${위}"></div>`
             + `<div class="반 아래"><button type="button" class="작 셋" data-w="아래">3</button><input class="수" type="text" inputmode="numeric" data-w="아래" value="${n-위}"></div></td>`;
      },
      /* 보기만 하는 품목 칸(월별 명세) — 고른 부속명 또는 나눈이름 */
      월품목칸(m, z, 줄, p){
        const 나 = 나뉨(m, p, 줄);
        if(줄 && 줄.단들 && 줄.단들.length){   /* v6 줄 값(파랑) → 옛 공유 값(회색) → 자동(회색) */
          const 칸 = (f, 이름, 말) => f.새 && f.v ? `<span class="속손">${글(f.v)}</span>` : f.v ? `<span class="속자동" title="${글(f.자 ? '자동 — ' + f.말 : '품목명 ' + m + ' 공유 값')}">${글(f.v)}</span>` : 글(이름);
          if(나){ const [위, 아래] = 나눈이름(m), a = 찾기(줄.단들, m, 줄.사, '위', p), b = 찾기(줄.단들, m, 줄.사, '아래', p);
            return `<td title="${글('품목명 ' + m + ' — 누계에서 나눔')}"><div class="반 위">${칸(a, 위)}</div><div class="반 아래">${칸(b, 아래)}</div></td>`; }
          const f = 찾기(줄.단들, m, 줄.사, '', p);
          if(f.새 && f.v) return `<td class="속손" title="${글('입력폼 부속명 ' + f.v)}">${글(f.v)}</td>`;
          if(f.v) return `<td class="속자동" title="${글(f.자 ? '자동 — ' + f.말 : '품목명 ' + m + ' 공유 값')}">${글(f.v)}</td>`;
          if(z && z.자동) return `<td class="속자동" title="${글('품목명 ' + m + ' → 자동 — ' + (z.말 || ''))}">${글(z.자동)}</td>`;
          return `<td>${글(m)}</td>`;
        }
        if(나){ const [위, 아래] = 나눈이름(m), a = 부값(m + '\t위', p), b = 부값(m + '\t아래', p);
          return `<td title="${글('품목명 ' + m + ' — 누계에서 나눔')}"><div class="반 위">${글(a || 위)}</div><div class="반 아래">${글(b || 아래)}</div></td>`; }
        const v = 부값(m, p);
        if(!v && z && z.자동) return `<td class="속자동" title="${글('품목명 ' + m + ' → 자동 — ' + (z.말 || ''))}">${글(z.자동)}</td>`;   /* v4 */
        return v ? `<td title="${글('품목명 ' + m + ' → 입력폼 부속명')}">${글(v)}</td>` : `<td>${글(m)}</td>`;
      },
      /* 나뉜 품목이면 [위, 아래] 수(n 정수일 때), 아니면 null */
      나눈수(m, n, p, 줄){ const 나 = 나뉨(m, p, 줄); if(!나 || n == null || !Number.isInteger(n) || n <= 0) return null; const 위 = 위수(나, n); return [위, n - 위]; },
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
      const 번제 = new Map(), 명제 = new Map(), 아래 = new Map(), 소아래 = new Map(), 모든 = new Set();
      for(const r of 줄) if(트(r, '품목자산분류') === '제품'){ const b = 트(r, '품번'), n = 트(r, '품명'); if(!b) continue; 번제.set(b, n); (명제.get(n) || 명제.set(n, []).get(n)).push(b); }
      for(const r of 줄){ if(트(r, '품목자산분류') !== '반제품' || !트(r, '품번')) continue;   /* 확정 = 품번 있음 */
        const 부 = 꼬리(트(r, '품명')); if(!부) continue; 모든.add(부);
        const m = 트(r, '모품목(상위 품번)'); const x = { 부, 규:두수(트(r, '규격')), 규글:트(r, '규격') }, l = m.toLowerCase(); (아래.get(m) || 아래.set(m, []).get(m)).push(x); (소아래.get(l) || 소아래.set(l, []).get(l)).push(x); }
      테 = { 번제, 명제, 아래, 소아래, 모든:[...모든].sort((a,b) => a.localeCompare(b, 'ko')) };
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
    return { 듣기, 셈, 부속:c => 테 && 테.소아래.get(String(c).toLowerCase()), 비움(사도, 제품들){ if(제품들 && !사도){ const 앞 = new Set(제품들); for(const k of [...표.keys()]) if(앞.has(k.slice(0, k.indexOf('\t')))) 표.delete(k); return; } 표.clear(); if(사도) 사표 = null; }, 읽음:() => !!테 };   /* v8 제품들 = 그 제품만 */
  }
  window.부속통일 = { 만들기, 위수, 나눈이름, 자동만들기, 사정, 줄찾기, 줄열, 분찾기, 단품셈 };
})();
