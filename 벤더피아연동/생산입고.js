// 생산입고 — 메인 메뉴 「생산입고」 = orderMst.aspx#vgProd (search.js 가 부른다)
/* 12-08 [새 지시 생산입고] 사장님(그대로):
     「벤더피아 메인 메뉴에 생산입고 메뉴를 만들어서 벤더피아 실페이지의 재고관리-입고관리-구매입고 의 자료가 월별-단품명별 중복없는 입고수량이 나타나게해줘
       2026년 1월 부터 현재까지 월별로 단품명 중복없이 - 해당월병 누적 입고수량 구매사명을 확인하여 깃에배포된 영림원품목등록의 거래처별 단품명과 연결하여
       연결되는것은 단품명 카드가 되고 아닌것은 일반텍스트가되게 해주세요.」
   자료 = 벤더피아 구매입고 `/System/Stock/POWList.aspx` 조회(입고일 2026-01-01 ~ 오늘, 700줄씩 쪽 끝까지) — **읽기만**, 공용 줄 `VP_DATA.받기`.
   12-08 [새 지시 생산입고 저장] 받은 줄은 이 브라우저 localStorage `vp생산입고` 에 저장 → 다음엔 저장본 + 최근 7일(오늘 포함, 오늘-6 ~ 오늘)만 새로 받아
   그 기간(과 같은 창고번호) 줄을 바꿔 끼움. 마지막으로 받은 날 다음날이 오늘-6 보다 이르면 거기부터(빈 날 없게). 저장본 없으면 전체.
   묶음 = 입고월(입고일자 앞 7글자) + 단품명 → 한 줄: 그 달 입고수량 합 · 구매사명(여럿이면 「, 」).
   연결 = 거래처별 단품명(창고 `발주역입력_업체별단품/{업체}`, 읽기만) — 구매사명 → 업체 문서:
     구매사명 = 업체 문서 이름 그대로(조혼가구·아인가구·유한가구·럭스디자인) · 「본사-…」(본사-A공장-1 등) → 본사.
     그 업체 문서의 단품명 목록에 이 단품명이 있으면 단품 단추(goods.js `VP단품단추`, 단품관리와 같은 것), 없으면 글자 그대로. */
