// 입고오류 — 잘못된 입고 목록 · 근거 · 뒤에 고친 입력 · 추천 수정. 메인 메뉴 「입고오류」 = orderMst.aspx#vgErr (search.js 가 부른다)
/* 12-29 [새 지시 입고오류] 사장님(그대로): 「입고오류 내용 벤더피아연동에 입고오류 메뉴 만들어서 근거와 함께 수정 추천 하고 수정요청 시 벤더피아에 어떻게 수정 입력이 될 수 있게 할지를
     또는 이런 입고문제로 인해 수정된 다른 입력들이 있는지까지 확인하고 페이지 만들어줘」
   목록 = 창고 `벤더피아_입고오류/목록` 의 칸 `자료`(JSON 글). 업무 자료라 깃에 안 둔다. 읽기만 한다.
   「수정요청」 = 벤더피아 원래 예외출고등록·예외입고등록 화면을 열어 단품·수량·비고를 채운다. ⚠ 「저장」 은 사람이 누른다 — 이 글은 누르지 않는다.
   고쳤는지 = 벤더피아 예외출고·예외입고 목록에서 비고 `[입고오류 번호]` 로 찾는다(따로 적어 두지 않음). 못 찾아봤으면 단추를 안 준다(두 번 고침 막기). */
(() => {
  if (window.__vp입고오류) return;
  window.__vp입고오류 = true;
  const 첫날 = "2026-12-29", 창고 = "0.본사";      // 첫날 = 이 메뉴를 만든 날. 그 앞에는 `[입고오류 …]` 비고가 없다
  const 길들 = {
    출고: { 말: "예외출고", 목록: "/System/Stock/EOutList.aspx", 등록: "/System/Stock/EOutInsert.aspx", 수: "출고수량", 칸: "takeOutQty" },
    입고: { 말: "예외입고", 목록: "/System/Stock/EWList.aspx", 등록: "/System/Stock/EWInsert.aspx", 수: "입고수량", 칸: "EWQty" },
  };
  const 보기들 = [["고칠것", "고칠 것"], ["확인", "확인할 것"], ["고쳐짐", "이미 고쳐진 것"]];
  const 칸들 = ["번호", "업체", "입고일", "단품명", "명세서", "벤더피아 입고", "이상한 점", "뒤에 고친 입력", "추천 수정", "수정요청"];
  const 딱지 = (건) => "[입고오류 " + 건.번호 + "]";
  const 숫자 = (t) => Number(String(t || "").replace(/,/g, ""));

  const st = document.createElement("style");
  st.textContent = `
#vp-root button.vp-home { width: auto; margin: 0 0 12px 6px; }
#vp-root .vp-오류보기 { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 4px; }
#vp-root .vp-오류보기 button, #vp-root .vp-table button.vp-고침 { width: auto; margin: 0; padding: 6px 12px; border-radius: 999px; background: #f1f1ef; color: #37352f; font-size: 12px; font-weight: 600; }
#vp-root .vp-오류보기 button[aria-pressed="true"] { background: #37352f; color: #fff; }
#vp-root .vp-table button.vp-고침 { display: block; margin: 2px 0; padding: 4px 10px; background: #37352f; color: #fff; }
#vp-root .vp-table table.vp-촘촘 td { white-space: normal; word-break: keep-all; overflow-wrap: anywhere; }
#vp-root .vp-table table.vp-촘촘 td.vp-상품칸 .vp-goods-list { padding-bottom: 8px; }
#vp-root .vp-고침틀 { width: 100%; height: calc(100vh - 190px); min-height: 420px; border: 1px solid #c0c0c0; background: #fff; }
#vp-root .vp-입고오류 [hidden] { display: none; }`;
  document.head.appendChild(st);
  const r = document.createElement("div");
  r.id = "vp-root";
  r.className = "vp-wide vp-촘촘쪽";
  r.innerHTML = `
    <div class="vp-search vp-입고오류">
      <div><a class="vp-home vp-뒤로" href="/index.aspx">← 뒤로</a></div>
      <h1>입고오류</h1>
      <div class="vp-오류보기" hidden></div>
      <div class="vp-note" role="status">불러오는 중…</div>
      <div class="vp-table" hidden></div>
    </div>`;
  document.body.appendChild(r);
  document.documentElement.classList.add("vp-clean");
  const 쪽 = r.firstElementChild;
  const [뒤로, 제목, 보기칸, 알림, 통] = [".vp-뒤로", "h1", ".vp-오류보기", ".vp-note", ".vp-table"].map((s) => r.querySelector(s));

  /* ── 단품 단추 (goods.js 곁다리) — 구매입고.js 와 같은 길 ── */
  let 단추칸 = [];
  function 단추붙이기() {
    if (!window.VP단품단추) return;
    단추칸 = 단추칸.filter((c) => {
      const b = window.VP단품단추(c.이름, c.코드);
      if (b) c.감.replaceChildren(b);
      return !b;
    });
    if (단추칸.length && window.VP단품표끝()) window.VP단품찾기(단추칸.map(({ 이름, 코드 }) => ({ 이름, 코드 }))).catch(() => {});
  }
  addEventListener("vp단품단추준비", 단추붙이기);

  /* ── 창고 읽기 — 라트관리.js `소속받기` 와 같은 길 ── */
  async function 밖에(url, 옵션) {
    const 답 = await window.VP밖에?.(url, 옵션);
    if (답?.다리) return 답;
    const x = await fetch(url, { credentials: "omit", ...옵션 });
    return { ok: x.ok, status: x.status, 글: await x.text() };
  }
  async function 목록받기() {
    const 표답 = await 밖에("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ returnSecureToken: true }) });
    if (!표답.ok) throw new Error("표 " + 표답.status);
    const 답 = await 밖에("https://firestore.googleapis.com/v1/projects/vivivic-4b7ef/databases/(default)/documents/artifacts/vivivic-4b7ef/public/data/" + encodeURIComponent("벤더피아_입고오류") + "/" + encodeURIComponent("목록"), { headers: { Authorization: "Bearer " + JSON.parse(표답.글).idToken } });
    if (!답.ok) throw new Error("목록 " + 답.status);
    return JSON.parse(JSON.parse(답.글).fields.자료.stringValue);
  }

  /* 벤더피아 예외출고·예외입고 목록에서 이 건으로 넣은 수량. 조회만. 로그인이 끊겼거나 칸이 바뀌었으면 탈을 낸다(0 으로 치지 않는다) */
  async function 넣은수(건, 입) {
    const 길 = 길들[입.길];
    const 문서 = async (opt) => {
      const 답 = await VP_DATA.받기(길.목록, { credentials: "include", cache: "no-store", ...opt });
      const doc = new DOMParser().parseFromString(await 답.text(), "text/html");
      if (!답.ok || !doc.getElementById("btnSearch")) throw new Error("벤더피아 로그인이 끊겼습니다");
      return doc;
    };
    const 앞 = await 문서(), 글 = new URLSearchParams(new FormData(앞.getElementById("btnSearch").form)), 이름 = (id) => 앞.getElementById(id).name;
    글.set(이름("tbGoodsCd"), 입.코드);
    글.set(이름("dcStartDt"), 첫날);
    글.set(이름("dcEndDt"), VP_DATA.ymd(new Date()));
    글.set(이름("ddlRowCnt"), "700");
    글.append(이름("btnSearch") + ".x", "5"); 글.append(이름("btnSearch") + ".y", "5");
    const 뒤 = await 문서({ method: "POST", body: 글 });
    const th = [...뒤.querySelectorAll("th")].find((x) => x.textContent.trim() === "단품코드");
    if (!th) throw new Error(길.말 + " 표를 읽지 못했습니다");
    const 머리 = [...th.parentElement.children].map((x) => x.textContent.trim()), [ci, qi, mi] = ["단품코드", 길.수, "비고"].map((h) => 머리.indexOf(h));
    if (qi < 0 || mi < 0) throw new Error(길.말 + " 표의 칸이 바뀌었습니다");
    return [...뒤.querySelectorAll("tr")].filter((tr) => tr.children.length === 머리.length && !tr.querySelector("th"))
      .map((tr) => [...tr.children].map((c) => c.textContent.trim()))
      .filter((x) => x[ci] === 입.코드 && x[mi].includes(딱지(건))).reduce((m, x) => m + 숫자(x[qi]), 0);
  }

  let 건들 = [], 보기 = "고칠것", 틀 = null;
  const 셀것 = (건) => 건.상태 !== "고쳐짐" && 건.입력.length;
  const 다됨 = (건) => 셀것(건) && 건.입력.every((입) => 입.넣은 === 입.수량);
  const 상태 = (건) => (다됨(건) ? "고쳐짐" : 건.상태);

  function 그리기() {
    보기칸.replaceChildren(...보기들.map(([k, 말]) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.보기 = k;
      b.textContent = 말 + " " + 건들.filter((x) => 상태(x) === k).length;
      b.setAttribute("aria-pressed", String(k === 보기));
      b.addEventListener("click", () => { 보기 = k; 그리기(); });
      return b;
    }));
    const t = document.createElement("table");
    t.className = "vp-촘촘";
    const 머리줄 = t.createTHead().insertRow(), 몸 = t.createTBody();
    칸들.forEach((h) => { 머리줄.appendChild(document.createElement("th")).textContent = h; });
    단추칸 = [];
    const 글들 = [];
    for (const 건 of 건들.filter((x) => 상태(x) === 보기)) {
      const tr = 몸.insertRow(), 줄 = [String(건.번호), 건.업체, 건.입고일 + (건.발주 && 건.발주 !== "없음" ? " (발주 " + 건.발주 + ")" : ""), "", 건.명세서, 건.벤더, 건.이유, 건.보정, 건.추천, ""];
      줄.forEach((v) => { tr.insertCell().textContent = v; });
      const 품칸 = tr.cells[3], 끝칸 = tr.cells[9];
      품칸.className = "vp-상품칸";
      for (const [코드, 이름] of 건.단품) {
        const 감 = 품칸.appendChild(document.createElement("div"));
        감.className = "vp-goods-list";
        감.textContent = 이름;
        단추칸.push({ 감, 이름, 코드 });
      }
      if (셀것(건)) for (const 입 of 건.입력) {
        const 말 = 길들[입.길].말 + " " + 입.코드 + " " + 입.수량 + "개";
        if (입.넣은 === 0) {
          const b = 끝칸.appendChild(document.createElement("button"));
          b.type = "button"; b.className = "vp-고침"; b.textContent = 말;
          b.addEventListener("click", () => 고치기(건, 입));
        } else 끝칸.appendChild(document.createElement("div")).textContent = 말 + (입.넣은 === undefined ? " · 확인 중" : 입.넣은 === null ? " · 벤더피아 확인 안 됨" : 입.넣은 === 입.수량 ? " · 넣음" : " · ⚠ " + 입.넣은 + "개 들어감");
      }
      글들.push(줄.map((v, i) => (i === 3 ? 건.단품.map((x) => x[1]).sort((a, z) => z.length - a.length)[0] : i === 9 && 셀것(건) ? "예외출고 otLR12w 100개 확인" : v)));
    }
    통.replaceChildren(t);
    통.hidden = 보기칸.hidden = !!틀;
    window.VP표.넓이틀(t, 칸들, "vp열넓이:입고오류").맞춤(글들, (i) => (칸들[i] === "단품명" ? { 끝: 340, 더함: 130 } : 칸들[i] === "뒤에 고친 입력" ? { 끝: 210 } : 칸들[i] === "추천 수정" ? { 끝: 170 } : { 끝: i === 9 ? 170 : 130, 더함: 24 }));
    단추붙이기();
  }

  function 닫기() {
    틀?.remove();
    틀 = null;
    제목.textContent = "입고오류";
    그리기();
  }
  뒤로.addEventListener("click", (e) => { if (틀) { e.preventDefault(); 알림.textContent = 처음글; 닫기(); } });

  /* 벤더피아 등록 화면을 열어 채운다: ① 처음 뜨면 단품 조회 ② 조회되면 수량·비고·체크 ③ 그 뒤 쪽이 다시 뜨면(= 저장 누름) 목록에서 확인 */
  async function 고치기(건, 입) {
    const 길 = 길들[입.길];
    알림.textContent = "벤더피아에 이미 넣었는지 보는 중…";
    try { 입.넣은 = await 넣은수(건, 입); }
    catch (e) { 알림.textContent = "열지 못했습니다. " + e.message; return; }
    if (입.넣은) { 알림.textContent = "이미 벤더피아에 들어가 있습니다."; 그리기(); return; }
    let 차례 = 0;
    const f = 틀 = document.createElement("iframe");
    f.className = "vp-고침틀";
    f.title = 길.말 + "등록";
    제목.textContent = "입고오류 " + 건.번호 + " · " + 길.말 + " " + 입.코드 + " " + 입.수량 + "개";
    보기칸.hidden = 통.hidden = true;
    알림.textContent = "벤더피아 화면을 여는 중…";
    f.addEventListener("load", async () => {
      if (틀 !== f) return;
      const w = f.contentWindow, d = f.contentDocument, 칸 = (id) => d.getElementById(id);
      try {
        if (차례 === 0) {
          const 창 = [...(칸("ddlWarehouse")?.options || [])].find((o) => o.text.trim() === 창고);
          if (!창 || !칸("tbGoodsCd") || !칸("btnSearch")) throw new Error("벤더피아에 로그인되어 있는지 확인해 주세요.");
          칸("ddlWarehouse").value = 창.value;
          칸("ddlStatus").selectedIndex = 0;      // 전체 — 품절 단품도 찾게
          칸("tbGoodsCd").value = 입.코드;
          차례 = 1;
          칸("btnSearch").click();
        } else if (차례 === 1) {
          const 줄들 = w.$find("oGrid").get_rows(), 맞 = [];
          for (let i = 0; i < 줄들.get_length(); i++) {
            const x = 줄들.get_row(i), 글 = (k) => String(x.get_cellByColumnKey(k).get_text()).trim();
            if (글("goodsCd") === 입.코드 && 글("wNm") === 창고 && 글("stockStatus") === "양품") 맞.push(x);
          }
          if (맞.length !== 1) throw new Error(창고 + "의 " + 입.코드 + " 줄이 " + 맞.length + "개라 채우지 않았습니다.");
          맞[0].get_cellByColumnKey(길.칸).set_value(입.수량);
          맞[0].get_cellByColumnKey("memo").set_value(딱지(건) + " " + 건.입고일 + " 입고 바로잡음");
          맞[0].get_element().querySelector('input[type="checkbox"]').checked = true;
          차례 = 2;
          알림.textContent = "수량을 확인하고 아래 화면의 「저장」을 누르면 벤더피아에 들어갑니다.";
        } else if (차례 === 2) {
          알림.textContent = "벤더피아에 들어갔는지 확인하는 중…";
          입.넣은 = await 넣은수(건, 입);
          if (틀 !== f) return;
          if (!입.넣은) { 차례 = 3; throw new Error("벤더피아에 아직 안 들어갔습니다. 뒤로 가서 다시 눌러 주세요."); }
          알림.textContent = 입.코드 + " " + 길.말 + " " + 입.넣은 + "개가 들어갔습니다." + (입.넣은 === 입.수량 ? "" : " ⚠ 추천 수량은 " + 입.수량 + "개입니다.");
          닫기();
        }
      } catch (e) {
        window.VP말?.("입고오류:탈 " + (e && e.message ? e.message : e));
        알림.textContent = e && e.message ? e.message : String(e);
        if (차례 === 2) 입.넣은 = null;         // 저장 뒤 확인을 못 했다 — 다시 누를 수 없게
      }
    });
    f.src = 길.등록;
    쪽.appendChild(f);
  }

  let 처음글 = "";
  (async () => {
    try { 건들 = await 목록받기(); }
    catch (e) {
      window.VP말?.("입고오류:탈 " + (e && e.message ? e.message : e));
      알림.textContent = "입고오류 목록을 읽지 못했습니다. 새로고침해 주세요.";
      return;
    }
    처음글 = "모두 " + 건들.length + "건";
    알림.textContent = 처음글;
    그리기();
    for (const 건 of 건들) if (셀것(건)) for (const 입 of 건.입력) {
      try { 입.넣은 = await 넣은수(건, 입); }
      catch (e) { 입.넣은 = null; 처음글 = "모두 " + 건들.length + "건 · ⚠ 벤더피아에 이미 넣었는지 확인하지 못했습니다. 로그인을 확인하고 새로고침해 주세요."; if (!틀) 알림.textContent = 처음글; }
      if (!틀) 그리기();
    }
  })();
})();
