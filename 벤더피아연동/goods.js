// 단품관리·상품관리·재고조회 화면을 VIVIVIC 디자인의 표로 바꾼다 (10-21: 이름 버튼이 첫 칸인 표. 서류관리 제품표 꼴).
// 목록은 벤더피아에서 받아 저장해 두고(새로고침·새 로그인 전까지), 필터는 받아온 목록에서 바로 적용한다.
// 버튼을 누르면 그 항목의 데이터를 보여준다.
/* 10-24 — 한 벌 = 이 화면 글 전체. 배송관리·CS등록에서는 **두 벌**을 곁다리로 돌린다(상품관리 한 벌 + 단품관리 한 벌).
   그래서 상세(`show`·`detailFields`·수입정보·부속보기 …)를 두 벌로 베끼지 않고 **같은 글을 두 번 돌린다**. */
(() => {
/* 10-26 [새 지시 점 안내 모든 쪽] 사장님: 「시에스등록등 상품/단품버튼이 나타나는 페이지에는 항상 색상별 점 표시에 대한 안내가 나타나도록 해줘」
   점 안내는 **여기 한 곳에서만** 만든다(색은 goods.css `--점-*`). 단품·상품·재고 쪽은 아래 `root.innerHTML` 에서,
   배송관리·CS등록(`search.js` 가 쪽 머리를 그린다)은 `점안내붙이기` 가 제목 밑에 같은 글을 붙인다.
   ⚠ 새 쪽에 상품/단품 단추를 넣으면 거기에도 이 안내를 붙여라. */
const 점안내글 = () => '<div class="vp-legend"><span class="g">재고조회 목록에 있음</span><span class="r">조혼가구와 일치</span><span class="o">카탈로그(inghome)와 맞음</span><span class="b">서류관리 연결</span></div>';
const 점안내붙이기 = () => {
  if (VP_DATA.PAGES[location.pathname]) return;          // 단품·상품·재고는 제 머리에서 이미 그린다
  const 붙이기 = () => {
    const 쪽 = document.querySelector("#vp-root > .vp-search");
    if (!쪽) return null;
    if (!쪽.querySelector(":scope > .vp-legend")) {
      const h1 = 쪽.querySelector(":scope > h1");
      if (!h1) return null;
      h1.insertAdjacentHTML("afterend", 점안내글());
    }
    return 쪽;
  };
  const 쪽 = 붙이기();
  /* 쪽 머리가 다시 그려져도 사라지지 않게 — 직계 자식 바뀜만 본다(표 칸 수천 개는 안 본다) */
  const 지킴 = new MutationObserver(() => { 붙이기(); });
  const 찾기 = new MutationObserver(() => {
    const 이쪽 = 붙이기();
    if (이쪽) { 찾기.disconnect(); 지킴.observe(이쪽, { childList: true }); }
  });
  if (쪽) 지킴.observe(쪽, { childList: true });
  else 찾기.observe(document.body || document.documentElement, { childList: true, subtree: true });
};
if (!window.__vp점안내돌았나) { window.__vp점안내돌았나 = true; try { 점안내붙이기(); } catch (e) {} }
/* 10-26 [새 지시 한번에] 사장님: 「되도록 불러온 정보의 상태과 그 작동은 한번에 되게 해줘」
   배송관리·CS등록(곁다리 두 벌)의 이름 단추는 **네 점·양품 수량이 다 갖춰진 뒤에 한꺼번에** 붙는다 — 단추 먼저, 점은 누른 뒤에 — 이렇게 나뉘지 않게.
   갖출 것: 단품 벌 = 재고조회(초록 점·양품)·조혼가구(빨강)·서류관리 차수(파랑) / 상품 벌 = 카탈로그(주황). 모두 되면(`다됨`) 두 벌이 함께 칸을 채운다.
   재고조회 전체는 **열 때 받지 않는다**(0.34.60 그대로). 조회 목록이 다 온 뒤(`VP조회중` 꺼짐) 한 번 받고, 받는 동안 이름 찾기는 쉰다(벤더피아는 요청을 하나씩 처리한다).
   받은 재고는 `vpStock`(단품코드·양품수 두 칸뿐, 금액·사람 칸 없음)에 **10분** 둔다 — 10분 안의 F5·다시 열기는 요청 0 으로 바로 다 붙는다. 10분이 넘으면 다시 받는다.
   ⚠ `vpCache:`(F5 에 지움) 가 아닌 따로 칸이다: 목록 화면(단품·상품·재고조회)은 그대로 F5 마다 새로 받는다. 이 칸은 단추 점·수량에만 쓴다. */
const 한번에 = (() => {
  const STOCK = "/System/Stock/StockList.aspx";
  const 저장칸 = "vpStock", 살날 = 10 * 60 * 1000;
  const 창고0 = window.VP저장 || (typeof chrome !== "undefined" ? chrome.storage?.local : null);
  const 열쇠 = (c) => String(c == null ? "" : c).trim().toLowerCase();
  const s = { 재고: null, 재고됨: false, 재고약속: null, 준비: { 상품: false, 단품: false }, 다됨: false, 들을것: [], 누름중: 0 };
  const 알리기 = () => { for (const f of s.들을것) { try { f(); } catch (e) {} } };
  const 살피기 = () => {
    if (s.다됨 || !s.준비.상품 || !s.준비.단품 || !s.재고됨) return;
    s.다됨 = true;
    window.VP말?.("한번에:다됨 재고" + (s.재고 ? s.재고.size : "없음"));
    알리기();
  };
  /* 열 때: 저장된 재고가 10분 안이면 그것을 쓴다(요청 0). 아니면 조회 뒤 `재고시작` 을 기다린다. */
  const 읽음 = Promise.resolve(창고0 && 창고0.get(저장칸)).then((받음) => {
    const v = 받음 && 받음[저장칸];
    if (!v || v.v !== 1 || !Array.isArray(v.쌍) || !(Date.now() - v.at < 살날)) return;
    const m = new Map();
    for (let i = 0; i + 1 < v.쌍.length; i += 2) m.set(v.쌍[i], v.쌍[i + 1]);
    s.재고 = m; s.재고됨 = true;
    window.VP말?.("재고:저장 " + m.size + "가지 · " + Math.round((Date.now() - v.at) / 60000) + "분 전");
  }).catch(() => {});
  async function 받기() {
    await 읽음;
    if (s.재고됨) return;
    while (window.VP조회중) await new Promise((r) => setTimeout(r, 150));     // 조회 목록과 겹치지 않게 — 목록이 다 온 뒤
    const t0 = Date.now();
    const m = new Map();
    await VP_DATA.list({ ...VP_DATA.PAGES[STOCK], fixed: { ddlSearchType: "ALL" } }, STOCK, "전체", {}, (h, rows) => {
      const c = h.indexOf("단품코드"), q = h.indexOf("양품수");
      for (const row of rows) {
        const k = 열쇠(row[c]);
        if (k) m.set(k, (m.get(k) || 0) + (Number(String(row[q]).replace(/,/g, "")) || 0));
      }
    });
    s.재고 = m;
    window.VP말?.("재고:받음 " + m.size + "가지 " + (Date.now() - t0) + "ms");
    const 쌍 = [];
    for (const [k, n] of m) 쌍.push(k, n);
    if (창고0) 창고0.set({ [저장칸]: { v: 1, at: Date.now(), 쌍 } }).catch?.(() => {});
  }
  /* 조회 목록을 그려 이름 칸을 채우려 할 때(첫 `곁다리단추`) 부른다. 한 번만 받는다. 못 받으면 초록 점 없이 붙인다. */
  function 재고시작() {
    if (s.재고약속) return s.재고약속;
    s.재고약속 = 받기().catch((e) => { window.VP말?.("재고:못받음 " + (e && e.message ? e.message : e)); })
      .then(() => { const 늦음 = s.다됨; s.재고됨 = true; 살피기(); if (늦음) 알리기(); });
    /* 벤더피아가 끝내 답이 없을 때 단추를 한없이 붙들지 않는다 — 30초 뒤엔 초록 점 없이 붙이고, 재고가 오면 그때 칠한다 */
    setTimeout(() => { if (!s.재고됨) { s.재고됨 = true; 살피기(); } }, 30000);
    return s.재고약속;
  }
  /* 이름 찾기(하나찾기 10줄)는 재고를 받는 동안·단추 상세를 받는 동안 쉰다 — 그것들이 먼저 간다 */
  async function 비켜서기() {
    if (s.재고약속 && !s.재고됨) await s.재고약속;
    while (s.누름중) await new Promise((r) => setTimeout(r, 100));
  }
  return { s, 열쇠, 살피기, 재고시작, 비켜서기, 들을것: (f) => s.들을것.push(f) };
})();
const 한벌돌리기 = (단품곁다리) => {
  const { PAGES, list: fetchList, ymd } = VP_DATA;
  /* ④ **곁다리 모드** — 사장님 10-15: 「이곳에 도착하는 상품명을 상품관리와 동일한
       상품버튼으로 변경해 주세요. 이버튼으로 나타나는 동작은 상품관리의 상품버튼과 동일 합니다.」
       (장부 a1792028003 아래 · 짚으신 곳은 배송관리 표의 상품명 칸)
     배송관리(`search.js`)가 이 글을 **불러** 쓸 때가 그때다. 그러면 이 글은
     **상품관리와 똑같이** 돈다 — `PAGES` 의 상품관리 칸을 그대로 쓴다.
     ⚠ 상품관리 코드를 **베끼지 않는다.** 단추 꼴(`labelButton`)도 누른 뒤 하는 일(`show`)도
       상품관리가 쓰는 **그 하나**를 부른다. 두 벌이 되면 갈라진다.
     ⚠ 곁다리일 때는 제 화면(검색칸·목록)을 **그리지 않는다** — 상세 판과 창만 쓴다
       (`search.css` 의 `.vp-곁다리` 가 몸통을 감춘다). */
  const 곁다리길 = "/System/Master/salesGoods.aspx";
  const 단품길 = "/System/Master/goods.aspx";
  /* 곁다리로 부른 표 둘 — 어느 쪽이든 받는다.
     ㄱ) `search.js` 가 세운 `window.VP상품단추요청` (뒷길로 불렀을 때)
     ㄴ) **배송관리 길 그 자체** — 10-15 부터 `불러오기.js` 가 이 글을 거기에도 보낸다.
         차례에 안 기대려고 길도 본다(search.js 가 먼저 안 돌아도 선다). */
  const 배송관리인가 = /firmdvlist\.aspx/i.test(location.pathname);
  const 곁다리부름 = !PAGES[location.pathname] && (window.VP상품단추요청 || 배송관리인가);
  if (단품곁다리 && !곁다리부름) return;      // 단품 한 벌은 곁다리로 부를 때만
  const page = PAGES[location.pathname]
    || (곁다리부름 ? PAGES[단품곁다리 ? 단품길 : 곁다리길] : null);
  if (!page) return;
  /* ⚠⚠ **두 번 돌지 않는다.** 10-15 부터 이 글이 배송관리에 **두 길로** 올 수 있다 —
     `불러오기.js` 가 보내는 것과 `search.js` 의 뒷길. 두 번 돌면 곁다리 통이 둘이 되고
     벤더피아에 같은 조회를 두 번 보낸다. 여기서 한 번만 돌게 막는다. */
  const 돌았다열쇠 = 단품곁다리 ? "__vp단품돌았나" : "__vp굿즈돌았나";
  if (window[돌았다열쇠]) return;
  window[돌았다열쇠] = true;
  const 곁다리 = !PAGES[location.pathname];
  const 내길 = 곁다리 ? (단품곁다리 ? 단품길 : 곁다리길) : location.pathname;

  const startDt = document.getElementById("dcStartDt");
  const endDt = document.getElementById("dcEndDt");
  /* 곁다리는 이 화면(배송관리·주문관리)의 폼을 안 쓴다 — 목록은 늘 그 화면을 새로 열어 받는다(아래 `load`) */
  if (!곁다리 && (!document.forms[0] || !document.getElementById("btnSearch") || !document.getElementById("divGrid"))) return;

  // 연결된 화면의 목록을 단품코드로 묶어 둔다
  //  상품관리 → 단품관리: 단품코드 → 단품 줄
  //  단품관리 → 상품관리: 단품코드 → 그 단품이 들어간 상품 줄들
  // 단품코드 뒤에 공백이 붙어 있거나 대소문자가 다른 경우가 있어 맞춰서 비교한다
  const codeKey = (code) => code.trim().toLowerCase();
  /* ② **맞댈 때만 쓰는 열쇠** (바이글 10-15 가 정했다) — 서류관리와 코드 꼴이 달라
       조용히 안 맞던 것을 잡는다:
         벤더피아연동  `code.trim().toLowerCase()`            (소문자로 만든다)
         서류관리      `replace(밑줄꼴, "_")`                  (소문자로 안 만든다)
       어느 쪽도 다른 쪽을 품지 못한다. 그래서 셋을 다 한다 —
       **앞뒤 빈칸 털기 → 밑줄 꼴과 `-` 를 `_` 하나로 → 소문자.**
     ⚠ **저장된 값은 안 고친다.** 화면에 보이는 코드는 서류에 적힌 그대로다.
       이 열쇠는 **맞대는 순간에만** 씌운다.
     ⚠ 서류관리의 `코드열쇠`(그쪽 `js/parse.js`)를 **고치지 마라** — 딴 작업자 자리다.
     ⚠⚠ `-` 를 `_` 로 함께 보는 것은 **바이글이 정한 것**이고, 서류관리 쪽 주석과 어긋난다:
       거기엔 「`-`(U+002D) 는 **넣지 마십시오** — 진짜로 다른 제품입니다」 라고 적혀 있다.
       바이글에게 그 글귀를 그대로 올렸다. 되돌리려면 아래 묶음에서 `\u002D` 만 빼면 된다. */
  const 맞대기열쇠 = (v) => String(v == null ? "" : v).trim()
    .replace(/[\u005F\u2581\uFF3F\u2017\u002D]/g, "_").toLowerCase();
  const toNumber = (text) => Number(String(text).replace(/,/g, "")) || 0;
  // 조혼가구 프로그램의 단품명 검색(모든 거래처 탭)과 연결된 단품 (ing단품코드 = 단품코드) → 버튼 아래 붉은 선
  // 목록은 조혼가구 프로그램을 크롬에서 열 때 받아 둔 것(vpJohon)을 쓰고, 아직 없으면 johon.js에 넣어 둔 목록을 쓴다
  const johon = new Map();  // 단품코드 → ["거래처: ING단품명", …]
  let johonCards = {};      // 단품코드 → [[거래처, ING단품명, 부속들]] (에이엠티 발주확정 부속카드)
  let johonOld = false;     // 엣지면·뒷판홈·전도방지 값이 없는 예전 자료 (조혼가구 프로그램을 다시 열면 새로 받는다)
  let johonJundo = [];      // 전도방지 공통부속 (기본 재단도면의 잔재 자리에 함께 앉힌다)
  function setJohon(parts) {
    johon.clear();
    for (const [supplier, name, code] of parts) {
      const key = codeKey(code);
      if (!johon.has(key)) johon.set(key, []);
      johon.get(key).push(`${supplier}: ${name}`);
    }
  }
  setJohon(typeof VP_JOHON_PARTS === "undefined" ? [] : VP_JOHON_PARTS);
  // 깃허브에서 온 글은 확장 저장소에 바로 못 닿는다 — 다리(VP저장)를 먼저 본다.
  const 창고 = window.VP저장 || (typeof chrome !== 'undefined' ? chrome.storage?.local : null);
  const johon읽기 = Promise.resolve(창고 && 창고.get("vpJohon")).then((받은 = {}) => {
    const vpJohon = 받은 && 받은.vpJohon;
    if (!vpJohon?.parts?.length) return;  // 비어 있는 자료면 johon.js 목록을 그대로 쓴다
    setJohon(vpJohon.parts);
    johonCards = vpJohon.cards || {};
    johonOld = (vpJohon.v || 1) < 3;
    johonJundo = vpJohon.jundo || [];
    전부다시칠하기();
    if (panel.dataset.name) show(panel.dataset.name, ...panel._args);
  });
  function markJohon(b, codes) {
    const names = [...new Set(codes.flatMap((c) => johon.get(codeKey(c)) || []))];
    b.classList.toggle("vp-johon", names.length > 0);
    if (names.length) b.title = `조혼가구 프로그램 단품명\n${names.join("\n")}`;
    else b.removeAttribute("title");
  }

  // 단품명에 "(사용안함)"이 들어간 단품은 버튼을 만들지 않는다
  const unused = (name) => /\(\s*사용\s*안\s*함\s*\)/.test(name);
  const splitCodes = (cell) => cell.split("+").map(codeKey).filter(Boolean);
  let linked = null;  // { heads, byCode: Map }
  async function loadLinked() {
    const { url, status } = page.link;
    const cfg = PAGES[url];
    const byCode = new Map();
    let heads = [];
    /* 10-30 [새 지시 단품상세보기] 단품관리 화면에서 받는 이 목록(상품관리 전체 기간)을 다 받으면 납품내역 `납품내역_상품목록` 에 한 번 올린다 — 새 요청 없음 */
    const 상품목록 = !곁다리 && page === PAGES[단품길] ? [] : null;
    await fetchList(cfg, url, status, { from: "2000-01-01" }, (h, rows) => {
      heads = h;
      if (상품목록) 상품목록.push(...rows);
      const i = h.indexOf("단품코드");
      for (const row of rows) {
        if (cfg.nameCol === "단품명") { byCode.set(codeKey(row[i]), row); continue; }
        for (const code of new Set(splitCodes(row[i]))) {
          if (!byCode.has(code)) byCode.set(code, []);
          byCode.get(code).push(row);
        }
      }
    }, () => true, null, !!곁다리);     // 곁다리(배송관리·CS등록)는 뒤에서 받기 — 사장님이 다른 단추를 누르거나 조회하면 그것이 먼저 간다
    linked = { heads, byCode };
    if (!곁다리 && page.nameCol === "상품명") for (const g of groups.values()) fillRow(g);   // 표 단품명 칸 단추 이름을 단품관리 이름으로 (11-17)
    if (panel.dataset.name) show(panel.dataset.name, ...panel._args);
    if (상품목록) {
      const 첫 = 상품목록올리기(heads, 상품목록, null);   // 기다리지 않는다 — 못 올려도 화면은 그대로
      중지상품올리기(cfg, url, heads, 상품목록, 첫);       // 11-19 판매중지 상품도(뒤에서, 화면·linked 는 그대로)
    }
  }
  /* 11-19 [새 지시 판매중지흐리게] 사장님(그대로): 「판매중지도 약간 죽은느낌으로 보이게 해줘」 (발주역입력 업체별 단품명 「관련 상품」)
     연결 목록(`link.status` "1" 판매중)은 그대로 두고 — 단품관리 상세 「관련 상품」·`linked` 는 안 바뀐다 —
     상품관리 판매상태 **2 = 중지**(벤더피아지도 Master_상품관리 `ddlStatus`: 전체·1 판매중·2 중지·3 품절) 전체 기간을 **뒤에서**(background) 한 번 더 받아
     판매중 줄과 합쳐 `납품내역_상품목록` 에 다시 올린다(중지 줄은 판매상태 「중지」, 짓기 차례상 맨 뒤). 저장(`vpCache:`)도 같이 써서 두 번째부터는 요청 0.
     첫 올림(판매중만)은 창고에 있던 중지 줄을 지킨다(`옛중지줄`) — 중지를 받기 전에 단품관리를 떠나도 창고에서 중지 상품이 빠지지 않게.
     ⚠ 11-19 사장님이 단품관리를 열고 몇 분 안에 떠나 중지가 하나도 안 올라갔다 → 받는 동안 20초마다 중간 올림(받은 중지 + 옛 중지 지킴). 다 받으면 마지막에 받은 그대로(옛 중지 안 지킴). */
  async function 중지상품올리기(cfg, url, heads, 판매중, 첫) {
    try {
      const 중지 = [];
      let 중간때 = Date.now();
      await fetchList(cfg, url, "2", { from: "2000-01-01" }, (h, rows) => {
        if (h.join("\t") !== heads.join("\t")) return;
        const si = h.indexOf("판매상태");
        for (const row of rows) { const x = [...row]; if (si >= 0) x[si] = "중지"; 중지.push(x); }
        /* 11-19 중지 목록은 크다(전체 기간을 날짜로 쪼개 받음) — 다 받기 전에 단품관리를 떠나도 받은 만큼은 남게 20초마다 중간 올림(옛 중지 줄도 지킴) */
        if (Date.now() - 중간때 > 20000) { 중간때 = Date.now(); const 지금 = [...판매중, ...중지]; 첫.then(() => 상품목록올리기(heads, 지금, null)); }
      }, () => true, null, true);
      await 첫;
      await 상품목록올리기(heads, [...판매중, ...중지], []);
    } catch (e) {
      window.VP말?.("상품목록:중지 못받음 " + (e && e.message ? e.message : e));
    }
  }

  // 최근 3개월 배송수량이 많은 순서의 이름 목록 (undefined: 불러오는 중, null: 실패)
  let top;
  let shipped = new Set();  // 최근 3개월 배송수량이 1개 이상인 이름
  async function loadTop() {
    const { url, nameCol } = page.top;
    const today = new Date();
    const start = new Date(today);
    start.setMonth(start.getMonth() - 3);

    const qty = new Map();
    await fetchList({ nameCol, rowCnt: "500", passes: 1 }, url, "", { from: ymd(start), to: ymd(today) }, (h, rows) => {
      const n = h.indexOf(nameCol);
      const q = h.indexOf("배송수량");
      for (const row of rows) {
        const name = row[n].trim();
        // 벤더피아가 페이지를 넘길 때 같은 줄을 다시 줄 때가 있어 더하지 않고 큰 값을 쓴다
        if (name && name !== "총합계") qty.set(name, Math.max(qty.get(name) || 0, Number(row[q].replace(/,/g, "")) || 0));
      }
    });
    top = [...qty].sort((a, b) => b[1] - a[1]).map(([name]) => name);
    shipped = new Set([...qty].filter(([, n]) => n > 0).map(([name]) => name));
    apply();
  }

  // 재고조회의 단품별 양품수 (단품코드 → 수량). 상태 전체, 단품별(창고 합계)로 받는다
  const STOCK_URL = "/System/Stock/StockList.aspx";
  let stockByCode = null;
  async function loadStock() {
    const cfg = { ...PAGES[STOCK_URL], fixed: { ddlSearchType: "ALL" } };
    const byCode = new Map();
    await fetchList(cfg, STOCK_URL, "전체", {}, (h, rows) => {
      const c = h.indexOf("단품코드");
      const q = h.indexOf("양품수");
      for (const row of rows) {
        if (!row[c].trim()) continue;
        const key = codeKey(row[c]);
        byCode.set(key, (byCode.get(key) || 0) + toNumber(row[q]));
      }
    }, () => true, null, !!곁다리);
    stockByCode = byCode;
    전부다시칠하기();
    if (panel.dataset.name) show(panel.dataset.name, ...panel._args);
  }

  const root = document.createElement("div");
  root.id = "vp-root";
  root.className = "vp-wide";
  root.innerHTML = `
    <div class="vp-goods">
      <a class="vp-home" href="/index.aspx">← 메인</a>
      <h1>${page.title}</h1>
      ${곁다리 ? "" : 점안내글()}
      <div class="vp-filters">
        <input name="q" class="vp-q" placeholder="${page.search.join(", ")}…">
        ${page.selects.map(([col, label, src]) =>
          `<select data-col="${col}" data-src="${src || ""}"><option value="">${label} 전체</option></select>`).join("")}
        <span class="vp-dates" ${page.noDates ? "hidden" : ""}><input type="date" name="from"><span>~</span><input type="date" name="to"></span>
        <button type="button" class="vp-조회단추">조회</button>
      </div>
      <div class="vp-pillbar" hidden>
        <strong class="vp-pillbar-t"></strong>
        <div class="vp-pills"></div>
      </div>
      <div class="vp-note">「조회」 를 누르면 목록을 불러옵니다.</div>
      <div class="vp-ing-note" hidden></div>
      <div class="vp-cached"></div>
      <div class="vp-표통 vp-목록표"><table class="vp-촘촘"><thead><tr></tr></thead></table></div>
      <div class="vp-more" hidden>
        <button type="button" class="vp-more-fold">접기</button>
        <button type="button" class="vp-more-next">더보기</button>
        <button type="button" class="vp-more-all">전체보기</button>
      </div>
      <div class="vp-goods-panel" hidden>
        <div class="vp-goods-panel-head"><strong></strong><button type="button" aria-label="닫기">×</button></div>
        <div class="vp-goods-panel-body"></div>
      </div>
      <div class="vp-modal" hidden>
        <div class="vp-modal-card">
          <div class="vp-goods-panel-head"><strong></strong><button type="button" aria-label="닫기">×</button></div>
          <div class="vp-modal-body"></div>
          <div class="vp-modal-foot"><a class="vp-goto" target="_blank" rel="noopener"></a></div>
        </div>
      </div>
    </div>`;
  if (곁다리) {
    /* 배송관리 화면의 `#vp-root` **안**에 넣는다. 그래야 ㄱ) `goods.css` 의 `#vp-root …`
       규칙이 그대로 먹고 ㄴ) 전환 단추가 우리 것을 숨길 때 **같이 숨고**
       ㄷ) `vp-clean` 의 「몸의 자식은 숨긴다」 규칙에 걸리지 않는다.
       ⚠ 겹친 `id` 를 쓰지만 `getElementById` 는 **앞엣것**(배송관리 것)을 돌려준다. */
    root.classList.add("vp-곁다리");
    (document.getElementById("vp-root") || document.body).appendChild(root);
  } else {
    document.body.appendChild(root);
    document.documentElement.classList.add("vp-clean");
  }

  const filters = root.querySelector(".vp-filters");
  const q = filters.querySelector(".vp-q");
  const selects = [...filters.querySelectorAll("select")];
  const from = filters.querySelector("[name=from]");
  const to = filters.querySelector("[name=to]");
  const note = root.querySelector(".vp-note");
  const cached = root.querySelector(".vp-cached");
  const gt = root.querySelector(".vp-목록표");
  const 목록표 = gt.querySelector("table");
  const pillBar = root.querySelector(".vp-pillbar");
  const pillsBox = pillBar.querySelector(".vp-pills");
  const ingNote = root.querySelector(".vp-ing-note");
  const more = root.querySelector(".vp-more");
  /* ── 표 (10-21 → 11-17 [새 지시 모든표 통일]) ─────────────────────────
     10-21 사장님: 「단품관리와 상품관리 재고조회의 각 버튼이 메인이 되는 표형식으로 나열해줘」
     11-17 사장님(그대로): 「벤더피아연동 데이터가 나타나는 모든 페이지 표의 형태를 배송관리의 표와 동일한 사이즈 셀구조로 변경해 주세요, 또한 각 페이지별
       벤더피아 원래 화면과 동일한 열이 나타나야 합니다. 특히 상품관리 메뉴는 원래화면에 나타나는 매입금액 배송비등이 나타나지 않고 있습니다.」
     → 표 = 배송관리와 같은 `table.vp-촘촘`(공용 `VP표`: 11px·25px 줄·칸선·열 끌기·표 안 가로 스크롤, 열쇠 `vp열넓이:<화면이름>`).
     → 칸 = 그 화면 원래 목록이 **보이는 칸 그대로**(`page.원래칸`, vp-data.js — 11-17 사장님 크롬 원래 화면에서 읽음) + 프로그램이 덧붙인 칸(`page.덧칸`, 맨 끝).
     → 줄 = 원래 화면처럼 **받은 줄마다 한 줄**(값이 원래 화면과 같게). 같은 이름의 줄은 한 묶음(`<tbody>`)으로 붙어 다니고,
       이름 칸 첫 줄에 이름 단추(누르면 상세 — 전과 같음), 그 묶음의 다른 줄은 이름 글자만(임시).
     ⚠ 거르개·검색·더보기는 여전히 **이름(묶음) 단위**로 고른다. 검색·거르개를 걸면 묶음 안에서도 맞는 줄만 보인다.
     ⚠ 버튼은 `div.vp-goods-list` 안에 넣는다 — 연두·주황·붉은 줄·검정(눌림) 꼴이 전부 그 이름에 걸려 있다. */
  const 표머리 = 목록표.tHead.rows[0];
  let 보일칸 = null;            // [{ name, i(받은 칸 자리) | 덧칸 정의 }] — 첫 목록을 받으면 정한다
  let 넓이판 = null;
  const 덧칸들 = (page.덧칸 || []).map((c) => ({ ...c, 덧: true }));
  function 표틀세우기() {
    if (보일칸 || !heads.length) return;
    const 본셈 = {};
    const 찾기 = (이름) => {                    // 같은 이름 둘째 칸(재고조회 「금액」 둘)은 그 차례의 칸
      본셈[이름] = (본셈[이름] || 0) + 1;
      let n = 0;
      for (let i = 0; i < heads.length; i++) if (heads[i] === 이름 && ++n === 본셈[이름]) return i;
      return -1;
    };
    const 못찾음 = [];
    보일칸 = [];
    for (const 이름 of (page.원래칸 || heads.filter(Boolean))) {
      const i = 찾기(이름);
      if (i < 0) 못찾음.push(이름); else 보일칸.push({ name: 이름, i });
    }
    보일칸.push(...덧칸들);
    if (못찾음.length) window.VP말?.(page.title + " 원래 칸 중 받은 자료에 없음: " + 못찾음.join(","));
    표머리.replaceChildren();
    보일칸.forEach((d, k) => {
      const th = 표머리.appendChild(document.createElement("th"));
      th.textContent = d.name;
      if (!k) th.className = "vp-first";
      if (d.덧) { th.classList.add("vp-덧칸"); th.title = "벤더피아 원래 칸이 아니라 이 프로그램이 덧붙인 칸"; }
    });
    넓이판 = window.VP표 ? window.VP표.넓이틀(목록표, 보일칸.map((d) => d.name), "vp열넓이:" + page.title) : null;
  }
  const 이름칸자리 = () => (보일칸 ? 보일칸.findIndex((d) => d.i === col(page.nameCol)) : -1);
  function 넓이맞추기(rows) {
    if (!넓이판) return;
    const 이름k = 이름칸자리();
    넓이판.맞춤(rows.map((r) => 보일칸.map((d) => (d.덧 ? "" : r[d.i]))), (k, h) =>
      k === 이름k ? { 끝: 280, 더함: 8 + 110, 굵게: true } : {});
  }
  /* 거르개 알약 (검색부 아래) — 사장님: 「필터로 꼭넣어서 같은 단품의 중복줄이 생기지 않도록」.
     고른 값이 든 줄이 하나라도 있는 이름만 남기고, 그 이름은 여전히 한 줄이다. */
  let pillPick = "";
  const pillNames = new Map();   // 값 → 그 값이 든 줄을 가진 이름들
  let pillSig = "";
  if (page.pill) { pillBar.hidden = false; pillBar.querySelector(".vp-pillbar-t").textContent = page.pill.label; }
  const moreNext = more.querySelector(".vp-more-next");
  const moreAll = more.querySelector(".vp-more-all");
  const moreFold = more.querySelector(".vp-more-fold");
  // 첫 화면 단계: 0 = 많이 나간 순 50개, 1 = 더보기(최근 3개월 1개라도 출고된 것 모두), 2 = 전체보기
  // 접기는 바로 전 단계로 돌아간다
  let stage = 0;
  const history = [];
  const go = (next) => { history.push(stage); stage = next; apply(); };
  moreNext.addEventListener("click", () => go(1));
  moreAll.addEventListener("click", () => go(2));
  moreFold.addEventListener("click", () => {
    stage = history.pop() ?? 0;
    apply();
    gt.scrollIntoView({ block: "start" });
  });
  const panel = root.querySelector(".vp-goods-panel");
  const panelTitle = panel.querySelector("strong");
  const panelBody = panel.querySelector(".vp-goods-panel-body");
  /* 10-25 — 곁다리(배송관리·주문관리에서 부른 것)는 **그 화면의 기간 칸을 물려받지 않는다.**
     물려받으면 상품관리 등록기간이 배송 조회 기간(몇 주)으로 줄어 이름표가 96가지뿐이었다(사장님 크롬 재서 확인). 곁다리는 전체 기간. */
  from.value = 곁다리 ? "" : (startDt?.value || "");
  to.value = 곁다리 ? "" : (endDt?.value || "");
  panel.querySelector("button").addEventListener("click", () => { panel.hidden = true; delete panel.dataset.name; });
  /* 11-01 [새 지시 문의큰팝업] 「이런유형의 모든 팝업」 — 상세 창·연결 항목 창도 공용 팝업 부품(vp-data.js `VP팝업`): 머리 끌기·가장자리 크기·안에서 스크롤 */
  window.VP팝업?.(panel, { 머리: panel.querySelector(".vp-goods-panel-head"), 몸: panelBody });

  const modal = root.querySelector(".vp-modal");
  const modalTitle = modal.querySelector("strong");
  const modalBody = modal.querySelector(".vp-modal-body");
  const modalGoto = modal.querySelector(".vp-goto");
  modal.querySelector("button").addEventListener("click", () => { modal.hidden = true; });
  window.VP팝업?.(modal.querySelector(".vp-modal-card"), { 머리: modal.querySelector(".vp-goods-panel-head"), 몸: modalBody });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });

  /* ⚠⚠ 10-14 사장님 (단품 상세 팝업을 짚으시고): 「상세팝업 외부바탕화면 클릭시 상세팝업 닫히게 해줘」
     팝업이 넷인데 **상세 창만** 바깥 닫기가 없었다 —
       .vp-modal(연결된 항목) · .vp-notice(안내) · .vp-edge-pop(부속 도면) → 이미 있었다
       .vp-goods-panel(상세 창)                                          → **없었다. 여기에 넣는다.**
     상세 창은 어두운 뒤바탕이 없는 **떠 있는 카드**라, 「바깥을 눌렀다」 를 이렇게 가린다 —
       ㄱ) 누르기 시작한 자리와 뗀 자리가 **둘 다 상세 창 바깥**일 때만 닫는다
           (카드 안을 누르다 끌어서 밖에서 뗀 것에 안 닫힌다. 카드 속을 눌러 닫히면 더 나쁘다.)
       ㄴ) ⚠ **0.5초 넘게 누른 것은 짚어서 지시하기다** — 그때는 안 닫는다.
           사장님이 꾹 눌러 짚으시면 손을 뗄 때 click 이 떨어지는데, 그것으로 닫히면 안 된다.
           (`shared/viggle.js` 도 같은 탈을 겪어 거기서는 click 하나를 흘려보내 풀었다.)
       ㄷ) 위에 다른 팝업(연결·안내·부속)이 떠 있으면 그 뒤바탕을 누른 것이니 상세 창은 그대로 둔다. */
  const 안에있나 = (el, 고르개) => !!(el && el.closest && el.closest(고르개));
  const 상세밖인가 = (t) => !panel.hidden && !(panel.contains && panel.contains(t))
    && !안에있나(t, ".vp-modal, .vp-notice");
  let 누른때 = 0, 밖에서눌렀다 = false;
  addEventListener("mousedown", (e) => {
    누른때 = Date.now(); 밖에서눌렀다 = 상세밖인가(e.target);
  }, true);
  addEventListener("mouseup", (e) => {
    if (!밖에서눌렀다) return;
    밖에서눌렀다 = false;
    if (Date.now() - 누른때 >= 500) return;            // 꾹 누른 것 = 짚어서 지시하기
    if (!상세밖인가(e.target)) return;                 // 뗀 자리가 상세 창 안이면 안 닫는다
    panel.hidden = true; delete panel.dataset.name;
  }, true);

  /* ESC 로도 닫는다 — **맨 위의 것 하나만.** (넷 다 같은 꼴이 되게) */
  const 맨위팝업 = () => {
    const 덮개 = [...root.querySelectorAll(".vp-notice")].pop();   // 안내·부속 (나중 것이 맨 위)
    if (덮개) return () => 덮개.remove();
    if (!modal.hidden) return () => { modal.hidden = true; };
    if (!panel.hidden) return () => { panel.hidden = true; delete panel.dataset.name; };
    return null;
  };
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const 닫기 = 맨위팝업(); if (!닫기) return;
    e.preventDefault(); 닫기();
  });

  // 연결된 화면의 항목을 팝업으로 보여준다. "…로 가기"는 그 화면에서 이 항목만 보이게 연다
  function popup(title, heads, rows, findBy) {
    modalTitle.textContent = title;
    modalBody.replaceChildren(...rows.map((row) => detailFields(heads, row)));
    modalGoto.textContent = page.link.label;
    modalGoto.href = `${page.link.url}#vp-q=${encodeURIComponent(findBy)}`;
    modal.hidden = false;
  }

  // 모든 상세(단품·상품·재고, 패널과 팝업): 값이 있는 속성만 바로 보이고, 값이 빈 속성은 [전체속성 보기]에,
  // 금액 속성은 그 안의 [금액속성 보기]에 다시 숨긴다. 금액은 승인된 아이디만 볼 수 있다.
  // 금액 속성: 단가·수수료·원가·비용·금액·이익과 배송·설치 관련 비용 (선착불처럼 금액이 아닌 칸은 제외)
  /* ⚠ 10-16 사장님: 「**FOB는 가격정보로서 이 상세의 규칙에 따라 값을 볼 수 있는 사용자를
       제한 해 주어야 합니다**」(장부 a1792135808) — 새 규칙을 만들지 않고 **이 규칙에 한 낱말만** 더했다.
       이러면 승인 안 된 아이디에게는 값이 **글 속에 아예 안 들어간다**(아래 `detailFields` 가
       승인 때만 `listOf(amounts)` 를 부른다). */
  const AMOUNT = /단가|수수료|원가|비용|금액|이익|선불비|착불비|설치비|유리비|제품비|FOB/;
  const APPROVED_IDS = [];  // 금액을 볼 수 있는 벤더피아 아이디 (아직 없음)
  const myId = decodeURIComponent((document.cookie.match(/VP_Cookie=([^;]*)/) || [])[1] || "")
    .match(/LOGON_EMP_NO=([^&]*)/)?.[1] || "";
  const canSeeAmounts = APPROVED_IDS.includes(myId);

  // 안내 팝업 (확인을 누르거나 바깥을 누르면 닫힌다)
  function notice(text) {
    const overlay = document.createElement("div");
    overlay.className = "vp-notice";
    overlay.innerHTML = `<div class="vp-notice-card"><p></p><button type="button">확인</button></div>`;
    overlay.querySelector("p").textContent = text;
    const close = () => overlay.remove();
    overlay.querySelector("button").addEventListener("click", close);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    root.appendChild(overlay);
    overlay.querySelector("button").focus();
  }

  /* ── ② 수입정보 (서류관리 자료) ──────────────────────────
     사장님 10-15: 「단품코드와 서류관리프로그램에서 사용되는 코드와 일치시 서류관리
       프로그램의 해당코드에 대한 상세정보가 본 단품버튼의 상세팝업에서 수입정보 버튼을
       누르면 나타나게 해줘」 (장부 a1792025546)
     읽는 곳 — `artifacts/vivivic-4b7ef/public/data/docs_files` 의 **`cipl` 칸만**.
       서류관리(`vivivic-docs`)의 앱스 스크립트가 잔액서류(CI&PL) 엑셀을 읽어 적어 둔 것이다.
       ⚠ **읽기만 한다. 한 글자도 안 쓴다.** 서류관리 코드는 한 줄도 건드리지 않았다.
       ⚠ `cipl` 만 받는다 — 파일 이름·경로·거래처 칸은 **받지도 않는다**(사람 칸이 샐 틈을 없앤다).
       ⚠ **거래처 이름을 조건에 박지 않는다.** 코드가 맞으면 뜨고, 안 맞으면 단추가 안 생긴다.
         그래서 다음 거래처가 들어와도 그대로 된다.
     ⚠ 표(토큰)는 손잡이가 쓰는 `vg.tok` 칸을 **같이 쓴다**. `shared/viggle.js` 는
       고치지 않기로 되어 있어 거기서 꺼내 쓸 수 없다. */
  const 서류 = {
    KEY: "AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs",
    PROJ: "vivivic-4b7ef",
    /* ⚠⚠ 10-16 사장님 (수입정보 상세 창을 짚어 보내신 말씀, 그대로):
         「**단품코드/상품명/색상/포장규격/입수/CBM/FOB 순으로 표기를 해주고 지금 언급한 표기는
           공통정보로 한번만 표기해 주면됩니다. … 수량과 서류날짜는 부분은 삭제하고**」
         ⚠ 차례를 바꾸지 마라. ⚠ **수량·서류 날짜는 여기 넣지 않는다** — 차수 박스로 갈 것이다. */
    머리: ["단품코드", "상품명", "색상", "포장규격", "입수", "CBM", "FOB"],
  };
  /* ⚠⚠ **밖으로 나가는 길을 둘 둔다 (10-15).** 사장님 PC 에서 수입정보 단추가 **아예 안
       생겼다** — 403 길의 모습과 같았다. 벤더피아 쪽 **CSP `connect-src`** 가 창고로 나가는
       것을 막으면 화면 글이 아무리 애써도 못 받는다.
     그래서 **확장 다리(`window.VP밖에`)를 먼저** 쓴다 — 확장 쪽 받아오기는 그 CSP에 안 묶인다.
     다리가 없으면(확장이 옛 판) 전처럼 **제가 바로** 받는다.
     ⚠ 어느 길로 됐는지 **까닭에 적는다** — 다음에 또 모르면 안 된다. */
  let 어느길 = "";
  async function 밖에서(주소, 옵션) {
    if (window.VP밖에) {
      const 답 = await window.VP밖에(주소, 옵션 || null);
      if (답 && 답.다리) { 어느길 = "다리"; return 답; }
      어느길 = "다리무응답";                           // 다리가 답을 안 줬다 — 제가 받아 본다
    }
    const r = await fetch(주소, Object.assign({ credentials: "omit" }, 옵션 || {}));
    if (!어느길 || 어느길 === "다리무응답") 어느길 = window.VP밖에 ? "다리무응답→바로" : "바로";
    return { ok: r.ok, status: r.status, 글: await r.text(), 다리: false };
  }

  async function 서류표() {
    try {
      const 둔것 = JSON.parse(localStorage.getItem("vg.tok") || "null");
      if (둔것 && 둔것.until > Date.now() + 60000) return 둔것.tok;
    } catch (e) {}
    const r = await 밖에서(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${서류.KEY}`,
      { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ returnSecureToken: true }) });
    if (!r.ok) throw new Error("표 " + r.status + (r.탈 ? "/" + r.탈 : ""));   // 익명 로그인이 막혔나
    const d = JSON.parse(r.글);
    if (!d.idToken) throw new Error("표 없음");
    try { localStorage.setItem("vg.tok", JSON.stringify({ tok: d.idToken, until: Date.now() + 3300000 })); } catch (e) {}
    return d.idToken;
  }
  const 풀기 = (v) => {
    if (!v) return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    if ("booleanValue" in v) return v.booleanValue;
    if ("nullValue" in v) return null;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(풀기);
    if ("mapValue" in v) {
      const o = {};
      for (const [k, x] of Object.entries(v.mapValue.fields || {})) o[k] = 풀기(x);
      return o;
    }
    return null;
  };
  let 수입 = null;            // 맞대기열쇠 → [줄] · null 이면 아직 안 받았다/못 받았다
  async function 수입받기() {
    const tok = await 서류표();
    const 주소 = `https://firestore.googleapis.com/v1/projects/${서류.PROJ}/databases/(default)`
      + `/documents/artifacts/${서류.PROJ}/public/data:runQuery`;
    const 물음 = { structuredQuery: {
      from: [{ collectionId: "docs_files" }],
      /* 표를 이미 읽어 둔 줄만 받는다 — 나머지는 품목이 없어 받을 것이 없다 */
      where: { fieldFilter: { field: { fieldPath: "cipl.v" }, op: "GREATER_THAN_OR_EQUAL",
                              value: { integerValue: "1" } } },
      select: { fields: [{ fieldPath: "cipl" }] } } };   // ⚠ `cipl` 만. 사람 칸은 받지 않는다
    const r = await 밖에서(주소, { method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok },
      body: JSON.stringify(물음) });
    if (!r.ok) throw new Error("창고 " + r.status + (r.탈 ? "/" + r.탈 : ""));  // 창고가 막았나(403)
    const 칸 = new Map();
    for (const 한줄 of JSON.parse(r.글)) {
      if (한줄 && 한줄.error) throw new Error("창고 읽다 끊김");   // 반쪽을 다 받은 것으로 치지 않는다
      const cipl = 풀기(한줄?.document?.fields?.cipl);
      for (const it of (cipl && cipl.items) || []) {
        const 코드 = String(it.code == null ? "" : it.code).trim();
        if (!코드) continue;
        const 열쇠 = 맞대기열쇠(코드);
        /* ⚠ 칸은 **모두 글자**여야 한다. `detailFields` 가 `row[i].trim()` 을 부른다 —
             숫자를 그대로 넣으면 상세가 **한 줄도 안 그려진다**(10-15 재서 잡았다). */
        const 글자 = (v) => (v === null || v === undefined || v === "" ? "" : String(v));
        const 줄 = [코드, 글자(it.name), (it.colors || []).join(" · "), 글자(it.size),
                    글자(it.perCtn), 글자(it.cbm), 글자(it.price)];
        const 둔것 = 칸.get(열쇠) || [];
        /* 같은 코드가 서류 여러 장에 오면 **다 보여 드린다** — 다만 똑같은 줄은 한 번만 */
        if (!둔것.some((x) => x.join("\u0001") === 줄.join("\u0001"))) 둔것.push(줄);
        칸.set(열쇠, 둔것);
      }
    }
    수입 = 칸;
    /* 늦게 왔으면 열려 있는 상세를 다시 그려 단추를 끼운다 */
    if (!panel.hidden && panel.dataset.name && panel._args) show(panel.dataset.name, ...panel._args);
  }

  /* ── 「수입정보 업데이트」 (12-26, 0.35.75) — 배송관리·구매입고 같은 곁다리 화면 ──
     사장님(그대로): 「입력폼도 입력폼업데이트 통해서 새로읽고 그전까지는 마지막 기록을 보게 하면?」
     전: 화면을 열 때마다 서류 322건을 통째로 받았다(단추를 띄울지 알려고).
     지금: 열 때 = 마지막 결과 한 장(`발주역입력_입력폼업데이트/수입정보` = 코드와 줄 수만)으로 단추를 띄우고, 「수입정보」 를 누를 때 비로소 서류를 받아 보인다.
     새 서류의 코드는 「수입정보 업데이트」 를 누르면 모두에게 뜬다. 단품관리는 전과 같다(조회 뒤 바로 받는다).
     ⚠ 이 창고는 익명도 읽는다 — FOB·거래처·서류 이름을 넣지 마라. 문서 꼴·번호표는 shared/입력폼업데이트.js 와 같다(반쪽·늦은 결과가 새 결과를 안 덮는다).
     ⚠ 쓰기는 화면에서 바로(확장 다리는 `:commit` 을 막는다 — 단품 목록 올리기와 같은 길). */
  let 수입수 = null;          // 맞대기열쇠 → 줄 수 (마지막 결과)
  const 수입뿌리 = `projects/${서류.PROJ}/databases/(default)/documents`;
  const 수입장 = `${수입뿌리}/artifacts/${서류.PROJ}/public/data/발주역입력_입력폼업데이트/수입정보`;
  async function 수입장읽기() {
    const r = await 밖에서("https://firestore.googleapis.com/v1/" + encodeURI(수입장), { headers: { Authorization: "Bearer " + await 서류표() } });
    if (r.status === 404) return {};
    if (!r.ok) throw new Error("창고 " + r.status);
    const d = JSON.parse(r.글), f = d.fields || {};
    return { 표: Number(풀기(f["표"])) || 0, 결과표: Number(풀기(f["결과표"])) || 0, 코드: (풀기(f["값"]) || {}).코드,
      시각: f["시각"] && f["시각"].timestampValue, 판: d.updateTime };
  }
  async function 수입결과받기() {
    const d = await 수입장읽기();
    수입수 = new Map(String(d.코드 || "").split("\n").filter(Boolean).map((z) => { const [k, n] = z.split("\t"); return [k, Number(n) || 0]; }));
    if (!수입 && !panel.hidden && panel.dataset.name && panel._args) show(panel.dataset.name, ...panel._args);
    return d.결과표 ? d.시각 : null;
  }
  async function 수입보냄(쓰기) {
    const r = await fetch(`https://firestore.googleapis.com/v1/${수입뿌리}:commit`, { method: "POST", credentials: "omit",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + await 서류표() }, body: JSON.stringify({ writes: [쓰기] }) });
    const 글 = await r.text();
    if (r.ok) return JSON.parse(글);
    if (/FAILED_PRECONDITION|ABORTED/.test(글)) return null;      // 그사이 남이 썼다
    throw new Error("쓰기 " + r.status);
  }
  async function 수입업데이트() {
    const 답 = await 수입보냄({ transform: { document: 수입장, fieldTransforms: [{ fieldPath: "`표`", increment: { integerValue: "1" } }] } });
    const 번 = Number(답.writeResults[0].transformResults[0].integerValue);
    await 수입받기();
    if (!수입.size) throw new Error("서류가 비어 옴");
    const 코드 = [...수입].map(([k, 줄]) => k + "\t" + 줄.length).sort().join("\n");
    for (let i = 0; i < 8; i++) {
      const 옛 = await 수입장읽기();
      if (옛.결과표 > 번) return;                                  // 나보다 늦게 누른 사람의 결과가 이미 있다
      if (await 수입보냄({ update: { name: 수입장, fields: { 표: { integerValue: String(Math.max(옛.표, 번)) }, 결과표: { integerValue: String(번) },
        값: { mapValue: { fields: { 코드: { stringValue: 코드 } } } } } },
        updateTransforms: [{ fieldPath: "`시각`", setToServerValue: "REQUEST_TIME" }], currentDocument: { updateTime: 옛.판 } })) return;
    }
    throw new Error("쓰기가 겹침");
  }
  async function 수입업데이트단추() {
    let h1 = null;                                     // 구매입고 화면은 형제 글이 늦게 세운다
    for (let i = 0; i < 40 && !(h1 = [...document.querySelectorAll("#vp-root h1")].find((x) => /^(배송관리|구매입고)/.test(x.textContent.trim()))); i++) await new Promise((r) => setTimeout(r, 250));
    if (!h1) return () => {};
    const 통 = document.createElement("div");
    통.className = "vp-업데이트 vp-수입업데이트";
    통.innerHTML = '<button type="button">수입정보 업데이트</button><span role="status"></span>';
    h1.after(통);
    const [단추, 글] = 통.children, 둘 = (n) => String(n).padStart(2, "0");
    let 마지막 = "";
    const 알림 = (t) => { const d = t && new Date(t); 마지막 = d ? `${d.getMonth() + 1}-${d.getDate()} ${둘(d.getHours())}:${둘(d.getMinutes())} 상태` : "아직 업데이트하지 않았습니다"; if (!단추.disabled) 글.textContent = 마지막; };
    단추.addEventListener("click", async () => {
      단추.disabled = true; 글.textContent = "서류를 읽는 중…";
      try { await 수입업데이트(); 알림(await 수입결과받기()); 글.textContent = 마지막; }
      catch (e) { window.VP말?.("수입정보:업데이트못함 " + (e && e.message ? e.message : e)); 글.textContent = "업데이트하지 못했습니다. 전 상태 그대로입니다"; }
      단추.disabled = false;
    });
    return 알림;
  }

  /* 이 단품(들)에 맞는 서류 줄 — 없으면 빈 배열. 거래처 이름은 아무 데도 안 쓴다. */
  const 수입열쇠들 = (h, items) => [...new Set(items.flatMap((row) => String(row[h.indexOf(page.codeCol)] || "").split("+").map(맞대기열쇠)))].filter(Boolean);
  const 수입찾기 = (h, items) => (수입 ? 수입열쇠들(h, items).flatMap((k) => 수입.get(k) || []) : []);
  const 수입건수 = (h, items) => (수입 ? 수입찾기(h, items).length : 수입수 ? 수입열쇠들(h, items).reduce((n, k) => n + (수입수.get(k) || 0), 0) : 0);

  /* 여러 장에서 온 줄을 **한 벌로** 모은다 — 사장님: 「공통정보로 한번만 표기」.
     ⚠ 장마다 값이 다르면 **버리지 않고** 가운뎃점으로 잇는다(없는 것으로 보이면 안 된다). */
  function 공통한벌(줄들) {
    return 서류.머리.map((_, i) => {
      const 본것 = [];
      for (const 줄 of 줄들) {
        const v = String(줄[i] == null ? "" : 줄[i]).trim();
        if (v && !본것.includes(v)) 본것.push(v);
      }
      return 본것.join(" · ");
    });
  }

  /* ── ㄷ 차수 박스 (10-16) ────────────────────────────────
     사장님: 「**수입내역보기 클릭시** … 차수 박스 … 관련된 단품의 발주 또는 상차 수량이
       표기 되어야 합니다. 잔액서류 올라오기전 - **발주수량(입고전)** / 잔액서류가 있는 차수는
       **상차수량**」(장부 a1792135808)
     읽는 곳 — 서류관리(`vivivic-docs` ce1f071)가 내주는 `docs_단품수량`.
       칸은 넷뿐이다: `vendor · code · 차수들 · updatedAt`,
       `차수들[] = { batch · 수량 · 어디 · 잔액있음 }`.
     ⚠ **읽기만 한다.** 한 글자도 안 쓴다. 글귀(「발주수량(입고전)」·「상차수량」)는
       서류관리가 적어 준 것을 **그대로** 보인다 — 여기서 새로 짓지 않는다.
     ⚠ 그 단품이 안 들어간 차수는 아예 안 온다. **0 과 「없음」 은 다르다.**
     ⚠ 거래처 이름을 조건에 박지 않는다 — 칸을 통째로 읽어 **코드로** 찾는다. */
  const 수량칸 = "docs_단품수량";
  /* ⚠⚠ 열쇠가 **두 가지**다. 서류관리는 밑줄 꼴만 모으고 **대소문자·`-` 는 살린다**
       (`BHP8_B` 와 `BHP_B` 는 남이다 — 그 집 `js/parse.js` 주석). 이 집 열쇠(`맞대기열쇠`)는
       `-` 까지 `_` 로 바꾸고 소문자로 내린다 — 더 헐겁다.
       그래서 **엄한 열쇠로 먼저** 찾고, 못 찾으면 헐거운 열쇠로 찾되 **딱 하나일 때만** 쓴다.
       둘 이상이 걸리면 남의 수량을 보일 수 있으니 **안 보인다.** */
  const 엄열쇠 = (v) => String(v == null ? "" : v).trim().replace(/[\u005F\u2581\uFF3F\u2017]/g, "_");
  let 수량 = null;                 // 엄열쇠 → 차수들
  let 수량헐 = null;               // 헐거운열쇠 → Set(엄열쇠)
  let 수량받는중 = null;
  async function 수량받기() {
    if (수량) return 수량;
    if (수량받는중) return 수량받는중;
    수량받는중 = (async () => {
      const tok = await 서류표();
      const 주소 = `https://firestore.googleapis.com/v1/projects/${서류.PROJ}/databases/(default)`
        + `/documents/artifacts/${서류.PROJ}/public/data:runQuery`;
      /* ⚠ `code` 와 `차수들` 만 받는다 — 거래처 이름은 받지도 않는다 */
      const 물음 = { structuredQuery: {
        from: [{ collectionId: 수량칸 }],
        select: { fields: [{ fieldPath: "code" }, { fieldPath: "차수들" }] } } };
      const r = await 밖에서(주소, { method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok },
        body: JSON.stringify(물음) });
      if (!r.ok) throw new Error("창고 " + r.status);
      const 칸 = new Map(), 헐 = new Map();
      for (const 한줄 of JSON.parse(r.글)) {
        const f = 한줄 && 한줄.document && 한줄.document.fields;
        if (!f) continue;
        const 코드 = 풀기(f.code);
        const 차수들 = 풀기(f["차수들"]) || [];
        const 엄 = 엄열쇠(코드);
        if (!엄 || !차수들.length) continue;
        칸.set(엄, (칸.get(엄) || []).concat(차수들));
        const 헐열 = 맞대기열쇠(코드);
        헐.set(헐열, (헐.get(헐열) || new Set()).add(엄));
      }
      수량 = 칸; 수량헐 = 헐;
      window.VP말?.("차수:" + 칸.size + "코드");
      return 칸;
    })().catch((e) => {
      수량받는중 = null;
      window.VP말?.("차수:못받음 " + (e && e.message ? e.message : e));
      throw e;
    });
    return 수량받는중;
  }

  /* ── 납품내역 제품목록에 단품 목록 올리기 (10-29, 0.34.78) ──────────────
     사장님: 「제품목록에 나타나는 각 제품명 옆에 벤더피아연동 프로그램의 단품관리 의 단품을 검색 할 수 있게 해주세요. …」
       → 채우는 길을 여쭈니 「확장이 자동으로」.
     납품내역 `제품목록.html` 의 「벤더피아 단품」 칸이 읽는 창고 `납품내역_단품목록` 에 **같은 꼴로** 쓴다:
       문서 `단품_1`·`단품_2`… 칸 `줄` = ["단품코드\t단품명\t판매상태", …] 1,000개씩(중지 아닌 것 먼저, 단품명 가나다)
       · `_정보` = {올린때, 단품수, 문서수, 파일}. 제품목록의 엑셀 올리기(`올리기`)와 줄 꼴·차례가 같다.
     ⚠ **세 칸만** 올린다 — 금액·매입처·사람 칸은 안 담는다. 창고는 누구나 읽는다(사장님이 알고 고르셨다).
     ⚠ 단품관리 화면에서 목록을 다 받았을 때(열 때·새로 받을 때)만 한 번. 타이머·감시 없음. 벤더피아에는 안 쓴다.
     ⚠ 바뀐 문서만 쓴다: 창고를 한 번 읽어(GET) 견주고, 다른 `단품_N`·남는 `단품_N` 지움·`_정보` 를 **`:commit` 한 번에** 묶는다.
       같으면 쓰기 0.
     ⚠ 쓰기는 화면 쪽에서 **바로** 보낸다 — 확장 다리(`불러오기.js` `허락한셈`)는 `:commit` 을 막아 두었고 넓히지 않는다
       (넓히면 덮어쓰기). 벤더피아에는 CSP 가 없다(10-25 잼). 막히면 딱지에 까닭만 적는다.
     ⚠ `납품내역_단품연결`(사장님이 고른 연결)은 건드리지 않는다. 자리 이름에 `vp_` 를 쓰지 않는다(익명이 못 읽는다).
     11-02 (0.34.82) 넷째 칸 = **양품수** — 사장님(서류관리 쪽 지시) 「벤더피아와 연결된 단품은 벤더피아 단품처럼 양품수량 보이게 해주세요」.
       값은 단품 단추의 「양품 N」 과 **같은 것**: 재고조회(StockList, 상태 전체) 단품코드별 양품수 합(`loadStock` → `stockByCode`).
       재고조회에 없는 단품은 빈칸(단추에도 「양품」 이 안 붙는다). 그래서 올리기는 **재고를 받은 뒤**(못 받아도 그 뒤) 한 번.
       줄 = "단품코드\t단품명\t판매상태\t양품수". 앞 세 칸만 읽는 곳(납품내역 제품목록)은 그대로 돈다.
       ⚠ 양품수는 자주 바뀌어 「같으면 쓰기 0」 이 덜 걸린다 — 바뀐 `단품_N` 만 쓰는 건 그대로(단품관리 열 때 많아야 문서 몇 장). */
  const 단품목록칸 = "납품내역_단품목록";
  const 단품목록묶음 = 1000;
  let 단품목록올리는중 = false;
  const 단품올림 = { 칸: 단품목록칸, 앞: "단품_", 수칸: "단품수", 파일: "벤더피아연동 단품관리(자동)", 딱: "단품목록", 없음: "단품코드·단품명 칸 없음" };
  /* 줄들 → 문서별 `줄` 배열들 (제품목록 `올리기` 와 같은 꼴·차례. 같은 이름이면 코드 차례로 굳힌다 — 견주기가 흔들리지 않게) */
  function 단품목록짓기(머리, 줄들, 재고, 옛양품) {
    const ci = 머리.indexOf("단품코드"), ni = 머리.indexOf("단품명"), si = 머리.indexOf("판매상태");
    if (ci < 0 || ni < 0) return null;
    const m = new Map();
    for (const r of 줄들) {
      const c = String(r[ci] == null ? "" : r[ci]).trim();
      if (!c) continue;
      const 양품 = 재고 ? 재고.get(codeKey(c)) : 옛양품 ? 옛양품.get(c) : undefined;   // 재고를 아직 못 받았으면 창고에 있던 값을 지킨다
      m.set(c, [c, String(r[ni] == null ? "" : r[ni]).trim().replace(/\t/g, " "),
        si < 0 ? "" : String(r[si] == null ? "" : r[si]).trim(), 양품 === undefined ? "" : String(양품)]);
    }
    const 다 = [...m.values()].sort((a, b) => (a[2] === "중지") - (b[2] === "중지")
      || a[1].localeCompare(b[1], "ko", { numeric: true }) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const 문서들 = [];
    for (let i = 0; i < 다.length; i += 단품목록묶음) 문서들.push(다.slice(i, i + 단품목록묶음).map((a) => a.join("\t")));
    return { 수: 다.length, 문서들 };
  }
  /* 0.34.83 — 목록을 다 받으면 **바로** 한 번(재고 전이면 창고의 옛 양품수를 지킴), 재고를 받으면 한 번 더 부른다.
     도는 중에 또 불리면 끝난 뒤 한 번 더(`단품목록또`) — 두 번째는 재고가 든 줄이라 버리면 안 된다. */
  let 단품목록또 = null;
  const 옛양품읽기 = (옛) => {
    const m = new Map();
    for (const [이름, d] of 옛) if (/^단품_\d+$/.test(이름))
      for (const s of d.줄 || []) { const [c, , , q] = String(s).split("\t"); if (c && q) m.set(c, q); }
    return m;
  };
  async function 단품목록올리기(머리, 줄들) {
    if (단품목록올리는중) { 단품목록또 = [머리, 줄들]; return; }
    단품목록올리는중 = true;
    try { await 창고목록올리기((옛) => 단품목록짓기(머리, 줄들, stockByCode, stockByCode ? null : 옛양품읽기(옛)),
      단품올림); }
    finally { 단품목록올리는중 = false; }
    if (단품목록또) { const [h, 줄] = 단품목록또; 단품목록또 = null; 단품목록올리기(h, 줄); }
  }
  /* 창고 한 자리에 `{앞}N`(1,000줄씩) + `_정보` 로 올린다 — 단품목록·상품목록이 같이 쓴다(0.34.80 에 단품목록올리기에서 떼어 냄, 하는 일은 그대로).
     새 = {수, 문서들} 또는 (옛 → {수, 문서들}) · 딱지 = `{딱}:올림/같음/안올림/못올림 …`
     0.34.83 한 화면에서 같은 칸을 두 번 올리면(단품목록: 목록 뒤·재고 뒤) 두 번째는 창고를 다시 안 읽고 처음 읽은 것(+쓴 것)과 견준다 — 읽기 +0 */
  const 창고옛 = new Map();                            // 칸 → (문서 이름 → 칸)
  async function 창고목록올리기(새, { 칸, 앞, 수칸, 파일, 딱, 없음, 꼭 }) {
    /* 꼭 = 12-26 「벤더피아 업데이트」: 그사이 다른 컴퓨터가 썼을 수 있어 창고를 다시 읽고, 같은 문서도 모두 쓴다(마지막에 누른 것이 통째로 남음). 됐으면 true */
    try {
      if (꼭) 창고옛.delete(칸);
      const tok = await 서류표();
      const 뿌리 = `projects/${서류.PROJ}/databases/(default)/documents`;
      const 자리 = `${뿌리}/artifacts/${서류.PROJ}/public/data/${칸}`;
      let 옛 = 창고옛.get(칸);
      if (!옛) {
        const r = await 밖에서(`https://firestore.googleapis.com/v1/${뿌리}/artifacts/${서류.PROJ}/public/data/`
          + `${encodeURIComponent(칸)}?pageSize=300`, { headers: { Authorization: "Bearer " + tok } });
        if (!r.ok) throw new Error("읽기 " + r.status + (r.탈 ? "/" + r.탈 : ""));
        옛 = new Map();                                  // 문서 이름 → 칸
        for (const d of (JSON.parse(r.글 || "{}").documents || [])) {
          let 이름 = String(d.name || "").split("/").pop();
          try { 이름 = decodeURIComponent(이름); } catch (e) {}
          옛.set(이름, 풀기({ mapValue: { fields: d.fields || {} } }) || {});
        }
        창고옛.set(칸, 옛);
      }
      if (typeof 새 === "function") 새 = 새(옛);
      if (!새 || !새.수) { window.VP말?.(`${딱}:안올림 ${없음}`); return false; }
      /* 진짜 단품관리는 5,000개 남짓(10-29). 100개 아래면 반쪽 목록이거나 시험 흉내 쪽이다 — 창고에 안 쓴다
         (10-29 창고를 가로채지 않는 옛 시험이 가짜 단품 셋을 진짜 창고에 써 버렸다) */
      if (새.수 < 100) { window.VP말?.(`${딱}:안올림 ${새.수}개 — 너무 적음`); return false; }
      /* 벤더피아가 반쪽만 준 목록으로 창고를 비우지 않는다 — 전보다 절반 아래로 줄면 안 올린다 */
      const 옛수 = Number((옛.get("_정보") || {})[수칸]) || 0;
      if (옛수 && 새.수 < 옛수 / 2) { window.VP말?.(`${딱}:안올림 ${새.수}개(전 ${옛수}) — 너무 줄었음`); return false; }
      const 쓰기 = [];
      새.문서들.forEach((줄, i) => {
        const 이름 = 앞 + (i + 1), 전 = 옛.get(이름);
        if (!꼭 && 전 && JSON.stringify(전.줄 || []) === JSON.stringify(줄)) return;
        쓰기.push({ update: { name: `${자리}/${이름}`,
          fields: { 줄: { arrayValue: { values: 줄.map((s) => ({ stringValue: s })) } } } } });
      });
      const 번호꼴 = new RegExp("^" + 앞 + "(\\d+)$");
      for (const 이름 of 옛.keys()) {
        const k = 번호꼴.exec(이름);
        if (k && Number(k[1]) > 새.문서들.length) 쓰기.push({ delete: `${자리}/${이름}` });
      }
      if (!쓰기.length && 옛.has("_정보")) { window.VP말?.(`${딱}:같음 ${새.수}개 · 쓰기0`); return true; }
      쓰기.push({ update: { name: `${자리}/_정보`, fields: {
        올린때: { stringValue: new Date().toISOString() }, [수칸]: { integerValue: String(새.수) },
        문서수: { integerValue: String(새.문서들.length) }, 파일: { stringValue: 파일 } } } });
      const w = await fetch(`https://firestore.googleapis.com/v1/${뿌리}:commit`, { method: "POST", credentials: "omit",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok },
        body: JSON.stringify({ writes: 쓰기 }) });
      if (!w.ok) throw new Error("쓰기 " + w.status);
      새.문서들.forEach((줄, i) => 옛.set(앞 + (i + 1), { 줄 }));   // 다음 견주기는 쓴 것과
      for (const 이름 of [...옛.keys()]) { const k = 번호꼴.exec(이름); if (k && Number(k[1]) > 새.문서들.length) 옛.delete(이름); }
      옛.set("_정보", { ...(옛.get("_정보") || {}), [수칸]: 새.수 });
      window.VP말?.(`${딱}:올림 ${새.수}개 · 문서${쓰기.length - 1}+정보`);
      return true;
    } catch (e) {
      window.VP말?.(`${딱}:못올림 ` + (e && e.message ? e.message : e));
      return false;
    }
  }

  /* ── 납품내역 제품목록에 상품 ↔ 구성 단품 올리기 (10-30, 0.34.80) ──────────────
     사장님: 「제품목록 단품검색에서 검색시 목록에 나타나는 단품에 상세보기 버튼을 만들어 해당단품과 벤더피아연동에서 연관된  상품관리와 동일한 상품버튼들이 나타나게 해주세요.」
       → 관리자가 둘로 나눔: 화면(`납품내역/제품목록.html`, 다른 작업자) · 자료(여기).
     **새 요청 없음**: 단품관리 화면은 목록을 다 받은 뒤 원래부터 「연결 목록」(`loadLinked` — 상품관리, 판매상태 `link.status`,
       2000-01-01~ 전체 기간)을 받는다. 단품 상세의 「관련 상품」 단추(`productChips`)가 쓰는 바로 그 목록이다. 다 받으면 그것을 한 번 올린다.
     자리 `납품내역_상품목록` · 문서 `상품_N`(1,000개씩) 칸 `줄` = ["상품코드\t상품명\t판매상태\t단품코드,단품코드,…", …]
       · `_정보` = {올린때, 상품수, 문서수, 파일:"벤더피아연동 상품관리(자동)"}.
     ⚠ 네 칸만 — 금액·매입처·매출처·사람 칸은 안 담는다. 단품코드는 벤더피아 글 그대로(대소문자 안 바꿈), 「a+a+b」 는 「a,a,b」(수량 그대로).
     ⚠ 매출처마다 한 줄인 같은 상품코드는 하나로(단품코드는 첫 줄 것, 판매상태는 중지 아닌 것이 있으면 그것) — 단 판매중 줄의 구성 단품이 다르면 한 줄 더(12-26). */
  const 상품목록칸 = "납품내역_상품목록";
  let 상품목록올리는중 = false;
  const 상품올림 = { 칸: 상품목록칸, 앞: "상품_", 수칸: "상품수", 파일: "벤더피아연동 상품관리(자동)", 딱: "상품목록", 없음: "상품코드·상품명·단품코드 칸 없음" };
  /* 창고에 있던 「중지」 줄 그대로(문자열) */
  const 옛중지줄 = (옛) => [].concat(...[...옛.entries()].filter(([이름]) => /^상품_\d+$/.test(이름)).map(([, d]) => d.줄 || []))
    .map((x) => String(x).split("\t")).filter((a) => a[0] && a[2] === "중지");
  function 상품목록짓기(머리, 줄들, 덧줄 = []) {
    const ci = 머리.indexOf("상품코드"), ni = 머리.indexOf("상품명"), si = 머리.indexOf("판매상태"), di = 머리.indexOf("단품코드");
    if (ci < 0 || ni < 0 || di < 0) return null;
    const 글 = (v) => String(v == null ? "" : v).trim();
    const 구성 = (v) => v.toLowerCase().split(",").sort().join(",");
    const m = new Map();
    for (const r of 줄들) {
      const c = 글(r[ci]).replace(/\t/g, " ");
      if (!c) continue;
      const 상태 = si < 0 ? "" : 글(r[si]);
      const 단품 = 글(r[di]).split("+").map((x) => x.trim().replace(/[\t,]/g, " ")).filter(Boolean).join(",");
      const 전 = m.get(c);
      if (!전) { m.set(c, [c, 글(r[ni]).replace(/\t/g, " "), 상태, 단품]); continue; }
      if (전[2] === "중지" && 상태 && 상태 !== "중지") 전[2] = 상태;
      if (!전[3] && 단품) 전[3] = 단품;
      /* 12-26 매출처마다 구성 단품이 다른 상품 — 판매중 줄의 다른 구성은 한 줄 더(버리면 그 단품이 「판매중 상품 없음」 으로 빨개진다) */
      if (상태 === "중지" || !단품 || 구성(전[3]) === 구성(단품)) continue;
      const k = c + "\t" + 구성(단품);
      if (!m.has(k)) m.set(k, [c, 글(r[ni]).replace(/\t/g, " "), 상태, 단품]);
    }
    for (const a of 덧줄) if (!m.has(a[0])) m.set(a[0], [a[0], a[1] || "", "중지", a[3] || ""]);
    const 다 = [...m.values()].sort((a, b) => (a[2] === "중지") - (b[2] === "중지")
      || a[1].localeCompare(b[1], "ko", { numeric: true }) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const 문서들 = [];
    for (let i = 0; i < 다.length; i += 단품목록묶음) 문서들.push(다.slice(i, i + 단품목록묶음).map((a) => a.join("\t")));
    return { 수: 다.length, 문서들 };
  }
  /* 덧줄: null = 창고의 옛 중지 줄을 지킴 · [] = 받은 줄 그대로(중지까지 받은 때) */
  async function 상품목록올리기(머리, 줄들, 덧줄 = []) {
    while (상품목록올리는중) await new Promise((r) => setTimeout(r, 200));
    상품목록올리는중 = true;
    try { await 창고목록올리기(덧줄 === null ? (옛) => 상품목록짓기(머리, 줄들, 옛중지줄(옛)) : 상품목록짓기(머리, 줄들, 덧줄),
      상품올림); }
    finally { 상품목록올리는중 = false; }
  }

  /* ── 「벤더피아 업데이트」 (12-26, 0.35.72) — 단품·재고·상품(판매중·중지)을 모두 새로 받아 공용 창고 두 칸에 저장 ──
     사장님(그대로): 「그럼 이버튼을 동일한 곳에서 동일하게 각자 사용하게 하면 되잖아」 · 「어디서 누가 업데이트했던 동일하게 적용되게」 · 「버튼 쓰는곳 벤더피아 연동까지 다 찾아서 수정해」
     부르는 곳 둘: 이 화면 제목 옆 단추 · 깃 페이지의 같은 단추(shared/벤더피아업데이트.js → vp-data.js 「목록갱신」).
     화면에서 고른 거르개와 상관없이 늘 전체 목록을 받는다. 두 칸은 다 받은 뒤 잇달아 저장한다. */
  let 갱신중 = null;
  const 갱신듣기 = new Set(), 알림 = (말) => { for (const f of 갱신듣기) f(말); };     // 두 쪽이 겹쳐 눌러도 받기는 한 번, 진행 글은 둘 다
  const 목록갱신 = (듣기 = () => {}) => (갱신듣기.add(듣기), 갱신중 ||= (async () => {
    const 첫 = await (await VP_DATA.받기(단품길, { credentials: "include" })).text();
    if (!new DOMParser().parseFromString(첫, "text/html").getElementById("btnSearch")) return { 됨: false, 까닭: "벤더피아 로그인이 필요합니다" };
    await VP_DATA.clearCache();
    const 다받기 = async (이름, url, 값, cfg = PAGES[url], 날 = { from: "2000-01-01" }) => {
      let 머리 = [];
      const 줄 = [];
      await fetchList(cfg, url, 값, 날, (h, rows, 받은, 전체) => {
        머리 = h; for (const x of rows) 줄.push(x);
        알림(`${이름} ${Math.min(받은, 전체).toLocaleString()} / ${전체.toLocaleString()}`);
      });
      return { 머리, 줄 };
    };
    const 단 = await 다받기("단품", 단품길, "");
    const 재 = await 다받기("재고", STOCK_URL, "전체", { ...PAGES[STOCK_URL], fixed: { ddlSearchType: "ALL" } }, {});
    const 판 = await 다받기("판매중 상품", 곁다리길, "1");
    const 중 = await 다받기("중지 상품", 곁다리길, "2");
    if (중.줄.length && 중.머리.join("\t") !== 판.머리.join("\t")) throw new Error("상품관리 표의 칸이 바뀌었습니다");
    const 재고 = new Map(), ci = 재.머리.indexOf("단품코드"), qi = 재.머리.indexOf("양품수"), si = 판.머리.indexOf("판매상태");
    for (const x of 재.줄) if (x[ci].trim()) 재고.set(codeKey(x[ci]), (재고.get(codeKey(x[ci])) || 0) + toNumber(x[qi]));
    if (si >= 0) 중.줄 = 중.줄.map((x) => { const y = [...x]; y[si] = "중지"; return y; });
    알림("저장하는 중…");
    while (단품목록올리는중 || 상품목록올리는중) await new Promise((r) => setTimeout(r, 200));
    const 됨 = await 창고목록올리기(단품목록짓기(단.머리, 단.줄, 재고), { ...단품올림, 꼭: true })
      && await 창고목록올리기(상품목록짓기(판.머리, [...판.줄, ...중.줄]), { ...상품올림, 꼭: true });
    return 됨 ? { 됨 } : { 됨: false, 까닭: "받은 목록을 저장하지 못했습니다" };
  })().finally(() => { 갱신중 = null; 갱신듣기.clear(); }));
  if (!곁다리) {
    window.VP목록갱신 = 목록갱신;
    const 통 = root.querySelector("h1").appendChild(document.createElement("span"));
    통.className = "vp-업데이트";
    통.innerHTML = '<button type="button">벤더피아 업데이트</button><span role="status"></span>';
    const [단추, 글] = 통.children;
    단추.addEventListener("click", async () => {
      단추.disabled = true; 글.textContent = "벤더피아에서 받는 중…";
      const 답 = await 목록갱신((t) => { 글.textContent = t; }).catch((e) => ({ 됨: false, 까닭: "받지 못했습니다 " + (e && e.message || e) }));
      단추.disabled = false; 글.textContent = 답.됨 ? "업데이트했습니다" : 답.까닭;
      if (답.됨 && 조회함) {      // 보던 목록도 방금 받은 것으로
        await load();
        if (page.stock === "link" || page.stock === "parts") await loadStock().catch(() => {});
        if (page.link) await loadLinked().catch(() => {});
      }
    });
  }

  /* 이 단품(들)의 차수 줄 — 없으면 빈 배열. 같은 차수가 둘 오면 수량을 더한다. */
  function 차수찾기(코드들) {
    if (!수량) return [];
    const 모음 = new Map();
    const 본열쇠 = new Set();
    for (const 코드 of 코드들) {
      /* ⚠ **같은 열쇠를 두 번 더하지 않는다.** 서류 두 장에 `myT▁3C`·`myT＿3C` 로 적혀 와도
           열쇠는 하나다 — 두 번 돌면 수량이 **갑절**이 된다(10-16 재서 잡았다). */
      let 열 = 엄열쇠(코드);
      let 것 = 수량.get(열);
      if (!것) {
        const 짝 = 수량헐 && 수량헐.get(맞대기열쇠(코드));
        if (짝 && 짝.size === 1) { 열 = [...짝][0]; 것 = 수량.get(열); }   // 하나일 때만 쓴다
      }
      if (!것 || 본열쇠.has(열)) continue;
      본열쇠.add(열);
      for (const b of 것 || []) {
        const 열 = String(b.batch) + "\u0001" + String(b["어디"]);
        const 둔것 = 모음.get(열);
        if (둔것) 둔것.수량 = (Number(둔것.수량) || 0) + (Number(b["수량"]) || 0);
        else 모음.set(열, { batch: b.batch, 수량: b["수량"], 어디: b["어디"] });
      }
    }
    return [...모음.values()].sort((a, z) => String(z.batch).localeCompare(String(a.batch)));
  }

  function 차수한칸(글, 밑글) {
    const 칸 = document.createElement("div");
    칸.className = "vp-차수";
    칸.appendChild(document.createElement("strong")).textContent = 글;
    칸.appendChild(document.createElement("small")).textContent = 밑글;
    return 칸;
  }

  /* 「수입내역보기」 — 누르면 차수 박스를 그린다. 아직 없으면 「아직 없음」 한 칸. */
  function 수입내역칸(코드들) {
    const 통 = document.createElement("div");
    통.className = "vp-차수통";
    const b = 통.appendChild(document.createElement("button"));
    b.type = "button";
    b.className = "vp-toggle";
    b.textContent = "수입내역보기";
    const 몸 = 통.appendChild(document.createElement("div"));
    몸.className = "vp-차수들";
    몸.hidden = true;
    let 받아봤나 = false;
    b.addEventListener("click", async () => {
      몸.hidden = !몸.hidden;
      b.classList.toggle("on", !몸.hidden);
      if (몸.hidden || 받아봤나) return;
      받아봤나 = true;
      몸.replaceChildren(차수한칸("불러오는 중…", ""));
      try { await 수량받기(); } catch (e) {}
      const 줄 = 차수찾기(코드들);
      /* ⚠ 못 받았거나 아직 안 올라온 단품이면 **빈 박스에 「아직 없음」** — 붉은 줄은 안 띄운다 */
      몸.replaceChildren(...(줄.length
        ? 줄.map((x) => 차수한칸(String(x.batch), String(x["어디"]) + " " + String(x["수량"])))
        : [차수한칸("아직 없음", "")]));
    });
    return 통;
  }

  function 수입창(이름, 줄들) {
    modalTitle.textContent = 이름 + " · 수입정보";
    /* ⚠ 차수마다 되풀이하지 않는다 — **한 벌만** 그린다 (10-16 분부) */
    const 코드들 = [...new Set(줄들.map((줄) => String(줄[0] == null ? "" : 줄[0]).trim()).filter(Boolean))];
    modalBody.replaceChildren(detailFields(서류.머리, 공통한벌(줄들), null, true),
                              수입내역칸(코드들));
    modalGoto.textContent = "";                    // 「…로 가기」 는 둘 곳이 없다
    modalGoto.removeAttribute("href");
    modal.hidden = false;
  }

  /* 상세 맨 위에 놓는 「수입정보」 단추. **맞는 것이 없으면 아무것도 안 만든다**(분부). */
  function 수입단추(h, items) {
    const 건 = 수입건수(h, items);
    if (!건) return null;
    const 통 = document.createElement("div");
    통.className = "vp-수입";
    const b = 통.appendChild(document.createElement("button"));
    b.type = "button";
    b.textContent = "수입정보";
    b.appendChild(Object.assign(document.createElement("small"),
      { textContent: 건 > 1 ? 건 + "건" : "" }));
    b.addEventListener("click", async (e) => {
      e.preventDefault();
      if (!수입) {                                    // 누를 때 비로소 서류를 받는다(그 뒤로는 받아 둔 것)
        const 옛글 = b.innerHTML;
        b.disabled = true; b.textContent = "불러오는 중…";
        try { await 수입받기(); }
        catch (err) { 수입 = null; b.disabled = false; b.innerHTML = 옛글; notice("수입정보를 불러오지 못했습니다. 다시 눌러 주세요."); return; }
        b.disabled = false; b.innerHTML = 옛글;
      }
      수입창(items[0][h.indexOf(page.nameCol)] || "", 수입찾기(h, items));
    });
    return 통;
  }

  // 에이엠티 발주확정목록의 부속카드 (renderTlConfParts)와 같은 모양. 발주가 없으니 수량은 1세트 기준
  const PROCESS_BASE_RATES = { 재단: 7.9366e-05, 엣지: 0.00032, 보링: 0.00025, NC: 0.00051333 };  // 에이엠티와 같은 값
  function processMinutes(p, qty) {
    const perimeter = p.w * 2 + p.d * 2;
    const cut = p.w > 0 && p.d > 0;
    return [
      ["재단", cut ? perimeter * qty * PROCESS_BASE_RATES.재단 : 0],
      ["NC", p.nc ? perimeter * qty * PROCESS_BASE_RATES.NC : 0],
      ["엣지", p.edge > 0 ? (p.w * p.edge + p.edge * p.d) * qty * PROCESS_BASE_RATES.엣지 : 0],
      ["보링", p.boring ? perimeter * qty * PROCESS_BASE_RATES.보링 : 0],
    ].filter(([, t]) => t > 0);
  }

  function partCards(entries) {
    const box = document.createElement("div");
    box.className = "vp-amt";
    for (const [supplier, name, parts] of entries) {
      const title = box.appendChild(document.createElement("div"));
      title.className = "vp-amt-title";
      title.textContent = `${supplier} · ${name}`;
      const head = box.appendChild(document.createElement("div"));
      head.className = "vp-amt-head";
      head.textContent = "기본 발주 부속";
      const grid = box.appendChild(document.createElement("div"));
      grid.className = "vp-amt-grid";
      if (!parts.length) grid.textContent = "발주할 부속이 없습니다.";
      for (const p of parts) {
        const qty = p.perSet;
        const card = grid.appendChild(document.createElement("button"));
        card.type = "button";
        // 에이엠티 제품(공급처 AMT, 조혼가구와 같은 잣대)은 아래 붉은 마킹
        card.className = "vp-amt-card" + (p.amt ? " vp-amt-mine" : "");
        card.title = p.amt ? "에이엠티 제품" : "에이엠티 외 공급처";
        card.addEventListener("click", () => edgePopup(name, p));
        card.innerHTML = `
          <div class="vp-amt-info">
            <span class="vp-amt-name"></span>
            <span class="vp-amt-sub"></span>
            <span class="vp-amt-sub"></span>
            <span class="vp-amt-size"></span>
            <div class="vp-amt-dots"></div>
          </div>
          <span class="vp-amt-qty"></span>`;
        const [nameEl, plateEl, finishEl] = card.querySelectorAll(".vp-amt-name, .vp-amt-sub");
        nameEl.textContent = p.name;
        plateEl.textContent = (p.plate || "원장정보없음") + (p.color ? ` · ${p.color}` : "");
        finishEl.textContent = p.finish || "마감정보없음";
        card.querySelector(".vp-amt-size").textContent = `${p.w} X ${p.d}`;
        card.querySelector(".vp-amt-qty").textContent = `${Math.round(qty)} EA`;
        const dots = card.querySelector(".vp-amt-dots");
        for (const [key, minutes] of processMinutes(p, qty)) {
          const dot = dots.appendChild(document.createElement("span"));
          dot.className = "vp-amt-dot";
          dot.dataset.hint = `${key} ${minutes.toFixed(1)}분`;
        }
      }
    }
    return box;
  }

  // 부속 박스를 누르면: 에이엠티 엣지공정지시서의 부속카드(도면 포함)를 팝업으로
  /* 10-26 [새 지시 조혼부속] 배송관리·CS등록(곁다리)에는 확장이 `amt-draw.js` 를 안 보낸다 → 단품 단추 상세의 부속카드를
     눌러도 `VP_AMT` 가 없어 아무것도 안 떴다. 누를 때 한 번만 깃허브에서 불러온다(열 때 요청 0 그대로). */
  let amt약속 = null;
  const amt불러오기 = () => amt약속 || (amt약속 = new Promise((풀) => {
    const sc = document.createElement("script");
    sc.src = "https://vivivic-cloud.github.io/vivivic-apps/%EB%B2%A4%EB%8D%94%ED%94%BC%EC%95%84%EC%97%B0%EB%8F%99/amt-draw.js?t=" + Math.floor(Date.now() / 60000);
    sc.onload = 풀;
    sc.onerror = () => { amt약속 = null; 풀(); };
    document.head.appendChild(sc);
  }));
  function edgePopup(productName, part) {
    if (typeof VP_AMT === "undefined") {
      amt불러오기().then(() => {
        if (typeof VP_AMT === "undefined") notice("부속 도면 글을 불러오지 못했습니다. 새로고침 뒤 다시 눌러 주세요.");
        else edgePopup(productName, part);
      });
      return;
    }
    if (johonOld || part.wEdge === undefined) {
      notice("엣지·재단 도면 정보가 없는 예전 자료입니다. 크롬에서 조혼가구 프로그램을 한 번 열어 주세요.");
      return;
    }
    const overlay = document.createElement("div");
    overlay.className = "vp-notice vp-edge-pop";
    overlay.innerHTML = `<div class="vp-edge-card"><button type="button" class="vp-edge-close" aria-label="닫기" data-팝업밖>×</button></div>`;
    overlay.firstChild.insertAdjacentHTML("beforeend", VP_AMT.partDetailHtml(productName, part, johonJundo));
    window.VP팝업?.(overlay.firstChild, { 머리: overlay.firstChild });   // 부속 도면 카드 — 카드 어디든 잡고 끌기(단추 빼고)·크기·스크롤
    const close = () => overlay.remove();
    overlay.querySelector(".vp-edge-close").addEventListener("click", close);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    root.appendChild(overlay);
  }

  function toggle(label, body) {
    const box = document.createElement("div");
    const b = box.appendChild(document.createElement("button"));
    b.type = "button";
    b.className = "vp-toggle";
    b.textContent = label;
    body.hidden = true;
    box.appendChild(body);
    b.addEventListener("click", () => { body.hidden = !body.hidden; b.classList.toggle("on", !body.hidden); });
    return box;
  }

  /* 12-24 [새 지시 매입처정보] 사장님(그대로): 「벤더피아연동 단품버튼 클릭시 매입처정보가 나타나게 해줘」
     단품 상세의 매입처 이름 바로 밑에 벤더피아 매입처관리(`supplier.aspx`)에 적힌 것을 보인다 — 조회만, 이름마다 한 번(이 화면을 떠날 때까지 기억).
     ⚠ 그 목록에는 아이디·비밀번호·계좌 칸도 글자로 있다 — 아래 `매입처칸` 밖의 칸은 읽지 않는다. */
  const 매입처칸 = ["대표자", "담당자", "전화번호", "팩스번호", "이메일", "주소", "사업자번호", "비고사항"];
  const 매입처기억 = new Map();   // 매입처명 → 약속(보일 글)
  const 한칸 = (t) => String(t || "").replace(/\s+/g, " ").trim();
  async function 매입처조회(이름) {
    const 주소 = "/System/Master/supplier.aspx";
    const 문서 = async (opt) => {
      const 답 = await VP_DATA.받기(주소, { credentials: "include", cache: "no-store", ...opt }, "사람");
      const doc = new DOMParser().parseFromString(답.ok ? await 답.text() : "", "text/html");
      if (!doc.getElementById("tbSNm")) throw new Error("매입처관리 화면을 못 받음");
      return doc;
    };
    const src = await 문서(), 단 = src.getElementById("btnSearch").name;
    const 글 = new URLSearchParams(new FormData(src.forms[0]));
    글.set(src.getElementById("tbSNm").name, 이름);
    글.append(단 + ".x", "5"); 글.append(단 + ".y", "5");
    const 줄들 = [...(await 문서({ method: "POST", body: 글 })).querySelectorAll("tr")].map((tr) => [...tr.cells]);
    const 머리 = (줄들.find((c) => ["매입처명", "대표자"].every((h) => c.some((x) => 한칸(x.textContent) === h))) || []).map((x) => 한칸(x.textContent));
    if (!머리.length) throw new Error("매입처 목록의 칸이 바뀜");
    const 줄 = 줄들.find((c) => c.length === 머리.length && 한칸(c[머리.indexOf("매입처명")].textContent) === 이름);
    if (!줄) return "매입처관리에서 찾지 못했습니다.";
    return 매입처칸.map((h) => [h, 한칸(줄[머리.indexOf(h)]?.textContent)]).filter(([, v]) => v).map((x) => x.join("  ")).join("\n")
      || "매입처관리에 더 적힌 정보가 없습니다.";
  }
  function 매입처정보(heads, row, dl) {
    const i = heads.includes("상품명") || !heads.includes("단품코드") ? -1 : heads.findIndex((h) => h === "매입처명" || h === "매입처");
    const 이름 = i < 0 ? "" : 한칸(row[i]);
    const 자리 = 이름 && [...dl.children].find((x) => x.tagName === "DT" && x.textContent === heads[i])?.nextElementSibling;
    if (!자리) return;
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = "매입처 정보";
    dd.textContent = "불러오는 중…";
    dd.style.whiteSpace = "pre-line";
    자리.after(dt, dd);
    if (!매입처기억.has(이름)) 매입처기억.set(이름, 매입처조회(이름));
    매입처기억.get(이름).then((글) => { dd.textContent = 글; },
      () => { 매입처기억.delete(이름); dd.textContent = "불러오지 못했습니다. 단품을 다시 눌러 주세요."; });
  }

  /* `빈칸도` — 값이 비어도 칸 이름을 **그대로 보인다.**
     ⚠ 10-16 사장님이 수입정보 상세에서 **일곱 칸의 차례를 집어** 시키셨다. 그런데 창고에는
       아직 `code·name·qty` 뿐이라(재서 확인) 나머지는 비어 있다. 비었다고 감추면 사장님께는
       「시킨 대로 안 됐다」 로 보인다 — **이름은 보이고 값만 비어** 있어야 무엇이 없는지 아신다.
     ⚠ 벤더피아 제 목록(23칸)에는 이것을 쓰지 않는다 — 거기선 빈 칸을 접는 것이 맞다. */
  function detailFields(heads, row, linkCell, 빈칸도) {
    const visible = [];
    const empty = [];
    const amounts = [];
    heads.forEach((h, i) => {
      if (!h || h === "Page") return;
      if (AMOUNT.test(h)) amounts.push(i);
      else if (빈칸도 || row[i].trim() || (linkCell && h === linkCell.col)) visible.push(i);
      else empty.push(i);
    });
    /* ⚠ 빈칸도(= 수입정보 창만 쓴다)면 **표**로 그린다 — 서류관리 제품관리 표와 같은 꼴(10-23). 칸·차례·값은 그대로. */
    const listOf = (idx) => fields(heads, row, linkCell, idx, 빈칸도);

    const box = document.createElement("div");
    box.className = "vp-fields";
    const main = box.appendChild(listOf(visible));
    매입처정보(heads, row, main);
    if (linkCell?.extra) {
      main.appendChild(document.createElement("dt")).textContent = linkCell.extra;
      main.appendChild(document.createElement("dd")).appendChild(linkCell.render(row));
    }

    const more = document.createElement("div");
    if (empty.length) more.appendChild(listOf(empty));
    if (amounts.length && canSeeAmounts) more.appendChild(toggle(`금액속성 보기 (${amounts.length})`, listOf(amounts)));
    else if (amounts.length) {
      // 승인되지 않은 아이디: 펼치지 않고 안내 팝업만 띄운다
      const b = more.appendChild(document.createElement("button"));
      b.type = "button";
      b.className = "vp-toggle";
      b.textContent = `금액속성 보기 (${amounts.length})`;
      b.addEventListener("click", () => notice("금액 속성은 승인된 아이디만 볼 수 있습니다."));
    }
    const partCode = !heads.includes("상품명") && heads.includes("단품코드") && codeKey(row[heads.indexOf("단품코드")]);
    if (partCode && johonCards[partCode]) box.appendChild(toggle("부속보기", partCards(johonCards[partCode])));
    box.appendChild(toggle(`전체속성 보기 (${empty.length + amounts.length})`, more));
    return box;
  }

  /* 수입정보 창의 표 — 머리줄 한 줄 + 값 한 줄. 칸·차례·값은 그대로(서류관리 Firestore 자료).
     11-17 [새 지시 모든표 양식] 사장님(그대로): 「벤더피아 연동에 나타나는 모든 표데이터 양식을 현재의 배송관리 상품관리등 셀가로변경, 가로스크롤하단유지 단품명버튼 열바뀜 등으로 나타나게 변경해 주세요」
     → 옛 서류관리 꼴(`.vp-gt`) 대신 배송관리와 같은 `table.vp-촘촘` + 공용 `VP표`(열 끌기·넓이 기억 `vp열넓이:수입정보`·화면 아래 밀대). 첫 칸 붙음. */
  function 서류표로(heads, row, only) {
    const 통 = document.createElement("div");
    통.className = "vp-표통 vp-수입표";
    const 표 = 통.appendChild(document.createElement("table"));
    표.className = "vp-촘촘";
    const 머리 = 표.appendChild(document.createElement("thead")).appendChild(document.createElement("tr"));
    const 몸 = 표.appendChild(document.createElement("tbody")).appendChild(document.createElement("tr"));
    const 보인머리 = [], 보인값 = [];
    heads.forEach((h, i) => {
      if (!h || h === "Page" || (only && !only.includes(i))) return;
      const th = 머리.appendChild(document.createElement("th"));
      const td = 몸.appendChild(document.createElement("td"));
      th.textContent = h;
      td.textContent = row[i];
      if (row[i]) td.title = String(row[i]);
      if (!보인머리.length) { th.className = "vp-first"; td.className = "vp-first"; }
      보인머리.push(h); 보인값.push(row[i]);
    });
    const 판 = window.VP표 ? window.VP표.넓이틀(표, 보인머리, "vp열넓이:수입정보") : null;
    if (판) 판.맞춤([보인값]);
    return 통;
  }

  // only: 보여줄 칸 번호들 (없으면 모두)
  function fields(heads, row, linkCell, only, 표) {
    if (표) return 서류표로(heads, row, only);
    const dl = document.createElement("dl");
    heads.forEach((h, i) => {
      if (!h || h === "Page" || (only && !only.includes(i))) return;
      dl.appendChild(document.createElement("dt")).textContent = h;
      const dd = dl.appendChild(document.createElement("dd"));
      if (linkCell && h === linkCell.col) dd.appendChild(linkCell.render(row));
      else if ((h === "단품명" || h === "단품구성") && row[i].trim()) dd.appendChild(단품글칩(heads, row, i));
      else dd.textContent = row[i];
    });
    if (linkCell?.extra && !only) {
      dl.appendChild(document.createElement("dt")).textContent = linkCell.extra;
      dl.appendChild(document.createElement("dd")).appendChild(linkCell.render(row));
    }
    return dl;
  }

  // 버튼 글자: 이름 + 작은 글씨의 코드 (같은 이름에 코드가 여러 개면 모두)
  // qty가 있으면(재고조회에 있는 단품) 양품수를 붙이고 연두색 버튼으로
  /* ⚠⚠ 10-16 사장님: 「**서류관리에서 코드가 연결된 단품버튼은 주황색 버튼** 버튼하단에
       붉은색 테두리 표현 해주세요」(장부 a1792135920)
     「연결」 의 잣대는 **차수 수량과 같은 자리**(`docs_단품수량`)다 — 두 벌로 만들지 않는다.
     ⚠ 밑의 붉은 줄은 **조혼가구** 표다(`vp-johon`). 그것은 그대로 두고 **칠만** 주황으로 바꾼다 —
       그래야 둘이 같이 보인다. 연두(재고)도 안 지운다(겹치면 왼쪽에 연두 줄로 남는다). */
  const 서류연결 = (codes) => {
    if (!수량) return false;
    /* ⚠ 한 칸에 `A + B` 로 둘이 들어오는 단품이 있다 — **갈라서** 본다
         (갈라 보지 않아 `EF-al55 + bd-whsqa` 가 안 주황이었다. 10-16 재서 잡았다). */
    for (const c of codes.flatMap((x) => String(x == null ? "" : x).split("+"))) {
      const 코드 = String(c).trim();
      if (!코드) continue;
      if (수량.has(엄열쇠(코드))) return true;
      const 짝 = 수량헐 && 수량헐.get(맞대기열쇠(코드));
      if (짝 && 짝.size === 1) return true;
    }
    return false;
  };

  function labelButton(b, name, codes, qty) {
    const shown = [...new Set(codes.map((c) => c.trim()).filter(Boolean))];
    b.replaceChildren(name);
    /* 11-19 사장님(그대로) 「코드가 다른거 새로운줄에 보이게 해줘」 — 같은 이름에 코드가 둘 이상이면 첫 코드는 이름 옆, 다른 코드는 한 줄에 하나(.vp-코드줄) */
    /*    양품 딱지는 첫 줄(첫 코드 뒤)에 — 다른 코드 줄 뒤에 두면 딱지가 혼자 한 줄을 차지한다 */
    const 코드 = (c, k) => b.appendChild(Object.assign(document.createElement("small"), { className: k ? "vp-code vp-코드줄" : "vp-code", textContent: c }));
    if (shown.length) 코드(shown[0], 0);
    b.classList.toggle("vp-instock", qty !== undefined);
    b.classList.toggle("vp-서류", 서류연결(codes));   // 판단만 둔다 — 10-22 에 화면 표시는 뺐다 (주황은 카탈로그 점)
    if (qty !== undefined) {
      b.appendChild(Object.assign(document.createElement("small"), { className: "vp-qty", textContent: `양품 ${qty.toLocaleString()}` }));
    }
    shown.slice(1).forEach((c) => 코드(c, 1));
    // 연동 점 (초록·빨강·주황) — 어느 점이 켜지는지는 위 클래스(vp-instock·vp-johon·vp-ing)를 보고 CSS 가 정한다
    b.appendChild(Object.assign(document.createElement("span"), { className: "vp-점", innerHTML: '<i class="g"></i><i class="r"></i><i class="o"></i><i class="b"></i>' }));
  }

  // 목록 버튼의 재고 수량: 재고조회 화면은 창고별 줄의 양품수 합, 단품관리는 재고조회에서 찾은 값
  function stockQty(items) {
    if (page.stock === "self") return items.reduce((sum, row) => sum + toNumber(row[col("양품수")]), 0);
    if (page.stock === "link" && stockByCode) {
      const found = items.map((row) => stockByCode.get(codeKey(row[col(page.codeCol)]))).filter((q) => q !== undefined);
      return found.length ? found.reduce((a, b) => a + b, 0) : undefined;
    }
    return undefined;
  }

  function labelGroup(name, group) {
    name = group.name || name;      // 11-19 이름이 같고 코드가 다른 묶음은 열쇠가 「이름\u0001코드」 — 단추 글은 진짜 이름
    const codes = group.items.map((r) => r[col(page.codeCol)]);
    /* `외` = 곁다리로 배송관리·CS등록 표 칸에 건네준 이름 단추들 — 점이 목록 단추와 늘 같이 바뀐다 */
    for (const x of [group.b, ...(group.외 || [])]) {
      labelButton(x, name, codes, stockQty(group.items));
      if (page.nameCol === "단품명") markJohon(x, codes);
    }
    fillRow(group);
  }
  /* 10-25 — 점(재고·조혼가구·서류·카탈로그)이 바뀔 때 단추를 다시 칠한다. 곁다리는 줄(group)이 없고 건네준 단추(`낱단추`)만 있다. */
  function 전부다시칠하기() {
    if (곁다리) { 곁다리다시칠하기(); return; }
    for (const [name, group] of groups) labelGroup(name, group);
  }

  const chipBox = () => Object.assign(document.createElement("div"), { className: "vp-chips" });
  const chip = (box, text, codes, onClick, qty, isPart) => {
    const b = box.appendChild(document.createElement("button"));
    b.type = "button";
    labelButton(b, text, codes, qty);
    if (isPart) markJohon(b, codes);
    b.addEventListener("click", onClick);
  };

  // 상품관리: 단품명 칸 "a+a+b" → 단품 버튼 [a] [a] [b] (10-29 [새 지시 단품수량단추] ×2 대신 수량만큼 같은 단추)
  function partChips(heads, row) {
    const codes = splitCodes(row[heads.indexOf("단품코드")]);
    const names = row[heads.indexOf("단품명")].split("+");
    const parts = new Map();
    codes.forEach((code, i) => {
      if (!parts.has(code)) parts.set(code, { n: 0, name: names.length === codes.length ? names[i].trim() : code });
      parts.get(code).n++;
    });
    const box = chipBox();
    for (const [code, { n, name }] of parts) {
      const part = linked?.byCode.get(code);
      const label = part ? part[linked.heads.indexOf("단품명")] : name;
      if (unused(label)) continue;
      const shownCode = part ? part[linked.heads.indexOf("단품코드")] : code;
      for (let k = 0; k < n; k++) chip(box, label, [shownCode], () => {
        const found = linked?.byCode.get(code);
        if (found) popup(found[linked.heads.indexOf("단품명")], linked.heads, [found], found[linked.heads.indexOf("단품코드")].trim());
        else alert(linked ? `단품관리에서 ${code}를 찾지 못했습니다.` : "단품 정보를 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요.");
      }, stockByCode?.get(code), true);
    }
    return box;
  }

  /* 11-17 [새 지시 단품줄바꿈·가로스크롤] 사장님(그대로): 「상품관리 데이터에 나타나는 단품명 표기를 단품+단품+...이 아닌 각단품명이 열바뀜으로 보이게 해주세요.
       또한 이곳에 나타나는 단품명을 단품명버튼으로 바꿔주세요.」
     상품관리 표의 단품명 칸 = 단품 하나에 한 줄(`.vp-표단품들.vp-단품줄`, 꼴은 vp-data.js `VP표`), 줄마다 `partChips` 와 같은 단품 단추(누름 = 같은 연결 창).
     ⚠ 실제 자료(11-17 사장님 크롬, 167줄): 단품명은 「+」 로 잇고(앞뒤 빈칸 없음), 단품코드는 「 +」 로 잇는다. 단품 이름 안에도 「+」 가 든 것이 있어
       (13줄 — 코드 수 < 이름 조각 수) **코드로 나누고** 이름은 단품관리 목록(`linked`)에서 코드로 찾는다. 목록이 오기 전엔 조각 수가 같을 때만 조각 이름, 아니면 코드. */
  function 표단품줄(row) {
    const 통 = document.createElement("div");
    통.className = "vp-표단품들 vp-단품줄";
    const ci = heads.indexOf("단품코드"), ni = heads.indexOf("단품명");
    const 글 = String(row[ni] == null ? "" : row[ni]).trim();
    const codes = ci >= 0 ? splitCodes(String(row[ci] == null ? "" : row[ci])) : [];
    const names = 글.split("+");
    const 글줄 = (t) => { 통.appendChild(document.createElement("div")).textContent = t; };
    if (!codes.length) { if (글) 글줄(글); return 통; }
    codes.forEach((code, k) => {
      const part = linked?.byCode.get(code);
      const label = part ? part[linked.heads.indexOf("단품명")]
        : codes.length === 1 ? 글 : names.length === codes.length ? names[k].trim() : code;
      if (unused(label)) { 글줄(label); return; }
      const shownCode = part ? part[linked.heads.indexOf("단품코드")] : code;
      const box = 통.appendChild(document.createElement("div"));
      box.className = "vp-goods-list";
      chip(box, label, [shownCode], (e) => {
        e.stopPropagation();
        const found = linked?.byCode.get(code);
        if (found) popup(found[linked.heads.indexOf("단품명")], linked.heads, [found], found[linked.heads.indexOf("단품코드")].trim());
        else alert(linked ? `단품관리에서 ${code}를 찾지 못했습니다.` : "단품 정보를 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요.");
      }, stockByCode?.get(code), true);
    });
    return 통;
  }

  /* 11-07 [새 지시 CS상세단품단추] 상세·연결 창·단품등록 참고에서 글자로 나오던 단품명 = 단품 단추. 「a + b」 는 나눠 단추 둘.
     양품은 이미 받아 둔 값만(새로 안 받음). 누르면 단품관리·재고조회 쪽은 그 줄의 상세, 상품 쪽은 `partChips` 와 같은 연결 창. */
  function 단품열기(코드, 이름) {
    const 키 = codeKey(코드);
    const 못찾음 = () => alert(`단품관리에서 ${코드 || 이름}를 찾지 못했습니다.`);
    if (page.nameCol === "단품명") {
      /* 11-19 이름이 같고 코드가 다른 묶음이 따로 있으니 코드로 먼저 찾고, 없으면 이름으로 */
      const 묶음들 = [...groups.values()];
      const g = (키 && 묶음들.find((g) => g.items.some((r) => codeKey(r[col(page.codeCol)]) === 키))) || 묶음들.find((g) => g.name === 이름);
      if (g) {
        modal.hidden = true;
        show(g.name, heads, g.items);
        return;
      }
      if (!곁다리) { 못찾음(); return; }
      줄받기(이름, 코드 ? [코드] : []).then((답) => {
        if (!답) { 못찾음(); return; }
        modal.hidden = true;
        show(이름, 답.heads, 답.rows);
      }).catch(못찾음);
      return;
    }
    if (!linked) { alert("단품 정보를 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요."); return; }
    const ni = linked.heads.indexOf("단품명"), ci = linked.heads.indexOf("단품코드");
    const found = (키 && linked.byCode.get(키)) || [...linked.byCode.values()].find((r) => r[ni] === 이름);
    if (found) popup(found[ni], linked.heads, [found], found[ci].trim());
    else 못찾음();
  }
  function 단품글칩(heads, row, i) {
    const 나눔 = (글) => String(글 == null ? "" : 글).split("+").map((x) => x.trim()).filter(Boolean);
    const ci = heads.indexOf("단품코드"), 코드들 = ci >= 0 ? 나눔(row[ci]) : [];
    let 이름들 = 나눔(row[i]);
    if (이름들.length > 1 && 코드들.length === 1) 이름들 = [String(row[i]).trim()];   // 코드가 하나면 이름 안의 「+」 다
    const box = chipBox();
    이름들.forEach((이름, k) => {
      const 이코드들 = 이름들.length === 1 ? 코드들 : 코드들.length === 이름들.length ? [코드들[k]] : [];
      const 코드 = 이코드들[0] || "";
      chip(box, 이름, 이코드들, () => 단품열기(코드, 이름), stockByCode?.get(codeKey(코드)), true);
    });
    return box;
  }

  // 단품관리: 이 단품이 들어간 상품 버튼
  function productChips(heads, row) {
    const box = chipBox();
    if (!linked) { box.textContent = "불러오는 중…"; return box; }
    const rows = linked.byCode.get(codeKey(row[heads.indexOf("단품코드")])) || [];
    const nameIdx = linked.heads.indexOf("상품명");
    const byName = new Map();
    for (const r of rows) {
      if (!byName.has(r[nameIdx])) byName.set(r[nameIdx], []);
      byName.get(r[nameIdx]).push(r);
    }
    if (!byName.size) { box.textContent = "없음"; return box; }
    const codeIdx = linked.heads.indexOf("상품코드");
    for (const [name, items] of byName) {
      chip(box, name, items.map((r) => r[codeIdx]), () => popup(name, linked.heads, items, name));
    }
    return box;
  }

  const linkCell = page.link && (page.nameCol === "상품명"
    ? { col: "단품명", render: (row) => partChips(heads, row) }
    : { extra: "관련 상품", render: (row) => productChips(heads, row) });

  /* ⚠⚠ 10-14 사장님 (상품관리 상세를 짚으시고): 「상품관리 상세에 나타나는 내용을
       매출처명 차이로 중복 나열하지말고 매출처버튼으로 필터링 시켜줘」
     한 상품이 벤더피아에 **매출처마다 한 줄**로 들어 있다. 그래서 상세를 열면 같은 상품이
     매출처 수만큼 통째로 겹쳐 나왔다(짚으신 자리에 「매출처명 협찬 · 매출처코드 1014」 가 보였다).
     → 매출처 **알약**을 상세 창 위에 두고, 고른 매출처의 줄만 보인다. 처음에는 **첫 매출처** 하나만.
       「전부」 를 누르면 전처럼 다 보인다 — **값을 지운 것이 아니라 가린 것뿐이다.**
     ⚠ 줄 하나하나는 전처럼 `detailFields` 가 그대로 그린다 — 금액 칸 숨기기·전체속성 보기·
       연결된 단품 단추·부속보기가 한 톨도 안 바뀐다.
     ⚠ 매출처가 **하나뿐**이면 알약 줄을 **아예 안 그린다** (자리만 먹는다). */
  function 매출처별로(h, items) {
    const i매출처 = h.indexOf("매출처명");
    const 묶음 = [];                                   // [[매출처명, 줄], …] — 받은 차례 그대로
    for (const row of items) 묶음.push([(i매출처 >= 0 ? (row[i매출처] || "") : "").trim() || "(없음)", row]);
    const 이름들 = [...new Set(묶음.map(([n]) => n))];
    const 그릇 = document.createElement("div");
    const 줄판 = [];
    for (const [n, row] of 묶음) {
      const 칸 = 그릇.appendChild(document.createElement("div"));
      칸.className = "vp-store-one";
      칸.dataset.store = n;
      칸.appendChild(detailFields(h, row, linkCell));   // ← 전과 똑같이 그린다
      줄판.push(칸);
    }
    if (i매출처 < 0 || 이름들.length < 2) return [그릇];  // 매출처가 하나뿐 — 알약을 안 그린다
    let 고른것 = 이름들.includes(pillPick) ? pillPick : 이름들[0];   // 거르개로 고른 매출처가 있으면 그것, 아니면 첫 매출처만
    const 알약칸 = document.createElement("div");
    알약칸.className = "vp-store-pills";
    const 다시그리기 = () => {
      알약칸.replaceChildren();
      for (const [값, 글] of [["", "전부"], ...이름들.map((n) => [n, n])]) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "vp-store-pill";
        b.textContent = 글;
        b.setAttribute("aria-pressed", 고른것 === 값 ? "true" : "false");
        b.addEventListener("click", () => { 고른것 = 값; 다시그리기(); });
        알약칸.appendChild(b);
      }
      for (const 칸 of 줄판) 칸.hidden = !!고른것 && 칸.dataset.store !== 고른것;
    };
    다시그리기();
    return [알약칸, 그릇];
  }

  /* ② 상세에 **그 상품의 inghome 페이지 링크**를 건다 (맞은 상품에만) */
  function ing링크(name) {
    const 것 = ing맞은것.get(name);
    if (!것 || !것.u) return null;
    const 줄 = document.createElement("div");
    줄.className = "vp-ing-link";
    const a = 줄.appendChild(document.createElement("a"));
    a.href = 것.u;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "inghome 에서 보기";
    const 작게 = 줄.appendChild(document.createElement("small"));
    작게.textContent = 것.꼴 === "그대로" ? " 이름이 그대로 맞습니다" : " 이름이 거의 맞습니다 — " + 것.t;
    return 줄;
  }

  /* 곁다리 두 벌(상품·단품)의 상세 창이 한 자리에 겹쳐 뜨지 않게 — 하나가 열리면 다른 벌의 것은 닫는다 */
  addEventListener("vp상세열림", (e) => {
    if (e.detail !== panel && !panel.hidden) { panel.hidden = true; delete panel.dataset.name; }
  });
  function show(name, h, items) {
    dispatchEvent(new CustomEvent("vp상세열림", { detail: panel }));
    panel.dataset.name = name;
    panel._args = [h, items];
    panelTitle.textContent = name;
    if (page.locationTabs) panelBody.replaceChildren(...locationView(h, items));
    else if (page.nameCol === "상품명")
      panelBody.replaceChildren(...[ing링크(name), ...매출처별로(h, items)].filter(Boolean));
    else panelBody.replaceChildren(...[수입단추(h, items),
      ...items.map((row) => detailFields(h, row, linkCell))].filter(Boolean));
    panel.hidden = false;
  }

  // 재고조회 상세: 현위치(창고, 0.본사면 매입처) 탭 — 누른 위치의 상세만 보인다
  function locationView(h, items) {
    const placeOf = (row) => placeIn(h, row);
    const places = new Map();
    for (const row of items) {
      const place = placeOf(row);
      if (!places.has(place)) places.set(place, []);
      places.get(place).push(row);
    }

    const box = document.createElement("div");
    box.className = "vp-places";
    box.appendChild(document.createElement("h3")).textContent = "현위치";
    const tabs = box.appendChild(document.createElement("div"));
    tabs.className = "vp-chips";
    const detail = document.createElement("div");

    const pick = (place, b) => {
      tabs.querySelectorAll("button.on").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      detail.replaceChildren(...places.get(place).map((row) => detailFields(h, row, linkCell)));
    };
    for (const place of places.keys()) {
      const b = tabs.appendChild(document.createElement("button"));
      b.type = "button";
      b.textContent = place;
      b.addEventListener("click", () => pick(place, b));
    }
    const first = places.has(pillPick) ? [...places.keys()].indexOf(pillPick) : 0;   // 거르개로 고른 현위치가 있으면 그 탭부터
    pick([...places.keys()][first], tabs.children[first]);
    return [box, detail];
  }

  let heads = [];
  const col = (name) => heads.indexOf(name);
  const groups = new Map();   // 이름 → { b: 버튼, items: 줄들, tr, tds, i }
  const serverSel = page.serverSelect && selects.find((x) => x.dataset.col === page.serverSelect[0]);
  const localSelects = selects.filter((x) => x !== serverSel);
  let loading = false;
  let 조회함 = false;                                 // 12-26 — 「조회」 를 누르기 전에는 목록을 받지 않는다(아래 `조회하기`)
  let loadId = 0;

  // 현위치 = 창고, 창고가 0.본사면 매입처 (재고조회 상세의 「현위치」 탭과 같은 논리)
  const placeIn = (h, row) => {
    const warehouse = row[h.indexOf("창고")].trim();
    return warehouse === "0.본사" ? (row[h.indexOf("매입처")].trim() || warehouse) : warehouse;
  };
  // 거르개 알약이 보는 값 (단품관리 현위치 = 매입처, 상품관리 = 매출처명, 재고조회 = 위의 현위치)
  const pillOf = (row) => page.pill.place ? placeIn(heads, row)
    : ((row[col(page.pill.col)] || "").trim() || "(없음)");
  const pillItems = (g) => (pillPick ? g.items.filter((r) => pillOf(r) === pillPick) : g.items);

  /* 11-17 — 묶음(같은 이름)의 줄을 그린다. 바로 그리지 않고 표시만 해 두었다가(`fillRow`) 보이는 묶음만 그린다(`묶음그리기`).
     보일 줄 = 지금 거르개(`줄거르개`, apply 가 정함)에 맞는 줄 · 없으면 알약으로 고른 줄. */
  let 줄거르개 = null;
  function fillRow(g) { g.더러움 = true; 그리기예약(); }
  let 그리기시계 = 0;
  function 그리기예약() {
    if (그리기시계) return;
    그리기시계 = requestAnimationFrame(() => { 그리기시계 = 0; for (const g of groups.values()) if (!g.tr.hidden) 묶음그리기(g); });
  }
  const 덧칸값 = (d, g, row, 첫줄) => {
    if (d.place) return placeIn(heads, row);
    if (d.sum) return 첫줄 ? (page.pill ? pillItems(g) : g.items).reduce((n, r) => n + toNumber(r[col(d.sum)]), 0).toLocaleString() : "";
    return "";
  };
  function 묶음그리기(g) {
    if (!보일칸) 표틀세우기();
    if (!보일칸) return;
    const 줄들 = g.items.filter(줄거르개 || ((r) => !page.pill || !pillPick || pillOf(r) === pillPick));
    const 보임 = 줄들.length ? 줄들 : g.items.slice(0, 1);
    if (!g.더러움 && g.그린줄 && g.그린줄.length === 보임.length && g.그린줄.every((r, k) => r === 보임[k])) return;
    g.더러움 = false;
    g.그린줄 = 보임;
    const 이름k = 이름칸자리();
    const 새줄 = 보임.map((row, n) => {
      const tr = document.createElement("tr");
      보일칸.forEach((d, k) => {
        const td = tr.insertCell();
        if (!k) td.className = "vp-first";
        if (k === 이름k && n === 0) {
          td.classList.add("vp-상품칸");
          const 통 = td.appendChild(document.createElement("div"));
          통.className = "vp-goods-list";      // ⚠ 버튼 꼴이 이 이름에 걸려 있다 — 위 표 설명 참고
          통.appendChild(g.b);
          return;
        }
        if (d.ing) {
          const 것 = n === 0 && ing맞은것.get(g.name);
          if (것 && 것.u) {
            const a = td.appendChild(document.createElement("a"));
            a.href = 것.u; a.target = "_blank"; a.rel = "noopener noreferrer";
            a.textContent = "inghome 에서 보기";
            a.title = 것.꼴 === "그대로" ? "이름이 그대로 맞습니다" : "이름이 거의 맞습니다 — " + 것.t;
          }
          return;
        }
        if (!d.덧 && d.name === "단품명" && page.nameCol === "상품명" && page.link && String(row[d.i] == null ? "" : row[d.i]).trim()) {
          td.classList.add("vp-상품칸", "vp-단품칸");      // 11-17 [새 지시 단품줄바꿈·가로스크롤] 단품 하나에 한 줄 · 단품 단추
          td.appendChild(표단품줄(row));
          return;
        }
        td.textContent = d.덧 ? 덧칸값(d, g, row, n === 0) : (row[d.i] == null ? "" : row[d.i]);
      });
      return tr;
    });
    g.tr.replaceChildren(...새줄);
  }

  function renderPills() {
    if (!page.pill) return;
    const vals = [...pillNames.keys()].sort((a, z) => a.localeCompare(z, "ko", { numeric: true }));
    const sig = vals.map((v) => v + pillNames.get(v).size).join("|") + "#" + groups.size + "#" + pillPick;
    if (sig === pillSig) return;
    pillSig = sig;
    // 10-26 사장님: 「현위치 필터링 버튼 저렇게 나열하지 말고 현위치 누르면 목록이 펼쳐져서 스크롤해서 드롭다운으로 고르게」
    //   → page.pill.drop 이면 알약 대신 고르는칸 하나(단품관리 현위치). 거르는 길(pillPick)은 알약과 같다
    if (page.pill.drop) {
      let sel = pillsBox.querySelector("select.vp-fsel");
      if (!sel) {
        sel = pillsBox.appendChild(document.createElement("select"));
        sel.className = "vp-fsel";
        sel.setAttribute("aria-label", page.pill.label);
        sel.addEventListener("change", () => {
          pillPick = sel.value;
          for (const g of groups.values()) fillRow(g);
          apply();
        });
      }
      sel.replaceChildren(...[["", "전체", groups.size], ...vals.map((v) => [v, v, pillNames.get(v).size])]
        .map(([값, 글, 몇]) => new Option(`${글} (${몇.toLocaleString()})`, 값)));
      sel.value = pillPick;
      return;
    }
    pillsBox.replaceChildren();
    for (const [값, 글, 몇] of [["", "전체", groups.size], ...vals.map((v) => [v, v, pillNames.get(v).size])]) {
      const b = pillsBox.appendChild(document.createElement("button"));
      b.type = "button";
      b.className = "vp-fpill";
      b.setAttribute("aria-pressed", pillPick === 값 ? "true" : "false");
      b.append(글, Object.assign(document.createElement("small"), { textContent: 몇.toLocaleString() }));
      b.addEventListener("click", () => {
        pillPick = 값;
        for (const g of groups.values()) fillRow(g);
        apply();
      });
    }
  }

  // 표 줄 차례를 바꾼다 (테이블 줄에는 CSS order 가 안 먹어 실제로 옮긴다). 이미 그 차례면 안 건드린다.
  function reorder(keyOf) {
    const arr = [...groups.values()].sort((a, z) => keyOf(a) - keyOf(z));
    const cur = 목록표.tBodies;     // 11-17 — 묶음 하나 = <tbody> 하나
    let same = cur.length === arr.length;
    for (let i = 0; same && i < arr.length; i++) if (cur[i] !== arr[i].tr) same = false;
    if (!same) 목록표.append(...arr.map((g) => g.tr));
  }

  /* 검색어 = 빈칸으로 나눈 낱말, 줄의 검색 칸(page.search)을 이은 글에 낱말이 다 들어 있으면 맞음(대소문자 무시).
     10-28 [새 지시 CS단품검색] 상담 판 단품 검색(`VP단품검색`)도 이 둘을 그대로 쓴다. */
  const 검색낱말 = (글) => String(글 == null ? "" : 글).trim().toLowerCase().split(/\s+/).filter(Boolean);
  const 낱말맞나 = (words, row, searchIdx) => {
    const text = searchIdx.map((i) => row[i]).join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  };
  // 필터에 맞는 항목이 하나라도 있는 줄만 보여준다
  const apply = () => {
    if (!조회함 && !곁다리) return;
    renderPills();
    const words = 검색낱말(q.value);
    const searchIdx = page.search.map(col).filter((i) => i >= 0);
    const dateIdx = col("등록일");
    const picked = localSelects.filter((s) => s.value).map((s) => [col(s.dataset.col), s.value]);
    const matches = (row) => {
      if (!낱말맞나(words, row, searchIdx)) return false;
      if (!picked.every(([i, v]) => row[i] === v)) return false;
      if (pillPick && pillOf(row) !== pillPick) return false;
      if (!page.serverDates && from.value && row[dateIdx] < from.value) return false;
      if (!page.serverDates && to.value && row[dateIdx] > to.value) return false;
      return true;
    };

    // 첫 화면(검색어·필터 없음): 단계(stage)에 따라 많이 나간 순으로 보여준다 (전체보기는 모든 줄, 많이 나간 순서가 앞)
    if (page.top && top !== null && !words.length && !picked.length && !pillPick) {
      const ranked = (top || []).filter((name) => groups.has(name));
      const names = stage === 0 ? ranked.slice(0, 50)
        : stage === 1 ? ranked.filter((name) => shipped.has(name))
        : ranked;
      const rank = new Map(names.map((name, i) => [name, i]));
      const rankAll = new Map(ranked.map((name, i) => [name, i]));
      for (const g of groups.values()) g.tr.hidden = stage !== 2 && !rank.has(g.name);   // 11-19 같은 이름 다른 코드 묶음도 그 이름 차례로
      reorder((g) => (rankAll.has(g.name) ? rankAll.get(g.name) : ranked.length + g.i));
      줄거르개 = null;
      for (const g of groups.values()) if (!g.tr.hidden) 묶음그리기(g);
      note.textContent = !top ? "최근 3개월 많이 나간 순서를 불러오는 중…"
        : stage === 2 ? `전체 ${groups.size.toLocaleString()}개 · 최근 3개월 많이 나간 순서가 앞에 있습니다`
        : stage === 1 ? `최근 3개월 1개 이상 출고된 ${names.length.toLocaleString()}개 · 많이 나간 순`
        : `최근 3개월 많이 나간 순 ${names.length}개 · 검색하거나 필터를 고르면 전체에서 찾습니다`;
      more.hidden = !top;
      moreFold.hidden = stage === 0;
      moreNext.hidden = stage !== 0;
      moreAll.hidden = stage === 2;
      return;
    }
    more.hidden = true;

    let count = 0;
    줄거르개 = matches;
    for (const g of groups.values()) {
      const on = g.items.some(matches);
      g.tr.hidden = !on;
      if (on) { count++; 묶음그리기(g); }
    }
    reorder((g) => g.i);
    note.textContent = `${count.toLocaleString()}개` + (loading ? " · 불러오는 중…" : "");
  };

  // 목록 칸의 항목은 받아온 데이터에 실제로 있는 값으로 채운다
  function fillSelects(rows) {
    for (const sel of localSelects) {
      const i = col(sel.dataset.col);
      const have = new Set([...sel.options].map((o) => o.value));
      const values = [...new Set(rows.map((r) => r[i]).filter((v) => v && !have.has(v)))];
      for (const v of values) sel.add(new Option(v, v));
      const sorted = [...sel.options].slice(1).sort((a, b) => a.text.localeCompare(b.text, "ko"));
      for (const o of sorted) sel.add(o);
    }
  }

  // 거르개 알약에 쓸 값을 모은다 (이름마다 한 번만 센다)
  function noteRow(name, row) {
    if (!page.pill) return;
    const v = pillOf(row);
    if (!pillNames.has(v)) pillNames.set(v, new Set());
    pillNames.get(v).add(name);
  }

  function addRows(rows) {
    for (const row of rows) {
      const name = row[col(page.nameCol)];
      if (!row[col(page.codeCol)]?.trim()) continue;  // 합계 줄 (코드 없음)
      if (page.nameCol === "단품명" && unused(name) && !곁다리) continue;   // 곁다리는 목록을 안 그리니 (사용안함)도 이름표에 넣는다
      /* 11-19 사장님(그대로) 「엄연히 아래 단품코드의 제품이 있는데 왜 상단단품 이곳에 단품코드가 두개가 잡히냐」
         — 단품관리·재고조회(이름 칸 = 단품명, 곁다리 아님)는 **이름이 같아도 단품코드가 다르면 다른 묶음**(단추·양품·상세 따로).
         처음 나온 코드의 묶음 열쇠는 이름 그대로(순위·카탈로그 맞춤이 이름으로 찾음), 다른 코드는 「이름\u0001코드」. 같은 코드 여러 줄(창고별)은 전처럼 한 묶음. */
      const 코드열쇠 = codeKey(row[col(page.codeCol)]);
      const 코드로 = page.nameCol === "단품명" && !곁다리;
      let key = name;
      if (코드로 && groups.has(name) && groups.get(name).코드 !== 코드열쇠) key = name + "\u0001" + 코드열쇠;
      if (groups.has(key)) {
        const group = groups.get(key);
        group.items.push(row);
        labelGroup(name, group);
        noteRow(key, row);
        continue;
      }
      const b = document.createElement("button");
      b.type = "button";
      const tr = document.createElement("tbody");     // 11-17 — 이름 하나 = 묶음(<tbody>) 하나, 안의 줄은 `묶음그리기` 가
      tr.hidden = true;                               // apply 가 보일지 정한다(그 전엔 숨김 — 다 그리지 않게)
      tr.className = "vp-묶음";
      const group = { b, items: [row], name, 코드: 코드열쇠, tr, i: groups.size, 더러움: true };
      labelGroup(name, group);
      b.addEventListener("click", () => {
        /* ⚠⚠ 10-14 사장님: 「선택된버튼이 검게 변한후 다른선택시 해제되지않고
             모든 선택된버튼이 검은상태로 유지되는 현상 수정해줘」
           까닭 — 이름 단추를 담는 통이 **둘**이다. [전체보기] 는 `list`(.vp-goods-list) 하나지만,
           [현위치별 보기] 는 **현위치마다 제 통**을 만들고(10-21 에 그 보기는 없앴다 — 지금은 표 칸마다 통 하나)
           **같은 단추를 그리로 옮겨 담는다.** 그런데 여기서는 `list` 안에서만 `.on` 을 뗐다.
           그래서 현위치별 보기에서는 앞의 것이 안 풀려 누른 것이 **다 검게 쌓였다.**
           (재서 확인: 전체보기 1개 · 현위치별 보기 **3개**)
           → 통을 가리지 않고 **이름 단추 통 전부**에서 뗀다.
           ⚠ `.vp-place-head`(현위치 펼침)와 보기 탭도 `.on` 을 쓰지만 **그것들은 이 통 밖**이라
             건드리지 않는다 — 현위치를 여럿 펼쳐 두신 것은 그대로 남아야 한다. */
        root.querySelectorAll(".vp-goods-list button.on").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        show(name, heads, group.items);
      });
      목록표.appendChild(tr);
      groups.set(key, group);
      noteRow(key, row);
    }
  }

  /* ⚠⚠ 10-14 사장님 (상품관리를 짚으시고): 「상품관리 - 상품버튼의 명칭과 inghome 카탈로그
       작업자 프로그램의 inghome 스크랩된 모든 제품명을 비교하여 연결지을수 있는지 확인하고
       어느정도 연결점을 찾을 수 있다면 상세에 해당 상품의 페이지링크를 걸고
       이렇게 링크가 걸린 상품박스 한단에 붉은색 마킹해줘」
     사장님이 차례를 정해 주셨다 — **① 먼저 맞춰 보고 확인**, 그다음에 링크·붉은 줄.
     그런데 벤더피아 상품명은 **사장님 컴퓨터에만** 있다(클라우드에서는 벤더피아에 못 들어간다).
     그래서 **① 세기를 프로그램이 제 손으로** 한다 — 사장님 화면에 숫자만 적는다.
     ⚠ 아직 **링크도 붉은 줄도 걸지 않는다.** 숫자를 보고 정한다. */
  const ING깃 = "https://vivivic-cloud.github.io/vivivic-apps/inghome%EC%B9%B4%ED%83%88%EB%A1%9C%EA%B7%B8/data/";
  /* 맞은 것만 담는다 — 상품명 → { u(그 상품 페이지 주소), t(inghome 이름), 꼴("그대로"/"거의") }
     ⚠ 남의 회사 **그림은 안 가져온다.** 주소(링크)만 쓴다. */
  const ing맞은것 = new Map();
  /* 10-26 [새 지시 한번에] 곁다리는 이름을 조회 뒤에야 하나씩 찾아 더한다 — 맞춰보기 뒤에 더해진 이름도 주황 점이 붙게, 받은 목록(`ing표`)을 들고 그때그때 맞춘다(같은 잣대) */
  let ing표 = null;
  function ing한이름(n) {
    if (!ing표 || ing맞은것.has(n)) return ing맞은것.has(n);
    const a = 맞춤(n), b = 바짝(n);
    if (ing표.그대로줄.has(a)) ing맞은것.set(n, { ...ing표.그대로줄.get(a), 꼴: "그대로" });
    else if (ing표.줄인줄.has(b) && !ing표.줄인겹침.has(b)) ing맞은것.set(n, { ...ing표.줄인줄.get(b), 꼴: "거의" });
    return ing맞은것.has(n);
  }
  const 맞춤 = (t) => String(t || "").trim().toLowerCase();        // 이 집의 비교 방식
  const 바짝 = (t) => String(t || "").toLowerCase()
    .replace(/\([^)]*\)/g, " ")                                   // 괄호 꼬리말 (색상 따위)
    .replace(/[^0-9a-z가-힣]/g, "");                                // 빈칸·기호 다 지움
  async function ing맞춰보기() {
    if (page.nameCol !== "상품명") return;                         // 상품관리에서만
    const 적기 = (글, 나쁨) => { ingNote.hidden = false; ingNote.textContent = 글;
      ingNote.classList.toggle("vp-ing-bad", !!나쁨); };
    let 목록 = [];
    try {
      const 쪽들 = await Promise.all([0, 1, 2, 3].map((i) =>
        fetch(ING깃 + "p" + i + ".json", { cache: "no-store" }).then((r) => r.ok ? r.json() : [])));
      목록 = 쪽들.flat();
    } catch (e) { return 적기("inghome 목록을 못 받았습니다 — " + (e.message || "알 수 없음"), true); }
    if (!목록.length) return 적기("inghome 목록을 못 받았습니다 (빈 목록)", true);
    const 그대로 = new Set(목록.map((o) => 맞춤(o.t)).filter(Boolean));
    const 줄여서 = new Set(목록.map((o) => 바짝(o.t)).filter(Boolean));
    /* 어느 줄에 걸지 고를 수 있게 이름 → 줄 로 담아 둔다.
       ⚠ **바짝 줄이면 겹치는 이름이 있다**(쟀다: 684개 중 14개 이름이 32줄로 겹친다).
         겹치는 이름은 어디에 걸지 고를 수 없으니 **아예 안 건다.** 엉뚱한 데로 보내면 더 나쁘다. */
    const 그대로줄 = new Map(), 줄인줄 = new Map(), 줄인겹침 = new Set();
    for (const o of 목록) {
      const a = 맞춤(o.t), b = 바짝(o.t);
      if (a && !그대로줄.has(a)) 그대로줄.set(a, o);
      if (b) { if (줄인줄.has(b)) 줄인겹침.add(b); else 줄인줄.set(b, o); }
    }
    ing표 = { 그대로줄, 줄인줄, 줄인겹침 };
    const 이름들 = 곁다리 ? [...곁다리표.이름.keys()] : [...new Set([...groups.values()].map((g) => g.name))];
    let 딱 = 0, 거의 = 0;
    ing맞은것.clear();
    for (const n of 이름들) {
      const a = 맞춤(n), b = 바짝(n);
      if (그대로.has(a)) { 딱++; ing맞은것.set(n, { ...그대로줄.get(a), 꼴: "그대로" }); }
      else if (줄여서.has(b) && !줄인겹침.has(b)) { 거의++; ing맞은것.set(n, { ...줄인줄.get(b), 꼴: "거의" }); }
      else if (줄여서.has(b)) 거의++;                 // 겹쳐서 못 거는 것 — 세기는 센다
    }
    /* ③ 링크가 걸린 상품 단추 **한 단에 붉은색 마킹** (조혼가구 붉은 줄과 같은 색·같은 꼴) */
    if (곁다리) 곁다리다시칠하기();
    for (const g of groups.values()) { for (const x of [g.b, ...(g.외 || [])]) x.classList.toggle("vp-ing", ing맞은것.has(g.name)); fillRow(g); }   // 표의 「상품정보」 칸도 채운다
    if (panel.dataset.name) show(panel.dataset.name, ...panel._args);   // 열려 있으면 상세도 새로
    적기(`inghome 맞춰보기 — 우리 상품 ${이름들.length}개 · inghome ${목록.length}개 · `
       + `이름이 그대로 맞는 것 ${딱}개 · 거의 맞는 것 ${거의}개`
       + ` (합쳐 ${딱 + 거의}개, ${이름들.length ? Math.round((딱 + 거의) * 100 / 이름들.length) : 0}%)`
       + ` · 링크를 건 것 ${ing맞은것.size}개 — 그 이름 밑에 주황 점이 찍힙니다`);
  }

  /* 0.34.83 단품목록은 목록을 다 받으면 바로 한 번, 재고(양품수)를 받으면 한 번 더 올린다.
     ⚠ 0.34.82 는 「3개월 출고순 + 재고조회 전체(5~6번·약 7MB)」 가 끝날 때까지 기다렸다가 한 번만 올려서,
       그 전에 화면을 떠나면 아무것도 안 올라갔다(11-02 사장님 「연결된 단품 양품수가 안보이는데」 — 창고는 11:43 세 칸 그대로). */
  let 받은단품목록 = null;
  async function load() {
    if (!조회함 && !곁다리) return;                    // 조회 전에는 칸을 바꿔도 받지 않는다
    const id = ++loadId;
    groups.clear();
    pillNames.clear(); pillSig = "";
    for (const x of [...목록표.tBodies]) x.remove();
    panel.hidden = true;
    loading = true;
    note.textContent = "불러오는 중…";
    const serverValue = serverSel ? (serverSel.value || "전체") : "";
    const dates = page.serverDates ? { from: from.value || "2000-01-01", to: to.value } : { from: "2000-01-01" };
    const 단품목록 = !곁다리 && page === PAGES[단품길] ? [] : null;   // 단품관리 화면만 — 다 받으면 제품목록 창고에 올린다
    try {
      const got1 = await fetchList(page, 내길, serverValue, dates, (h, rows, got, total) => {
        heads = h;
        if (단품목록) 단품목록.push(...rows);
        fillSelects(rows);
        표틀세우기();
        addRows(rows);
        넓이맞추기(rows);
        apply();
        note.textContent = `목록 불러오는 중… ${got.toLocaleString()} / ${total.toLocaleString()}`;
      }, () => id === loadId, 곁다리 ? null : document);
      if (id !== loadId) return;
      loading = false;
      cached.textContent = got1.cachedAt
        ? `${new Date(got1.cachedAt).toTimeString().slice(0, 5)}에 받아 둔 목록 · 새로고침하면 새로 받습니다` : "";
      apply();
      /* 목록이 다 들어온 뒤에 한 번만 맞춰 본다 (상품관리에서만) */
      ing맞춰보기();
      if (단품목록) { 받은단품목록 = [heads, 단품목록]; 단품목록올리기(heads, 단품목록); }   // 기다리지 않는다 — 못 올려도 화면은 그대로
    } catch (err) {
      if (id === loadId) { loading = false; note.textContent = "불러오지 못했습니다. 다시 로그인한 뒤 시도해 주세요."; }
    }
  }

  // 벤더피아에서 거르는 칸은 원래 화면의 항목을 그대로 쓰고, 바꾸면 새로 받아온다
  if (serverSel) {
    /* ⚠ 곁다리로 돌 때는 이 화면(배송관리)에 `ddlStatus` 같은 칸이 **없다.**
       없으면 그냥 넘긴다 — 여기서 터지면 상품 단추가 아예 안 온다. */
    const src = 곁다리 ? null : document.getElementById(page.serverSelect[1]);   // 곁다리: 그 화면의 판매상태 칸을 안 따른다(전체)
    if (src) {
      for (const o of [...src.options].filter((o) => o.value !== "전체")) serverSel.add(new Option(o.text, o.value));
      serverSel.value = src.value === "전체" ? "" : src.value;
    }
    serverSel.addEventListener("change", (e) => { e.stopPropagation(); load(); });
  }
  if (page.serverDates) {
    for (const d of [from, to]) {
      d.addEventListener("input", (e) => e.stopPropagation());
      d.addEventListener("change", (e) => { e.stopPropagation(); load(); });
    }
  }
  const linkedFrom = decodeURIComponent((location.hash.match(/vp-q=([^&]*)/) || [])[1] || "");
  if (linkedFrom) {
    q.value = linkedFrom;
    from.value = "";
  }
  // 그 밖의 칸은 원래 화면의 처음 값(예: 판매상태 판매중)을 그대로 따른다
  const firstValues = new Map(localSelects.filter((s) => s.dataset.src).map((s) => {
    const src = document.getElementById(s.dataset.src);
    return [s, src?.options[src.selectedIndex]?.text];
  }));

  /* ── 단품등록 (11-07 [새 지시 단품등록]) ─────────────
     사장님이 이 지시로 허락한 **세 번째 쓰기** — 이 기능만. 단품관리 화면에서만 돈다(곁다리 아님).
     읽기: `goodsDetl.aspx`(고르는 값·처음 값) · `categoryPopup.aspx`(단품분류, `#oTree a[title]` = "코드|깊이") — 공용 줄.
     쓰기: **숨은 같은 출처 틀**에 진짜 `goodsDetl.aspx` 를 열어 그 쪽 JS 로 사람처럼 — 칸 채움 → `getReturnValue` 로 분류 → `btnExist`(중복체크)
       → 주거래 동그라미 → 가격 칸 → `btnSave`(`isFieldValid` 가 쪽 안에서 검사). `oGrid` 가 Infragistics 라 fetch 로 흉내 내지 않는다.
     확인: 저장 뒤 단품관리 목록을 코드로 조회(`하나찾기`). 저장 전에도 같은 조회 + 중복체크 — 두 번 눌러도, 새로고침 뒤 다시 눌러도 두 번 등록되지 않는다.
     ⚠ 틀 쪽 읽기는 공용 줄을 못 탄다 → 틀을 열기 전·저장 전 `VP원본쉼` 으로 뒤 요청을 세운다.

     11-07 [새 지시 단품분류 등록] **네 번째 쓰기: 단품분류 등록**(이 기능만) — 사장님(그대로) 「단품분류명이 무엇인가 이것도 등록해야 한다면 단품등록화면에서 등록할 수 있게 해줘」.
     단품분류 칸(`tbCategoryCd`)은 벤더피아에서 읽기전용 + 필수 — 없는 분류는 먼저 Master > 단품분류에 있어야 고를 수 있다.
     길(사람 길 그대로): 숨은 틀에 `category.aspx`(처음 고른 마디 = 맨 위 「분류」) → 쪽의 `fnCategoryDtl(btnInsert)` 가 만드는 주소를 `window.open` 에서 받아 같은 틀로
       → `categoryDtl.aspx` 칸 확인(소속 「분류」·차수 0) → `tbCategoryNm` → `btnSave`(UpdatePanel 비동기, 쪽 안 검사 없음) → `categoryPopup.aspx` 를 다시 읽어 확인. */
  if (!곁다리 && page === PAGES[단품길]) (() => {
    const 등록길 = "/System/Master/goodsDetl.aspx", 분류길 = "/System/Master/categoryPopup.aspx";
    const 분류관리길 = "/System/Master/category.aspx", 분류등록길 = "/System/Master/categoryDtl.aspx";
    const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms));
    const 말 = (m) => window.VP말?.("단품등록:" + m);
    const 칸표 = [
      { id: "분류", 글: "단품분류명", 필수: 1, 꼴: "분류" },
      { id: "tbGoodsCd", 글: "단품코드", 꼴: "코드" },
      { id: "ddlWarehouseNm", 글: "창고명", 필수: 1 },
      { id: "tbGoodsNm", 글: "단품명", 필수: 1 },
      { id: "tbThankUgoods", 글: "사은품" }, { id: "tbModelNo", 글: "바코드" },
      { id: "ddlBundleYn", 글: "합포장여부" }, { id: "tbPackUnit", 글: "포장단위", 필수: 1 }, { id: "ddlTaxYn", 글: "과세여부" },
      { id: "ddlDCo", 글: "배송사명" }, { id: "ddlStockType", 글: "재고유형" }, { id: "ddlOrderingType", 글: "재고유형" },
      { id: "ddlSalesStatus", 글: "판매상태" }, { id: "cbAddGoodsYn", 글: "추가단품여부" },
      { id: "ddlDCostGb", 글: "배송료구분" }, { id: "tbBoxQty", 글: "박스수량" }, { id: "tbCellNm", 글: "생산셀명" }, { id: "tbBoxCd", 글: "포장박스코드" },
      { id: "tbDeliveryCost", 글: "수도권 선불비" }, { id: "tbPostPayment", 글: "수도권 착불비" },
      { id: "tbDeliveryCost2", 글: "수도권외곽 선불비" }, { id: "tbPostPayment2", 글: "수도권외곽 착불비" },
      { id: "tbCountryDCost", 글: "지방 선불비" }, { id: "tbCountryPostPay", 글: "지방 착불비" },
      { id: "tbCountryDCost2", 글: "지방외곽 선불비" }, { id: "tbCountryPostPay2", 글: "지방외곽 착불비" },
      { id: "tbMemo", 글: "메모" },
    ];
    const 가격표 = [["salesPrice", "매장판매단가"], ["itemPrice", "자재원가"], ["itemCost", "비용"], ["purchaseAmt", "매입단가"]];

    const 단추 = document.createElement("button");
    단추.type = "button"; 단추.className = "vp-등록단추"; 단추.textContent = "단품등록";
    filters.before(단추);
    const 쪽 = document.createElement("div");
    쪽.className = "vp-goods vp-등록쪽"; 쪽.hidden = true;
    쪽.innerHTML = `
      <button type="button" class="vp-등록뒤">← 단품관리</button>
      <h1>단품등록</h1>
      <div class="vp-등록몸">
        <div class="vp-등록왼">
          <div class="vp-등록칸들"><div class="vp-note">불러오는 중…</div></div>
          <h2 class="vp-등록제목">가격정보</h2>
          <div class="vp-등록칸들 vp-등록가격"></div>
          <div class="vp-등록줄"><button type="button" class="vp-등록저장" disabled>저장</button><span class="vp-등록결과" role="status"></span></div>
        </div>
        <div class="vp-등록참고">
          <h2 class="vp-등록제목">단품코드 참고</h2>
          <input class="vp-등록찾기" placeholder="상품명, 단품명, 단품코드, 바코드, 단품분류, 매입처명…" aria-label="단품코드 참고 검색">
          <div class="vp-등록찾은수"></div>
          <div class="vp-등록찾은것"></div>
        </div>
      </div>`;
    root.appendChild(쪽);
    /* 11-07 [새 지시 단품분류 등록] 벤더피아 단품분류등록 창의 칸 그대로(소속분류는 읽기전용, 지금 분류 8개가 다 맨 위 「분류」 아래) */
    const 분류창 = document.createElement("div");
    분류창.className = "vp-modal vp-분류창"; 분류창.hidden = true;
    분류창.innerHTML = `
      <div class="vp-modal-card">
        <div class="vp-goods-panel-head"><strong>단품분류 등록</strong><button type="button" aria-label="닫기">×</button></div>
        <div class="vp-modal-body">
          <div class="vp-note">단품을 묶는 갈래입니다. 저장하면 벤더피아 단품분류에 바로 등록되고 이 단품의 단품분류로 골라집니다. 이름을 확인하고 저장해 주세요.</div>
          <label class="vp-등록칸"><span>소속분류</span><input value="분류" readonly></label>
          <label class="vp-등록칸"><span>분류명<b>*</b></span><input data-분류이름 autocomplete="off"></label>
          <div class="vp-등록줄"><button type="button" class="vp-등록저장 vp-분류저장">저장</button><span class="vp-등록결과 vp-분류결과" role="status"></span></div>
        </div>
      </div>`;
    root.append(panel, modal, 분류창);   // 11-07 목록 쪽을 숨겨도 등록 쪽 단품 단추의 상세가 뜨게
    window.VP팝업?.(분류창.querySelector(".vp-modal-card"), { 머리: 분류창.querySelector(".vp-goods-panel-head"), 몸: 분류창.querySelector(".vp-modal-body") });
    const 목록쪽 = root.querySelector(".vp-goods");
    const 칸통 = 쪽.querySelector(".vp-등록칸들"), 가격통 = 쪽.querySelector(".vp-등록가격");
    const 저장단추 = 쪽.querySelector(".vp-등록저장"), 결과칸 = 쪽.querySelector(".vp-등록결과");
    const 찾기칸 = 쪽.querySelector(".vp-등록찾기"), 찾은수 = 쪽.querySelector(".vp-등록찾은수"), 찾은것 = 쪽.querySelector(".vp-등록찾은것");

    const 보이기 = (등록) => { 목록쪽.hidden = 등록; 쪽.hidden = !등록; window.scrollTo?.(0, 0); };
    단추.addEventListener("click", () => { 보이기(true); 칸세우기(); });
    쪽.querySelector(".vp-등록뒤").addEventListener("click", () => 보이기(false));

    const 결과 = (글, 종류) => { 결과칸.textContent = 글; 결과칸.dataset.종류 = 종류 || ""; };
    const 칸 = (id) => 쪽.querySelector(`[data-칸="${id}"]`);
    let 세움 = null, 확인된코드 = "", 보내는중 = false;
    const 등록한코드 = new Set();
    const 지금코드 = () => (칸("tbGoodsCd")?.value || "").trim();
    const 저장가림 = () => { 저장단추.disabled = 보내는중 || !칸("tbGoodsCd") || 등록한코드.has(codeKey(지금코드())); };

    async function 쪽받기(주소) {
      const res = await VP_DATA.받기(주소, { credentials: "include", cache: "no-store" }, "사람");
      if (!res.ok) throw new Error("HTTP " + res.status);
      const d = new DOMParser().parseFromString(await res.text(), "text/html");
      if (d.querySelector("input[type=password]")) throw new Error("로그인 필요");
      return d;
    }
    const 분류뽑기 = (분류쪽) => [...분류쪽.querySelectorAll("#oTree a[title]")].map((a) => ({ 코드: a.getAttribute("title").split("|")[0], 이름: a.textContent.trim() })).filter((x) => x.코드 && x.이름);
    function 칸세우기() {
      if (세움) return 세움;
      세움 = (async () => {
        const [d, 분류쪽] = await Promise.all([쪽받기(등록길), 쪽받기(분류길)]);
        const 없음 = 칸표.filter((x) => x.꼴 !== "분류" && !d.getElementById(x.id)).map((x) => x.id);
        if (없음.length || !d.getElementById("btnSave") || !d.getElementById("btnExist")) throw new Error("등록 쪽 모양이 다름 " + 없음.join(","));
        const 분류들 = 분류뽑기(분류쪽);
        if (!분류들.length) throw new Error("단품분류 목록을 못 읽음");
        const 틀칸 = (x) => {
          const 줄 = document.createElement("label");
          줄.className = "vp-등록칸" + (x.id === "tbMemo" ? " vp-등록넓음" : "");
          const 이름 = 줄.appendChild(document.createElement("span"));
          이름.textContent = x.글;
          if (x.필수) { const 별 = 이름.appendChild(document.createElement("b")); 별.textContent = "*"; }
          return 줄;
        };
        칸통.replaceChildren();
        for (const x of 칸표) {
          const 줄 = 칸통.appendChild(틀칸(x));
          const 원본 = d.getElementById(x.id);
          let 입력;
          if (x.꼴 === "분류") {
            입력 = document.createElement("select");
            입력.add(new Option("선택하세요", ""));
            for (const c of 분류들) 입력.add(new Option(c.이름, c.코드));
          } else if (원본.tagName === "SELECT") {
            입력 = document.createElement("select");
            for (const o of 원본.options) 입력.add(new Option(o.text, o.value));
            입력.value = 원본.value;
          } else if (원본.type === "checkbox") {
            입력 = document.createElement("input"); 입력.type = "checkbox"; 입력.checked = 원본.checked;
          } else {
            입력 = document.createElement(원본.tagName === "TEXTAREA" ? "textarea" : "input");
            입력.value = 원본.value || "";
            if (원본.maxLength > 0) 입력.maxLength = 원본.maxLength;
          }
          입력.dataset.칸 = x.id;
          if (x.꼴 === "코드") {
            const 묶음 = 줄.appendChild(document.createElement("span"));
            묶음.className = "vp-등록코드";
            묶음.appendChild(입력);
            const 검사 = 묶음.appendChild(document.createElement("button"));
            검사.type = "button"; 검사.className = "vp-등록중복"; 검사.textContent = "중복체크";
            검사.addEventListener("click", (e) => { e.preventDefault(); 중복체크(검사); });
            입력.addEventListener("input", () => { 확인된코드 = ""; 결과(""); 저장가림(); });
          } else if (x.꼴 === "분류") {
            const 묶음 = 줄.appendChild(document.createElement("span"));
            묶음.className = "vp-등록코드";
            묶음.appendChild(입력);
            const 등록 = 묶음.appendChild(document.createElement("button"));
            등록.type = "button"; 등록.className = "vp-분류등록단추"; 등록.textContent = "분류 등록";
            등록.addEventListener("click", (e) => { e.preventDefault(); 분류창열기(); });
          } else 줄.appendChild(입력);
        }
        /* 매입처·시작일·종료일 = 벤더피아가 채워 둔 값 그대로(첫 판 — 임시). 줄은 1줄, 주거래여부는 그 줄 */
        가격통.replaceChildren();
        for (const [키, 글] of 가격표) {
          const 줄 = 가격통.appendChild(틀칸({ 글 }));
          const 입력 = 줄.appendChild(document.createElement("input"));
          입력.inputMode = "numeric"; 입력.dataset.가격 = 키;
        }
        const 안내 = 가격통.appendChild(document.createElement("div"));
        안내.className = "vp-note vp-등록넓음";
        안내.textContent = "매입처·시작일·종료일은 벤더피아 처음 값 그대로 한 줄로 등록되고, 주거래여부는 그 줄에 표시됩니다.";
        저장가림();
      })();
      세움.catch((e) => { 세움 = null; 칸통.replaceChildren(); 결과("실패 (" + e.message + ")", "실패"); 말("칸세우기 실패 " + e.message); });
      return 세움;
    }

    /* ── 숨은 틀 (search.js 고객주문변경과 같은 꼴 — sandbox 에 allow-modals 없음 → 벤더피아 alert 가 화면에 안 뜸) ── */
    const 틀로드 = (틀, ms) => new Promise((됨, 안됨) => {
      const 끝 = setTimeout(() => { 틀.removeEventListener("load", f); 안됨(new Error("시간 넘김")); }, ms);
      const f = () => { clearTimeout(끝); 됨(); };
      틀.addEventListener("load", f, { once: true });
    });
    async function 틀열기(길 = 등록길) {
      const 틀 = document.createElement("iframe");
      틀.setAttribute("sandbox", "allow-same-origin allow-scripts allow-forms");
      틀.setAttribute("aria-hidden", "true");
      틀.tabIndex = -1;
      틀.style.cssText = "position:fixed;left:-12000px;top:0;width:1280px;height:900px;border:0;visibility:hidden;pointer-events:none";
      window.VP원본쉼?.();
      const 열림 = 틀로드(틀, 60000);
      틀.src = new URL(길, location.href).href;
      document.body.appendChild(틀);
      try {
        await 열림;
        const w = 틀.contentWindow, d = 틀.contentDocument;
        if (!d || d.querySelector("input[type=password]")) throw new Error("로그인 필요");
        if (길 === 등록길 && (typeof w.isFieldValid !== "function" || !d.getElementById("btnSave") || !d.getElementById("btnExist"))) throw new Error("등록 쪽 모양이 다름");
        const 알림들 = [];
        w.alert = (m) => { 알림들.push(String(m)); };
        w.confirm = (m) => { 알림들.push(String(m)); return false; };
        return { 틀, w, d, 알림들 };
      } catch (e) { 틀.remove(); throw e; }
    }
    /* 쪽의 「중복체크」 그대로 — 벤더피아가 `bGoodCdChecked` 를 true 로 해야만 저장이 된다 */
    async function 틀중복체크({ d, 알림들 }, 코드) {
      d.getElementById("tbGoodsCd").value = 코드;
      알림들.length = 0;
      d.getElementById("btnExist").click();
      const 표식 = () => (d.getElementById("bGoodCdChecked") || {}).value === "true";
      for (let i = 0; i < 100 && !표식() && !알림들.length; i++) await 쉼(150);
      return { 됨: 표식(), 글: 알림들[0] || "" };
    }
    async function 목록에있나(코드) {
      const 답 = await VP_DATA.하나찾기(page, 내길, 서버값(), { code: 코드 });
      return !!(답 && 답.rows.length);
    }
    async function 중복체크(검사) {
      const 코드 = 지금코드();
      if (!코드) return 결과("단품코드가 입력되지 않았습니다.", "실패");
      검사.disabled = true; 결과("중복체크 중…");
      let 틀;
      try {
        const 열림 = await 틀열기(); 틀 = 열림.틀;
        const 답 = await 틀중복체크(열림, 코드);
        말("중복체크 " + 코드 + " " + (답.됨 ? "가능" : "안됨") + " " + 답.글);
        if (지금코드() !== 코드) return;
        확인된코드 = 답.됨 ? 코드 : "";
        결과(답.글 || (답.됨 ? "사용가능한 단품코드 입니다." : "중복체크 응답 없음"), 답.됨 ? "됨" : "실패");
      } catch (e) { 결과("실패 (" + e.message + ")", "실패"); }
      finally { 틀?.remove(); 검사.disabled = false; }
    }

    function 값모으기() {
      const 값 = { 칸: {}, 가격: {} };
      for (const x of 칸표) {
        if (x.꼴 === "분류") continue;
        const e = 칸(x.id);
        값.칸[x.id] = e.type === "checkbox" ? e.checked : e.value;
      }
      const 분류 = 칸("분류");
      값.분류코드 = 분류.value; 값.분류이름 = 분류.value ? 분류.options[분류.selectedIndex].text : "";
      for (const e of 쪽.querySelectorAll("[data-가격]")) { const v = e.value.replace(/[,\s]/g, ""); if (v) 값.가격[e.dataset.가격] = v; }
      값.코드 = String(값.칸.tbGoodsCd).trim();
      return 값;
    }
    /* 벤더피아 `isFieldValid` 와 같은 차례·같은 글 — 숨은 틀을 열기 전에 알려 준다(틀에서 쪽이 한 번 더 검사한다) */
    function 빈칸검사(값) {
      if (!값.분류코드) return ["분류", "단품분류를 선택해주세요."];
      if (!값.코드) return ["tbGoodsCd", "단품코드를 선택해주세요."];
      if (확인된코드 !== 지금코드()) return ["tbGoodsCd", "단품코드 중복여부를 체크해주세요."];
      if (!String(값.칸.tbGoodsNm).trim()) return ["tbGoodsNm", "단품명을 선택해주세요."];
      if (String(값.칸.ddlWarehouseNm).trim() === "선택하세요") return ["ddlWarehouseNm", "창고를 선택해주세요."];
      if (!String(값.칸.tbPackUnit).trim()) return ["tbPackUnit", "포장단위을 입력해주세요."];
      for (const [키, 글] of 가격표) if (값.가격[키] && !/^\d+(\.\d+)?$/.test(값.가격[키])) return [null, 글 + "에는 숫자만 넣어 주세요."];
      return null;
    }
    const 알림뽑기 = (t) => [...t.matchAll(/alert\(\s*['"]([^'"]{1,120})['"]/g)].map((m) => m[1]);
    async function 단품등록올리기(값) {
      const 탈 = (m, 보냄 = false) => Object.assign(new Error(m), { 보냄 });
      /* ① 저장 전 — 목록에 이미 있으면 보내지 않는다(앞서 응답을 못 받은 등록이 들어가 있을 수 있다) */
      if (await 목록에있나(값.코드)) throw 탈("① 단품관리 목록에 이미 있는 단품코드입니다");
      const 열림 = await 틀열기();
      const { 틀, w, d, 알림들 } = 열림;
      try {
        /* ② 칸 — 숨김·읽기전용 분류 칸은 팝업이 돌아올 때처럼 `getReturnValue` */
        for (const [id, v] of Object.entries(값.칸)) {
          const e = d.getElementById(id);
          if (!e) throw 탈("② 칸 없음 " + id);
          if (e.type === "checkbox") { if (e.checked !== v) e.click(); } else e.value = v;
          e.dispatchEvent(new w.Event("change", { bubbles: true }));
        }
        w.getReturnValue({ categoryCd: 값.분류코드, categoryNm: 값.분류이름 });
        if ((d.getElementById("tbCategoryCd") || {}).value !== 값.분류코드) throw 탈("② 단품분류가 안 들어감");
        /* ③ 중복체크 — 쪽의 것을 그대로 */
        const 중복 = await 틀중복체크(열림, 값.코드);
        말("중복체크 " + (중복.됨 ? "가능" : "안됨") + " " + 중복.글);
        if (!중복.됨) throw 탈("③ " + (중복.글 || "중복체크 응답 없음"));
        /* ④ 가격정보 첫 줄 — 주거래 동그라미, 가격 칸 */
        const 표 = w.$find && w.$find("oGrid");
        if (!표 || !표.get_rows().get_length()) throw 탈("④ 가격정보 표(oGrid)가 없음");
        const 줄 = 표.get_rows().get_row(0);
        const 동그라미 = 줄.get_cellByColumnKey("majorBizYn").get_element().querySelector("input[type=radio]");
        if (!동그라미) throw 탈("④ 주거래여부 칸 없음");
        for (const t of ["mousedown", "mouseup", "click"]) 동그라미.dispatchEvent(new w.MouseEvent(t, { bubbles: true, cancelable: true, view: w, button: 0 }));
        await 쉼(200);
        if (!동그라미.checked) throw 탈("④ 주거래여부가 안 눌림");
        for (const [키, v] of Object.entries(값.가격)) {
          const c = 줄.get_cellByColumnKey(키);
          c.set_value(Number(v));
          if (Number(c.get_value()) !== Number(v)) throw 탈("④ 가격 칸이 안 들어감(" + 키 + ")");
        }
        /* ⑤ 「저장」 — 쪽의 `isFieldValid` 가 멈추면 쪽이 안 넘어간다(= 저장 안 보냄) */
        const 늘있는알림 = new Set(알림뽑기(d.documentElement.outerHTML));
        let 떠남 = false;
        d.forms[0].addEventListener("submit", () => { 떠남 = true; });
        w.addEventListener("pagehide", () => { 떠남 = true; });
        w.addEventListener("beforeunload", () => { 떠남 = true; });
        알림들.length = 0;
        window.VP원본쉼?.();
        const 저장됨 = 틀로드(틀, 120000);
        말("저장 누름 " + 값.코드);
        d.getElementById("btnSave").click();
        for (let i = 0; i < 20 && !떠남; i++) await 쉼(100);
        if (!떠남) { 저장됨.catch(() => {}); throw 탈("⑤ 저장 안 됨 — " + (알림들[0] ? "벤더피아 알림 「" + 알림들[0] + "」" : "저장 단추가 안 먹음")); }
        try { await 저장됨; } catch (e) { throw 탈("⑤ 저장 응답 못 받음 — 단품관리에서 확인", true); }
        const 뒤 = 틀.contentDocument;
        const 응답알림 = 뒤 ? 알림뽑기(뒤.documentElement.outerHTML).filter((a) => !늘있는알림.has(a)) : [];
        말("저장 뒤 " + String(틀.contentWindow?.location?.pathname || "") + " 알림" + JSON.stringify(응답알림).slice(0, 120));
        /* ⑥ 진짜 들어갔나 — 단품관리 목록 조회 */
        let 있음 = null;
        for (let i = 0; i < 2 && !있음; i++) {
          if (i) await 쉼(1500);
          try { 있음 = await 목록에있나(값.코드); } catch (e) { 있음 = null; }
        }
        말("목록확인 " + (있음 === null ? "못봄" : 있음 ? "있음" : "없음"));
        if (있음) return;
        throw 탈("⑥ 단품관리 목록에 " + (있음 === null ? "확인 못 함" : "없음") + (응답알림[0] ? " — 벤더피아 알림 「" + 응답알림[0] + "」" : ""), true);
      } finally { 틀.remove(); }
    }
    저장단추.addEventListener("click", async () => {
      if (보내는중) return;
      const 값 = 값모으기();
      const 빈칸 = 빈칸검사(값);
      if (빈칸) { 결과(빈칸[1], "실패"); if (빈칸[0]) 칸(빈칸[0])?.focus(); return; }
      보내는중 = true; 저장가림(); 결과("등록 중…");
      try {
        await 단품등록올리기(값);
        등록한코드.add(codeKey(값.코드));
        결과("등록됨 — " + 값.코드 + " (단품관리 목록은 새로고침하면 나옵니다)", "됨");
      } catch (e) {
        말("실패 " + e.message);
        결과("실패 (" + e.message + ")", "실패");
      } finally { 보내는중 = false; 저장가림(); }
    });

    /* ── 단품분류 등록 (11-07 [새 지시 단품분류 등록], 쓰기 예외 네 번째 — 머리 글 참고) ──
       응답을 못 받았어도 다시 누르면 ① 에서 이름을 찾아 두 번 등록되지 않는다(이름 맞춤은 앞뒤 빈칸·대소문자 무시, 벤더피아 쪽 규칙은 못 잼). */
    const 분류이름칸 = 분류창.querySelector("[data-분류이름]"), 분류저장 = 분류창.querySelector(".vp-분류저장"), 분류결과칸 = 분류창.querySelector(".vp-분류결과");
    const 분류결과 = (글, 종류) => { 분류결과칸.textContent = 글; 분류결과칸.dataset.종류 = 종류 || ""; };
    const 이름키 = (t) => String(t || "").trim().toLowerCase();
    const 분류찾기 = async (이름) => 분류뽑기(await 쪽받기(분류길)).find((x) => 이름키(x.이름) === 이름키(이름));
    let 분류보내는중 = false;
    function 분류창열기() { 분류이름칸.value = ""; 분류결과(""); 분류창.hidden = false; 분류이름칸.focus(); }
    const 분류닫기 = () => { if (!분류보내는중) 분류창.hidden = true; };
    분류창.querySelector(".vp-goods-panel-head button").addEventListener("click", 분류닫기);
    분류창.addEventListener("click", (e) => { if (e.target === 분류창) 분류닫기(); });
    async function 분류등록올리기(이름) {
      const 탈 = (m) => new Error(m);
      /* ① 저장 전 — 이미 있으면 보내지 않고 그것을 고른다 */
      const 있던 = await 분류찾기(이름);
      if (있던) return { ...있던, 있던것: true };
      /* ② 쪽의 「등록」 이 여는 주소를 그대로 받아 같은 틀로 */
      const { 틀, w, d } = await 틀열기(분류관리길);
      try {
        if (typeof w.fnCategoryDtl !== "function" || !d.getElementById("btnInsert")) throw 탈("② 단품분류 화면 모양이 다름");
        let 주소 = "";
        const 기준 = w.location.href;
        w.open = (u) => { 주소 = String(u); return { focus() {} }; };
        w.fnCategoryDtl(d.getElementById("btnInsert"));
        if (!주소 || new URL(주소, 기준).pathname !== 분류등록길) throw 탈("② 등록 창 주소를 못 받음");
        window.VP원본쉼?.();
        const 열림 = 틀로드(틀, 60000);
        틀.src = new URL(주소, 기준).href;
        await 열림;
        const w2 = 틀.contentWindow, d2 = 틀.contentDocument;
        if (!d2 || d2.querySelector("input[type=password]")) throw 탈("② 로그인 필요");
        const 이름칸 = d2.getElementById("tbCategoryNm"), 저장 = d2.getElementById("btnSave");
        const 값 = (id) => (d2.getElementById(id) || {}).value;
        if (!이름칸 || !저장 || 값("ctl00_Contents_tbPreCategoryNm") !== "분류" || 값("tbDepth") !== "0" || 값("ctl00_Contents_hdCategoryCD")) throw 탈("② 분류 등록 창 모양이 다름");
        const 알림들 = [];
        w2.alert = (m) => { 알림들.push(String(m)); };
        w2.confirm = (m) => { 알림들.push(String(m)); return false; };
        이름칸.value = 이름;
        /* ③ 「저장」 — UpdatePanel 비동기(틀이 안 넘어갈 수 있다). 비동기 끝 또는 틀 새로 읽힘, 먼저 온 것 */
        const 늘있는알림 = new Set(알림뽑기(d2.documentElement.outerHTML));
        const 판 = w2.Sys?.WebForms?.PageRequestManager?.getInstance?.();
        let 떠남 = false;
        d2.forms[0].addEventListener("submit", () => { 떠남 = true; });
        w2.addEventListener("pagehide", () => { 떠남 = true; });
        판?.add_beginRequest?.(() => { 떠남 = true; });
        const 끝남 = new Promise((됨) => {
          const 시계 = setTimeout(() => 됨("시간 넘김"), 120000);
          const 끝 = (답) => { clearTimeout(시계); 됨(답); };
          틀.addEventListener("load", () => 끝("새로 읽힘"), { once: true });
          판?.add_endRequest?.((_, a) => { const 오류 = a?.get_error?.(); if (오류) a.set_errorHandled?.(true); 끝(오류 ? "오류" : "응답"); });
        });
        window.VP원본쉼?.();
        말("분류 저장 누름 " + 이름);
        저장.click();
        for (let i = 0; i < 20 && !떠남; i++) await 쉼(100);
        if (!떠남) throw 탈("③ 저장 안 됨 — " + (알림들[0] ? "벤더피아 알림 「" + 알림들[0] + "」" : "저장 단추가 안 먹음"));
        const 끝 = await 끝남;
        const 뒤 = 틀.contentDocument;
        const 알림 = 알림들[0] || (뒤 ? 알림뽑기(뒤.documentElement.outerHTML).filter((a) => !늘있는알림.has(a))[0] : "");
        말("분류 저장 뒤 " + 끝 + " 알림 " + String(알림 || "").slice(0, 120));
        /* ④ 진짜 들어갔나 — 단품 등록 쪽이 고르는 그 분류 목록을 다시 읽는다 */
        let 찾음 = null, 봄 = false;
        for (let i = 0; i < 3 && !찾음; i++) {
          if (i) await 쉼(1500);
          try { 찾음 = await 분류찾기(이름); 봄 = true; } catch (e) { 말("분류 확인 못 읽음 " + e.message); }
        }
        말("분류 목록확인 " + (찾음 ? "있음" : 봄 ? "없음" : "못봄"));
        if (찾음) return 찾음;
        throw 탈("④ 단품분류 목록에 " + (봄 ? "없음" : "확인 못 함") + (알림 ? " — 벤더피아 알림 「" + 알림 + "」" : ""));
      } finally { 틀.remove(); }
    }
    async function 분류저장누름() {
      if (분류보내는중) return;
      if (보내는중) return 분류결과("단품 저장이 끝난 뒤 눌러 주세요.", "실패");
      const 이름 = 분류이름칸.value.trim();
      if (!이름) { 분류결과("분류명을 입력해주세요.", "실패"); 분류이름칸.focus(); return; }
      분류보내는중 = 보내는중 = true; 분류저장.disabled = true; 저장가림(); 분류결과("등록 중…");
      try {
        const 답 = await 분류등록올리기(이름);
        const 고름 = 칸("분류");
        if (![...고름.options].some((o) => o.value === 답.코드)) 고름.add(new Option(답.이름, 답.코드));
        고름.value = 답.코드;
        분류보내는중 = false; 분류닫기();
        결과((답.있던것 ? "이미 있는 단품분류 — 「" : "단품분류 등록됨 — 「") + 답.이름 + "」 골랐습니다", "됨");
      } catch (e) {
        말("분류 실패 " + e.message);
        분류결과("실패 (" + e.message + ")", "실패");
      } finally { 분류보내는중 = 보내는중 = false; 분류저장.disabled = false; 저장가림(); }
    }
    분류저장.addEventListener("click", 분류저장누름);
    분류이름칸.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); 분류저장누름(); } });

    /* ── 단품코드 참고 검색 — 단품관리 검색과 같은 함수(`검색낱말`·`낱말맞나`·`page.search`) + 상품명(상품관리 목록의 단품 연결) ── */
    let 찾는번호 = 0, 찾기시계 = 0, 기다림 = 0;
    async function 단품줄들() {
      while (loading) await 쉼(200);
      if (받은단품목록) return { heads: 받은단품목록[0], rows: 받은단품목록[1] };
      const 받음 = { heads: [], rows: [] };
      await fetchList(page, 내길, "", { from: "2000-01-01" }, (h, rows) => { 받음.heads = h; 받음.rows.push(...rows); });
      받은단품목록 = [받음.heads, 받음.rows];
      return 받음;
    }
    const 상품글 = (코드) => {
      const 줄들 = linked?.byCode.get(코드), ni = linked ? linked.heads.indexOf("상품명") : -1;
      return 줄들 && ni >= 0 ? [...new Set(줄들.map((r) => String(r[ni] || "").trim()).filter(Boolean))] : [];
    };
    async function 참고찾기() {
      const 번호 = ++찾는번호, words = 검색낱말(찾기칸.value);
      if (!words.length) { 찾은수.textContent = ""; 찾은것.replaceChildren(); return; }
      찾은수.textContent = "찾는 중…";
      let 목록;
      try { 목록 = await 단품줄들(); } catch (e) { if (번호 === 찾는번호) 찾은수.textContent = "목록을 못 받았습니다"; return; }
      if (번호 !== 찾는번호) return;
      const { heads: h, rows } = 목록;
      const searchIdx = page.search.map((n) => h.indexOf(n)).filter((i) => i >= 0);
      const ni = h.indexOf(page.nameCol), ci = h.indexOf(page.codeCol), si = h.indexOf("판매상태"), gi = h.indexOf("단품분류");
      const 답 = new Map();
      for (const row of rows) {
        const 코드 = String(row[ci] || "").trim(), 키 = codeKey(코드);
        if (!코드 || 답.has(키)) continue;
        const 상품들 = 상품글(키);
        if (!낱말맞나(words, [...row, 상품들.join(" ")], [...searchIdx, row.length])) continue;
        답.set(키, { 코드, 이름: String(row[ni] || "").trim(), 분류: gi >= 0 ? String(row[gi] || "").trim() : "", 상태: si >= 0 ? String(row[si] || "").trim() : "", 상품들 });
      }
      const 다 = [...답.values()].sort((a, b) => (a.상태 !== "판매중") - (b.상태 !== "판매중") || a.코드.localeCompare(b.코드, "ko", { numeric: true }));
      찾은수.textContent = 다.length.toLocaleString() + "개" + (다.length > 300 ? " · 앞 300개만 보입니다" : "") + (linked ? "" : " · 상품명 연결을 받는 중");
      /* 11-17 [새 지시 모든표 양식] 사장님(그대로): 「벤더피아 연동에 나타나는 모든 표데이터 양식을 현재의 배송관리 상품관리등 셀가로변경, 가로스크롤하단유지 단품명버튼 열바뀜 등으로 나타나게 변경해 주세요」
         → 줄 목록이던 참고를 배송관리와 같은 `table.vp-촘촘` + 공용 `VP표`(열 끌기·넓이 기억 `vp열넓이:단품등록참고`·화면 아래 밀대)로.
         칸 = 전에 줄에 보이던 차례 그대로(단품코드 복사 단추 · 단품명 단품 단추 · 단품분류 · 판매상태 · 상품명). 「임시」: 상품명은 전처럼 「첫 상품 외 n」. */
      const 참고머리 = ["단품코드", "단품명", "단품분류", "판매상태", "상품명"];
      const 표 = document.createElement("table");
      표.className = "vp-촘촘 vp-등록참고표";
      const 머리줄 = 표.createTHead().insertRow();
      참고머리.forEach((h, i) => { const th = 머리줄.appendChild(document.createElement("th")); th.textContent = h; if (!i) th.className = "vp-first"; });
      const 몸 = 표.createTBody();
      const 줄값들 = [];
      for (const x of 다.slice(0, 300)) {
        const 상품 = x.상품들[0] ? x.상품들[0] + (x.상품들.length > 1 ? " 외 " + (x.상품들.length - 1) : "") : "";
        줄값들.push([x.코드, x.이름, x.분류, x.상태, 상품]);
        const tr = 몸.insertRow();
        const 코드칸 = tr.insertCell(); 코드칸.className = "vp-first";
        const 복사 = 코드칸.appendChild(document.createElement("button"));
        복사.type = "button"; 복사.className = "vp-등록복사"; 복사.textContent = x.코드; 복사.title = "누르면 복사됩니다";
        복사.addEventListener("click", () => 코드복사(복사, x.코드));
        const 이름칸 = tr.insertCell(); 이름칸.className = "vp-상품칸 vp-단품칸";
        const 통 = 이름칸.appendChild(document.createElement("div")); 통.className = "vp-goods-list";
        chip(통, x.이름, [x.코드], () => 단품열기(x.코드, x.이름), stockByCode?.get(codeKey(x.코드)), true);
        for (const 글 of [x.분류, x.상태, 상품]) { const td = tr.insertCell(); td.textContent = 글; if (글) td.title = 글; }
      }
      찾은것.classList.add("vp-표통");
      찾은것.replaceChildren(표);
      const 판 = window.VP표 ? window.VP표.넓이틀(표, 참고머리, "vp열넓이:단품등록참고") : null;
      if (판) 판.맞춤(줄값들, (i) => (i === 0 ? { 더함: 8 + 16 } : i === 1 ? { 끝: 280, 더함: 8 + 110, 굵게: true } : {}));
      /* 상품명 연결이 늦게 오면 한 번 더 찾는다 */
      if (!linked && !기다림) 기다림 = setInterval(() => { if (linked) { clearInterval(기다림); 기다림 = 0; 참고찾기(); } }, 1000);
    }
    async function 코드복사(복사, 코드) {
      try { await navigator.clipboard.writeText(코드); }
      catch (e) {
        const t = document.createElement("textarea"); t.value = 코드; 쪽.appendChild(t); t.select();
        try { document.execCommand("copy"); } catch (x) {}
        t.remove();
      }
      복사.textContent = "복사됨";
      setTimeout(() => { 복사.textContent = 코드; }, 900);
    }
    찾기칸.addEventListener("input", () => { clearTimeout(찾기시계); 찾기시계 = setTimeout(참고찾기, 250); });
  })();

  filters.addEventListener("input", apply);
  filters.addEventListener("change", apply);
  /* 12-26 [새 지시 조회 전 안 부름] 사장님(그대로): 「조회전까지는 자료를 불러오지마,, 그외 벤더피아 연동에이연결점등의 이유없이 자료를 조회전에 불러오는 곳이 있다면 막아줘」
     → 「조회」(또는 검색칸 Enter)를 눌러야 목록을 받는다. 예외 하나 — 다른 화면이 `#vp-q=이름` 으로 보낸 것(「단품관리로 가기」)은 그 링크가 조회다.
     곁다리(배송관리·CS등록에서 부른 것)는 아래 `곁다리시작` 이 따로 돈다(전체 목록을 받지 않는다). */
  function 조회하기() {
    if (조회함) { if (!loading) load(); return; }
    조회함 = true;
    load().then(() => {
    for (const [s, v] of firstValues) if (v && [...s.options].some((o) => o.value === v)) s.value = v;
    apply();
    /* ④ 목록이 들어왔다고 알린다 — 배송관리가 이미 그려 둔 상품명 칸을 그때 단추로 바꾼다.
       ⚠ `load()` 를 또 부르지 않는다. 이미 있는 이 차례에 얹는다. */
    // 첫 목록을 다 받은 뒤에 연결된 화면의 목록을 받는다 (벤더피아가 요청을 하나씩 처리해서, 동시에 받으면 첫 목록이 늦어진다)
    (page.top && !단품곁다리 ? loadTop().catch(() => { top = null; apply(); }) : Promise.resolve())
      .then(() => (page.stock === "link" || page.stock === "parts") && loadStock().catch(() => {}))
      .then(() => { if (받은단품목록 && stockByCode) 단품목록올리기(...받은단품목록); })   // 양품수를 얹어 한 번 더
      .then(() => page.link && loadLinked().catch(() => { linked = { heads: [], byCode: new Map() }; }))
      /* ② 단품관리에서만 — 서류관리 자료를 뒤에서 조용히 받는다.
         ⚠ 못 받아도 화면은 그대로 돌아야 한다. 그때는 단추가 안 생길 뿐이다. */
      /* ⚠ 차수 수량도 **같이** 받아 둔다 — 주황 칠(`서류연결`)이 그 자리를 쓴다 (10-16).
           못 받아도 화면은 그대로 돈다. 그때는 아무것도 주황이 안 될 뿐이다. */
      .then(() => (page.nameCol === "단품명"
        ? 수량받기()
            .then(() => 전부다시칠하기())
            .catch(() => {})
        : Promise.resolve()))
      .then(() => (page.nameCol === "단품명"
        ? 수입받기()
            .then(() => window.VP말?.("수입정보:코드" + (수입 ? 수입.size : 0) + "가지/" + 어느길))
            /* ⚠ 까닭을 적는다 (10-15) — 사장님 PC 에서 단추 자체가 안 생겼다.
                 403 인지, CSP 로 막힌 것인지, 표를 못 받은 것인지 **글로** 남긴다. */
            .catch((e) => { 수입 = null;
              window.VP말?.("수입정보:못받음 " + (e && e.message ? e.message : e)
                + " · 길" + (어느길 || (window.VP밖에 ? "다리있음" : "다리없음")));
              console.warn("수입정보", e); })
        : Promise.resolve()));
    });
  }
  if (!곁다리) {
    filters.querySelector(".vp-조회단추").addEventListener("click", 조회하기);
    q.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); 조회하기(); } });
    if (linkedFrom) 조회하기();
  }

  /* ④ 곁다리 — 배송관리·CS등록이 쓸 **이름 단추**를 만들어 준다.
     ⚠ 없는 이름에는 **`null`** 을 돌려준다. 사장님 분부대로 그 칸은 **글자 그대로** 둔다 — 가짜 단추를 만들지 않는다.
     10-24 — 상품명 칸은 상품관리 한 벌(`window.VP상품단추`), 단품명 칸은 단품관리 한 벌(`window.VP단품단추`).
       단추 꼴(누르는 글자 + 연동 점)과 누른 뒤(`show`)는 단품관리·상품관리 목록과 **같은 것을 부른다**.
     10-25 [새 지시 이름단추 느림] — **전체 목록(상품 1만 2천 줄)을 더는 받지 않는다.** 곁다리는 **이름표**(이름·코드 두 칸뿐)만 들고 있다:
       ① 이름표는 확장 저장소 `vpName:상품`·`vpName:단품` 에 둔다 — **새로고침(F5)에도 지우지 않는다**(`vpCache:` 만 지운다). 금액·사람 칸은 담지 않는다.
          있으면 바로 쓰고, 새로 등록된 것만 뒤에서 더한다(마지막으로 확인한 날 하루 전부터). 없거나 7일이 넘었으면 처음부터 이름·코드만 다시 모은다(쪽마다 단추가 늘어난다).
       ② 이름표에 없는 이름은 **목록에 실제로 나온 것만** 그 이름·코드로 하나씩 찾아 이름표에 더한다(`VP상품찾기`).
       ③ 상세에 필요한 줄 전체는 **단추를 누를 때** 그 이름으로 받는다(`줄받기`). 연결 단품 목록도 처음 누를 때 받는다.
          재고조회는 10-26 [새 지시 한번에] 부터 조회 목록이 온 뒤 받는다(맨 위 `한번에`) — 단추는 점·수량과 함께 붙는다. */
  const 곁다리표 = { 이름: new Map(), 코드: new Map(), 뭉갠: new Map(), 다됨: false, 실패: "" };
  const 표뭉갬 = (t) => String(t == null ? "" : t).replace(/\s+/g, "").toLowerCase();
  function 표넣기(쌍들, 표 = 곁다리표) {
    let 늘 = 0;
    for (const [n0, c0] of 쌍들) {
      const n = String(n0 == null ? "" : n0).trim();
      if (!n) continue;
      const c = String(c0 == null ? "" : c0).trim();
      let 코드들 = 표.이름.get(n);
      if (!코드들) {
        코드들 = new Set(); 표.이름.set(n, 코드들); 늘++;
        const m = 표뭉갬(n);
        if (!표.뭉갠.has(m)) 표.뭉갠.set(m, n);
      }
      if (c && !코드들.has(c)) {
        코드들.add(c);
        const k = codeKey(c);
        if (!표.코드.has(k)) 표.코드.set(k, n);
      }
    }
    return 늘;
  }
  const 표열쇠 = "vpName:" + (단품곁다리 ? "단품" : "상품");
  const 표날열쇠 = 표열쇠 + ":날";
  const 오늘글 = () => ymd(new Date());
  const 쌍으로 = (표) => { const 납작 = []; for (const [n, cs] of 표.이름) { if (!cs.size) 납작.push(n, ""); for (const c of cs) 납작.push(n, c); } return 납작; };
  async function 표읽기() {
    if (!창고) return null;
    const 받음 = await 창고.get([표열쇠, 표날열쇠]);
    const v = 받음 && 받음[표열쇠];
    if (!v || v.v !== 1 || !Array.isArray(v.쌍) || !v.완) return null;
    const 쌍들 = [];
    for (let i = 0; i + 1 < v.쌍.length; i += 2) 쌍들.push([v.쌍[i], v.쌍[i + 1]]);
    const 날칸 = 받음[표날열쇠] || {};
    return { 처음: v.처음, 날: 날칸.날 || v.날 || v.처음, 없음: 날칸.오늘 === 오늘글() ? (날칸.없음 || []) : [], 쌍들 };
  }
  /* 날 칸(작은 칸) = 마지막으로 새 등록을 확인한 날 + 오늘 찾아봤는데 없던 이름들(같은 날 F5 마다 다시 묻지 않게). 이름·코드뿐이다. */
  const 날쓰기 = () => 창고 && 창고.set({ [표날열쇠]: { 날: 오늘글(), 오늘: 오늘글(), 없음: [...시도한것] } });
  async function 표쓰기(표, 처음) {
    if (!창고) return;
    await 창고.set({ [표열쇠]: { v: 1, 완: true, 처음, 쌍: 쌍으로(표) }, [표날열쇠]: { 날: 오늘글(), 오늘: 오늘글(), 없음: [...시도한것] } });
  }
  const 곁다리줄캐시 = new Map();    // 이름 → { heads, rows } (하나찾기·누를 때 받은 것)
  let 낱단추 = [];                    // { b, name, codes } — 배송관리·CS등록 칸에 건네준 단추
  const 재고수 = (codes) => {
    if (page.stock === "link" && stockByCode) {
      const found = codes.map((c) => stockByCode.get(한번에.열쇠(c))).filter((q) => q !== undefined);
      return found.length ? found.reduce((a, b) => a + b, 0) : undefined;
    }
    return undefined;
  };
  function 낱칠하기(x) {
    labelButton(x.b, x.name, x.codes, 재고수(x.codes));          // 목록의 `labelGroup` 이 하는 것과 같은 것 (점 넷 — 재고·조혼가구·카탈로그·서류)
    if (page.nameCol === "단품명") markJohon(x.b, x.codes);
    x.b.classList.toggle("vp-ing", ing한이름(x.name));
  }
  function 곁다리다시칠하기() {
    낱단추 = 낱단추.filter((x) => x.b.isConnected);
    for (const x of 낱단추) 낱칠하기(x);
  }
  const 표에서찾기 = (이름, 코드) => {
    const 글 = String(이름 == null ? "" : 이름).trim();
    const 코드들 = 곁다리표.이름.get(글);
    if (코드들) return { name: 글, codes: [...코드들] };
    /* 이름이 안 맞으면 ① 코드(단품코드·상품코드) ② 빈칸·대소문자를 뭉갠 이름 */
    const n = (코드 && 곁다리표.코드.get(codeKey(String(코드)))) || 곁다리표.뭉갠.get(표뭉갬(글));
    return n ? { name: n, codes: [...곁다리표.이름.get(n)] } : null;
  };
  const 서버값 = () => (page.serverSelect ? "전체" : "");
  let 연결받음 = false;
  function 연결받기() {       // 상세에 쓰는 연결 목록 — 처음 누를 때 한 번 (재고조회·연결 화면 목록)
    if (연결받음) return;
    연결받음 = true;
    /* 10-26 — 1.5초 뒤에 시작한다: 이어서 누르는 다른 단추의 상세(하나찾기)가 이 큰 목록 받기에 막히지 않게(벤더피아는 요청을 하나씩 처리한다). */
    setTimeout(() => {
      if (page.stock) 한번에.재고시작();      // 10-26 [새 지시 한번에] 재고는 두 벌이 함께 쓰는 한 벌(`한번에`) — 보통 이미 받아 있다
      if (page.link) loadLinked().catch(() => { linked = { heads: [], byCode: new Map() }; });
    }, 1500);
  }
  async function 줄받기(이름, 코드들) {
    const 있는 = 곁다리줄캐시.get(이름);
    if (있는) return 있는;
    한번에.s.누름중++;                 // 누른 단추의 상세가 이름 찾기보다 먼저 간다(찾기가 비켜선다)
    let 답;
    try { 답 = await VP_DATA.하나찾기(page, 내길, 서버값(), { name: 이름, code: 코드들[0] || "", 먼저: "name" }); }
    finally { 한번에.s.누름중--; }
    if (답) 곁다리줄캐시.set(이름, 답);
    return 답;
  }
  function 모음에서빼기(이름, codes) {
    곁다리표.이름.delete(이름);
    for (const [k, n] of [...곁다리표.코드]) if (n === 이름) 곁다리표.코드.delete(k);
    for (const [k, n] of [...곁다리표.뭉갠]) if (n === 이름) 곁다리표.뭉갠.delete(k);
    곁다리줄캐시.delete(이름);
    낱단추 = 낱단추.filter((x) => x.name !== 이름);
    표쓰기(곁다리표, 곁다리표.처음 || 오늘글()).catch(() => {});
  }
  /* 10-28 [새 지시 CS단품단추] 셋째 값 `고르기`(함수)를 주면 — 상담 판 CS등록용: 왼쪽 누름 = `고르기()`(상세 안 엶),
     오른쪽 누름 = 작은 메뉴 「상세보기」 → 아래 누름과 **같은 상세**. 안 주면(배송관리·CS등록 표) 전과 똑같다. */
  const 곁다리단추 = (이름0, 코드, 고르기) => {
    /* 10-26 [새 지시 한번에] 점·수량 자료가 다 갖춰지기 전엔 단추를 안 만든다(칸은 글자 그대로) — 갖춰지면 두 벌이 알려(`vp상품단추준비`·`vp단품단추준비`) 한꺼번에 붙는다.
       처음 부르는 때 = 조회 목록이 그려진 때 → 그때 재고를 받기 시작한다(저장된 것이 10분 안이면 받지 않는다). */
    if (!한번에.s.다됨) { 한번에.재고시작(); return null; }
    const 찾은 = 표에서찾기(이름0, 코드);
    if (!찾은) return null;
    const { name: 이름, codes } = 찾은;
    const b = document.createElement("button");
    b.type = "button";
    const x = { b, name: 이름, codes };
    낱단추.push(x);
    낱칠하기(x);
    const 상세열기 = async () => {
      /* 누른 단추만 굵게 — 목록과 같은 결 */
      document.querySelectorAll("#vp-root .vp-상품칸 button.on").forEach((y) => y.classList.remove("on"));
      if (!고르기) b.classList.add("on");
      let 답 = null;
      try { 답 = await 줄받기(이름, codes); } catch (err) { 답 = null; }
      if (!답) {
        /* 이름이 바뀌었거나 없어진 것 — 찾은 것 모음에서 뺀다(다음 조회에서 목록의 새 이름으로 다시 찾는다) */
        모음에서빼기(이름, codes);
        alert(`${page.title}에서 ${이름} 을(를) 찾지 못했습니다.`);
        return;
      }
      heads = 답.heads;
      show(이름, 답.heads, 답.rows);        // ← 단품관리·상품관리가 쓰는 **그 상세**를 그대로 연다
      연결받기();
    };
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (고르기) 고르기(); else 상세열기();
    });
    if (고르기) b.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      우클릭메뉴(e, 상세열기);
    });
    return b;
  };
  /* 우클릭 메뉴 — 「상세보기」 하나. 밖을 누르거나 Esc·스크롤이면 닫힌다. */
  const 우클릭메뉴 = (e, 열기) => {
    document.querySelectorAll("#vp-root .vp-우클릭").forEach((x) => x.remove());
    const 메뉴 = document.createElement("div");
    메뉴.className = "vp-우클릭";
    메뉴.setAttribute("role", "menu");
    const 항목 = 메뉴.appendChild(document.createElement("button"));
    항목.type = "button";
    항목.setAttribute("role", "menuitem");
    항목.textContent = "상세보기";
    (document.getElementById("vp-root") || document.body).appendChild(메뉴);
    메뉴.style.left = Math.max(4, Math.min(e.clientX, innerWidth - 메뉴.offsetWidth - 4)) + "px";
    메뉴.style.top = Math.max(4, Math.min(e.clientY, innerHeight - 메뉴.offsetHeight - 4)) + "px";
    const 닫기 = () => {
      메뉴.remove();
      removeEventListener("pointerdown", 밖, true); removeEventListener("keydown", 키, true); removeEventListener("scroll", 닫기, true);
    };
    const 밖 = (x) => { if (!메뉴.contains(x.target)) 닫기(); };
    const 키 = (x) => { if (x.key === "Escape") { x.stopPropagation(); 닫기(); } };
    addEventListener("pointerdown", 밖, true); addEventListener("keydown", 키, true); addEventListener("scroll", 닫기, true);
    항목.addEventListener("click", (x) => { x.preventDefault(); x.stopPropagation(); 닫기(); 열기(); });
    항목.focus();
  };
  /* 이름표에 없는 것을 **하나씩 찾는다** — 목록에 실제로 나온 이름만 (search.js 가 부른다). 찾은 줄은 이름표에 더하고 저장한다. */
  let 찾는중 = 0;
  const 찾기동시 = 3;
  let 알림훅 = () => {};
  const 시도한것 = new Set();
  async function 곁다리찾기(목록) {
    const 일 = [];
    for (const x of 목록 || []) {
      const 열쇠 = (x.이름 || "") + "\u0001" + (x.코드 || "");
      if (!x.이름 || 시도한것.has(열쇠) || 표에서찾기(x.이름, x.코드)) continue;
      시도한것.add(열쇠); 일.push(x);
      if (일.length >= 1500) break;      // 화면에 보인 것만이라 보통 수백 가지(600줄이면 각 160가지쯤)
    }
    if (!일.length) return 0;
    찾는중++;
    let 늘 = 0;
    try {
      const 차례 = [...일];
      const 일꾼 = async () => {
        while (차례.length) {
          await 한번에.비켜서기();      // 10-26 재고 받기·누른 단추 상세가 먼저
          const x = 차례.shift();
          if (!x) break;
          try {
            const 답 = await VP_DATA.하나찾기(page, 내길, 서버값(), { name: x.이름, code: x.코드 || "", 가볍게: true });
            if (!답) continue;
            const ni = 답.heads.indexOf(page.nameCol), ci = 답.heads.indexOf(page.codeCol);
            const 쌍들 = 답.rows.map((r) => [r[ni], ci >= 0 ? r[ci] : ""]);
            const 더 = 표넣기(쌍들);
            늘 += 더;
            if (더) 알림훅();                // 찾는 대로 단추가 붙게(120ms 모아서)
            const 이름 = String(답.rows[0][ni] || "").trim();
            if (이름 && 답.전부 && !곁다리줄캐시.has(이름)) 곁다리줄캐시.set(이름, 답);   // 10줄만 받은 일부는 상세용으로 안 쓴다
          } catch (e) { /* 하나가 안 돼도 다음 것을 찾는다 */ }
        }
      };
      await Promise.all(Array.from({ length: 찾기동시 }, 일꾼));
      if (늘) 표쓰기(곁다리표, 곁다리표.처음 || 오늘글()).catch(() => {});
      else 날쓰기();
    } finally { 찾는중--; }
    return 늘;
  }
  if (곁다리) {
    const 알림 = () => window.dispatchEvent(new Event(단품곁다리 ? "vp단품단추준비" : "vp상품단추준비"));
    let 알릴예약 = 0;
    const 곧알림 = () => { if (!알릴예약) 알릴예약 = setTimeout(() => { 알릴예약 = 0; 알림(); }, 700); };
    알림훅 = 곧알림;
    (async () => {
      /* 10-25 [새 지시 보인 이름만] — 전체 이름표 모으기·7일 처음부터·새 등록 더하기를 없앴다. 저장된 「찾은 것 모음」만 읽는다. */
      let 옛 = null;
      try { 옛 = await 표읽기(); } catch (e) { 옛 = null; }
      if (옛) {
        for (const k of 옛.없음) 시도한것.add(k);
        표넣기(옛.쌍들);
        곁다리표.처음 = 옛.처음 || 오늘글();
      } else 곁다리표.처음 = 오늘글();
      곁다리표.다됨 = true;
      window.VP말?.((단품곁다리 ? "단품" : "상품") + "찾은것모음:" + 곁다리표.이름.size + "가지(저장에서)");
      /* 10-26 [새 지시 한번에] 이 벌의 점 자료(벤더피아 아님 — 확장 저장·Firestore·깃허브)를 열 때 받아 둔다. 다 되면 `한번에` 에 알린다.
         단품 = 조혼가구(저장)·서류관리 차수(Firestore) / 상품 = 카탈로그 목록(깃허브). 재고는 `한번에` 가 조회 뒤에 받는다. */
      한번에.들을것(() => {
        if (한번에.s.재고) stockByCode = 한번에.s.재고;
        곁다리다시칠하기();
        알림();
        if (!panel.hidden && panel.dataset.name && panel._args) show(panel.dataset.name, ...panel._args);
      });
      const 내준비 = 단품곁다리
        ? Promise.all([johon읽기.catch(() => {}), 수량받기().then(() => 곁다리다시칠하기()).catch(() => {})])
        : ing맞춰보기().catch(() => {});
      /* 벤더피아 아닌 자료가 끝내 늦으면(창고·깃허브가 답 없음) 단추를 한없이 붙들지 않는다 — 8초 뒤엔 그대로 준비로 치고, 늦게 오면 그때 칠한다(위 `곁다리다시칠하기`) */
      Promise.race([내준비, new Promise((r) => setTimeout(r, 8000))])
        .then(() => { 한번에.s.준비[단품곁다리 ? "단품" : "상품"] = true; 한번에.살피기(); });
      알림();       // 이미 그려진 칸이 있으면(CS등록은 이 글보다 목록이 먼저 그려진다) 칸을 다시 훑게 → 그때 `곁다리단추` 가 재고 받기를 시작한다
      /* 뒤에서 조용히 — 단품 한 벌만: 재고조회(초록 점)·서류관리 차수·수입. 화면의 이름이 다 붙고 벤더피아가 한가해진 뒤. */
      /* 10-26 [새 지시 뒤 요청·멈춤] — 열 때 뒤에서 벤더피아에 요청하지 않는다: 재고조회 전체(StockList 5~6번·7MB)는 열 때 받지 않는다.
         (10-26 [새 지시 한번에] 그 뒤: 재고는 조회 목록이 다 온 뒤 `한번에` 가 받는다 — 단추를 누르기 전에. 차수 수량은 위 `내준비` 에서 열 때 받는다.)
         수입정보(Firestore, 상세에만 쓰임)는 12-26 부터 마지막 결과 한 장만 받는다(서류 322건은 「수입정보」 를 누를 때 — 위 「수입정보 업데이트」). */
      if (단품곁다리) {
        const 단추 = 수입업데이트단추();
        수입결과받기().then(async (t) => { (await 단추)(t); window.VP말?.("수입정보:코드" + 수입수.size + "가지/" + 어느길); })
          .catch((e) => { 수입수 = null; window.VP말?.("수입정보:못받음 " + (e && e.message ? e.message : e) + " · 길" + (어느길 || (window.VP밖에 ? "다리있음" : "다리없음"))); });
      }
    })();
    if (단품곁다리) {
      window.VP단품단추 = 곁다리단추;
      window.VP단품목록몇개 = () => 곁다리표.이름.size;
      window.VP단품표끝 = () => 곁다리표.다됨;
      window.VP단품찾기 = 곁다리찾기;
      window.VP단품있나 = (이름, 코드) => !!표에서찾기(이름, 코드);
      /* 10-28 [새 지시 CS단품검색] 상담 판 CS등록 — 단품관리의 **판매중** 단품을 글로 찾는다(조회만).
         목록 = 단품관리 화면이 받는 것과 같은 목록(같은 저장 열쇠 — 단품관리를 열었거나 미리 받기가 끝났으면 바로, 없으면 공용 줄로 받음).
         맞춤 = 단품관리 검색과 같은 함수(`검색낱말`·`낱말맞나`·`page.search` 칸) + 판매상태 「판매중」. 찾은 것은 이름표에 더해 `VP단품단추` 가 붙는다.
         [{name, code}] — 목록 차례, 단품코드 하나에 하나. */
      let 검색목록 = null;
      window.VP단품검색 = async (글) => {
        const words = 검색낱말(글);
        if (!words.length) return [];
        if (!검색목록) {
          const 받음 = { heads: [], rows: [] };
          검색목록 = fetchList(page, 내길, "", { from: "2000-01-01" }, (h, rows) => { 받음.heads = h; 받음.rows.push(...rows); })
            .then(() => 받음);
          검색목록.catch(() => { 검색목록 = null; });
        }
        const { heads: h, rows } = await 검색목록;
        const searchIdx = page.search.map((n) => h.indexOf(n)).filter((i) => i >= 0);
        const ni = h.indexOf(page.nameCol), ci = h.indexOf(page.codeCol), si = h.indexOf("판매상태");
        const 답 = [], 본 = new Set();
        for (const row of rows) {
          if (si >= 0 && String(row[si] || "").trim() !== "판매중") continue;
          if (!낱말맞나(words, row, searchIdx)) continue;
          const name = String(row[ni] || "").trim(), code = String(row[ci] || "").trim();
          if (!name || 본.has(code || name)) continue;
          본.add(code || name);
          답.push({ name, code });
        }
        표넣기(답.map((x) => [x.name, x.code]));
        return 답;
      };
    } else {
      window.VP상품단추 = 곁다리단추;
      window.VP상품목록몇개 = () => 곁다리표.이름.size;
      window.VP상품표끝 = () => 곁다리표.다됨;
      window.VP상품찾기 = 곁다리찾기;
      window.VP상품있나 = (이름, 코드) => !!표에서찾기(이름, 코드);
      /* 10-28 [새 지시 CS등록단품] 상품 상세의 단품 단추(`partChips`)와 같은 단품 목록 — 상담 판 CS등록이 쓴다(조회만).
         [{code, name, n}] — 같은 단품이 여럿이면 n, (사용안함) 단품은 뺀다. 상품을 못 찾으면 null. */
      window.VP상품단품 = async (이름0, 코드) => {
        const 찾은 = 표에서찾기(이름0, 코드);
        const 이름 = 찾은 ? 찾은.name : String(이름0 || "").trim();
        const 답 = await 줄받기(이름, 찾은 ? 찾은.codes : (코드 ? [코드] : []));
        if (!답) return null;
        const ci = 답.heads.indexOf("단품코드"), ni = 답.heads.indexOf("단품명");
        if (ci < 0) return [];
        const 단품 = new Map();
        for (const row of 답.rows) {
          const codes = splitCodes(String(row[ci] || ""));
          const names = ni >= 0 ? String(row[ni] || "").split("+") : [];
          const 셈 = new Map();
          codes.forEach((code, i) => {
            if (!셈.has(code)) 셈.set(code, { n: 0, name: names.length === codes.length ? names[i].trim() : code });
            셈.get(code).n++;
          });
          for (const [code, x] of 셈) {
            const part = linked?.byCode.get(code);
            const name = part ? part[linked.heads.indexOf("단품명")] : x.name;
            if (unused(name)) continue;
            if (!단품.has(code) || 단품.get(code).n < x.n) 단품.set(code, { code, name, n: x.n });
          }
        }
        return [...단품.values()];
      };
    }
    window.VP말?.(단품곁다리 ? "곁다리:단품섬" : "곁다리:섬");                      // ⚠ 까닭 적기 (10-15)
  }
};
한벌돌리기(false);
한벌돌리기(true);
})();
