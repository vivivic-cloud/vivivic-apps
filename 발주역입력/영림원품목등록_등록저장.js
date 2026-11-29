/* 영림원품목등록 등록저장 — 영림원품목등록.html · 영림원품목등록_등록중.html 같이 씀(v2.199.0). 폼결과.js 뒤에 부름. */
폼결과.듣기(() => { try{ 공통확인(); }catch(e){} try{ 모두보내기(); 등록잠금갱신(); }catch(e){} });
/* v2.195.0 분배 방(사장님 「영림원품목등록 흐름 제일 끝에 등록저장 버튼을 만들어, 누르면 입력폼과의 문제점을 한번 확인하고 흐름대로 입력폼 해당에 대기저장 버튼 누른 저장 상태가 되게 해 줘. 이렇게 입력폼에 대기 저장이 완료되면 입력폼저장완료로 바뀌고, 다시 누르면 입력폼 해당 저장 전체 해제 — 단 입력폼 쪽에서 어느 흐름 하나라도 입력이 시작되면 버튼은 비활성」)
   흐름 줄 끝 #등록저장. 누름 = ① 흐름 단추 확인필요 있으면 그 탭으로(저장 안 함) ② 숨은 창에 입력폼을 메뉴마다 열어 「영림원품목등록」 받기 상자 「못 넘길」(앞 단계 「먼저 등록하세요」 뺌) 있으면 그 흐름 탭으로(저장 안 함)
   ③ 흐름 차례(품목(+새 분류) → 자재(재공품) → BOM → 품목별공정흐름 → 소요자재 → 워크센터 → 외주계약)로 그 상자 「등록대기」 단추를 그대로 누름(입력폼 저장 길 그대로 · 새로 짓지 않음) · 누르기 전후 erp_* bd.출처 「영림원품목등록」 문서 id 를 견줘 새로 생긴 것만 기록
   기록 = 공개 발주역입력_영림원품목등록/_등록저장 {상태 저장중·완료·중단, 만든:{컬렉션:[id]}} · 완료 = 「입력폼저장완료」 → 다시 누름 = 기록한 문서만 지움(모두 대기일 때) · 하나라도 진행중·완료·오류 = 막힘 · 로그인 없음 = 막힘 */
