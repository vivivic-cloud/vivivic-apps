/* 입력폼·발주역입력의 구글 로그인을 에이엠티·조혼가구가 그대로 이어받는다 (12-16 사장님 「이 구글 로그인 한번으로 연결이 가능하게」).
   같은 주소라 이 크롬에 저장된 로그인(앱 이름 'erp-input')이 보인다 — 읽기만, 여기서 로그인·로그아웃 안 함.
   자료 접속(기본 앱 = 익명)은 그대로 두고 「누구인지」(_myAccount 의 uid·email)와 머리 이름만 바꾼다.
   기본 앱까지 구글로 바꾸지 말 것 — 기본 앱 로그인은 발주역입력·납품내역 등 다른 쪽과 한 벌이다.
   에이엠티 계정(이메일·비밀번호)으로 들어온 창은 건드리지 않는다. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.2.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.2.0/firebase-auth.js";

/* 돌려주는 함수 = 익명으로 들어온 뒤 한 번 부른다. 그 뒤 구글 로그인·로그아웃은 저절로 따라간다. */
export function 구글이어받기(설정, auth) {
    let 구글 = null;
    const 맞춤 = () => {
        const 나 = auth.currentUser;
        if (!나 || !나.isAnonymous || !window._myAccount) return;
        window._myAccount.uid = 구글 ? 구글.uid : 나.uid;
        window._myAccount.email = 구글 ? (구글.email || '') : '';
        const 이름 = document.getElementById('auth-account-email'), 단추 = document.getElementById('auth-logout-btn');
        if (이름) 이름.textContent = 구글 ? (구글.displayName || 구글.email || '') + '님' : '로그인 없이 이용 중';
        if (단추) 단추.style.display = 구글 ? 'none' : '';   // 로그아웃은 입력폼에서
    };
    onAuthStateChanged(getAuth(initializeApp(설정, 'erp-input')), u => {
        구글 = u && u.providerData.some(p => p.providerId === 'google.com') ? u : null;
        맞춤();
    });
    return 맞춤;
}
