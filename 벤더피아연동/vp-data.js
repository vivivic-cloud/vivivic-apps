// 벤더피아 목록 받기 — 단품관리·상품관리·재고조회 화면이 함께 쓴다.
// 한 번 받은 목록은 크롬 안에 저장해 두고, 새로고침하거나 새로 로그인하기 전까지 다시 받지 않는다.
const VP_DATA = (() => {
  // 화면별 설정
  //  reset: 전체 목록을 받을 때 비우는 원래 검색칸 / selects: [표의 칸, 이름, 처음 값을 가져올 원래 검색칸]
  //  serverSelect: 양이 많아 벤더피아에서 거르는 칸 [표의 칸, 원래 검색칸] — 바꾸면 그 조건으로 새로 받아온다
  //  serverDates: 등록기간도 벤더피아에서 거른다 (표의 등록일에 연도가 없는 화면)
  //  noDates: 등록기간이 없는 화면
  //  stock: 단품 버튼에 재고조회의 양품수를 표시하고 연두색으로 (재고는 단품으로만 관리한다)
  //         "self": 이 화면의 줄에서, "link": 재고조회에서 단품코드로 찾아서, "parts": 상품 상세의 단품 버튼만
  //  원래칸: 목록 표의 칸 = 벤더피아 원래 화면 목록이 **보이는 칸 그대로**(이름·차례). 11-17 사용자 크롬 원래 화면(`window.name="vp원본"`)에서
  //          머리 칸 넓이 > 0 인 것을 읽음(체크 칸 뺌). 같은 이름이 두 번이면 두 번 적는다(받은 자료의 같은 차례 칸). 받은 자료에 없는 이름은 빼고 그린다.
  //  덧칸: 원래 화면에 없는데 이 프로그램이 덧붙인 칸(맨 끝) {name, ing|place|sum} — 10-21 부터 있던 칸, 빼지 않았다(11-17 보고)
  //  pill: 검색칸 아래 거르개 알약 {label, col} — col 은 줄 칸 이름, place 는 재고조회의 현위치(창고, 0.본사면 매입처)
  //  fixed: 받을 때 항상 넣는 검색칸 값
  //  splits: 한 번에 700줄을 넘으면 나눠 받는 기준 (앞에서부터). "date"는 등록기간을 반씩, 그 밖은 그 검색칸의 항목별
  //          벤더피아는 페이지를 넘길 때 줄 순서가 일정하지 않아 줄이 빠지거나 겹치므로, 페이지를 넘기지 않고 나눠 받는다
  const PAGES = {
    "/System/Master/goods.aspx": {
      title: "단품관리",
      nameCol: "단품명",
      codeCol: "단품코드",
      // 현위치 = 매입처. 검색칸 아래 거르개 알약으로 (10-21: [전체보기] [현위치별 보기] 탭을 없앴다)
      pill: { label: "현위치", col: "매입처명", drop: true },   // drop: 알약 대신 고르는칸(10-26)
      원래칸: ["매입처명", "창고", "단품분류", "바코드", "단품코드", "단품명", "박스수", "매장판매단가", "수수료", "자재원가", "자재비용",
        "매입단가", "재고유형", "발주유형", "판매상태", "생산셀명", "포장박스코드", "총재고수량", "등록일", "옵션"],
      stock: "link",
      // 10-25 이름표(배송관리·CS등록 이름 단추) — 이름·코드로 하나만 찾을 때 채우는 검색칸
      lookup: { name: "tbGoodsNm", code: "tbGoodsCd" },
      resetSelects: ["ddlSupplier", "ddlStockYn", "ddlOrderingType", "ddlStatus"],
      resetTexts: ["tbSupplierNm", "tbCategoryNm", "tbCategoryCd", "tbGoodsCd", "tbGoodsNm", "tbModelNo",
        "tbFrPurchaseAmt", "tbToPurchaseAmt"],
      selects: [["단품분류", "단품분류"], ["재고유형", "재고유형"],
        ["발주유형", "발주유형"], ["판매상태", "판매상태", "ddlStatus"]],
      search: ["단품명", "단품코드", "바코드", "단품분류", "매입처명"],
      splits: ["date", "ddlStatus", "ddlSupplier"],
      // 첫 화면: 최근 3개월 배송수량이 많은 순 50개 (배송현황관리 › 단품별)
      top: { url: "/System/SResult/prePostDeliveryList4.aspx", nameCol: "단품명" },
      // 상세에 이 단품이 들어간 상품 버튼을 보여준다 (상품관리의 판매중 상품에서 찾는다)
      link: { url: "/System/Master/salesGoods.aspx", status: "1", label: "상품관리로 가기" },
    },
    "/System/Master/salesGoods.aspx": {
      title: "상품관리",
      nameCol: "상품명",
      codeCol: "상품코드",
      stock: "parts",
      lookup: { name: "tbSGoodsNm", code: "tbSGoodsCd" },
      resetSelects: ["ddlStore", "ddlSupplier", "ddlStatus", "ddlUser", "ddlDCo"],
      resetTexts: ["tbSGoodsCd", "tbSGoodsNm", "tbSupplierNm", "tbGoodsCd", "tbGoodsNm", "tbModelNo"],
      uncheck: ["cbOptionGoodsYn"],
      // 매출처는 검색칸 아래 거르개 알약으로 (10-21) — 한 상품이 매출처마다 한 줄이어도 표에는 한 줄만
      pill: { label: "매출처", col: "매출처명" },
      원래칸: ["매출처명", "상품코드", "상품명", "배송사명", "매입처명", "단품코드", "단품명", "판매금액", "공급금액", "매입금액", "매출이익",
        "선착불", "수도선불비", "수도착불비", "수도외곽선불비", "수도외곽착불비", "지방선불비", "지방착불비", "지방외곽선불비", "지방외곽착불비",
        "제주선불비", "제주착불비", "조립설치비", "유리비", "제품비", "상품메모", "판매상태", "등록일", "수정일"],
      덧칸: [{ name: "상품정보", ing: true }],
      selects: [["매입처명", "매입처"], ["배송사명", "배송사"],
        ["판매상태", "판매상태", "ddlStatus"], ["옵션상품유무", "옵션상품"]],
      serverSelect: ["판매상태", "ddlStatus"],
      serverDates: true,
      // 첫 화면: 최근 3개월 배송수량이 많은 순 50개 (배송현황관리 › 상품별)
      top: { url: "/System/SResult/prePostDeliveryList2.aspx", nameCol: "상품명" },
      // 단품명 칸("a+a+b")을 단품 버튼으로 바꾼다. 단품 정보는 단품관리에서 단품코드로 찾는다
      link: { url: "/System/Master/goods.aspx", status: "", label: "단품관리로 가기" },
      search: ["상품명", "상품코드", "매출처상품명", "단품명", "단품코드", "모델번호", "매입처명"],
      // 매입처는 상품 하나에 여럿일 수 있어 겹치므로 쓰지 않는다
      splits: ["date", "ddlStore"],
    },
    "/System/Stock/StockList.aspx": {
      title: "재고조회",
      nameCol: "단품명",
      codeCol: "단품코드",
      stock: "self",
      // 상세: 창고별 줄을 현위치 탭으로 나눠 하나씩 본다 (창고가 0.본사면 매입처로 나눈다)
      locationTabs: true,
      // 거르개 알약: 현위치. 표에는 같은 단품이 한 줄만 (현위치가 여럿이면 한 칸에 모아 적는다)
      pill: { label: "현위치", place: true },
      원래칸: ["창고", "분류명", "매입처", "단품코드", "단품명", "옵션", "적정재고30", "20일", "10일", "단가", "양품수", "금액", "불량품", "금액",
        "미확정건", "출고예정", "입고예정", "가용재고", "가용금액", "비고", "이력"],
      덧칸: [{ name: "현위치", place: true }, { name: "양품수 합", sum: "양품수" }],
      // 첫 화면: 최근 3개월 배송수량이 많은 순 50개 (배송현황관리 › 단품별, 단품관리와 같음)
      top: { url: "/System/SResult/prePostDeliveryList4.aspx", nameCol: "단품명" },
      // 원래 화면처럼 창고별로 받는다 (버튼은 단품명마다, 상세에 창고별 재고)
      resetSelects: ["ddlCategory", "ddlWarehouse", "ddlSupplier"],
      resetTexts: ["tbGoodsCd", "tbGoodsNm", "tbBarcode", "tbMemo"],
      selects: [["창고", "창고"], ["분류명", "분류"], ["매입처", "매입처"], ["판매상태", "판매상태", "ddlStatus"]],
      // 표에 판매상태 칸이 없어 벤더피아에서 거른다
      serverSelect: ["판매상태", "ddlStatus"],
      noDates: true,
      search: ["단품명", "단품코드", "박스코드", "매입처", "분류명", "비고"],
      // 재고조회는 조회 한 번이 2초 넘게 걸려 나눠 받지 않고, 페이지를 넘겨 받은 뒤 건수를 확인한다
      splits: [],
    },
  };
  const PAGES_ = PAGES;

  // 받은 화면(doc)의 폼 값을 그대로 담는다 (다음 페이지를 요청할 때 필요)
  function formData(doc) {
    const fd = new FormData();
    for (const el of doc.forms[0].elements) {
      if (!el.name || el.disabled || el.name.includes("chkItem")) continue;
      if (["submit", "image", "button", "file"].includes(el.type)) continue;
      if ((el.type === "checkbox" || el.type === "radio") && !el.checked) continue;
      if (el.tagName === "SELECT") {
        const opt = el.options[el.selectedIndex];
        if (opt) fd.append(el.name, opt.value);
      } else {
        fd.append(el.name, el.value);
      }
    }
    return fd;
  }

  function parse(html, nameCol) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const th = [...doc.querySelectorAll("th")].find((c) => c.textContent.trim() === nameCol);
    const heads = th ? [...th.parentElement.children].map((c) => c.textContent.trim()) : [];
    const rows = [...doc.querySelectorAll("tr")]
      .filter((tr) => tr.children.length === heads.length && !tr.querySelector("th"))
      .map((tr) => [...tr.children].map((c) => c.textContent.trim()));
    const pages = new Map([...doc.querySelectorAll("a")]
      .filter((a) => /^\d+$/.test(a.textContent.trim()))
      .map((a) => [Number(a.textContent.trim()), (a.getAttribute("href") || "").match(/__doPostBack\('([^']+)'/)?.[1]]));
    const total = Number(((doc.body.textContent.match(/총\s*([\d,]+)\s*건/) || [])[1] || "0").replace(/,/g, ""));
    return { doc, heads, rows, pages, total };
  }

  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dayNum = (s) => Math.round(Date.UTC(...s.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0))) / 864e5);
  const dayStr = (n) => new Date(n * 864e5).toISOString().slice(0, 10);

  // cfg 화면(url)의 목록을 모두 받아온다. 받을 때마다 onPage(heads, rows, 받은 수, 전체 수)를 부른다.
  // src: 그 화면의 처음 문서(검색 폼) / serverValue: serverSelect 칸에 넣을 값
  // isCurrent: 더 받을지 (다른 조건으로 다시 받기 시작하면 멈춘다)
  // 한 번에 받을 수 있는 줄 수(limit)를 넘으면 cfg.splits 기준으로 조건을 나눠 받는다. 몇 건인지는 가벼운 조회로 먼저 센다.
  // 지금 화면이 받는 중인 목록 수. 뒤에서 받기(미리 받기)는 이것이 0 일 때만 벤더피아에 요청한다
  // (벤더피아는 한 사람의 요청을 하나씩 처리해서, 같이 보내면 지금 화면이 그만큼 늦어진다).
  /* ⚠ 10-27 까닭: 벤더피아(ASP.NET)는 한 사람 요청을 하나씩 처리하고, 기다리는 요청은 0.5초마다 다시 줄을 선다.
       우리 화면이 뒤에서(이름 찾기·재고·미리 받기) 요청을 쉬지 않고 이어 보내면 새 창 오리지널의 요청이 계속 밀린다.
     → 「벤더피아」 단추(login.js)가 `VP원본쉼()` 을 부르면 그때부터 15초 동안 **여기서 나가는 벤더피아 요청을 모두 세운다**.
       localStorage 라 같은 벤더피아의 다른 우리 탭도 같이 쉰다. 이미 나간 요청은 그대로 끝난다. */
  /* ⚠⚠ 10-27 까닭: 벤더피아는 한 로그인의 aspx 요청을 **하나씩** 처리하고, 못 들어간 요청은 0.5초마다 다시 잡아 본다.
       300ms 쪽 하나가 — 우리 뒤 요청이 하나라도 쉬지 않고 이어지면 4.5~8.5초, 둘이면 14.8초. 이어 보내는 우리 요청이 잠금을 늘 먼저 잡는다.
       누를 때 새 요청만 멈추면 0.4~0.8초. 이미 나간 요청을 끊는 것(Abort)은 소용없다 — 서버는 끝까지 처리한다(6개 끊어도 0.8~1.9초).
       뒤 요청 사이에 0.55초 틈을 두면 0.33초(혼자일 때와 같음), 0.3초 틈은 0.4~0.9초.
     → **벤더피아로 가는 우리 요청은 모두 이 줄(`벤더피아받기`)로만** 간다(search.js 도 `VP_DATA.받기`). 규칙:
       · 한 문서에서 한 번에 **하나만** 나간다(동시에 보내도 서버가 하나씩 하고 사이마다 놀아 더 늦다 — 4개 동시 1.8초 ↔ 차례로 1.0초).
         차례: 보호(고객문의 등록) → 사람(누른 것·조회) → 뒤(이름 찾기·미리 받기).
       · 이 쪽을 **떠날 때**(beforeunload) 보호 말고 새 요청을 세운다(15초 — 이동이 취소되면 그 뒤 다시 간다). pagehide 에 남은 것을 끊는다.
         다른 우리 문서(탭·틀)에도 알린다(localStorage `vp쉼`) → 그쪽 뒤 요청이 쉰다. 새 쪽이 뜨면(그 쪽 vp-data.js) 1.5초 뒤 풀린다.
       · 다른 쪽으로 가는 링크·벤더피아 제 단추를 **누르는 순간**(pointerdown·Enter) 2.5초 뒤 요청을 세운다 — 새 탭으로 열리는 것도 그 사이 잠금을 잡는다.
         (우리 화면 `#vp-root` 의 단추 — 조회·이름 단추 — 는 안 세운다: 세우면 이름 단추·점이 2.5초 늦게 붙는다. 시험 `상품단추` 가 잡음)
       · 화면에 **안 보이면** 뒤 요청은 멈추고, 안 보이거나 창이 딴 데 있으면(다른 창·오리지널 새 창) 사람 요청도 요청 사이 0.55초 틈을 둔다.
       · 「벤더피아」 단추(`VP원본쉼`)는 전처럼 15초 — 다른 우리 탭에도.
     ⚠ 새 벤더피아 요청 길을 만들면 **반드시 `벤더피아받기`/`VP_DATA.받기`** 를 쓴다. 맨 `fetch` 로 벤더피아에 묻지 마라. */
  const 쉼열쇠 = "vp쉼", 틈 = 550, 떠남동안 = 15000, 누름동안 = 2500, 원본동안 = 15000;
  const 나 = Math.random().toString(36).slice(2), 내탄생 = Date.now();
  let 쉼끝 = 0, 떠남끝 = 0, 마지막끝 = 0, 나감 = 0, 번호 = 0, 깨움 = 0;
  const 줄 = [], 나간것 = new Set(), 순위 = { 보호: 0, 사람: 1, 뒤: 2 };
  const 쉼읽기 = () => { try { return JSON.parse(localStorage.getItem(쉼열쇠) || "null"); } catch (e) { return null; } };
  const 쉼쓰기 = (v) => { try { localStorage.setItem(쉼열쇠, JSON.stringify(v)); } catch (e) {} };
  const 남의쉼끝 = () => { const v = 쉼읽기(); return v && v.누구 !== 나 && v.at >= 내탄생 ? v.끝 : 0; };
  const 보임 = () => !document.hidden;
  const 눈앞 = () => { try { return 보임() && window.top.document.hasFocus(); } catch (e) { return 보임() && document.hasFocus(); } };
  const 막힘 = (급, t) => {
    if (급 === "보호") return false;
    if (떠남끝 > t) return true;
    const 남의 = 남의쉼끝() > t;
    if (급 === "뒤" && (쉼끝 > t || 남의 || !보임())) return true;
    return (남의 || !눈앞()) && t < 마지막끝 + 틈;        // 다른 데서 벤더피아를 쓸 수 있을 때 — 잠금을 잡을 틈을 둔다
  };
  function 돌리기() {
    if (나감 || !줄.length) return;
    const t = Date.now();
    줄.sort((a, b) => 순위[a.급] - 순위[b.급] || a.n - b.n);
    const i = 줄.findIndex((x) => !막힘(x.급, t));
    if (i < 0) { if (!깨움) 깨움 = setTimeout(() => { 깨움 = 0; 돌리기(); }, 200); return; }
    const x = 줄.splice(i, 1)[0];
    나감++; 나간것.add(x);
    (x.일 ? Promise.resolve().then(x.일) : fetch(x.url, x.opt)).then(x.됨, x.안됨).finally(() => { 나감--; 나간것.delete(x); 마지막끝 = Date.now(); 돌리기(); });
  }
  const 벤더피아받기 = (url, opt = {}, 급 = "사람") => new Promise((됨, 안됨) => {
    const 끊개 = new AbortController();
    if (opt.signal) opt.signal.addEventListener("abort", () => 끊개.abort());
    줄.push({ url, opt: { ...opt, signal: 끊개.signal }, 급, n: 번호++, 끊개, 됨, 안됨 });
    돌리기();
  });
  /* 줄을 통째로 잡고 일(async)을 돌린다 — 그동안 이 문서의 다른 벤더피아 요청은 안 나간다(보호 급, 이미 나간 것은 끝난 뒤).
     숨은 틀처럼 줄을 못 타는 요청(쪽이 직접 보내는 GET·저장 제출)이 우리 요청 뒤로 세션 잠금을 놓치지 않게. */
  const 잡기 = (일) => new Promise((됨, 안됨) => { 줄.push({ url: "", 일, opt: {}, 급: "보호", n: 번호++, 끊개: new AbortController(), 됨, 안됨 }); 돌리기(); });
  const 올리기 = (url) => { for (const x of 줄) if (x.url === url && x.급 === "뒤") x.급 = "사람"; 돌리기(); };   // 누른 것이 기다리는 뒤 요청은 사람으로
  const 끊기 = () => {
    for (const x of 줄.splice(0)) { if (x.급 === "보호") 줄.push(x); else x.안됨(new DOMException("떠남", "AbortError")); }
    for (const x of 나간것) if (x.급 !== "보호") x.끊개.abort();
  };
  window.VP원본쉼 = () => { 쉼끝 = Date.now() + 원본동안; 쉼쓰기({ at: Date.now(), 끝: Date.now() + 원본동안, 누구: 나 }); };
  if (typeof addEventListener === "function") {          // (시험이 node 에서 이 글을 읽기만 할 때는 없다)
  addEventListener("beforeunload", () => { const t = Date.now(); 떠남끝 = t + 떠남동안; 쉼쓰기({ at: t, 끝: t + 떠남동안, 누구: 나, 이동: 1 }); });
  addEventListener("pagehide", (e) => { if (!e.persisted) 끊기(); });
  addEventListener("pageshow", (e) => { if (e.persisted) { 떠남끝 = 0; 돌리기(); } });
  const 누름 = (e) => {
    if (e.type === "keydown" && e.key !== "Enter") return;
    /* 다른 쪽으로 가는 것만 — 진짜 주소 링크(어디든)·벤더피아 제 단추. 우리 화면(#vp-root)의 단추(조회·이름 단추)는 제 요청이 「사람」 이라 먼저 가니 안 세운다 */
    const 것 = e.target?.closest?.("a[href],area[href],button,input[type=submit],input[type=image],input[type=button],[onclick]");
    if (!것) return;
    const 링크 = 것.matches("a,area") && !/^(#|javascript:)/i.test(것.getAttribute("href") || "");
    if (링크 || !것.closest("#vp-root")) 쉼끝 = Math.max(쉼끝, Date.now() + 누름동안);
  };
  addEventListener("pointerdown", 누름, true);
  addEventListener("keydown", 누름, true);
  for (const 일 of ["visibilitychange", "focus", "pageshow"]) addEventListener(일, () => 돌리기());
  }
  { const v = 쉼읽기(); if (v && v.이동 && v.누구 !== 나 && v.끝 > Date.now()) 쉼쓰기({ ...v, 끝: Math.min(v.끝, Date.now() + 1500) }); }   // 새 쪽이 떴다
  let foreground = 0;
  const idle = async () => { while (foreground > 0) await new Promise((r) => setTimeout(r, 150)); };

  async function fetchAll(cfg, url, src, serverValue, dates, onPage, isCurrent, background = false) {
    // 검색칸은 id가 화면마다 달라(예: 재고조회의 목록 수 칸) 이름 끝으로도 찾는다
    const field = (id) => src.getElementById(id) || [...src.forms[0].elements].find((e) => e.name?.endsWith("$" + id));
    const nameOf = (id) => field(id)?.name || id;
    const post = async (fd) => (background && await idle(),
      parse(await (await 벤더피아받기(url, { method: "POST", body: fd, credentials: "include" }, background ? "뒤" : "사람")).text(), cfg.nameCol));
    const btn = src.getElementById("btnSearch").name;
    const rowOptions = [...(field("ddlRowCnt")?.options || [])].map((o) => Number(o.value));
    const fewRows = String(Math.min(...rowOptions));
    const manyRows = cfg.rowCnt || "700";
    const limit = Number(manyRows);

    const query = (cond, rowCnt) => {
      const fd = formData(src);
      for (const id of cfg.resetSelects || []) fd.set(nameOf(id), "전체");
      for (const id of cfg.resetTexts || []) fd.set(nameOf(id), "");
      for (const id of cfg.uncheck || []) fd.delete(nameOf(id));
      if (cfg.serverSelect) fd.set(nameOf(cfg.serverSelect[1]), serverValue);
      if (!cfg.noDates) {
        fd.set(nameOf("dcStartDt"), cond.from);
        fd.set(nameOf("dcEndDt"), cond.to);
      }
      for (const [id, v] of Object.entries({ ...cfg.fixed, ...cond.sel })) fd.set(nameOf(id), v);
      fd.set(nameOf("ddlRowCnt"), rowCnt);
      fd.append(btn + ".x", "5");
      fd.append(btn + ".y", "5");
      return post(fd);
    };

    let total = null;
    let got = 0;
    const emit = (res) => {
      got += res.rows.length;
      onPage(res.heads, res.rows, got, total);
    };

    // 나눌 기준이 더 없을 때만: 페이지를 넘겨 받는다. 줄이 빠지거나 겹칠 수 있어,
    // 건수(n)만큼 다른 줄이 모일 때까지 처음부터 다시 넘겨 받는다 (최대 cfg.passes번, 기본 5번)
    async function paginate(cond, n) {
      const seen = new Set();
      n ??= Infinity;
      // 페이지마다 끼어 있는 합계 줄(이름이 비었거나 "합계")은 세지 않는다
      const fresh = (r) => {
        const i = r.heads.indexOf(cfg.nameCol);
        return { ...r, rows: r.rows.filter((row) => !["", "합계"].includes(row[i].trim())
          && !seen.has(row.join("\t")) && seen.add(row.join("\t"))) };
      };
      for (let pass = 0; pass < (cfg.passes || 5) && seen.size < n; pass++) {
        let res = await query(cond, manyRows);
        if (!isCurrent()) return;
        if (total === null) total = res.total;
        if (n === Infinity) n = res.total;
        emit(fresh(res));
        for (let page = 2, pageGot = res.rows.length; pageGot < res.total && seen.size < n; page++) {
          const target = res.pages.get(page);
          if (!target) break;
          const next = formData(res.doc);
          next.set("__EVENTTARGET", target);
          next.set("__EVENTARGUMENT", "");
          res = await post(next);
          if (!isCurrent()) return;
          if (!res.rows.length) break;
          pageGot += res.rows.length;
          emit(fresh(res));
        }
      }
    }

    async function split(cond, level) {
      if (!isCurrent()) return;
      // 나눌 기준이 없는 화면은 건수를 따로 세지 않고 바로 페이지를 넘겨 받는다
      if (!(cfg.splits || []).length) return paginate(cond, null);
      const n = (await query(cond, fewRows)).total;
      if (total === null) total = n;
      if (!n || !isCurrent()) return;
      if (n <= limit) {
        const res = await query(cond, manyRows);
        if (isCurrent()) emit(res);
        return;
      }
      const by = (cfg.splits || [])[level];
      if (!by) return paginate(cond, n);
      if (by === "date") {
        if (cond.from === cond.to) return split(cond, level + 1);
        const mid = Math.floor((dayNum(cond.from) + dayNum(cond.to)) / 2);
        await split({ ...cond, to: dayStr(mid) }, level);
        await split({ ...cond, from: dayStr(mid + 1) }, level);
        return;
      }
      const options = [...(field(by)?.options || [])].filter((o) => o.value !== "전체");
      if (!options.length) return split(cond, level + 1);
      for (const o of options) await split({ ...cond, sel: { ...cond.sel, [by]: o.value } }, level + 1);
    }

    await split({ from: dates.from, to: dates.to || ymd(new Date()), sel: {} }, 0);
  }


  // ── 저장해 두기 ────────────────────────────────────────────────────
  // 새로고침이면 저장해 둔 목록을 모두 버린다 (그 화면이 새 목록을 받는다).
  // 메뉴를 옮겨 다니는 것(보통 이동·뒤로 가기)은 그대로 쓴다.
  const PREFIX = "vpCache:";
  // 깃허브에서 온 글은 확장 저장소에 바로 못 닿는다 — 다리(VP저장)를 먼저 본다.
  // 확장 안에서 돌 때(옛 길)는 chrome.storage 를 그대로 쓴다. 둘 다 같은 곳에 담긴다.
  const store = window.VP저장 || (typeof chrome !== 'undefined' ? chrome.storage?.local : null);
  async function clearCache() {
    if (!store) return;
    const all = await store.get(null);
    await store.remove(Object.keys(all).filter((k) => k.startsWith(PREFIX)));
  }
  const ready = performance.getEntriesByType("navigation")[0]?.type === "reload" ? clearCache() : Promise.resolve();

  // cfg 화면(url)의 목록 전체. 저장해 둔 것이 있으면 그것을 한 번에 onPage 로 넘기고 { cachedAt } 을 돌려준다.
  // 없으면 벤더피아에서 받으며 onPage 를 부르고, 끝까지 다 받았으면 저장한다.
  // src: 그 화면의 처음 문서(검색 폼). 없으면 그 화면을 새로 열어 쓴다.
  // background: 뒤에서 받기 — 지금 화면이 받는 동안은 기다렸다가 받는다
  const 받는중 = new Map();   // 저장 열쇠 → 받는 동안 서 있는 약속
  async function list(cfg, url, serverValue, dates, onPage, isCurrent = () => true, src = null, background = false) {
    const to = dates.to || ymd(new Date());
    const key = PREFIX + [url, cfg.nameCol, JSON.stringify(cfg.fixed || {}), serverValue,
      cfg.noDates ? "" : dates.from, cfg.noDates ? "" : to].join("|");
    await ready;
    /* 10-24 — 같은 목록을 **이미 받는 중이면** 그것이 끝나길 기다렸다 저장된 것을 쓴다.
       배송관리·CS등록은 상품관리 한 벌과 단품관리 한 벌(goods.js)을 같이 돌려, 서로 쓰는 목록(단품·상품)을 동시에 받으려 한다 — 벤더피아에 같은 조회를 두 번 보내지 않는다. */
    while (받는중.has(key)) await 받는중.get(key);
    const hit = store && (await store.get(key))[key];
    if (hit) {
      if (isCurrent()) onPage(hit.heads, hit.rows, hit.rows.length, hit.rows.length);
      return { cachedAt: hit.at };
    }
    if (!background) foreground++;
    let 끝냄; 받는중.set(key, new Promise((r) => { 끝냄 = r; }));
    try {
      if (background) await idle();
      src ||= new DOMParser().parseFromString(await (await 벤더피아받기(url, { credentials: "include" }, background ? "뒤" : "사람")).text(), "text/html");
      let heads = [];
      const rows = [];
      let whole = true;
      await fetchAll(cfg, url, src, serverValue, { from: dates.from, to }, (h, part, got, total) => {
        heads = h;
        rows.push(...part);
        onPage(h, part, got, total);
      }, () => (isCurrent() ? true : (whole = false)), background);
      if (whole && isCurrent() && heads.length && store) await store.set({ [key]: { at: Date.now(), heads, rows } });
      return { cachedAt: null };
    } finally {
      if (!background) foreground--;
      받는중.delete(key); 끝냄();
    }
  }

  // ── 이름표 (10-25) ───────────────────────────
  // 배송관리·CS등록의 이름 단추는 상품·단품의 **이름과 코드만** 있으면 된다. 전체 목록(수십 번 요청·큰 HTML·저장)을 받는 대신
  //  화면에 보인 이름만 그 이름·코드로 하나씩 찾는다(`하나찾기`) — 전체 이름 모으기(`이름받기`)는 10-25 에 없앴다.
  // ⚠ 큰 HTML 읽기(DOMParser)는 한 번에 한 쪽씩, 쪽 사이에 쉰다(`쉬기`) — 화면이 한꺼번에 오래 멈추지 않게.
  // ⚠ 여기서 받은 줄은 이름·코드 두 칸만 남기고 버린다(금액·사람 칸을 담지 않는다). 저장하는 쪽(goods.js)도 두 칸만 저장한다.
  const 쉬기 = () => new Promise((r) => setTimeout(r, 0));
  const 처음문서들 = new Map();   // 주소 → 그 화면의 처음 문서(검색 폼) 약속. 쪽을 연 동안 한 번만 받는다
  function 처음문서(url, 급) {
    if (!처음문서들.has(url)) {
      const 약속 = 벤더피아받기(url, { credentials: "include" }, 급).then((r) => r.text())
        .then(async (t) => (await 쉬기(), new DOMParser().parseFromString(t, "text/html")));
      처음문서들.set(url, 약속);
      약속.catch(() => 처음문서들.delete(url));
    }
    if (급 === "사람") 올리기(url);
    return 처음문서들.get(url);
  }
  // 벤더피아 검색 폼을 채워 한 번 묻는 틀 (fetchAll 의 query 와 같은 채움: 원래 검색칸 비우기 → 기간 → 고정값)
  function 질문틀(cfg, url, src, serverValue, 급) {
    const field = (id) => src.getElementById(id) || [...src.forms[0].elements].find((e) => e.name?.endsWith("$" + id));
    const nameOf = (id) => field(id)?.name || id;
    const btn = src.getElementById("btnSearch").name;
    const rowOptions = [...(field("ddlRowCnt")?.options || [])].map((o) => Number(o.value));
    const fewRows = String(Math.min(...rowOptions));
    const query = async (cond, rowCnt, texts = {}) => {
      const fd = formData(src);
      for (const id of cfg.resetSelects || []) fd.set(nameOf(id), "전체");
      for (const id of cfg.resetTexts || []) fd.set(nameOf(id), "");
      for (const id of cfg.uncheck || []) fd.delete(nameOf(id));
      if (cfg.serverSelect) fd.set(nameOf(cfg.serverSelect[1]), serverValue);
      if (!cfg.noDates) {
        fd.set(nameOf("dcStartDt"), cond.from);
        fd.set(nameOf("dcEndDt"), cond.to);
      }
      for (const [id, v] of Object.entries({ ...cfg.fixed })) fd.set(nameOf(id), v);
      for (const [id, v] of Object.entries(texts)) fd.set(nameOf(id), v);
      fd.set(nameOf("ddlRowCnt"), rowCnt);
      fd.append(btn + ".x", "5");
      fd.append(btn + ".y", "5");
      const html = await (await 벤더피아받기(url, { method: "POST", body: fd, credentials: "include" }, 급)).text();
      await 쉬기();
      return parse(html, cfg.nameCol);
    };
    return { query, fewRows, manyRows: cfg.rowCnt || "700" };
  }
  // 이름·코드로 **하나만** 찾는다 (조회만). 코드가 있으면 코드로, 못 찾으면 이름으로. 맞는 줄(전체 칸)들을 돌려준다 — 상세를 열 때 쓴다.
  async function 하나찾기(cfg, url, serverValue, { name, code, 먼저, 가볍게 }) {
    foreground++;
    try {
      const 급 = 가볍게 ? "뒤" : "사람";     // 이름 단추 붙이기 = 뒤, 누른 단추 상세 = 사람
      const src = await 처음문서(url, 급);
      const 틀 = 질문틀(cfg, url, src, serverValue, 급);
      const L = cfg.lookup || {};
      const 열쇠 = (t) => String(t || "").trim().toLowerCase();
      const 시도 = [];
      if (code && L.code) 시도.push([{ [L.code]: code }, "code"]);
      const 공백 = (t) => String(t || "").replace(/\s+/g, " ").trim();
      if (name && L.name) {
        시도.push([{ [L.name]: name }, "name"]);
        if (공백(name) !== name) 시도.push([{ [L.name]: 공백(name) }, "name"]);   // 목록에 빈칸이 겹쳐 적힌 이름 — 한 칸으로 줄여 다시
      }
      if (먼저 === "name") 시도.reverse();   // 상세를 열 때: 같은 이름의 줄을 모두 받으려고 이름 먼저
      for (const [texts, 종류] of 시도) {
        /* 가볍게(10-26): 이름 단추만 붙일 때는 맞는 줄 하나면 되니 10줄만 받는다(700줄 응답은 1~2초·수백 KB).
           10줄에 없고 더 있으면 그때 700줄로 다시. 맞는 줄이 일부만 온 답(`전부:false`)은 상세용으로 쓰지 않는다. */
        const 맞는줄 = (res) => {
          const n = res.heads.indexOf(cfg.nameCol), c = res.heads.indexOf(cfg.codeCol);
          return res.rows.filter((r) => (종류 === "code" ? c >= 0 && 열쇠(r[c]) === 열쇠(code) : n >= 0 && 공백(r[n]) === 공백(name)));
        };
        let res = await 틀.query({ from: "2000-01-01", to: ymd(new Date()), sel: {} }, 가볍게 ? 틀.fewRows : 틀.manyRows, texts);
        let rows = 맞는줄(res);
        let 전부 = true;
        if (가볍게) {
          전부 = res.total <= res.rows.length;
          if (!rows.length && !전부) { res = await 틀.query({ from: "2000-01-01", to: ymd(new Date()), sel: {} }, 틀.manyRows, texts); rows = 맞는줄(res); 전부 = true; }
        }
        if (rows.length) return { heads: res.heads, rows, 전부 };
      }
      return null;
    } finally {
      foreground--;
    }
  }

  /* ── 발주역입력 실시간 단품 검색 (11-18) ─────────────────────────────
     검색을 창고 사본(`납품내역_단품목록`)이 아니라
            **벤더피아 단품관리에서 바로** — 확장을 다시 내려받지 않고.
     길: 깃 페이지(vivivic-cloud.github.io)가 `window.open` 으로 연 벤더피아 탭(이 글은 깃에서 받아 그 탭 MAIN 에서 돈다)과
         **창끼리 postMessage** 로 주고받는다. 깔린 확장(0.34.53~)의 `불러오기.js`·`bg.js` 가 이 글을 깃에서 넣으니 **덮어쓰기 없음**.
       · 이 탭 → 연 쪽(opener): `{__vp:"단품창"}` 인사(2초마다 · 물으면 바로). 받는 집은 `https://vivivic-cloud.github.io` 하나.
       · 연 쪽 → 이 탭: `{__vp:"단품찾기", 표, 낱말:[…]}` → 벤더피아 단품관리 검색 폼(단품명 `tbGoodsNm`, 없으면 단품코드 `tbGoodsCd`)에
         **조회 POST 한 번**(판매상태 전체·등록기간 2000-01-01~오늘·700줄) → `{__vp:"단품찾기답", 표, 로그인, 줄:[[단품코드, 단품명, 판매상태]], 낱말}`.
     ⚠ 건네는 것은 단품 **세 칸**과 로그인 여부뿐 — 쿠키·비밀번호·금액·매입처는 안 건넨다. 창고·바깥에 쓰지 않는다. 벤더피아에는 조회만.
     ⚠ 받는 집을 넓히지 마라. 요청은 `벤더피아받기` 줄(사람)로만 간다. */
  async function 단품검색(낱말들) {
    const url = "/System/Master/goods.aspx", cfg = PAGES[url];
    foreground++;
    try {
      const src = await 처음문서(url, "사람");
      if (!src.getElementById("btnSearch")) { 처음문서들.delete(url); return { 로그인: false, 줄: [] }; }
      const 틀 = 질문틀(cfg, url, src, "", "사람");
      const cond = { from: "2000-01-01", to: ymd(new Date()), sel: {} };
      const 시도 = [];
      for (const w of 낱말들.slice(0, 3)) {
        시도.push({ [cfg.lookup.name]: w });
        if (/^[A-Za-z0-9_-]{3,}$/.test(w)) 시도.push({ [cfg.lookup.code]: w });
      }
      let res = null, 쓴 = "";
      for (const texts of 시도) {
        res = await 틀.query(cond, 틀.manyRows, texts);
        if (!res.heads.length && res.doc.getElementById("txtID")) { 처음문서들.delete(url); return { 로그인: false, 줄: [] }; }
        쓴 = Object.values(texts)[0];
        if (res.rows.length) break;
      }
      const h = res ? res.heads : [], c = h.indexOf("단품코드"), n = h.indexOf("단품명"), s = h.indexOf("판매상태");
      const 줄 = c < 0 ? [] : res.rows.filter((r) => r[c]).map((r) => [r[c], n >= 0 ? r[n] : "", s >= 0 ? r[s] : ""]);
      return { 로그인: true, 줄, 쓴, 전체: res ? res.total : 0 };
    } finally {
      foreground--;
    }
  }
  /* 12-23 발주역입력 「수입관리」 가 연 이 탭에 `{__vp:"구매입고찾기", 표, 구매사들}` 을 물으면 그 구매사들의 구매입고(작년 같은 달 1일~오늘 · 0.35.55 「최근 1년」)를
     `{__vp:"구매입고답", 표, 로그인, 줄:[[구매사명, PO번호, 입고일자, 단품코드, 단품명, 발주수량, 입고수량, 구매발주명]]}` 로 건넨다. 조회만.
     구매발주명(12-25)은 구매입고 표에 없어 그 구매사들의 구매발주목록(입고 기간 여섯 달 앞부터)에서 PO번호로 찾는다. 못 받아도 입고 줄은 건넨다.
     ⚠ 입고단가는 건네지 않는다. 받은 목록에는 단가가 들어 있어 확장 저장소에 남기지 않는다(구매입고.js 와 같음). */
  async function 구매입고받기(구매사들) {
    const url = "/System/Stock/POWList.aspx", cfg = { nameCol: "단품명", rowCnt: "700", passes: 2 }, 오늘 = new Date(), from = ymd(new Date(오늘.getFullYear() - 1, 오늘.getMonth(), 1)), to = ymd(오늘);
    const 칸 = ["구매사명", "PO번호", "입고일자", "단품코드", "단품명", "발주수량", "입고수량"], 맨 = (t) => String(t || "").replace(/\s+/g, "");
    처음문서들.delete(url);
    const src = await 처음문서(url, "사람");
    처음문서들.delete(url);
    if (!src.getElementById("btnSearch")) return { 로그인: false, 줄: [] };
    const 원하는 = new Set(구매사들.map(맨)), 줄들 = new Map(), 열쇠 = PREFIX + [url, cfg.nameCol, "{}", "", from, to].join("|");
    let 총 = 0;
    await ready;
    if (store) await store.remove(열쇠);
    try {
      await list(cfg, url, "", { from, to }, (heads, rows, 받은, 전체) => {
        if (rows.length && ["창고번호", ...칸].some((h) => !heads.includes(h))) throw new Error("구매입고 표의 칸이 바뀌었습니다.");
        총 = 전체;
        for (const x of rows) 줄들.set(x[heads.indexOf("창고번호")], 칸.map((h) => x[heads.indexOf(h)]));
      }, undefined, src);
    } finally { if (store) await store.remove(열쇠); }
    const 줄 = [...줄들.values()].filter((x) => 원하는.has(맨(x[0])));
    let 까닭 = 줄들.size < 총 ? "구매입고 " + 총 + "건 가운데 " + 줄들.size + "건만 받음" : "";
    try { const 이름 = await 발주명들(new Set(줄.map((x) => 맨(x[0]))), from, to); for (const x of 줄) x.push(이름.get(x[1]) || ""); }
    catch (e) { 까닭 ||= "구매발주명을 받지 못함"; }
    return { 로그인: true, 줄, 까닭 };
  }
  async function 목록화면(url, 구매사들) {
    const 맨 = (t) => String(t || "").replace(/\s+/g, ""), 원하는 = new Set(구매사들.map(맨));
    처음문서들.delete(url); const src = await 처음문서(url, "사람"); 처음문서들.delete(url);
    if (!src.getElementById("btnSearch")) throw Object.assign(new Error("로그인"), { 로그인: false });
    const 틀 = 질문틀({ nameCol: "단품명", noDates: /StockList/.test(url) }, url, src, "", "사람"), 고 = [...src.querySelectorAll("select")].find((s) => /ddlSupplier$/.test(s.name));
    return { 묻기: async (from, to, texts, 칸들) => {
      const r = await 틀.query({ from, to, sel: {} }, "700", texts);
      if (r.rows.length && 칸들.some((h) => !r.heads.includes(h))) throw new Error("벤더피아 표의 칸이 바뀌었습니다.");
      if (r.total > r.rows.length) throw new Error("벤더피아 목록 " + r.total + "건 가운데 " + r.rows.length + "건만 받음");
      return r.rows.map((x) => Object.fromEntries(칸들.map((h) => [h, x[r.heads.indexOf(h)]])));
    }, src, 사들: [...고.options].filter((o) => 원하는.has(맨(o.text))).map((o) => o.value) };
  }
  /* 12-28 [수입관리 발주확정] ⚠ 벤더피아 쓰기 예외 여덟 번째(구매발주 등록). 수입관리에서 사람이 「발주확정」 을 누를 때만.
     `{__vp:"구매발주", 표, 일:"준비"|"등록", 구매사들, 차수, …}` → `{__vp:"구매발주답", 표, 로그인, …}`. 단가는 안 읽고 안 건넨다.
     등록 = 구매발주 일괄등록(POUpload)에 단품코드·수량 엑셀. 보내기 직전에 그 차수 발주가 있나 다시 보고(있으면 안 보냄), 보낸 뒤 목록에서 수량까지 견준다. */
  const 차수있나 = (제목, 차수) => { const [해, 번] = 차수.split("-").map(Number); return [...String(제목).matchAll(/(?<!\d)(\d\d)\s*-\s*(\d{1,2})(?!\d)(?:\s*차?\s*[~,]\s*(?:\d\d-)?(\d{1,2})(?!\d))?/g)].some((m) => Number(m[1]) === 해 && 번 >= Number(m[2]) && 번 <= Number(m[3] || m[2])); };
  const 발주견줌 = (있는, 줄) => { const 원 = new Map(줄); return [...new Set([...원.keys(), ...Object.keys(있는.단)])].filter((c) => (원.get(c) || 0) !== (있는.단[c] || 0)); };
  async function 구매발주읽기(구매사들, 차수) {
    const 구 = await 목록화면("/System/Purchase/POList.aspx", 구매사들), 오늘 = new Date(), 달 = (n, 일 = 1) => ymd(new Date(오늘.getFullYear(), 오늘.getMonth() + n, 일)), 발주 = new Map();
    if (!구.사들.length) throw new Error("벤더피아 구매발주목록에 이 업체의 구매사가 없습니다.");
    for (const 사 of 구.사들) for (const [from, to] of [[달(-12), 달(-5, 0)], [달(-5), 달(13, 0)]]) for (const r of await 구.묻기(from, to, { ddlSupplier: 사 }, ["PO번호", "구매발주명", "구매사명", "입고창고", "발주일", "입고일", "단품코드", "발주수량"])) {
      if (!r.PO번호) continue;
      if (!발주.has(r.PO번호)) 발주.set(r.PO번호, { 번호: r.PO번호, 제목: r.구매발주명, 사: r.구매사명, 창고: r.입고창고, 발주일: r.발주일, 납기: r.입고일, 단: {} });
      const 단 = 발주.get(r.PO번호).단; 단[r.단품코드] = (단[r.단품코드] || 0) + (Number(String(r.발주수량).replace(/,/g, "")) || 0);
    }
    const 이름들 = (id) => [...([...구.src.querySelectorAll("select")].find((s) => s.name.endsWith(id)) || { options: [] }).options].map((o) => o.text.trim()).filter((t) => t && t !== "전체"), 들 = [...발주.values()];
    return { 발주: 들, 겹침: 들.filter((p) => 차수있나(p.제목, 차수)), 사들: 이름들("ddlSupplier").filter((t) => 구매사들.some((g) => g.replace(/\s+/g, "") === t.replace(/\s+/g, ""))), 창고들: 이름들("ddlWarehouse") };
  }
  const 겹침답 = (있는, 줄) => { const 다른 = 있는.length === 1 ? 발주견줌(있는[0], 줄) : []; return { 로그인: true, 번호: 있는.map((p) => p.번호).join(", "), 다른, 결과: 있는.length === 1 && !다른.length ? "등록됨" : "다름" }; };
  async function 구매발주올리기({ 구매사들, 차수, 제목, 사, 창고, 발주일, 납기, 줄, 파일 }, 알림) {
    const 날꼴 = /^\d{4}-\d\d-\d\d$/;
    if (!/^\d\d-\d{1,2}$/.test(차수) || !차수있나(제목, 차수) || !사 || !창고 || !날꼴.test(발주일) || !날꼴.test(납기) || !(파일 instanceof Uint8Array) || !Array.isArray(줄) || !줄.length || 줄.some(([c, n]) => !c || !(Number.isInteger(n) && n > 0))) return { 로그인: true, 결과: "안됨", 까닭: "등록할 값이 빠졌습니다" };
    알림("벤더피아에 같은 차수가 있는지 보는 중…");
    const 앞 = await 구매발주읽기(구매사들, 차수);
    if (앞.겹침.length) return 겹침답(앞.겹침, 줄);
    const url = "/System/Purchase/POUpload.aspx", 글 = await (await 벤더피아받기(url, { credentials: "include" }, "보호")).text(), src = new DOMParser().parseFromString(글, "text/html");
    if (src.getElementById("txtID")) return { 로그인: false };
    const 칸 = (id) => { const e = [...(src.forms[0] || { elements: [] }).elements].find((x) => x.id === id || (x.name || "").endsWith("$" + id)); if (!e || !e.name) throw Object.assign(new Error("구매발주 일괄등록 화면에 " + id + " 칸이 없습니다"), { 안보냄: true }); return e; };
    const 고르기 = (id, 이름) => { const o = [...칸(id).options].find((x) => x.text.replace(/\s+/g, "") === 이름.replace(/\s+/g, "")); if (!o) throw Object.assign(new Error("벤더피아 목록에 「" + 이름 + "」 이 없습니다"), { 안보냄: true }); return o.value; };
    const fd = formData(src), 단추 = 칸("btnUpload");
    if (!["submit", "image"].includes(단추.type)) throw Object.assign(new Error("구매발주 일괄등록의 저장 단추가 바뀌었습니다"), { 안보냄: true });
    fd.set(칸("tbPONm").name, 제목); fd.set(칸("ddlSupplier").name, 고르기("ddlSupplier", 사)); fd.set(칸("ddlWarehouse").name, 고르기("ddlWarehouse", 창고));
    fd.set(칸("dcPODt").name, 발주일); fd.set(칸("dcWarehousingDt").name, 납기);
    fd.set(칸("customFile").name, new Blob([파일], { type: "application/vnd.ms-excel" }), "PO_" + 차수 + ".xls");
    if (단추.type === "image") { fd.append(단추.name + ".x", "5"); fd.append(단추.name + ".y", "5"); } else fd.append(단추.name, 단추.value);
    알림("벤더피아에 등록하는 중…");
    const 알림뽑기 = (t) => [...t.matchAll(/alert\(\s*['"]([^'"]{1,120})['"]/g)].map((m) => m[1]), 늘 = new Set(알림뽑기(글));
    let 답글 = "";
    try { 답글 = await (await 벤더피아받기(url, { method: "POST", body: fd, credentials: "include" }, "보호")).text(); } catch (e) { 답글 = ""; }   /* 답을 못 받아도 들어갔을 수 있어 목록으로 확인 */
    알림("등록됐는지 확인하는 중…");
    const 뒤 = await 구매발주읽기(구매사들, 차수);
    if (뒤.겹침.length) return 겹침답(뒤.겹침, 줄);
    return { 로그인: true, 결과: 답글 ? "안됨" : "모름", 까닭: 알림뽑기(답글).filter((a) => !늘.has(a))[0] || (답글 ? "벤더피아가 등록하지 않았습니다" : "벤더피아 답을 받지 못했습니다") };
  }
  /* 12-29 [수입관리 라트생성] ⚠ 벤더피아 쓰기 예외 아홉 번째(단품Lot 만들기). 수입관리에서 사람이 「라트생성」 을 누를 때만.
     `{__vp:"구매발주", 일:"라트준비"|"라트만들기", 줄:[[단품코드, 수]], 송장}` → `{로그인, 결과, 까닭, 송장:{매입처번호: 송장번호}, 있는, 바코드:["단품코드\t라트번호\t바코드"]}`. 준비 = 조회만.
     길은 라트관리.js `바코드만들기` 와 같음(벤더피아 화면이 바뀌면 둘 다 고칠 것). 송장번호 = 매입처번호+오늘+차수 — 준비 때 정해 수입관리가 창고에 적어 두고 다시 부를 때 그대로 준다
     → 그 송장번호로 이미 만든 수를 세어 **모자란 만큼만** 만드니, 중간에 끊겨 다시 눌러도 두 번 안 만들어진다. */
  const 라트표 = (doc, 표) => {
    const 열쇠들 = [...doc.querySelectorAll(`#${표} th[data-ig*=":key:"]`)].map((h) => (h.dataset.ig.match(/:key:(\w+)/) || [])[1]);
    return [...doc.querySelectorAll(`#${표} tr[data-rowkey], #${표} tr[role="row"]`)].filter((tr) => tr.cells.length === 열쇠들.length && tr.cells[0].tagName === "TD").map((tr) => Object.fromEntries(열쇠들.map((k, i) => [k, tr.cells[i].textContent.trim()])));
  };
  let 라트중 = false;
  async function 라트(만들까, 줄, 송장, 알림) {
    if (!Array.isArray(줄) || !줄.length || 줄.some(([c, n]) => !c || !(Number.isInteger(n) && n > 0))) return { 로그인: true, 결과: "안됨", 까닭: "만들 단품과 수량이 없습니다" };
    if (라트중) return { 로그인: true, 결과: "안됨", 까닭: "라트를 만드는 중입니다. 잠시 뒤 다시 눌러 주세요" };
    라트중 = true; foreground++;
    try {
      const 수 = (t) => Number(String(t || "").replace(/,/g, "")) || 0, 맨 = (t) => String(t || "").trim().toLowerCase();
      const 문서 = async (주소, 표식, 몸) => {
        const 답 = await 벤더피아받기(주소, { credentials: "include", cache: "no-store", ...(몸 ? { method: "POST", body: 몸 } : {}) }, "보호"), 받은글 = await 답.text(), doc = new DOMParser().parseFromString(받은글, "text/html");
        if (doc.getElementById("txtID") || /location\.href\s*=\s*['"][^'"]*SignIn\.aspx/i.test(받은글)) throw Object.assign(new Error("로그인"), { 로그인: false });
        if (!답.ok || (표식 && !doc.getElementById(표식))) throw new Error("벤더피아 라트 화면을 받지 못했습니다");
        return doc;
      };
      알림("벤더피아 단품을 보는 중…");
      const 목 = await 문서("/System/Master/goodsLot.aspx", "ddlSupplier"), 단품들 = 라트표(목, "oGrid"), 회사 = ([...목.scripts].map((s) => s.textContent.match(/VP_PAGE_ACCOUNT='(\d+)\|/)).find(Boolean) || [])[1];
      if (!회사 || !단품들.length || ["goodsNo", "goodscd", "supplierNm", "optionvalue"].some((k) => !(k in 단품들[0]))) throw new Error("벤더피아 단품Lot 화면이 바뀌었습니다");
      const 매입처 = new Map([...목.getElementById("ddlSupplier").options].map((o) => [o.text.trim(), o.value])), 탈 = [], 것들 = [];
      for (const [코드, 양] of 줄) {
        const 맞 = 단품들.filter((x) => 맨(x.goodscd) === 맨(코드)), 번호 = 맞.length === 1 && 매입처.get(맞[0].supplierNm);
        if (맞.length !== 1) 탈.push(코드 + (맞.length ? "(옵션 여러 개)" : "(판매중 단품에 없음)")); else if (!/^\d+$/.test(번호 || "")) 탈.push(코드 + "(매입처번호 없음)");
        else 것들.push({ 코드, 양, 번호, 물음: { vendorCd: 회사, goodsNo: 맞[0].goodsNo, optionValue: 맞[0].optionvalue } });
      }
      if (탈.length) return { 로그인: true, 결과: "안됨", 까닭: "라트를 만들 수 없는 단품: " + 탈.join(", ") };
      const 길 = (쪽, 것, 더) => "/System/Master/" + 쪽 + "?" + new URLSearchParams({ ...것.물음, ...더 }), 송 = { ...송장 };
      for (const 번호 of new Set(것들.map((x) => x.번호))) if (!송[번호]) {
        if (만들까) return { 로그인: true, 결과: "안됨", 까닭: "송장번호가 정해지지 않았습니다. 다시 눌러 주세요" };
        const 확인길 = "/System/Stock/LotNoCheckingList.aspx", 오늘 = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }), 앞 = 번호 + 오늘.replace(/-/g, "");
        const 확 = await 문서(확인길, "txtInvoiceNo"), 글 = new URLSearchParams(new FormData(확.forms[0])), 이름 = (id) => 확.getElementById(id).name;
        글.set(이름("dcStartDt"), 오늘); 글.set(이름("dcEndDt"), 오늘); 글.set(이름("txtInvoiceNo"), 앞); 글.append(이름("btnSearch") + ".x", "5"); 글.append(이름("btnSearch") + ".y", "5");
        const 뒤 = await 문서(확인길, "txtInvoiceNo", 글);
        if (!뒤.querySelector('#oGrid th[data-ig*=":key:memo:"]')) throw new Error("벤더피아 Lot입고확인 화면이 바뀌었습니다");
        송[번호] = 앞 + (Math.max(0, ...라트표(뒤, "oGrid").filter((x) => x.memo.startsWith(앞)).map((x) => Number(x.memo.slice(앞.length))).filter(Number.isInteger)) + 1);
      }
      let 있는 = 0; const 바코드 = [];
      for (const [i, 것] of 것들.entries()) {
        알림((만들까 ? "라트를 만드는 중… " : "라트를 보는 중… ") + (i + 1) + "/" + 것들.length);
        const 내것 = async () => 라트표(await 문서(길("goodsLotPopup.aspx", 것), "hdLotNo"), "oGrid").filter((x) => x.memo === 송[것.번호]), 합 = (l) => l.reduce((a, x) => a + 수(x.qty), 0);
        let 들 = 만들까 || 송장[것.번호] ? await 내것() : [];
        if (만들까) {
          while (합(들) < 것.양) {
            const 앞 = 합(들), 주소 = 길("goodsLotAddPopup.aspx", 것, { LotNo: "" }), doc = await 문서(주소, "tbLotNo"), [번, 수칸, 송칸, 저장] = ["tbLotNo", "tbSeq", "tbMemo", "btnSave"].map((id) => doc.getElementById(id));
            if (!번.value || !수칸 || !송칸 || !저장 || (doc.querySelector('[name$="$hdMODE"]') || {}).value !== "NEW") throw new Error("벤더피아 Lot 등록 화면이 바뀌어 보내지 않았습니다");
            const 글 = new URLSearchParams(new FormData(doc.forms[0])); 글.set(수칸.name, String(Math.min(999, 것.양 - 앞))); 글.set(송칸.name, 송[것.번호]); 글.append(저장.name + ".x", "5"); 글.append(저장.name + ".y", "5");
            try { await 문서(주소, "", 글); } catch (e) { if (e.로그인 === false) throw e; }   /* 답을 못 받아도 들어갔을 수 있어 목록으로 확인 */
            들 = await 내것();
            if (합(들) <= 앞) return { 로그인: true, 결과: "안됨", 까닭: 것.코드 + " 라트가 만들어지지 않았습니다", 송장: 송 };
          }
          if (합(들) !== 것.양) return { 로그인: true, 결과: "다름", 까닭: 것.코드 + " 라트가 " + 합(들) + "장입니다(발주 " + 것.양 + ")", 송장: 송 };
          for (const x of [...들].reverse()) {   /* 벤더피아 목록은 새것부터 — 순서는 엑셀 보기용일 뿐 */
            const 주소 = 길("goodsLotPopup.aspx", 것), doc = await 문서(주소, "hdLotNo"), 글 = new URLSearchParams(new FormData(doc.forms[0]));
            글.set(doc.getElementById("hdLotNo").name, x.lotNo); 글.append(doc.getElementById("btnLotDetailSearch").name, "Button");
            const 줄들 = 라트표(await 문서(주소, "hdLotNo", 글), "dGrid").filter((r) => r.lotNo === x.lotNo && r.barcode);
            if (줄들.length !== 수(x.qty)) throw new Error(것.코드 + " 바코드를 다 읽지 못했습니다. 다시 눌러 주세요");
            바코드.push(...줄들.sort((a, b) => Number(a.seqNo) - Number(b.seqNo)).map((r) => [것.코드, x.lotNo, r.barcode].join("\t")));
          }
        }
        있는 += 합(들);
      }
      return { 로그인: true, 결과: 만들까 ? "만듦" : "준비됨", 송장: 송, 있는, 바코드 };
    } finally { foreground--; 라트중 = false; }
  }
  /* 12-28 [수입관리 발주추천] `{__vp:"발주자료찾기", 표, 구매사들, 코드들}` → `{__vp:"발주자료답", 표, 로그인, 부, 단, 발주, 끝}`. 조회만. 단가·고객은 안 건넨다.
     부 = 출고 기간의 첫날들(1·2·3·4·6·12개월 전) · 단 = {단품코드: [양품수(창고 합, 재고조회에 없으면 null), 기간마다 출고수량…]}(물은 코드만)
     발주 = 아직 안 들어온 구매발주 [{제목, 도착(입고예정일), 단: {코드: 남은 수}}] · 제목들 = 최근 1년 구매발주명(차수를 정할 때 씀)
     출고 = 출고조회(송장등록일) 매입처 전체 — 같은 단품이 예전 매입처 이름으로 나간 줄도 있어 매입처로 거르면 빠진다. 한 번에 반년을 물으면 40초라 두 달씩. */
  async function 발주자료받기(구매사들, 코드들, 알림) {
    const 수 = (t) => Number(String(t || "").replace(/,/g, "")) || 0, 오늘 = new Date();
    const 달전 = (n) => { const d = new Date(오늘.getFullYear(), 오늘.getMonth() - n, 1); d.setDate(Math.min(오늘.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return ymd(d); };
    const 부 = [1, 2, 3, 4, 6, 12].map(달전), 단 = Object.fromEntries(코드들.map((c) => [c, [null, ...부.map(() => 0)]])), 발주 = new Map(), 제목들 = new Set();
    const 화면 = (url) => 목록화면(url, 구매사들);
    foreground++;
    try {
      if (코드들.length) {
      알림("양품수량을 받는 중…");
      const 재 = await 화면("/System/Stock/StockList.aspx");
      for (const 사 of 재.사들) for (const r of await 재.묻기("", "", { ddlSupplier: 사, ddlStatus: "전체" }, ["단품코드", "양품수"])) if (단[r.단품코드]) 단[r.단품코드][0] = (단[r.단품코드][0] || 0) + 수(r.양품수);
      }
      알림("구매발주를 받는 중…");
      const 구 = await 화면("/System/Purchase/POList.aspx"), 반 = ymd(new Date(new Date(부[4] + "T00:00:00").getTime() - 864e5));
      for (const 사 of 구.사들) for (const [from, to] of [[부[5], 반], [부[4], ymd(오늘)]]) for (const r of await 구.묻기(from, to, { ddlSupplier: 사 }, ["PO번호", "구매발주명", "입고일", "단품코드", "발주수량", "입고수량", "입고여부"])) {
        제목들.add(r.구매발주명); const 남 = 수(r.발주수량) - 수(r.입고수량); if (r.입고여부 === "Y" || 남 <= 0) continue;
        const k = r.PO번호 + "|" + r.입고일; if (!발주.has(k)) 발주.set(k, { 제목: r.구매발주명, 도착: r.입고일, 단: {} }); const m = 발주.get(k).단; m[r.단품코드] = (m[r.단품코드] || 0) + 남;
      }
      if (!코드들.length) return { 로그인: true, 부, 단, 발주: [...발주.values()], 제목들: [...제목들] };   /* 차수만 볼 때 = 구매발주만 */
      const 출 = await 화면("/System/Stock/DeliveryQty.aspx"), 끝들 = [ymd(오늘), ...[부[0], 부[1], 부[2], 부[3], 부[4], 달전(8), 달전(10)].map((d) => ymd(new Date(new Date(d + "T00:00:00").getTime() - 864e5)))], 첫들 = [...부.slice(0, 5), 달전(8), 달전(10), 부[5]];
      for (let i = 0; i < 첫들.length; i++) {
        알림("출고수량을 받는 중… " + (i + 1) + "/" + 첫들.length);
        for (const r of await 출.묻기(첫들[i], 끝들[i], {}, ["단품코드", "합계"])) if (단[r.단품코드]) 부.forEach((b, j) => { if (첫들[i] >= b) 단[r.단품코드][j + 1] += 수(r.합계); });
      }
      return { 로그인: true, 부, 단, 발주: [...발주.values()], 제목들: [...제목들] };
    } catch (e) { if (e.로그인 === false) return { 로그인: false }; throw e; } finally { foreground--; }
  }
  /* 12-28 [수입관리 단품 단추 「입고전」] 아직 안 들어온 구매발주(입고여부 「미입고」, 모든 구매사)를 단품코드별로 더함 → ["단품코드\t남은 수량\t구매사명\t구매발주명"]. 조회만, 단가는 안 읽음.
     벤더피아가 「입고」 로 닫은 줄은 덜 들어왔어도 안 셈(2026년 5,863줄 중 23줄) — 발주추천의 기발주와 같은 규칙.
     shortcut: 미입고 700줄까지(12-28 에 287줄), 넘으면 못 받았다고 알림 — 그때 구매사별로 나눠 물을 것 */
  async function 입고전발주() {
    const 수 = (t) => Number(String(t || "").replace(/,/g, "")) || 0, 오늘 = new Date(), 단 = new Map();
    const 구 = await 목록화면("/System/Purchase/POList.aspx", []);
    for (const r of await 구.묻기("2000-01-01", ymd(new Date(오늘.getFullYear() + 1, 오늘.getMonth(), 1)), { ddlWarehousingYn: "false" }, ["단품코드", "발주수량", "입고수량", "입고여부", "구매사명", "구매발주명"])) {
      const c = r.단품코드.trim(), 꼬 = [r.구매사명, r.구매발주명].map((t) => String(t || "").replace(/\s+/g, " ").trim()).join("\t"), 열 = c + "\n" + 꼬, 남 = 수(r.발주수량) - 수(r.입고수량);
      if (c && r.입고여부 !== "Y" && 남 > 0) 단.set(열, (단.get(열) || 0) + 남);
    }
    if (!단.size) throw new Error("받은 발주가 없음");   // 오류 쪽도 0줄로 읽힌다 — 빈 값으로 창고를 덮지 않게
    return [...단].map(([열, n]) => 열.replace("\n", "\t" + n + "\t"));
  }
  async function 발주명들(구매사들, from, to) {
    const url = "/System/Purchase/POList.aspx", cfg = { nameCol: "단품명", rowCnt: "700", passes: 2, serverSelect: ["구매사명", "ddlSupplier"] }, 이름 = new Map(), 앞 = new Date(from);
    앞.setMonth(앞.getMonth() - 6);
    const src = new DOMParser().parseFromString(await (await 벤더피아받기(url, { credentials: "include" }, "사람")).text(), "text/html");
    const 고르기 = [...src.querySelectorAll("select")].find((s) => /ddlSupplier$/.test(s.name));
    for (const o of 고르기.options) if (구매사들.has(o.text.replace(/\s+/g, ""))) {
      const 열쇠 = PREFIX + [url, cfg.nameCol, "{}", o.value, ymd(앞), to].join("|");
      try {
        await list(cfg, url, o.value, { from: ymd(앞), to }, (heads, rows) => {
          const [번, 명] = ["PO번호", "구매발주명"].map((h) => heads.indexOf(h));
          if (rows.length && (번 < 0 || 명 < 0)) throw new Error("구매발주목록 표의 칸이 바뀌었습니다.");
          for (const x of rows) 이름.set(x[번], x[명]);
        }, undefined, src);
      } finally { if (store) await store.remove(열쇠); }   /* 단가가 든 목록 — 남기지 않는다 */
    }
    return 이름;
  }
  const 찾기읽기 = async (url, opt) => { const t = await (await 벤더피아받기(url, { credentials: "include", ...opt }, "사람")).text(); return new DOMParser().parseFromString(t, "text/html"); };
  let 숨 = () => {};   /* 목록을 여러 번 나눠 받는 동안에도 진행 글을 다시 보냄 — 벤더피아실시간.js 는 90초 동안 글이 없으면 끊음 */
  const 말이음 = (알림) => { let 말 = ""; 숨 = () => { if (말) 알림(말); }; return (t) => { 말 = t; 알림(t); }; };
  const 찾기화면 = async (url, 칸들, 줄수 = 700) => {
    const src = await 찾기읽기(url), 칸 = (id) => src.getElementById(id);
    if (!칸("btnSearch")) throw Object.assign(new Error("로그인"), { 로그인: false });
    const 값 = (id, 글) => { const o = [...칸(id).options].find((x) => x.text.trim() === 글); if (!o) throw new Error("벤더피아 찾기 칸에 " + 글 + " 없음"); return o.value; };
    const 묻 = async (from, to, 고르기) => {
      const fd = formData(src), b = 칸("btnSearch").name;
      fd.set(칸("dcStartDt").name, from); fd.set(칸("dcEndDt").name, to); fd.set(칸("ddlRowCnt").name, 값("ddlRowCnt", String(줄수)));
      for (const [id, v] of Object.entries(고르기)) fd.set(칸(id).name, v);
      fd.append(b + ".x", "5"); fd.append(b + ".y", "5");
      숨();
      const d = await 찾기읽기(url, { method: "POST", body: fd }), 줄 = [...d.querySelectorAll("tr")], 맞 = (h) => 칸들.every(([이름]) => h.includes(이름));
      const 머리줄 = 줄.find((tr) => tr.cells.length > 15 && 맞([...tr.cells].map((c) => c.textContent.trim())));
      if (!머리줄) { if (d.getElementById("txtID")) throw Object.assign(new Error("로그인"), { 로그인: false }); throw new Error("벤더피아 표의 칸이 바뀌었습니다."); }
      const h = [...머리줄.cells].map((c) => c.textContent.trim()), 자리 = 칸들.map(([이름, 끝]) => 끝 ? h.lastIndexOf(이름) : h.indexOf(이름));
      return 줄.filter((tr) => tr !== 머리줄 && tr.cells.length === h.length && !tr.querySelector("th")).map((tr) => 자리.map((i) => tr.cells[i].textContent.trim()));
    };
    /* 700줄(줄수)이 차면 등록기간을 반씩 */
    const 반씩 = async (from, to, 고르기) => {
      const r = await 묻(from, to, 고르기); if (r.length < 줄수) return r;
      if (from >= to) throw new Error("벤더피아 목록이 하루에 " + 줄수 + "줄을 넘음: " + from);
      const 날 = (n) => new Date(n).toISOString().slice(0, 10), 가 = Date.parse(from), 반 = 가 + Math.floor((Date.parse(to) - 가) / 2 / 864e5) * 864e5;
      return [...await 반씩(from, 날(반), 고르기), ...await 반씩(날(반 + 864e5), to, 고르기)];
    };
    return { 값, 반씩, 이름들: (id) => [...칸(id).options].map((x) => x.text.trim()).filter((x) => x && x !== "전체"), 나눠: async (from, to, 고르기, 가름, 만, 더) => {
      const 다 = await 묻(from, to, 고르기);
      if (다.length < 700) return 다;
      const 모 = [];
      for (const o of [...칸(가름).options].filter((x) => x.text.trim() !== "전체" && (!만 || 만.has(x.text.trim())))) {
        let r = await 묻(from, to, { ...고르기, [가름]: o.value });
        if (r.length >= 700 && 더 && !(더 in 고르기)) { r = []; for (const p of [...칸(더).options].filter((x) => x.text.trim() !== "전체")) { const q = await 묻(from, to, { ...고르기, [가름]: o.value, [더]: p.value }); if (q.length >= 700) throw new Error("벤더피아 목록이 700줄을 넘음: " + o.text.trim() + ", " + p.text.trim()); r.push(...q); } }
        if (r.length >= 700 && !(더 && !(더 in 고르기))) throw new Error("벤더피아 목록이 700줄을 넘음: " + o.text.trim());
        모.push(...r);
      }
      if (!만 && 모.length < 700) throw new Error("벤더피아 목록을 나눠 받지 못함");
      return 모;
    } };
  };
  /* 2027-01-01 입력폼 「벤더피아 새 상품」 — 매입처마다 {매입처, 단품:[[단품코드,단품명,매입처,분류,판매상태]…], 상품:[[상품코드,상품명,판매상태,[단품코드…],[매입처…]]…]}. 같은 단품이 둘이면 코드도 두 번. 금액은 안 받음. 조회만 */
  async function 새상품받기(매입처들, 알림) {
    foreground++;
    try {
      const 단 = await 찾기화면("/System/Master/goods.aspx", [["단품코드"], ["단품명"], ["매입처명"], ["단품분류"], ["판매상태"]]);
      const 상 = await 찾기화면("/System/Master/salesGoods.aspx", [["상품코드"], ["상품명"], ["판매상태"], ["단품코드"], ["매입처명"]]);
      const 들 = 단.이름들("ddlSupplier"), 자료 = [], 못받음 = 매입처들.filter((v) => !들.includes(v)), 받을 = 매입처들.filter((v) => 들.includes(v)), d = new Date(), 오늘 = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
      for (const [i, 매입처] of 받을.entries()) {
        알림("새 상품을 받는 중… " + (i + 1) + "/" + 받을.length);
        const 단품 = await 단.반씩("2015-01-01", 오늘, { ddlSupplier: 단.값("ddlSupplier", 매입처), ddlStatus: 단.값("ddlStatus", "전체") });
        const 줄 = await 상.반씩("2015-01-01", 오늘, { ddlSupplier: 상.값("ddlSupplier", 매입처), ddlStatus: 상.값("ddlStatus", "전체") }), 본 = new Set(), 상품 = [];
        for (const [코드, 명, 상태, 단품들, 처들] of 줄) { const 조 = (v) => v.split("+").map((x) => x.trim()), x = [코드, 명, 상태, 조(단품들), 조(처들)], k = JSON.stringify([코드, 상태, x[3], x[4]]); if (!본.has(k)) { 본.add(k); 상품.push(x); } }
        자료.push({ 매입처, 단품, 상품 });
      }
      return { 로그인: true, 매입처들: 들, 못받음, 자료 };
    } catch (e) { if (e.로그인 === false) return { 로그인: false }; throw e; } finally { foreground--; }
  }
  /* 2027-01-01 [입력폼 벤더피아 주문] `{__vp:"출고주문찾기", 표, 날}` → `{__vp:"출고주문답", 표, 로그인, 주문, 까닭}`. 조회만. 그날(배송출발일) 나간 주문.
     주문 = [[주문번호(벤더피아 안 번호), CS, 몰, 상품코드, 상품명, 수량, [[단품코드, 단품명, 수량, 매입처]…], 판매금액(주문관리에서 못 찾으면 null), 나눔(없으면 null), 주문확정일(마감관리 「주문처리일」)]…]
     나눔 = 이 날짜에 주문의 단품이 다 나가지 않은 주문만 [아직 안 나간 단품(글), 앞서 나간 [[날짜, 단품코드, 단품명, 수량, 매입처]…], 뒤에 나간 [[날짜, 단품코드, 단품명, 수량]…]]. 주문관리 「단품구성」 과 견주고, 다른 날짜는 배송관리를 상품명·몰로 다시 찾음. CS 주문은 안 봄.
     배송관리(주문·단품) + 마감관리(매입처, 배송번호로 이음) + 주문관리(상품코드, 주문등록일마다 — 배송관리에는 상품코드가 없고 같은 이름의 상품코드가 여럿이라 이름으로 못 찾음).
     ⚠ 고객 이름·전화·주소·몰 주문번호는 읽지도 건네지도 않는다. 목록은 700줄까지만 나와서, 차면 배송사(주문관리는 몰)마다 나눠 받는다.
     ⚠ 여기에 `쉬기`(타이머)를 넣지 말 것 — 이 탭은 숨어 있어 크롬이 타이머를 1분까지 늦춘다. */
  async function 출고주문받기(날, 알림) {
    if (!/^\d{4}-\d\d-\d\d$/.test(날)) throw new Error("날짜가 이상함");
    foreground++; 알림 = 말이음(알림);
    try {
      알림("그날 나간 단품을 받는 중…");
      const 배 = await 찾기화면("/System/Delivery/firmDvList.aspx", [["CS"], ["주문번호", 1], ["상품명"], ["몰"], ["상태"], ["배송번호"], ["주문등록일"], ["단품코드"], ["단품명"], ["수량"], ["배송출발"]]);
      const 단품들 = await 배.나눠(날, 날, { ddlDayGb: 배.값("ddlDayGb", "배송출발일") }, "ddlDeliveryCo", null, "ddlMall");
      if (!단품들.length) return { 로그인: true, 주문: [] };
      알림("단품별 매입처를 받는 중…");
      const 마 = await 찾기화면("/System/Delivery/closeList.aspx", [["배송번호"], ["단품코드"], ["매입처"], ["단품명"], ["주문처리일"]]);
      const 마감 = async (날) => new Map((await 마.나눠(날, 날, {}, "ddlDeliveryCo", null, "ddlSupplier")).map((r) => [r[0] + "|" + r[1], r])), 매입처 = await 마감(날), 낱이름 = new Map();
      const 주문 = new Map(), 물을 = new Map(), 등록일 = new Map(), 구성 = new Map();
      for (const [cs, 번, 명, 몰, 상태, 배송, 등록, 코드, 단명, 수] of 단품들) {
        if (!주문.has(번)) { 주문.set(번, [번, cs, 몰, "", 명, 0, [], null, null, ""]); 등록일.set(번, 등록.slice(0, 10)); }
        주문.get(번)[6].push([코드, 단명, Number(수.replace(/,/g, "")) || 0, (매입처.get(배송 + "|" + 코드) || [])[2] || ""]);
        주문.get(번)[9] = 주문.get(번)[9] || (매입처.get(배송 + "|" + 코드) || [])[4] || "";
        낱이름.set(번, [...(낱이름.get(번) || []), (매입처.get(배송 + "|" + 코드) || [])[3] || ""]);
        const k = 등록.slice(0, 10) + "|" + 상태; if (!물을.has(k)) 물을.set(k, [등록.slice(0, 10), 상태, new Set()]); 물을.get(k)[2].add(몰);
      }
      const 판 = await 찾기화면("/System/Sales/orderMst.aspx", [["주문번호"], ["상품코드"], ["수량"], ["판매금액"], ["단품구성"]]);
      let i = 0;
      for (const [등록, 상태, 몰들] of 물을.values()) {
        알림("주문을 받는 중… " + (++i) + "/" + 물을.size);
        for (const [번, 코드, 수, 금, 구] of await 판.나눠(등록, 등록, { ltbStatus: 판.값("ltbStatus", 상태) }, "ddlMall", 몰들, "ddlDCo")) { const o = 주문.get(번); if (o) { o[3] = 코드; o[5] = Number(수.replace(/,/g, "")) || 0; o[7] = Number(금.replace(/,/g, "")) || 0; 구성.set(번, 구); } }
      }
      /* 나눠 나간 주문. 배송관리의 「단품명」 에는 주문의 단품이 모두 적혀 있어 마감관리의 단품명을 씀 */
      const 수값 = (v) => Number(v.replace(/,/g, "")) || 0, 줄임 = (v) => v.replace(/\s+/g, " ").replace(/ ?\+ ?/g, "+").trim();   /* + 앞뒤 빈칸이 주문관리와 마감관리에서 다름 */
      const 남은 = (구, 이름들) => { let s = "+" + 줄임(구) + "+"; for (const n of 이름들.map(줄임).filter(Boolean).sort((a, b) => b.length - a.length)) { const k = s.indexOf("+" + n + "+"); if (k >= 0) s = s.slice(0, k) + s.slice(k + n.length + 1); } s = s.replace(/^\++|\++$/g, ""); return s === 줄임(구) ? "" : s; };   /* 단품명 안에도 + 가 있어 쪼개지 않고 뺌 · 하나도 안 맞으면 손으로 적은 구성(기타 상품)이라 비교하지 않음 */
      const 모자람 = (o) => { const m = new Map(); for (const x of o[6]) m.set(x[0], (m.get(x[0]) || 0) + x[2]); return 남은(구성.get(o[0]), 낱이름.get(o[0])) || [...m.values()].some((n) => n < o[5]); };
      const 나눈것 = [...주문.values()].filter((o) => !o[1] && 구성.get(o[0]) && 낱이름.get(o[0]).every(Boolean) && 모자람(o)), 찾은 = new Map(), 날마감 = new Map(), d = new Date(), 오늘 = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
      for (const [j, o] of 나눈것.entries()) {
        알림("나눠 나간 주문을 확인하는 중… " + (j + 1) + "/" + 나눈것.length);
        const k = JSON.stringify([등록일.get(o[0]), o[2], o[4]]), 앞 = [], 뒤 = [], 이름들 = [...낱이름.get(o[0])];
        if (!찾은.has(k)) 찾은.set(k, await 배.반씩(등록일.get(o[0]), 오늘 > 날 ? 오늘 : 날, { ddlDayGb: 배.값("ddlDayGb", "배송출발일"), tbSGoodsNm: o[4], ...(o[2] ? { ddlMall: 배.값("ddlMall", o[2]) } : {}) }));
        for (const [, 번, , , , 배송, , 코드, , 수, 출발] of 찾은.get(k)) {
          const 출 = 출발.slice(0, 10); if (번 !== o[0] || !출 || 출 === 날) continue;
          if (!날마감.has(출)) 날마감.set(출, await 마감(출));
          const r = 날마감.get(출).get(배송 + "|" + 코드) || []; 이름들.push(r[3] || "");
          (출 < 날 ? 앞 : 뒤).push([출, 코드, r[3] || "", 수값(수), ...(출 < 날 ? [r[2] || ""] : [])]);
        }
        const 남 = 남은(구성.get(o[0]), 이름들);
        if (남 || 앞.length || 뒤.length) o[8] = [남, 앞, 뒤];
      }
      return { 로그인: true, 주문: [...주문.values()] };
    } catch (e) { if (e.로그인 === false) return { 로그인: false }; throw e; } finally { foreground--; }
  }
  /* 2027-01-02 [입력폼 벤더피아 주문 — 수주] `{__vp:"확정주문찾기", 표, 날}` → `{__vp:"확정주문답", 표, 로그인, 주문, 반품, 까닭}`. 조회만.
     주문 = 그날 주문확정된 주문 [[주문번호, CS, 몰, 상품코드, 상품명, 수량, [[단품코드, 단품명, 수량, 매입처]…], 판매금액, 배송출발일(단품이 모두 나갔을 때만), 주문등록일]…]
       = 배송스케줄(확정일, 아직 안 나간 단품) + 마감관리(그날부터 오늘까지 나간 것 중 「주문처리일」 이 그날). 배송스케줄과 「주문확정」 화면에는 나간 주문이 없어 둘을 더해야 함. 확정 뒤 취소된 주문은 둘 다에 없음.
     반품 = 그날 등록된 CS 「반품」 [[주문번호, 원래 주문번호, 원래 배송출발일, 배송상태, 몰, 상품코드, 상품명, 수량, 판매금액]…]. 반품은 새 주문번호, 「고유번호」 = 원래 고유번호 + _R.
     `{__vp:"주문추적찾기", 표, 번호들, 확정부터, 나감부터, 취소부터}` → `{__vp:"주문추적답", 표, 로그인, 남은:{주문번호: 단품글}, 나감:{주문번호: 배송출발일}, 취소:[[주문번호, 배송상태, 배송출발일, 몰, 상품코드, 상품명, 수량, 판매금액]…]}`. 남은·나감 = 번호들 만.
     ⚠ 고유번호(몰 주문번호)는 원래 주문을 찾을 때만 쓰고 건네지 않는다. 취소는 주문번호가 그대로이고 CS 칸만 「취소」. */
  const 오늘글 = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-"); };
  const 날더 = (날, n) => new Date(Date.parse(날) + n * 864e5).toISOString().slice(0, 10), 셈수 = (v) => Number(String(v).replace(/,/g, "")) || 0;
  const 해붙임 = (md, 기준) => !/^\d\d-\d\d$/.test(md) ? "" : md <= 기준.slice(5) ? 기준.slice(0, 5) + md : Number(기준.slice(0, 4)) - 1 + "-" + md;   /* 벤더피아 목록의 날짜는 MM-DD 뿐 */
  const 단품글 = (L) => { const m = new Map(); for (const [c, n] of L) m.set(c, (m.get(c) || 0) + n); return [...m].map(([c, n]) => c + "*" + n).sort().join(","); };
  const 나간날들 = new Map();   /* 지난 날은 다시 안 물음, 오늘 것은 3분 */
  async function 그날마감(날) {
    const 전 = 나간날들.get(날); if (전 && (전.날 > 날 || Date.now() - 전.때 < 180000)) return 전.줄;
    const 마 = await 찾기화면("/System/Delivery/closeList.aspx", [["주문번호"], ["배송번호"], ["주문처리일"], ["매입처"], ["단품코드"], ["단품명"], ["수량"]]), 담 = { 날: 오늘글(), 때: Date.now() };
    담.줄 = await 마.나눠(날, 날, {}, "ddlDeliveryCo", null, "ddlSupplier"); 나간날들.set(날, 담); return 담.줄;
  }
  async function 확정주문받기(날, 알림) {
    if (!/^\d{4}-\d\d-\d\d$/.test(날)) throw new Error("날짜가 이상함");
    foreground++; 알림 = 말이음(알림);
    try {
      알림("확정된 주문을 받는 중…");
      const 오늘 = 오늘글(), 주문 = new Map(), 물을 = new Map(), 담 = (번, cs, 몰, 명, 등록, 상태, 단품) => {
        if (!주문.has(번)) 주문.set(번, [번, cs, 몰, "", 명, 0, [], null, "", 등록]); 주문.get(번)[6].push(단품);
        if (!등록) return; const k = 등록 + "|" + 상태; if (!물을.has(k)) 물을.set(k, [등록, 상태, new Set()]); 물을.get(k)[2].add(몰);
      };
      const 스 = await 찾기화면("/System/Sales/deliveryList.aspx", [["주문번호"], ["CS"], ["배송상태"], ["몰"], ["등록일"], ["상품명"], ["매입처"], ["단품코드"], ["단품명"], ["단품수"]], 2000), 안나간 = new Set();
      for (const [번, cs, 상태, 몰, 등록, 명, 처, 코드, 단명, 수] of await 스.반씩(날, 날, {})) { 안나간.add(번); 담(번, cs, 몰, 명, 해붙임(등록, 날), 상태, [코드, 단명, 셈수(수), 처]); }
      for (let d = 날; d <= 오늘; d = 날더(d, 1)) {
        알림("확정된 주문 중 나간 것을 찾는 중… " + d);
        const 줄 = (await 그날마감(d)).filter((r) => r[2] === 날); if (!줄.length) continue;
        const 배 = await 찾기화면("/System/Delivery/firmDvList.aspx", [["CS"], ["상품명"], ["몰"], ["상태"], ["배송번호"], ["주문등록일"]]), 배송 = new Map((await 배.나눠(d, d, { ddlDayGb: 배.값("ddlDayGb", "배송출발일") }, "ddlDeliveryCo", null, "ddlMall")).map((r) => [r[4], r]));
        for (const [번, 배번, , 처, 코드, 단명, 수] of 줄) {
          const r = 배송.get(배번) || ["", "", "", "", "", ""];   /* 배송관리에 없으면 상품코드가 빈 채로 남아 확인 필요로 감 */
          담(번, r[0], r[2], r[1], r[5].slice(0, 10), r[3], [코드, 단명, 셈수(수), 처]); if (!안나간.has(번)) 주문.get(번)[8] = d;
        }
      }
      const 판 = await 찾기화면("/System/Sales/orderMst.aspx", [["주문번호"], ["상품코드"], ["수량"], ["판매금액"]]), 채움 = async (등록, 고르기, 몰들) => { for (const [번, 코드, 수, 금] of await 판.나눠(등록, 등록, 고르기, "ddlMall", 몰들.has("") ? null : 몰들, "ddlDCo")) { const o = 주문.get(번); if (o) { o[3] = 코드; o[5] = 셈수(수); o[7] = 셈수(금); } } };
      let i = 0;
      for (const [등록, 상태, 몰들] of 물을.values()) { 알림("주문을 받는 중… " + (++i) + "/" + 물을.size); await 채움(등록, { ltbStatus: 판.값("ltbStatus", 상태) }, 몰들); }
      const 빈 = new Map(); for (const o of 주문.values()) if (!o[3] && o[9]) { if (!빈.has(o[9])) 빈.set(o[9], new Set()); 빈.get(o[9]).add(o[2]); }   /* 단품마다 배송상태가 다른 주문 */
      for (const [등록, 몰들] of 빈) await 채움(등록, {}, 몰들);
      알림("반품을 받는 중…");
      const 반 = await 찾기화면("/System/Sales/orderMst.aspx", [["주문번호"], ["고유번호"], ["CS"], ["배송상태"], ["출발일"], ["몰"], ["상품코드"], ["상품명"], ["수량"], ["판매금액"]]), 반품 = [];
      for (const [번, 고유, , 상태, , 몰, 코드, 명, 수, 금] of await 반.반씩(날, 날, { ltbCSType: 반.값("ltbCSType", "반품") })) {
        const 원번 = 고유.replace(/_R\d*$/, ""), 원 = 원번 === 고유 || !원번 ? null : (await 반.반씩(날더(날, -365), 날, { tbSUniqueNo: 원번 })).find((r) => r[1] === 원번);
        반품.push([번, 원 ? 원[0] : "", 원 ? 해붙임(원[4], 오늘) : "", 상태, 몰, 코드, 명, 셈수(수), 셈수(금)]);
      }
      return { 로그인: true, 주문: [...주문.values()], 반품 };
    } catch (e) { if (e.로그인 === false) return { 로그인: false }; throw e; } finally { foreground--; }
  }
  async function 주문추적(번호들, 확정부터, 나감부터, 취소부터, 알림) {
    if (![확정부터, 나감부터, 취소부터].every((d) => /^\d{4}-\d\d-\d\d$/.test(d))) throw new Error("날짜가 이상함");
    foreground++; 알림 = 말이음(알림);
    try {
      const 오늘 = 오늘글(), 볼 = new Set(번호들), 모 = new Map(), 나감 = {};
      알림("전에 확정된 주문을 확인하는 중…");
      if (볼.size) {
        const 스 = await 찾기화면("/System/Sales/deliveryList.aspx", [["주문번호"], ["단품코드"], ["단품수"]], 2000);
        for (const [번, 코드, 수] of await 스.반씩(확정부터, 오늘, {})) if (볼.has(번)) { if (!모.has(번)) 모.set(번, []); 모.get(번).push([코드, 셈수(수)]); }
        for (let d = 나감부터; d <= 오늘; d = 날더(d, 1)) { 알림("배송출발을 확인하는 중… " + d); for (const [번] of await 그날마감(d)) if (볼.has(번)) 나감[번] = d; }
      }
      알림("취소를 확인하는 중…");
      const 판 = await 찾기화면("/System/Sales/orderMst.aspx", [["주문번호"], ["배송상태"], ["출발일"], ["몰"], ["상품코드"], ["상품명"], ["수량"], ["판매금액"]]);
      const 취소 = (await 판.반씩(취소부터, 오늘, { ltbCSType: 판.값("ltbCSType", "취소") })).map(([번, 상태, 출발, 몰, 코드, 명, 수, 금]) => [번, 상태, 해붙임(출발, 오늘), 몰, 코드, 명, 셈수(수), 셈수(금)]);
      return { 로그인: true, 남은: Object.fromEntries([...모].map(([번, L]) => [번, 단품글(L)])), 나감, 취소 };
    } catch (e) { if (e.로그인 === false) return { 로그인: false }; throw e; } finally { foreground--; }
  }
  if (typeof addEventListener === "function" && typeof location === "object" && /^https:\/\/(www\.)?vendorpia\.com$/.test(location.origin)) {
    const 깃집 = "https://vivivic-cloud.github.io";
    const 연쪽 = () => { try { const o = window.top.opener; return o && !o.closed ? o : null; } catch (e) { return null; } };
    /* 갱신 = 이 쪽에서 목록을 새로 받을 수 있음(goods.js `VP목록갱신`) · 로그인칸 = 벤더피아 로그인 화면 (12-26 공용 「벤더피아 업데이트」) */
    const 인사말 = () => ({ __vp: "단품창", 갱신: typeof window.VP목록갱신 === "function", 로그인칸: !!document.getElementById("txtID") });
    const 인사 = () => { const o = 연쪽(); if (o) try { o.postMessage(인사말(), 깃집); } catch (e) {} };
    인사(); setInterval(인사, 2000);
    addEventListener("message", (e) => {
      if (e.origin !== 깃집 || !e.data || !e.source) return;
      if (e.data.__vp === "단품안녕") { try { e.source.postMessage(인사말(), 깃집); } catch (er) {} return; }
      const 표 = String(e.data.표 || "").slice(0, 40);
      if (e.data.__vp === "목록갱신") {      // 단품·재고·상품을 모두 새로 받아 공용 창고에 저장(goods.js) — 이 길로는 진행 글과 됨·까닭만 건넨다
        const 답 = (x) => { try { e.source.postMessage({ __vp: "목록갱신답", 표, ...x }, 깃집); } catch (er) {} };
        if (typeof window.VP목록갱신 !== "function") { 답({ 됨: false, 까닭: "벤더피아 단품관리 화면이 아닙니다" }); return; }
        window.VP목록갱신((말) => 답({ 말 })).then(답, (er) => 답({ 됨: false, 까닭: String(er && er.message || er).slice(0, 80) }));
        return;
      }
      if (e.data.__vp === "구매입고찾기") {
        const 답 = (x) => { try { e.source.postMessage({ __vp: "구매입고답", 표, ...x }, 깃집); } catch (er) {} };
        구매입고받기((Array.isArray(e.data.구매사들) ? e.data.구매사들 : []).map(String)).then(답, (er) => 답({ 로그인: null, 줄: [], 까닭: String(er && er.message || er).slice(0, 80) }));
        return;
      }
      if (e.data.__vp === "발주자료찾기") {
        const 답 = (x) => { try { e.source.postMessage({ __vp: "발주자료답", 표, ...x }, 깃집); } catch (er) {} }, 글들 = (v) => (Array.isArray(v) ? v : []).map(String).slice(0, 2000);
        발주자료받기(글들(e.data.구매사들), 글들(e.data.코드들), (말) => 답({ 말 })).then(답, (er) => 답({ 로그인: null, 까닭: String(er && er.message || er).slice(0, 80) }));
        return;
      }
      if (e.data.__vp === "출고주문찾기") {
        const 답 = (x) => { try { e.source.postMessage({ __vp: "출고주문답", 표, ...x }, 깃집); } catch (er) {} };
        출고주문받기(String(e.data.날 || ""), (말) => 답({ 말 })).then(답, (er) => 답({ 로그인: null, 까닭: String(er && er.message || er).slice(0, 80) }));
        return;
      }
      if (e.data.__vp === "확정주문찾기" || e.data.__vp === "주문추적찾기") {
        const d = e.data, 이름 = d.__vp.replace("찾기", "답"), 답 = (x) => { try { e.source.postMessage({ __vp: 이름, 표, ...x }, 깃집); } catch (er) {} }, 말 = (t) => 답({ 말: t });
        (이름 === "확정주문답" ? 확정주문받기(String(d.날 || ""), 말) : 주문추적((Array.isArray(d.번호들) ? d.번호들 : []).map(String), String(d.확정부터), String(d.나감부터), String(d.취소부터), 말))
          .then(답, (er) => 답({ 로그인: null, 까닭: String(er && er.message || er).slice(0, 80) }));
        return;
      }
      if (e.data.__vp === "새상품찾기") {
        const 답 = (x) => { try { e.source.postMessage({ __vp: "새상품답", 표, ...x }, 깃집); } catch (er) {} };
        새상품받기((Array.isArray(e.data.매입처들) ? e.data.매입처들 : []).map(String).slice(0, 200), (말) => 답({ 말 })).then(답, (er) => 답({ 로그인: null, 까닭: String(er && er.message || er).slice(0, 80) }));
        return;
      }
      if (e.data.__vp === "구매발주") {
        const 답 = (x) => { try { e.source.postMessage({ __vp: "구매발주답", 표, ...x }, 깃집); } catch (er) {} }, d = e.data, 사들 = (Array.isArray(d.구매사들) ? d.구매사들 : []).map(String);
        (/^라트/.test(d.일) ? 라트(d.일 === "라트만들기", d.줄, d.송장 || {}, (말) => 답({ 말 })) : d.일 === "등록" ? 구매발주올리기({ ...d, 구매사들: 사들 }, (말) => 답({ 말 })) : 구매발주읽기(사들, String(d.차수 || "")).then((x) => ({ 로그인: true, ...x })))
          .then(답, (er) => 답(er && er.로그인 === false ? { 로그인: false } : { 로그인: null, 결과: ["등록", "라트만들기"].includes(d.일) && !(er && er.안보냄) ? "모름" : "안됨", 까닭: String(er && er.message || er).slice(0, 80) }));
        return;
      }
      if (e.data.__vp !== "단품찾기") return;
      const 낱말들 = (Array.isArray(e.data.낱말) ? e.data.낱말 : [e.data.낱말]).map((w) => String(w || "").trim().slice(0, 60)).filter(Boolean);
      const 답 = (x) => { try { e.source.postMessage({ __vp: "단품찾기답", 표, 낱말: 낱말들, ...x }, 깃집); } catch (er) {} };
      if (!낱말들.length) { 답({ 로그인: null, 줄: [] }); return; }
      단품검색(낱말들).then(답, (er) => 답({ 로그인: null, 줄: [], 까닭: String(er && er.message || er).slice(0, 80) }));
    });
  }

  return { PAGES: PAGES_, list, ymd, clearCache, 하나찾기, 단품검색, 입고전발주, 받기: 벤더피아받기, 잡기 };
})();

/* ── 공용 팝업 부품 `VP팝업(판, {머리, 몸})` (11-01) ──

   ① 끌기: `머리`를 잡고 끌면 판이 `position: fixed` 로 움직인다(판 전체가 늘 화면 안). 머리 안 단추·입력은 끌기 아님.
   ② 크기: 판 가장자리(왼쪽·오른쪽·아래)와 아래 두 모서리를 잡고 끈다 — 뒤 화면과 상관없이, 화면 안에서만.
   ③ 스크롤: 머리 밖 내용은 `몸`(없으면 머리 밖 자식들을 `.vp-팝업몸` 으로 감싼다) 안에서 스크롤된다.
   ⚠ 이 글(vp-data.js)은 모든 벤더피아 화면에 search.js·goods.js 보다 **먼저** 실린다 — 그래서 여기 한 곳에 둔다. 팝업을 새로 만들면 이것을 쓴다.
   ⚠ 마우스·터치·펜 모두 포인터 이벤트 하나로. 꼴은 `<style id="vp-팝업꼴">` 한 벌(css 파일을 안 늘린다). */
if (typeof window !== "undefined" && typeof document !== "undefined" && !window.VP팝업) {
  window.VP팝업 = (() => {
    const 꼴 = `
.vp-팝업 > .vp-팝업몸 { flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain; }
.vp-팝업 .vp-끌개 { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.vp-팝업.vp-끄는중 .vp-끌개 { cursor: grabbing; }
.vp-팝업.vp-끄는중, .vp-팝업.vp-크기중 { user-select: none; -webkit-user-select: none; }
.vp-팝업 > .vp-팝업손 { position: absolute; z-index: 5; touch-action: none; }
.vp-팝업 > .vp-팝업손[data-d=e] { top: 14px; bottom: 14px; right: 0; width: 8px; cursor: ew-resize; }
.vp-팝업 > .vp-팝업손[data-d=w] { top: 14px; bottom: 14px; left: 0; width: 8px; cursor: ew-resize; }
.vp-팝업 > .vp-팝업손[data-d=s] { left: 14px; right: 14px; bottom: 0; height: 8px; cursor: ns-resize; }
.vp-팝업 > .vp-팝업손[data-d=se] { right: 0; bottom: 0; width: 18px; height: 18px; cursor: nwse-resize;
  background: linear-gradient(135deg, transparent 52%, #c9c8c4 52%, #c9c8c4 58%, transparent 58%, transparent 68%, #c9c8c4 68%, #c9c8c4 74%, transparent 74%); }
.vp-팝업 > .vp-팝업손[data-d=sw] { left: 0; bottom: 0; width: 18px; height: 18px; cursor: nesw-resize; }`;
    const 최소 = { w: 260, h: 140 };
    const 창 = () => [document.documentElement.clientWidth || window.innerWidth, window.innerHeight || document.documentElement.clientHeight];
    const 꼴넣기 = () => {
      if (document.getElementById("vp-팝업꼴")) return;
      const st = document.createElement("style");
      st.id = "vp-팝업꼴";
      st.textContent = 꼴;
      (document.head || document.documentElement).appendChild(st);
    };
    const 숫자 = (v) => parseFloat(v) || 0;
    return function VP팝업(판, { 머리, 몸 } = {}) {
      if (!판 || 판.dataset.vp팝업) return 판;
      판.dataset.vp팝업 = "1";
      꼴넣기();
      판.classList.add("vp-팝업");
      const cs0 = getComputedStyle(판);
      if (cs0.position === "static") 판.style.position = "relative";
      /* 손잡이는 판 안(가장자리)에 붙고 스크롤은 몸만 — 판 자신은 안 넘치게. 블록 판(부속 도면 카드)은 세로 flex 로 */
      판.style.overflow = "hidden";
      if (cs0.display === "block") Object.assign(판.style, { display: "flex", flexDirection: "column" });
      머리 = 머리 || 판.firstElementChild;
      if (!몸) {
        몸 = document.createElement("div");
        몸.className = "vp-팝업몸";
        for (const n of [...판.childNodes]) if (n !== 머리 && !(n.nodeType === 1 && n.hasAttribute("data-팝업밖"))) 몸.appendChild(n);
        판.appendChild(몸);
      } else 몸.classList.add("vp-팝업몸");
      if (머리) 머리.classList.add("vp-끌개");
      /* 처음 잡을 때 지금 자리 그대로 `fixed` 로 — 튀지 않는다. 아래·오른쪽에 붙은 판(상세 창)은 높이도 지금 것으로 묶는다 */
      const 띄우기 = (높이도) => {
        const r = 판.getBoundingClientRect(), cs = getComputedStyle(판);
        const 높이묶기 = 높이도 || (cs.position === "fixed" && cs.bottom !== "auto" && !판.style.height);
        Object.assign(판.style, { position: "fixed", margin: "0", left: r.left + "px", top: r.top + "px", right: "auto", bottom: "auto",
          width: r.width + "px", maxWidth: "none" });
        if (높이묶기) Object.assign(판.style, { height: r.height + "px", maxHeight: "none" });
        return r;
      };
      const 안으로 = () => {
        if (판.style.position !== "fixed" || !판.isConnected) return;
        const [vw, vh] = 창();
        if (판.style.height && 숫자(판.style.height) > vh) 판.style.height = Math.max(최소.h, vh) + "px";
        if (숫자(판.style.width) > vw) 판.style.width = vw + "px";
        판.style.left = Math.min(Math.max(0, 숫자(판.style.left)), Math.max(0, vw - 판.offsetWidth)) + "px";
        판.style.top = Math.min(Math.max(0, 숫자(판.style.top)), Math.max(0, vh - 판.offsetHeight)) + "px";
      };
      let 잡음 = null;
      const 놓기 = (e) => { if (잡음 && e.pointerId === 잡음.id) { 잡음 = null; 판.classList.remove("vp-끄는중", "vp-크기중"); } };
      const 듣기 = (el) => {
        el.addEventListener("pointermove", (e) => {
          if (!잡음 || e.pointerId !== 잡음.id) return;
          const [vw, vh] = 창();
          const dx = e.clientX - 잡음.x, dy = e.clientY - 잡음.y, r = 잡음.r, d = 잡음.d;
          if (!d) {                                                   // 끌기
            판.style.left = Math.min(Math.max(0, r.left + dx), Math.max(0, vw - 판.offsetWidth)) + "px";
            판.style.top = Math.min(Math.max(0, r.top + dy), Math.max(0, vh - 판.offsetHeight)) + "px";
            return;
          }
          if (d.includes("e")) 판.style.width = Math.min(Math.max(최소.w, r.width + dx), vw - r.left) + "px";
          if (d.includes("w")) {
            const 왼 = Math.min(Math.max(0, r.left + dx), r.right - 최소.w);
            판.style.left = 왼 + "px"; 판.style.width = (r.right - 왼) + "px";
          }
          if (d.includes("s")) 판.style.height = Math.min(Math.max(최소.h, r.height + dy), vh - r.top) + "px";
        });
        el.addEventListener("pointerup", 놓기);
        el.addEventListener("pointercancel", 놓기);
        el.addEventListener("lostpointercapture", 놓기);
      };
      const 잡기 = (e, el, d) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        const r = 띄우기(!!d);
        잡음 = { id: e.pointerId, x: e.clientX, y: e.clientY, r: 판.getBoundingClientRect(), d };
        if (!d) 잡음.r = { left: 숫자(판.style.left), top: 숫자(판.style.top) };
        판.classList.add(d ? "vp-크기중" : "vp-끄는중");
        try { el.setPointerCapture(e.pointerId); } catch (x) {}
        e.preventDefault();
        e.stopPropagation();
        return r;
      };
      if (머리) {
        머리.addEventListener("pointerdown", (e) => {
          if (e.target.closest && e.target.closest("button, input, a, select, textarea, label, .vp-goods-list")) return;
          잡기(e, 머리, "");
        });
        듣기(머리);
      }
      for (const d of ["e", "w", "s", "se", "sw"]) {
        const 손 = 판.appendChild(document.createElement("div"));
        손.className = "vp-팝업손";
        손.dataset.d = d;
        손.setAttribute("aria-hidden", "true");
        손.addEventListener("pointerdown", (e) => 잡기(e, 손, d));
        손.addEventListener("click", (e) => e.stopPropagation());
        듣기(손);
      }
      const 창바뀜 = () => { if (!판.isConnected) { window.removeEventListener("resize", 창바뀜); return; } 안으로(); };
      window.addEventListener("resize", 창바뀜);
      if (window.ResizeObserver) new ResizeObserver(() => 안으로()).observe(판);
      return 판;
    };
  })();
}

/* ── 공용 표 부품 `VP표` (11-17) ──

   기준 = 배송관리 표(`table.vp-촘촘`, 11-04). 11-17 사용자 크롬 배송관리 배포본(0.35.0)에서 잰 값:
     글 "Microsoft Sans Serif",돋움 11px · 머리 700·#f5f5f5·가운데·안여백 1px 2px 0·높이 25 · 몸 400·#000·글줄 20px·안여백 2px 3px·줄 25
     · 칸선 오른쪽·아래(머리는 위도) 1px #c0c0c0 · table-layout fixed·separate · 머리 sticky top 0 · 첫 칸 sticky left 0
     · 머리 칸 오른쪽 끝 7px 끌개(col-resize) · 몸 글 nowrap·ellipsis·overflow hidden · 표 통 안에서만 가로 스크롤(쪽 가로 0).
   ① `VP표.꼴넣기()` — 위 꼴을 `<style id="vp-표꼴">` 한 벌로 넣는다. search.css 「배송·CS 표 = 벤더피아 꼴」 과 **같은 숫자**다(그 파일이 없는
      단품·상품·재고 화면도 같은 꼴이 되게). 숫자를 바꾸려면 **둘 다** 바꿔라.
   ② `VP표.넓이틀(t, heads, 열쇠)` — `<colgroup>` + 머리 칸 끌개 + localStorage `열쇠`(`vp열넓이:…`) 기억 + 경계 두 번 누름 = 처음 넓이.
      돌려주는 판의 `맞춤(rows, 규칙)` 이 받은 줄 글에 맞춰 처음 넓이를 넓힌다(넓어지기만). search.js·goods.js 가 같이 쓴다.
   ⚠ 새 표를 만들면 **이 부품을 쓴다**(CLAUDE.md 「모든 표 = 배송관리 기준」). */
if (typeof window !== "undefined" && typeof document !== "undefined" && !window.VP표) {
  window.VP표 = (() => {
    const 표 = "#vp-root table.vp-촘촘";
    const 꼴 = `
#vp-root .vp-표통 { overflow: auto; max-height: calc(100vh - 200px); margin-top: 8px; background: #fff; scrollbar-color: #6f6d66 #e3e2e0; scrollbar-width: auto; }
#vp-root .vp-표통::-webkit-scrollbar { height: 26px; width: 18px; }
#vp-root .vp-표통::-webkit-scrollbar-track { background: #e3e2e0; border-radius: 13px; box-shadow: inset 0 0 0 1px #d3d2cf; }
#vp-root .vp-표통::-webkit-scrollbar-thumb { background: #6f6d66; border-radius: 13px; min-width: 56px; min-height: 56px; border: 3px solid #e3e2e0; }
#vp-root .vp-표통::-webkit-scrollbar-thumb:hover { background: #44423d; }
#vp-root .vp-표통::-webkit-scrollbar-corner { background: #e3e2e0; }
${표} { table-layout: fixed; width: auto; min-width: 0; margin: 0; border: 0; border-radius: 0; background: none;
  border-collapse: separate; border-spacing: 0; font: 11px/20px "Microsoft Sans Serif", 돋움, sans-serif; color: #000;
  text-indent: 0; letter-spacing: normal; text-transform: none; }
${표} th { position: sticky; top: 0; z-index: 1; height: 25px; padding: 1px 2px 0; box-sizing: border-box; overflow: hidden; text-overflow: clip;
  background: #f5f5f5; color: #000; font-size: 11px; font-weight: 700; line-height: normal; text-align: center; vertical-align: middle; white-space: nowrap;
  border: 0; border-top: 1px solid #c0c0c0; border-right: 1px solid #c0c0c0; border-bottom: 1px solid #c0c0c0; box-shadow: none; user-select: none; -webkit-user-select: none; }
${표} td { padding: 2px 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; background: none;
  color: #000; font-size: 11px; font-weight: 400; line-height: 20px; text-align: left; vertical-align: top;
  border: 0; border-right: 1px solid #c0c0c0; border-bottom: 1px solid #c0c0c0; }
${표} th.vp-first, ${표} td.vp-first { position: sticky; left: 0; border-left: 1px solid #c0c0c0; box-shadow: none; }
${표} th.vp-first { z-index: 3; font-weight: 700; }
${표} td.vp-first { z-index: 2; background: #fff; font-weight: 400; color: #000; }
${표} th .vp-열손 { position: absolute; top: 0; right: 0; bottom: 0; width: 7px; cursor: col-resize; touch-action: none; }
${표} th .vp-열손:hover, ${표} th .vp-열손.vp-끄는중 { background: rgba(0, 0, 0, .28); }
${표} td.vp-상품칸 .vp-goods-list { display: block; line-height: 13px; }
${표} td.vp-상품칸 .vp-goods-list button { position: relative; font-size: 11px; font-weight: 700; line-height: 13px; text-align: left; white-space: nowrap; vertical-align: top; }
${표} td.vp-상품칸 .vp-goods-list button .vp-점 { position: absolute; left: 0; top: 100%; margin-top: 1px; min-height: 0; }
${표} td.vp-상품칸 .vp-goods-list button .vp-점 i { width: 5px; height: 5px; }
${표} td.vp-상품칸 .vp-goods-list .vp-code, ${표} td.vp-상품칸 .vp-goods-list .vp-qty { font-size: 10px; font-weight: 500; margin-left: 3px; padding: 0 3px; }
${표} td.vp-상품칸 .vp-goods-list .vp-code.vp-코드줄 { display: block; margin-left: 0; }
#vp-root .vp-표통 table.vp-촘촘 td a { color: #e03e3e; font-weight: 700; text-decoration: underline; }
${표} td .vp-표단품들.vp-단품줄 { display: flex; flex-direction: column; align-items: flex-start; gap: 0; overflow: hidden; white-space: nowrap; }
${표} td .vp-표단품들.vp-단품줄 > * { flex: none; min-height: 20px; max-width: 100%; }
#vp-root .vp-떠밀대 { position: fixed; bottom: 0; overflow-x: scroll; overflow-y: hidden; z-index: 10; background: #e3e2e0;
  box-shadow: 0 -1px 0 #c0c0c0; scrollbar-color: #6f6d66 #e3e2e0; scrollbar-width: auto; }
#vp-root .vp-떠밀대[hidden] { display: none; }
#vp-root .vp-떠밀대 > div { height: 1px; }
#vp-root .vp-떠밀대::-webkit-scrollbar { height: 26px; }
#vp-root .vp-떠밀대::-webkit-scrollbar-track { background: #e3e2e0; border-radius: 13px; box-shadow: inset 0 0 0 1px #d3d2cf; }
#vp-root .vp-떠밀대::-webkit-scrollbar-thumb { background: #6f6d66; border-radius: 13px; min-width: 56px; border: 3px solid #e3e2e0; }
#vp-root .vp-떠밀대::-webkit-scrollbar-thumb:hover { background: #44423d; }`;
    const 글꼴 = '"Microsoft Sans Serif", 돋움, sans-serif';
    const 최소넓이 = 16, 여유 = 8;
    let 재는판 = null;
    function 꼴넣기() {
      if (document.getElementById("vp-표꼴")) return;
      const st = document.createElement("style");
      st.id = "vp-표꼴";
      st.textContent = 꼴;
      (document.head || document.documentElement).appendChild(st);
    }
    function 글너비(글, 굵게) {
      try {
        재는판 = 재는판 || document.createElement("canvas").getContext("2d");
        재는판.font = (굵게 ? "700 " : "") + "11px " + 글꼴;
        return Math.ceil(재는판.measureText(글).width);
      } catch (e) { return String(글).length * 9; }
    }
    const 긴칸 = /상품명|단품명|단품구성|옵션|메모|비고|내용|제목|주소/;
    const 기본규칙 = (i, h) => ({ 끝: 긴칸.test(h) ? 200 : 130, 더함: 여유, 굵게: false });
    function 넓이틀(t, heads, 열쇠) {
      꼴넣기();
      const 읽기 = () => { try { const v = JSON.parse(localStorage.getItem(열쇠) || "{}"); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } };
      const 본셈 = {}, 둔것 = 읽기();
      const 열쇠들 = heads.map((h) => { 본셈[h] = (본셈[h] || 0) + 1; return 본셈[h] > 1 ? h + "#" + 본셈[h] : h; });
      const 묶음 = document.createElement("colgroup");
      const cols = heads.map(() => 묶음.appendChild(document.createElement("col")));
      t.insertBefore(묶음, t.firstChild);
      const 자동 = heads.map((h) => 글너비(String(h), true) + 여유);
      const 둠 = 열쇠들.map((k) => Number(둔것[k]) >= 최소넓이);
      const 판 = { t, cols, 열쇠들, 자동, 둠, 자리: 열쇠들.map((k, i) => (둠[i] ? Math.round(둔것[k]) : 자동[i])) };
      판.입히기 = () => {
        let 합 = 0;
        cols.forEach((c, i) => {
          const w = 판.둠[i] ? 판.자리[i] : 판.자동[i];
          if (c.dataset.w !== String(w)) { c.dataset.w = w; c.style.width = w + "px"; }
          합 += w;
        });
        t.style.width = 합 + "px";
      };
      판.쓰기 = () => {
        const 값 = {};
        열쇠들.forEach((k, i) => { if (판.둠[i]) 값[k] = 판.자리[i]; });
        try { localStorage.setItem(열쇠, JSON.stringify(값)); } catch (e) {}
      };
      /* 받은 줄의 글에 맞춰 처음 넓이를 넓힌다 — 끝값까지만. 규칙(i, 머리) → {끝, 더함, 굵게} */
      판.맞춤 = (rows, 규칙 = 기본규칙) => {
        heads.forEach((h, i) => {
          const { 끝, 더함, 굵게 } = { ...기본규칙(i, h), ...(규칙(i, h) || {}) };
          let w = 판.자동[i];
          for (const row of rows) {
            if (w >= 끝) break;
            const 글 = row[i] == null ? "" : String(row[i]).trim();
            if (글) w = Math.max(w, Math.min(끝, 글너비(글.slice(0, 60), 굵게) + 더함));
          }
          판.자동[i] = w;
        });
        판.입히기();
      };
      [...t.tHead.rows[0].cells].forEach((th, i) => {
        const 손 = th.appendChild(document.createElement("span"));
        손.className = "vp-열손";
        손.title = "끌면 넓이 조정 · 두 번 누르면 처음 넓이로";
        손.addEventListener("pointerdown", (e) => {
          e.preventDefault(); e.stopPropagation();
          const x0 = e.clientX, w0 = 판.둠[i] ? 판.자리[i] : 판.자동[i];
          try { 손.setPointerCapture(e.pointerId); } catch (err) {}
          손.classList.add("vp-끄는중");
          const 움직 = (ev) => { 판.자리[i] = Math.max(최소넓이, Math.round(w0 + ev.clientX - x0)); 판.둠[i] = true; 판.입히기(); };
          const 끝 = () => {
            손.removeEventListener("pointermove", 움직); 손.removeEventListener("pointerup", 끝); 손.removeEventListener("pointercancel", 끝);
            손.classList.remove("vp-끄는중");
            if (판.둠[i]) 판.쓰기();
          };
          손.addEventListener("pointermove", 움직); 손.addEventListener("pointerup", 끝); 손.addEventListener("pointercancel", 끝);
        });
        손.addEventListener("dblclick", (e) => { e.stopPropagation(); 판.둠[i] = false; 판.입히기(); 판.쓰기(); });
      });
      판.입히기();
      /* 표 통(가로로 밀리는 부모)에 화면 아래 밀대를 붙인다 — 모든 표가 이 부품을 거치므로 여기 한 곳 */
      requestAnimationFrame(() => { if (t.parentElement) 밀대붙이기(t.parentElement); 다맞추기(); });
      return 판;
    }
    /* 11-17 표 통의 제 가로 밀대는 통 맨 밑에 있어, 통 밑이 화면 밖이면(상품관리 등 — 쪽이 세로로 밀림) 안 보인다.
       → 그때만 **화면 맨 아래에 붙는 밀대**(`.vp-떠밀대`, position fixed, 통의 보이는 너비만큼)를 띄워 통과 scrollLeft 를 서로 맞춘다.
       통 밑이 화면 안이면(제 밀대가 보이면) 숨는다. 통 안이 가로로 안 넘치면 숨는다. 쪽 가로 스크롤은 안 생긴다(화면 너비 안에서만). */
    const 붙은통 = new WeakSet(), 맞추기들 = new Set();
    let 예약 = 0;
    const 다맞추기 = () => { if (예약) return; 예약 = requestAnimationFrame(() => { 예약 = 0; for (const f of 맞추기들) f(); }); };
    let 듣는중 = false;
    function 밀대붙이기(통) {
      if (!통 || 붙은통.has(통) || !통.parentNode) return;
      붙은통.add(통);
      꼴넣기();
      const 대 = document.createElement("div");
      대.className = "vp-떠밀대";
      대.hidden = true;
      대.setAttribute("aria-hidden", "true");
      const 속 = 대.appendChild(document.createElement("div"));
      통.after(대);
      대.addEventListener("scroll", () => { if (Math.abs(통.scrollLeft - 대.scrollLeft) > 0.5) 통.scrollLeft = 대.scrollLeft; }, { passive: true });
      통.addEventListener("scroll", () => { if (!대.hidden && Math.abs(통.scrollLeft - 대.scrollLeft) > 0.5) 대.scrollLeft = 통.scrollLeft; }, { passive: true });
      const 맞추기 = () => {
        if (!통.isConnected || !대.isConnected) { 대.hidden = true; return; }
        const r = 통.getBoundingClientRect(), 높이 = innerHeight;
        const 남는 = 통.scrollWidth - 통.clientWidth;
        const 띄움 = 남는 > 1 && r.width > 0 && r.bottom > 높이 + 1 && r.top < 높이 - 60;
        if (!띄움) { 대.hidden = true; return; }
        const 왼 = Math.max(0, r.left + 통.clientLeft), 오 = Math.min(innerWidth, r.left + 통.clientLeft + 통.clientWidth);
        if (오 - 왼 < 40) { 대.hidden = true; return; }
        대.style.left = 왼 + "px";
        대.style.width = (오 - 왼) + "px";
        대.hidden = false;
        속.style.width = (남는 + 대.clientWidth) + "px";
        if (Math.abs(통.scrollLeft - 대.scrollLeft) > 0.5) 대.scrollLeft = 통.scrollLeft;
      };
      맞추기들.add(맞추기);
      try {
        const 관찰 = new ResizeObserver(다맞추기);
        관찰.observe(통);
        const 표들보기 = () => { for (const c of 통.children) if (c !== 대) 관찰.observe(c); };
        표들보기();
        new MutationObserver(() => { 표들보기(); 다맞추기(); }).observe(통, { childList: true });
      } catch (e) {}
      if (!듣는중) {
        듣는중 = true;
        addEventListener("scroll", 다맞추기, { capture: true, passive: true });
        addEventListener("resize", 다맞추기, { passive: true });
      }
      다맞추기();
    }
    return { 꼴넣기, 넓이틀, 글너비, 밀대붙이기 };
  })();
}
