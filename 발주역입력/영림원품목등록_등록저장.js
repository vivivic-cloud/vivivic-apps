/* v2.398.0 사장님(12-27) 「입력진행중 품목들 품목등록업로드에서 접히고 새로운 품목들등록저장시 같이 입력폼으로 들어가지 않도록」 — 입력이 시작된 묶음(만든 문서) = 기록.앞 으로 옮겨 두고 새 제품만 새 묶음으로 저장.
   앞 문서는 안 고침·안 지움(해제 = 새 묶음만) · 앞이 다 완료되면 저절로 풀림 · 셈 = 영림원품목등록.js 지킴표 · 입력폼.js RCV_KEEP.
   v2.381.0 사장님(12-25) 저장·통신 문제 1~5번 「확인」 — 해제 = 지우는 순간 상태 다시 봄 · 멈추면 까닭 알림.
   v2.374.0 사장님(12-23) 「보내기 단계가 뭐야」 → 「지금 확인해」 — 보내기 17초 = 보내기 9가지가 셈할 때마다 흐름 셈(표 전체를 흐름별로 6번 다시 셈)을 되풀이 → 보내기다쓰기 동안 한 번(흐름번메모) · 보내기 안 걸린 초를 「걸린」 에 붙임.
   v2.373.0 사장님(12-23) 「영림원품목등록 여전히 느리다 정말 이럴필요가 있나 싶어」 — 등록저장이 도는 동안 화면 다시 셈(입력폼 결과 듣기 · 기록 듣기 상태 읽기 · 등록잠금갱신 · 흐름 단추)을 미루고 끝나면 한 번 · 입력폼.js v582(머리없음 목록 다시 만들기 = 셈 직전 한 번) · 단계 걸린 초 = 셈/쓰기/뒤 나눔.
   v2.370.1 사장님(12-23) 「등록저장 단계별 걸린 시간을 단추 아래에 보이게」 확인 — 끝 중계 글 = 「9/9 완료 · 모두 n초」 · 마우스 = 단계별 초.
   v2.370.0 사장님(12-23) 「영림원품목등록 등록저장시 저장 시간이 엄청오래걸린다 필요없는 코드나 절차가 없는지 확인하여 수정」 — 입력폼.js v578(줄마다 컬렉션 전체 훑기 → 찾아 둔 표 · 셈 결과를 쓰기에 그대로) · 대기 찾기 11번·끝 읽기 묶음을 한꺼번에 · 보내기 9가지 한꺼번에 · 단계별 걸린 초 = 기록 「걸린」(화면엔 안 보임).
   v2.357.1 사장님(12-21) 「완료제품을 다시계산할 필요가 없지?」 → 등록저장 때 완료 제품 다시 셈(완료다넣기) 뺌.
   v2.357.0 사장님(12-21) 「완료된문서 통째로 읽을필요 없잖아」 → 등록저장 느림 줄임: 입력폼.js v577 — 끝() 뒤에도 입력폼 자료 15가지를 창 닫을 때까지 지켜봄(두 번째 누름부터 바뀐 문서만 받음) · 보내기 자료만 새로 읽음. 완료 문서는 같은 품번·이름·폐기 검사에 그대로 씀.
   v2.260.0 사장님 「입력폼에 자료를 넣는 규칙(검사, 문서 모양 등)을 특정한 곳에 두고 공유하면 되잖아」 — 숨은 창 없앰: 입력폼 코드 한 벌 ../영림원외주입력/입력폼.js 를 이 쪽에 머리없이(window.입력폼머리없음) 불러 받기 상자 자료만 읽고 셈 → writeBatch · 끝나면 등록대기셈.끝() = 지켜보기 끔.
   v2.259.0 사장님(분배 방 전달) 「등록저장을 누르면 입력폼까지 가는 데 너무 오래 걸린다」 — 숨은 창을 메뉴마다 열어 받기 상자 단추를 누르던 것(창 18번 · 0.5초 들여다보기 · 2초마다 컬렉션 11개 조회)을 버리고
   숨은 창 한 번(#items) → 입력폼 window.등록대기셈(받기 상자 「등록대기」 와 같은 셈·문서) 으로 메뉴 차례대로 셈 · writeBatch 묶음(500 나눔)으로 바로 씀 · 묶음마다 새 문서 id 를 바로 기록.만든 에 씀 · 상태 = documentId in 묶어 읽기. 단추 표시·해제·기록 꼴 그대로.
   숨은 창이 한 번 남은 까닭 = 받기 상자 규칙(yinPlan·mixPlan·iwInPlan·bdDocs)이 입력폼 1만 줄 코드·자료에 엮여 있어 따로 떼면 두 벌이 됨 — 입력폼 코드를 그대로 불러 씀.
   영림원품목등록 등록저장 — v2.224.0 분배 방(사장님 「등록저장 버튼또한 별개로 작동」 · 「입력폼으로 자료가 가는 상황은 절대로 분리」): 화면 「기존 / 조혼」마다 따로 —
   기록 = _등록저장(기존, 전 그대로) · _등록저장_조혼 · 보내기 = 보내기다쓰기(흐) · 입력폼 받기 상자 = data-흐 가 같은 것만 누름(창고·워크센터등록 = 공통) · 해제 = 그 흐름 기록의 문서만, 다른 흐름 기록이 살아 있으면 공통(창고·워크센터·분류·부서)은 안 지움
   v2.223.0 등록 버튼 막음 권한 · v2.217.0 완료 기록 = 만든 문서 모두 입력폼 완료면 「끝남」 으로 닫음 · 영림원품목등록.html · 영림원품목등록_등록중.html 같이 씀(v2.199.0). 폼결과.js 뒤에 부름. */
