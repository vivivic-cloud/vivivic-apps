/* 구매처 v3 — 영림원 자재 선택목록 공용(한 곳): 등록완료 자재 + 거래처.
   v1(2026-11-28 분배 방 사장님 「드롭 선택 시 거래처명 필터 기능 모든 드롭 선택 칸에 적용시켜」) — 품번·자재번호 → 입력폼 구매단가등록 완료 구매거래처.
   v2(12-14 분배 방 사장님 「로앤이룸 합판코드 선택에 나타나는 자재들이 영림원 등록완료품이 맞나요?」「선택목록에 등록완료된 거래처필터링으로 필터링되게 해주세요 이와관련 모든 선택목록 거래처 필터링은 기본 입니다.」)
     — 영림원 자재를 고르는 모든 선택목록의 기본:
       ① 후보 = 입력폼 자재등록(erp_materials) status 완료 · ylwGone 아님만(영림원과 1:1) — 구매처.완료(번) / 구매처.자재들()
       ② 거래처 = 그 자재의 입력폼 구매단가등록(erp_purprices) 완료 구매거래처(별명 유한가구 → 진아산업) — 구매처.업(번). 목록 줄 업:[…] → 표입력.js 업체 체크(맨 위 체크 줄 · 기본 모두 체크 · 이 기기 기억 localStorage 표입력_업체끔:{열쇠}).
       ③ 저장된 값이 완료 자재가 아니면 지우지 않고 빨강(.등록아님) · 마우스 = 까닭 — 구매처.칠(el, 번) / 구매처.왜(번).
     로그인(입력폼 'erp-input' 앱) 기기만 — 없거나 아직 못 받음 = 완료(번) null(모름: 빨강 안 칠함, 후보 없음).
   v3(12-26 사장님 「입력폼도 입력폼업데이트 통해서 새로읽고 그전까지는 마지막 기록을 보게 하면?」): <script … data-업데이트="h1"> 을 준 쪽(로앤·이룸산업)만 — 자재(약 1,900건)를 지켜보지 않고
     「입력폼 업데이트」(shared/입력폼업데이트.js, 먼저 부를 것) 마지막 결과를 씀. 단추는 그 요소에 붙음(입력폼 로그인 기기만). 거래처(구매단가등록)는 전처럼 바로 읽음 — 공용 창고에 거래처 이름을 안 넣음. 안 준 쪽 = 전처럼 실시간.
   쓰는 법: <script src="../shared/구매처.js?v=2"></script>
     구매처.업(번) → [거래처…] | null · 구매처.완료(번) → true | false | null · 구매처.왜(번) → '' | 까닭 · 구매처.자재(번) → {code,name,spec,big,sm} | null
     구매처.자재들() → [{code,name,spec,big,sm}] | null · 구매처.줄(번, 더) → 표입력 줄 {v, 업, 덧, …더} · 구매처.거름(번들) → 완료인 번들만(모르면 빈 배열)
     구매처.칠(el, 번) · 구매처.듣기(함수) — 자재·구매단가가 올 때마다 */
