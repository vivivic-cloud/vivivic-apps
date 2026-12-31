// 리뷰관리 — 크리마에 올라온 고객 리뷰. 메인 메뉴 「리뷰관리」 = orderMst.aspx#vgRev (search.js 가 부른다)
/* 12-31 [새 지시 리뷰관리] 사장님(그대로): 「벤더피아연동에 고객리뷰 관리하는 리뷰관리 박스 만들어서 https://admin.cre.ma/v2/review/home 에 올라오는 리뷰 관리하는 메뉴 만들어줘」
     · 「여기 크롬 확장으로 정보 불러올 수 있는거면 자료 저장하지 말고 여기서 불러오게 할 수 있나요?」 → 리뷰는 어디에도 저장하지 않는다. 열 때마다 확장(bg.js 「크리마」)이 로그인된 크리마에서 읽는다.
   봐야 할 리뷰 = 크리마가 고른 부정·욕설·신고 + 별점 3점 이하. 「확인 끝」 = 크리마의 「관리 완료」 표시(우리 쪽엔 안 적음).
   ⚠ 답글·숨김·삭제는 여기서 안 한다 — 「크리마에서 열기」 로 간다. */
(() => {
  if (window.__vp리뷰관리) return;
  window.__vp리뷰관리 = true;
  const 보기들 = [["볼것", "봐야 할 리뷰"], ["전체", "전체 리뷰"], ["상품", "상품별"]];
  const 리뷰칸 = ["구분", "작성일", "별점", "상품명", "내용", "사진", "쓴 곳", "처리"], 상품칸 = ["상품명", "불만", "안 본 것", "내용별", "처리"];
  const 갈래 = [
    ["배송·설치", /배송|기사|설치|도착|택배|늦/],
    ["흠집", /흠집|스크래치|찍[힘혀힌]|깨[진져졌]|까[진져졌짐]|파손|긁/],
    ["조립", /조립|나사|구멍|설명서|부품/],
    ["품질", /냄새|흔들|소리|삐[걱그]|휘[어었]|마감|품질|퀄리티|약[하해]|얇|벌어|불량/],
  ];
  const 비트들 = { 부정: 1, 신고: 2, 욕설: 8 };       // 크리마 ReviewCheckStatus. 별점만 낮은 리뷰는 부정 칸에 표시한다
  const 비트 = (x) => [...new Set(x.까닭.map((k) => 비트들[k] || 1))];
  const 끝남 = (x) => 비트(x).every((n) => x.확인 & n);
  const 구분 = (x) => {
    const 앞 = (x.까닭 || []).filter((k) => k === "욕설" || k === "신고"), 뒤 = 갈래.filter(([, 꼴]) => 꼴.test(x.내용)).map(([k]) => k);
    return [...앞, ...(뒤.length ? 뒤 : 앞.length ? [] : ["기타"])];
  };

  const st = document.createElement("style");
  st.textContent = `
#vp-root .vp-리뷰줄 { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0 0 6px; }
#vp-root .vp-리뷰관리 button, #vp-root .vp-table a.vp-리뷰단추 { width: auto; margin: 0; padding: 6px 12px; border: 0; border-radius: 999px; background: #f1f1ef; color: #37352f; font-size: 12px; font-weight: 600; text-decoration: none; }
#vp-root .vp-리뷰관리 button[aria-pressed="true"], #vp-root .vp-리뷰관리 button.vp-확인끝 { background: #37352f; color: #fff; }
#vp-root .vp-리뷰줄 select, #vp-root .vp-리뷰줄 input { width: auto; margin: 0; padding: 5px 8px; font-size: 13px; }
#vp-root .vp-리뷰줄 input { flex: 0 1 220px; min-width: 120px; }
#vp-root .vp-리뷰관리 .vp-table button, #vp-root .vp-table a.vp-리뷰단추 { display: inline-block; margin: 2px 4px 2px 0; padding: 4px 10px; white-space: nowrap; }
#vp-root .vp-리뷰관리 .vp-table table.vp-촘촘 td { white-space: normal; word-break: keep-all; overflow-wrap: anywhere; vertical-align: top; }
#vp-root .vp-리뷰관리 [hidden] { display: none; }`;
  document.head.appendChild(st);
  const r = document.createElement("div");
  r.id = "vp-root";
  r.className = "vp-wide vp-촘촘쪽";
  r.innerHTML = `
    <div class="vp-search vp-리뷰관리">
      <div><a class="vp-home vp-뒤로" href="/index.aspx">← 뒤로</a></div>
      <h1>리뷰관리</h1>
      <div class="vp-리뷰줄 vp-리뷰보기"></div>
      <form class="vp-리뷰줄">
        <select name="일수" aria-label="기간">${[7, 30, 90, 365].map((n) => `<option value="${n}">최근 ${n}일</option>`).join("")}</select>
        <select name="종류" aria-label="찾을 곳"><option>상품명</option><option>내용</option></select>
        <input name="말" type="search" aria-label="찾을 말">
        <button type="submit">검색</button>
      </form>
      <div class="vp-note" role="status"></div>
      <button type="button" class="vp-크리마로그인" hidden>크리마 로그인</button>
      <div class="vp-table" hidden></div>
      <button type="button" class="vp-더보기" hidden>더 보기</button>
    </div>`;
  document.body.appendChild(r);
  document.documentElement.classList.add("vp-clean");
  const [보기칸, 폼, 알림, 로그인, 통, 더] = [".vp-리뷰보기", "form", ".vp-note", ".vp-크리마로그인", ".vp-table", ".vp-더보기"].map((s) => r.querySelector(s));

  let 보기 = "볼것", 줄들 = [], 모두 = 0, 쪽 = 1, 차례 = 0, 받은보기 = "";

  async function 묻기(할일, 값) {
    const 답 = await window.VP크리마(할일, 값);
    if (!답) throw new Error("크리마에서 답이 없습니다. 다시 검색해 주세요.");
    if (답.로그인 === false) { 로그인.hidden = false; throw new Error("크리마에 로그인해 주세요."); }
    if (답.탈) throw new Error("크리마에서 읽지 못했습니다. (" + 답.탈 + ")");
    return 답;
  }
  const 탈말 = (e) => { window.VP말?.("리뷰관리:탈 " + e.message); 알림.textContent = e.message; };

  async function 받기(이어서) {
    const 내차례 = ++차례, 일수 = Number(폼.일수.value);
    로그인.hidden = 더.hidden = true;
    알림.textContent = "불러오는 중…";
    if (!이어서) { 줄들 = []; 쪽 = 1; 통.hidden = true; }
    try {
      const 답 = 보기 === "전체" ? await 묻기("찾기", { 일수, 종류: 폼.종류.value, 말: 폼.말.value.trim(), 쪽: 이어서 ? 쪽 + 1 : 1 }) : await 묻기("볼것", { 일수 });
      if (내차례 !== 차례) return;
      if (이어서) 쪽++;
      줄들 = 이어서 ? 줄들.concat(답.줄) : 답.줄;
      모두 = 답.모두;
      받은보기 = 보기 === "전체" ? "전체" : "볼것";
      그리기();
    } catch (e) { if (내차례 === 차례) 탈말(e); }
  }

  const 단추 = (글, 누름, 꼴 = "") => { const b = document.createElement("button"); b.type = "button"; b.className = 꼴; b.textContent = 글; b.addEventListener("click", () => 누름(b)); return b; };
  const 링크 = (글, url) => { const a = document.createElement("a"); a.className = "vp-리뷰단추"; a.textContent = 글; a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; };
  const 상품찾기 = (이름) => 링크("벤더피아에서 상품 찾기", "/System/Master/salesGoods.aspx#vp-q=" + encodeURIComponent(이름));

  async function 확인끝(x, b) {
    b.disabled = true;
    try {
      const 답 = await 묻기("확인", { id: x.id, 비트: 비트(x).filter((n) => !(x.확인 & n)) });
      x.확인 = 답.확인;
      if (!끝남(x)) throw new Error("크리마에 표시되지 않았습니다. 「크리마에서 열기」로 확인해 주세요.");
      그리기();
    } catch (e) { b.disabled = false; 탈말(e); }
  }

  const 맞음 = (x) => { const 말 = 폼.말.value.trim(); return !말 || (폼.종류.value === "내용" ? x.내용 : x.상품).includes(말); };

  function 그리기() {
    보기칸.replaceChildren(...보기들.map(([k, 말]) => {
      const b = 단추(말, () => { 보기 = k; 그리기(); if (받은보기 !== (k === "전체" ? "전체" : "볼것")) 받기(); });
      b.setAttribute("aria-pressed", String(k === 보기));
      return b;
    }));
    더.hidden = true;
    if (받은보기 !== (보기 === "전체" ? "전체" : "볼것")) return;
    const 칸들 = 보기 === "상품" ? 상품칸 : 리뷰칸, t = document.createElement("table"), 글들 = [];
    t.className = "vp-촘촘";
    const 머리줄 = t.createTHead().insertRow(), 몸 = t.createTBody();
    칸들.forEach((h) => { 머리줄.appendChild(document.createElement("th")).textContent = h; });
    const 줄넣기 = (글, 단추들) => {
      const tr = 몸.insertRow();
      글.forEach((v) => { tr.insertCell().textContent = v; });
      tr.insertCell().append(...단추들);
      글들.push([...글, 단추들.map((b) => b.textContent).join("    ")]);
    };
    if (보기 === "상품") {
      const 통계 = new Map();
      for (const x of 줄들.filter(맞음)) {
        const g = 통계.get(x.상품) || 통계.set(x.상품, { 수: 0, 남음: 0, 별: {} }).get(x.상품);
        g.수++;
        if (!끝남(x)) g.남음++;
        for (const k of 구분(x)) g.별[k] = (g.별[k] || 0) + 1;
      }
      for (const [이름, g] of [...통계].sort((a, z) => z[1].수 - a[1].수)) 줄넣기(
        [이름, String(g.수), String(g.남음), Object.entries(g.별).sort((a, z) => z[1] - a[1]).map((k) => k.join(" ")).join(", ")],
        [단추("리뷰 보기", () => { 보기 = "전체"; 폼.종류.value = "상품명"; 폼.말.value = 이름; 그리기(); 받기(); }), 상품찾기(이름)]);
      알림.textContent = "상품 " + 통계.size + "개";
    } else {
      const 보일 = 보기 === "볼것" ? 줄들.filter((x) => !끝남(x) && 맞음(x)) : 줄들;
      for (const x of 보일) 줄넣기(
        [보기 === "볼것" ? 구분(x).join(", ") : x.감정 < 0 || x.별점 <= 3 ? 구분(x).join(", ") : "", x.날, "★" + x.별점, x.상품, x.내용, x.사진 ? String(x.사진) : "", x.네이버 ? "네이버" : "자사몰"],
        [...(보기 === "볼것" ? [단추("확인 끝", (b) => 확인끝(x, b), "vp-확인끝")] : []), 상품찾기(x.상품),
          링크("크리마에서 열기", "https://admin.cre.ma/v2/review/reviews?search_type=review_id&search_query=" + x.id)]);
      알림.textContent = 보기 === "볼것" ? 보일.length + "건" : "모두 " + 모두.toLocaleString() + "건 중 " + 보일.length + "건";
      더.hidden = 보기 !== "전체" || 줄들.length >= 모두;
    }
    통.replaceChildren(t);
    통.hidden = !글들.length;
    window.VP표.넓이틀(t, 칸들, "vp열넓이:리뷰관리:" + (보기 === "상품" ? "상품" : "리뷰")).맞춤(글들, (i) => ({ 내용: { 끝: 460 }, 상품명: { 끝: 220 }, 처리: { 끝: 360, 더함: 60 } })[칸들[i]] || { 끝: 150, 더함: 24 });
  }

  폼.addEventListener("submit", (e) => { e.preventDefault(); 받기(); });
  폼.일수.addEventListener("change", () => 받기());
  더.addEventListener("click", () => 받기(true));
  로그인.addEventListener("click", async () => {
    로그인.disabled = true;
    알림.textContent = "열린 창에서 크리마에 로그인해 주세요.";
    await window.VP크리마("로그인창");
    for (let i = 0; i < 100; i++) {                    // 5분까지 3초마다
      await new Promise((풀) => setTimeout(풀, 3000));
      if ((await window.VP크리마("상태"))?.로그인) { window.VP크리마("창닫기"); 로그인.disabled = false; 받기(); return; }
    }
    로그인.disabled = false;
  });

  그리기();
  if (!window.VP크리마) {
    폼.hidden = 보기칸.hidden = true;
    알림.replaceChildren("확장을 새로 받아 덮어쓰면 리뷰가 보입니다. ", 링크("새로 받기", "https://vivivic-cloud.github.io/vivivic-apps/" + encodeURIComponent("벤더피아연동") + "/"));
  } else 받기();
})();
