/* v2.260.0 사장님 「입력폼에 자료를 넣는 규칙(검사, 문서 모양 등)을 특정한 곳에 두고 공유하면 되잖아」 — 숨은 창 없앰: 입력폼 코드 한 벌 ../영림원외주입력/입력폼.js 를 이 쪽에 머리없이(window.입력폼머리없음) 불러 받기 상자 자료만 읽고 셈 → writeBatch · 끝나면 등록대기셈.끝() = 지켜보기 끔.
   v2.259.0 사장님(분배 방 전달) 「등록저장을 누르면 입력폼까지 가는 데 너무 오래 걸린다」 — 숨은 창을 메뉴마다 열어 받기 상자 단추를 누르던 것(창 18번 · 0.5초 들여다보기 · 2초마다 컬렉션 11개 조회)을 버리고
   숨은 창 한 번(#items) → 입력폼 window.등록대기셈(받기 상자 「등록대기」 와 같은 셈·문서) 으로 메뉴 차례대로 셈 · writeBatch 묶음(500 나눔)으로 바로 씀 · 묶음마다 새 문서 id 를 바로 기록.만든 에 씀 · 상태 = documentId in 묶어 읽기. 단추 표시·해제·기록 꼴 그대로.
   숨은 창이 한 번 남은 까닭 = 받기 상자 규칙(yinPlan·mixPlan·iwInPlan·bdDocs)이 입력폼 1만 줄 코드·자료에 엮여 있어 따로 떼면 두 벌이 됨 — 입력폼 코드를 그대로 불러 씀.
   영림원품목등록 등록저장 — v2.224.0 분배 방(사장님 「등록저장 버튼또한 별개로 작동」 · 「입력폼으로 자료가 가는 상황은 절대로 분리」): 화면 「기존 / 조혼」마다 따로 —
   기록 = _등록저장(기존, 전 그대로) · _등록저장_조혼 · 보내기 = 보내기다쓰기(흐) · 입력폼 받기 상자 = data-흐 가 같은 것만 누름(창고·워크센터등록 = 공통) · 해제 = 그 흐름 기록의 문서만, 다른 흐름 기록이 살아 있으면 공통(창고·워크센터·분류·부서)은 안 지움
   v2.223.0 등록 버튼 막음 권한 · v2.217.0 완료 기록 = 만든 문서 모두 입력폼 완료면 「끝남」 으로 닫음 · 영림원품목등록.html · 영림원품목등록_등록중.html 같이 씀(v2.199.0). 폼결과.js 뒤에 부름. */
폼결과.듣기(() => { try{ 공통확인(); }catch(e){} try{ 모두보내기(); 등록잠금갱신(); }catch(e){} });
/* v2.195.0 분배 방(사장님 「영림원품목등록 흐름 제일 끝에 등록저장 버튼을 만들어, 누르면 입력폼과의 문제점을 한번 확인하고 흐름대로 입력폼 해당에 대기저장 버튼 누른 저장 상태가 되게 해 줘. 이렇게 입력폼에 대기 저장이 완료되면 입력폼저장완료로 바뀌고, 다시 누르면 입력폼 해당 저장 전체 해제 — 단 입력폼 쪽에서 어느 흐름 하나라도 입력이 시작되면 버튼은 비활성」)
   흐름 줄 끝 #등록저장. 누름 = ① 흐름 단추 확인필요 있으면 그 탭으로(저장 안 함) ② 숨은 창에 입력폼을 메뉴마다 열어 「영림원품목등록」 받기 상자 「못 넘길」(앞 단계 「먼저 등록하세요」 뺌) 있으면 그 흐름 탭으로(저장 안 함)
   ③ 흐름 차례(품목(+새 분류) → 자재(재공품) → BOM → 품목별공정흐름 → 소요자재 → 워크센터 → 외주계약)로 그 상자 「등록대기」 단추를 그대로 누름(입력폼 저장 길 그대로 · 새로 짓지 않음) · 누르기 전후 erp_* bd.출처 「영림원품목등록」 문서 id 를 견줘 새로 생긴 것만 기록
   기록 = 공개 발주역입력_영림원품목등록/_등록저장 {상태 저장중·완료·중단, 만든:{컬렉션:[id]}} · 완료 = 「입력폼저장완료」 → 다시 누름 = 기록한 문서만 지움(모두 대기일 때) · 하나라도 진행중·완료·오류 = 막힘 · 로그인 없음 = 막힘 */