(function(){
  if(window.구매처) return;
  var 업자리 = document.currentScript && document.currentScript.dataset.업데이트, 단추떼기 = null;
  var V = 'https://www.gstatic.com/firebasejs/11.2.0/', 맵 = null, 자맵 = null, 자소맵 = null, 듣는이 = [], 끄기 = [];
  var 트 = function(v){ return String(v == null ? '' : v).trim(); }, 별명 = function(v){ return v.replace(/유한가구/g, '진아산업'); };
  function 알림(){ 듣는이.forEach(function(f){ try{ f(); }catch(e){ console.warn('구매처', e); } }); }
  if(!document.getElementById('구매처빨강')){ var st = document.createElement('style'); st.id = '구매처빨강';
    st.textContent = '.등록아님{background-color:#FFCDD2!important}'; (document.head || document.documentElement).appendChild(st); }   /* 영림원품목등록 꼭(빨강) 칸과 같은 색 */
  function 시작(){
    Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]).then(function(m){
      var 설정 = { apiKey:'AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs', authDomain:'vivivic-4b7ef.firebaseapp.com', projectId:'vivivic-4b7ef',
        storageBucket:'vivivic-4b7ef.firebasestorage.app', messagingSenderId:'830175660542', appId:'1:830175660542:web:9054030480c8280af8d8af' };
      var app = m[0].getApps().filter(function(a){ return a.name === 'erp-input'; })[0] || m[0].initializeApp(설정, 'erp-input');
      var F = m[2], fs = F.getFirestore(app);
      m[1].onAuthStateChanged(m[1].getAuth(app), function(u){
        끄기.forEach(function(f){ try{ f(); }catch(e){} }); 끄기 = []; if(단추떼기){ 단추떼기(); 단추떼기 = null; }
        if(!u || u.isAnonymous){ 맵 = null; 자맵 = null; 자소맵 = null; 알림(); return; }
        끄기.push(F.onSnapshot(F.query(F.collection(fs, 'erp_purprices'), F.where('status', '==', '완료')), function(sn){
          var o = new Map(); sn.docs.forEach(function(d){ var x = d.data(); if(x.ylwGone) return; var c = 트(x.code).toLowerCase(), v = 별명(트(x.vendor)); if(!c) return;
            if(!o.has(c)) o.set(c, []); if(v && o.get(c).indexOf(v) < 0) o.get(c).push(v); });
          맵 = o; 알림(); }, function(e){ console.warn('구매처 읽기 못 함', e); 맵 = null; 알림(); }));
        var 자재받음 = function(들){
          var o = new Map(), s = new Map(); 들.forEach(function(x){ if(x.ylwGone) return; var c = 트(x.code); if(!c || o.has(c)) return;
            var 길 = 트(x.small).split('>').map(트); var z = { code:c, name:트(x.name), spec:트(x.spec), big:길[0] || '', sm:길[길.length - 1] || '' };
            o.set(c, z); if(!s.has(c.toLowerCase())) s.set(c.toLowerCase(), z); });
          자맵 = o; 자소맵 = s; 알림(); };
        if(업자리){ 단추떼기 = window.폼업데이트.달기(document.querySelector(업자리), Object.assign({ F:F, 보는:fs, 폼:function(){ return fs; },
          바뀜:function(v){ if(v) 자재받음(window.폼업데이트.자재.풀기(v)); else { 자맵 = null; 자소맵 = null; 알림(); } } }, window.폼업데이트.자재)); return; }
        끄기.push(F.onSnapshot(F.query(F.collection(fs, 'erp_materials'), F.where('status', '==', '완료')), function(sn){ 자재받음(sn.docs.map(function(d){ return d.data(); })); }, function(e){ console.warn('등록완료 자재 읽기 못 함', e); 자맵 = null; 자소맵 = null; 알림(); }));
      });
    }).catch(function(e){ console.warn('구매처 불러오기', e); });
  }
  if(document.readyState === 'complete') setTimeout(시작, 0); else window.addEventListener('load', function(){ setTimeout(시작, 0); });
  function 자재(c){ c = 트(c); if(!c || !자맵) return null; return 자맵.get(c) || 자소맵.get(c.toLowerCase()) || null; }
  function 완료(c){ c = 트(c); if(!c || !자맵) return null; return !!자재(c); }
  function 업(c){ return 맵 ? (맵.get(트(c).toLowerCase()) || []).slice() : null; }
  function 왜(c){ return 완료(c) === false ? '입력폼 자재등록 완료 아님 — ' + 트(c) : ''; }
  window.구매처 = { 업:업, 완료:완료, 왜:왜, 자재:자재,
    자재들:function(){ return 자맵 ? Array.from(자맵.values()) : null; },
    줄:function(c, 더){ var u = 업(c) || []; return Object.assign({ v:트(c), 업:u, 덧:u.join(' · ') }, 더 || {}); },
    거름:function(번들){ return (번들 || []).filter(function(c){ return 완료(c) === true; }); },
    칠:function(el, c){ if(!el) return; var w = 왜(c); el.classList.toggle('등록아님', !!w);
      if(w){ if(el.dataset.등록아님말 == null) el.dataset.등록아님말 = el.title || ''; el.title = w + (el.dataset.등록아님말 ? '\n' + el.dataset.등록아님말 : ''); }
      else if(el.dataset.등록아님말 != null){ el.title = el.dataset.등록아님말; delete el.dataset.등록아님말; } },
    듣기:function(f){ 듣는이.push(f); }, 읽음:function(){ return !!자맵; } };
})();
