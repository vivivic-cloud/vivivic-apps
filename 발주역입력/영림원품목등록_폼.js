/* 영림원품목등록 — 창고·입력폼 로그인(모듈) · 영림원품목등록.html · 영림원품목등록_등록중.html 같이 씀(v2.199.0). */
    import { initializeApp } from "https://www.gstatic.com/firebasejs/11.2.0/firebase-app.js";
    import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.2.0/firebase-auth.js";
    import { getFirestore, doc, getDoc, getDocs, setDoc, collection, onSnapshot, query, where, deleteField, runTransaction, writeBatch } from "https://www.gstatic.com/firebasejs/11.2.0/firebase-firestore.js";
    import * as FS from "https://www.gstatic.com/firebasejs/11.2.0/firebase-firestore.js";
    const 설정 = {
        apiKey: "AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs",
        authDomain: "vivivic-4b7ef.firebaseapp.com",
        projectId: "vivivic-4b7ef",
        storageBucket: "vivivic-4b7ef.firebasestorage.app",
        messagingSenderId: "830175660542",
        appId: "1:830175660542:web:9054030480c8280af8d8af"
    };
    const app = initializeApp(설정);
    /* v2.199.0 등록중 쪽(window.작업쪽) = 입력폼 목록을 처음 한 번만 화면에 넣음 · 뒤 변동은 받아만 두고(새로고침 단추 색) 새로고침 때 넣음 — 분배 방 사장님 「작업 중 입력폼이 바뀌어도 자동 반영 안 함」
       기존 쪽 = onSnapshot 그대로. 원천 = [{q, ok, 넣은글, 최신, 최신글}] · 글 = 문서 id·값 차례 고정 글자 */
    const 고정 = !!window.작업쪽, 원천 = [];
    const 고른글 = v => v && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.map(고른글).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + 고른글(v[k])).join(',') + '}') : JSON.stringify(v);
    const 스글 = s => s.docs.map(d => d.id + '\u0001' + 고른글(d.data())).sort().join('\n');
    function 폼듣(q, 받, bad, 빈무시){   /* v2.276.0 빈무시 = 서버 답 전(저장본) 빈 목록은 안 넣음 — 공정흐름만 */
        const 빈 = s => 빈무시 && !s.docs.length && s.metadata && s.metadata.fromCache, ok = s => { if (!빈(s)) 받(s); };
        if (!고정) return onSnapshot(q, ok, bad);
        const z = { q, ok, bad, 넣은글:null, 최신:null, 최신글:null }; 원천.push(z);
        const 끄 = onSnapshot(q, s => { if (빈(s)) return; const 글 = 스글(s); z.최신 = s; z.최신글 = 글;
            if (z.넣은글 === null) { z.넣은글 = 글; ok(s); } else if (글 !== z.넣은글 && window.폼변동알림) window.폼변동알림(); },
            e => { if (z.넣은글 === null) { z.넣은글 = '#오류'; bad(e); } });
        return () => { 끄(); const i = 원천.indexOf(z); if (i >= 0) 원천.splice(i, 1); };
    }
    window.폼원천바뀜 = () => 원천.some(z => z.최신글 !== null && z.넣은글 !== null && z.최신글 !== z.넣은글);
    window.폼원천새로받기 = () => Promise.all(원천.map(z => getDocs(z.q).then(s => ({ z, s, 글:스글(s) }))));   /* 등록저장 직전·새로고침 = 한 번 새로 받음 */
    window.폼원천다름 = 목 => { 목.forEach(o => { o.z.최신 = o.s; o.z.최신글 = o.글; }); return 목.some(o => o.글 !== o.z.넣은글); };
    window.폼원천넣기 = 목 => { 목.forEach(o => { if (!원천.includes(o.z)) return; o.z.최신 = o.s; o.z.최신글 = o.글; if (o.글 !== o.z.넣은글) { o.z.넣은글 = o.글; o.z.ok(o.s); } }); };
    const auth = getAuth(app);
    /* v2.2.0 입력폼(영림원외주입력 — 앱 이름 'erp-input') 로그인을 같이 씀 — 보드매입현황 v1.20 과 같은 길: 자재등록(erp_materials) status 완료만 읽기.
       로그인·로그아웃·쓰기 안 함 · 로그인이 없거나 못 읽으면 공개 사본(발주역입력_영림원폼 결과 자재 완료). */
    let 폼auth, 폼db;
    try{
        폼auth = getAuth(initializeApp(설정, 'erp-input')); 폼db = getFirestore(폼auth.app);
        let 끄기 = null, 끄기2 = null, 끄기3 = null, 끄기4 = null, 흐름다시 = null;
        onAuthStateChanged(폼auth, (u) => {
            window.폼로그인 = !!(u && !u.isAnonymous);   /* v2.186.0 로그인 여부(쓰기지킴 로그인필요) */
            if (window.__끄기10) { window.__끄기10(); window.__끄기10 = null; }
            { const 받음10 = (줄) => { window.폼공정완료대기 = [줄]; if (window.폼공정완료받음) window.폼공정완료받음(줄); };   /* v2.186.0 입력폼 공정등록(erp_processes) 완료 — 공개 _공정 사본 대신 */
              if (!u || u.isAnonymous) 받음10(null); else window.__끄기10 = 폼듣(query(collection(폼db, 'erp_processes'), where('status', '==', '완료')), s => 받음10(s.docs.map(d => d.data())), () => 받음10(null)); }
            if (끄기) { 끄기(); 끄기 = null; }
            if (끄기2) { 끄기2(); 끄기2 = null; }
            if (끄기3) { 끄기3(); 끄기3 = null; } clearTimeout(흐름다시);
            { const 받음12 = x => { window.폼조립단가대기 = [x]; if (window.폼조립단가받음) window.폼조립단가받음(x); };   /* 조립비·철물비 = 담당자 전용 칸 */
              if (window.__끄기12) { window.__끄기12(); window.__끄기12 = null; }
              if (!u || u.isAnonymous) 받음12(null); else window.__끄기12 = onSnapshot(doc(폼db, 'erp_prices', '조립단가'), d => 받음12(d.exists() ? d.data() : null), () => 받음12(null)); }
            const 받음 = (줄, 왜) => { window.폼자재대기 = [줄, 왜]; if (window.폼자재받음) window.폼자재받음(줄, 왜); };
            /* v2.5.0 입력폼 거래처등록(erp_vendors) status 완료 — 기본구매처(업체 이름 맞춤 · 반제품 외주가공 드롭) */
            const 받음2 = (줄, 왜) => { window.폼거래처대기 = [줄, 왜]; if (window.폼거래처받음) window.폼거래처받음(줄, 왜); };
            /* v2.22.0 입력폼 공정흐름(erp_flows) status 완료 — 공정흐름 드롭 */
            const 받음3 = (줄, 왜) => { window.폼공정대기 = [줄, 왜]; if (window.폼공정받음) window.폼공정받음(줄, 왜); };
            /* v2.36.0 입력폼 구매단가등록(erp_purprices) status 완료 — 합판·필름 드롭 구매처 */
            const 받음4 = (줄, 왜) => { window.폼구매단가대기 = [줄, 왜]; if (window.폼구매단가받음) window.폼구매단가받음(줄, 왜); };
            /* v2.52.0 입력폼 워크센터등록(erp_workcenters) status 완료 — 제품별공정별워크센터등록 워크센터 드롭 */
            const 받음5 = (줄, 왜) => { window.폼워크센터대기 = [줄, 왜]; if (window.폼워크센터받음) window.폼워크센터받음(줄, 왜); };
            /* v2.54.0 입력폼 품목대중소분류정의(erp_classes) status 완료 — 자재등록(재공품) 대·중·소 대조 */
            const 받음6 = (줄, 왜) => { window.폼분류대기 = [줄, 왜]; if (window.폼분류받음) window.폼분류받음(줄, 왜); };
            /* v2.69.0 입력폼 창고등록(erp_warehouses) status 완료 — 본사창고관리 대조 */
            const 받음7 = (줄, 왜) => { window.폼창고대기 = [줄, 왜]; if (window.폼창고받음) window.폼창고받음(줄, 왜); };
            /* v2.78.0 입력폼 부서등록(erp_depts) status 완료 — 본사창고관리 현장부서 드롭(입력폼 창고등록 현장부서 dl-depts 와 같은 출처) */
            const 받음8 = (줄, 왜) => { window.폼부서대기 = [줄, 왜]; if (window.폼부서받음) window.폼부서받음(줄, 왜); };
            /* v2.122.0 입력폼 품목등록(erp_items) status 완료 — 워크센터 기본값 제품별 제품 드롭 */
            const 받음9 = (줄, 왜) => { window.폼품목대기 = [줄, 왜]; if (window.폼품목받음) window.폼품목받음(줄, 왜); };
            if (window.__끄기9) { window.__끄기9(); window.__끄기9 = null; }
            if (!u) 받음9(null, '입력폼 로그인 없음');
            if (window.__끄기8) { window.__끄기8(); window.__끄기8 = null; }
            if (window.__끄기7) { window.__끄기7(); window.__끄기7 = null; }
            if (window.__끄기6) { window.__끄기6(); window.__끄기6 = null; }
            if (window.__끄기5) { window.__끄기5(); window.__끄기5 = null; }
            if (!u) { 받음(null, '입력폼 로그인 없음'); 받음2(null, '입력폼 로그인 없음'); 받음3(null, '입력폼 로그인 없음'); 받음4(null, '입력폼 로그인 없음'); 받음5(null, '입력폼 로그인 없음'); 받음6(null, '입력폼 로그인 없음'); 받음7(null, '입력폼 로그인 없음'); 받음8(null, '입력폼 로그인 없음'); return; }
            끄기 = 폼듣(query(collection(폼db, 'erp_materials'), where('status', '==', '완료')),
                s => 받음(s.docs.map(d => d.data()), ''), e => 받음(null, (e && (e.code || e.message)) || ''));
            끄기2 = 폼듣(query(collection(폼db, 'erp_vendors'), where('status', '==', '완료')),
                s => 받음2(s.docs.map(d => d.data()), ''), e => 받음2(null, (e && (e.code || e.message)) || ''));
            if (끄기4) { 끄기4(); 끄기4 = null; }
            끄기4 = 폼듣(query(collection(폼db, 'erp_purprices'), where('status', '==', '완료')),
                s => 받음4(s.docs.map(d => d.data()), ''), e => 받음4(null, (e && (e.code || e.message)) || ''));
            window.__끄기6 = 폼듣(query(collection(폼db, 'erp_classes'), where('status', '==', '완료')),
                s => 받음6(s.docs.map(d => d.data()), ''), e => 받음6(null, (e && (e.code || e.message)) || ''));
            window.__끄기7 = 폼듣(collection(폼db, 'erp_warehouses'),   /* v2.150.0 모든 상태 — 완료만 예전대로 · 상태 = 창고 등록 칸 */
                s => { const 모 = s.docs.map(d => d.data()); window.폼창고상태 = 모; 받음7(모.filter(r => r.status==='완료'), ''); }, e => { window.폼창고상태 = null; 받음7(null, (e && (e.code || e.message)) || ''); });
            window.__끄기9 = 폼듣(query(collection(폼db, 'erp_items'), where('status', '==', '완료')),
                s => 받음9(s.docs.map(d => d.data()), ''), e => 받음9(null, (e && (e.code || e.message)) || ''));
            window.__끄기8 = 폼듣(query(collection(폼db, 'erp_depts'), where('status', '==', '완료')),
                s => 받음8(s.docs.map(d => d.data()), ''), e => 받음8(null, (e && (e.code || e.message)) || ''));
            window.__끄기5 = 폼듣(collection(폼db, 'erp_workcenters'),   /* v2.150.0 모든 상태 — 완료만 예전대로 · 상태 = 워크센터 등록 칸 */
                s => { const 모 = s.docs.map(d => d.data()); window.폼워크센터상태 = 모; 받음5(모.filter(r => r.status==='완료'), ''); }, e => { window.폼워크센터상태 = null; 받음5(null, (e && (e.code || e.message)) || ''); });
            /* v2.208.0 분배 방(사장님 「등록저장 버튼 옆에 입력폼의 실제 등록대기·저장 전 목록이 있는지 여부」) — 입력폼 문서 중 대기·진행중·수정대기·오류(모든 출처) · 늘 지금 상태(두 쪽 모두 onSnapshot) · 읽기만 · 꼴 = {컬렉션:[{id, st, bd, 번}]} · 못 읽음 = null + 폼열린못 */
            if (window.__끄기11) { window.__끄기11(); window.__끄기11 = null; }
            window.폼열린 = null; window.폼열린못 = u && !u.isAnonymous ? '' : '입력폼 로그인 없음';
            if (u && !u.isAnonymous) { const 컬 = ['erp_items','erp_materials','erp_boms','erp_itemflows','erp_itemmats','erp_itemwcs','erp_contracts','erp_warehouses','erp_workcenters','erp_classes','erp_depts','erp_processes','erp_flows'], 값 = {}, 끄 = [];
                const 알림 = () => { if (window.폼열린받음) window.폼열린받음(); };
                for (const c of 컬) 끄.push(onSnapshot(query(collection(폼db, c), where('status', 'in', ['대기','진행중','수정대기','오류'])),
                    q => { 값[c] = q.docs.map(d => { const x = d.data() || {}; return { id:d.id, st:x.status, bd:x.bd || null, 번:String(x.code || x.pcode || x.name || x.vendor || ''), 경:c === 'erp_classes' ? [x.big, x.mid, x.name].map(v => String(v ?? '').trim()).join('>') : '' }; }); window.폼열린 = 컬.every(k => 값[k]) ? Object.assign({}, 값) : null; 알림(); },
                    e => { window.폼열린 = null; window.폼열린못 = String((e && (e.code || e.message)) || '못 읽음'); 알림(); }));
                window.__끄기11 = () => 끄.forEach(f => f()); }
            else if (window.폼열린받음) window.폼열린받음();
            /* v2.276.0 공정흐름 = 읽기 오류면 지켜보기가 끊긴 채 남던 것 → 3초부터 늘려(최대 1분) 다시 이음 */
            const 흐름구독 = 쉼 => { 끄기3 = 폼듣(query(collection(폼db, 'erp_flows'), where('status', '==', '완료')),
                s => { 쉼 = 3000; 받음3(s.docs.map(d => d.data()), ''); },
                e => { 받음3(null, (e && (e.code || e.message)) || ''); if (u.isAnonymous) return;
                    clearTimeout(흐름다시); 흐름다시 = setTimeout(() => { if (끄기3) 끄기3(); 흐름구독(Math.min(쉼 * 2, 60000)); }, 쉼); }, true); };
            흐름구독(3000);
        });
    }catch(e){ window.폼자재대기 = [null, String(e && e.message || e)]; window.폼거래처대기 = [null, String(e && e.message || e)]; window.폼공정대기 = [null, String(e && e.message || e)]; }
    window.db = getFirestore(app);
    window.fbRead = 돈자리.씌움(FS, { doc, getDoc, setDoc, collection, onSnapshot, deleteField, runTransaction, writeBatch });   /* v2.417.0 writeBatch = 보내기 조각만(금액 칸을 나눈 문서는 못 가르니 setDoc 으로) · 금액 자료 = 담당자 전용 칸(shared/돈자리.js) */   /* v2.267.0 runTransaction — 업체단품고름.js 한 번에 쓰기 */   /* v2.234.0 deleteField — 조혼 엣지W·D 지우기 */
    onAuthStateChanged(auth, (u) => {
        if (!u) { signInAnonymously(auth).catch(e => window.목록못읽음('창고에 들어가지 못했습니다', (e&&(e.code||e.message))||'')); return; }
        돈자리.고름(폼auth, 폼db).catch(e => console.warn('돈자리', e)).then(() => { window.목록읽기(); });   /* 입력폼 로그인이면 창고도 그 로그인으로 */
    });
