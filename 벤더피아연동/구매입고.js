// 구매입고 — 구매사 박스 → 월별 표. 메인 메뉴 「구매입고」 = orderMst.aspx#vgPow (search.js 가 부른다)
/* 12-23 [새 지시 구매입고박스] 사장님(그대로): 「메인에 구매입고 박스를 만들어 벤더피아 재고관리-입고관리-구매입고 의 내용을 구매사명별 박스를 만들어 해당 내용이 월별로 보이게 만들어줘
     보이는 정보는 단품명, 발주수량,입고수량,입고단가 (단가는 벤더피아연동 로그인된 사람만 볼 수 있어) 단품명은 벤더피아연동의 단품버튼이 되어야 해」
   자료 = `/System/Stock/POWList.aspx` 조회만(공용 `VP_DATA.list`). 줄 = 벤더피아 입고 한 건 그대로(합치지 않는다).
   ⚠ 단가: 받은 자료에는 들어 있다. 창고(Firestore)·깃·브라우저 저장소에 남기지 않는다.
   12-24 [새 지시 일간입고] 사장님(그대로): 「벤더피아 구매입고 월별 누르면 일간 입고내역으로 보여줘야지 지금 보이는 누계도 유지하고」 · 「입고단가는 삭제해라」
     달 → 「일간」(입고일자마다, 최근 날부터 — 처음 보기) · 「누계」(그 달 단품마다 한 줄, 수량 합). 입고단가 칸은 뺌(벤더피아 자료는 그대로). */
