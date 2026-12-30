// 로그인 후 화면(index.aspx)을 메뉴 버튼만 있는 빈 페이지로 바꾼다.
// 누르면 그 화면만 따로 연다.
(() => {
  /* ⚠⚠ 10-21 사장님: 「연동 메인메뉴의 CS등록의 경우 배송관리 화면이 아닌 벤더피아 -판매관리-주문관리 화면이 연동되어야 합니다.」
     사장님이 알려 주신 주소: `view-source:https://vendorpia.com/System/Sales/orderMst.aspx` → 주문관리 = 아래 주소.
     10-22 바로잡음: 그 화면은 **벤더피아 원래 화면이 아니라 우리 배송관리와 같은 꼴**(기간·검색창·표·상담 단추)이고 자료만 주문관리 조회에서 온다 — `불러오기.js` 가 `search.js` 를 보내고 `search.js` 가 가른다.
     비우면 전처럼 배송관리 위에서 CS 판이 열린다. */
  const 주문관리주소 = "/System/Sales/orderMst.aspx";

  const PAGES = [
    { name: "배송관리", url: "/System/Delivery/firmDvList.aspx" },
    /* 12-26 [새 지시 반품스캔 이사] 사장님(그대로): 「반품스캔은 이제 벤더피아 메인메뉴로 옮기고 화이어베이스 업로드가 아닌 벤더피아에 서 직접 자료를 받아오는 방식으로 바꾸자,
         자료연결 방식은 벤더피아의 배송관리에서 CS열에 입력값이 있는 열을 기간 검색으로 보이게 ... 조회전까지는 자료를 불러오지마」
       — 배송관리 쪽 + `#vgRet` → search.js 가 배송관리와 같은 표로 CS 값이 있는 줄만 보인다(조회만) */
    { name: "반품스캔", url: "/System/Delivery/firmDvList.aspx#vgRet" },
    { name: "단품관리", url: "/System/Master/goods.aspx" },
    { name: "상품관리", url: "/System/Master/salesGoods.aspx" },
    { name: "재고조회", url: "/System/Stock/StockList.aspx" },
    /* 12-23 [새 지시 구매입고박스] 사장님(그대로): 「메인에 구매입고 박스를 만들어 벤더피아 재고관리-입고관리-구매입고 의 내용을 구매사명별 박스를 만들어 해당 내용이 월별로 보이게 만들어줘」
       — 주문관리 쪽 + `#vgPow` → search.js 가 구매입고.js 를 부른다(읽기만). 12-08 에 뺀 원래 화면 링크와는 다른 새 화면 */
    { name: "구매입고", url: "/System/Sales/orderMst.aspx#vgPow" },
    /* 12-29 [새 지시 입고오류] 「입고오류 내용 벤더피아연동에 입고오류 메뉴 만들어서 근거와 함께 수정 추천 하고 …」 — 주문관리 쪽 + `#vgErr` → search.js 가 입고오류.js 를 부른다 */
    { name: "입고오류", url: "/System/Sales/orderMst.aspx#vgErr" },
    /* 12-08 [새 지시 메뉴삭제] 「구매입고 구매발주목록 모두 삭제해주세요」 — 「구매입고」(11-02)·「구매발주목록」(11-30) 단추 뺌. 기록 = CLAUDE.md */
    /* ⚠⚠ 10-16 사장님 (이 메뉴 화면을 짚어 보내신 말씀, 그대로): 「**cs등록 항목을 만들어줘**」
         (장부 a1792145842)
       속은 이미 있다 — 배송관리 줄마다 「상담」 단추로 여는 그 판(상담 이력 + 교환·반품·AS 접수).
       **그 판을 메뉴에서도 들어가게** 한다. 길은 배송관리와 같은 쪽이고, 뒤에 `#vgCS` 를 붙여
       그 화면이 **CS등록 판을 바로 열게** 한다(`search.js`).
       ⚠ 꼴은 다른 넷과 **같은 `vp-btn`** 하나다 — 두 벌로 만들지 않는다. */
    { name: "CS등록", url: (주문관리주소 || "/System/Delivery/firmDvList.aspx") + "#vgCS" },
    /* 11-07 [새 지시 CS정산] 「벤더메인 메뉴에 cs정산 메뉴를 만들어 …」 — 주문관리 쪽 + `#vgCal` → search.js 가 cs정산.js 를 부른다 */
    { name: "CS정산", url: "/System/Sales/orderMst.aspx#vgCal" },
    /* 11-16 [새 지시 하우저 메뉴] 「벤더피아 메인에 하우져 메뉴를 만들어서 클릭시 벤피아상품중  배송사가 하우저 인것의 상품들의 정보가 보이게 해줘」
       — 주문관리 쪽 + `#vgHau` → search.js 가 표를 세우고 하우저.js 가 상품관리(배송사 하우저)를 조회만 해 채운다 */
    { name: "하우저", url: "/System/Sales/orderMst.aspx#vgHau" },
    /* 11-27 [새 지시 MD팀] 「벤더피아메인 에 MD팀 메뉴를 만들어서 제공한파일의 기능 그대로 페이지를 만들어 목록을 보여주세요. 제공파일의 제품명열값과 벤더피아상품관리의 상품명버튼과 일치시 해당 버튼이 나타나게해주세요」
       「모든시트 시트별로 구분해서 페이지 보여주세요」 — 주문관리 쪽 + `#vgMD` → search.js 가 MD팀.js 를 부른다(아이엔지홈 제품리스트 4시트) */
    { name: "MD팀", url: "/System/Sales/orderMst.aspx#vgMD" },
    /* 12-08 [새 지시 생산입고] 「벤더피아 메인 메뉴에 생산입고 메뉴를 만들어서 벤더피아 실페이지의 재고관리-입고관리-구매입고 의 자료가 월별-단품명별 중복없는 입고수량이 나타나게해줘 …」
       — 주문관리 쪽 + `#vgProd` → search.js 가 생산입고.js 를 부른다(구매입고 POWList.aspx 2026-01 ~ 오늘, 읽기만). 메뉴 「구매입고」 단추와는 별개(12-08 그 단추는 뺌) */
    { name: "생산입고", url: "/System/Sales/orderMst.aspx#vgProd" },
    /* 12-22 [새 지시 라트관리] 「벤더피아 연동에 라트관리 메뉴 만들어서 들어가면 벤더피아의 실제 라트재고관련 등록이 가능하게 해」
       — 주문관리 쪽 + `#vgLot` → search.js 가 라트관리.js 를 부른다(벤더피아 원래 Lot 화면을 탭으로) */
    { name: "라트관리", url: "/System/Sales/orderMst.aspx#vgLot" },
    /* 12-26 [새 지시 주문관리] 「벤더피아연동에 주문관리 메뉴만들어서 현재 화면 동일한 내용으로 목록화 해주고 2026년1월1일 부터 들어온 주문 의 상품명(코드)와 이곳의 단품과 연결시킬 준비해」
       — 「현재 화면」 = 발주역입력 「발주준비」. 그 화면을 자료만 주문으로 바꿔 연다(`?주문`). 상태가 입력폼 로그인에서 오므로 github.io 쪽 그대로 */
    { name: "주문관리", url: "https://vivivic-cloud.github.io/vivivic-apps/" + encodeURIComponent("발주역입력") + "/" + encodeURIComponent("발주준비.html") + "?" + encodeURIComponent("주문") },
    /* 12-28 사장님(그대로): 「이 수입관리 박스 벤더피아 연동에도 동일하게 만들어줘」
       — 발주역입력 「수입관리」 를 그대로 연다(화면·자료 하나, 고치면 양쪽 같이). `?벤더피아` = 「← 뒤로」 가 이 메인으로 */
    { name: "수입관리", url: "https://vivivic-cloud.github.io/vivivic-apps/" + encodeURIComponent("발주역입력") + "/" + encodeURIComponent("수입관리.html") + "?" + encodeURIComponent("벤더피아") },
    /* 12-30 사장님(그대로): 「입력폼- 벤더피아상품명연결 메뉴 동일한것을 벤더피아연동에 박스로 만들어주세요」
       — 입력폼 그 메뉴를 그대로 연다(화면·자료 하나). `?벤더피아` = 왼쪽 메뉴 없이, 「← 뒤로」 가 이 메인으로 */
    { name: "벤더피아 상품명연결", url: "https://vivivic-cloud.github.io/vivivic-apps/" + encodeURIComponent("영림원외주입력") + "/" + encodeURIComponent("영림원외주입력.html") + "?" + encodeURIComponent("벤더피아") + "#vpnames" },
  ];

  /* 12-23 [새 지시 정사각박스] 사장님(그대로): 「벤더피아연동 현재 메뉴별박스를 정사각 박스로 만들어 깃에배포된 작업대 박스 처럼 나열해줘」 — 그림은 작업대와 같은 lucide 선 그림 */
  const 그림 = {
    배송관리: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    반품스캔: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    단품관리: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    상품관리: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    재고조회: '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>',
    구매입고: '<path d="m16 16 2 2 4-4"/><path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"/><path d="m7.5 4.27 9 5.15"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>',
    입고오류: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    CS등록: '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
    CS정산: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
    하우저: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2"/><path d="M20 18v2"/><path d="M12 4v9"/>',
    MD팀: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    생산입고: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>',
    주문관리: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    수입관리: '<path d="M12 10.189V14"/><path d="M12 2v3"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    "벤더피아 상품명연결": '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    라트관리: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 7v10"/><path d="M12 7v10"/><path d="M17 7v10"/>',
  };

  /* 11-25 [새 지시 지난작업보기] 사장님(그대로): 「메인에 작게 지난작업보기 버튼을 만들어 현재 비요크선불비변경을 그쪽으로 옮겨주세요. 해당 작업은 일회성 메뉴이기 때문에 차후 비슷한 작업이 발생했을때 꺼내 활용할 수 있어야 하니 이 메뉴의 기능이 무엇이고 어떤작업을 했는지 기록해 주세요.」
     일회성 메뉴는 여기에 한 줄 넣는다 → 메인 맨 아래 작은 「지난작업보기」 를 누르면 펼쳐지는 목록에 단추로 나온다(누르면 지금 창, PAGES 와 같음).
     무엇을 했는지 = `지난작업/<이름>.md` · 목록 = CLAUDE.md 「지난작업보기」. */
  const 지난작업 = [
    /* 11-25 [새 지시 비요크선불비변경] 「메인에 이파일을 목록화한 페이지 만들어줘 - 메뉴이름 비요크선불비변경」
       — 주문관리 쪽 + `#vgByk` → search.js 가 표를 세우고 비요크.js 가 올린 .xlsx 를 브라우저 안에서만 읽어 그린다.
       기록 `지난작업/비요크선불비변경.md` */
    { name: "비요크선불비변경", url: "/System/Sales/orderMst.aspx#vgByk" },
  ];

  /* 10-26 [새 지시 새창] 사장님: 「현재 페이지에서 어떤방식으로든 단품관리 상품관리등 링크를 타고 넘어갈때 화면 전환이 아닌 새페이지로 나타나게 해줘」
     → 메뉴 단추를 `target="_blank"` 새 탭으로 열었다.
     ⚠ 12-16 뒤집음 — 사장님: 「벤더피아연동 내부메뉴 누를 때마다 새창이 열리는 문제도 같이 해결해 주세요」 → 메뉴 단추는 **지금 창 그대로**(`_top`), 돌아오기 = 각 화면 「← 메인」. */

  // 로그인된 화면(원래 메뉴에 배송관리가 있는 화면)에서만 바꾼다
  const loggedIn = [...document.querySelectorAll("a")].some((a) => a.textContent.trim() === "배송관리");
  if (!loggedIn) return;

  const root = document.createElement("div");
  root.id = "vp-root";
  root.innerHTML = `
    <div class="box">
      <h1>벤더피아</h1>
      <div class="vp-박스들">${PAGES.map((p) => `<a class="vp-btn" href="${p.url}" target="_top"><svg viewBox="0 0 24 24" aria-hidden="true">${그림[p.name]}</svg>${p.name}</a>`).join("")}</div>
      ${지난작업.length ? `<details class="vp-지난"><summary>지난작업보기</summary>
        ${지난작업.map((p) => `<a class="vp-지난btn" href="${p.url}" target="_top">${p.name}</a>`).join("")}
      </details>` : ""}
    </div>`;
  document.body.appendChild(root);
  document.documentElement.classList.add("vp-clean");

  /* 12-26 [새 지시 조회 전 안 부름] 「자료를 조회전에 불러오는 곳이 있다면 막아줘」 → 여기서 다른 메뉴 목록을 미리 받던 것을 뺐다 */
})();
