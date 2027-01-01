/* shared/벤더피아단품단추.js — 확장 밖 페이지에서 쓰는 **벤더피아연동 단품 단추** + 단품 상세 「관련 상품」.
   첫 사용: 발주역입력 업체별단품.html v1.3.0 (11-19). 사장님(그대로): 「업체별 단품명에는 이 단품을 포함시키고 있는 상품명을 연결해줘야해
     방법은 벤더피아연동의 단품명 버튼이 그대로 지금 이 표의 단품명에 나타나게 하면 된다. 그 단품안에는 관련상품이 연동되어 보이게 해뒀으니 맞지?」

   꼴·동작 = 벤더피아연동 `goods.js` 그대로(값은 `goods.css` 숫자 그대로 옮김 — 확장 쪽은 안 고쳤다, 재설치 없음):
     단추   = `labelButton` — 누르는 글자 #337ea9 11px + 작은 단품코드(.vp-code) + 「양품 N」(.vp-qty, 재고 있을 때) + 밑 점 줄(.vp-점, 초록 = 재고).
              통은 `div.vp-goods-list`(배송관리 단품명 칸과 같은 통).
     누름   = 단품 상세 창(`.vp-goods-panel` 꼴, 오른쪽에 떠 있는 카드) — 단품코드·단품명·판매상태·양품수 + 「관련 상품」(`productChips`).
     관련 상품 단추 누름 = 연결 항목 팝업(`.vp-modal` 꼴, `popup`) + 「상품관리로 가기」.
   자료(읽기만, 벤더피아 요청 0) — 확장이 단품관리를 열 때 올려 둔 것:
     `납품내역_상품목록/상품_N.줄` = "상품코드\t상품명\t판매상태\t단품코드,단품코드,…" — `loadLinked()` 판매중·전체 기간 목록(= 단품 상세 「관련 상품」 과 같은 목록)
     `납품내역_단품목록/단품_N.줄` = "단품코드\t단품명\t판매상태\t양품수"
     짝 = 단품코드 trim + 소문자(벤더피아연동 `codeKey`).
   빨간 단추 = 색(.vp-관련없음)만, 까닭은 title(마우스 올림). 기준은 아래 12-26.
   11-19 판매중지 상품도 관련 상품에 — 확장 0.35.7 이 판매상태 2(중지)를 따로 받아 같은 `납품내역_상품목록` 에 판매상태 「중지」 로 함께 올림.
     관련 상품 단추 중 그 이름 상품이 모두 중지 = `.vp-중지`(회색·옅게, 판매중 뒤) + title.
   12-26 빨강 기준 바꿈(쓰는 쪽 모두 같음) — 사장님 「아니 이게 판매중인 단품에도 이렇게 되어 있다니까?」 · 「모든영역 다 적용된거지?」: 단품 자체가 「중지」(또는 단품관리에 없음)이고 판매중 상품에도 하나도 안 들었을 때만 빨강. 전에는 단품 상태를 안 보고 판매중 상품이 없으면 빨강.
   12-28 「입고전 N」 — 사장님 「수입관리의 단품버튼에는 양수수량외에 아직 입고전인 발주수량 표기도 필요 합니다」. `VP단품단추.입고전표시 = true` 로 켠 쪽(수입관리)만.
     자료 = `납품내역_단품목록/_입고전.발주` ["단품코드\t안 들어온 수량\t구매사명\t구매발주명"] — 「벤더피아 업데이트」 때 양품수와 같이 저장(goods.js `목록갱신`).
   쓰는 법:
     VP단품단추.읽기({ db, collection, getDocs }) → Promise   (한 번만 받음)
     VP단품단추.단추글(코드, 이름) → HTML 글(통째) — 표 칸 안에 넣는다
     VP단품단추.칠하기(뿌리) — 자료가 오면(또는 표를 다시 그린 뒤) 양품·점·관련없음 색을 입힌다
     VP단품단추.셈() → { 단품, 붙음, 없음 } (뿌리 안 단추 기준이 아니라 마지막 칠하기 기준)
   12-17 점 넷 다 — 사장님 「색 점(외부자료 연결 표시)이 작동 안 함」 → 확장 goods.js 와 같은 판단·같은 색:
     초록 = 재고(양품 칸) · 빨강 = 조혼가구 단품코드(벤더피아연동/johon.js 목록) · 파랑 = 서류관리 연결(창고 docs_단품수량)
     · 주황 = 관련 상품 이름이 inghome 카탈로그(inghome카탈로그/data)와 맞음(goods.js 처럼 상품 단추에만). 읽기만.
   12-17 사장님 「공용만, 단품 버튼에도」 — 노랑(카탈로그) 점 = 단품 단추에도(단품 이름 data-vpn 이 카탈로그와 맞으면 · 같은 ing맞음)
     · 셈() 에 점 수(조혼·카탈로그·서류)도 · 칠한 뒤 window 에 「vp단품칠함」 알림(수입관리 표 위 점 셈). */
