/* 배경 글 — 깃허브 화면 글을 **받아서 벤더피아 페이지 세상(MAIN)에 넣어 주는** 일만 한다. (10-25 「GitHub 코드를 못 받는 문제」)

   왜 필요한가: 확장의 content script(따로인 세상)가 문서에 박는 `<script>` 는 **확장의 CSP**(`script-src 'self' …`)로 검사받아
   깃허브 주소도 인라인 글도 막힌다(요청이 나가기도 전에 실패). 배경 글이 `fetch` 로 받아 `chrome.scripting.executeScript`
   `world:"MAIN"` 으로 넣으면 **페이지 CSP** 로 검사받는다(벤더피아에는 없다). 불러오기.js·짚개.js 가 부탁한다.

   ⚠⚠ 허락한 주소는 **깃허브 페이지 한 집 `https://vivivic-cloud.github.io/vivivic-apps/` 아래 .js 뿐**이다. 넓히지 마라.
     쿠키는 안 싣는다(`credentials:"omit"`). 부탁은 우리 content script(`sender.id`가 이 확장)만 받는다.
   ⚠ 두 벌 방지: 넣기 전에 문서 뿌리 `data-vp-글` 에 그 파일 이름이 있으면 안 넣는다(확장 안 뒷길과 서로 본다). */
const 집 = "https://vivivic-cloud.github.io/vivivic-apps/";

const 허락한주소 = (주소) => {
  try {
    const u = new URL(주소);
    return u.href.startsWith(집) && /\.js$/.test(u.pathname) && !u.pathname.includes("..");
  } catch (e) { return false; }
};