(() => {
  if (window.__vp생산입고) return;
  window.__vp생산입고 = true;
  const 말 = (t) => window.VP말?.("생산입고:" + t);
  const 주소 = "/System/Stock/POWList.aspx";
  const 첫날 = "2026-01-01";
  /* 12-26 [새 지시 최근 3개월] 사장님(그대로): 「최근 3개월만 불러오게 하고 나머지 내역을 불러와서 볼 수 있게 해줘」
     → 처음에는 이번 달과 앞 두 달만(달 합계가 잘리지 않게 1일부터), 「이전 내역 불러오기」 를 누르면 첫날부터 그 앞까지.
       저장본에 이미 있는 옛 달은 벤더피아에 다시 묻지 않고 그대로 보인다. */
  const 줄수 = "700";
  const KEY = "AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs", PROJ = "vivivic-4b7ef";
  const 업체창고 = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/artifacts/${PROJ}/public/data/발주역입력_업체별단품`;
  const 머리 = ["입고월", "단품명", "입고수량", "구매사명", "발주가능"];   // 「발주가능」 = 0.35.45 [새 지시 발주가능열] 늘 있는 열(값은 단추만)
  class 탈 extends Error {}
  const 쉼 = (ms) => new Promise((풀) => setTimeout(풀, ms));
  const 날짜글 = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

  const r = document.createElement("div");
  r.id = "vp-root";
  r.className = "vp-wide vp-촘촘쪽";
  r.innerHTML = `
    <div class="vp-search">
      <a class="vp-home" href="/index.aspx">← 메인</a>
      <h1>생산입고</h1>
      <div><select class="vp-월고름"></select> <select class="vp-월고름 vp-업체고름"><option value="">전체</option></select></div>
      <div class="vp-note">불러오는 중…</div>
      <button type="button" class="vp-이전내역" hidden>이전 내역 불러오기</button>
      <div class="vp-table"></div>
    </div>`;
  /* 12-08 [새 지시 생산입고 월 거르기] 사장님(그대로) 「생산입고 월별로 필터링해서 볼 수 있어야 합니다.」 — 월 고르기(전체 · 2026-01 ~ 이번 달).
     ▾ = 고른 글 끝 바로 뒤(발주역입력 드롭끝.js 와 같은 꼴: 브라우저 ▾ 걷고 같은 그림을 --끝x 자리에) */
  const st = document.createElement("style");
  st.textContent = `#vp-root select.vp-월고름 { display: inline-block; width: max-content; min-width: 0; margin: 0 0 6px; padding: 2px 16px 2px 4px; height: 22px;
  font: 11px "Microsoft Sans Serif", 돋움, sans-serif; color: #000; background: #fff; border: 1px solid #c0c0c0; border-radius: 0; cursor: pointer;
  -webkit-appearance: none; appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0h8L4 5z' fill='%23767672'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-size: 8px 5px; background-position: var(--끝x, calc(100% - 12px)) 50%; }`;
  (document.head || document.documentElement).appendChild(st);
  document.body.appendChild(r);
  document.documentElement.classList.add("vp-clean");
  const 알림 = r.querySelector(".vp-note"), 통 = r.querySelector(".vp-table"), 월고름 = r.querySelector(".vp-월고름"), 업체고름 = r.querySelector(".vp-업체고름");
  const 이전내역 = r.querySelector(".vp-이전내역");
  let 보인첫날 = 날짜글(new Date(new Date().getFullYear(), new Date().getMonth() - 2, 1));
  if (보인첫날 < 첫날) 보인첫날 = 첫날;
  function 월채우기() {
    const 끝 = new Date(), 월들 = [], 고른달 = 월고름.value;
    for (let d = new Date(Number(보인첫날.slice(0, 4)), Number(보인첫날.slice(5, 7)) - 1, 1); d <= 끝; d.setMonth(d.getMonth() + 1))
      월들.push(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"));
    월고름.innerHTML = '<option value="">전체</option>' + 월들.map((m) => `<option value="${m}">${m}</option>`).join("");
    월고름.value = 고른달;
  }
  월채우기();
  const 판재기 = document.createElement("canvas").getContext("2d");
  function 세모자리(월고름) {               // 글 끝 = 왼쪽 여백 + 고른 글 너비 + 3px
    const cs = getComputedStyle(월고름);
    판재기.font = cs.font || cs.fontSize + " " + cs.fontFamily;
    const 글 = (월고름.options[월고름.selectedIndex] || {}).text || "";
    월고름.style.setProperty("--끝x", Math.round((parseFloat(cs.paddingLeft) || 0) + 판재기.measureText(글).width + 3) + "px");
  }
  let 월거르기 = () => {};
  /* 12-08 [새 지시 생산입고 업체 거르기] 사장님(그대로) 「월별필터링 - 업체별단품명의 업체별필터링이 되게 해주세요」 — 업체별 단품명의 업체 목록(유한가구 = 진아산업으로 보임).
     줄의 업체 = 그 줄 구매사명들이 이어지는 업체 문서(`업체고르기` — 이름 그대로 · 「본사-…」 → 본사). 월과 함께 걸린다. */
  for (const 칸 of [월고름, 업체고름]) { 칸.addEventListener("change", () => { 세모자리(칸); 월거르기(); }); 세모자리(칸); }

  /* ── 벤더피아 구매입고 받기 (하우저.js 와 같은 법) ── */
  const 받기 = (url, opt) => (typeof VP_DATA !== "undefined" && VP_DATA.받기 ? VP_DATA.받기(url, opt, "사람") : fetch(url, opt));
  const 칸글 = (c) => (c.textContent || "").replace(/\s+/g, " ").trim();
  const 체크빼기 = (fd) => { for (const k of [...fd.keys()]) if (k.includes("chkItem")) fd.delete(k); return fd; };
  async function 문서받기(opt) {
    const res = await 받기(주소, { credentials: "include", cache: "no-store", ...opt });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const 글 = (await res.text()).replace(/<script\b[\s\S]*?<\/script>/gi, "");
    const doc = new DOMParser().parseFromString(글, "text/html");
    if (doc.querySelector("input[type=password]")) throw new 탈("벤더피아 로그인이 끊겼습니다. 벤더피아에 다시 로그인한 뒤 이 화면을 새로고침해 주세요.");
    return doc;
  }
  const 칸 = (doc, id) => [...(doc.forms[0] || { elements: [] }).elements].find((e) => e.name && e.name.endsWith("$" + id));
  /* 구매입고 목록(`#oGrid`) — 머리 = 제 칸에 th.igg_HeaderCaption 이 있는 줄 가운데 칸이 가장 많은 줄(바깥 틀 줄 아님), 몸 = 같은 칸 수.
     숨은 칸(창고번호)도 읽는다 — 쪽 넘김에서 같은 줄을 두 번 세지 않게. */
  function 목록읽기(doc) {
    const g = doc.getElementById("oGrid");
    if (!g) throw new 탈("구매입고 목록(#oGrid)을 찾지 못했습니다.");
    const 전체 = [...g.querySelectorAll("tr")];
    const 머리줄 = 전체.filter((tr) => !tr.querySelector("tr") && [...tr.cells].some((c) => c.matches("th.igg_HeaderCaption")))
      .sort((a, z) => z.cells.length - a.cells.length)[0];
    const 총 = Number(((doc.body.textContent || "").match(/총\s*([\d,]+)\s*건/) || [])[1]?.replace(/,/g, "") ?? NaN);
    if (!머리줄) return { heads: [], rows: [], 총: 0, doc };
    const n = 머리줄.cells.length;
    const 몸 = 전체.filter((tr) => tr !== 머리줄 && tr.cells.length === n && !tr.querySelector("tr") && !tr.querySelector("th"));
    return { heads: [...머리줄.cells].map(칸글), rows: 몸.map((tr) => [...tr.cells].map(칸글)), 총: Number.isNaN(총) ? 몸.length : 총, doc };
  }
  function 다음폼(doc, 쪽) {
    const fd = 체크빼기(new FormData(doc.forms[0]));
    const 링크 = [...doc.querySelectorAll('[id*="Pager1"] a')].find((a) => a.textContent.trim() === String(쪽));
    const 이름 = 링크 && ((링크.getAttribute("href") || "").match(/doPostBack\('([^']+)'/) || [])[1];
    fd.set("__EVENTARGUMENT", "");
    if (이름) { fd.set("__EVENTTARGET", 이름); return fd; }
    const 다음 = [...doc.querySelectorAll('[id*="Pager1"] input')].find((i) => /next/i.test(i.value || i.alt || i.name || ""));
    if (!다음) return null;
    fd.set("__EVENTTARGET", "");
    fd.delete(다음.name);
    if (다음.type === "image") { fd.append(다음.name + ".x", "5"); fd.append(다음.name + ".y", "5"); }
    else fd.set(다음.name, 다음.value);
    return fd;
  }
  async function 입고받기(알리기, 시작, 끝) {
    const 처음 = await 문서받기({});
    const fd = 체크빼기(new FormData(처음.forms[0]));
    const 놓기 = (id, v) => { const e = 칸(처음, id); if (!e) throw new 탈("구매입고 조회 칸(" + id + ")을 찾지 못했습니다."); fd.set(e.name, v); };
    놓기("dcStartDt", 시작);
    놓기("dcEndDt", 끝);
    놓기("ddlRowCnt", 줄수);
    const 조회 = 처음.querySelector("#btnSearch");   // 그림 단추라 form.elements 에 없다
    if (!조회 || !조회.name) throw new 탈("구매입고 조회 단추를 찾지 못했습니다.");
    fd.append(조회.name + ".x", "5"); fd.append(조회.name + ".y", "5");
    let 답 = 목록읽기(await 문서받기({ method: "POST", body: fd }));
    const heads = 답.heads, rows = 답.rows.slice();
    for (let 쪽 = 2; rows.length < 답.총 && 답.rows.length; 쪽++) {
      알리기(rows.length, 답.총);
      await 쉼(300);
      const 다음 = 다음폼(답.doc, 쪽);
      if (!다음) throw new 탈(쪽 + "쪽으로 넘어가는 단추를 찾지 못했습니다.");
      답 = 목록읽기(await 문서받기({ method: "POST", body: 다음 }));
      rows.push(...답.rows);
    }
    return { heads, rows, 총: 답.총 };
  }

  /* ── 거래처별 단품명 읽기 (MD팀.js 와 같은 길: 확장 다리 먼저 · 표 `vg.tok`) ── */
  async function 밖에(url, 옵션) {
    if (window.VP밖에) {
      const 답 = await window.VP밖에(url, 옵션 || null);
      if (답 && 답.다리) return 답;
    }
    const x = await fetch(url, Object.assign({ credentials: "omit" }, 옵션 || {}));
    return { ok: x.ok, status: x.status, 글: await x.text() };
  }
  async function 표받기(새로) {
    try {
      const 둔것 = JSON.parse(localStorage.getItem("vg.tok") || "null");
      if (!새로 && 둔것 && 둔것.until > Date.now() + 60000) return 둔것.tok;
    } catch (e) {}
    const 답 = await 밖에(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ returnSecureToken: true }) });
    if (!답.ok) throw new Error("표 " + 답.status);
    const d = JSON.parse(답.글);
    if (!d.idToken) throw new Error("표 없음");
    try { localStorage.setItem("vg.tok", JSON.stringify({ tok: d.idToken, until: Date.now() + 3300000 })); } catch (e) {}
    return d.idToken;
  }
  const 값 = (v) => (v ? String(v.stringValue ?? v.integerValue ?? v.doubleValue ?? "") : "");
  async function 창고읽기(이름) {
    let tok = await 표받기(false);
    let 답 = await 밖에(업체창고 + "/" + encodeURIComponent(이름.replace(/\//g, "／")), { headers: { Authorization: "Bearer " + tok } });
    if (답.status === 401) { tok = await 표받기(true); 답 = await 밖에(업체창고 + "/" + encodeURIComponent(이름.replace(/\//g, "／")), { headers: { Authorization: "Bearer " + tok } }); }
    if (답.status === 404) return null;
    if (!답.ok) throw new Error("창고 " + 이름 + " " + 답.status);
    return JSON.parse(답.글).fields || {};
  }
  async function 업체단품받기() {
    const 목록 = await 창고읽기("_업체목록");
    const 업체들 = ((목록 && 목록.업체들 && 목록.업체들.arrayValue && 목록.업체들.arrayValue.values) || []).map(값).filter(Boolean);
    const 표 = new Map();             // 업체 → Set(단품명)
    for (const u of 업체들) {
      const f = await 창고읽기(u);
      const 칸들 = ((f && f.칸 && f.칸.arrayValue.values) || []).map(값);
      const ni = 칸들.indexOf("단품명");
      const 이름들 = new Set();
      if (ni >= 0) for (const x of (f.줄 && f.줄.arrayValue.values) || []) {
        const v = (x.mapValue && x.mapValue.fields && x.mapValue.fields.v && x.mapValue.fields.v.arrayValue.values) || [];
        const 이름 = 값(v[ni]).trim();
        if (이름) 이름들.add(이름);
      }
      표.set(u, 이름들);
    }
    return 표;
  }
  /* 구매사명 → 업체 문서: 이름 그대로, 아니면 「본사-…」 는 본사 */
  const 업체고르기 = (표, 구매사) => {
    const s = String(구매사 || "").trim();
    if (표.has(s)) return s;
    if (/^본사\s*-/.test(s) && 표.has("본사")) return "본사";
    return "";
  };

  /* ── 저장본 (12-08 [새 지시 생산입고 저장]) — 이 브라우저 localStorage `vp생산입고` 만. 줄 = [창고번호, 입고일자, 단품명, 단품코드, 입고수량, 구매사명], 끝 = 마지막으로 받은 날 · 부터 = 어느 날부터 들어 있나(없으면 첫날 — 0.35.64 까지의 저장본) ── */
  const 저장열쇠 = "vp생산입고";
  function 저장읽기() {
    try {
      const d = JSON.parse(localStorage.getItem(저장열쇠) || "null");
      if (d && d.v === 1 && d.첫날 === 첫날 && Array.isArray(d.줄) && /^\d{4}-\d{2}-\d{2}$/.test(d.끝 || "")) return d;
    } catch (e) {}
    return null;
  }
  function 저장쓰기(줄, 끝, 부터) {
    try { localStorage.setItem(저장열쇠, JSON.stringify({ v: 1, 첫날, 부터, 끝, at: Date.now(), 줄 })); }
    catch (e) { 말("저장 못 함 " + (e && e.message ? e.message : e)); try { localStorage.removeItem(저장열쇠); } catch (e2) {} }
  }

  /* ── 표 ── */
  const 단추칸 = [];
  let 붙이는중 = false, 또 = false, 찾아봄 = false, 그림 = false;
  async function 단추붙이기() {
    if (!window.VP단품단추) return;
    if (붙이는중) { 또 = true; return; }
    붙이는중 = true;
    try {
      let 끝 = performance.now() + 25;
      for (const c of 단추칸) {
        if (c.된 || !c.td.isConnected) continue;
        const b = window.VP단품단추(c.이름, c.코드);
        if (b) {
          const 감 = document.createElement("div");
          감.className = "vp-goods-list";
          감.appendChild(b);
          c.td.replaceChildren(감);
          c.된 = true;
        }
        if (performance.now() > 끝) { await 쉼(0); 끝 = performance.now() + 25; }
      }
      if (!찾아봄 && 그림 && window.VP단품찾기 && window.VP단품표끝 && window.VP단품표끝()) {
        찾아봄 = true;
        const 본 = new Set(), 목록 = [];
        for (const c of 단추칸) {
          const k = c.이름 + "\u0001" + c.코드;
          if (!c.된 && !본.has(k)) { 본.add(k); 목록.push({ 이름: c.이름, 코드: c.코드 }); }
        }
        if (목록.length) window.VP단품찾기(목록).then(() => 단추붙이기()).catch(() => {});
      }
      else if (!찾아봄 && 그림) setTimeout(단추붙이기, 2000);   // 단품 이름표가 아직이면 조금 뒤 다시
      발주표시();
      말("단추 " + 단추칸.filter((c) => c.된).length + "/" + 단추칸.length);
    } finally {
      붙이는중 = false;
      if (또) { 또 = false; 단추붙이기(); }
    }
  }
  addEventListener("vp단품단추준비", () => 단추붙이기());

  /* 12-08 [새 지시 발주가능] 사장님(그대로) 「자 이곳에 입력폼 현재 상황과 연동하여 발주부속이 모두 등록 완료된 단푸명 칸에 발주가능 버튼을 만들어주세요」 · 「이 상황은 실시간 연결되어야 합니다」 · 길 「② 구글 로그인」
     github.io 작은 틀 `발주가능다리.html` 이 입력폼과 같은 로그인(앱 `erp-input`, 벤더피아 아이디 계정 — 0.35.44, 사장님 「입력폼은 벤더피아 아이디로 로그인해야 정보가 보입니다」)으로
     입력폼 erp_boms/erp_items/erp_materials 실시간 구독(읽기만)을 하고 발주가능 단품코드(소문자)만 보낸다. 로그인 기록은 그 틀(github.io)에만 — 이 쪽에는 코드 목록만 온다.
     틀에 로그인이 없으면 틀 안 「입력폼 로그인 이어받기」 단추만(까닭은 그 단추 title), 발주가능 단추 없음.
     단추 = 카드로 이어진 단품명 칸(단추칸)에만, 누름 동작 없음(지시 없음). */
  const 발주가능 = new Set();
  let 발주받음 = false;
  /* 0.35.45 [새 지시 발주가능열] 사장님(그대로) 「발주가능버튼 구매사명 옆에 새로운 열로 만들어줘」 — 단추 자리 = 단품명 칸 → 구매사명 오른쪽 「발주가능」 열(늘 있음).
     줄마다 그 줄 단품코드가 발주가능이면 그 칸에 단추(카드 연결 여부와 상관없이 단품코드로). */
  const 발주칸 = [];
  function 발주표시() {
    for (const c of 발주칸) {
      const 있음 = 발주받음 && 발주가능.has(String(c.코드 || "").trim().toLowerCase());
      let b = c.td.firstElementChild;
      if (있음 && !b) {
        b = document.createElement("button");
        b.type = "button"; b.className = "vp-등록복사 vp-발주가능"; b.textContent = "발주가능";
        c.td.appendChild(b);
      } else if (!있음 && b) b.remove();
    }
  }
  {
    const 틀 = document.createElement("iframe");
    틀.src = "https://vivivic-cloud.github.io/vivivic-apps/" + encodeURIComponent("벤더피아연동") + "/" + encodeURIComponent("발주가능다리.html");
    틀.title = "입력폼 로그인 이어받기";
    틀.style.cssText = "display:none;width:190px;height:30px;border:0;margin:0 0 0 6px;vertical-align:top;background:transparent";
    업체고름.parentNode.appendChild(틀);
    addEventListener("message", (e) => {
      if (e.origin !== "https://vivivic-cloud.github.io" || e.source !== 틀.contentWindow || !e.data || e.data.__vg !== "발주가능") return;
      발주가능.clear();
      if (e.data.상태 === "됨") {
        틀.style.display = "none";
        (Array.isArray(e.data.코드) ? e.data.코드 : []).forEach((k) => 발주가능.add(String(k).trim().toLowerCase()));
        발주받음 = true;
      } else { 틀.style.display = "inline-block"; 발주받음 = false; }
      발주표시();
    });
  }

  function 그리기(묶음들) {
    단추칸.length = 발주칸.length = 0;
    찾아봄 = false;
    const t = document.createElement("table");
    t.className = "vp-촘촘";
    const hr = t.createTHead().insertRow();
    머리.forEach((이름, i) => {
      const th = hr.appendChild(document.createElement("th"));
      th.textContent = 이름;
      if (!i) th.classList.add("vp-first");
    });
    const tb = t.createTBody();
    for (const x of 묶음들) {
      const tr = tb.insertRow();
      tr.dataset.월 = x.월;
      tr.dataset.업체 = [...x.업체].join("\u0001");
      const 글들 = [x.월, x.단품명, x.수량.toLocaleString(), [...x.구매사].join(", "), ""];
      글들.forEach((글, i) => {
        const td = tr.insertCell();
        td.textContent = 글;
        td.title = 글;
        if (!i) td.className = "vp-first";
        if (i === 1 && x.연결) { td.classList.add("vp-상품칸"); 단추칸.push({ td, 이름: x.단품명, 코드: x.코드 }); }
        if (i === 4) { td.removeAttribute("title"); 발주칸.push({ td, 코드: x.코드 }); }
      });
    }
    통.replaceChildren(t);
    그림 = true;
    const 판 = window.VP표 && window.VP표.넓이틀(t, 머리, "vp열넓이:생산입고");
    if (판) 판.맞춤(묶음들.map((x) => [x.월, x.단품명, x.수량.toLocaleString(), [...x.구매사].join(", "), "발주가능"]), (i) => (i === 1 ? { 끝: 280 } : {}));
    발주표시();
    단추붙이기();
  }

  const 업체표약속 = 업체단품받기().catch((e) => { 말("거래처별 단품명 못 읽음 " + (e && e.message ? e.message : e)); return new Map(); });
  const 오늘 = 날짜글(new Date()), 날더하기 = (날, n) => { const d = new Date(날 + "T00:00:00"); d.setDate(d.getDate() + n); return 날짜글(d); };
  let 가진줄 = [], 가진첫날 = 첫날;                  // 저장본 + 새로 받은 줄, 어느 날부터 있나

  /* 벤더피아에서 시작~끝을 받아 [창고번호, 입고일자, 단품명, 단품코드, 입고수량, 구매사명] 줄로 */
  async function 줄받기(시작, 끝, 지남) {
    const 답 = await 입고받기((받은, 총) => { 알림.textContent = "받는 중… " + 받은.toLocaleString() + " / " + 총.toLocaleString() + "줄 · " + 지남(); }, 시작, 끝);
    if (!답.rows.length) return [];                 // 그 기간 입고 0건이면 머리 칸이 없을 수 있다
    const [wi, di, ni, ci, qi, si] = ["창고번호", "입고일자", "단품명", "단품코드", "입고수량", "구매사명"].map((이름) => 답.heads.indexOf(이름));
    if ([di, ni, qi, si].some((i) => i < 0)) throw new 탈("구매입고 목록에서 입고일자·단품명·입고수량·구매사명 칸을 찾지 못했습니다.");
    return 답.rows.map((x) => [wi >= 0 ? x[wi] : "", x[di] || "", x[ni] || "", ci >= 0 ? x[ci] : "", x[qi] || "", x[si] || ""]);
  }
  const 재기 = () => { const t0 = performance.now(); return () => ((performance.now() - t0) / 1000).toFixed(1) + "초"; };

  async function 보이기(지남, 덧) {
    const 업체표 = await 업체표약속;
    const 본 = new Set(), 묶음 = new Map();
    let 줄수합 = 0;
    for (const x of 가진줄) {
      if (x[0]) { if (본.has(x[0])) continue; 본.add(x[0]); }
      const 월 = String(x[1] || "").slice(0, 7), 단품명 = String(x[2] || "").trim();
      if (!월 || 월 < 보인첫날.slice(0, 7) || !단품명) continue;
      줄수합++;
      const k = 월 + "\u0001" + 단품명;
      let g = 묶음.get(k);
      if (!g) 묶음.set(k, g = { 월, 단품명, 코드: x[3] || "", 수량: 0, 구매사: new Set(), 업체: new Set(), 연결: false });
      g.수량 += Number(String(x[4] || "0").replace(/,/g, "")) || 0;
      const 구매사 = String(x[5] || "").trim();
      if (구매사) g.구매사.add(구매사);
      const u = 업체고르기(업체표, 구매사);
      if (u) g.업체.add(u);
      if (u && 업체표.get(u).has(단품명)) g.연결 = true;
    }
    const 묶음들 = [...묶음.values()].sort((a, z) => (a.월 === z.월 ? a.단품명.localeCompare(z.단품명, "ko", { numeric: true }) : a.월 < z.월 ? -1 : 1));
    const 연결 = 묶음들.filter((x) => x.연결).length;
    월채우기();
    그리기(묶음들);
    const 조회때 = 지남();
    if (업체고름.options.length < 2) 업체고름.insertAdjacentHTML("beforeend", [...업체표.keys()].map((u) => `<option value="${u}">${u.replace(/유한가구/g, "진아산업")}</option>`).join(""));
    세모자리(월고름); 세모자리(업체고름);
    월거르기 = () => {
      const m = 월고름.value, u = 업체고름.value;
      let n = 0;
      for (const tr of 통.querySelectorAll("tbody tr")) {
        const 보임 = (!m || tr.dataset.월 === m) && (!u || tr.dataset.업체.split("\u0001").includes(u));
        tr.hidden = !보임; if (보임) n++;
      }
      알림.textContent = [m || 보인첫날 + " ~ " + 날짜글(new Date()), u && u.replace(/유한가구/g, "진아산업"), n.toLocaleString() + "줄", "조회 " + 조회때].filter(Boolean).join(" · ");
    };
    월거르기();
    이전내역.hidden = 보인첫날 <= 첫날;
    말("입고" + 줄수합 + " 묶음" + 묶음들.length + " 연결" + 연결 + " 받음" + 덧.받음 + "(" + 덧.시작 + "~) " + 지남());
    window.VP_생산입고셈 = () => ({ 입고: 줄수합, 줄: 묶음들.length, 연결, 단추: 단추칸.filter((c) => c.된).length, ...덧, 조회: 조회때, 발주가능: 발주받음 ? 발주칸.filter((c) => c.td.firstElementChild).length : null });
  }

  이전내역.addEventListener("click", async () => {
    이전내역.hidden = true;
    const 지남 = 재기(), 앞글 = 알림.textContent;
    알림.textContent = "불러오는 중…";
    try {
      let 받음 = 0;
      if (가진첫날 > 첫날) {
        const 새줄 = await 줄받기(첫날, 날더하기(가진첫날, -1), 지남);
        받음 = 새줄.length;
        가진줄 = 새줄.concat(가진줄);
        가진첫날 = 첫날;
        저장쓰기(가진줄, 오늘, 가진첫날);
      }
      보인첫날 = 첫날;
      await 보이기(지남, { 받음, 시작: 첫날, 저장본: !받음 });
    } catch (e) {
      말("이전 내역 탈 " + (e && e.message ? e.message : e));
      알림.textContent = 앞글.replace(/ · 이전 내역을 .*$/, "") + " · 이전 내역을 불러오지 못했습니다. 다시 눌러 주세요.";
      이전내역.hidden = false;
    }
  });

  (async () => {
    const 지남 = 재기();
    try {
      /* 12-08 [새 지시 생산입고 저장] 저장본(이 브라우저 localStorage 만) + 최근 7일만 새로 받아 그 기간을 바꿔 끼움. 저장본이 없으면 최근 3개월 */
      const 저장본 = 저장읽기();
      let 시작 = 보인첫날;
      가진첫날 = 보인첫날;
      if (저장본) {
        가진첫날 = 저장본.부터 || 첫날;
        시작 = 날더하기(오늘, -6);
        const 다음날 = 날더하기(저장본.끝, 1);
        if (다음날 < 시작) 시작 = 다음날;
        if (시작 < 첫날) 시작 = 첫날;
      }
      const 새줄 = await 줄받기(시작, 오늘, 지남);
      const 새번호 = new Set(새줄.map((x) => x[0]).filter(Boolean));
      가진줄 = (저장본 ? 저장본.줄.filter((x) => String(x[1]).slice(0, 10) < 시작 && !(x[0] && 새번호.has(x[0]))) : []).concat(새줄);
      저장쓰기(가진줄, 오늘, 가진첫날);
      await 보이기(지남, { 받음: 새줄.length, 시작, 저장본: !!저장본 });
    } catch (e) {
      알림.textContent = e instanceof 탈 ? e.message : "구매입고를 읽지 못했습니다. 벤더피아에 로그인되어 있는지 확인하고 새로고침해 주세요.";
      말("탈 " + (e && e.message ? e.message : e));
    }
  })();
})();