(function(){
  const 기록자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록','_등록저장'];
  const 메뉴 = [['품목등록업로드','items'],['자재등록(재공품)','materials'],['BOM등록업로드','boms'],['품목별공정흐름유형등록','itemflows'],['제품별공정별소요자재등록','itemmats'],['제품별공정별워크센터등록','itemwcs'],['외주계약등록','contracts']];
  const 컬 = ['classes','depts','items','materials','boms','itemflows','itemmats','itemwcs','contracts'];
  let 기록 = null, 상태 = {}, 도는중 = '', F = null, fs = null, 상태틀 = 0;
  const 잠 = ms => new Promise(r => setTimeout(r, ms));
  async function 폼(){ if(fs) return; const V = 'https://www.gstatic.com/firebasejs/11.2.0/'; const [A, M] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-firestore.js')]);
    const app = A.getApps().find(a => a.name === 'erp-input'); if(!app) throw new Error('입력폼 로그인 없음'); F = M; fs = M.getFirestore(app); }
  async function 내것(){ await 폼(); const o = {}; for(const c of 컬){ const q = await F.getDocs(F.query(F.collection(fs, 'erp_' + c), F.where('bd.출처', '==', '영림원품목등록'))); o[c] = new Set(q.docs.map(d => d.id)); } return o; }
  const 만든수 = () => 기록 && 기록.만든 ? Object.values(기록.만든).reduce((a, x) => a + (x || []).length, 0) : 0;
  async function 상태갱신(){ if(!기록 || !기록.만든 || !window.폼로그인) return; try{ await 폼(); const n = {};
      for(const [c, ids] of Object.entries(기록.만든)) for(const id of (ids || [])){ const d = await F.getDoc(F.doc(fs, 'erp_' + c, id)); n[c + '/' + id] = d.exists() ? (d.data().__part ? '조각' : (d.data().status || '대기')) : '없음'; }
      상태 = n; }catch(e){ console.warn('등록저장 상태', e); } window.등록저장칠(); }
  const 상태예약 = () => { clearTimeout(상태틀); 상태틀 = setTimeout(상태갱신, 1000); };
  let 보내기못 = '';   /* v2.199.0 등록저장 때 보내기 셈·쓰기 못 함 */
  window.등록저장칠 = function(){ const b = document.getElementById('등록저장'); if(!b) return; b.classList.remove('저장완료', '중단', '막힘');
    if(도는중){ b.disabled = true; b.textContent = 도는중; b.title = ''; return; }
    if(!window.폼로그인){ b.disabled = true; b.textContent = '등록저장'; b.title = '입력폼 로그인 필요'; return; }
    const n = 만든수();
    if(!기록 || !n){ const 새 = window.등록새로막힘 ? 등록새로막힘() : '';   /* v2.199.0 계산 끝나기 전 = 막힘 · 등록중 쪽 입력폼 변동 = 빨강 */
      if(!(window.등록계산끝 && 등록계산끝())){ b.disabled = true; b.textContent = '등록저장'; b.title = '계산 중'; return; }
      if(새){ b.disabled = true; b.textContent = '등록저장'; b.title = 새; b.classList.add('막힘'); return; }
      if(보내기못){ b.disabled = false; b.textContent = '등록저장'; b.title = '보내기 못 함 — ' + 보내기못; b.classList.add('중단'); return; }
      b.disabled = false; b.textContent = '등록저장'; b.title = 기록 && 기록.까닭 ? 기록.까닭 : ''; if(기록 && 기록.상태 === '중단' && 기록.까닭) b.classList.add('중단'); return; }
    const 값 = Object.values(상태), 시작 = 값.filter(v => ['진행중', '완료', '오류', '수정대기'].includes(v));
    b.textContent = 기록.상태 === '완료' ? '입력폼저장완료' : '저장 중단'; b.classList.add(기록.상태 === '완료' ? '저장완료' : '중단');
    if(시작.length){ b.disabled = true; b.title = '입력폼 입력 시작 — ' + [...new Set(시작)].map(t => t + ' ' + 시작.filter(x => x === t).length).join(' · '); return; }
    b.disabled = false; b.title = '입력폼 대기 ' + 값.filter(v => v === '대기').length + '건 — 누르면 해제' + (기록.까닭 ? ' · ' + 기록.까닭 : ''); };
  function 기록쓰기(o){ const { doc, setDoc } = window.fbRead; return setDoc(doc(window.db, ...기록자리), o); }
  function 창(k){ return new Promise((ok, no) => { let f = document.getElementById('등록저장창'); if(!f){ f = document.createElement('iframe'); f.id = '등록저장창'; f.style.cssText = 'position:fixed;left:-9999px;top:0;width:1200px;height:800px;visibility:hidden'; document.body.appendChild(f); }
    f.onload = () => { try{ if(window.__등록저장시험) f.contentWindow.쓰기지킴.상태.멈춤 = '시험'; }catch(e){} ok(f); }; f.onerror = no; f.src = '../영림원외주입력/영림원외주입력.html?등록저장=' + Date.now() + '#' + k; }); }
  async function 상자(k){ const f = await 창(k); let 앞 = '', 같 = 0;
    for(let i = 0; i < 240; i++){ await 잠(500); const d = f.contentDocument; if(!d) continue;
      const x = [...d.querySelectorAll('.card.bdreg.wipin')].find(b => !b.hidden && (b.querySelector('h3.bdrh') || {}).textContent === '영림원품목등록'); if(!x) continue;
      const 글 = [...x.querySelectorAll('.bdrcnt span')].map(s => s.textContent).join('|'), 넘 = +((글.match(/넘길 (\d+)/) || [])[1] || 0), 단 = x.querySelector('.row button.btn.primary');
      const 못 = [...x.querySelectorAll('tr.bdbadrow')].filter(tr => !(tr.title && tr.title.includes('먼저 등록하세요'))).length;
      const 지 = 글 + '#' + 못 + '#' + (단 && 단.disabled);
      if(지 === 앞) 같++; else { 앞 = 지; 같 = 0; }
      if(같 >= 6 && (!넘 || (단 && !단.disabled))) return { f, x, 넘, 못, 단, 메:x.querySelector('.row .msg') }; }
    throw new Error('입력폼 ' + k + ' 받기 상자 못 읽음'); }
  function 막음(u, 왜){ const b = document.querySelector('#고름 .흐름줄 .chip[data-u="' + CSS.escape(u) + '"]:not([data-t])'); if(b){ b.classList.add('저장막힌'); b.title = 왜; } try{ 시트고름(u); }catch(e){} }
  async function 저장(){
    document.querySelectorAll('#고름 .흐름줄 .chip.저장막힌').forEach(b => b.classList.remove('저장막힌'));
    for(const [u] of 메뉴){ const b = document.querySelector('#고름 .흐름줄 .chip[data-u="' + CSS.escape(u) + '"]:not([data-t])'), 표 = b && b.querySelector('.흐름표');
      if(표 && 표.classList.contains('bad') && !표.classList.contains('주황') && !표.classList.contains('노랑')){ 막음(u, '등록저장 막음 — ' + 표.textContent); return; } }   /* 빨강만(주황·노랑 = 그대로 넘길 수 있음) */
    if(window.작업쪽){ 도는중 = '확인 중'; 등록저장칠(); let 다 = false;   /* v2.199.0 분배 방 「등록저장 직전엔 입력폼 상태를 한 번 새로 받아 비교 — 다르면 빨강으로 막고 새로고침 필요」 */
      try{ 다 = await 폼새로다름(); }catch(e){ 다 = true; 새로필요 = '입력폼 못 읽음'; } 도는중 = ''; 등록저장칠(); if(다) return; }
    if(!(window.등록계산끝 && 등록계산끝())) return;
    if(!confirm('입력폼 등록대기로 저장하겠습니까?')) return;
    도는중 = '보내기 셈'; 등록저장칠(); 보내기못 = '';
    try{
      { const 못 = await 보내기다쓰기(); if(못.length){ 보내기못 = 못.join(' · '); return; } }   /* v2.199.0 보내기 = 이때 셈해 씀(입력마다 안 씀) — 입력폼 받기 상자는 이것을 읽음 */
      도는중 = '확인 중'; 등록저장칠();
      for(const [u, k] of 메뉴){ const y = await 상자(k); if(y.못){ 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + y.못); return; } }
      기록 = { 상태:'저장중', 때:new Date().toISOString(), 만든:{} }; await 기록쓰기(기록);
      for(const [u, k] of 메뉴){ 도는중 = '저장 중 ' + (메뉴.findIndex(m => m[1] === k) + 1) + '/' + 메뉴.length; 등록저장칠();
        const y = await 상자(k); if(y.못){ 기록.상태 = '중단'; 기록.까닭 = u + ' 못 넘길 ' + y.못; await 기록쓰기(기록); 막음(u, '등록저장 막음 — 입력폼 받기 못 넘길 ' + y.못); return; }
        if(!y.넘) continue;
        const 전 = await 내것(), 옛글 = y.메 ? y.메.textContent : ''; y.단.click(); let 끝 = false;
        for(let i = 0; i < 600; i++){ await 잠(500); const m = y.메 && y.메.textContent; if(m && m !== 옛글 && !y.단.disabled){ 끝 = true; break; } if(m && /bad/.test(y.메.className) && m !== 옛글){ 끝 = true; break; } }
        const 후 = await 내것(); for(const c of 컬){ const 새 = [...후[c]].filter(id => !전[c].has(id)); if(새.length) 기록.만든[c] = (기록.만든[c] || []).concat(새); }
        const 나쁨 = y.메 && /bad/.test(y.메.className);
        if(!끝 || 나쁨){ 기록.상태 = '중단'; 기록.까닭 = u + ' — ' + (끝 ? y.메.textContent : '입력폼 저장 대답 없음'); await 기록쓰기(기록); 막음(u, '등록저장 중단 — ' + 기록.까닭); return; }
        await 기록쓰기(기록); }
      기록.상태 = '완료'; delete 기록.까닭; await 기록쓰기(기록);
    }catch(e){ console.warn('등록저장', e); if(기록){ 기록.상태 = '중단'; 기록.까닭 = String(e.message || e).slice(0, 200); try{ await 기록쓰기(기록); }catch(x){} } }
    finally{ 도는중 = ''; const f = document.getElementById('등록저장창'); if(f) f.remove(); await 상태갱신(); 등록저장칠(); } }
  async function 해제(){ if(!confirm('입력폼 등록대기 ' + 만든수() + '건을 지우겠습니까?')) return; 도는중 = '해제 중'; 등록저장칠();
    try{ await 폼(); await 상태갱신(); if(Object.values(상태).some(v => ['진행중', '완료', '오류', '수정대기'].includes(v))) return;
      for(const [c, ids] of Object.entries(기록.만든 || {})) for(const id of (ids || [])) await F.deleteDoc(F.doc(fs, 'erp_' + c, id));
      기록 = { 상태:'해제', 때:new Date().toISOString(), 만든:{} }; await 기록쓰기(기록);
    }catch(e){ console.warn('등록저장 해제', e); } finally{ 도는중 = ''; await 상태갱신(); 등록저장칠(); } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#등록저장'); if(!b || b.disabled) return; e.stopPropagation(); if(만든수()) 해제(); else 저장(); }, true);
  function 시작(){ if(!window.fbRead || !window.db){ setTimeout(시작, 500); return; } const { doc, onSnapshot } = window.fbRead;
    onSnapshot(doc(window.db, ...기록자리), d => { 기록 = d.exists() ? d.data() : null; 상태갱신(); 등록저장칠(); }, () => {}); }
  시작(); if(window.폼결과 && 폼결과.듣기) 폼결과.듣기(() => { 상태예약(); 등록저장칠(); });
  window.__등록저장 = { 상자, 내것, get 기록(){ return 기록; }, set 기록(v){ 기록 = v; }, get 상태(){ return 상태; }, set 상태(v){ 상태 = v; }, 저장, 해제 };
})();
