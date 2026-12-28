/* 담당자자료.js v2 (12-23 · v2 12-27 창고() = 입력폼 로그인 창고 {F, fs, uid} | null) — 금액이 든 온전한 문서 = 담당자 전용 칸 erp_prices/{이름}_{달}. 저장소 규칙이 입력폼 승인된 로그인만 읽게 한다.
   사장님 「벤더피아 로그인되고 입력폼에 승인된사람ㅁ만」 · 「다 닫아요」. 열린 자리(artifacts)의 같은 문서 = 금액 칸만 빈칸.
   벤더피아 로그인 = 화면 조건(단가막.js 흐림). 로그인·로그아웃은 안 함(입력폼 앱 이름 'erp-input' 로그인을 같이 씀).
   담당자자료.문서(이름, 달, 열린읽기) → 문서 스냅샷 · 담당자자료.모음(이름) → Map(달 → 자료), 승인 안 됐으면 빈 Map */
window.담당자자료 = (() => {
  const V = 'https://www.gstatic.com/firebasejs/11.2.0/';
  const 약 = (async () => {
    const [A, U, F] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]);
    const app = A.getApps().find(a => a.name === 'erp-input') || A.initializeApp({ apiKey:'AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs', authDomain:'vivivic-4b7ef.firebaseapp.com', projectId:'vivivic-4b7ef',
      storageBucket:'vivivic-4b7ef.firebasestorage.app', messagingSenderId:'830175660542', appId:'1:830175660542:web:9054030480c8280af8d8af' }, 'erp-input');
    const auth = U.getAuth(app); await auth.authStateReady();
    return auth.currentUser && !auth.currentUser.isAnonymous ? { F, fs:F.getFirestore(app), uid:auth.currentUser.uid } : null;
  })().catch(() => null);
  return {
    창고: () => 약,
    async 문서(이름, 달, 열린읽기){
      const x = await 약;
      if(x) try{ const s = await x.F.getDoc(x.F.doc(x.fs, 'erp_prices', 이름 + '_' + 달)); if(s.exists()) return s; }catch(e){}
      return 열린읽기();
    },
    async 모음(이름){
      const x = await 약, m = new Map(); if(!x) return m;
      try{ const { collection, query, where, documentId, getDocs } = x.F;
        (await getDocs(query(collection(x.fs, 'erp_prices'), where(documentId(), '>=', 이름 + '_'), where(documentId(), '<', 이름 + '_\uf8ff')))).docs.forEach(d => m.set(d.id.slice(이름.length + 1), d.data())); }catch(e){}
      return m;
    } };
})();