(() => {
  if (window.__vp구매입고) return;
  window.__vp구매입고 = true;
  const 주소 = "/System/Stock/POWList.aspx", 첫날 = "2026-01-01";   // 첫날 = 생산입고와 같음
  /* 12-26 [새 지시 최근 3개월] 사장님(그대로): 「최근 3개월만 불러오게 하고 나머지 내역을 불러와서 볼 수 있게 해줘」
     → 처음에는 이번 달과 앞 두 달만(달 합계가 잘리지 않게 1일부터), 「이전 내역 불러오기」 를 누르면 첫날부터 그 앞까지 */
  const cfg = { nameCol: "단품명", rowCnt: "700", passes: 2 };
  const 누계칸 = ["단품명", "발주수량", "입고수량"], 일간칸 = ["입고일자", ...누계칸];
  const 셈 = (줄들, h) => 줄들.reduce((m, x) => m + Number(x[h].replace(/,/g, "")), 0);
  const 글수 = (n) => n.toLocaleString("ko-KR");

  const st = document.createElement("style");
  st.textContent = `
#vp-root .vp-구매사들 { flex: 1; min-height: 0; overflow: auto; padding: 2px 2px 24px; }
#vp-root .vp-구매사들 .vp-박스들 { max-width: 960px; }
#vp-root .vp-구매월 { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 4px; }
#vp-root .vp-구매월 button { width: auto; margin: 0; padding: 6px 12px; border-radius: 999px; background: #f1f1ef; color: #37352f; font-size: 12px; font-weight: 600; }
#vp-root .vp-구매월 button[aria-pressed="true"] { background: #37352f; color: #fff; }
#vp-root button.vp-home { width: auto; margin: 0 0 12px 6px; }
#vp-root .vp-table table.vp-촘촘 td.vp-수 { text-align: right; }
#vp-root .vp-구매입고 [hidden] { display: none; }`;
  document.head.appendChild(st);
  const r = document.createElement("div");
  r.id = "vp-root";
  r.className = "vp-wide vp-촘촘쪽";
  r.innerHTML = `
    <div class="vp-search vp-구매입고">
      <div><a class="vp-home vp-뒤로" href="/index.aspx">← 뒤로</a></div>
      <h1>구매입고</h1>
      <div class="vp-구매월" hidden></div>
      <div class="vp-구매월 vp-구매보기" hidden><button type="button" data-보기="일간">일간</button><button type="button" data-보기="누계">누계</button></div>
      <div class="vp-note" role="status">불러오는 중…</div>
      <button type="button" class="vp-이전내역" hidden>이전 내역 불러오기</button>
      <div class="vp-구매사들"><div class="vp-박스들"></div></div>
      <div class="vp-table" hidden></div>
    </div>`;
  document.body.appendChild(r);
  document.documentElement.classList.add("vp-clean");
  const [뒤로, 제목, 월칸, 보기칸, 알림, 박스판, 통] = [".vp-뒤로", "h1", ".vp-구매월", ".vp-구매보기", ".vp-note", ".vp-구매사들", ".vp-table"].map((s) => r.querySelector(s));

  /* ── 단품 단추 (goods.js 곁다리 — 단품관리와 같은 단추). 이름표에 없는 것은 보이는 달 것만 찾는다. 끝내 없으면 글자 그대로 ── */
  let 단추칸 = [];
  function 단추붙이기() {
    if (!window.VP단품단추) return;
    단추칸 = 단추칸.filter((c) => {
      const b = window.VP단품단추(c.이름, c.코드);
      if (!b) return true;
      const 감 = document.createElement("div");
      감.className = "vp-goods-list";
      감.appendChild(b);
      c.td.replaceChildren(감);
      return false;
    });
    /* 못 붙은 것 찾기 — 이미 찾아본 이름은 goods.js 가 거른다. 찾으면 `vp단품단추준비` 가 다시 온다 */
    if (단추칸.length && window.VP단품표끝()) window.VP단품찾기(단추칸.map(({ 이름, 코드 }) => ({ 이름, 코드 }))).catch(() => {});
  }
  addEventListener("vp단품단추준비", 단추붙이기);

  let 보기 = "일간", 지금달 = null;
  for (const b of 보기칸.children) b.addEventListener("click", () => { 보기 = b.dataset.보기; 달보기(...지금달); });

  function 달보기(월, 받은줄) {
    지금달 = [월, 받은줄];
    for (const b of 월칸.children) b.setAttribute("aria-pressed", String(b.dataset.월 === 월));
    for (const b of 보기칸.children) b.setAttribute("aria-pressed", String(b.dataset.보기 === 보기));
    const 누계 = 보기 === "누계", 보일칸 = 누계 ? 누계칸 : 일간칸;
    const 줄들 = 누계
      ? [...Map.groupBy(받은줄, (x) => x.단품코드 + "\u0001" + x.단품명).values()].map((몫) => ({ ...몫[0], 발주수량: 글수(셈(몫, "발주수량")), 입고수량: 글수(셈(몫, "입고수량")) }))
      : 받은줄.toSorted((a, z) => z.입고일자.localeCompare(a.입고일자));
    알림.textContent = 월 + " · " + (누계 ? "단품 " + 글수(줄들.length) + "개" : 글수(줄들.length) + "건") + " · 입고수량 합계 " + 글수(셈(받은줄, "입고수량"));
    const t = document.createElement("table");
    t.className = "vp-촘촘";
    const 머리줄 = t.createTHead().insertRow(), 몸 = t.createTBody();
    보일칸.forEach((h) => { 머리줄.appendChild(document.createElement("th")).textContent = h; });
    머리줄.cells[0].className = "vp-first";
    단추칸 = [];
    for (const x of 줄들) {
      const tr = 몸.insertRow();
      보일칸.forEach((h, i) => {
        const td = tr.insertCell();
        td.textContent = td.title = x[h];
        td.className = (i ? "" : "vp-first ") + (h === "단품명" ? "vp-상품칸" : h === "입고일자" ? "" : "vp-수");
        if (h === "단품명") 단추칸.push({ td, 이름: x.단품명, 코드: x.단품코드 });
      });
    }
    통.replaceChildren(t);
    통.scrollTop = 0;
    window.VP표.넓이틀(t, 보일칸, "vp열넓이:구매입고" + (누계 ? "누계" : "")).맞춤(줄들.map((x) => 보일칸.map((h) => x[h])), (i) => (보일칸[i] === "단품명" ? { 끝: 420, 더함: 130 } : {}));
    단추붙이기();
  }

  let 지금구매사 = "";
  function 구매사보기(이름, 줄들, 볼달) {
    지금구매사 = 이름;
    const 월들 = Map.groupBy(줄들, (x) => x.입고일자.slice(0, 7));
    월칸.replaceChildren(...[...월들.keys()].sort().reverse().map((월) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.월 = 월; b.textContent = 월;
      b.addEventListener("click", () => 달보기(월, 월들.get(월)));
      return b;
    }));
    제목.textContent = "구매입고 · " + 이름;
    박스판.hidden = true;
    월칸.hidden = 보기칸.hidden = 통.hidden = false;
    if (!볼달) 보기 = "일간";
    ([...월칸.children].find((b) => b.dataset.월 === 볼달) || 월칸.firstChild).click();   // 맨 최근 달(이전 내역을 불러온 뒤에는 보던 달)
  }

  let 처음글 = "";
  뒤로.addEventListener("click", (e) => {           // 하나로 한 단계씩: 구매사 안 → 구매사 박스 → 메인(링크 그대로)
    if (통.hidden) return;
    e.preventDefault();
    단추칸 = [];
    제목.textContent = "구매입고";
    알림.textContent = 처음글;
    박스판.hidden = false;
    월칸.hidden = 보기칸.hidden = 통.hidden = true;
  });

  const 이전내역 = r.querySelector(".vp-이전내역"), 줄들 = new Map(), 오늘 = VP_DATA.ymd(new Date());
  let 받은첫날 = VP_DATA.ymd(new Date(new Date().getFullYear(), new Date().getMonth() - 2, 1)), 모자람 = 0;
  if (받은첫날 < 첫날) 받은첫날 = 첫날;

  async function 불러오기(부터, 까지) {
    const 열쇠 = "vpCache:" + [주소, cfg.nameCol, "{}", "", 부터, 까지].join("|");   // 열쇠 꼴 = vp-data.js list
    const 받은것 = new Map();
    let 총 = 0;
    await window.VP저장?.remove(열쇠);           // 늘 새로 받는다
    try {
      await VP_DATA.list(cfg, 주소, "", { from: 부터, to: 까지 }, (heads, rows, 받은, 전체) => {
        if (rows.length && ["창고번호", "구매사명", "단품코드", ...일간칸].some((h) => !heads.includes(h))) throw new Error("구매입고 표의 칸이 바뀌었습니다.");
        총 = 전체;
        for (const x of rows) { const o = Object.fromEntries(heads.map((h, i) => [h, x[i]])); 받은것.set(o.창고번호, o); }
        알림.textContent = "불러오는 중… " + 글수(받은것.size) + " / " + 글수(총) + "건";
      });
    } finally { await window.VP저장?.remove(열쇠); }   // 단가를 브라우저에 남기지 않는다
    for (const [k, o] of 받은것) 줄들.set(k, o);
    모자람 += Math.max(0, 총 - 받은것.size);
  }

  function 박스그리기() {
    const 구매사들 = [...Map.groupBy(줄들.values(), (x) => x.구매사명 || "구매사 없음")].sort((a, z) => z[1].length - a[1].length);
    r.querySelector(".vp-박스들").replaceChildren(...구매사들.map(([이름, 몫]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "vp-btn";
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/></svg><span></span>`;
      const 글 = b.querySelector("span"), 작은 = document.createElement("small");
      작은.textContent = 글수(몫.length) + "건 · 최근 " + 몫.reduce((m, x) => (x.입고일자 > m ? x.입고일자 : m), "").slice(5, 10);
      글.append(이름, 작은);
      b.addEventListener("click", () => 구매사보기(이름, 몫));
      return b;
    }));
    처음글 = 받은첫날 + " ~ " + 오늘 + " · 구매사 " + 구매사들.length + "곳 · " + 글수(줄들.size) + "건"
      + (모자람 ? " · ⚠ " + 글수(모자람) + "건을 못 받았습니다. 새로고침해 주세요." : "");
    if (통.hidden) 알림.textContent = 처음글;
    else 구매사보기(지금구매사, 구매사들.find(([이름]) => 이름 === 지금구매사)[1], 지금달[0]);
    이전내역.hidden = 받은첫날 <= 첫날;
  }

  이전내역.addEventListener("click", async () => {
    이전내역.hidden = true;
    const 앞글 = 알림.textContent, 전날 = new Date(받은첫날 + "T00:00:00");
    알림.textContent = "불러오는 중…";
    전날.setDate(전날.getDate() - 1);
    try {
      const 앞수 = 줄들.size;
      await 불러오기(첫날, VP_DATA.ymd(전날));
      if (줄들.size === 앞수) throw new Error("빈 답");      // 로그인이 끊긴 답도 0줄로 온다 — 다 받은 것으로 치지 않는다
      받은첫날 = 첫날;
      박스그리기();
    } catch (e) {
      window.VP말?.("구매입고:이전 내역 탈 " + (e && e.message ? e.message : e));
      알림.textContent = 앞글.replace(/ · 이전 내역을 .*$/, "") + " · 이전 내역을 불러오지 못했습니다. 다시 눌러 주세요.";
      이전내역.hidden = false;
    }
  });

  (async () => {
    try { await 불러오기(받은첫날, 오늘); }
    catch (e) {
      window.VP말?.("구매입고:탈 " + (e && e.message ? e.message : e));
      알림.textContent = "구매입고를 읽지 못했습니다. 벤더피아에 로그인되어 있는지 확인하고 새로고침해 주세요.";
      return;
    }
    박스그리기();
  })();
})();