(() => {
  if (window.VP단품단추) return;
  const 내주소 = (document.currentScript && document.currentScript.src) || location.href;
  const 자리 = ['artifacts', 'vivivic-4b7ef', 'public', 'data'];
  const 키 = (c) => String(c == null ? '' : c).trim().toLowerCase();
  const 글 = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const 점 = '<span class="vp-점"><i class="g"></i><i class="r"></i><i class="o"></i><i class="b"></i></span>';

  /* goods.css 값 그대로(#vp-root → .vp단품뿌리 / 쪽 안 .vp-goods-list). --ink #37352f · --muted #787774 · --fill #f1f1ef · --line #e3e2e0 (login.css) */
  const 꼴 = document.createElement('style');
  꼴.textContent = `
.vp-goods-list{display:flex;flex-wrap:wrap;gap:6px}
.vp-goods-list button,.vp단품뿌리 .vp-chips button{display:inline-block;width:auto;margin:0;padding:0;border:0;border-radius:0;background:none;
  color:#337ea9;font:inherit;font-size:11px;font-weight:400;text-align:left;cursor:pointer;box-shadow:none;text-decoration:none}
.vp-goods-list button{white-space:nowrap}
.vp단품뿌리 .vp-chips button{font-size:12px}
.vp-goods-list button:hover,.vp단품뿌리 .vp-chips button:hover{background:none;color:#337ea9;text-decoration:underline}
.vp-goods-list button.on,.vp단품뿌리 .vp-chips button.on{background:none;color:#337ea9;font-weight:700;text-decoration:underline}
.vp-goods-list .vp-code,.vp단품뿌리 .vp-code{margin-left:6px;font-size:11px;font-weight:500;color:#787774}
.vp-code.vp-코드줄{display:block;margin-left:0}
.vp-goods-list .vp-qty{margin-left:6px;padding:1px 6px;border-radius:999px;background:#eef7e0;color:#3d6b12;font-size:11px;font-weight:700}
.vp-goods-list .vp-수들{display:inline-block;white-space:nowrap}
.vp-goods-list .vp-입고전{margin-left:4px;padding:1px 6px;border-radius:999px;background:#fdecc8;color:#7a4b00;font-size:11px;font-weight:700;white-space:nowrap}
.vp-goods-list .vp-점,.vp단품뿌리 .vp-chips .vp-점{display:flex;gap:3px;min-height:6px;margin-top:2px;line-height:0}
.vp-점 i{display:none;width:6px;height:6px;border-radius:50%}
.vp-instock .vp-점 i.g{display:block;background:#06AED5}
.vp-johon .vp-점 i.r{display:block;background:#DD1C1A}
.vp-ing .vp-점 i.o{display:block;background:#F0C808}
.vp-서류 .vp-점 i.b{display:block;background:#086788}
.vp단품뿌리 .vp-chips button.vp-중지,.vp단품뿌리 .vp-chips button.vp-중지:hover{color:#9C9C98;opacity:.55}
.vp단품뿌리 .vp-chips button.vp-중지 .vp-code{color:#9C9C98}
.vp-goods-list button.vp-관련없음,.vp-goods-list button.vp-관련없음:hover{color:#FF3B30}
.vp단품뿌리{color:#37352f;font:13px/1.45 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",system-ui,sans-serif}
.vp단품뿌리 .vp-chips{display:flex;flex-wrap:wrap;gap:6px}
.vp단품뿌리 .vp-goods-panel{position:fixed;top:16px;right:16px;bottom:16px;width:380px;max-width:calc(100vw - 32px);
  z-index:2147483646;background:#fff;border:1px solid #e3e2e0;border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,.12);display:flex;flex-direction:column}
.vp단품뿌리 [hidden]{display:none!important}
.vp단품뿌리 .vp-goods-panel-head{display:flex;align-items:flex-start;gap:12px;padding:18px 20px;border-bottom:1px solid #ededeb}
.vp단품뿌리 .vp-goods-panel-head strong{flex:1;font-size:16px;font-weight:800;color:#37352f}
.vp단품뿌리 .vp-goods-panel-head button{width:28px;height:28px;margin:0;padding:0;border:0;border-radius:999px;background:#f1f1ef;color:#37352f;font-size:16px;line-height:1;cursor:pointer;flex:none}
.vp단품뿌리 .vp-goods-panel-body{overflow-y:auto;padding:8px 20px 20px}
.vp단품뿌리 dl{display:grid;grid-template-columns:110px 1fr;gap:8px 12px;margin:12px 0 0;padding-bottom:12px;border-bottom:1px solid #ededeb;font-size:13px}
.vp단품뿌리 dl:last-child{border-bottom:0}
.vp단품뿌리 dt{color:#787774}
.vp단품뿌리 dd{margin:0;word-break:break-all}
.vp단품뿌리 .vp-modal{position:fixed;inset:0;z-index:2147483647;background:rgba(55,53,47,.35);display:flex;align-items:center;justify-content:center;padding:16px}
.vp단품뿌리 .vp-modal-card{width:440px;max-width:100%;max-height:calc(100vh - 32px);display:flex;flex-direction:column;background:#fff;border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.2)}
.vp단품뿌리 .vp-modal-body{overflow-y:auto;padding:0 20px 8px}
.vp단품뿌리 .vp-modal-foot{padding:12px 20px 20px;border-top:1px solid #ededeb}
.vp단품뿌리 .vp-goto{display:block;padding:12px;border-radius:12px;background:#37352f;color:#fff;font-size:14px;font-weight:800;text-align:center;text-decoration:none}`;
  document.head.appendChild(꼴);

  let 정보 = {}, 받기 = null, 다받음 = false, 단품 = new Map(), 입고전 = new Map(), 상품 = new Map(), 상태표 = new Map(), 셈값 = { 단품: 0, 붙음: 0, 없음: 0 };
  const 칠할곳 = new Set();

  async function 문서줄(fb, 이름, 머리) {
    const 눈 = await fb.getDocs(fb.collection(fb.db, ...자리, 이름));
    const 문들 = [];
    눈.forEach((d) => { if (d.id === '_입고전') { 입고전 = new Map(); for (const s of d.data().발주 || []) { const [c, n, 사, 제목] = s.split('\t'); 입고전.set(키(c), [...(입고전.get(키(c)) || []), [Number(n), 사 || '', 제목 || '']]); } return; } if (d.id === '_정보') { 정보[이름] = d.data() || {}; return; } const m = d.id.match(new RegExp('^' + 머리 + '_(\\d+)$')); if (m) 문들.push([Number(m[1]), d.data().줄 || []]); });   // 11-30 _정보(올린때 등)도 받아 둠
    문들.sort((a, b) => a[0] - b[0]);
    return [].concat(...문들.map((x) => x[1]));
  }
  /* 12-17 점 자료(빨강·파랑·주황) — goods.js markJohon·서류연결·ing한이름 과 같은 열쇠. 못 받으면 그 점만 안 켜짐 */
  let 조혼 = new Set(), 서류엄 = new Set(), 서류헐 = new Map(), ing표 = null, 점받기 = null;
  const 엄열쇠 = (v) => String(v == null ? '' : v).trim().replace(/[_▁＿‗]/g, '_');
  const 헐열쇠 = (v) => 엄열쇠(v).replace(/-/g, '_').toLowerCase();
  const 맞춤 = (t) => String(t || '').trim().toLowerCase();
  const 바짝 = (t) => String(t || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^0-9a-z가-힣]/g, '');
  function 서류연결(c) {
    for (const x of String(c == null ? '' : c).split('+')) {
      if (!x.trim()) continue;
      if (서류엄.has(엄열쇠(x))) return true;
      const 짝 = 서류헐.get(헐열쇠(x)); if (짝 && 짝.size === 1) return true;
    }
    return false;
  }
  function ing맞음(n) {
    if (!ing표) return false;
    return ing표.그대로.has(맞춤(n)) || (ing표.줄인.has(바짝(n)) && !ing표.겹침.has(바짝(n)));
  }
  function 점자료(fb) {
    if (점받기) return 점받기;
    /* shortcut: 조혼가구 = johon.js 예비 목록(확장은 조혼가구 화면이 넘긴 새 목록 vpJohon 을 먼저 씀 — 확장 밖에선 못 읽음), 엑셀이 바뀌면 johon.js 를 새로 */
    const 조혼받기 = fetch(new URL('../벤더피아연동/johon.js', 내주소), { cache: 'no-store' }).then((r) => r.text()).then((t) => {
      const 글 = t.slice(t.indexOf('[', t.indexOf('VP_JOHON_PARTS')), t.lastIndexOf(']') + 1).replace(/,\s*\]/g, ']');
      조혼 = new Set(JSON.parse(글).map((p) => 키(p[2])).filter(Boolean));
    });
    const 서류받기 = fb.getDocs(fb.collection(fb.db, ...자리, 'docs_단품수량')).then((눈) => {
      서류엄 = new Set(); 서류헐 = new Map();
      눈.forEach((d) => { const f = d.data() || {}; const 엄 = 엄열쇠(f.code); if (!엄 || !(f.차수들 || []).length) return;
        서류엄.add(엄); const h = 헐열쇠(f.code); if (!서류헐.has(h)) 서류헐.set(h, new Set()); 서류헐.get(h).add(엄); });
    });
    const ing받기 = Promise.all([0, 1, 2, 3].map((i) => fetch(new URL(`../inghome카탈로그/data/p${i}.json`, 내주소), { cache: 'no-store' }).then((r) => (r.ok ? r.json() : []))))
      .then((쪽) => { const 그대로 = new Set(), 줄인 = new Set(), 겹침 = new Set();
        for (const o of 쪽.flat()) { const a = 맞춤(o.t), b = 바짝(o.t); if (a) 그대로.add(a); if (b) { if (줄인.has(b)) 겹침.add(b); else 줄인.add(b); } }
        ing표 = { 그대로, 줄인, 겹침 }; });
    점받기 = Promise.allSettled([조혼받기, 서류받기, ing받기]).then(() => { 칠할곳.forEach((r) => 칠하기(r)); });
    return 점받기;
  }
  /* 11-30 읽기(fb, 다시) — 다시 = 받아 둔 것을 버리고 창고에서 새로 읽음(업체별단품 「새로고침」). 다 받기 전까지는 옛 값으로 그대로 보임(다받음 유지). */
  function 읽기(fb, 다시) {
    점자료(fb);
    if (받기 && !다시) return 받기;
    받기 = Promise.all([문서줄(fb, '납품내역_단품목록', '단품'), 문서줄(fb, '납품내역_상품목록', '상품')]).then(([단줄, 상줄]) => {
      단품 = new Map(); 상품 = new Map(); 상태표 = new Map();
      for (const s of 단줄) {
        const [코드 = '', 이름 = '', 상태 = '', 양품 = ''] = String(s).split('\t');
        if (코드.trim() && !단품.has(키(코드))) 단품.set(키(코드), { 코드: 코드.trim(), 이름, 상태, 양품 });
      }
      for (const s of 상줄) {          // 받은 차례 그대로(= 확장 `productChips` 차례)
        const [코드 = '', 이름 = '', 상태 = '', 단 = ''] = String(s).split('\t');
        if (!코드.trim()) continue;
        const x = { 코드: 코드.trim(), 이름, 상태, 단품들: 단.split(/[,+]/).map((v) => v.trim()).filter(Boolean) };
        상태표.set(키(x.코드), 상태);
        for (const k of new Set(x.단품들.map(키))) { if (!상품.has(k)) 상품.set(k, []); 상품.get(k).push(x); }
      }
      다받음 = true;
      칠할곳.forEach((r) => 칠하기(r));
    });
    받기.catch(() => { 받기 = null; });
    return 받기;
  }

  function 단추글(코드, 이름) {
    const c = String(코드 == null ? '' : 코드).trim();
    return `<div class="vp-goods-list"><button type="button" data-vpc="${글(c)}" data-vpn="${글(이름)}">${글(이름)}${c ? `<small class="vp-code">${글(c)}</small>` : ''}${점}</button></div>`;
  }
  /* 양품(labelButton 과 같음: 재고 값이 있으면 vp-instock + 「양품 N」) · 관련 상품 없음 = 색 + title */
  function 칠하기(뿌리) {
    칠할곳.add(뿌리);
    if (!다받음) return;
    const 본 = new Set(), 붙 = new Set();
    뿌리.querySelectorAll('button[data-vpc]').forEach((b) => {
      const k = 키(b.dataset.vpc), d = 단품.get(k), 다관련 = 상품.get(k) || [];
      const 관련 = 다관련.filter((x) => x.상태 !== '중지').length, 중지수 = 다관련.length - 관련;
      const 양 = d && String(d.양품).trim() !== '' && !isNaN(Number(d.양품)) ? Number(d.양품) : undefined;
      b.classList.toggle('vp-instock', 양 !== undefined);
      b.classList.toggle('vp-johon', 조혼.has(k));
      b.classList.toggle('vp-서류', 서류연결(b.dataset.vpc));
      b.classList.toggle('vp-ing', ing맞음(b.dataset.vpn));
      let q = b.querySelector('.vp-qty');
      if (양 !== undefined) {
        if (!q) { q = document.createElement('small'); q.className = 'vp-qty'; b.insertBefore(q, b.querySelector('.vp-점')); }
        q.textContent = `양품 ${양.toLocaleString()}`;
      } else if (q) q.remove();
      const 전 = window.VP단품단추.입고전표시 && (입고전.get(k) || []).filter(([, 사, 제목]) => !(제목 && window.VP단품단추.입고전뺌 && window.VP단품단추.입고전뺌(사, 제목, b.dataset.vpn))).reduce((a, [n]) => a + n, 0);
      let w = b.querySelector('.vp-입고전');
      if (전) {
        if (!w) { w = document.createElement('small'); w.className = 'vp-입고전'; const 통 = document.createElement('span'); 통.className = 'vp-수들'; b.insertBefore(통, b.querySelector('.vp-점')); if (q) 통.append(q); 통.append(w); }   // 좁은 폭에서도 두 수가 한 줄에
        w.textContent = `입고전 ${전.toLocaleString()}`;
      } else if (w) { const 통 = w.parentNode; w.remove(); 통.replaceWith(...통.childNodes); }
      if (k) { 본.add(k); if (관련) 붙.add(k); }
      const 괜찮 = 관련 || (d && d.상태 !== '중지');
      b.classList.toggle('vp-관련없음', !괜찮);
      if (괜찮) b.removeAttribute('title');
      else b.title = !k ? '단품코드 없음' : !d ? '벤더피아 단품관리에 이 단품코드 없음' : '단품 판매중지 · 이 단품이 든 판매중 상품 없음';
    });
    const 점수 = (c) => 뿌리.querySelectorAll('button[data-vpc].' + c).length;
    셈값 = { 단품: 본.size, 붙음: 붙.size, 없음: 본.size - 붙.size, 조혼: 점수('vp-johon'), 카탈로그: 점수('vp-ing'), 서류: 점수('vp-서류') };
    window.dispatchEvent(new Event('vp단품칠함'));
  }

  /* ── 창 ── */
  let 뿌리 = null, 판, 판제목, 판몸, 창, 창제목, 창몸, 창가기;
  function 뿌리세우기() {
    if (뿌리) return;
    뿌리 = document.body.appendChild(document.createElement('div'));
    뿌리.className = 'vp단품뿌리';
    뿌리.innerHTML = `<div class="vp-goods-panel" hidden><div class="vp-goods-panel-head"><strong></strong><button type="button" aria-label="닫기">×</button></div><div class="vp-goods-panel-body"></div></div>
<div class="vp-modal" hidden><div class="vp-modal-card"><div class="vp-goods-panel-head"><strong></strong><button type="button" aria-label="닫기">×</button></div><div class="vp-modal-body"></div><div class="vp-modal-foot"><a class="vp-goto" target="_blank" rel="noopener">상품관리로 가기</a></div></div></div>`;
    판 = 뿌리.querySelector('.vp-goods-panel'); 판제목 = 판.querySelector('strong'); 판몸 = 판.querySelector('.vp-goods-panel-body');
    창 = 뿌리.querySelector('.vp-modal'); 창제목 = 창.querySelector('strong'); 창몸 = 창.querySelector('.vp-modal-body'); 창가기 = 창.querySelector('.vp-goto');
    판.querySelector('.vp-goods-panel-head button').addEventListener('click', 판닫기);
    창.querySelector('.vp-goods-panel-head button').addEventListener('click', () => { 창.hidden = true; });
    창.addEventListener('click', (e) => { if (e.target === 창) 창.hidden = true; });
  }
  function 판닫기() { if (!판) return; 판.hidden = true; document.querySelectorAll('.vp-goods-list button.on').forEach((x) => x.classList.remove('on')); }
  const 칸들 = (짝) => { const dl = document.createElement('dl'); for (const [k, v] of 짝) { if (!String(v == null ? '' : v).trim() && k !== '관련 상품') continue; dl.appendChild(document.createElement('dt')).textContent = k; const dd = dl.appendChild(document.createElement('dd')); if (v instanceof Node) dd.appendChild(v); else dd.textContent = v; } return dl; };

  function 상품창(이름, 줄들) {      // goods.js `popup(name, linked.heads, items, name)`
    창제목.textContent = 이름;
    const 단이름 = (c) => (단품.get(키(c)) || {}).이름;
    창몸.replaceChildren(...줄들.map((x) => 칸들([['상품코드', x.코드], ['상품명', x.이름], ['판매상태', x.상태], ['단품코드', x.단품들.join('+')],
      ['단품명', x.단품들.every(단이름) ? x.단품들.map(단이름).join('+') : '']])));
    창가기.href = `https://vendorpia.com/System/Master/salesGoods.aspx#vp-q=${encodeURIComponent(이름)}`;
    창.hidden = false;
  }
  function 관련상품(코드) {          // goods.js `productChips`
    const box = document.createElement('div'); box.className = 'vp-chips';
    if (!다받음) { box.textContent = '불러오는 중…'; return box; }
    const byName = new Map();
    for (const x of 상품.get(키(코드)) || []) { if (!byName.has(x.이름)) byName.set(x.이름, []); byName.get(x.이름).push(x); }
    if (!byName.size) { box.textContent = '없음'; return box; }
    /* 11-19 사장님 「판매중지도 약간 죽은느낌으로 보이게 해줘」 — 판매중 먼저, 판매중지(그 이름 상품이 모두 중지)는 흐리게 · 까닭은 title */
    const 죽음 = (줄들) => 줄들.every((x) => x.상태 === '중지');
    for (const [이름, 줄들] of [...byName].sort((a, z) => 죽음(a[1]) - 죽음(z[1]))) {
      const b = box.appendChild(document.createElement('button')); b.type = 'button';
      if (ing맞음(이름)) b.classList.add('vp-ing');
      if (죽음(줄들)) { b.classList.add('vp-중지'); b.title = '판매중지 상품(벤더피아 상품관리 판매상태 중지)'; }
      b.innerHTML = `${글(이름)}${[...new Set(줄들.map((x) => x.코드))].map((c, k) => `<small class="vp-code${k ? ' vp-코드줄' : ''}">${글(c)}</small>`).join('')}${점}`;   // 11-19 다른 코드는 새 줄(goods.js labelButton 과 같음)
      b.addEventListener('click', () => 상품창(이름, 줄들));
    }
    return box;
  }
  function 단품판(b) {
    뿌리세우기();
    const 코드 = b.dataset.vpc, d = 단품.get(키(코드)) || {};
    판제목.textContent = d.이름 || b.dataset.vpn;
    let 덧 = []; try { 덧 = (window.VP단품단추.상세덧 && window.VP단품단추.상세덧(코드, b)) || []; } catch (e) { 덧 = []; }   // 12-14 쪽이 넣는 칸(업체별단품 v1.17.0 「단품명 변경이력」)
    판몸.replaceChildren(칸들([['단품코드', d.코드 || 코드], ['단품명', d.이름 || b.dataset.vpn], ...덧, ['판매상태', d.상태], ['양품수', d.양품], ['관련 상품', 관련상품(코드)]]));
    판.hidden = false; 판몸.scrollTop = 0;
    document.querySelectorAll('.vp-goods-list button.on').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    if (!다받음 && 받기) 받기.then(() => { if (!판.hidden && b.classList.contains('on')) 단품판(b); });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.vp-goods-list button[data-vpc]');
    if (b && b.classList.contains('vp-관련없음') && window.VP단품단추.빨강누름) { 판닫기(); window.VP단품단추.빨강누름(b); return; }   // 쪽이 정한 일(업체별단품 = 단품 검색·교체)
    if (b) { 단품판(b); return; }
    if (판 && !판.hidden && !e.target.closest('.vp단품뿌리')) 판닫기();     // 바깥 누름 = 닫힘(goods.js 상세 창과 같음)
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !뿌리) return;
    if (!창.hidden) 창.hidden = true; else 판닫기();
  });

  /* 단품목록 = 받은 단품 전부 [{코드, 이름, 상태, 양품}] (단품관리 올린 차례) · 빨강누름 = 쪽이 넣으면 빨간 단추 누름이 상세 창 대신 그것 */
  window.VP단품단추 = { 읽기, 단추글, 칠하기, 셈: () => 셈값, 키, 단품목록: () => [...단품.values()], 상품들: (코드) => 상품.get(키(코드)) || [], 상품상태: (코드) => 상태표.get(키(코드)) || '', 정보: () => 정보, 빨강누름: null, 상세덧: null, 입고전표시: false, 입고전뺌: null };   // 12-14 상세덧(코드, 단추) → [[칸 이름, 값(글·Node)]] — 단품명 아래에 덧붙임   // 11-30 정보 = {납품내역_단품목록: _정보, 납품내역_상품목록: _정보}
})();
