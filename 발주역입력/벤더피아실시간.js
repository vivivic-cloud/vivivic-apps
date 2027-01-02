/* 발주역입력 — 벤더피아 단품 **실시간 검색** 다리 (11-18) · 재단·이룸산업·로앤 페이지가 같이 쓴다.
   검색을 창고 사본(`납품내역_단품목록`)이 아니라 벤더피아연동을 통해 벤더피아 단품관리에서 바로. 확장 내려받기·덮어쓰기 없이.

   길(확장 덮어쓰기 없음):
     이 페이지가 `window.open` 으로 연 벤더피아 탭(창 이름 `vp단품관리`)에서는 깔린 벤더피아연동이 깃의 `벤더피아연동/vp-data.js` 를 넣는다.
     그 글이 연 쪽(이 페이지)에 `{__vp:"단품창"}` 인사를 보내고, 이 페이지가 `{__vp:"단품찾기", 표, 낱말}` 을 보내면
     사용자 벤더피아 로그인 그대로 단품관리 검색 폼에 조회 한 번 → `{__vp:"단품찾기답", 표, 로그인, 줄:[[단품코드, 단품명, 판매상태]]}`.
     · 이 페이지를 새로고침해도 그 탭이 열려 있으면 다시 인사가 와서 이어진다(숨은 탭은 크롬이 타이머를 늦춰 1분까지 걸릴 수 있다).
     · 창끼리 주고받는 것뿐 — 창고·URL 에 아무것도 안 남긴다. 받는 집은 벤더피아(`https://vendorpia.com`·`www`)만.
   쓰는 법(페이지):
     VP실시간.열기()            — 누름(사용자 손) 안에서 부른다. 이어진 탭이 없고 확장이 깔린 크롬이면 벤더피아 단품관리 탭을 한 번 연다(이 쪽 열린 동안 한 번).
     VP실시간.찾기(검색어) → Promise<null | {로그인, 줄}>   — 이어진 탭이 없거나 15초 안에 답이 없으면 null(→ 페이지는 사본 그대로).
     VP실시간.됨()              — 마지막 답이 로그인·목록이었나(작은 표시용).
     VP실시간.입고(구매사들) → Promise<{로그인, 줄, 까닭}>   — (12-23 수입관리) 그 구매사들의 구매입고. 누름 안에서 부른다. 줄 = [구매사명, PO번호, 입고일자, 단품코드, 단품명, 발주수량, 입고수량, 구매발주명]
                                  단가는 없다(12-25 뺌). 수입관리가 창고 `_구매입고` 에 남겨 확장 없는 기기에서 읽는다 — 단가를 다시 넣지 말 것.
     VP실시간.발주자료(구매사들, 코드들, 알림(글)) → Promise<{로그인, 까닭, 부, 단, 발주, 제목들}>   — (12-28 수입관리 발주추천) 양품수·기간별 출고수량·안 들어온 구매발주(꼴 = vp-data.js `발주자료받기`). 단가 없음. 누름 안에서 부른다. 40초쯤.
     VP실시간.갱신(알림(글)) → Promise<{됨, 까닭}>   — (12-26 공용 「벤더피아 업데이트」, shared/벤더피아업데이트.js) 그 탭의 단품관리(goods.js `VP목록갱신`)에 단품·재고·상품을 모두 새로 받아
                                  공용 창고에 저장하게 한다. 누름 안에서 부른다. 탭이 없으면 열고(끝나면 닫음), 로그인 화면이면 로그인할 때까지 5분 기다린다.
     VP실시간.낱말(검색어)      — 벤더피아에 보낼 낱말들(긴 낱말 → 긴 한글 조각). */
