// 라트관리 — 벤더피아 진짜 Lot 화면을 탭으로 보인다. 메인 메뉴 「라트관리」 = orderMst.aspx#vgLot (search.js 가 부른다)
/* 12-22 [새 지시 라트관리] 사장님(그대로): 「벤더피아 연동에 라트관리 메뉴 만들어서 들어가면 벤더피아의 실제 라트재고관련 등록이 가능하게 해」
   안쪽 틀 = 벤더피아 원래 쪽 그대로다. 저장·검사는 모두 벤더피아 화면이 한다 — 이 글은 벤더피아에 조회만 보낸다(「재고관리」 탭). */
(() => {
  if (window.__vp라트관리) return;
  window.__vp라트관리 = true;
  const 화면들 = [
    ["Lot 등록", "/System/Master/goodsLot.aspx", "단품코드나 단품명으로 조회한 뒤, 그 줄의 노란 「Lot 수」 칸을 누르면 Lot 등록·입고·출고·라벨 출력 창이 열립니다."],
    ["바코드 입고·출고", "/System/Stock/LotNoBarCodeHome.aspx", ""],
    ["Lot재고조회", "/System/Stock/LotNoBarCodeStockList.aspx", ""],
    ["Lot입고확인", "/System/Stock/LotNoCheckingList.aspx", ""],
    ["Lot전수조사", "/System/Stock/stockInspection.aspx", ""],
    ["재고관리", null, "창고를 누르면 그 창고의 상세내역이 나옵니다. 「Lot 수량」은 Lot 화면에 입고된 수량이고 양품수와 따로 잡힙니다."],   // 주소 없음 = 아래 재고판()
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
#vp-root .vp-라트재고 { flex: 1; min-height: 0; display: flex; flex-direction: column; }
#vp-root .vp-라트재고 > div, #vp-root .vp-현황, #vp-root .vp-상세 { min-height: 0; display: flex; flex-direction: column; }
#vp-root .vp-라트재고 .vp-표통 { flex: 0 1 auto; min-height: 80px; max-height: none; margin-top: 4px; }
#vp-root .vp-라트재고 h2 { margin: 8px 0 0; font-size: 14px; }
#vp-root .vp-라트재고 button { width: auto; margin: 0; padding: 4px 12px; border-radius: 999px; background: #f1f1ef; color: #37352f; font-size: 12px; font-weight: 600; }
#vp-root .vp-라트재고 td button { padding: 0; border-radius: 0; background: none; color: #337ea9; font: inherit; font-weight: 700; }
#vp-root .vp-라트재고 td button:hover { text-decoration: underline; }
#vp-root .vp-라트재고 tr.vp-합계 td { background: #f5f5f5; font-weight: 700; }
#vp-root .vp-매입처 { margin-left: 10px; font-size: 12px; font-weight: 600; }
#vp-root .vp-매입처 select { width: auto; max-width: 280px; margin: 0 0 0 4px; padding: 3px 6px; font-size: 12px; }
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
      const f = 틀들[k] = 주소 ? document.createElement("iframe") : 재고판();
      if (주소) {
        f.title = 이름;
        f.allow = "camera";              // QR 찍기
        f.src = 주소;
      }
      쪽.appendChild(f);
    }
    틀들.forEach((f, i) => { f.hidden = i !== k; });
    [...탭칸.children].forEach((b, i) => b.setAttribute("aria-selected", String(i === k)));
    알림.textContent = 말;
    알림.hidden = !말;
  }

  /* ── 재고관리 — 창고별 현황 → 누르면 상세 (12-22 [새 지시 창고 재고관리]) ──
     사장님(그대로): 「라트재고관리에 현재 이와 관련있는 창고를 보여주는 재고관리 메뉴를 만들어 현재 벤더피아의 재고관련창고의 현황이 나타나도록 해줘 각 창고 클릭시 상세내역 나오고」
     자료 = 재고조회 전체(창고별·상태 전체, 공용 `VP_DATA.list`) + Lot재고조회(창고별). 둘 다 조회만. */
  function 재고판() {
    const 재고주소 = "/System/Stock/StockList.aspx", Lot주소 = "/System/Stock/LotNoBarCodeStockList.aspx";
    /* 「입고예정」 은 뺐다 — 벤더피아가 단품 전체 수를 창고 줄마다 똑같이 적어(12-22 잼: 122종 모두) 창고별로 더하면 부풀려진다. 상세에는 그대로 있다. */
    const 셀칸 = ["양품수", "불량품", "미확정건", "출고예정", "가용재고"];
    const 안보일칸 = ["", "재고번호", "창고코드", "창고", "박스코드", "이력"];   // 원래 화면이 숨긴 칸 + 이미 고른 창고 + 누르는 칸
    const 수 = (글) => Number(String(글 || "").replace(/,/g, "")) || 0;
    const 글수 = (n) => n.toLocaleString("ko-KR");
    const 판 = document.createElement("div");
    판.className = "vp-라트재고";
    판.innerHTML = `<div><span><button type="button" class="vp-새로">새로 받기</button> <span class="vp-때"></span></span><div class="vp-현황"></div></div>
      <div hidden><span><button type="button" class="vp-뒤로">← 창고 목록</button><label class="vp-매입처">매입처 <select></select></label></span><div class="vp-상세"></div></div>`;
    const [목록칸, 상세칸] = 판.children;
    const 새로 = 판.querySelector(".vp-새로"), 때 = 판.querySelector(".vp-때"), 현황 = 판.querySelector(".vp-현황"), 상세 = 판.querySelector(".vp-상세"), 매입처칸 = 판.querySelector(".vp-매입처 select");

    function 표(칸, 머리, 줄들, 열쇠) {
      const 통 = 칸.appendChild(document.createElement("div"));
      통.className = "vp-표통";
      const t = 통.appendChild(document.createElement("table"));
      t.className = "vp-촘촘";
      const 줄 = (곳, 값들, 이름) => {
        const tr = 곳.insertRow();
        값들.forEach((v, i) => {
          const c = tr.appendChild(document.createElement(이름));
          if (!i) c.className = "vp-first";
          c.textContent = c.title = v;
        });
      };
      줄(t.createTHead(), 머리, "th");
      const 몸 = t.createTBody();
      줄들.forEach((x) => 줄(몸, x, "td"));
      window.VP표.넓이틀(t, 머리, 열쇠).맞춤(줄들);
      return 몸;
    }
    async function 문서(주소, opt) {
      const 답 = await VP_DATA.받기(주소, { credentials: "include", cache: "no-store", ...opt });
      if (!답.ok) throw new Error("벤더피아 응답 " + 답.status);
      const doc = new DOMParser().parseFromString(await 답.text(), "text/html");
      if (!doc.querySelector('[name$="$ddlWarehouse"]')) throw new Error("벤더피아 로그인이 끊겼습니다. 다시 로그인해 주세요.");
      return doc;
    }
    const 창고고르기 = (doc) => doc.querySelector('[name$="$ddlWarehouse"]');
    /* Lot재고조회 왼쪽 표: NO·단품코드·단품명·옵션·수량·(숨김) */
    const Lot줄 = (doc) => [...doc.querySelectorAll("#oGrid tr")].map((tr) => [...tr.cells].map((c) => c.textContent.trim()))
      .filter((c) => c.length >= 5 && /^\d+$/.test(c[0])).map((c) => c.slice(1, 5));
    const Lot합 = (줄들) => 줄들.reduce((a, x) => a + 수(x[3]), 0);
    /* 창고별 Lot — 창고를 하나씩 조회하되 전체 수량이 다 모이면 멈춘다 */
    async function Lot받기(하나) {
      const 처음 = await 문서(Lot주소), 전체 = Lot합(Lot줄(처음));
      const 고르기칸 = 창고고르기(처음), 단추 = 처음.getElementById("btnSearch").name;
      let 모인 = 0;
      for (const o of [...고르기칸.options].slice(1)) {
        if (모인 === 전체) return;
        const fd = new FormData(처음.forms[0]);
        fd.set(고르기칸.name, o.value);
        fd.append(단추 + ".x", "5"); fd.append(단추 + ".y", "5");
        const 줄들 = Lot줄(await 문서(Lot주소, { method: "POST", body: fd }));
        모인 += Lot합(줄들);
        if (줄들.length) 하나(o.text.trim(), 줄들);
      }
      if (모인 !== 전체) throw new Error("창고별 합 " + 모인 + " ≠ 전체 " + 전체);
    }

    async function 받기() {
      새로.disabled = true;
      때.textContent = "재고조회를 받는 중…";
      try {
        const cfg = VP_DATA.PAGES[재고주소];
        await window.VP저장?.remove("vpCache:" + [재고주소, cfg.nameCol, "{}", "전체", "", ""].join("|"));   // 현황은 늘 새로 받는다 (열쇠 꼴 = vp-data.js list)
        const src = await 문서(재고주소);
        let 머리 = [], 총 = 0;
        const 줄들 = [];
        await VP_DATA.list(cfg, 재고주소, "전체", {}, (h, 몫, 받은, 전체) => {
          머리 = h; 총 = 전체; 줄들.push(...몫);
          때.textContent = "재고조회를 받는 중… " + 글수(줄들.length) + " / " + 글수(전체);
        }, () => true, src);
        const 자리 = 셀칸.map((h) => 머리.indexOf(h)), 창고자리 = 머리.indexOf("창고");
        if (창고자리 < 0 || 자리.includes(-1)) throw new Error("재고조회 표의 칸이 바뀌었습니다.");
        const 쓰는창고 = [...창고고르기(src).options].slice(1).map((o) => o.text.trim());
        const 창고들 = new Map(쓰는창고.map((w) => [w, { 줄: [], Lot: [] }]));
        for (const x of 줄들) {
          if (!자리.some((i) => 수(x[i]))) continue;      // 다섯 수량이 모두 0 인 줄은 현황에서 뺀다
          if (!창고들.has(x[창고자리])) 창고들.set(x[창고자리], { 줄: [], Lot: [] });
          창고들.get(x[창고자리]).줄.push(x);
        }
        const 단품자리 = 머리.indexOf("단품코드"), 매입자리 = 머리.indexOf("매입처");
        const 매입처들 = new Map(줄들.map((x) => [x[단품자리], x[매입자리]]));   // Lot 표에는 매입처가 없어 단품코드로 찾는다
        현황.textContent = "";
        const 합 = (몫) => 자리.map((i) => 글수(몫.reduce((a, x) => a + 수(x[i]), 0)));
        const 몸 = 표(현황, ["창고", "단품 종류", ...셀칸, "Lot 수량"], [
          ...[...창고들].map(([w, v]) => [w + (쓰는창고.includes(w) ? "" : " (사용 안 함)"), 글수(v.줄.length), ...합(v.줄), "…"]),
          ["합계", 글수([...창고들.values()].reduce((a, v) => a + v.줄.length, 0)), ...합([...창고들.values()].flatMap((v) => v.줄)), "…"],
        ], "vp열넓이:창고재고");
        [...창고들].forEach(([w, v], i) => {
          const 칸 = 몸.rows[i].cells[0], b = document.createElement("button");
          b.type = "button"; b.textContent = 칸.textContent;
          칸.replaceChildren(b);
          몸.rows[i].style.cursor = "pointer";
          몸.rows[i].addEventListener("click", () => 상세열기(b.textContent, v, 머리, 매입처들));
        });
        몸.lastElementChild.className = "vp-합계";
        const 시각 = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) + " 기준" + (줄들.length < 총 ? " · ⚠ " + 글수(총) + "줄 가운데 " + 글수(줄들.length) + "줄만 받음" : "") + " · 판매중·중지·품절 모두 · 수량이 모두 0인 단품은 뺌";
        때.textContent = 시각 + " · Lot 수량 받는 중…";
        const Lot칸 = [...몸.rows].map((tr) => tr.lastElementChild), 이름들 = [...창고들.keys()];
        try {
          await Lot받기((w, 몫) => { 창고들.get(w).Lot = 몫; Lot칸[이름들.indexOf(w)].textContent = 글수(Lot합(몫)); });
          Lot칸.forEach((c, i) => { if (i < 이름들.length) c.textContent = 글수(Lot합(창고들.get(이름들[i]).Lot)); });
          Lot칸.at(-1).textContent = 글수([...창고들.values()].reduce((a, v) => a + Lot합(v.Lot), 0));
          때.textContent = 시각;
        } catch (e) {
          Lot칸.forEach((c) => { if (c.textContent === "…") c.textContent = "?"; });
          때.textContent = 시각 + " · Lot 수량은 못 받았습니다: " + e.message;
        }
      } catch (e) {
        현황.textContent = "";
        때.textContent = "재고를 못 받았습니다: " + e.message;
      }
      새로.disabled = false;
    }
    /* 12-22 [새 지시 창고 매입처 고르기] 사장님(그대로): 「창고선택시 매입처별 선택해서 해당 내역 보이게 해줘」 */
    function 상세열기(이름, v, 머리, 매입처들) {
      const 자리 = 머리.indexOf("매입처"), 셈 = new Map();
      const Lot매입처 = (x) => 매입처들.get(x[0]) || "";
      for (const x of v.줄) 셈.set(x[자리], (셈.get(x[자리]) || 0) + 1);
      for (const x of v.Lot) if (!셈.has(Lot매입처(x))) 셈.set(Lot매입처(x), 0);   // 재고는 없고 Lot 만 있는 매입처
      const 이름들 = [...셈.keys()].sort((a, z) => a.localeCompare(z, "ko"));
      매입처칸.replaceChildren(new Option("전체 (" + 글수(v.줄.length) + "종)", "전체"),
        ...이름들.map((m, i) => new Option((m || "매입처 없음") + " (" + 글수(셈.get(m)) + "종)", i)));
      매입처칸.onchange = () => {
        const m = 이름들[매입처칸.value];
        if (m === undefined) return 상세보기(이름, v, 머리);
        상세보기(이름 + " · " + (m || "매입처 없음"), { 줄: v.줄.filter((x) => x[자리] === m), Lot: v.Lot.filter((x) => Lot매입처(x) === m) }, 머리);
      };
      상세보기(이름, v, 머리);
    }
    function 상세보기(이름, v, 머리) {
      상세.textContent = "";
      const 제목 = (글) => { 상세.appendChild(document.createElement("h2")).textContent = 글; };
      if (v.Lot.length) {
        제목(이름 + " — Lot 재고 " + 글수(Lot합(v.Lot)) + "개");
        표(상세, ["단품코드", "단품명", "옵션", "수량"], v.Lot, "vp열넓이:창고Lot");
      }
      const 보일 = 머리.map((h, i) => i).filter((i) => !안보일칸.includes(머리[i])), 양품 = 머리.indexOf("양품수");
      제목(이름 + " — 재고 " + 글수(v.줄.length) + "종 (양품수 많은 순 · 입고예정은 모든 창고를 합친 수)");
      if (v.줄.length)
        표(상세, 보일.map((i) => 머리[i]), [...v.줄].sort((a, z) => 수(z[양품]) - 수(a[양품])).map((x) => 보일.map((i) => x[i])), "vp열넓이:창고상세");
      목록칸.hidden = true;
      상세칸.hidden = false;
    }
    판.querySelector(".vp-뒤로").addEventListener("click", () => { 상세칸.hidden = true; 목록칸.hidden = false; });
    새로.addEventListener("click", 받기);
    받기();
    return 판;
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
