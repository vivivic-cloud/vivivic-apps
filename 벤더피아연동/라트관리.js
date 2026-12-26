// 라트관리 — 정사각 박스 메뉴 → 벤더피아 진짜 Lot 화면 · 매입처별 재고. 메인 메뉴 「라트관리」 = orderMst.aspx#vgLot (search.js 가 부른다)
/* 12-22 [새 지시 라트관리] 사장님(그대로): 「벤더피아 연동에 라트관리 메뉴 만들어서 들어가면 벤더피아의 실제 라트재고관련 등록이 가능하게 해」
   안쪽 틀 = 벤더피아 원래 쪽 그대로다(저장·검사도 그 쪽이). 이 글이 벤더피아에 쓰는 것은 「매입처등록」 과, 「재고관리」 매입처 안의 「바코드·입고」(바코드 만들기·입고) 뿐이다. */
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
#vp-root .vp-라트재고 > div, #vp-root .vp-상세, #vp-root .vp-바코드칸, #vp-root .vp-바코드칸 > div { min-height: 0; display: flex; flex-direction: column; }
#vp-root .vp-라트재고 .vp-표통 { flex: 0 1 auto; min-height: 80px; max-height: none; margin-top: 4px; }
#vp-root .vp-라트재고 h2 { margin: 8px 0 0; font-size: 14px; }
#vp-root .vp-라트재고 button { width: auto; margin: 0; padding: 4px 12px; border-radius: 999px; background: #f1f1ef; color: #37352f; font-size: 12px; font-weight: 600; }
#vp-root .vp-창고고르기 { margin-left: 10px; font-size: 12px; font-weight: 600; }
#vp-root .vp-창고고르기 select { width: auto; max-width: 280px; margin: 0 0 0 4px; padding: 3px 6px; font-size: 12px; }
#vp-root .vp-갈래 button { margin-right: 4px; }
#vp-root .vp-갈래 button[aria-pressed="true"] { background: #37352f; color: #fff; }
#vp-root .vp-바코드칸 { margin-top: 8px; }
#vp-root .vp-바코드칸 > * { flex-shrink: 0; }
#vp-root .vp-바코드칸 > div { flex-shrink: 1; }
#vp-root .vp-바코드칸:has(> .vp-바코드폼) { overflow: auto; }
#vp-root .vp-바코드칸 > .vp-바코드폼 ~ div, #vp-root .vp-바코드칸 > .vp-바코드폼 ~ div > * { flex-shrink: 0; }
#vp-root .vp-바코드칸 td button { padding: 0; border-radius: 0; background: none; color: #337ea9; font: inherit; font-weight: 700; }
#vp-root .vp-바코드칸 input:not([type="checkbox"]), #vp-root .vp-바코드칸 select { display: inline-block; width: auto; margin: 0; padding: 8px 12px; border: 1px solid var(--line); border-radius: 10px; background: #fff; font-size: 14px; }
#vp-root .vp-바코드칸 input[type="checkbox"] { display: inline-block; width: 16px; height: 16px; margin: 0; padding: 0; vertical-align: middle; }
#vp-root .vp-바코드칸 .vp-단품찾기 { align-self: flex-start; width: 280px; margin-top: 6px; }
#vp-root .vp-바코드폼, #vp-root .vp-바코드띠 { display: flex; flex-flow: row wrap; align-items: center; gap: 8px; margin-top: 8px; font-size: 13px; font-weight: 600; }
#vp-root .vp-바코드폼 label, #vp-root .vp-바코드띠 label { margin: 0; }
#vp-root .vp-바코드폼 input[name="수량"] { width: 80px; }
#vp-root .vp-바코드폼 button, #vp-root .vp-바코드띠 .vp-입고 { padding: 9px 16px; background: #37352f; color: #fff; font-size: 13px; }
#vp-root .vp-바코드띠 .vp-초기화 { color: #d44c47; }
#vp-root .vp-바코드칸 td svg { display: block; }
#vp-root .vp-바코드칸 :disabled { opacity: .5; }
#vp-root .vp-바코드칸 output { display: block; margin-top: 8px; font-size: 14px; font-weight: 600; white-space: pre-line; }
#vp-root .vp-바코드칸 output:empty { display: none; }
#vp-root .vp-바코드칸 output[data-종류="탈"] { color: #d44c47; }
#vp-root .vp-바코드칸 output[data-종류="됨"] { color: #448361; }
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
      <div><a class="vp-home vp-뒤로" href="/index.aspx">← 뒤로</a></div>
      <h1>라트관리</h1>
      <div class="vp-note" hidden></div>
      <div class="vp-라트박스판"><div class="vp-박스들"></div></div>
    </div>`;
  const [쪽, 뒤로, 제목, 알림, 메뉴판] = [".vp-라트", ".vp-뒤로", "h1", ".vp-note", ".vp-라트박스판"].map((s) => r.querySelector(s));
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
    제목.textContent = "라트관리" + (이름 && " · " + 이름);
    알림.textContent = 말;
    알림.hidden = !말;
  }
  /* 뒤로가기는 이것 하나 — 한 단계씩: 화면 안쪽(그 화면의 `뒤로가기` 가 true 면 거기서 끝) → 박스 메뉴 → 메인(링크 그대로) */
  뒤로.addEventListener("click", (e) => {
    if (!메뉴판.hidden) return;
    e.preventDefault();
    if (!틀들.find((f) => f && !f.hidden)?.뒤로가기?.()) 고르기(-1);
  });

  /* 벤더피아 쪽 하나를 받아 읽는다. 표식 = 그 쪽에 꼭 있는 것(없으면 로그인이 끊긴 것) */
  async function 문서(주소, 표식, opt, 급) {
    const 답 = await VP_DATA.받기(주소, { credentials: "include", cache: "no-store", ...opt }, 급);
    if (!답.ok) throw new Error("벤더피아 응답 " + 답.status);
    const doc = new DOMParser().parseFromString(await 답.text(), "text/html");
    if (표식 && !doc.querySelector(표식)) throw new Error("벤더피아 로그인이 끊겼습니다. 다시 로그인해 주세요.");
    return doc;
  }

  /* 저장 뒤 받은 쪽에 새로 생긴 벤더피아 알림 글(없으면 "") */
  function 새알림(뒤, 앞) {
    const 원래 = new Set([...앞.scripts].map((s) => s.textContent));
    return ([...뒤.scripts].filter((s) => !원래.has(s.textContent)).map((s) => s.textContent.match(/(?:alert|VPToast\.\w+)\(\s*(['"])(.*?)\1/)).find(Boolean) || [])[2] || "";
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
        까닭 = 새알림(뒤, doc);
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
      <div hidden><span><span class="vp-갈래"><button type="button">재고</button><button type="button">바코드·입고</button></span><label class="vp-창고고르기">창고 <select></select></label></span><div class="vp-상세"></div><div class="vp-바코드칸" hidden></div></div>`;
    const [목록칸, 상세칸] = 판.children;
    const [새로, 때, 박스들, 상세, 창고칸, 바코드칸] = [".vp-새로", ".vp-때", ".vp-박스들", ".vp-상세", ".vp-창고고르기 select", ".vp-바코드칸"].map((s) => 판.querySelector(s));
    const 공장 = '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>';
    let 머리 = [], 재고 = [], Lot = [], Lot말 = "", 매입처번호 = new Map();   // 매입처번호 = 이름 → 벤더피아 매입처 코드. Lot 한 줄 = [창고, 단품코드, 단품명, 옵션, 수량, 매입처]

    function 표(칸, 머리, 줄들, 열쇠, 그림칸) {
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
      const 판 = window.VP표.넓이틀(t, 머리, 열쇠);
      if (그림칸) 판.자동[머리.indexOf(그림칸)] = 420;      // 그림은 글로 넓이를 못 잰다
      판.맞춤(줄들);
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

    /* 12-26 [새 지시 소속 박스] 사장님(그대로): 「특정단품은 매입처가 아니라 실제 조립매입처에서 라트관리 해야 하는데」 → 「good 바꿔」
       업체별 단품명에서 소속이 외주업체인데 매입처가 「본사-…」 인 단품(만들자마자 본사 창고로 감)은 그 소속 업체 박스에 넣는다. 벤더피아의 매입처는 안 바꾼다.
       벤더피아 매입처도 「본사-…」 일 때만 — 둘이 다르면 표가 묵은 것이라 벤더피아대로. 창고는 읽기만(생산입고.js 와 같은 길) */
    const 열쇠 = "AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs", 업체창고 = "https://firestore.googleapis.com/v1/projects/vivivic-4b7ef/databases/(default)/documents/artifacts/vivivic-4b7ef/public/data/발주역입력_업체별단품/";
    const 본사것 = (m) => /^본사\s*-/.test(m), 코드키 = (c) => String(c || "").trim().toLowerCase();
    let 소속 = new Map();                    // 단품코드 → 소속 업체
    const 관리처 = (코드, 매입처) => (본사것(매입처) && 소속.get(코드키(코드))) || 매입처;
    async function 밖에(url, 옵션) {
      const 답 = await window.VP밖에?.(url, 옵션);
      if (답?.다리) return 답;
      const x = await fetch(url, { credentials: "omit", ...옵션 });
      return { ok: x.ok, status: x.status, 글: await x.text() };
    }
    async function 소속받기() {
      const 표답 = await 밖에("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + 열쇠, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ returnSecureToken: true }) });
      if (!표답.ok) throw new Error("표 " + 표답.status);
      const 표값 = JSON.parse(표답.글).idToken, 값 = (v) => String(v?.stringValue ?? v?.integerValue ?? "").trim(), 여럿 = (v) => v?.arrayValue?.values || [];
      const 읽기 = async (이름) => {
        const 답 = await 밖에(업체창고 + encodeURIComponent(이름.replace(/\//g, "／")), { headers: { Authorization: "Bearer " + 표값 } });
        if (!답.ok) throw new Error(이름 + " " + 답.status);
        return JSON.parse(답.글).fields || {};
      };
      const 새 = new Map(), 업체들 = 여럿((await 읽기("_업체목록")).업체들).map(값).filter((u) => u && u !== "본사");
      if (!업체들.length) throw new Error("업체 목록이 비었습니다");
      for (const [u, f] of await Promise.all(업체들.map(async (u) => [u, await 읽기(u)]))) {
        const 칸들 = 여럿(f.칸).map(값), [ci, mi] = [칸들.indexOf("단품코드"), 칸들.indexOf("매입처")];
        if (여럿(f.줄).length && (ci < 0 || mi < 0)) throw new Error(u + " 칸이 바뀌었습니다");
        for (const x of 여럿(f.줄)) {
          const v = 여럿(x.mapValue?.fields?.v);
          if (값(v[ci]) && 본사것(값(v[mi]))) 새.set(코드키(값(v[ci])), u);
        }
      }
      소속 = 새;
    }
    async function 받기() {
      새로.disabled = true;
      단품들 = null; 바뀜 = false;
      때.textContent = "재고조회를 받는 중…";
      try {
        const cfg = VP_DATA.PAGES[재고주소];
        await window.VP저장?.remove("vpCache:" + [재고주소, cfg.nameCol, "{}", "전체", "", ""].join("|"));   // 늘 새로 받는다 (열쇠 꼴 = vp-data.js list)
        const 소속일 = 소속받기().then(() => "", (e) => " · ⚠ 업체별 단품명을 못 받아 소속 박스가 지금과 다를 수 있습니다: " + e.message);
        const src = await 문서(재고주소, 창고표식), 줄들 = [];
        let 총 = 0;
        매입처번호 = new Map([...(src.getElementById("ddlSupplier")?.options || [])].filter((o) => o.value !== "전체").map((o) => [o.text.trim(), o.value]));   // 재고가 없는(새로 등록한) 매입처도 박스로
        await VP_DATA.list(cfg, 재고주소, "전체", {}, (h, 몫, 받은, 전체) => {
          머리 = h; 총 = 전체; 줄들.push(...몫);
          때.textContent = "재고조회를 받는 중… " + 글수(줄들.length) + " / " + 글수(전체);
        }, () => true, src);
        const 자리 = 셀칸.map(칸);
        if ([...자리, 칸("창고"), 칸("매입처"), 칸("단품코드")].includes(-1)) throw new Error("재고조회 표의 칸이 바뀌었습니다.");
        재고 = 줄들.filter((x) => 자리.some((i) => 수(x[i])));      // 다섯 수량이 모두 0 인 줄은 뺀다
        const 소속말 = await 소속일;
        Lot = []; Lot말 = "Lot 재고 받는 중…";
        박스그리기();
        const 시각 = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) + " 기준" + (줄들.length < 총 ? " · ⚠ " + 글수(총) + "줄 가운데 " + 글수(줄들.length) + "줄만 받음" : "") + " · 판매중·중지·품절 모두 · 수량이 모두 0인 단품은 뺌" + 소속말;
        때.textContent = 시각 + " · " + Lot말;
        const 매입처들 = new Map(줄들.map((x) => [x[칸("단품코드")], x[칸("매입처")]]));   // Lot 표에는 매입처가 없어 단품코드로 찾는다
        try {
          await Lot받기((w, 몫) => { Lot.push(...몫.map((x) => { const 보관 = 매입처들.get(x[0]) || ""; return { 매입처: 관리처(x[0], 보관), 보관, 줄: [w, ...x] }; })); });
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
    const 재고관리처 = (x) => 관리처(x[칸("단품코드")], x[칸("매입처")]);
    function 박스그리기() {
      const 몫들 = Map.groupBy(재고, 재고관리처);
      for (const m of [...Lot.map((x) => x.매입처), ...매입처번호.keys()]) if (!몫들.has(m)) 몫들.set(m, []);
      const 종 = (몫) => new Set(몫.map((x) => x[칸("단품코드")])).size;
      박스들.replaceChildren(...[...몫들].map(([m, 몫]) => [m, 몫, 종(몫)]).sort((a, z) => z[2] - a[2]).map(([m, 몫, n]) =>
        박스(m || "매입처 없음", 공장, 글수(n) + "종 · 양품 " + 글수(몫.reduce((a, x) => a + 수(x[칸("양품수")]), 0)), () => 상세열기(m))));
    }
    let 상세그리기 = () => {};
    function 상세열기(m) {
      const 이름 = m || "매입처 없음", 줄들 = 재고.filter((x) => 재고관리처(x) === m).sort((a, z) => 수(z[칸("양품수")]) - 수(a[칸("양품수")]));
      const 따로 = 줄들.some((x) => x[칸("매입처")] !== m);      // 본사 창고에 있는 단품이 섞인 박스만 「보관 매입처」 칸
      const 보일 = [칸("창고"), ...(따로 ? [칸("매입처")] : []), ...머리.map((h, i) => i).filter((i) => !안보일칸.includes(머리[i]))];
      const 제목쓰기 = (글) => { 상세.appendChild(document.createElement("h2")).textContent = 글; };
      상세그리기 = () => {
        const 고른 = 창고칸.selectedIndex > 0 ? 창고칸.value : null, 내것 = Lot.filter((x) => x.매입처 === m), Lot따로 = 내것.some((x) => x.보관 !== m);
        const 내Lot = 내것.map((x) => (Lot따로 ? [x.줄[0], x.보관, ...x.줄.slice(1)] : x.줄));
        const 셈 = new Map();
        for (const x of 줄들) 셈.set(x[칸("창고")], (셈.get(x[칸("창고")]) || 0) + 1);
        for (const x of 내Lot) if (!셈.has(x[0])) 셈.set(x[0], 0);      // Lot 만 있는 창고
        창고칸.replaceChildren(new Option("전체 (" + 글수(줄들.length) + "줄)", ""), ...[...셈].sort((a, z) => a[0].localeCompare(z[0], "ko")).map(([w, n]) => new Option(w + " (" + 글수(n) + "줄)", w)));
        창고칸.selectedIndex = 고른 === null ? 0 : [...창고칸.options].findIndex((o, i) => i && o.value === 고른);
        const 보일줄 = 고른 === null ? 줄들 : 줄들.filter((x) => x[칸("창고")] === 고른), 보일Lot = 고른 === null ? 내Lot : 내Lot.filter((x) => x[0] === 고른);
        상세.textContent = "";
        if (보일Lot.length) {
          제목쓰기(이름 + " — Lot 재고 " + 글수(Lot합(보일Lot)) + "개");
          표(상세, ["창고", ...(Lot따로 ? ["보관 매입처"] : []), "단품코드", "단품명", "옵션", "수량"], 보일Lot, "vp열넓이:매입처Lot" + (Lot따로 ? "보관" : ""));
        } else if (Lot말) 제목쓰기(Lot말);
        제목쓰기(이름 + " — 재고 " + 글수(보일줄.length) + "줄 (창고마다 한 줄 · 양품수 많은 순 · 입고예정은 모든 창고를 합친 수)");
        if (보일줄.length) 표(상세, 보일.map((i) => (i === 칸("매입처") ? "보관 매입처" : 머리[i])), 보일줄.map((x) => 보일.map((i) => x[i])), "vp열넓이:매입처상세" + (따로 ? "보관" : ""));
      };
      창고칸.selectedIndex = 0;
      상세그리기();
      갈래들[0].onclick = () => 갈래고르기(0);
      갈래들[1].onclick = () => { 갈래고르기(1); 단품목록보기(m); };
      갈래고르기(0);
      목록칸.hidden = true;
      상세칸.hidden = false;
    }
    const 갈래들 = [...판.querySelectorAll(".vp-갈래 button")];
    function 갈래고르기(k) {
      바코드번++; 단품뒤로 = null;
      갈래들.forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
      상세.hidden = 창고칸.parentNode.hidden = k !== 0;
      바코드칸.hidden = k !== 1;
    }

    /* ── 바코드·입고 — 매입처 → 단품 → 바코드 만들기 → 라벨 → 입고 (12-23 [새 지시 매입처 Lot], 벤더피아 쓰기 예외 일곱 번째) ──
       사장님 「해봐」 = 「매입처 박스를 누르면 그 안에서 바로 Lot 등록과 입고까지 할 수 있도록」 에 대한 답.
       · 만들기 = 벤더피아 Lot 등록 창(goodsLotAddPopup.aspx)의 폼 그대로 + 수량·송장번호. Lot번호는 그 창이 정한 것.
       · 입고·라벨 = 단품 Lot목록 쪽(goodsLotPopup.aspx)을 숨은 틀로 열어 바코드에 체크하고 그 쪽의 단추를 누른다(표가 Infragistics 라 글로 못 흉내 낸다).
       · 둘 다 하기 전에 다시 읽어 막고, 한 뒤 다시 읽어 **들어간 것만** 됐다고 한다. 저절로 다시 하지 않는다.
       ⚠ Lot 입고 = 예외입고가 생기고 재고조회 수량이 는다(구매입고와 겹치면 두 번). 기록을 지워도 재고는 안 준다. 그래서 「초기화」(Lot 통째 지움, 12-26)는 **모두 입고 전일 때만** 눌린다 — 벤더피아 원래 단추는 입고된 Lot 도 막지 않는다. */
    const 단품길 = "/System/Master/goodsLot.aspx", Lot길 = "/System/Master/goodsLotPopup.aspx", 만들기길 = "/System/Master/goodsLotAddPopup.aspx";
    let 단품들 = null;                       // [{no, 코드, 명, 옵션, Lot수, 매입처(= 박스), 보관(= 벤더피아 매입처)}] — 새로 받기 때 비운다
    let 회사 = "", 바뀜 = false, 바코드번 = 0;   // 바코드번 = 화면을 옮기면 늦게 온 답을 버리는 번호
    let 단품뒤로 = null;                     // 단품 하나를 보는 중이면 단품 목록으로 가는 함수
    const 표줄 = (doc, 표) => {              // Infragistics 표 → 칸 이름(key)으로 읽은 줄들
      const 열쇠들 = [...doc.querySelectorAll(`#${표} th[data-ig*=":key:"]`)].map((h) => (h.dataset.ig || "").match(/:key:(\w+)/)?.[1]);
      return [...doc.querySelectorAll(`#${표} tr[data-rowkey], #${표} tr[role="row"]`)].filter((tr) => tr.cells.length === 열쇠들.length && tr.cells[0].tagName === "TD")
        .map((tr) => Object.fromEntries(열쇠들.map((k, i) => [k, tr.cells[i].textContent.trim()])));
    };
    async function 단품받기() {
      const doc = await 문서(단품길, "#ddlSupplier");
      회사 = ([...doc.scripts].map((s) => s.textContent.match(/VP_PAGE_ACCOUNT='(\d+)\|/)).find(Boolean) || [])[1] || "";
      const 줄들 = 표줄(doc, "oGrid");
      if (!회사 || (줄들.length && ["goodsNo", "goodscd", "goodsnm", "supplierNm", "optionvalue", "lotQty"].some((k) => !(k in 줄들[0])))) throw new Error("벤더피아 단품Lot 화면이 바뀌었습니다.");
      return 줄들.map((x) => ({ no: x.goodsNo, 코드: x.goodscd, 명: x.goodsnm, 옵션: x.optionvalue, Lot수: 수(x.lotQty), 매입처: 관리처(x.goodscd, x.supplierNm), 보관: x.supplierNm }));
    }
    const Lot주소들 = (길, 단품, 더 = {}) => 길 + "?" + new URLSearchParams({ vendorCd: 회사, goodsNo: 단품.no, optionValue: 단품.옵션, ...더 });
    const Lot목록 = async (단품) => 표줄(await 문서(Lot주소들(Lot길, 단품), "#hdLotNo"), "oGrid");
    async function 바코드들(단품, Lot번호) {
      const 주소 = Lot주소들(Lot길, 단품), doc = await 문서(주소, "#hdLotNo"), 글 = new URLSearchParams(new FormData(doc.forms[0]));
      글.set(doc.getElementById("hdLotNo").name, Lot번호);
      글.append(doc.getElementById("btnLotDetailSearch").name, "Button");
      const 뒤 = await 문서(주소, "#hdLotNo", { method: "POST", body: 글 });
      return { 줄들: 표줄(뒤, "dGrid").filter((x) => x.lotNo === Lot번호), 창고들: [...뒤.getElementById("ddlWarehouse2").options].filter((o) => o.value !== "-1").map((o) => [o.value, o.text.trim()]) };
    }
    /* 송장번호 = 매입처번호 + 오늘년월일 + 오늘 라트발행차수 (12-26 사장님 「송장번호는 매입처번호+오늘년월일+오늘라트발행차수」).
       차수 = 그 매입처가 오늘 만든 송장번호 가운데 가장 큰 것 + 1 — 벤더피아 「Lot입고확인」 을 송장번호로 조회해 센다(다른 컴퓨터에서 만든 것도 들어간다).
       shortcut: 두 컴퓨터가 같은 순간에 누르면 같은 번호가 될 수 있다, 겹친 일이 생기면 만든 뒤 다시 세어 본다 */
    async function 송장번호짓기(m) {
      const 번호 = 매입처번호.get(m);
      if (!번호) throw new Error("이 박스는 벤더피아 매입처번호가 없어 송장번호를 만들 수 없습니다.");
      const 확인길 = "/System/Stock/LotNoCheckingList.aspx", 오늘 = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }), 앞 = 번호 + 오늘.replace(/-/g, "");
      const doc = await 문서(확인길, "#txtInvoiceNo"), 글 = new URLSearchParams(new FormData(doc.forms[0])), 이름 = (id) => doc.getElementById(id).name;
      글.set(이름("dcStartDt"), 오늘); 글.set(이름("dcEndDt"), 오늘); 글.set(이름("txtInvoiceNo"), 앞);
      글.append(이름("btnSearch") + ".x", "5"); 글.append(이름("btnSearch") + ".y", "5");
      const 뒤 = await 문서(확인길, "#txtInvoiceNo", { method: "POST", body: 글 });
      if (!뒤.querySelector('#oGrid th[data-ig*=":key:memo:"]')) throw new Error("벤더피아 Lot입고확인 화면이 바뀌어 송장번호를 만들 수 없습니다.");
      const 차수들 = 표줄(뒤, "oGrid").filter((x) => x.memo.startsWith(앞)).map((x) => Number(x.memo.slice(앞.length))).filter(Number.isInteger);
      return 앞 + (Math.max(0, ...차수들) + 1);
    }
    async function 바코드만들기(단품, 수량, 송장) {
      const 주소 = Lot주소들(만들기길, 단품, { LotNo: "" }), doc = await 문서(주소, "#tbLotNo");
      const [번호칸, 수량칸, 송장칸, 저장] = ["tbLotNo", "tbSeq", "tbMemo", "btnSave"].map((id) => doc.getElementById(id));
      if (!번호칸.value || !수량칸 || !송장칸 || !저장 || doc.querySelector('[name$="$hdMODE"]')?.value !== "NEW") throw new Error("벤더피아 Lot 등록 화면이 바뀌어 보내지 않았습니다.");
      const Lot번호 = 번호칸.value, 글 = new URLSearchParams(new FormData(doc.forms[0]));
      글.set(수량칸.name, String(수량)); 글.set(송장칸.name, 송장);
      글.append(저장.name + ".x", "5"); 글.append(저장.name + ".y", "5");
      let 까닭 = "";
      try { 까닭 = 새알림(await 문서(주소, "", { method: "POST", body: 글 }, "보호"), doc); } catch (e) { 까닭 = e.message; }
      let 줄들;
      try { 줄들 = await Lot목록(단품); } catch (e) { throw new Error("보냈지만 만들어졌는지 확인하지 못했습니다. 다시 누르기 전에 아래 Lot 목록을 새로 열어 확인해 주세요. (Lot " + Lot번호 + ")"); }
      const 된 = 줄들.find((x) => x.lotNo === Lot번호);
      if (!된) throw new Error("바코드가 만들어지지 않았습니다." + (까닭 ? "\n벤더피아: " + 까닭 : ""));
      return { Lot번호, 줄들, 만든: 수(된.qty) };
    }
    /* Lot목록 쪽을 숨은 틀로 열고 그 Lot 의 바코드 seqs 에 체크한다. 막는 = 벤더피아 알림이 화면에 안 뜨게(입고) */
    const 틀로드 = (틀) => new Promise((됨, 안됨) => {
      const 시계 = setTimeout(() => { 틀.removeEventListener("load", f); 안됨(new Error("벤더피아 응답이 없습니다.")); }, 60000);
      const f = () => { clearTimeout(시계); 됨(); };
      틀.addEventListener("load", f, { once: true });
    });
    async function 체크한틀(단품, Lot번호, seqs, 막는) {
      const 틀 = document.createElement("iframe");
      if (막는) 틀.setAttribute("sandbox", "allow-same-origin allow-scripts allow-forms");
      틀.setAttribute("aria-hidden", "true");
      틀.tabIndex = -1;
      틀.style.cssText = "position:fixed;left:-12000px;top:0;width:1300px;height:900px;border:0;visibility:hidden;pointer-events:none";
      const 준비 = async () => {
        for (let i = 0; i < 100; i++) {
          try { if (틀.contentWindow.$find("dGrid")?.get_rows && 틀.contentWindow.$("#btnInComeAll_Lot").length) return 틀.contentWindow; } catch (e) { /* 아직 */ }
          await new Promise((ok) => setTimeout(ok, 100));
        }
        throw new Error("벤더피아 Lot 화면을 열지 못했습니다. 로그인되어 있는지 확인해 주세요.");
      };
      try {
        let 열림 = 틀로드(틀);
        틀.src = Lot주소들(Lot길, 단품);
        document.body.appendChild(틀);
        await 열림;
        let w = await 준비();
        if (!seqs) {                         // 초기화 = 왼쪽 Lot 목록에서 그 Lot 하나만 체크
          const Lot줄들 = w.$find("oGrid").get_rows();
          let 고름 = 0;
          for (let i = 0; i < Lot줄들.get_length(); i++) if (Lot줄들.get_row(i).get_cellByColumnKey("lotNo").get_value() === Lot번호) { Lot줄들.get_row(i).get_cellByColumnKey("CHK").set_value(true); 고름++; }
          if (고름 !== 1) throw new Error("Lot 목록이 달라졌습니다. 단품을 다시 열어 주세요.");
          return { 틀, w };
        }
        w.document.getElementById("hdLotNo").value = Lot번호;
        열림 = 틀로드(틀);
        w.document.getElementById("btnLotDetailSearch").click();
        await 열림;
        w = await 준비();
        const 줄들 = w.$find("dGrid").get_rows(), 고를 = new Set(seqs);
        for (let i = 0; i < 줄들.get_length(); i++) {
          const x = 줄들.get_row(i), 값 = (k) => x.get_cellByColumnKey(k).get_value();
          if (값("lotNo") === Lot번호 && 고를.delete(String(값("seqNo")))) x.get_cellByColumnKey("CHK").set_value(true);
        }
        if (고를.size) throw new Error("바코드 목록이 달라졌습니다. Lot 를 다시 눌러 주세요.");
        return { 틀, w };
      } catch (e) { 틀.remove(); throw e; }
    }
    /* 체크한 틀에서 진짜 단추를 한 번 누르고 저장이 끝나길 기다린다. 돌려주는 값 = 탈 글("" = 없음). 묻는글 = 이 확인 창에만 「예」 */
    async function 진짜단추(단품, Lot번호, seqs, 단추, 앞일, 묻는글) {
      let 탈 = "", 보냄 = false;
      await VP_DATA.잡기(async () => {
        let 틀;
        try {
          const 열린 = await 체크한틀(단품, Lot번호, seqs, true), w = 열린.w, 알림들 = [];
          틀 = 열린.틀;
          w.alert = (m) => { 알림들.push(String(m)); };
          w.confirm = (m) => { if (묻는글?.test(m)) return true; 알림들.push(String(m)); return false; };
          앞일?.(w);
          w.document.forms[0].addEventListener("submit", () => { 보냄 = true; });
          const 끝 = 틀로드(틀);
          끝.catch(() => {});
          w.document.getElementById(단추).click();
          for (let i = 0; i < 20 && !보냄 && !알림들.length; i++) await new Promise((ok) => setTimeout(ok, 100));
          if (알림들.length) throw new Error("벤더피아: " + 알림들[0]);
          await 끝;
        } catch (e) { 탈 = e.message; }
        finally { 틀?.remove(); }
      });
      return 탈;
    }
    const 입고전 = (x) => x.InOutTypeNm === "생성" && !x.warehouseCd;
    async function 초기화하기(단품, Lot번호) {
      const 앞 = (await 바코드들(단품, Lot번호)).줄들;
      if (!앞.length || !앞.every(입고전)) throw new Error("그사이 입고된 바코드가 있어 초기화하지 않았습니다. Lot 를 다시 눌러 주세요.");
      const 탈 = await 진짜단추(단품, Lot번호, null, "btnClear", null, /초기화/);
      let 줄들;
      try { 줄들 = await Lot목록(단품); } catch (e) { throw new Error("초기화됐는지 확인하지 못했습니다. 단품을 다시 열어 Lot 목록을 봐 주세요."); }
      if (줄들.some((x) => x.lotNo === Lot번호)) throw new Error("초기화되지 않았습니다." + (탈 ? "\n" + 탈 : ""));
      return 줄들;
    }
    async function 입고하기(단품, Lot번호, seqs, 창고) {
      const 고른 = (줄들) => 줄들.filter((x) => seqs.includes(x.seqNo));
      const 앞 = 고른((await 바코드들(단품, Lot번호)).줄들);
      if (앞.length !== seqs.length || !앞.every(입고전)) throw new Error("그사이 바뀐 바코드가 있어 입고하지 않았습니다. Lot 를 다시 눌러 주세요.");
      const 탈 = await 진짜단추(단품, Lot번호, seqs, "btnInComeAll_Lot", (w) => {
        const 창고칸2 = w.document.getElementById("ddlWarehouse2");
        창고칸2.value = 창고;
        if (창고칸2.value !== 창고) throw new Error("고른 창고가 벤더피아에 없습니다.");
      });
      let 뒤;
      try { 뒤 = 고른((await 바코드들(단품, Lot번호)).줄들); }
      catch (e) { throw new Error("입고됐는지 확인하지 못했습니다. Lot 를 다시 눌러 상태를 봐 주세요."); }
      const 된 = 뒤.filter((x) => x.warehouseCd === 창고).length;
      if (된) 바뀜 = true;
      if (된 !== seqs.length) throw new Error(된 ? 글수(seqs.length) + "개 가운데 " + 글수(된) + "개만 입고됐습니다." : "입고되지 않았습니다." + (탈 ? "\n" + 탈 : ""));
    }
    /* 바코드 그림(Code128) — 스캐너로 찍으면 바코드 번호 그대로. 그림 글(JsBarcode)은 입력폼과 같은 파일을 처음 쓸 때 한 번 받는다 */
    let 그림글 = null;
    const 그림받기 = () => (그림글 ||= new Promise((됨, 안됨) => {
      if (window.JsBarcode) return 됨();
      const sc = document.createElement("script");
      sc.src = "https://vivivic-cloud.github.io/vivivic-apps/" + encodeURIComponent("영림원외주입력") + "/" + encodeURIComponent("라이브러리") + "/JsBarcode.code128.min.js";
      sc.onload = 됨; sc.onerror = () => { 그림글 = null; 안됨(new Error("바코드 그림을 받지 못했습니다.")); };
      document.head.appendChild(sc);
    }));
    /* 입고 창고 = 박스(매입처)가 곧 자기 창고 (12-26 사장님 「지금 박스로 나눠놓은 기준 자기 창고」). 벤더피아에는 매입처별 창고가 없어 0.본사로 저장한다.
       단품의 양품이 0.본사에는 없고 다른 창고에만 있으면(쇼룸·반품 등) 저절로 정하지 않고 고르게 한다 → null */
    function 자기창고(단품, 창고들) {
      const 있는 = 재고.filter((x) => 코드키(x[칸("단품코드")]) === 코드키(단품.코드) && 수(x[칸("양품수")]) > 0).map((x) => x[칸("창고")]);
      return (!있는.length || 있는.includes("0.본사")) && 창고들.find(([, t]) => t === "0.본사") || null;
    }
    let 라벨틀 = null;
    async function 라벨출력(단품, Lot번호, seqs) {
      라벨틀?.remove(); 라벨틀 = null;
      const { 틀, w } = await VP_DATA.잡기(() => 체크한틀(단품, Lot번호, seqs, false));
      라벨틀 = 틀;                          // 출력 프로그램이 이 쪽과 이어져 있어 다음 출력 때까지 둔다
      w.document.getElementById("btnPrint").click();
    }

    const 만든것 = (이름, 글, 속성 = {}) => Object.assign(document.createElement(이름), { textContent: 글 }, 속성);
    async function 단품목록보기(m) {
      const 번 = ++바코드번;
      단품뒤로 = null;
      바코드칸.replaceChildren(만든것("h2", "단품을 받는 중…"));
      try { 단품들 ||= await 단품받기(); }
      catch (e) { if (번 === 바코드번) 바코드칸.replaceChildren(만든것("h2", e.message)); return; }
      if (번 !== 바코드번) return;
      const 내것 = 단품들.filter((x) => x.매입처 === m), 찾기칸 = 만든것("input", "", { type: "search", placeholder: "단품코드·단품명으로 찾기", className: "vp-단품찾기" }), 표칸 = document.createElement("div"), 따로 = 내것.some((x) => x.보관 !== m);
      const 그리기 = () => {
        const 말 = 찾기칸.value.trim().toLowerCase(), 보일 = 내것.filter((x) => (x.코드 + " " + x.명 + " " + x.옵션).toLowerCase().includes(말));
        표칸.textContent = "";
        if (!보일.length) return void 표칸.appendChild(만든것("h2", 내것.length ? "찾는 단품이 없습니다." : "이 매입처로 등록된 판매중 단품이 없습니다."));
        const 몸 = 표(표칸, ["단품코드", "단품명", "옵션", "Lot 수", ...(따로 ? ["보관 매입처"] : [])], 보일.map((x) => [x.코드, x.명, x.옵션, x.Lot수 ? 글수(x.Lot수) : "", ...(따로 ? [x.보관] : [])]), "vp열넓이:바코드단품" + (따로 ? "보관" : ""));
        [...몸.rows].forEach((tr, i) => {
          const b = 만든것("button", tr.cells[0].textContent, { type: "button" });
          tr.cells[0].replaceChildren(b);
          tr.style.cursor = "pointer";
          tr.addEventListener("click", () => 단품보기(m, 보일[i]));
        });
      };
      찾기칸.addEventListener("input", 그리기);
      바코드칸.replaceChildren(만든것("h2", (m || "매입처 없음") + " — 단품을 누르면 바코드를 만들고 입고합니다"), 찾기칸, 표칸);
      그리기();
    }
    async function 단품보기(m, 단품) {
      const 번 = ++바코드번;
      const 폼 = document.createElement("form"), 말 = document.createElement("output"), Lot칸 = document.createElement("div"), 줄칸 = document.createElement("div");
      단품뒤로 = () => { if (!일중) 단품목록보기(m); };     // 벤더피아에 쓰는 중에는 안 움직인다
      폼.className = "vp-바코드폼"; 폼.noValidate = true; 폼.autocomplete = "off";
      폼.innerHTML = `<label>수량 <input name="수량" inputmode="numeric" maxlength="3"></label><label>송장번호 <input name="송장" readonly placeholder="자동"></label><button type="submit">바코드 만들기</button>`;
      바코드칸.replaceChildren(만든것("h2", 단품.명 + " (" + 단품.코드 + (단품.옵션 ? " · " + 단품.옵션 : "") + ")" + (단품.보관 !== m ? " — 보관 " + 단품.보관 : "")), 폼, 말, Lot칸, 줄칸);
      const 알리기 = (글, 종류) => { 말.textContent = 글; 말.dataset.종류 = 종류 || ""; };
      let 일중 = false;
      async function 일하기(글, 일) {          // 한 번에 하나만 — 두 번 눌림 막기
        if (일중) return;
        일중 = true; 알리기(글);
        상세칸.querySelectorAll("button, input, select").forEach((x) => { x.disabled = true; });
        try { await 일(); } catch (e) { 알리기(e.message, "탈"); }
        일중 = false;
        상세칸.querySelectorAll("button, input, select").forEach((x) => { x.disabled = "막힘" in x.dataset; });
      }
      function Lot그리기(줄들) {
        단품.Lot수 = 줄들.length;
        Lot칸.textContent = "";
        if (!줄들.length) return void Lot칸.appendChild(만든것("h2", "아직 만든 바코드가 없습니다. 수량을 적고 「바코드 만들기」를 눌러 주세요."));
        Lot칸.appendChild(만든것("h2", "만든 바코드 — Lot 를 누르면 라벨 출력과 입고를 합니다"));
        const 몸 = 표(Lot칸, ["Lot번호", "만든 수", "입고", "출고", "생성일", "송장번호"], 줄들.map((x) => [x.lotNo, x.qty, x.InCnt, x.OutCnt, x.regDt, x.memo]), "vp열넓이:바코드Lot");
        [...몸.rows].forEach((tr, i) => {
          tr.cells[0].replaceChildren(만든것("button", 줄들[i].lotNo, { type: "button" }));
          tr.style.cursor = "pointer";
          tr.addEventListener("click", () => 일하기("바코드를 받는 중…", async () => { await Lot열기(줄들[i].lotNo); 알리기(""); }));
        });
      }
      async function Lot열기(Lot번호) {
        const { 줄들, 창고들 } = await 바코드들(단품, Lot번호);
        if (번 !== 바코드번) return;
        줄칸.textContent = "";
        줄칸.appendChild(만든것("h2", "Lot " + Lot번호 + " — 바코드 " + 글수(줄들.length) + "개"));
        const 띠 = 줄칸.appendChild(document.createElement("div"));
        띠.className = "vp-바코드띠";
        띠.innerHTML = `<label><input type="checkbox"> 모두</label><button type="button">라벨 출력</button><select></select><button type="button" class="vp-입고">입고</button><button type="button" class="vp-초기화">초기화</button><span></span>`;
        const [모두, 라벨, 창고, 입고, 초기화, 셈] = [...띠.querySelectorAll("input, button, select, span")];
        const 자기 = m && 자기창고(단품, 창고들), 모든창고 = () => 창고.replaceChildren(new Option("입고할 창고 고르기", ""), ...창고들.map(([v, t]) => new Option(t, v)));
        if (자기) 창고.replaceChildren(new Option(m + " 창고", 자기[0]), new Option("다른 창고 보기…", "모두")); else 모든창고();
        창고.addEventListener("change", () => { if (창고.value === "모두") 모든창고(); });
        if (!줄들.length || !줄들.every(입고전)) { 초기화.dataset.막힘 = ""; 초기화.disabled = true; 초기화.title = "입고한 바코드가 있으면 초기화할 수 없습니다. 지워도 재고가 줄지 않기 때문입니다."; }
        const 몸 = 표(줄칸, ["선택", "바코드", "바코드 그림", "상태", "창고"], 줄들.map((x) => ["", x.barcode, "", x.InOutTypeNm === "생성" ? "입고 전" : x.InOutTypeNm, x.warehouseNm]), "vp열넓이:바코드줄그림", "바코드 그림");
        const 칸들 = [...몸.rows].map((tr, i) => {
          const c = 만든것("input", "", { type: "checkbox", checked: 입고전(줄들[i]) });
          tr.cells[0].replaceChildren(c);
          tr.addEventListener("click", (e) => { if (e.target !== c && !c.disabled) { c.checked = !c.checked; 세기(); } });
          c.addEventListener("change", 세기);
          return c;
        });
        그림받기().then(() => [...몸.rows].forEach((tr, i) => {
          const 그림 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          JsBarcode(그림, 줄들[i].barcode, { format: "CODE128", width: 2, height: 44, margin: 20, marginTop: 6, marginBottom: 6, displayValue: false });
          tr.cells[2].replaceChildren(그림);
        })).catch((e) => [...몸.rows].forEach((tr) => { tr.cells[2].textContent = e.message; }));
        const 고른 = () => 줄들.filter((x, i) => 칸들[i].checked);
        function 세기() { 셈.textContent = 글수(고른().length) + "개 고름"; 모두.checked = 칸들.every((c) => c.checked); }
        모두.addEventListener("change", () => { 칸들.forEach((c) => { c.checked = 모두.checked; }); 세기(); });
        세기();
        라벨.addEventListener("click", () => {
          const 몫 = 고른().map((x) => x.seqNo);
          if (!몫.length) return 알리기("라벨을 출력할 바코드를 골라 주세요.", "탈");
          일하기("라벨 출력을 여는 중…", async () => { await 라벨출력(단품, Lot번호, 몫); 알리기("라벨 " + 글수(몫.length) + "장을 출력 프로그램으로 보냈습니다. 창이 안 뜨면 이 컴퓨터에 벤더피아 출력 프로그램이 있는지 확인해 주세요."); });
        });
        초기화.addEventListener("click", () => {
          if (!confirm("Lot " + Lot번호 + " 의 바코드 " + 글수(줄들.length) + "개를 모두 지울까요?\n\n고른 것만이 아니라 이 Lot 전체가 지워지고, 되돌릴 수 없습니다.\n이미 붙인 라벨은 쓸 수 없게 됩니다.\n입고 전이라 재고는 바뀌지 않습니다.")) return;
          일하기("초기화하는 중…", async () => {
            const 남은 = await 초기화하기(단품, Lot번호);
            줄칸.textContent = "";
            Lot그리기(남은);
            알리기("Lot " + Lot번호 + " 를 초기화했습니다. 바코드 " + 글수(줄들.length) + "개를 지웠습니다.", "됨");
            폼.elements.송장.value = await 송장번호짓기(m).catch(() => "");
          });
        });
        입고.addEventListener("click", () => {
          const 몫 = 고른(), 창고명 = 창고.selectedOptions[0].text, 벤더창고 = 창고들.find(([v]) => v === 창고.value)?.[1];
          if (!몫.length) return 알리기("입고할 바코드를 골라 주세요.", "탈");
          if (!몫.every(입고전)) return 알리기("이미 입고한 바코드가 들어 있습니다. 「입고 전」만 골라 주세요.", "탈");
          if (!창고.value) { 창고.focus(); return 알리기("입고할 창고를 골라 주세요.", "탈"); }
          if (!confirm("「" + 창고명 + "」에 " + 글수(몫.length) + "개를 입고할까요?\n" + (벤더창고 !== 창고명 ? "(벤더피아에는 「" + 벤더창고 + "」로 저장됩니다)\n" : "") + "\n재고가 " + 글수(몫.length) + "개 늘어납니다.\n구매입고로 이미 넣은 물건이면 재고가 두 번 잡힙니다.\n입고한 뒤에는 기록을 지워도 재고가 줄지 않습니다.")) return;
          일하기("입고하는 중…", async () => {
            const 값 = 창고.value;
            let 탈 = null;
            try { await 입고하기(단품, Lot번호, 몫.map((x) => x.seqNo), 값); } catch (e) { 탈 = e; }
            try { Lot그리기(await Lot목록(단품)); await Lot열기(Lot번호); } catch (e) { 줄칸.textContent = ""; }
            if (탈) throw 탈;
            알리기("「" + 창고명 + "」에 " + 글수(몫.length) + "개 입고했습니다.", "됨");
          });
        });
      }
      폼.addEventListener("submit", (e) => {
        e.preventDefault();
        const 수량 = Number(폼.elements.수량.value.trim());
        if (!Number.isInteger(수량) || 수량 < 1) { 폼.elements.수량.focus(); return 알리기("수량을 1~999 숫자로 적어 주세요.", "탈"); }
        일하기("바코드를 만드는 중…", async () => {
          const 송장 = await 송장번호짓기(m);       // 누른 때 다시 센다
          const { Lot번호, 줄들, 만든 } = await 바코드만들기(단품, 수량, 송장);
          폼.reset();
          Lot그리기(줄들);
          알리기("바코드 " + 글수(만든) + "개를 만들었습니다. (Lot " + Lot번호 + " · 송장번호 " + 송장 + ")", "됨");
          await Lot열기(Lot번호);
          폼.elements.송장.value = await 송장번호짓기(m).catch(() => "");
        });
      });
      폼.elements.수량.focus();
      await 일하기("Lot 를 받는 중…", async () => { Lot그리기(await Lot목록(단품)); 폼.elements.송장.value = await 송장번호짓기(m); 알리기(""); });
    }

    창고칸.addEventListener("change", () => 상세그리기());
    판.뒤로가기 = () => {                    // 단품 → 단품 목록 → 매입처 박스. 매입처 박스면 false(= 라트관리 메뉴로)
      if (상세칸.hidden) return false;
      if (단품뒤로) { 단품뒤로(); return true; }
      바코드번++; 상세칸.hidden = true; 목록칸.hidden = false;
      if (바뀜 && !새로.disabled) 받기();     // 입고했으면 재고를 새로
      return true;
    };
    새로.addEventListener("click", 받기);
    받기();
    return 판;
  }

  메뉴판.firstElementChild.append(...화면들.map(([이름, , , 그림], k) => 박스(이름, 그림, "", () => 고르기(k))));
  document.body.appendChild(r);
  document.documentElement.classList.add("vp-clean");
})();