(() => {
  if (window.VP실시간) return;
  const 벤더피아집 = /^https:\/\/(www\.)?vendorpia\.com$/;
  const 창이름 = 'vp단품관리', 단품관리주소 = 'https://vendorpia.com/System/Master/goods.aspx';
  if (window.name === 창이름) window.name = '';   /* 12-28 벤더피아 탭에서 메인 박스(수입관리·주문관리)로 넘어온 쪽 — 이름이 남으면 `window.open('', 창이름)` 이 벤더피아 탭 대신 이 쪽을 잡아 못 이어짐 */
  let 창 = null, 창집 = 'https://vendorpia.com', 인사때 = 0, 열었나 = false, 마지막 = null;
  let 갱신창 = null;   /* 목록을 새로 받을 수 있는 쪽(단품관리·상품관리·재고조회)이 떠 있는 창 */
  const 기다림 = new Map(), 알림들 = new Set(), 인사들 = new Set();
  addEventListener('message', e => {
    if (!벤더피아집.test(e.origin) || !e.data || !e.source) return;
    if (e.data.__vp === '단품창') {
      const 처음 = !인사때 || 창 !== e.source;
      창 = e.source; 창집 = e.origin; 인사때 = Date.now();
      if (e.data.갱신) 갱신창 = e.source; else if (갱신창 === e.source) 갱신창 = null;
      인사들.forEach(f => f(e.data));
      try { sessionStorage.setItem(탭표, String(인사때)); } catch (er) {}
      if (처음) 알림들.forEach(f => { try { f(); } catch (er) {} });
      return;
    }
    if (e.data.__vp === '단품찾기답' || e.data.__vp === '구매입고답' || e.data.__vp === '발주자료답' || e.data.__vp === '구매발주답' || e.data.__vp === '목록갱신답' || e.data.__vp === '출고주문답' || e.data.__vp === '확정주문답' || e.data.__vp === '주문추적답' || e.data.__vp === '새상품답') { const f = 기다림.get(e.data.표); if (f) f(e.data); }
  });
  const 이어짐 = () => { try { return !!창 && !창.closed && 인사때 > 0; } catch (e) { return false; } };
  const 확장있나 = () => document.documentElement.hasAttribute('data-벤더피아연동');
  /* 이 탭이 전에 벤더피아 탭과 이어졌으면(sessionStorage) 새로고침 뒤엔 그 탭의 인사를 기다린다 — 숨은 탭은 크롬이 타이머를 늦춰 1분까지.
     그동안 `window.open('', 이름)` 을 부르면 그 탭이 앞으로 튀어나오므로 70초는 안 부른다(그사이 검색은 사본, 인사가 오면 바로 실시간). */
  const 탭표 = 'vp단품탭', 뜬때 = Date.now();
  function 열기() {
    if (이어짐() || 열었나 || !확장있나()) return;
    let 전 = null; try { 전 = sessionStorage.getItem(탭표); } catch (e) {}
    if (전 && Date.now() - 뜬때 < 70000) return;
    열었나 = true;
    let w = null;
    try { w = window.open('', 창이름); } catch (e) {}
    if (!w) return;
    let 새것 = false;
    try { 새것 = w.location.href === 'about:blank'; } catch (e) {}   /* 벤더피아 탭이 이미 있으면 남의 집이라 못 읽는다 */
    if (새것) w.location.href = 단품관리주소;
    else try { w.postMessage({ __vp: '단품안녕' }, '*'); } catch (e) {}
    try { sessionStorage.setItem(탭표, String(Date.now())); } catch (e) {}
    try { window.focus(); } catch (e) {}
  }
  function 낱말(검색어) {
    const 글 = String(검색어 || '').replace(/\s+/g, ' ').trim();
    const 들 = [];
    const 넣 = w => { if (w && w.length >= 2 && !들.includes(w)) 들.push(w); };
    넣([...글.split(' ')].sort((a, b) => b.length - a.length)[0]);
    넣([...(글.match(/[가-힣]+/g) || [])].sort((a, b) => b.length - a.length)[0]);
    return 들.slice(0, 2);
  }
  function 찾기(검색어) {
    const 들 = 낱말(검색어);
    if (!이어짐() || !들.length) return Promise.resolve(null);
    return new Promise(풀 => {
      const 표 = Math.random().toString(36).slice(2);
      const 끝 = 답 => { 기다림.delete(표); clearTimeout(시); 풀(답); };
      const 시 = setTimeout(() => { 마지막 = null; 끝(null); }, 15000);
      기다림.set(표, 답 => {
        마지막 = 답.로그인 === true ? '됨' : 답.로그인 === false ? '로그인' : null;
        끝(답.로그인 === true || 답.로그인 === false ? { 로그인: 답.로그인, 줄: Array.isArray(답.줄) ? 답.줄 : [] } : null);
      });
      try { 창.postMessage({ __vp: '단품찾기', 표, 낱말: 들 }, 창집); } catch (e) { 끝(null); }
    });
  }
  async function 입고(구매사들) {
    if (!확장있나()) return { 로그인: null, 줄: [], 까닭: '벤더피아연동 확장이 없는 브라우저' };
    열기();
    for (let i = 0; i < 160 && !이어짐(); i++) await new Promise(풀 => setTimeout(풀, 500));   /* 숨은 탭의 인사는 1분까지 걸릴 수 있음 */
    if (!이어짐()) return { 로그인: null, 줄: [], 까닭: '벤더피아 탭과 이어지지 않음' };
    return new Promise(풀 => {
      const 표 = Math.random().toString(36).slice(2);
      const 끝 = 답 => { 기다림.delete(표); clearTimeout(시); 풀(답); };
      const 시 = setTimeout(() => 끝({ 로그인: null, 줄: [], 까닭: '벤더피아 답 없음 — 열린 벤더피아 탭을 새로고침해 주세요' }), 120000);
      기다림.set(표, 답 => 끝({ 로그인: 답.로그인, 줄: Array.isArray(답.줄) ? 답.줄 : [], 까닭: 답.까닭 || '' }));
      try { 창.postMessage({ __vp: '구매입고찾기', 표, 구매사들 }, 창집); } catch (e) { 끝({ 로그인: null, 줄: [], 까닭: '벤더피아 탭과 이어지지 않음' }); }
    });
  }
  const 발주자료 = (구매사들, 코드들, 알림) => 묻기({ __vp: '발주자료찾기', 구매사들, 코드들 }, 알림);
  const 출고주문 = (날, 알림) => 묻기({ __vp: '출고주문찾기', 날 }, 알림);   /* 2027-01-01 입력폼 「벤더피아 주문」 — 그날 나간 주문. 꼴 = vp-data.js `출고주문받기` */
  const 확정주문 = (날, 알림) => 묻기({ __vp: '확정주문찾기', 날 }, 알림);   /* 2027-01-02 입력폼 「벤더피아 주문」 — 그날 주문확정된 주문과 그날 등록된 반품 */
  const 주문추적 = (것, 알림) => 묻기({ ...것, __vp: '주문추적찾기' }, 알림);   /* 전에 불러온 확정 주문의 배송출발·취소 */
  const 새상품 = (매입처들, 알림) => 묻기({ __vp: '새상품찾기', 매입처들 }, 알림);   /* 2027-01-01 입력폼 「벤더피아 새 상품」. 꼴 = vp-data.js `새상품받기` */
  /* 12-28 발주확정 — 일 '준비' = 구매발주 목록·창고 이름 · '등록' = 구매발주 등록(결과 등록됨·다름·안됨·모름). 꼴 = vp-data.js 「발주확정」 */
  const 구매발주 = (일, 것, 알림) => 묻기({ ...것, __vp: '구매발주', 일 }, 알림);
  async function 묻기(몸, 알림 = () => {}) {
    if (!확장있나()) return { 로그인: null, 까닭: '확장없음' };
    열기(); 알림('벤더피아와 잇는 중…');
    for (let i = 0; i < 160 && !이어짐(); i++) await new Promise(풀 => setTimeout(풀, 500));
    if (!이어짐()) return { 로그인: null, 까닭: '벤더피아 탭과 이어지지 않음' };
    return new Promise(풀 => {
      const 표 = Math.random().toString(36).slice(2);
      let 시 = 0;
      const 끝 = 답 => { 기다림.delete(표); clearTimeout(시); 풀(답); };
      const 살아 = () => { clearTimeout(시); 시 = setTimeout(() => 끝({ 로그인: null, 까닭: '벤더피아 답 없음. 열린 벤더피아 탭을 새로고침해 주세요' }), 90000); };
      기다림.set(표, d => { if (d.말) { 살아(); 알림(d.말); } else 끝(d); });
      살아();
      try { 창.postMessage({ ...몸, 표 }, 창집); } catch (e) { 끝({ 로그인: null, 까닭: '벤더피아 탭과 이어지지 않음' }); }
    });
  }
  /* 숨은 탭은 되풀이 타이머가 1분까지 늦어지므로 기다림은 타이머가 아니라 벤더피아 탭이 2초마다 보내는 인사에 맞춘다 */
  function 갱신창기다리기(위, 알림) {
    return new Promise(풀 => {
      let 딴쪽 = 0;
      const 끝 = 까닭 => { clearTimeout(시); 인사들.delete(본); 풀(까닭); };
      const 시 = setTimeout(() => 끝('벤더피아 단품관리가 열리지 않았습니다'), 300000);
      const 본 = d => {
        if (갱신창) return 끝('');
        if (d.로그인칸) { 딴쪽 = 0; 알림('열린 벤더피아 창에서 로그인해 주세요. 로그인하면 이어서 받습니다', true); return; }
        if (!딴쪽) { 딴쪽 = Date.now(); return; }
        if (Date.now() - 딴쪽 > 6000) { 딴쪽 = 0; try { 위.location.href = 단품관리주소; } catch (e) {} }   /* 로그인 뒤 첫 화면 등 — 단품관리로 */
      };
      인사들.add(본);
    });
  }
  async function 갱신(알림 = () => {}) {
    if (!확장있나()) return { 됨: false, 까닭: '벤더피아연동이 있는 크롬에서 눌러 주세요' };
    let 위 = null, 연 = false;
    if (!갱신창 || 갱신창.closed) {
      갱신창 = null;
      위 = 이어짐() ? 창.top : window.open('', 창이름);
      if (!위) return { 됨: false, 까닭: '벤더피아 창이 막혔습니다. 팝업을 허용해 주세요' };
      try { 연 = 위.location.href === 'about:blank'; } catch (e) {}
      위.location.href = 단품관리주소;
      try { sessionStorage.setItem(탭표, String(Date.now())); } catch (e) {}
      const 까닭 = await 갱신창기다리기(위, 알림);
      if (까닭) return { 됨: false, 까닭 };
    }
    알림('벤더피아에서 받는 중…');
    const 답 = await new Promise(풀 => {
      const 표 = Math.random().toString(36).slice(2);
      let 시 = 0;
      const 끝 = x => { 기다림.delete(표); clearTimeout(시); 풀(x); };
      const 살아 = () => { clearTimeout(시); 시 = setTimeout(() => 끝({ 됨: false, 까닭: '벤더피아 창에서 답이 없습니다. 다시 눌러 주세요' }), 120000); };
      기다림.set(표, d => { if (d.말) { 살아(); 알림(d.말); } else 끝({ 됨: d.됨 === true, 까닭: d.까닭 || '' }); });
      살아();
      try { 갱신창.postMessage({ __vp: '목록갱신', 표 }, 창집); } catch (e) { 끝({ 됨: false, 까닭: '벤더피아 창과 이어지지 않았습니다' }); }
    });
    if (연 && 답.됨) {
      try { sessionStorage.removeItem(탭표); } catch (e) {}
      위.close(); 창 = 갱신창 = null; 인사때 = 0;
    }
    return 답;
  }
  window.VP실시간 = { 열기, 찾기, 입고, 발주자료, 출고주문, 확정주문, 주문추적, 새상품, 구매발주, 갱신, 낱말, 이어짐, 됨: () => 마지막 === '됨', 로그인필요: () => 마지막 === '로그인', 이으면: f => 알림들.add(f) };
})();