let 폼결과보류 = false;   /* v2.373.0 등록저장 중 = 끝난 뒤 한 번 */
const 폼결과받음 = () => { if(window.등록저장도는 && window.등록저장도는()){ 폼결과보류 = true; return; } try{ 공통확인(); }catch(e){} try{ 모두보내기(); 등록잠금갱신(); }catch(e){} };
폼결과.듣기(폼결과받음);
window.폼결과보류풀기 = () => { if(폼결과보류){ 폼결과보류 = false; 폼결과받음(); } };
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
  const 기록 = { 기존:null, 조혼:null }, 상태 = { 기존:{}, 조혼:{} }, 앞상태 = { 기존:{}, 조혼:{} }, 문서번 = {};   /* 문서번 = 컬렉션/id → 품번 */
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
  async function 남은대기(흐, 앞){ await 폼(); const 남 = 합침((기록[다른(흐)] || {}).만든, (기록[다른(흐)] || {}).앞, 앞), o = {};
    const 읽 = await Promise.all(컬.map(c => F.getDocs(F.query(F.collection(fs, 'erp_' + c), F.where('bd.출처', '==', '영림원품목등록'), F.where('status', '==', '대기')))));   /* v2.370.0 11번 차례로 → 한꺼번에 */
    컬.forEach((c, i) => { const ids = 읽[i].docs.map(d => d.id).filter(id => !(남[c] || []).includes(id)); if(ids.length) o[c] = ids; }); return o; }
  const 만든수 = 흐 => 기록[흐] && 기록[흐].만든 ? Object.values(기록[흐].만든).reduce((a, x) => a + (x || []).length, 0) : 0;
  const 합침 = (...목) => { const o = {}; for(const m of 목) for(const [c, ids] of Object.entries(m || {})) o[c] = [...new Set((o[c] || []).concat(ids || []))]; return o; };
  const 시작꼴 = ['진행중', '완료', '오류', '수정대기'], 끝꼴 = ['완료', '없음', '조각'];
  const 시작됨 = 흐 => !!기록[흐] && 기록[흐].상태 === '완료' && !!만든수(흐) && Object.values(상태[흐]).some(v => 시작꼴.includes(v));
  /* 입력이 끝나지 않은 앞 묶음 — {상태, ids, 번(안 끝난 문서 품번), 품(품목 문서 품번), 앞} · 없으면 null */
  function 지킴셈(흐){ const 지 = 시작됨(흐), 상 = Object.assign({}, 앞상태[흐], 지 ? 상태[흐] : {}), 쌍 = Object.entries(상); if(!쌍.some(([, v]) => !끝꼴.includes(v))) return null;
    const 번 = k => 문서번[k] || '', 거 = f => new Set(쌍.filter(f).map(([k]) => 번(k)).filter(Boolean));
    return { 상태:상, ids:new Set(쌍.map(([k]) => k.slice(k.indexOf('/') + 1))), 번:거(([, v]) => !끝꼴.includes(v)), 품:거(([k]) => k.startsWith('items/')), 앞:합침((기록[흐] || {}).앞, 지 ? 기록[흐].만든 : null) }; }
  const 앞칸 = 앞 => 앞 && Object.keys(앞).length ? { 앞 } : {};
  let 로그인읽음 = false;   /* v2.217.2 기록이 로그인보다 먼저 오면 상태를 안 읽던 것 — 로그인 뒤 한 번 읽음 */
  async function 상태갱신(){ if(!흐름들.some(h => 기록[h] && 기록[h].만든)) return true; if(!window.폼로그인) return false; let 됨 = true; 로그인읽음 = true; try{ await 폼();
      for(const 흐 of 흐름들){ if(!기록[흐] || !기록[흐].만든) continue; const n = {}, 앞n = {}, 일 = [];
        for(const [m, n0] of [[기록[흐].만든, n], [기록[흐].앞 || {}, 앞n]]) for(const [c, ids] of Object.entries(m)) for(let i = 0; i < (ids || []).length; i += 30){ const 묶 = ids.slice(i, i + 30);   /* v2.259.0 하나씩 읽기 → 30개씩 묶어 읽기 · v2.370.0 묶음들을 차례로 → 한꺼번에 */
          일.push(F.getDocs(F.query(F.collection(fs, 'erp_' + c), F.where(F.documentId(), 'in', 묶))).then(q => { const 읽 = {}; q.docs.forEach(d => { 읽[d.id] = d.data(); });
            묶.forEach(id => { const x = 읽[id]; if(x) 문서번[c + '/' + id] = String(x.code || x.pcode || '').trim(); n0[c + '/' + id] = x ? (x.__part ? '조각' : (x.status || '대기')) : '없음'; }); })); }
        await Promise.all(일); 상태[흐] = n; 앞상태[흐] = 앞n; await 끝닫기(흐, n); } }catch(e){ 됨 = false; console.warn('등록저장 상태', e); } window.등록저장칠(); return 됨; }
  /* v2.217.0 분배 방(사장님 「입력폼저장완료 단추가 다음 제품을 위해 다시 등록저장으로 돌아오게」) — 완료 기록의 만든 문서가 모두 입력폼 「완료」(조각 = 머리 따름 · 없음 = 지워진 문서, 막지 않음 — 되돌릴 것이 없음)면 기록을 「끝남」 으로 닫음(만든 = {}) → 단추 「등록저장」
     하나라도 대기·진행중·오류·수정대기 = 그대로 잠금 · 쓰기 직전 기록 문서를 다시 읽어 같은 기록(때)일 때만 씀 */
  async function 끝닫기(흐, n){ if(!기록[흐] || 기록[흐].상태 !== '완료' || !만든수(흐)) return; const 값 = Object.values(n).filter(v => v !== '조각');
    if(!값.length || 값.some(v => v !== '완료' && v !== '없음')) return;
    const { doc, getDoc } = window.fbRead, d = await getDoc(doc(window.db, ...기록자리(흐))), 지금 = d.exists() ? d.data() : null;
    if(!지금 || 지금.상태 !== '완료' || 지금.때 !== 기록[흐].때) return;
    const 새 = { 상태:'끝남', 때:new Date().toISOString(), 만든:{}, ...앞칸((지킴셈(흐) || {}).앞), 지난:{ 때:기록[흐].때, 완료:값.filter(v => v === '완료').length, 없음:값.filter(v => v === '없음').length } };
    await 기록쓰기(흐, 새); 기록[흐] = 새; 상태[흐] = {}; }
  const 상태예약 = () => { clearTimeout(상태틀); 상태틀 = setTimeout(() => { if(!도는중) 상태갱신(); }, 1000); };   /* v2.373.0 등록저장 중 = 끝(finally)에서 한 번 */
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
    const n = 만든수(흐), 비었 = !록 || !n || 닫힌(흐) || 시작됨(흐), 잠 = 비었 ? 지킴셈(흐) : null, 끝 = !!(window.등록계산끝 && 등록계산끝());
    if(비었 && (!잠 || !끝 || 등록새제품(잠))){ const 새 = window.등록새로막힘 ? 등록새로막힘() : '';   /* v2.199.0 계산 끝나기 전 = 막힘 · 등록중 쪽 입력폼 변동 = 빨강 */
      if(!(window.등록계산끝 && 등록계산끝())){ b.disabled = true; b.textContent = '등록저장'; b.title = (window.등록못읽음 && 등록못읽음()) || '계산 중'; return; }
      if(새){ b.disabled = true; b.textContent = '등록저장'; b.title = 새; b.classList.add('막힘'); return; }
      if(보내기못[흐]){ b.disabled = false; b.textContent = '등록저장'; b.title = '보내기 못 함 — ' + 보내기못[흐]; b.classList.add('중단'); return; }
      b.disabled = false; b.textContent = '등록저장'; b.title = 닫힌(흐) ? '지난 등록저장 문서 입력폼에 대기 없음(완료·지워짐)' : (록 && 록.까닭 ? 록.까닭 : ''); if(록 && 록.상태 === '중단' && 록.까닭) b.classList.add('중단'); return; }
    const 값 = Object.values(잠 ? 잠.상태 : 상태[흐]), 시작 = 값.filter(v => 시작꼴.includes(v));
    b.textContent = 잠 || 록.상태 === '완료' ? '입력폼저장완료' : '저장 중단'; b.classList.add(잠 || 록.상태 === '완료' ? '저장완료' : '중단');
    if(잠 || 시작.length){ b.disabled = true; b.title = '입력폼 입력 시작 — ' + [...new Set(시작)].map(t => t + ' ' + 시작.filter(x => x === t).length).join(' · '); return; }
    b.disabled = false; b.title = '입력폼 대기 ' + 값.filter(v => v === '대기').length + '건 — ' + (록.상태 === '완료' ? '누르면 해제' : '누르면 이어서 저장 또는 해제') + (록.까닭 ? ' · ' + 록.까닭 : ''); };
  function 기록쓰기(흐, o){ const { doc, setDoc } = window.fbRead; return setDoc(doc(window.db, ...기록자리(흐)), o); }
  /* v2.380.0 사장님(12-25) 「먼저 시작한 사람만 진행되고, 나중 사람은 누가 언제 시작했는지 보고 멈추게」 — 시작 표시 문서 하나(기존·조혼이 창고·분류를 같이 쓰므로 둘이 한 장)를 트랜잭션으로 먼저 잡음.
     산때 = 도는 동안 40초마다 새로 적음 · 창이 꺼져 3분 넘게 안 적히면 풀린 것으로 봄 · 메뉴마다 쓰기 직전 아직 내 표시인지 다시 봄. 이름만 적음(공개 창고라 이메일 안 적음). */
  const 시작끝 = 3 * 60000; let 내표 = '', 표틀 = 0;
  const 시작자리 = () => window.fbRead.doc(window.db, 'artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록','_등록저장_시작');
  async function 내이름(){ await 폼(); const A = await import('https://www.gstatic.com/firebasejs/11.2.0/firebase-auth.js'), u = A.getAuth(폼앱).currentUser; if(!u) throw new Error('입력폼 로그인 없음');
    let s = {}; try{ const d = await F.getDoc(F.doc(fs, 'erp_staff', u.uid)); s = d.exists() ? d.data() : {}; }catch(e){}
    return s.name || u.displayName || s.vpId || '이름 없는 담당자(끝 ' + u.uid.slice(-4) + ')'; }
  async function 시작잡기(흐, 일){ const 누가 = await 내이름(), 표 = crypto.randomUUID(); let 남 = null;
    await window.fbRead.runTransaction(window.db, async t => { const 곳 = 시작자리(), d = await t.get(곳), x = d.exists() ? d.data() : null, 지금 = Date.now();
      남 = x && x.표 && x.산때 > 지금 - 시작끝 ? x : null; if(!남) t.set(곳, { 표, 누가, 흐, 일, 때:new Date(지금).toISOString(), 산때:지금 }); });
    if(남) return 남; 내표 = 표; clearInterval(표틀); 표틀 = setInterval(() => { 시작확인().catch(() => {}); }, 40000); return null; }
  async function 시작확인(){ const 표 = 내표; let 내 = false;   /* 아직 내 표시면 산때를 새로 적고 true */
    if(표) await window.fbRead.runTransaction(window.db, async t => { const 곳 = 시작자리(), d = await t.get(곳); 내 = d.exists() && d.data().표 === 표; if(내) t.update(곳, { 산때:Date.now() }); }); return 내; }
  async function 시작놓기(){ const 표 = 내표; 내표 = ''; clearInterval(표틀); if(!표) return;
    try{ await window.fbRead.runTransaction(window.db, async t => { const 곳 = 시작자리(), d = await t.get(곳); if(d.exists() && d.data().표 === 표) t.update(곳, { 표:'' }); }); }catch(e){ console.warn('시작 표시 못 지움(3분 뒤 풀림)', e); } }
  /* 못 잡으면 까닭을 보이고 false — 기록 문서는 안 건드림(먼저 시작한 사람 것) */
  async function 시작(흐, 일){ let 글 = ''; 도는중 = '시작 확인'; 도는흐 = 흐; 중계줄 = []; 등록저장칠();
    try{ const 남 = await 시작잡기(흐, 일); if(남) 글 = '「' + 남.누가 + '」 님이 ' + new Date(남.때).toLocaleString('ko-KR') + ' 에 ' + 남.흐 + ' ' + 남.일 + '을(를) 먼저 시작했습니다. 멈췄습니다 — 끝난 뒤 다시 눌러 주세요.'; }
    catch(e){ console.warn('시작 표시', e); 글 = '시작 표시를 적지 못해 멈췄습니다 — ' + String(e.message || e).slice(0, 150); }
    if(!글) return true; 도는중 = ''; 중계('멈춤 — 먼저 시작한 사람 확인', 'bad', 글); 등록저장칠(); alert(글); return false; }
  async function 엔진(){ const t0 = Date.now();   /* v2.260.0 사장님 「입력폼에 자료를 넣는 규칙(검사, 문서 모양 등)을 특정한 곳에 두고 공유하면 되잖아」 — 숨은 창 없음 · 입력폼 코드 한 벌(../영림원외주입력/입력폼.js)을 이 쪽에 머리없이 불러 입력폼 로그인('erp-input')으로 받기 상자 자료만 읽고 셈 → writeBatch */
    const 알림 = (y, ms) => { const 글 = '입력폼 자료 읽는 중 ' + Math.round(ms / 1000) + '초 — ' + y; 중계(글, '못'); const b = document.getElementById('등록저장'); if(b) b.title = 글; };
    if(!window.등록대기셈){ window.입력폼머리없음 = true;
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../영림원외주입력/입력폼.js?v=599'; s.onload = ok; s.onerror = () => no(new Error('입력폼.js 못 읽음')); document.head.appendChild(s); }); }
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
    /* v2.357.1 사장님(12-21) 「완료제품을 다시계산할 필요가 없지?」 → 확인: 완료다넣기(뺀 완료 제품 넣고 화면 다시 셈, 최대 30초) 안 부름 — 보내기 셈은 원래 완료 제품 포함(전체로) · 입력폼에 문서 있는 줄은 안 넘김 · 완료 제품 빨강은 더 이상 막지 않음 */
    document.querySelectorAll('#고름 .흐름줄 .chip.저장막힌').forEach(b => b.classList.remove('저장막힌'));
    for(const [u] of 메뉴){ const b = document.querySelector('#고름 .흐름줄 .chip[data-u="' + CSS.escape(u) + '"]:not([data-t])'), 표 = b && b.querySelector('.흐름표');
      if(표 && 표.classList.contains('bad') && !표.classList.contains('주황') && !표.classList.contains('노랑')){ 막음(u, '등록저장 막음 — ' + 표.textContent); return; } }   /* 빨강만(주황·노랑 = 그대로 넘길 수 있음) */
    if(window.작업쪽){ 도는중 = '확인 중'; 등록저장칠(); let 다 = false;   /* v2.199.0 분배 방 「등록저장 직전엔 입력폼 상태를 한 번 새로 받아 비교 — 다르면 빨강으로 막고 새로고침 필요」 */
      try{ 다 = await 폼새로다름(); }catch(e){ 다 = true; 새로필요 = '입력폼 못 읽음'; } 도는중 = ''; 등록저장칠(); if(다) return; }
    if(!단품업체){ 막음('품목등록업로드', '등록저장 막음 — 업체별 단품명 못 읽음'); return; }   /* v2.298.0 단품명 매칭을 모르면 보내지 않음 */
    if(!(window.등록계산끝 && 등록계산끝())) return;
    if(!이어 && !confirm('입력폼 등록대기로 저장하겠습니까?')) return;
    if(!await 시작(흐, '등록저장')) return;
    중계줄 = []; 도는중 = '보내기 셈'; 등록저장칠(); 보내기못[흐] = ''; 중계('보내기', '못'); let 새록 = !!이어;
    const 잰 = {}, 잼0 = Date.now(); let 잼 = 잼0; const 재 = 이름 => { const t = Date.now(); 잰[이름] = Math.round((t - 잼) / 100) / 10; 잼 = t; };   /* v2.370.0 단계마다 걸린 초 — 기록 문서 「걸린」 · 콘솔(화면엔 안 보임) */
    try{
      if(!await 상태갱신()) throw new Error('입력 중인 제품 상태를 못 읽음');   /* 못 읽은 채 보내면 입력 중 문서를 고칠 수 있음 */
      const 지킴 = window.등록지킴 = 지킴셈(흐), 앞 = 지킴 ? 지킴.앞 : {};
      { const 못 = await 보내기다쓰기(흐); if(못.length){ 보내기못[흐] = 못.join(' · '); 중계('보내기 못 함', 'bad', 보내기못[흐]); return; } }   /* v2.199.0 보내기 = 이때 셈해 씀(입력마다 안 씀) — 입력폼 받기 상자는 이것을 읽음 */
      재('보내기'); try{ Object.assign(잰, window.보내기잰 || {}); }catch(e){} 도는중 = '확인 중'; 등록저장칠(); 중계('입력폼 자료 읽는 중', '못');
      const E = await 엔진(); E.지킴(지킴 ? 지킴.ids : null); 재('입력폼자료'); const 셈 = k => { const y = E.셈(k, 흐); if(!y || !y.셈) throw new Error('입력폼 ' + k + ' 받기 상자 못 읽음'); return y; };
      for(const [u, k] of 메뉴){ const i = 메뉴.findIndex(m => m[1] === k) + 1; 중계('확인 ' + i + '/' + 메뉴.length + ' ' + 짧[k], '못');
        const y = 셈(k); if(!y.못 && y.넘 && y.막) throw new Error(짧[k] + ' — ' + y.막); if(y.못){ 중계(짧[k] + ' 못 넘길 ' + y.못, 'bad', 짧[k] + ' 못 넘길 ' + y.못); 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + y.못); return; } }
      if(!await 시작확인()) throw Object.assign(new Error('시작 표시가 다른 사람에게 넘어가 멈춤'), { 넘어감:1 });
      재('확인'); 새록 = true; const 록 = 기록[흐] = { 상태:'저장중', 때:new Date().toISOString(), 만든:이어 && 기록[흐] && 기록[흐].만든 ? 기록[흐].만든 : await 남은대기(흐, 앞), ...앞칸(앞) }; await 기록쓰기(흐, 록); 재('대기찾기');
      for(const [u, k] of 메뉴){ const i = 메뉴.findIndex(m => m[1] === k) + 1; 도는중 = '저장 중 ' + i + '/' + 메뉴.length; 등록저장칠(); 중계(i + '/' + 메뉴.length + ' ' + 짧[k], '주황');
        const y = 셈(k); if(y.못){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = u + ' 못 넘길 ' + y.못; await 기록쓰기(흐, 기록[흐]); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' 못 넘길 ' + y.못, 'bad', 기록[흐].까닭); 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + y.못); return; }
        if(!y.넘){ 중계줄.push(짧[k] + ' 넘김 0'); 재(짧[k]); continue; }
        중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' · ' + y.넘, '주황'); let 생김 = 0, r = null; 재(짧[k] + ' 셈');
        if(!await 시작확인()) throw Object.assign(new Error('시작 표시가 다른 사람에게 넘어가 멈춤'), { 넘어감:1 });
        try{ r = await E.쓰기(k, 흐, async m => { 생김 += await 만든더함(흐, m); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' · ' + y.넘 + (생김 ? ' · 생김 ' + 생김 : ''), '주황'); }); }
        catch(e){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = u + ' — ' + String(e.message || e).slice(0, 200); await 기록쓰기(흐, 기록[흐]); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' 중단', 'bad', 기록[흐].까닭 + ' · 생김 ' + 생김); 막음(u, '등록저장 중단 — ' + 기록[흐].까닭); return; }
        재(짧[k] + ' 쓰기');
        if(r.못){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = u + ' 못 넘길 ' + r.못; await 기록쓰기(흐, 기록[흐]); 중계(i + '/' + 메뉴.length + ' ' + 짧[k] + ' 못 넘길 ' + r.못, 'bad', 기록[흐].까닭); 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + r.못); return; }
        중계줄.push(짧[k] + ' 넘김 ' + y.넘 + ' · 생김 ' + 생김 + ' · ' + r.n + '건 등록대기'); await 기록쓰기(흐, 기록[흐]); 재(짧[k] + ' 뒤'); }
      if(E.결과){ E.결과(); await 기록쓰기(흐, 기록[흐]); 재('결과 쓰기'); }   /* v2.399.0 지난 제품 말고 방금 저장한 줄 결과만 끝에 한 번 — 기록 쓰기가 그 뒤에 줄 섬 = 다 써진 뒤 */
      기록[흐].상태 = '완료'; delete 기록[흐].까닭; 잰.모두 = Math.round((Date.now() - 잼0) / 100) / 10; 기록[흐].걸린 = 잰; console.log('등록저장 걸린 초', 잰); await 기록쓰기(흐, 기록[흐]); 중계(메뉴.length + '/' + 메뉴.length + ' 완료 · 모두 ' + 잰.모두 + '초', 'ok', '걸린 초: ' + Object.entries(잰).filter(([k]) => k !== '모두').map(([k, v]) => k + ' ' + v).join(' · '));
    }catch(e){ console.warn('등록저장', e); 중계('중단', 'bad', String(e.message || e).slice(0, 200)); if(새록 && 기록[흐] && 내표 && !e.넘어감){ 기록[흐].상태 = '중단'; 기록[흐].까닭 = String(e.message || e).slice(0, 200); try{ await 기록쓰기(흐, 기록[흐]); }catch(x){} } }
    finally{ window.등록지킴 = null; await 시작놓기(); 도는중 = ''; try{ if(window.등록대기셈 && window.등록대기셈.끝) window.등록대기셈.끝(); }catch(e){} try{ if(window.폼결과보류풀기) 폼결과보류풀기(); if(window.저장중풀기) 저장중풀기(); }catch(e){ console.warn('등록저장 뒤 다시 셈', e); } await 상태갱신(); 등록저장칠(); } }
  /* v2.328.0(12-14) 사장님 「조각을 먼저 지우고 머리를 맨 나중에 지우거나, 한 번에 같이 지우게」 — 나눔 저장(입력폼 SPL: 머리 + 조각 머리id~c{n}) 문서는
     머리 __parts 조각 + 같은 머리를 가리키는 남은 조각(head == id, 외주계약)을 머리와 한 writeBatch 로 같이 지움 → 중간에 끊겨도 주인 없는 조각이 안 남음.
     예전(12-10 해제)엔 머리만 지워 erp_contracts 조각 1개가 남았음. */
  /* v2.381.0 사장님(12-25) 1~5번 「확인」 — 지우는 그 순간(트랜잭션) 상태를 다시 봄: 묶음 안에 대기 아닌 건이 하나라도 있으면 그 묶음을 하나도 안 지우고 멈춤(전: 처음 한 번만 보고 하나씩 지워, 그 사이 입력 작업자가 시작한 건도 지워짐).
     목 = [[컬렉션, id]] · 돌려줌 = 지운 문서 수 */
  async function 묶음지움(목){ const 곁 = await Promise.all(목.map(([c, id]) => c !== 'erp_contracts' ? [] : F.getDocs(F.query(F.collection(fs, c), F.where('head', '==', id))).then(q => q.docs.filter(p => (p.data() || {}).__part).map(p => p.id))));   /* 주인 없는 조각까지 */
    return F.runTransaction(fs, async t => { const 본 = await Promise.all(목.map(([c, id]) => t.get(F.doc(fs, c, id)))), 지울 = new Set(); let n = 0;
      본.forEach((d, i) => { const [c, id] = 목[i], x = d.exists() ? d.data() || {} : null;
        if(x && !x.__part && (x.status || '대기') !== '대기') throw Object.assign(new Error('입력폼에서 이미 「' + x.status + '」 — ' + (x.name || x.code || x.pname || x.pcode || x.vendor || '이름 없는 건')), { 시작됨:1 });
        if(x){ 지울.add(c + '/' + id); n++; if(Array.isArray(x.__parts)) x.__parts.forEach(k => 지울.add(c + '/' + id + '~' + k)); }
        곁[i].forEach(p => 지울.add(c + '/' + p)); });
      지울.forEach(p => { const i = p.indexOf('/'); t.delete(F.doc(fs, p.slice(0, i), p.slice(i + 1))); }); return n; }); }
  async function 해제(흐){ if(!confirm('입력폼 등록대기 ' + 만든수(흐) + '건을 지우겠습니까?')) return; if(!await 시작(흐, '해제')) return; 도는중 = '해제 중'; 도는흐 = 흐; 등록저장칠(); window.등록중계 = null; let 지운 = 0, 글 = '';
    try{ await 폼();
      const 남산 = 만든수(다른(흐)) > 0, 목 = [];   /* v2.224.0 다른 흐름 기록이 살아 있으면 두 흐름이 같이 쓰는 문서는 남김 */
      for(const [c, ids] of Object.entries(기록[흐].만든 || {})){ if(남산 && 공통컬.includes(c)) continue; for(const id of (ids || [])) 목.push(['erp_' + c, id]); }
      for(let i = 0; i < 목.length; i += 30){ const 묶 = 목.slice(i, i + 30);   /* 지우기 전에 모두 한 번 봄 — 하나라도 시작됐으면 아무것도 안 지움 */
        for(const c of new Set(묶.map(x => x[0]))){ const q = await F.getDocs(F.query(F.collection(fs, c), F.where(F.documentId(), 'in', 묶.filter(x => x[0] === c).map(x => x[1]))));
          q.docs.forEach(d => { const x = d.data() || {}; if(!x.__part && (x.status || '대기') !== '대기') throw Object.assign(new Error('입력폼에서 이미 「' + x.status + '」 — ' + (x.name || x.code || x.pname || x.pcode || x.vendor || '이름 없는 건')), { 시작됨:1 }); }); } }
      for(let i = 0; i < 목.length; i += 100){ if(!await 시작확인()) throw new Error('시작 표시가 다른 사람에게 넘어가 멈춤'); 지운 += await 묶음지움(목.slice(i, i + 100)); }
      기록[흐] = { 상태:'해제', 때:new Date().toISOString(), 만든:{}, ...앞칸(기록[흐].앞) }; await 기록쓰기(흐, 기록[흐]);
    }catch(e){ console.warn('등록저장 해제', e);
      글 = '해제를 멈췄습니다 — ' + (e && e.code === 'permission-denied' ? '입력폼 삭제 권한 없음' : String((e && e.message) || e).slice(0, 200)) + '\n' + (지운 ? 지운 + '건은 이미 지웠고 나머지는 그대로입니다.' : '아무것도 지우지 않았습니다.'); }
    finally{ await 시작놓기(); 도는중 = ''; await 상태갱신(); if(글) 중계('해제 멈춤', 'bad', 글); 등록저장칠(); } if(글) alert(글); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#등록저장'); if(!b || b.disabled) return; e.stopPropagation();
    const 흐 = 보();
    if(닫힌(흐) || 시작됨(흐)){ 저장(흐); return; }
    if(만든수(흐) && 기록[흐].상태 !== '완료'){ if(confirm('이어서 입력폼 등록대기로 저장하겠습니까?')) 저장(흐, true); else 해제(흐); return; }   /* v2.212.0 중단·저장중 기록 = 이어서(넘길 0 단계 건너뜀) 또는 해제 */
    if(만든수(흐)) 해제(흐); else 저장(흐); }, true);
  function 듣기시작(){ if(!window.fbRead || !window.db){ setTimeout(듣기시작, 500); return; } const { doc, onSnapshot } = window.fbRead;
    for(const 흐 of 흐름들) onSnapshot(doc(window.db, ...기록자리(흐)), d => { 기록[흐] = d.exists() ? d.data() : null; if(!도는중) 상태갱신(); 등록저장칠(); }, () => {}); }   /* v2.373.0 등록저장 중 기록 쓸 때마다 만든 문서 전부 다시 읽던 것 뺌(끝에서 한 번) */
  듣기시작(); if(window.폼결과 && 폼결과.듣기) 폼결과.듣기(() => { 상태예약(); 등록저장칠(); });
  window.__등록저장 = { 엔진, get 기록(){ return 기록[보()]; }, set 기록(v){ 기록[보()] = v; }, get 상태(){ return 상태[보()]; }, set 상태(v){ 상태[보()] = v; }, 저장, 해제,
    get 내만든(){ const 록 = 기록[보()] || {}; return 합침(록.만든, 록.앞); }, get 만든모두(){ return 합침(...흐름들.flatMap(h => [(기록[h] || {}).만든, (기록[h] || {}).앞])); }, 지킴셈, 상태갱신 };
})();
