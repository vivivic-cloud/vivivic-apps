// 라트관리 — 정사각 박스 메뉴 → 벤더피아 진짜 Lot 화면 · 매입처별 재고. 메인 메뉴 「라트관리」 = orderMst.aspx#vgLot (search.js 가 부른다)
/* 12-22 [새 지시 라트관리] 사장님(그대로): 「벤더피아 연동에 라트관리 메뉴 만들어서 들어가면 벤더피아의 실제 라트재고관련 등록이 가능하게 해」
   안쪽 틀 = 벤더피아 원래 쪽 그대로다(저장·검사도 그 쪽이). 이 글이 벤더피아에 쓰는 것은 「매입처등록」 하나, 「재고관리」 는 조회만. */
(() => {
  if (window.__vp라트관리) return;
  window.__vp라트관리 = true;
  /* 12-23 [새 지시 라트 박스] 사장님(그대로): 「라트관리 각메뉴 정사각박스로 만들고 재고관리 들어가면 창고목록이 아닌 각 매입처별 박스나타나게 하고 들어가면 각 박스 매입처 관련 상세목록 나오게 해줘」
     박스 꼴 = `menu.css` 한 벌(메인·구매입고와 같음), 그림은 lucide 선 그림 */
  const 화면들 = [
    ["Lot 등록", "/System/Master/goodsLot.aspx", "단품코드나 단품명으로 조회한 뒤, 그 줄의 노란 「Lot 수」 칸을 누르면 Lot 등록·입고·출고·라벨 출력 창이 열립니다.",
      '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/>'],
    ["바코드 입고·출고", "/System/Stock/LotNoBarCodeHome.aspx", "",
      '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 7v10"/><path d="M12 7v10"/><path d="M17 7v10"/>'],
    ["Lot재고조회", "/System/Stock/LotNoBarCodeStockList.aspx", "",
      '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>'],
    ["Lot입고확인", "/System/Stock/LotNoCheckingList.aspx", "",
      '<path d="m16 16 2 2 4-4"/><path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"/><path d="m7.5 4.27 9 5.15"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>'],
    ["Lot전수조사", "/System/Stock/stockInspection.aspx", "",
      '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>'],
    ["재고관리", 재고판, "",   // 주소 대신 함수 = 우리가 만든 화면
      '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>'],
    ["매입처등록", 매입처판, "",
      '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M12 14v5"/><path d="M9.5 16.5h5"/>'],
  ];
  /* 벤더피아는 Lot 등록 창(vpLayer.js `.vpl-ov`)을 맨 위 문서 몸에 붙인다 → login.css `vp-clean` 이 감춰 안 보인다.
     맨 끝 줄이 이 쪽에서만 되살린다(:not 들은 login.css 의 센 셀렉터를 이기려는 것). */
  const st = document.createElement("style");
  st.textContent = `
#vp-root .vp-라트 { display: flex; flex-direction: column; box-sizing: border-box; height: calc(100vh - 64px); min-height: 480px; }
#vp-root .vp-라트 h1 { margin-bottom: 8px; }
#vp-root button.vp-home { width: auto; margin: 0 0 12px 6px; }
#vp-root .vp-라트박스판 { flex: 1; min-height: 0; overflow: auto; padding: 2px 2px 24px; }
#vp-root .vp-라트박스판 .vp-박스들 { max-width: 960px; }
#vp-root .vp-라트 iframe { flex: 1; width: 100%; min-height: 0; border: 1px solid #c0c0c0; background: #fff; }
#vp-root .vp-라트재고 { flex: 1; min-height: 0; display: flex; flex-direction: column; }
#vp-root .vp-라트재고 > div, #vp-root .vp-상세 { min-height: 0; display: flex; flex-direction: column; }
#vp-root .vp-라트재고 .vp-표통 { flex: 0 1 auto; min-height: 80px; max-height: none; margin-top: 4px; }
#vp-root .vp-라트재고 h2 { margin: 8px 0 0; font-size: 14px; }
#vp-root .vp-라트재고 button { width: auto; margin: 0; padding: 4px 12px; border-radius: 999px; background: #f1f1ef; color: #37352f; font-size: 12px; font-weight: 600; }
#vp-root .vp-창고고르기 { margin-left: 10px; font-size: 12px; font-weight: 600; }
#vp-root .vp-창고고르기 select { width: auto; max-width: 280px; margin: 0 0 0 4px; padding: 3px 6px; font-size: 12px; }
#vp-root .vp-매입처등록 { width: 100%; max-width: 420px; margin-top: 8px; overflow: auto; }
#vp-root .vp-매입처등록 label { display: block; margin: 0 0 12px; font-size: 13px; font-weight: 700; }
#vp-root .vp-매입처등록 label small { margin-left: 6px; color: #9c9c98; font-weight: 400; }
#vp-root .vp-매입처등록 input, #vp-root .vp-매입처등록 select { display: block; width: 100%; margin: 6px 0 0; padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px; background: var(--fill); color: var(--ink); font-size: 15px; font-weight: 400; }
#vp-root .vp-매입처등록 summary { margin: 0 0 12px; color: #6b6a66; font-size: 13px; font-weight: 600; cursor: pointer; }
#vp-root .vp-매입처등록 button:disabled { opacity: .5; cursor: default; }
#vp-root .vp-매입처등록 output { display: block; min-height: 22px; margin-top: 12px; font-size: 14px; font-weight: 600; white-space: pre-line; }
#vp-root .vp-매입처등록 output[data-종류="탈"] { color: #d44c47; }
#vp-root .vp-매입처등록 output[data-종류="됨"] { color: #448361; }
#vp-root .vp-라트 [hidden] { display: none; }
html.vp-clean body > .vpl-ov:not(#vp-root):not(#vp-판):not(#vp-탈):not(.vg-sheet):not(.vg-hint):not(.vg-toast) { display: flex !important; }`;
  document.head.appendChild(st);
  const r = document.createElement("div");
  r.id = "vp-root";
  r.className = "vp-wide vp-촘촘쪽";
  r.innerHTML = `
    <div class="vp-search vp-라트">
      <div><a class="vp-home" href="/index.aspx">← 메인</a><button type="button" class="vp-home vp-메뉴로" hidden>← 라트관리</button></div>
      <h1>라트관리</h1>
      <div class="vp-note" hidden></div>
      <div class="vp-라트박스판"><div class="vp-박스들"></div></div>
    </div>`;
  const [쪽, 메뉴로, 제목, 알림, 메뉴판] = [".vp-라트", ".vp-메뉴로", "h1", ".vp-note", ".vp-라트박스판"].map((s) => r.querySelector(s));
  const 틀들 = [];
  function 박스(이름, 그림, 작은글, 누름) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "vp-btn";
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${그림}</svg><span></span>`;
    const 글 = b.querySelector("span");
    글.textContent = 이름;
    if (작은글) 글.appendChild(document.createElement("small")).textContent = 작은글;
    b.addEventListener("click", 누름);
    return b;
  }
  /* k = 화면 차례, -1 = 박스 메뉴. 틀은 처음 누를 때 만들고 그 뒤엔 숨기기만 한다 — 찍어 둔 바코드를 저장 전에 메뉴로 나왔다 와도 안 날아가게 */
  function 고르기(k) {
    const [이름, 주소, 말] = 화면들[k] || ["", null, ""];
    if (이름 && !틀들[k]) {
      const 우리것 = typeof 주소 === "function", f = 틀들[k] = 우리것 ? 주소() : document.createElement("iframe");
      if (!우리것) {
        f.title = 이름;
        f.allow = "camera";              // QR 찍기
        f.src = 주소;
      }
      쪽.appendChild(f);
    }
    틀들.forEach((f, i) => { f.hidden = i !== k; });
    메뉴판.hidden = !!이름;
    메뉴로.hidden = !이름;
    제목.textContent = "라트관리" + (이름 && " · " + 이름);
    알림.textContent = 말;
    알림.hidden = !말;
  }
  메뉴로.addEventListener("click", () => 고르기(-1));

  /* 벤더피아 쪽 하나를 받아 읽는다. 표식 = 그 쪽에 꼭 있는 것(없으면 로그인이 끊긴 것) */
  async function 문서(주소, 표식, opt, 급) {
    const 답 = await VP_DATA.받기(주소, { credentials: "include", cache: "no-store", ...opt }, 급);
    if (!답.ok) throw new Error("벤더피아 응답 " + 답.status);
    const doc = new DOMParser().parseFromString(await 답.text(), "text/html");
    if (표식 && !doc.querySelector(표식)) throw new Error("벤더피아 로그인이 끊겼습니다. 다시 로그인해 주세요.");
    return doc;
  }

  /* ── 매입처등록 — 꼭 필요한 칸만 (12-23 [새 지시 매입처등록], 벤더피아 쓰기 예외 여섯 번째) ──
     사장님(그대로): 「매입처등록 메뉴를 라트재고 박스안에 만들어줘」 「벤더피아 실제 입력처럼 복잡하게 하지 말고 구성 잘해줘」
     길 = 매입처관리 「등록」 쪽(supplierDtl.aspx)을 받아 그 폼에 채워 「저장」 단추를 누른 것과 같은 글을 보낸다.
     이름·아이디가 이미 있으면 안 보낸다. 보낸 뒤에는 매입처 목록을 다시 읽어 **거기 있을 때만** 됐다고 한다. 저절로 다시 보내지 않는다.
     ⚠ 비밀번호는 사람이 넣은 값을 벤더피아에 보내기만 한다 — 저장·기록하지 않고, 목록에 있는 비밀번호 칸도 안 읽는다. */
  function 매입처판() {
    const 목록주소 = "/System/Master/supplier.aspx", 등록주소 = "/System/Master/supplierDtl.aspx";
    const 폼 = document.createElement("form");
    폼.className = "vp-매입처등록";
    폼.noValidate = true;
    폼.autocomplete = "off";
    폼.innerHTML = `
      <label>매입처명<input name="tbSupplierNm" maxlength="15"></label>
      <label>아이디<small>이미 있는 아이디인지는 저장할 때 확인합니다</small><input name="tbId" maxlength="50" autocapitalize="off" spellcheck="false"></label>
      <label>비밀번호<small>6~15자</small><input name="tbPwd" maxlength="15" autocapitalize="off" spellcheck="false"></label>
      <details><summary>더 적기 (안 적어도 됩니다)</summary>
        <label>매입처구분<select name="ddlSupplierGb"><option value="0">제조</option><option value="1">수입</option><option value="2">중간유통</option><option value="3">자사제조</option><option value="4">외주생산</option><option value="5">상품구매</option><option value="6">통관생산</option><option value="7">기타</option></select></label>
        <label>대표자명<input name="tbPresident"></label>
        <label>전화번호<input name="tbTel" inputmode="tel"></label>
        <label>사업자번호<input name="tbBizNo" inputmode="numeric"></label>
      </details>
      <button type="submit">등록</button>
      <output></output>`;
    const 단추 = 폼.querySelector("button"), 결과칸 = 폼.querySelector("output");
    const 결과 = (글, 종류) => { 결과칸.textContent = 글; 결과칸.dataset.종류 = 종류 || ""; };
    const 키 = (t) => String(t || "").trim().toLowerCase();
    const 채울칸 = (doc, 이름) => doc.querySelector(`[name="ctl00$Contents$${이름}"]`);
    /* 매입처관리 조회 — 이름이 든 줄의 [코드, 매입처명, 아이디] */
    async function 찾기(이름) {
      const doc = await 문서(목록주소, "#tbSNm"), 단 = doc.getElementById("btnSearch").name;
      const 글 = new URLSearchParams(new FormData(doc.forms[0]));
      글.set(doc.getElementById("tbSNm").name, 이름);
      글.append(단 + ".x", "5"); 글.append(단 + ".y", "5");
      const 줄들 = [...(await 문서(목록주소, "#tbSNm", { method: "POST", body: 글 })).querySelectorAll("tr")].map((tr) => [...tr.cells]);
      const 머리 = 줄들.find((c) => c.some((x) => x.textContent.trim() === "매입처명") && c.some((x) => x.textContent.trim() === "아이디"));
      if (!머리) throw new Error("매입처 목록의 칸이 바뀌었습니다.");
      const 자리 = ["코드", "매입처명", "아이디"].map((h) => 머리.findIndex((x) => x.textContent.trim() === h));
      return 줄들.filter((c) => c.length === 머리.length && /^\d+$/.test(c[자리[0]].textContent.trim())).map((c) => 자리.map((i) => c[i].textContent.trim()));
    }
    async function 등록하기(값) {
      if ((await 찾기(값.tbSupplierNm)).some((x) => 키(x[1]) === 키(값.tbSupplierNm))) throw new Error("이미 있는 매입처명입니다.");
      const 답 = await VP_DATA.받기("/System/WebService.asmx/GetIDCheck", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ userID: 값.tbId }) });
      const 있음 = 답.ok ? (await 답.json()).d : "";
      if (있음 === "true") throw new Error("이미 쓰는 아이디입니다. 다른 아이디를 적어 주세요.");
      if (있음 !== "false") throw new Error("아이디를 확인하지 못했습니다. 다시 눌러 주세요.");
      const doc = await 문서(등록주소, "#tbSupplierNm"), 저장 = doc.getElementById("btnSave");
      if (!저장 || !채울칸(doc, "bIDChecked") || Object.keys(값).some((k) => !채울칸(doc, k)) || doc.getElementById("tbSupplierNm").value) throw new Error("벤더피아 매입처 등록 화면이 바뀌어 보내지 않았습니다.");
      const 글 = new URLSearchParams(new FormData(doc.forms[0]));
      for (const [k, v] of Object.entries({ ...값, bIDChecked: "true" })) 글.set("ctl00$Contents$" + k, v);
      글.append(저장.name + ".x", "5"); 글.append(저장.name + ".y", "5");
      let 까닭 = "";
      try {
        const 뒤 = await 문서(등록주소, "", { method: "POST", body: 글 }, "보호");
        const 원래 = new Set([...doc.scripts].map((s) => s.textContent));
        까닭 = ([...뒤.scripts].filter((s) => !원래.has(s.textContent)).map((s) => s.textContent.match(/(?:alert|VPToast\.\w+)\(\s*(['"])(.*?)\1/)).find(Boolean) || [])[2] || "";
      } catch (e) { 까닭 = e.message; }
      let 된 = null;
      try { 된 = (await 찾기(값.tbSupplierNm)).find((x) => 키(x[1]) === 키(값.tbSupplierNm) && 키(x[2]) === 키(값.tbId)); }
      catch (e) { throw new Error("보냈지만 등록됐는지 확인하지 못했습니다. 다시 누르시면 이미 있는지부터 봅니다."); }
      if (!된) throw new Error("등록되지 않았습니다." + (까닭 ? "\n벤더피아: " + 까닭 : ""));
      return 된;
    }
    let 하는중 = false;
    폼.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (하는중) return;
      const 값 = Object.fromEntries([...new FormData(폼)].map(([k, v]) => [k, v.trim()]));
      const 막기 = (칸, 글) => { 결과(글, "탈"); 폼.elements[칸].focus(); };
      if (!값.tbSupplierNm) return 막기("tbSupplierNm", "매입처명을 적어 주세요.");
      if (!값.tbId) return 막기("tbId", "아이디를 적어 주세요.");
      if (값.tbPwd.length < 6) return 막기("tbPwd", "비밀번호를 6자 이상 적어 주세요.");
      if (키(값.tbPwd) === 키(값.tbId)) return 막기("tbPwd", "비밀번호는 아이디와 다르게 적어 주세요.");
      하는중 = 단추.disabled = true;
      결과("등록하는 중…");
      try {
        const [코드, 이름] = await 등록하기(값);
        폼.reset();
        결과("「" + 이름 + "」 등록됐습니다. (매입처 코드 " + 코드 + ")", "됨");
        폼.elements.tbSupplierNm.focus();
      } catch (e) { 결과(e.message, "탈"); }
      하는중 = 단추.disabled = false;
    });
    return 폼;
  }

  /* ── 재고관리 — 매입처 박스 → 그 매입처 상세목록 (12-23 [새 지시 라트 박스], 12-22 창고 목록을 갈음) ──
     자료 = 재고조회 전체(창고별·상태 전체, 공용 `VP_DATA.list`) + Lot재고조회(창고별). 둘 다 조회만. */
  function 재고판() {
    const 재고주소 = "/System/Stock/StockList.aspx", Lot주소 = "/System/Stock/LotNoBarCodeStockList.aspx";
    const 셀칸 = ["양품수", "불량품", "미확정건", "출고예정", "가용재고"];
    const 안보일칸 = ["", "재고번호", "창고코드", "창고", "매입처", "박스코드", "이력"];   // 원래 화면이 숨긴 칸 + 이미 고른 매입처 + 누르는 칸 (창고는 맨 앞에 따로)
    const 수 = (글) => Number(String(글 || "").replace(/,/g, "")) || 0;
    const 글수 = (n) => n.toLocaleString("ko-KR");
    const 판 = document.createElement("div");
    판.className = "vp-라트재고";
    판.innerHTML = `<div><span><button type="button" class="vp-새로">새로 받기</button> <span class="vp-때"></span></span><div class="vp-라트박스판"><div class="vp-박스들"></div></div></div>
      <div hidden><span><button type="button" class="vp-뒤로">← 매입처</button><label class="vp-창고고르기">창고 <select></select></label></span><div class="vp-상세"></div></div>`;
    const [목록칸, 상세칸] = 판.children;
    const [새로, 때, 박스들, 상세, 창고칸] = [".vp-새로", ".vp-때", ".vp-박스들", ".vp-상세", ".vp-창고고르기 select"].map((s) => 판.querySelector(s));
    const 공장 = '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>';
    let 머리 = [], 재고 = [], Lot = [], Lot말 = "";   // Lot 한 줄 = [창고, 단품코드, 단품명, 옵션, 수량, 매입처]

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
    const 창고표식 = '[name$="$ddlWarehouse"]';
    const 창고고르기 = (doc) => doc.querySelector(창고표식);
    /* Lot재고조회 왼쪽 표: NO·단품코드·단품명·옵션·수량·(숨김) */
    const Lot줄 = (doc) => [...doc.querySelectorAll("#oGrid tr")].map((tr) => [...tr.cells].map((c) => c.textContent.trim()))
      .filter((c) => c.length >= 5 && /^\d+$/.test(c[0])).map((c) => c.slice(1, 5));
    const Lot합 = (줄들) => 줄들.reduce((a, x) => a + 수(x.at(-1)), 0);
    /* 창고별 Lot — 창고를 하나씩 조회하되 전체 수량이 다 모이면 멈춘다 */
    async function Lot받기(하나) {
      const 처음 = await 문서(Lot주소, 창고표식), 전체 = Lot합(Lot줄(처음));
      const 고르기칸 = 창고고르기(처음), 단추 = 처음.getElementById("btnSearch").name;
      let 모인 = 0;
      for (const o of [...고르기칸.options].slice(1)) {
        if (모인 === 전체) return;
        const fd = new FormData(처음.forms[0]);
        fd.set(고르기칸.name, o.value);
        fd.append(단추 + ".x", "5"); fd.append(단추 + ".y", "5");
        const 줄들 = Lot줄(await 문서(Lot주소, 창고표식, { method: "POST", body: fd }));
        모인 += Lot합(줄들);
        if (줄들.length) 하나(o.text.trim(), 줄들);
      }
      if (모인 !== 전체) throw new Error("창고별 합 " + 모인 + " ≠ 전체 " + 전체);
    }

    const 칸 = (이름) => 머리.indexOf(이름);
    async function 받기() {
      새로.disabled = true;
      때.textContent = "재고조회를 받는 중…";
      try {
        const cfg = VP_DATA.PAGES[재고주소];
        await window.VP저장?.remove("vpCache:" + [재고주소, cfg.nameCol, "{}", "전체", "", ""].join("|"));   // 늘 새로 받는다 (열쇠 꼴 = vp-data.js list)
        const src = await 문서(재고주소, 창고표식), 줄들 = [];
        let 총 = 0;
        await VP_DATA.list(cfg, 재고주소, "전체", {}, (h, 몫, 받은, 전체) => {
          머리 = h; 총 = 전체; 줄들.push(...몫);
          때.textContent = "재고조회를 받는 중… " + 글수(줄들.length) + " / " + 글수(전체);
        }, () => true, src);
        const 자리 = 셀칸.map(칸);
        if ([...자리, 칸("창고"), 칸("매입처"), 칸("단품코드")].includes(-1)) throw new Error("재고조회 표의 칸이 바뀌었습니다.");
        재고 = 줄들.filter((x) => 자리.some((i) => 수(x[i])));      // 다섯 수량이 모두 0 인 줄은 뺀다
        Lot = []; Lot말 = "Lot 재고 받는 중…";
        박스그리기();
        const 시각 = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) + " 기준" + (줄들.length < 총 ? " · ⚠ " + 글수(총) + "줄 가운데 " + 글수(줄들.length) + "줄만 받음" : "") + " · 판매중·중지·품절 모두 · 수량이 모두 0인 단품은 뺌";
        때.textContent = 시각 + " · " + Lot말;
        const 매입처들 = new Map(줄들.map((x) => [x[칸("단품코드")], x[칸("매입처")]]));   // Lot 표에는 매입처가 없어 단품코드로 찾는다
        try {
          await Lot받기((w, 몫) => { Lot.push(...몫.map((x) => ({ 매입처: 매입처들.get(x[0]) || "", 줄: [w, ...x] }))); });
          Lot말 = "";
          때.textContent = 시각;
        } catch (e) {
          Lot말 = "Lot 재고는 못 받았습니다: " + e.message;
          때.textContent = 시각 + " · " + Lot말;
        }
        박스그리기();                       // Lot 만 있는 매입처까지
        if (!상세칸.hidden) 상세그리기();     // Lot 를 받는 사이 열어 둔 상세
      } catch (e) {
        박스들.textContent = "";
        때.textContent = "재고를 못 받았습니다: " + e.message;
      }
      새로.disabled = false;
    }
    function 박스그리기() {
      const 몫들 = Map.groupBy(재고, (x) => x[칸("매입처")]);
      for (const x of Lot) if (!몫들.has(x.매입처)) 몫들.set(x.매입처, []);
      const 종 = (몫) => new Set(몫.map((x) => x[칸("단품코드")])).size;
      박스들.replaceChildren(...[...몫들].map(([m, 몫]) => [m, 몫, 종(몫)]).sort((a, z) => z[2] - a[2]).map(([m, 몫, n]) =>
        박스(m || "매입처 없음", 공장, 글수(n) + "종 · 양품 " + 글수(몫.reduce((a, x) => a + 수(x[칸("양품수")]), 0)), () => 상세열기(m))));
    }
    let 상세그리기 = () => {};
    function 상세열기(m) {
      const 이름 = m || "매입처 없음", 줄들 = 재고.filter((x) => x[칸("매입처")] === m).sort((a, z) => 수(z[칸("양품수")]) - 수(a[칸("양품수")]));
      const 보일 = [칸("창고"), ...머리.map((h, i) => i).filter((i) => !안보일칸.includes(머리[i]))];
      const 제목쓰기 = (글) => { 상세.appendChild(document.createElement("h2")).textContent = 글; };
      상세그리기 = () => {
        const 고른 = 창고칸.selectedIndex > 0 ? 창고칸.value : null, 내Lot = Lot.filter((x) => x.매입처 === m).map((x) => x.줄);
        const 셈 = new Map();
        for (const x of 줄들) 셈.set(x[칸("창고")], (셈.get(x[칸("창고")]) || 0) + 1);
        for (const x of 내Lot) if (!셈.has(x[0])) 셈.set(x[0], 0);      // Lot 만 있는 창고
        창고칸.replaceChildren(new Option("전체 (" + 글수(줄들.length) + "줄)", ""), ...[...셈].sort((a, z) => a[0].localeCompare(z[0], "ko")).map(([w, n]) => new Option(w + " (" + 글수(n) + "줄)", w)));
        창고칸.selectedIndex = 고른 === null ? 0 : [...창고칸.options].findIndex((o, i) => i && o.value === 고른);
        const 보일줄 = 고른 === null ? 줄들 : 줄들.filter((x) => x[칸("창고")] === 고른), 보일Lot = 고른 === null ? 내Lot : 내Lot.filter((x) => x[0] === 고른);
        상세.textContent = "";
        if (보일Lot.length) {
          제목쓰기(이름 + " — Lot 재고 " + 글수(Lot합(보일Lot)) + "개");
          표(상세, ["창고", "단품코드", "단품명", "옵션", "수량"], 보일Lot, "vp열넓이:매입처Lot");
        } else if (Lot말) 제목쓰기(Lot말);
        제목쓰기(이름 + " — 재고 " + 글수(보일줄.length) + "줄 (창고마다 한 줄 · 양품수 많은 순 · 입고예정은 모든 창고를 합친 수)");
        if (보일줄.length) 표(상세, 보일.map((i) => 머리[i]), 보일줄.map((x) => 보일.map((i) => x[i])), "vp열넓이:매입처상세");
      };
      창고칸.selectedIndex = 0;
      상세그리기();
      목록칸.hidden = true;
      상세칸.hidden = false;
    }
    창고칸.addEventListener("change", () => 상세그리기());
    판.querySelector(".vp-뒤로").addEventListener("click", () => { 상세칸.hidden = true; 목록칸.hidden = false; });
    새로.addEventListener("click", 받기);
    받기();
    return 판;
  }

  메뉴판.firstElementChild.append(...화면들.map(([이름, , , 그림], k) => 박스(이름, 그림, "", () => 고르기(k))));
  document.body.appendChild(r);
  document.documentElement.classList.add("vp-clean");
})();