(function(){
  const 기록자리 = 흐 => ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록', 흐 === '조혼' ? '_등록저장_조혼' : '_등록저장'];
  const 흐름들 = ['기존', '조혼'], 공통컬 = ['warehouses','workcenters','classes','depts'], 공통메뉴 = ['warehouses','workcenters'];
  const 보 = () => 보기흐름, 다른 = 흐 => 흐 === '조혼' ? '기존' : '조혼';
  const 메뉴 = [['본사창고관리','warehouses'],['본사창고관리','workcenters'],['품목등록업로드','items'],['자재등록(재공품)','materials'],['BOM등록업로드','boms'],['품목별공정흐름유형등록','itemflows'],['제품별공정별소요자재등록','itemmats'],['제품별공정별워크센터등록','itemwcs'],['외주계약등록','contracts']];
  const 컬 = ['warehouses','workcenters','classes','depts','items','materials','boms','itemflows','itemmats','itemwcs','contracts'];
  const 기록 = { 기존:null, 조혼:null }, 상태 = { 기존:{}, 조혼:{} };
  let 도는중 = '', 도는흐 = '기존', F = null, fs = null, 상태틀 = 0, 폼앱 = null;
  window.등록저장도는 = () => !!도는중;
  /* v2.223.0 분배 방(사장님 「권한에 「등록 버튼 막음」을 새로 만들어 주세요 … 입력폼 「등록대기」 단추와 영림원품목등록 「등록저장」 단추만 회색으로 막혀요」) — 입력폼 erp_staff/{uid}.regBlock === true = 이 단추 막음(마우스 까닭) */
  let 막음권한 = false, 권한uid = '', 권한끄기 = null;
  async function 권한읽기(){ try{ await 폼(); const A = await import('https://www.gstatic.com/firebasejs/11.2.0/firebase-auth.js'); const u = A.getAuth(폼앱).currentUser, id = u && !u.isAnonymous ? u.uid : '';
      if(id === 권한uid) return; 권한uid = id; if(권한끄기){ 권한끄기(); 권한끄기 = null; } 막음권한 = false;
      if(id) 권한끄기 = F.onSnapshot(F.doc(fs, 'erp_staff', id), d => { 막음권한 = !!(d.exists() && d.data().regBlock === true); window.등록저장칠(); }, () => {}); }catch(e){} }
  const 잠 = ms => new Promise(r => setTimeout(r, ms));
  async function 폼(){ if(fs) return; const V = 'https://www.gstatic.com/firebasejs/11.2.0/'; const [A, M] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-firestore.js')]);
    const app = A.getApps().find(a => a.name === 'erp-input'); if(!app) throw new Error('입력폼 로그인 없음'); 폼앱 = app; F = M; fs = M.getFirestore(app); }
  /* v2.248.2 사장님 「기존 다시 등록저장」 뒤 — 12-09 01:43 품목 39 · 01:45 재공품 64 가 입력폼 대기로 생겼는데 기존 기록은 「저장중 · 만든 {}」(01:43:27 · 01:50:21 새로 씀)라
     단추가 「등록저장」 으로 남고 잠금·해제·폼남은 이 그 문서를 모름. 새로 저장할 때 = 입력폼에 이미 있는 이 출처 대기 문서(다른 흐름 기록 것 빼고)를 만든에 넣고 시작 → 단추 「저장 중단」(이어서·해제) · 다시 넣지 않음(받기 상자 넘길 = 문서 없는 줄만) */
  async function 남은대기(흐){ await 폼(); const 남 = (기록[다른(흐)] || {}).만든 || {}, o = {};
    for(const c of 컬){ const q = await F.getDocs(F.query(F.collection(fs, 'erp_' + c), F.where('bd.출처', '==', '영림원품목등록'), F.where('status', '==', '대기')));
      const ids = q.docs.map(d => d.id).filter(id => !(남[c] || []).includes(id)); if(ids.length) o[c] = ids; } return o; }
  const 만든수 = 흐 => 기록[흐] && 기록[흐].만든 ? Object.values(기록[흐].만든).reduce((a, x) => a + (x || []).length, 0) : 0;
  let 로그인읽음 = false;   /* v2.217.2 기록이 로그인보다 먼저 오면 상태를 안 읽던 것 — 로그인 뒤 한 번 읽음 */
  async function 상태갱신(){ if(!흐름들.some(h => 기록[h] && 기록[h].만든) || !window.폼로그인) return; 로그인읽음 = true; try{ await 폼();
      for(const 흐 of 흐름들){ if(!기록[흐] || !기록[흐].만든) continue; const n = {};
        for(const [c, ids] of Object.entries(기록[흐].만든)) for(let i = 0; i < (ids || []).length; i += 30){ const 묶 = ids.slice(i, i + 30), 읽 = {};   /* v2.259.0 하나씩 읽기 → 30개씩 묶어 읽기 */
          (await F.getDocs(F.query(F.collection(fs, 'erp_' + c), F.where(F.documentId(), 'in', 묶)))).docs.forEach(d => { 읽[d.id] = d.data(); });
          묶.forEach(id => { const x = 읽[id]; n[c + '/' + id] = x ? (x.__part ? '조각' : (x.status || '대기')) : '없음'; }); }
        상태[흐] = n; await 끝닫기(흐, n); } }catch(e){ console.warn('등록저장 상태', e); } window.등록저장칠(); }
  /* v2.217.0 분배 방(사장님 「입력폼저장완료 단추가 다음 제품을 위해 다시 등록저장으로 돌아오게」) — 완료 기록의 만든 문서가 모두 입력폼 「완료」(조각 = 머리 따름 · 없음 = 지워진 문서, 막지 않음 — 되돌릴 것이 없음)면 기록을 「끝남」 으로 닫음(만든 = {}) → 단추 「등록저장」
     하나라도 대기·진행중·오류·수정대기 = 그대로 잠금 · 쓰기 직전 기록 문서를 다시 읽어 같은 기록(때)일 때만 씀 */
  async function 끝닫기(흐, n){ if(!기록[흐] || 기록[흐].상태 !== '완료' || !만든수(흐)) return; const 값 = Object.values(n).filter(v => v !== '조각');
    if(!값.length || 값.some(v => v !== '완료' && v !== '없음')) return;
    const { doc, getDoc } = window.fbRead, d = await getDoc(doc(window.db, ...기록자리(흐))), 지금 = d.exists() ? d.data() : null;
    if(!지금 || 지금.상태 !== '완료' || 지금.때 !== 기록[흐].때) return;
    const 새 = { 상태:'끝남', 때:new Date().toISOString(), 만든:{}, 지난:{ 때:기록[흐].때, 완료:값.filter(v => v === '완료').length, 없음:값.filter(v => v === '없음').length } };
    await 기록쓰기(흐, 새); 기록[흐] = 새; 상태[흐] = {}; }
  const 상태예약 = () => { clearTimeout(상태틀); 상태틀 = setTimeout(상태갱신, 1000); };
  /* v2.248.0 사장님 「기존 다시 등록저장 되게」 — 완료 기록인데 만든 문서를 다 읽었고 모두 완료·없음(입력폼에서 지워짐)이면 기록 문서가 「끝남」 으로 안 바뀌었어도(쓰기 못 함·아직 안 씀) 닫힌 것으로 봄 → 단추 「등록저장」 · 누르면 새로 저장(해제 아님) */
  const 닫힌 = 흐 => { const 록 = 기록[흐], n = 상태[흐] || {}; if(!록 || 록.상태 !== '완료' || !만든수(흐) || Object.keys(n).length < 만든수(흐)) return false;
    const 값 = Object.values(n).filter(v => v !== '조각'); return !!값.length && 값.every(v => v === '완료' || v === '없음'); };
  const 보내기못 = { 기존:'', 조혼:'' };   /* v2.199.0 등록저장 때 보내기 셈·쓰기 못 함 */
  window.등록저장칠 = function(){ const b = document.getElementById('등록저장'); if(!b) return; b.classList.remove('저장완료', '중단', '막힘');
    document.querySelectorAll('#흐름전환 .chip').forEach(x => { x.disabled = !!도는중; });
    if(도는중){ b.disabled = true; b.textContent = 도는중; b.title = ''; return; }
    if(!window.폼로그인){ b.disabled = true; b.textContent = '등록저장'; b.title = '입력폼 로그인 필요'; return; }
    권한읽기(); if(막음권한){ b.disabled = true; b.textContent = '등록저장'; b.title = '등록 버튼 막음 권한'; return; }
    const 흐 = 보(), 록 = 기록[흐];
    if(!로그인읽음 && 흐름들.some(h => 기록[h] && 기록[h].만든)) 상태예약();
    const n = 만든수(흐);
    if(!록 || !n || 닫힌(흐)){ const 새 = window.등록새로막힘 ? 등록새로막힘() : '';   /* v2.199.0 계산 끝나기 전 = 막힘 · 등록중 쪽 입력폼 변동 = 빨강 */
      if(!(window.등록계산끝 && 등록계산끝())){ b.disabled = true; b.textContent = '등록저장'; b.title = (window.등록못읽음 && 등록못읽음()) || '계산 중'; return; }
      if(새){ b.disabled = true; b.textContent = '등록저장'; b.title = 새; b.classList.add('막힘'); return; }
      if(보내기못[흐]){ b.disabled = false; b.textContent = '등록저장'; b.title = '보내기 못 함 — ' + 보내기못[흐]; b.classList.add('중단'); return; }
      b.disabled = false; b.textContent = '등록저장'; b.title = 닫힌(흐) ? '지난 등록저장 문서 입력폼에 대기 없음(완료·지워짐)' : (록 && 록.까닭 ? 록.까닭 : ''); if(록 && 록.상태 === '중단' && 록.까닭) b.classList.add('중단'); return; }
    const 값 = Object.values(상태[흐]), 시작 = 값.filter(v => ['진행중', '완료', '오류', '수정대기'].includes(v));
    b.textContent = 록.상태 === '완료' ? '입력폼저장완료' : '저장 중단'; b.classList.add(록.상태 === '완료' ? '저장완료' : '중단');
    if(시작.length){ b.disabled = true; b.title = '입력폼 입력 시작 — ' + [...new Set(시작)].map(t => t + ' ' + 시작.filter(x => x === t).length).join(' · '); return; }
    b.disabled = false; b.title = '입력폼 대기 ' + 값.filter(v => v === '대기').length + '건 — ' + (록.상태 === '완료' ? '누르면 해제' : '누르면 이어서 저장 또는 해제') + (록.까닭 ? ' · ' + 록.까닭 : ''); };
  function 기록쓰기(흐, o){ const { doc, setDoc } = window.fbRead; return setDoc(doc(window.db, ...기록자리(흐)), o); }
  async function 엔진(){ const t0 = Date.now();   /* v2.260.0 사장님 「입력폼에 자료를 넣는 규칙(검사, 문서 모양 등)을 특정한 곳에 두고 공유하면 되잖아」 — 숨은 창 없음 · 입력폼 코드 한 벌(../영림원외주입력/입력폼.js)을 이 쪽에 머리없이 불러 입력폼 로그인('erp-input')으로 받기 상자 자료만 읽고 셈 → writeBatch */
    const 알림 = (y, ms) => { const 글 = '입력폼 자료 읽는 중 ' + Math.round(ms / 1000) + '초 — ' + y; 중계(글, '못'); const b = document.getElementById('등록저장'); if(b) b.title = 글; };
    if(!window.등록대기셈){ window.입력폼머리없음 = true;
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../영림원외주입력/입력폼.js?v=568'; s.onload = ok; s.onerror = () => no(new Error('입력폼.js 못 읽음')); document.head.appendChild(s); }); }
    if(!window.등록대기셈 || !window.등록대기셈.끝) throw new Error('입력폼.js 판 다름 — 새로고침');
    await window.등록대기셈.준비(60000, (y, ms) => { if(ms > 2000) 알림(y, ms); }); return window.등록대기셈; }
  function 막음(u, 왜){ const b = document.querySelector('#고름 .흐름줄 .chip[data-u="' + CSS.escape(u) + '"]:not([data-t])'); if(b){ b.classList.add('저장막힌'); b.title = 왜; } try{ 시트고름(u); }catch(e){} }
  /* v2.212.0 분배 방(사장님 「입력폼에 전송되는 상황을 중계하면서 오류가 없는지 등록저장 버튼 쪽에서 확인되어야 할 것 같은데. 화면은 새로고침한 적 없고 버튼은 저장중이라고 떠」)
     까닭(12-01 11:01Z): 품목 57·분류 2 는 저장됐으나 저장 뒤 받기 상자가 다시 셈해 넘길 0 → 「등록대기」 단추가 막힌 채라 「메시지 바뀜 + 단추 켜짐」 끝 판정이 5분 내내 안 맞음 → 중단(입력폼 저장 대답 없음).
     고침: 끝 = 받기 상자 메시지가 새 글(「n건 등록대기」 또는 오류 bad)로 바뀜 · 단추 상태 안 봄 · 2초마다 입력폼 문서를 읽어 새로 생긴 id 를 바로 기록.만든 에 씀(중간에 멈춰도 해제·이어하기) ·
     중계 = window.등록중계 {글, 색, t} → 등록저장 아래 표시(폼남은칠) · 단계마다 「n/7 메뉴 · 넘김 n」 · 결과 마우스 · 오류·멈춤 빨강 · 중단 기록에 누름 = 이어서(넘길 0 단계 건너뜀) 또는 해제(확인창 둘) */
  const 짧 = { 'warehouses':'창고', 'workcenters':'워크센터등록', 'items':'품목', 'materials':'재공품', 'boms':'BOM', 'itemflows':'공정흐름', 'itemmats':'소요자재', 'itemwcs':'워크센터', 'contracts':'외주계약' };
  let 중계줄 = [];
  function 중계(글, 색, 더){ window.등록중계 = { 흐:도는흐, 글, 색, t:중계줄.concat(더 ? [더] : []).join('\n') }; try{ if(window.폼남은칠) 폼남은칠(); }catch(e){} }
  async function 만든더함(흐, m){ let n = 0; const 록 = 기록[흐], 남 = (기록[다른(흐)] || {}).만든 || {};   /* v2.259.0 묶음 쓰기가 돌려준 새 id 를 바로 기록 */
    for(const [c, ids] of Object.entries(m || {})){ const 새 = ids.filter(id => !((록.만든 || {})[c] || []).includes(id) && !(남[c] || []).includes(id)); if(새.length){ 록.만든 = 록.만든 || {}; 록.만든[c] = (록.만든[c] || []).concat(새); n += 새.length; } }
    if(n) await 기록쓰기(흐, 록); return n; }
  /* v2.213.0 분배 방(사장님 「워크센터 새로 생긴 건 신규등록되게 입력폼과 상호 조정해 줄 수 있나」 → 「자동으로 만들어줘」) — 차례 맨 앞 = 3 창고등록(warehouses) → 4 워크센터등록(workcenters) 받기 상자(본사창고관리 보내기 v2.69·v2.148) · 넘길 0 = 건너뜀 · 못 넘길 = 그 단계 중단(막음 = 본사창고관리 탭) · 만든·해제·이어서 = 두 컬렉션 포함 */
  async function 저장(흐, 이어){ if(흐 !== 보()) return; 도는흐 = 흐;
    if(window.완료다넣기){ 도는중 = '셈'; 등록저장칠(); try{ await 완료다넣기(); }finally{ 도는중 = ''; 등록저장칠(); } }   /* v2.225.0 열 때 뺀 완료 제품을 넣고 전과 같이 확인·저장 */
    document.querySelectorAll('#고름 .흐름줄 .chip.저장막힌').forEach(b => b.classList.remove('저장막힌'));
    for(const [u] of 메뉴){ const b = document.querySelector('#고름 .흐름줄 .chip[data-u="' + CSS.escape(u) + '"]:not([data-t])'), 표 = b && b.querySelector('.흐름표');
      if(표 && 표.classList.contains('bad') && !표.classList.contains('주황') && !표.classList.contains('노랑')){ 막음(u, '등록저장 막음 — ' + 표.textContent); return; } }   /* 빨강만(주황·노랑 = 그대로 넘길 수 있음) */
    if(window.작업쪽){ 도는중 = '확인 중'; 등록저장칠(); let 다 = false;   /* v2.199.0 분배 방 「등록저장 직전엔 입력폼 상태를 한 번 새로 받아 비교 — 다르면 빨강으로 막고 새로고침 필요」 */
      try{ 다 = await 폼새로다름(); }catch(e){ 다 = true; 새로필요 = '입력폼 못 읽음'; } 도는중 = ''; 등록저장칠(); if(다) return; }
    if(!단품업체){ 막음('품목등록업로드', '등록저장 막음 — 업체별 단품명 못 읽음'); return; }   /* v2.298.0 단품명 매칭을 모르면 보내지 않음 */
    if(!(window.등록계산끝 && 등록계산끝())) return;
    if(!이어 && !confirm('입력폼 등록대기로 저장하겠습니까?')) return;
    중계줄 = []; 도는중 = '보내기 셈'; 등록저장칠(); 보내기못[흐] = ''; 중계('보내기', '못');
    try{
      { const 못 = await 보내기다쓰기(흐); if(못.length){ 보내기못[흐] = 못.join(' · '); 중계('보내기 못 함', 'bad', 보내기못[흐]); return; } }   /* v2.199.0 보내기 = 이때 셈해 씀(입력마다 안 씀) — 입력폼 받기 상자는 이것을 읽음 */
      도는중 = '확인 중'; 등록저장칠(); 중계('입력폼 자료 읽는 중', '못');
      const E = await 엔진(), 셈 = k => { const y = E.셈(k, 흐); if(!y || !y.셈) throw new Error('입력폼 ' + k + ' 받기 상자 못 읽음'); return y; };
      for(const [u, k] of 메뉴){ const i = 메뉴.findIndex(m => m[1] === k) + 1; 중계('확인 ' + i + '/' + 메뉴.length + ' ' + 짧[k], '못');
        const y = 셈(k); if(!y.못 && y.넘 && y.막) throw new Error(짧[k] + ' — ' + y.막); if(y.못){ 중계(짧[k] + ' 못 넘길 ' + y.못, 'bad', 짧[k] + ' 못 넘길 ' + y.못); 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + y.못); return; } }
      const 록 = 기록[흐] = { 상태:'저장중', 때:new Date().toISOString(), 만든:이어 && 기록[흐] && 기록[흐].만든 ? 기록[흐].만든 : await 남은대기(흐) }; await 기록쓰기(흐, 록);
      for(const [u, k] of 메뉴){ const i = 메뉴.findIndex(m => m[1] === k) + 1; 도는중 = '저장 중 ' + i + '/' + 메뉴.length; 등록저장칠(); 중계(i + '/' + 메뉴.length + ' ' + 짧[k], '주황');
        const y = 셈(k); if(y.못){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = u + ' 못 넘길 ' + y.못; await 기록쓰기(흐, 기록[흐]); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' 못 넘길 ' + y.못, 'bad', 기록[흐].까닭); 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + y.못); return; }
        if(!y.넘){ 중계줄.push(짧[k] + ' 넘김 0'); continue; }
        중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' · ' + y.넘, '주황'); let 생김 = 0, r = null;
        try{ r = await E.쓰기(k, 흐, async m => { 생김 += await 만든더함(흐, m); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' · ' + y.넘 + (생김 ? ' · 생김 ' + 생김 : ''), '주황'); }); }
        catch(e){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = u + ' — ' + String(e.message || e).slice(0, 200); await 기록쓰기(흐, 기록[흐]); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' 중단', 'bad', 기록[흐].까닭 + ' · 생김 ' + 생김); 막음(u, '등록저장 중단 — ' + 기록[흐].까닭); return; }
        if(r.못){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = u + ' 못 넘길 ' + r.못; await 기록쓰기(흐, 기록[흐]); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' 못 넘길 ' + r.못, 'bad', 기록[흐].까닭); 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + r.못); return; }
        중계줄.push(짧[k] + ' 넘김 ' + y.넘 + ' · 생김 ' + 생김 + ' · ' + r.n + '건 등록대기'); await 기록쓰기(흐, 기록[흐]); }
      기록[흐].상태 = '완료'; delete 기록[흐].까닭; await 기록쓰기(흐, 기록[흐]); 중계(메뉴.length + '/' + 메뉴.length + ' 완료', 'ok');
    }catch(e){ console.warn('등록저장', e); 중계('중단', 'bad', String(e.message || e).slice(0, 200)); if(기록[흐]){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = String(e.message || e).slice(0, 200); try{ await 기록쓰기(흐, 기록[흐]); }catch(x){} } }
    finally{ 도는중 = ''; try{ if(window.등록대기셈 && window.등록대기셈.끝) window.등록대기셈.끝(); }catch(e){} await 상태갱신(); 등록저장칠(); } }
  async function 해제(흐){ if(!confirm('입력폼 등록대기 ' + 만든수(흐) + '건을 지우겠습니까?')) return; 도는중 = '해제 중'; 도는흐 = 흐; 등록저장칠(); window.등록중계 = null;
    try{ await 폼(); await 상태갱신(); if(Object.values(상태[흐]).some(v => ['진행중', '완료', '오류', '수정대기'].includes(v))) return;
      const 남산 = 만든수(다른(흐)) > 0;   /* v2.224.0 다른 흐름 기록이 살아 있으면 두 흐름이 같이 쓰는 문서는 남김 */
      for(const [c, ids] of Object.entries(기록[흐].만든 || {})){ if(남산 && 공통컬.includes(c)) continue; for(const id of (ids || [])) await F.deleteDoc(F.doc(fs, 'erp_' + c, id)); }
      기록[흐] = { 상태:'해제', 때:new Date().toISOString(), 만든:{} }; await 기록쓰기(흐, 기록[흐]);
    }catch(e){ console.warn('등록저장 해제', e); } finally{ 도는중 = ''; await 상태갱신(); 등록저장칠(); } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#등록저장'); if(!b || b.disabled) return; e.stopPropagation();
    const 흐 = 보();
    if(닫힌(흐)){ 저장(흐); return; }
    if(만든수(흐) && 기록[흐].상태 !== '완료'){ if(confirm('이어서 입력폼 등록대기로 저장하겠습니까?')) 저장(흐, true); else 해제(흐); return; }   /* v2.212.0 중단·저장중 기록 = 이어서(넘길 0 단계 건너뜀) 또는 해제 */
    if(만든수(흐)) 해제(흐); else 저장(흐); }, true);
  function 시작(){ if(!window.fbRead || !window.db){ setTimeout(시작, 500); return; } const { doc, onSnapshot } = window.fbRead;
    for(const 흐 of 흐름들) onSnapshot(doc(window.db, ...기록자리(흐)), d => { 기록[흐] = d.exists() ? d.data() : null; 상태갱신(); 등록저장칠(); }, () => {}); }
  시작(); if(window.폼결과 && 폼결과.듣기) 폼결과.듣기(() => { 상태예약(); 등록저장칠(); });
  /* v2.315.0 사장님(분배 방 전달) 「단가표에서 등록하게 해주세요」 — 보드매입현황 단가표 줄 「등록저장」 이 숨은 등록중 창에서 부름: 위 저장(흐)과 같은 차례·셈·문서(보내기다쓰기 → 입력폼 등록대기셈) ·
     다른 점 = 넘기는 줄 = 그 줄 공통부속 품번들만(등록대기셈.줄만) · 창고·워크센터등록(공통) 단계 없음 · 기록(_등록저장) 안 씀(상태 = 입력폼 문서) · 시험 = 쓰지 않고 넘길 문서만 돌려줌 */
  async function 한줄(번, 시험){ const 흐 = '기존';
    if(도는중) throw new Error('등록저장 도는 중 — ' + 도는중);
    if(!window.폼로그인) throw new Error('입력폼 로그인 필요');
    await 권한읽기(); if(막음권한) throw new Error('등록 버튼 막음 권한');
    if(기록[흐] && 만든수(흐) && 기록[흐].상태 !== '완료') throw new Error('영림원품목등록 등록저장 ' + 기록[흐].상태 + ' 기록 있음');
    if(!단품업체) throw new Error('업체별 단품명 못 읽음');
    도는중 = '단가표 ' + 번; 도는흐 = 흐; 등록저장칠(); let E = null;
    try{
      const 범 = await window.단가줄준비(번);
      { const 코 = new Set(범.코드), 글 = c => String(c && typeof c === 'object' ? c.v ?? '' : c ?? '').trim(), 빨 = [];   /* 그 줄 품번이 든 행에 꼭(빨강) 칸 = 보내기에서 빠지므로 막음 */
        const 봄 = (u, rows) => { for(const r of rows || []){ const 칸들 = Array.isArray(r) ? r : (r && r.v) || []; if(!칸들.some(c => 코.has(글(c)))) continue;
          if((Array.isArray(r) && r.some(c => c && typeof c === 'object' && c.꼭)) || (r && r.꼭 && r.꼭.size)){ 빨.push(u); return; } } };
        try{ const t0 = 시트들.find(x => x.이름 === BOM시트); if(t0) 봄('BOM등록업로드', BOM줄짜기(t0.칸 || [])); }catch(e){}
        for(const [u] of 메뉴){ const d = 계산시트[u]; if(!d || !d.짜) continue; let 짠 = null; try{ 짠 = d.짜(); }catch(e){} if(짠) for(const rows of Object.values(짠)) 봄(u, rows); }
        if(빨.length) throw new Error('빨강 칸 — ' + [...new Set(빨)].join(' · ')); }
      if(!시험){ const 못 = await 보내기다쓰기(흐); if(못.length) throw new Error('보내기 못 함 — ' + 못.join(' · ')); }
      E = await 엔진(); E.줄만(범.코드);
      const 메 = 메뉴.filter(m => !공통메뉴.includes(m[1])), 셈 = k => { const y = E.셈(k, 흐); if(!y || !y.셈) throw new Error('입력폼 ' + k + ' 받기 상자 못 읽음'); return y; };
      for(const [u, k] of 메){ const y = 셈(k); if(y.못) throw new Error(짧[k] + ' 못 넘길 ' + y.못); if(y.넘 && y.막) throw new Error(짧[k] + ' — ' + y.막); }
      if(시험) return { 범, 문서:Object.fromEntries(메.map(([u, k]) => [k, E.문서(k, 흐) || []])) };
      const 결과 = [];
      for(const [u, k] of 메){ const y = 셈(k); if(!y.넘){ 결과.push(짧[k] + ' 0'); continue; } 도는중 = '단가표 ' + 번 + ' ' + 짧[k]; 등록저장칠();
        const r = await E.쓰기(k, 흐); if(r.못) throw new Error(짧[k] + ' 못 넘길 ' + r.못); 결과.push(짧[k] + ' ' + r.n); }
      return { 범, 결과 };
    }finally{ try{ if(E) E.줄만(null); }catch(e){} try{ if(E && E.끝) E.끝(); }catch(e){} try{ window.단가줄끝(); }catch(e){} 도는중 = ''; 등록저장칠(); } }
  window.__등록저장 = { 한줄, 엔진, get 기록(){ return 기록[보()]; }, set 기록(v){ 기록[보()] = v; }, get 상태(){ return 상태[보()]; }, set 상태(v){ 상태[보()] = v; }, 저장, 해제,
    get 만든모두(){ const o = {}; for(const h of 흐름들) for(const [c, ids] of Object.entries((기록[h] || {}).만든 || {})) o[c] = (o[c] || []).concat(ids || []); return o; } };
})();
