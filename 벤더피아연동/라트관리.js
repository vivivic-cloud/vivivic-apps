// 라트관리 — 벤더피아 진짜 Lot 화면을 탭으로 보인다. 메인 메뉴 「라트관리」 = orderMst.aspx#vgLot (search.js 가 부른다)
/* 12-22 [새 지시 라트관리] 사장님(그대로): 「벤더피아 연동에 라트관리 메뉴 만들어서 들어가면 벤더피아의 실제 라트재고관련 등록이 가능하게 해」
   안쪽 틀 = 벤더피아 원래 쪽 그대로다. 저장·검사는 모두 벤더피아 화면이 한다 — 이 글은 벤더피아에 아무것도 보내지 않는다. */
(() => {
  if (window.__vp라트관리) return;
  window.__vp라트관리 = true;
  const 화면들 = [
    ["Lot 등록", "/System/Master/goodsLot.aspx", "단품코드나 단품명으로 조회한 뒤, 그 줄의 노란 「Lot 수」 칸을 누르면 Lot 등록·입고·출고·라벨 출력 창이 열립니다."],
    ["바코드 입고·출고", "/System/Stock/LotNoBarCodeHome.aspx", ""],
    ["Lot재고조회", "/System/Stock/LotNoBarCodeStockList.aspx", ""],
    ["Lot입고확인", "/System/Stock/LotNoCheckingList.aspx", ""],
    ["Lot전수조사", "/System/Stock/stockInspection.aspx", ""],
  ];
  /* 벤더피아는 Lot 등록 창(vpLayer.js `.vpl-ov`)을 맨 위 문서 몸에 붙인다 → login.css `vp-clean` 이 감춰 안 보인다.
     맨 끝 줄이 이 쪽에서만 되살린다(:not 들은 login.css 의 센 셀렉터를 이기려는 것). */
  const st = document.createElement("style");
  st.textContent = `
#vp-root .vp-라트 { display: flex; flex-direction: column; box-sizing: border-box; height: calc(100vh - 64px); min-height: 480px; }
#vp-root .vp-라트 .vp-home { align-self: flex-start; }
#vp-root .vp-라트 h1 { margin-bottom: 8px; }
#vp-root .vp-라트탭 { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 6px; padding: 4px; align-self: flex-start; background: #f7f6f3; border-radius: 8px; }
#vp-root .vp-라트탭 button { width: auto; margin: 0; padding: 6px 14px; border: 0; border-radius: 6px; background: transparent; box-shadow: none; color: #6b6a66; font-size: 13px; font-weight: 600; cursor: pointer; }
#vp-root .vp-라트탭 button[aria-selected="true"] { background: #fff; color: #37352f; box-shadow: 0 1px 3px rgba(0,0,0,.08), inset 0 0 0 1px #ededeb; }
#vp-root .vp-라트 iframe { flex: 1; width: 100%; min-height: 0; border: 1px solid #c0c0c0; background: #fff; }
#vp-root .vp-라트 [hidden] { display: none; }
html.vp-clean body > .vpl-ov:not(#vp-root):not(#vp-판):not(#vp-탈):not(.vg-sheet):not(.vg-hint):not(.vg-toast) { display: flex !important; }`;
  document.head.appendChild(st);
  const r = document.createElement("div");
  r.id = "vp-root";
  r.className = "vp-wide vp-촘촘쪽";
  r.innerHTML = `
    <div class="vp-search vp-라트">
      <a class="vp-home" href="/index.aspx">← 메인</a>
      <h1>라트관리</h1>
      <div class="vp-라트탭" role="tablist"></div>
      <div class="vp-note"></div>
    </div>`;
  const 쪽 = r.querySelector(".vp-라트"), 탭칸 = r.querySelector(".vp-라트탭"), 알림 = r.querySelector(".vp-note");
  const 틀들 = [];
  /* 틀은 처음 누를 때 만들고 그 뒤엔 숨기기만 한다 — 찍어 둔 바코드를 저장 전에 탭을 옮겨도 안 날아가게 */
  function 고르기(k) {
    const [이름, 주소, 말] = 화면들[k];
    if (!틀들[k]) {
      const f = 틀들[k] = document.createElement("iframe");
      f.title = 이름;
      f.allow = "camera";                // QR 찍기
      f.src = 주소;
      쪽.appendChild(f);
    }
    틀들.forEach((f, i) => { f.hidden = i !== k; });
    [...탭칸.children].forEach((b, i) => b.setAttribute("aria-selected", String(i === k)));
    알림.textContent = 말;
    알림.hidden = !말;
  }
  화면들.forEach(([이름], k) => {
    const b = 탭칸.appendChild(document.createElement("button"));
    b.type = "button";
    b.setAttribute("role", "tab");
    b.textContent = 이름;
    b.addEventListener("click", () => 고르기(k));
  });
  document.body.appendChild(r);
  document.documentElement.classList.add("vp-clean");
  고르기(0);
})();