const 받기 = async (주소) => {
  const 끊개 = new AbortController();
  const 시계 = setTimeout(() => 끊개.abort(), 5000);
  try {
    const r = await fetch(주소, { signal: 끊개.signal, credentials: "omit", cache: "no-cache" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.text();
  } catch (e) {
    throw new Error(e && e.name === "AbortError" ? "5초 안에 못 받음" : String(e && e.message || e));
  } finally { clearTimeout(시계); }
};

/* 페이지 세상(MAIN)에서 도는 토막 — 인자만 받는다(바깥 변수 못 씀) */
const 넣는토막 = (글, 이름) => {
  const R = document.documentElement;
  const 돌린 = (R.getAttribute("data-vp-글") || "").split("|");
  if (돌린.includes(이름)) return "이미";
  const 시험 = document.createElement("script");
  시험.textContent = 'document.documentElement.setAttribute("data-vp-인라인","1")';
  R.appendChild(시험); 시험.remove();
  if (R.getAttribute("data-vp-인라인") !== "1") return "탈:페이지가 인라인 글을 막음(CSP)";
  R.setAttribute("data-vp-글", 돌린.concat(이름).join("|"));
  const s = document.createElement("script");
  s.textContent = 글 + "\n//# sourceURL=" + 이름;
  R.appendChild(s); s.remove();
  return "돌림";
};

chrome.runtime.onMessage.addListener((m, 보낸이, 답) => {
  if (!m || m.__vp !== "깃글" || 보낸이.id !== chrome.runtime.id || !보낸이.tab) return;
  const 목록 = Array.isArray(m.목록) ? m.목록.slice(0, 16) : [];
  (async () => {
    const 결과 = {};
    // 받기는 한꺼번에, 넣기는 차례대로(vp-data.js 가 goods.js 보다 먼저여야 한다)
    const 받는중 = 목록.map((x) => {
      if (!x || typeof x.이름 !== "string" || !허락한주소(x.주소)) return Promise.resolve({ e: "허락 안 한 주소" });
      return 받기(x.주소).then((t) => ({ t }), (e) => ({ e: e.message }));
    });
    for (let i = 0; i < 목록.length; i++) {
      const 이름 = String(목록[i] && 목록[i].이름), 낱 = await 받는중[i];
      if (낱.t == null) { 결과[이름] = "탈:" + 낱.e; continue; }
      try {
        const [r] = await chrome.scripting.executeScript({
          target: { tabId: 보낸이.tab.id, frameIds: [보낸이.frameId || 0] },
          world: "MAIN", func: 넣는토막, args: [낱.t, 이름],
        });
        결과[이름] = (r && r.result) || "탈:넣은 답 없음";
      } catch (e) { 결과[이름] = "탈:넣기 실패 " + String(e && e.message || e).slice(0, 80); }
    }
    답({ 결과 });
  })();
  return true;
});

/* ── 서류관리에 「벤더피아 로그인돼 있나 · 누구인가」 알려 주기 (11-02) ──────────

   · 묻는 쪽 = `서류다리.js`(서류관리 페이지의 content script)뿐. sender 가 이 확장 + 서류관리 주소일 때만 답한다.
   · 벤더피아 `/index.aspx` 를 **사용자 크롬의 벤더피아 쿠키를 실어** GET 한다(조회만). 틀이면 안쪽 frame 쪽도 차례로(4개까지).
       로그인 칸(`txtID`)이 보이면 → 안 됨 · 메뉴 「배송관리」 나 틀(로그인 칸 없음)이 보이면 → 됨 · 둘 다 아니면 → 모름(null).
     이 GET 이 벤더피아 세션을 늘려 준다 — 서류관리가 열려 있는 동안 5분마다 물으니 그동안 로그인이 안 끊긴다.
   · 아이디 = login.js 가 우리 로그인 칸에서 **아이디만** 적어 둔 `vpWho`(chrome.storage.local). 비밀번호는 어디에도 안 적는다.
     이름 = 벤더피아 쪽 글에서 「OOO님」 을 찾으면(못 찾으면 빈칸 — 11-02 진짜 화면에서 자리를 못 봄).
   ⚠ 쿠키·벤더피아 글은 서류관리로 **안 넘긴다** — 답은 { 로그인, 아이디, 이름, 까닭, 판 } 뿐. */
const 서류집 = "https://vivivic-cloud.github.io/vivivic-docs/";
const 벤더피아집 = "https://vendorpia.com";
let 누구중 = null, 누구때 = 0, 누구답 = null;

const 벤더피아받기 = async (주소) => {
  const 끊개 = new AbortController();
  const 시계 = setTimeout(() => 끊개.abort(), 8000);
  try {
    const r = await fetch(주소, { signal: 끊개.signal, credentials: "include", cache: "no-store", redirect: "follow" });
    return { 주소: r.url, 글: (await r.text()).slice(0, 400000), ok: r.ok, status: r.status };
  } finally { clearTimeout(시계); }
};
const 로그인칸 = (글) => /\bid\s*=\s*["']?txtID\b/i.test(글) || /\bid\s*=\s*["']?frmSign\b/i.test(글);
const 메뉴있나 = (글) => />\s*배송관리\s*</.test(글);
const 틀주소들 = (글, 바탕) => [...글.matchAll(/<i?frame\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)]
  .map((m) => { try { return new URL(m[1].replace(/&amp;/g, "&"), 바탕).href; } catch (e) { return ""; } })
  .filter((u) => u.startsWith(벤더피아집 + "/") || u.startsWith("https://www.vendorpia.com/"));
const 이름찾기 = (글) => {
  const 맨글 = 글.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
  for (const m of 맨글.matchAll(/([가-힣]{2,5}|[A-Za-z][\w.]{1,19})\s*님/g))
    if (!/^(고객|회원|사용자|관리자|담당자|사장|선생)$/.test(m[1])) return m[1];
  return "";
};

async function 벤더피아누구() {
  const 판 = chrome.runtime.getManifest().version;
  let 누구 = {};
  try { 누구 = (await chrome.storage.local.get("vpWho")).vpWho || {}; } catch (e) {}
  const 아이디 = typeof 누구.id === "string" ? 누구.id.slice(0, 40) : "";
  try {
    const 첫 = await 벤더피아받기(벤더피아집 + "/index.aspx");
    const 쪽들 = [첫];
    for (const u of 틀주소들(첫.글, 첫.주소).slice(0, 4)) {
      try { 쪽들.push(await 벤더피아받기(u)); } catch (e) {}
    }
    if (쪽들.some((x) => 로그인칸(x.글))) return { 로그인: false, 아이디, 이름: "", 까닭: "로그인 화면", 판 };
    const 됨 = 쪽들.some((x) => 메뉴있나(x.글)) || 쪽들.length > 1;
    let 이름 = "";
    for (const x of 쪽들) if ((이름 = 이름찾기(x.글))) break;
    if (됨) return { 로그인: true, 아이디, 이름, 까닭: "", 판 };
    return { 로그인: null, 아이디, 이름, 까닭: "모름 " + 첫.status, 판 };
  } catch (e) {
    return { 로그인: null, 아이디, 이름: "", 까닭: "못 닿음 " + String(e && e.message || e).slice(0, 40), 판 };
  }
}

chrome.runtime.onMessage.addListener((m, 보낸이, 답) => {
  if (!m || m.__vp !== "벤더피아누구" || 보낸이.id !== chrome.runtime.id) return;
  if (!String(보낸이.url || 보낸이.origin || "").startsWith(서류집)) return;
  // 3초 안에 다시 물으면 같은 답(탭 여럿·겹쳐 물음). 「다시」 는 그 3초를 건너뛴다.
  if (!m.다시 && 누구답 && Date.now() - 누구때 < 3000) { 답(누구답); return; }
  if (!누구중) 누구중 = 벤더피아누구().then((r) => { 누구답 = r; 누구때 = Date.now(); 누구중 = null; return r; });
  누구중.then(답);
  return true;
});

/* ── 창이 모두 닫히면 벤더피아 로그아웃 (12-16, 0.35.49) ──────────

   · 우리 프로그램·서류관리·벤더피아 탭이 하나도 안 남으면 벤더피아 `LogOut.aspx` 를 한 번 연다. 하나라도 남으면 그대로
     (벤더피아 창만 닫고 발주역입력에서 단품 검색·단가 보기가 이어지게). 새로고침·이동은 탭이 안 없어져 해당 없음.
   · 크롬을 통째로 끄면 닫힘 신호가 안 올 수 있어 다음에 켤 때 한다.
   · `vpWho`(우리 로그인 칸으로 로그인함)가 있을 때만 → 끊으면 지움. 못 닿으면 남겨 두어 다음 탭 닫힘 때 다시. */
const 우리창 = ["https://vendorpia.com/*", "https://www.vendorpia.com/*", 집 + "*", 서류집 + "*"];
const 벤더피아끊기 = async () => {
  if (!(await chrome.storage.local.get("vpWho")).vpWho) return;
  const r = await 벤더피아받기(벤더피아집 + "/LogOut.aspx");
  if (!r.ok) return;
  await chrome.storage.local.remove("vpWho");
  누구답 = null;
};
chrome.tabs.onRemoved.addListener(async (닫힌) => {
  try {
    if ((await chrome.tabs.query({ url: 우리창 })).some((t) => t.id !== 닫힌)) return;
    await 벤더피아끊기();
  } catch (e) {}
});
chrome.runtime.onStartup.addListener(() => { 벤더피아끊기().catch(() => {}); });

/* ── 발주역입력 재단에 「벤더피아연동 단품관리 목록」 건네기 (11-16 [단품다리], 0.35.0) ──────────

   · 묻는 쪽 = `단품다리.js`(github.io `/vivivic-apps/발주역입력/` 의 content script)뿐. sender 가 이 확장 + 그 주소일 때만 답한다.
   · 차례: ① 로그인 확인 = 서류관리와 같은 `벤더피아누구()`(벤더피아 `/index.aspx` 조회). 로그인 아니면 목록 없이 { 로그인:false }.
           ② 단품관리 화면과 **같은 저장**(`vpCache:/System/Master/goods.aspx|단품명|{}||2000-01-01|<오늘>`)에 오늘 받은 것이 있으면 그것.
              「다시」 면 그 단품관리 저장(`vpCache:/System/Master/goods.aspx|단품명|…`)만 먼저 지운다 — 단품관리 화면을 새로고침한 것과 같은 뜻.
           ③ 없으면 화면 없는 문서(`단품받기.html`, offscreen DOM_PARSER)에서 vp-data.js `list()` 를 단품관리 미리 받기와 같은 조건으로 돌려
              벤더피아에 새로 묻고, 같은 열쇠에 담긴 것을 읽어 건넨다. 끝나면 그 문서를 닫는다.
   · 건네는 줄 = [단품코드, 단품명, 판매상태] 세 칸만. 같은 코드 여러 줄은 하나로, 차례 = 중지 아닌 것 먼저 · 단품명 가나다 · 코드
     (goods.js `단품목록짓기` 와 같은 차례).
   ⚠ 받은 목록은 **페이지(그 탭)로만** 간다. 창고·바깥으로 안 보낸다. */
const 단품쪽 = "https://vivivic-cloud.github.io/vivivic-apps/발주역입력/";
const 단품주소 = "/System/Master/goods.aspx";
const 단품열쇠앞 = "vpCache:" + 단품주소 + "|단품명|";
const 오늘글 = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const 단품열쇠 = () => 단품열쇠앞 + "{}||2000-01-01|" + 오늘글();
const 받기문서 = "단품받기.html";
let 단품중 = null;

const 단품세칸 = (hit) => {
  const h = (hit && hit.heads) || [], ci = h.indexOf("단품코드"), ni = h.indexOf("단품명"), si = h.indexOf("판매상태");
  if (ci < 0 || ni < 0) return null;
  const m = new Map();
  for (const r of hit.rows || []) {
    const c = String(r[ci] == null ? "" : r[ci]).trim(), n = String(r[ni] == null ? "" : r[ni]).trim();
    if (!c || !n || n === "합계") continue;
    m.set(c, [c, n, si < 0 ? "" : String(r[si] == null ? "" : r[si]).trim()]);
  }
  return [...m.values()].sort((a, b) => (a[2] === "중지") - (b[2] === "중지")
    || a[1].localeCompare(b[1], "ko", { numeric: true }) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
};

async function 화면없이받기() {
  const 주소 = chrome.runtime.getURL(받기문서);
  try {
    const 있나 = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"], documentUrls: [주소] });
    if (!있나.length) await chrome.offscreen.createDocument({ url: 받기문서, reasons: ["DOM_PARSER"], justification: "벤더피아 단품관리 목록을 단품관리 화면과 같은 방식으로 받아 읽는다" });
    return await chrome.runtime.sendMessage({ __vp: "단품받기시작" });
  } finally {
    try { await chrome.offscreen.closeDocument(); } catch (e) {}
  }
}

async function 단품목록주기(다시) {
  const 판 = chrome.runtime.getManifest().version;
  const 누구 = await 벤더피아누구();
  if (누구.로그인 !== true) return { 로그인: 누구.로그인, 까닭: 누구.까닭 || "", 판 };
  if (다시) {
    const 다 = await chrome.storage.local.get(null);
    await chrome.storage.local.remove(Object.keys(다).filter((k) => k.startsWith(단품열쇠앞)));
  }
  const 열쇠 = 단품열쇠();
  let hit = (await chrome.storage.local.get(열쇠))[열쇠];
  let 까닭 = "";
  if (!hit) {
    const r = await 화면없이받기().catch((e) => ({ 됨: false, 까닭: String(e && e.message || e).slice(0, 80) }));
    if (!r || !r.됨) 까닭 = (r && r.까닭) || "받지 못함";
    hit = (await chrome.storage.local.get(열쇠))[열쇠];
  }
  const 줄 = hit ? 단품세칸(hit) : null;
  if (!줄) return { 로그인: true, 아이디: 누구.아이디, 까닭: 까닭 || "단품관리 목록이 비었습니다", 판 };
  return { 로그인: true, 아이디: 누구.아이디, 까닭: "", 판, 받은때: hit.at || null, 줄 };   // 아이디 = 12-16 머리 「○○님(아이디) 로그인됨」(shared/질문.js)
}

chrome.runtime.onMessage.addListener((m, 보낸이, 답) => {
  if (!m || 보낸이.id !== chrome.runtime.id) return;
  if (m.__vp === "단품목록") {
    let 쪽 = "";
    try { 쪽 = decodeURI(String(보낸이.url || "")); } catch (e) { return; }
    if (!쪽.startsWith(단품쪽)) return;
    // 탭 여럿이 겹쳐 물으면 하나로(벤더피아에 같은 조회를 두 번 안 보낸다). 「다시」 가 아니면 진행 중인 것을 같이 기다린다.
    // 「다시」 는 진행 중인 것이 끝난 뒤에 이어서(화면 없는 문서는 한 번에 하나뿐).
    if (!단품중 || m.다시) {
      const 앞 = 단품중 || Promise.resolve();
      const 새 = 앞.catch(() => {}).then(() => 단품목록주기(!!m.다시))
        .catch((e) => ({ 로그인: null, 까닭: "탈 " + String(e && e.message || e).slice(0, 60) }));
      단품중 = 새;
      새.then(() => { if (단품중 === 새) 단품중 = null; });
    }
    단품중.then(답);
    return true;
  }
  if (m.__vp === "단품받기저장") {
    // 화면 없는 문서(단품받기.html)의 VP저장 — 그 문서에서 온 것만. 단품관리 저장 열쇠만 쓰게 한다.
    if (String(보낸이.url || "") !== chrome.runtime.getURL(받기문서)) return;
    const s = chrome.storage.local;
    const 열쇠만 = (k) => typeof k === "string" && k.startsWith(단품열쇠앞);
    (async () => {
      if (m.일 === "get") {
        if (m.열쇠 === null) { const 다 = await s.get(null); const 남 = {}; for (const k of Object.keys(다)) if (열쇠만(k)) 남[k] = 다[k]; return 남; }
        return 열쇠만(m.열쇠) ? await s.get(m.열쇠) : {};
      }
      if (m.일 === "set") { const v = m.값 || {}; if (Object.keys(v).every(열쇠만)) await s.set(v); return null; }
      if (m.일 === "remove") { const k = [].concat(m.열쇠 || []).filter(열쇠만); if (k.length) await s.remove(k); return null; }
      return null;
    })().then(답, () => 답(null));
    return true;
  }
});

/* ── 사방넷 다리 (11-27) ──────────────────────────────

   · 로그인 = **사방넷 공식 로그인 창**(`www.sabangnet.co.kr/login/login-main`)을 작은 창으로 열 뿐. 아이디·비밀번호는 사용자가 그 창에 직접 넣는다.
     ⚠ 이 확장은 아이디·비밀번호를 **받지도 적지도 않는다**(깃·창고·저장소 어디에도). 로그인되면 사방넷이 `.sabangnet.co.kr` 쿠키 `Authorization`(JWT, 약 12시간)을 남긴다.
   · 자료 = 그 쿠키 표로 사방넷 관리 서버(쿠키 `WSRVR_URL_ADDR_NEW`, 예 sbadmin07)에 **읽기 네 길만** POST — 아래 `사방넷길` 밖은 거절(수정·전송·삭제 길 없음).
     답은 여기서 필요한 칸만 남겨 넘긴다(상품명·옵션·상품코드·상태·몰 연결). 판매가·원가는 버린다.
   · 묻는 쪽 = 벤더피아 쪽 우리 content script(불러오기.js)뿐. 표(쿠키)는 화면으로 **안 넘긴다** — 상태는 {로그인, 남은분, 계정} 만. */
const 사방넷집 = "https://www.sabangnet.co.kr";
const 사방넷로그인쪽 = 사방넷집 + "/login/login-main";
const 사방넷길 = {
  매핑: "/prod-api/customer/order/ProductCodeMapping/getProductCodeMappingSearch",
  단품: "/prod-api/customer/product/sku-bulk-modify-list",
  연결: "/prod-api/customer/order/SkuCodeMapping/getSkuCodeMappingSearch",
  연결단품: "/prod-api/customer/order/SkuCodeMapping/getMpngHisSkuCodeMappingLists",
};
let 사방넷창 = null;
async function 사방넷쿠키(이름) {
  try { const c = await chrome.cookies.get({ url: 사방넷집 + "/", name: 이름 }); return c ? decodeURIComponent(c.value) : ""; } catch (e) { return ""; }
}
async function 사방넷상태() {
  const 표 = (await 사방넷쿠키("Authorization")).replace(/^Bearer\s+/i, "");
  let 끝 = 0, 계정 = "";
  try { const p = JSON.parse(atob(표.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); 끝 = (p.exp || 0) * 1000; 계정 = String(p.svcAcntId || ""); } catch (e) {}
  const 남은분 = 끝 ? Math.floor((끝 - Date.now()) / 60000) : 0;
  return { 로그인: !!표 && 남은분 > 1, 남은분, 계정 };
}
const 배열찾기 = (o, d = 0) => {
  if (Array.isArray(o) && o.length && typeof o[0] === "object") return o;
  if (o && typeof o === "object" && d < 4) for (const k in o) { const x = 배열찾기(o[k], d + 1); if (x) return x; }
  return null;
};
async function 사방넷묻기(길, 몸) {
  const 표 = (await 사방넷쿠키("Authorization")).replace(/^Bearer\s+/i, "");
  const 서버 = await 사방넷쿠키("WSRVR_URL_ADDR_NEW");
  if (!표) return { 로그인: false };
  if (!/^sbadmin\d{1,3}\.sabangnet\.co\.kr$/.test(서버)) return { 로그인: true, 탈: "관리 서버 모름" };
  const 끊개 = new AbortController();
  const 시계 = setTimeout(() => 끊개.abort(), 120000);
  try {
    const r = await fetch("https://" + 서버 + 길, {
      method: "POST", signal: 끊개.signal, credentials: "omit", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json;charset=UTF-8", Authorization: "Bearer " + 표 },
      body: JSON.stringify(몸),
    });
    if (r.status === 401 || r.status === 403) return { 로그인: false, status: r.status };
    if (!r.ok) return { 로그인: true, 탈: "HTTP " + r.status };
    return { 로그인: true, 줄: 배열찾기(await r.json()) || [] };
  } catch (e) {
    return { 로그인: true, 탈: String(e && e.message || e).slice(0, 60) };
  } finally { clearTimeout(시계); }
}
async function 사방넷자료() {
  const 계정 = await 사방넷쿠키("svcAcntId");
  const [매, 단, 연] = await Promise.all([
    사방넷묻기(사방넷길.매핑, { svcAcntId: 계정, dayOption: "001", startDate: "20000101", endDate: "20991231", pageOffset: 0, pageSize: 20000, currentPage: 1,
      sortOption: "001", sort: "DESC", dateDiv: "reg_dm", orderStrd: "reg_dm", orderDegreeStrd: "asc", shmaId: "shop0055", amtInq: "N", excelDownYn: "N" }),
    사방넷묻기(사방넷길.단품, { svcAcntId: 계정, dayOption: "prdFstRegsDt", startDate: "20000101", endDate: "20991231", pageSize: 50000, pageOffset: 0, currentPage: 1,
      sortOption: "prdNo", sortValue: "ASC", catMpngDivCd: "", stdCatCdList: [], crtinvQtZero: false, vrtlStocQtZero: false, sftinvQtZero: false,
      setDivCdL: false, setDivCdP: false, setDivCdG: false, stockUnderSft: false, useStockSelect: false, stockOption: "CRTINV_QT",
      productStatus: [], skuSplyStsCd: "", searchCondition: "", searchKeyword: "", searchKeywordList: [], downloadScale: "SELECTED" }),
    사방넷묻기(사방넷길.연결, { svcAcntId: "", dayOption: "001", startDate: "20000101", endDate: "20991231", pageOffset: 0, pageSize: 50000, currentPage: 1, total: 0,
      sortOption: "001", sort: "DESC", searchCondition: "", searchKeyword: "", searchKeywordList: [""], selectExcelList: null, dateDiv: "reg_dm", orderStrd: "reg_dm", orderDegreeStrd: "asc",
      shmaId: "", shmaCnctnLoginId: "", acntRegsSrno: null, lnkgCrtnDivCd: "", downloadType: "", excelDownYn: "N", excelDownGb: "", checkList: null, ipAddress: "", allGradeGubun: "001", allUserType: "02" }),
  ]);
  if ([매, 단, 연].some((x) => x.로그인 === false)) return { 로그인: false };
  if (매.탈 || 단.탈 || 연.탈) return { 로그인: true, 탈: 매.탈 || 단.탈 || 연.탈 };
  /* 몰 상품마다 이어진 단품번호 — 연결이 있는 줄만, 넷씩. 하나라도 못 받으면 통째로 못 받음(반쪽 자료를 안 넘긴다) */
  const 이음 = new Map(), 물을 = 연.줄.filter((x) => Number(x.mpngCnt) > 0);
  let 차례 = 0, 막힘 = null;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (!막힘 && 차례 < 물을.length) {
      const x = 물을[차례++], 답 = await 사방넷묻기(사방넷길.연결단품, x);
      if (답.로그인 === false || 답.탈) { 막힘 = 답; return; }
      이음.set(x, [...new Set(답.줄.map((v) => String(v.skuNo || "")))]);
    }
  }));
  if (막힘) return 막힘;
  return {
    로그인: true,
    매핑: 매.줄.map((x) => [String(x.prdNo || ""), String(x.shmaPrdNo || ""), String(x.prdNm || "")]),
    단품: 단.줄.map((x) => [String(x.prdNo || ""), String(x.skuAbbrNm || ""), String(x.onsfPrdCd || ""),
      String(x.skuNo || ""), String(x.optDtlNm || ""), String(x.skuSplyStsCd || ""), String(x.prdNm || ""), String(x.prdSplyStsCd || "")]),
    연결: 연.줄.map((x) => [String(x.prdNo || ""), String(x.shmaNm || ""), String(x.shmaPrdNo || ""), 이음.get(x) || []]),
  };
}
chrome.runtime.onMessage.addListener((m, 보낸이, 답) => {
  if (!m || m.__vp !== "사방넷" || 보낸이.id !== chrome.runtime.id || !보낸이.tab) return;
  if (!/^https:\/\/(www\.)?vendorpia\.com\//.test(String(보낸이.url || ""))) return;
  (async () => {
    if (m.할일 === "상태") return await 사방넷상태();
    if (m.할일 === "로그인창") {
      const 상 = await 사방넷상태();
      if (상.로그인) return 상;
      try { if (사방넷창 != null) await chrome.windows.update(사방넷창, { focused: true }); else throw 0; }
      catch (e) { const w = await chrome.windows.create({ url: 사방넷로그인쪽, type: "popup", width: 560, height: 760, focused: true }); 사방넷창 = w.id; }
      return 상;
    }
    if (m.할일 === "창닫기") { if (사방넷창 != null) { try { await chrome.windows.remove(사방넷창); } catch (e) {} 사방넷창 = null; } return true; }
    if (m.할일 === "자료") return await 사방넷자료();
    return null;
  })().then(답, (e) => 답({ 탈: String(e && e.message || e).slice(0, 60) }));
  return true;
});
chrome.windows.onRemoved.addListener((id) => { if (id === 사방넷창) 사방넷창 = null; });

/* ── 크리마 다리 (12-31) ──
   로그인된 크리마(admin.cre.ma) 리뷰를 읽어 화면(리뷰관리.js)에 건네기만 한다. 아무 데도 안 적는다.
   · 할일 여섯뿐: 상태 · 로그인창 · 창닫기 · 볼것 · 찾기 · 확인. 주소는 여기서만 만든다(화면이 준 주소로는 안 간다).
   · 쓰기는 「확인」 하나 — 크리마 「관리 완료」 표시(check_status). 답글·숨김·삭제·적립금 길은 없다.
   · 아이디·비밀번호는 크리마 로그인 창에 사람이 직접 넣는다. 고객 이름·아이디·전화·주문 칸은 여기서 버리고 안 넘긴다. */
const 크리마집 = "https://admin.cre.ma";
const 크리마날 = (전) => new Date(Date.now() + 9 * 3600000 - 전 * 86400000).toISOString().slice(0, 10);
let 크리마창 = null;
async function 크리마읽기(길, 물음) {
  const r = await fetch(크리마집 + "/api/review/" + 길 + "?" + new URLSearchParams(물음), { credentials: "include", cache: "no-store", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
  if (r.status === 401 || r.status === 403) throw Object.assign(new Error("로그인"), { 로그인: false });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const x = (await r.json()).reviews;
  if (!x || !Array.isArray(x.items)) throw new Error("크리마 자료 모양이 바뀜");
  return { 모두: Number(x.total_count) || 0, 줄: x.items.map((v) => ({
    id: Number(v.id), 날: String(v.created_at || "").slice(0, 10), 별점: Number(v.score) || 0, 내용: String(v.message || ""), 상품: String(v.product?.name || ""),
    사진: (v.images?.length || 0) + (v.videos?.length || 0), 네이버: !!v.third_party_id, 감정: Number(v.sentiment_type) || 0, 확인: Number(v.check_status) || 0,
  })) };
}
async function 크리마볼것(일수) {
  const 모음 = new Map();
  const 담기 = (줄, 까닭) => { for (const x of 줄) { const 있 = 모음.get(x.id) || 모음.set(x.id, { ...x, 까닭: [] }).get(x.id); 있.까닭.push(까닭); } };
  const 끝까지 = async (까닭, 길, 물음, 거르기) => {
    for (let page = 1, 받은 = 0; page <= 20; page++) {          // shortcut: 갈래마다 2,000건까지. 넘으면 기간을 줄인다
      const 답 = await 크리마읽기(길, { per: 100, page, date_type: "review_created_at", ...물음 });
      const 줄 = 답.줄.filter(거르기);
      담기(줄, 까닭);
      받은 += 답.줄.length;
      if (!답.줄.length || 줄.length < 답.줄.length || 받은 >= 답.모두) return;
    }
  };
  const 문제 = (tab) => ({ recent_days: 일수, tab, search_type: "product_name", sort: "created_at_desc" });
  await Promise.all([
    끝까지("부정", "caution_reviews", 문제("negative_reviews"), () => true),
    끝까지("신고", "caution_reviews", 문제("reported_reviews"), () => true),
    끝까지("욕설", "caution_reviews", 문제("moderation_reviews"), () => true),
    끝까지("낮은 별점", "reviews", { start_date: 크리마날(일수), end_date: 크리마날(0), sort: "score_asc" }, (x) => x.별점 <= 3),
  ]);
  return { 로그인: true, 모두: 모음.size, 줄: [...모음.values()].sort((a, z) => (z.날 > a.날 ? 1 : z.날 < a.날 ? -1 : z.id - a.id)) };
}
/* 쓰기는 크리마 쪽 탭 안에서 보낸다 — 확장에서 바로 보내면 보낸 곳(Origin)이 달라 막힐 수 있다. 열린 크리마 탭이 없으면 뒤에서 잠깐 열고 닫는다. */
async function 크리마확인(id, 비트들) {
  let 내탭 = null, [탭] = await chrome.tabs.query({ url: 크리마집 + "/*", status: "complete" });
  try {
    if (!탭) {
      탭 = 내탭 = await chrome.tabs.create({ url: 크리마집 + "/robots.txt", active: false });
      for (let i = 0; i < 50 && (await chrome.tabs.get(탭.id)).status !== "complete"; i++) await new Promise((풀) => setTimeout(풀, 200));
    }
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: 탭.id }, args: [id, 비트들], func: async (id, 비트들) => {
      try {
        const s = await fetch("/api/session", { headers: { Accept: "application/json" }, cache: "no-store" });
        if (!s.ok) return s.status;
        const 표 = (await s.json()).csrf_token;
        for (const n of 비트들) {
          const r = await fetch("/api/review/reviews/" + id, { method: "PATCH", headers: { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-Token": 표 }, body: JSON.stringify({ review: { check_status_to_set: n } }) });
          if (!r.ok) return r.status;
        }
        return 200;
      } catch (e) { return 0; }
    } });
    if (result === 401 || result === 403) return { 로그인: false };
    if (result !== 200) return { 탈: "HTTP " + result };
  } finally { if (내탭) chrome.tabs.remove(내탭.id).catch(() => {}); }
  const x = (await 크리마읽기("reviews", { per: 1, search_type: "review_id", search_query: id })).줄.find((v) => v.id === id);   // 정말 표시됐는지 다시 읽는다
  return x ? { 로그인: true, 확인: x.확인 } : { 탈: "다시 읽지 못함" };
}
chrome.runtime.onMessage.addListener((m, 보낸이, 답) => {
  if (!m || m.__vp !== "크리마" || 보낸이.id !== chrome.runtime.id || !보낸이.tab) return;
  if (!/^https:\/\/(www\.)?vendorpia\.com\//.test(String(보낸이.url || ""))) return;
  const 값 = m.값 || {}, 일수 = [7, 30, 90, 365].includes(값.일수) ? 값.일수 : 7;
  (async () => {
    if (m.할일 === "상태") { await 크리마읽기("reviews", { per: 1 }); return { 로그인: true }; }
    if (m.할일 === "로그인창") {
      try { if (크리마창 != null) await chrome.windows.update(크리마창, { focused: true }); else throw 0; }
      catch (e) { const w = await chrome.windows.create({ url: 크리마집 + "/v2/login", type: "popup", width: 560, height: 760, focused: true }); 크리마창 = w.id; }
      return true;
    }
    if (m.할일 === "창닫기") { if (크리마창 != null) { try { await chrome.windows.remove(크리마창); } catch (e) {} 크리마창 = null; } return true; }
    if (m.할일 === "볼것") return await 크리마볼것(일수);
    if (m.할일 === "찾기") {
      const 말 = String(값.말 || "").slice(0, 200);
      return { 로그인: true, ...await 크리마읽기("reviews", { per: 100, page: Math.max(1, Number(값.쪽) || 1), date_type: "review_created_at", start_date: 크리마날(일수), end_date: 크리마날(0), sort: "created_at_desc",
        ...(말 ? { search_type: 값.종류 === "내용" ? "review_message" : "product_name", search_query: 말 } : {}) }) };
    }
    if (m.할일 === "확인") {
      const 비트들 = Array.isArray(값.비트) ? 값.비트.filter((n) => [1, 2, 8].includes(n)) : [];
      if (!Number.isSafeInteger(값.id) || 값.id <= 0 || !비트들.length) return { 탈: "잘못된 부탁" };
      return await 크리마확인(값.id, 비트들);
    }
    return null;
  })().then(답, (e) => 답(e && e.로그인 === false ? { 로그인: false } : { 탈: String(e && e.message || e).slice(0, 60) }));
  return true;
});
chrome.windows.onRemoved.addListener((id) => { if (id === 크리마창) 크리마창 = null; });
