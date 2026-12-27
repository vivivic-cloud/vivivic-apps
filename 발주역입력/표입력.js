/* 발주역입력 표 입력 — 모든 입력 표가 같게 움직이는 공통 파일(11-21 — 보드매입현황 v1.41.0 · 영림원품목등록 v2.35.0 부터)
   사장님(그대로): 「그냥 입력값 플러스 버튼으로 드레그 하면 복사되게 하고 방향키로 이동시 즉시 입력가능 상황 만들어 주세요.
                  그리고 한번 입련된건 기억해서 드롭다운 목록에 나타나게 해주세요」
   v23(12-27): 고르기 창 자리 = 고르기창.js 를 부른 쪽(로앤 · 이룸산업)이면 그 줄 아래·위(줄을 안 덮음). 그 밖의 쪽은 전과 같음.
   v22(12-25): 사장님 「각메뉴 모두 들어가서 표 점검 하라고」 — 표기능.js 찾기로 가려진 줄(data-찾기밖)도 숨은 줄로 봄(붙여넣기·채우기·↑↓ 가 건너뜀).
   v20(12-22): 대신(td, {열기, 글쇠}) — 목록 열기(▾·Alt+↓·폰 다시 누름)와 친 글쇠를 쪽에 알려 줌(안 받으면 전과 같음) · 고르기 창 앵커가 표 칸이면 닫은 뒤 초점 = 그 칸.
   v19(12-22): 사장님 「화면에 안보이는 다른 품목 즉 제공품이 붙여넣어짐」 — 정렬로 가운데 줄만 자리를 바꾸면(첫·끝 줄 그대로) 옛 줄 차례를 써 다른 줄이 복사·채우기 되던 것 → 모든 줄을 견줌.
   v18(12-14): 목록 줄 x.다름 → 드롭 목록에도 주황 왼쪽 줄(영림원품목등록 보링수량 확인 안 된 두 장 파일 값 — 없으면 전과 같음).
   v17(12-13): 사장님 「이미등록된 동일한 자재가 왜 등록완료에서 검색이 안되었는지」 — 드롭·고르기 창 찾기 = 띄어 친 낱말 모두(차례 상관없음) · 값·글·덧 + 줄의 찾(규격·소분류 등, 안 보임).
   v16(12-11): 사장님 「모바일에서 보링수량 선택할때 아이폰 자체 타자입력이 떠서 목록이 가려지고 타자를 내리면 목록이 닫혀」 — 폰·태블릿(pointer coarse)만, PC 그대로:
     쪽 목록이 있는 칸을 다시 누름·▾ = 초점 없이 목록만(편집은 열림) · 뜬 칸을 한 번 더 누름 = 그 입력 칸에 저절로 초점 = 자판(목록 값이 모두 숫자면 숫자 자판, 목록만 칸 = 자판 없음) ·
     목록이 떠 있으면 초점을 잃어도 안 끝냄 → 고름 · 바깥 누름(밀기 아님)에서 끝 · 목록 자리 = visualViewport 안(자판 위) · 기억 줄만 있는 칸 = 전처럼 바로 자판.
     ⚠ 목록 칸 누름은 touchend 를 막는다 — 안 막으면 뒤따르는 흉내 click 이 방금 뜬 입력 칸을 눌러 자판이 바로 뜬다.
   v15(12-09): 쪽 옵션 목록머리(td) → 글 — 표 드롭 맨 위 고정 머리 줄(고를 수 없음) · 머리 있으면 목록 비어도 드롭 열림(영림원품목등록 조혼 외주단가 = 본 품목 부속명·사이즈).
   v13.1(12-02): 목록 줄 x.다름 → 주황 왼쪽 줄(쓰는 쪽만 — 없으면 전과 같음).
   v14(12-03): 쪽 옵션 셋(안 주면 전과 같음 — 보드매입현황 진아 단가표) — 놔둠:'선택자' = 칸 안의 그 입력 상자 누름은 이 파일이 안 잡음(원래 상자 그대로) ·
     대신(td) = 고치기·드롭을 쪽이 맡는 칸이면 열고 true(글 치기·F2·두 번 누름·Alt+↓·폰 다시 누름) · 합친줄:true = 여러 줄 붙여넣기에서 위 rowspan 칸에 덮인 줄은 건너뜀(묶음 한 개 = 붙이는 한 줄).
   v8(11-27): 드롭 칸 ▾ = 칸 안 글자 끝 바로 뒤(글을 가리지 않게) — 세모그리기 · 글범위.
   v8.1~2(11-27): td.드롭칸 오른쪽 여백 28px(터치 36px) = ▾ 자리 + 손잡이 비킴 — 글이 칸을 꽉 채워도 글 끝 뒤 칸 안에 ▾ · + 손잡이 안 가림.
   v9(11-27): 사장님 「야 모든 드롭선택 버튼 입력된 텍스트 좀 안 가리게 해야. 전부 적용 좀 해. 텍스트 끝에 셀 안에 두라니까」 —
     ① 칸 안 입력 상자·고르기(select)의 글도 잼(전엔 td 글만 → 보드매입현황 칸은 ▾ 가 칸 오른쪽 위 = 글 위) ② 목록(원래 목록·기억)이 있는 열 = 그 열 입력 칸 모두 td.세모자리(드롭칸과 같은 오른쪽 여백)
     — 표를 등록할 때 · 기억을 처음 받을 때 한 번(그 뒤 입력으로 열이 바뀌지 않게) ③ 빈 칸 = 글 시작 자리 ④ 글 끝 뒤에 자리가 없으면(여백이 없는 칸) ▾ 안 그림(목록은 글 치기·Alt+↓) — 글 위에 절대 안 그림.
     ▾ 가 뜬 칸 = td.표입력세모칸(드롭끝.js 의 select·datalist ▾ 가 같은 자리에 둘 겹치지 않게).
   v10(11-28): 분배 방 사장님 「이런 드롭 선택마다 등록완료 업체 체크로 필터링해서 보여지게 해줘」 — 목록 줄에 업:[업체…](입력폼 등록완료 업체)가 있으면 목록 맨 위에 업체마다 체크칸(+ 업체 없는 줄 「없음」) · 체크 푼 업체 줄은 숨김(줄 업체 중 하나라도 체크면 보임) · 이 기기에 기억(localStorage 표입력_업체끔:{열}) · 업 없는 줄(기억 값)은 늘 보임.
   v13(11-29): 쪽 옵션 기억안씀(td) — 그 칸 드롭에 기억 줄을 안 붙임(목록만 과 달리 손 입력은 그대로) · 영림원품목등록 공통반자재 품목명·품번.
   v12(11-29): 분배 방(사장님 「이미 완료된 품목이 연동이 아닌 걸로 보인다」) — 업체 체크가 있는 목록이면 기억 줄도 업체 판단(쪽 옵션 업of(td, v) → 업체 · 없으면 「없음」) · 덧 = 그 업체.
   v11(11-28)(줄 표 = 보이는 글이 값과 다를 때 — 예 「직접 입력」): 분배 방 사장님 「드롭 선택 시 거래처명 필터 기능 모든 드롭 선택 칸에 적용시켜」 — 표 밖 칸(입력폼 고르기·시트 칸 등)도 같은 드롭: 표입력.창(앵커, 줄들, 열쇠, 고름) =
     찾기 칸 + 업체 체크(v10 과 같은 꼴·같은 기억 꼴 localStorage 표입력_업체끔:{열쇠}) + 줄 · 덧 = 거래처명 · ↑↓ Enter Esc · 바깥 누름 = 닫힘 · 자리 = 칸 옆 10px(표 드롭과 같음).
   v9.6(11-27): 크기 바뀜을 받은 그 화면에서 바로 다시 그림(전엔 한 화면 늦어 빨리 끌면 ▾ 가 잠깐 글 위에 남았음).
   v9.5(11-27): 사장님 「아니 각 셀은 넓히기 기능이 있잖아. 이게 넓어져서 입력값이 모두 나오는 자리에 버튼이 옮겨가게 하면 되잖아」 — 칸넓이.js 로 칸을 끄는 동안 ▾ 가 바로 글 끝을 따라감(ResizeObserver: 표·▾ 칸).
   v9.4(11-27): 손잡이 비킴 판단 = ▾ 아래 끝이 칸 아래 모서리 손잡이(−6px)보다 위면(칸 높이 19.9px 줄에서 1px 모자라 ▾ 가 안 뜨던 것).
   v9.3(11-27): ② 를 바꿈 — 목록 있는 열만 고르던 것(쪽이 줄을 다시 그리면 class 가 사라져 자리 0) → 입력 칸 모두 td.세모자리 · 줄을 다시 그리면 다시 붙임(MutationObserver).
   v9.2(11-27): 칸 높이 ≥ ▾ 높이 + 8 이면 ▾ 가 + 손잡이(아래 모서리)와 위아래로 안 겹침 → 오른쪽 끝 2px 까지 씀(여백 0 칸의 고르기 상자에서 ▾ 가 안 뜨던 것).
   v9.1(11-27): 칸 안 입력 상자·고르기도 ▾ 자리(상자 오른쪽 여백 28px — 보드매입현황 td 여백 0 이라 v9 자리가 안 생겼음) · 크롬이 font 빈 글이면 글꼴 조각으로 잼.
   ① 누름 = 칸 고름만(파란 틀 — 드롭 안 열림) · 칸 안 끌기·Shift+누름 = 범위만 · 고른 칸 오른쪽 아래 모서리 「+」 를 위·아래·옆으로 끌면 그 값(범위면 그 차례대로 되풀이) 복사.
      드롭 목록은 셋일 때만 열림: 칸 오른쪽 위 작은 ▾(목록이 있는 칸, + 와 안 겹침) · 글자 치기(친 글로 거름) · Alt+↓. 칸 밖 누름·끌기 시작·+ 끌기·Esc = 바로 닫힘(사장님 11-21 「드레그랑 드롭다운박스랑 클릭 겹쳐서」).
   ② 방향키·Enter·Tab = 칸 옮김(Shift = 반대·범위) · 옮긴 칸에서 바로 글자를 치면 그 칸 입력(한글 조합 포함) · Enter = 넣고 아래 · Tab = 넣고 옆 ·
      Esc = 취소 · Delete/Backspace = 범위 지움 · F2·두 번 누름 = 지금 값 고치기 · Ctrl/⌘+C·V = 범위 복사·붙여넣기(엑셀 탭 글 그대로).
   ③ 입력한 값 기억 → 고칠 때 드롭 목록: 그 열 원래 목록(있으면 그 차례 그대로) 뒤에 기억 값(자주 쓴 차례). 원래 목록이 없던 칸도 기억 값으로 드롭이 생김.
      기억 = 창고 artifacts/vivivic-4b7ef/public/data/발주역입력_입력기억/{쪽} {열:{열 이름:{값:횟수}}} — 다른 기기도 같음(onSnapshot).
   ④ 폰(터치) = 터치범위.js(누름 고름 · 동그라미 손잡이 · 복사/붙여넣기/채우기/지우기 띠) 그대로 + 고른 칸을 한 번 더 누르면 이 파일 고치기 칸(기억 드롭 포함).
   ⑤ 입력 칸이 아닌 칸은 안 씀(막음 칸 = 쪽 알림). 저장은 쪽 코드(어.쓰기 — 쪽이 원래 쓰던 길).
   쓰는 법: 표입력.쪽('보드매입현황') 한 번 → 표를 그릴 때마다 표입력.표(table, 어)
     어 = { 이름:'표 이름(다시 그려도 같음)', 칸: td => 입력 칸인가, 읽기: td => 값, 쓰기: [[td, 값]…] => 저장,
            막음?: td => bool, 알림?: td => (), 열?: td => 기억 열 이름(없으면 머리 글자), 목록?: td => [글 | {v, 글?(흐린 곁글), 덧?(초록 덧글 — 구매처 등), 맞음?(파랑 띠), title?}], 목록만?: td => bool } */
(function(){
  if(window.표입력) return;
  const 꼴 = document.createElement('style');
  꼴.textContent =
    '.표입력틀{position:fixed;z-index:30;border:2px solid #1565c0;background:rgba(21,101,192,.07);pointer-events:none;box-sizing:border-box;display:none}' +
    '.표입력채움{position:fixed;z-index:31;border:1px dashed #1565c0;pointer-events:none;box-sizing:border-box;display:none}' +
    '.표입력손{position:fixed;z-index:33;width:11px;height:11px;margin:-6px 0 0 -6px;display:none;align-items:center;justify-content:center;background:#1565c0;color:#fff;border:1px solid #fff;border-radius:3px;font:700 10px/1 -apple-system,sans-serif;cursor:crosshair;user-select:none;-webkit-user-select:none}' +
    '.표입력칸{position:fixed;z-index:34;box-sizing:border-box;margin:0;border:2px solid #1565c0;border-radius:0;outline:none;background:#fff;color:#1A1A19;font:11.5px/1.3 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",system-ui,sans-serif;padding:1px 4px}' +
    '.표입력칸.숨음{opacity:0;caret-color:transparent;pointer-events:none}' +
    '@media (pointer:coarse){.표입력칸{font-size:16px}.표입력목록{overscroll-behavior:contain}}' +
    '.표입력세모{position:fixed;z-index:35;width:15px;height:12px;display:none;align-items:center;justify-content:center;background:#fff;color:#1565c0;border:1px solid #1565c0;border-radius:3px;font:700 9px/1 -apple-system,sans-serif;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}' +
    '@media (pointer:coarse){.표입력세모{width:22px;height:18px;font-size:12px}}' +
    'table td.드롭칸,table td.세모자리{padding-right:28px}@media (pointer:coarse){table td.드롭칸,table td.세모자리{padding-right:36px}}' +
    'table td.세모자리 select,table td.세모자리 input:not([type=checkbox]):not([type=radio]){padding-right:28px!important}@media (pointer:coarse){table td.세모자리 select,table td.세모자리 input:not([type=checkbox]):not([type=radio]){padding-right:36px!important}}' +   /* v9.1 칸 안 입력 상자 = 상자 안에 ▾ 자리(쪽이 td 여백 0 으로 둔 표) */   /* v9 세모자리 = 목록 있는 열 */   /* v8.1~2 드롭 칸 오른쪽 = ▾ 자리 + 손잡이 비킴(늘 — 고를 때 열이 안 바뀜) → 글 끝 뒤에 ▾ */
    '.표입력목록{position:fixed;z-index:50;background:#fff;border:1px solid #C7C7C3;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.12);max-height:260px;overflow:auto;min-width:140px;padding:3px 0;font-size:12px;display:none}' +
    '.표입력목록 div{padding:4px 10px;white-space:nowrap;cursor:pointer;border-left:3px solid transparent}' +
    '.표입력목록 div:hover,.표입력목록 div.지금{background:#F4F4F2}' +
    '.표입력목록 div.맞음{border-left-color:#1565c0}' +
    '.표입력목록 div.다름{border-left-color:#F57C00}' +   /* v13.1 줄 x.다름 = 주황 왼쪽 줄(조혼가구부속명 가공단가 부속명 다름) */
    '.표입력목록 div.기억{color:#1565c0}' +
    '.표입력목록 div .곁{color:#9C9C98;margin-left:6px}' +
    '.표입력목록 div .덧{color:#2e5a1e;font-weight:600;margin-left:8px}' +
    '.표입력목록 div.업줄{display:flex;flex-wrap:wrap;gap:3px 10px;padding:4px 10px 5px;white-space:normal;cursor:default;border-bottom:1px solid #E4E4E0;position:sticky;top:-3px;background:#fff;z-index:1}' +
    '.표입력목록 div.업줄:hover{background:#fff}' +
    '.표입력목록 div.목머리{padding:4px 10px;cursor:default;border-bottom:1px solid #E4E4E0;position:sticky;top:-3px;background:#fff;z-index:1;font-weight:600}.표입력목록 div.목머리:hover{background:#fff}' +   /* v15 */
    '.표입력목록 .업줄 label{display:inline-flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap}' +
    '.표입력목록 .업줄 input{margin:0}' +   /* v10 등록완료 업체 체크 */
    '.표입력창>.창머리{position:sticky;top:-3px;z-index:2;background:#fff;padding:0;cursor:default;border-left:0;white-space:normal}.표입력창>.창머리:hover{background:#fff}' +
    '.표입력창 .창찾{display:block;box-sizing:border-box;width:calc(100% - 12px);margin:3px 6px 3px;padding:4px 7px;font:inherit;font-size:12px;border:1px solid #C7C7C3;border-radius:5px;outline:none}' +
    '@media (pointer:coarse){.표입력창 .창찾{font-size:16px}}.표입력창 .업줄{position:static}.표입력창 .창빈{color:#9C9C98;cursor:default}';   /* v11 고르기 창 */
  document.head.appendChild(꼴);
  const 만들 = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  const 틀 = 만들('div', '표입력틀'), 채틀 = 만들('div', '표입력채움'), 손 = 만들('div', '표입력손'), 목록 = 만들('div', '표입력목록'), 세모 = 만들('div', '표입력세모');
  세모.textContent = '▾';
  const 칸 = 만들('input', '표입력칸 숨음'); 칸.autocomplete = 'off'; 칸.spellcheck = false; 칸.setAttribute('autocapitalize', 'off');
  손.textContent = '+';
  const 붙임 = () => { if(!틀.isConnected) document.body.append(틀, 채틀, 손, 칸, 세모, 목록); };
  if(document.body) 붙임(); else document.addEventListener('DOMContentLoaded', 붙임);

  /* ── 표 등록 ── */
  const 어들 = new WeakMap(), 이름표 = new Map();   // 이름 → 지금 table (다시 그리면 바뀜)
  let 쪽이름 = '', 기억 = {}, 기억받음 = false, 기억더할 = {}, 기억틀 = 0;
  const 창고 = () => window.db && window.fbRead && window.fbRead.doc;
  const 기억문서 = () => window.fbRead.doc(window.db, 'artifacts', 'vivivic-4b7ef', 'public', 'data', '발주역입력_입력기억', 쪽이름);
  function 기억구독(){
    if(기억받음 || !쪽이름) return;
    if(!창고() || !window.fbRead.onSnapshot){ setTimeout(기억구독, 800); return; }
    기억받음 = true;
    try{ window.fbRead.onSnapshot(기억문서(), d => { 기억 = (d.exists() && d.data().열) || {}; }, () => {}); }catch(e){}
  }
  function 기억하기(열, 값들){
    if(!열) return;
    for(const v0 of 값들){ const v = String(v0 ?? '').trim(); if(!v || v.length > 200) continue;
      const 칸들 = (기억더할[열] ||= {}); 칸들[v] = (칸들[v] || 0) + 1; }
    clearTimeout(기억틀); 기억틀 = setTimeout(기억저장, 600);
  }
  async function 기억저장(){
    const 더 = 기억더할; 기억더할 = {};
    if(!Object.keys(더).length || !창고() || !window.fbRead.setDoc || !쪽이름) return;
    const 보낼 = {};
    for(const [열, 칸들] of Object.entries(더)){ 보낼[열] = {}; for(const [v, n] of Object.entries(칸들)){ const 옛 = ((기억[열] || {})[v]) || 0; 보낼[열][v] = 옛 + n; (기억[열] ||= {})[v] = 옛 + n; } }
    try{ await window.fbRead.setDoc(기억문서(), { 열:보낼, 고친때:new Date().toISOString() }, { merge:true }); }catch(e){}
  }
  function 머리글(td){   /* 열 이름 기본 = 그 칸 위 머리 글자(머리 한 줄 표) */
    const t = td.closest('table'), 머 = t.tHead && t.tHead.rows[t.tHead.rows.length - 1];
    return 머 && 머.cells.length === td.parentNode.cells.length ? 머.cells[td.cellIndex].textContent.trim() : '';
  }
  const 열이름 = (어, td) => (어.열 ? 어.열(td) : 머리글(td)) || '';
  function 등록(t, 어0){
    if(!t) return;
    const 원쓰기 = 어0.쓰기;
    const 어 = Object.assign({}, 어0, { 쓰기: 목 => {
      const 열별 = {};
      for(const [td, v] of 목){ const 열 = 열이름(어0, td); if(!열) continue;
        if(어0.목록만 && 어0.목록만(td)) continue;   /* 목록 밖 값을 못 넣는 칸은 기억 안 함 */
        (열별[열] ||= []).push(v); }
      for(const [열, 값들] of Object.entries(열별)) 기억하기(열, [...new Set(값들.map(v => String(v ?? '').trim()))]);
      원쓰기(목);
    } });
    어들.set(t, 어);
    if(어0.이름){ const 옛 = 이름표.get(어0.이름); 이름표.set(어0.이름, t); if(지금 && 지금.표 === 옛 && 옛 !== t) 바꿔끼움(t); }
    if(window.터치범위) 터치범위.표(t, 어);
    자리지킴(t);   /* v9.3 */
    기억구독();
  }

  /* ── 고름 ── */
  let 지금 = null, 편집 = null, 끌기 = null, 채우기 = null, 그림틀 = 0, 고른줄 = null;   /* v7 고른 칸 줄 = tr.표입력줄(모양은 쪽 CSS) */
  const 줄표시 = tr => { if(tr === 고른줄) return; if(고른줄) 고른줄.classList.remove('표입력줄'); if(tr) tr.classList.add('표입력줄'); 고른줄 = tr || null; };   // 지금 = {표, 어, r0,c0,r1,c1, ar,ac(머리 칸)}
  const 줄들 = t => t.tBodies[0] ? [...t.tBodies[0].rows] : [];
  const 숨줄 = tr => tr.hidden || tr.dataset.찾기밖 != null;   /* 표기능.js 찾기로 가려진 줄도 숨은 줄 — 붙여넣기·↑↓ 가 건너뜀 */
  const 보임 = td => !!td && td.offsetParent !== null && !숨줄(td.parentNode);
  /* 11-26 합친 칸(rowspan) 표 = 보이는 열 자리로 셈(영림원품목등록 공통반자재 탭) — 사장님 「입력될 때마다 화면 꺼떡거리는 게 입력 내용이 다른 위치에 적용되면서 그런 거지?」.
     전엔 칸 번호(cellIndex)로 세어 합친 칸이 있는 줄에선 Enter·방향키·붙여넣기·채우기가 다른 열로 갔음. 합친 칸 없는 표는 전과 같음(열 자리 = 칸 번호). */
  const 격자표 = new WeakMap();
  function 격자(t){ const 줄 = 줄들(t), 열쇠 = 줄.length + ':' + (t.tBodies[0] ? t.tBodies[0].children.length : 0) + ':' + (t.dataset.꼴 || '');
    const 옛 = 격자표.get(t); if(옛 && 옛.열쇠 === 열쇠 && 옛.줄.every((tr, i) => tr === 줄[i])) return 옛;   /* v19 가운데 줄만 자리를 바꿔도(정렬) 새로 셈 */
    const g = [], 자리 = new Map();
    줄.forEach((tr, r) => { g[r] = g[r] || []; let c = 0; for(const td of tr.cells){ while(g[r][c]) c++; const rs = Math.max(1, td.rowSpan || 1), cs = Math.max(1, td.colSpan || 1);
      for(let i = 0; i < rs; i++){ g[r + i] = g[r + i] || []; for(let j = 0; j < cs; j++) g[r + i][c + j] = td; } 자리.set(td, [r, c]); c += cs; } });
    const o = { 열쇠, 줄, g, 자리 }; 격자표.set(t, o); return o; }
  const 열of = td => { const t = td.closest('table'), x = 격자(t).자리.get(td); return x ? x[1] : td.cellIndex; };
  const 칸at = (r, c) => { const x = 격자(지금.표).g[r]; return x ? x[c] || null : null; };
  const 범위 = () => [Math.min(지금.r0, 지금.r1), Math.min(지금.c0, 지금.c1), Math.max(지금.r0, 지금.r1), Math.max(지금.c0, 지금.c1)];
  function 칸판(b){   /* 범위 안 보이는 칸 [[td…]…] */
    const [r0, c0, r1, c1] = b || 범위(), 줄 = 줄들(지금.표), 판 = [];
    for(let r = r0; r <= r1; r++){ const tr = 줄[r]; if(!tr || 숨줄(tr)) continue;
      const 줄칸 = [], 격 = 격자(지금.표); for(let c = c0; c <= c1; c++){ const td = (격.g[r] || [])[c]; if(td && 보임(td) && !줄칸.includes(td) && 격.자리.get(td)[0] === r) 줄칸.push(td); } if(줄칸.length) 판.push(줄칸); }
    return 판;
  }
  /* 고른 칸 = 순번이 아니라 줄 열쇠 + data-k 로 기억(지금.적) — 표를 다시 그리거나 줄이 옮겨지면 그 칸을 다시 찾음 · 못 찾으면 고름을 풂(치던 값은 안 넣고 알림).
     줄 열쇠 = tr 의 data-줄행 → data-p·data-key(+ data-c 같은 품목이 여러 제품 아래인 표) → 그 줄 첫 td 의 data-p·data-k. 열쇠가 하나도 없는 표 = 순번 그대로(전과 같음). */
  const 줄쇠 = tr => { if(!tr) return ''; const d = tr.dataset; if(d.줄행) return '행\t' + d.줄행; if(d.p || d.key) return '품\t' + (d.p || d.key) + '\t' + (d.c || '');
    for(const td of tr.cells) if(td.dataset.p && td.dataset.k) return '칸\t' + td.dataset.p + '\t' + td.dataset.k; return ''; };
  const 쇠표 = t => !!(t.tBodies[0] && t.tBodies[0].querySelector('tr[data-줄행],tr[data-p],tr[data-key],td[data-p][data-k]'));
  const 같은칸들 = (t, p, k) => [...t.tBodies[0].querySelectorAll(`td[data-p="${CSS.escape(p)}"][data-k="${CSS.escape(k)}"]`)];
  function 칸쇠(r, c){ const t = 지금.표, tr = 줄들(t)[r], td = 칸at(r, c), 쇠 = { td, r:줄쇠(tr), c }; if(!td || !쇠.r) return 쇠;
    const k = td.dataset.k; 쇠.k = k;
    if(쇠.r.startsWith('칸\t') && td.dataset.p && k){ 쇠.p = td.dataset.p; 쇠.째 = 같은칸들(t, 쇠.p, k).indexOf(td); return 쇠; }
    if(!쇠.r.startsWith('행\t')){ const 들 = 줄들(t).filter(x => 줄쇠(x) === 쇠.r); 쇠.째 = 들.indexOf(tr); 쇠.수 = 들.length; }
    if(k) 쇠.k째 = [...tr.cells].filter(x => x.dataset.k === k).indexOf(td);
    return 쇠; }
  function 칸찾(쇠){ const t = 지금.표, 줄 = 줄들(t); let td = null;
    if(!쇠.r || !t.tBodies[0]) return null;
    if(쇠.p){ const 들 = 같은칸들(t, 쇠.p, 쇠.k); td = 들[Math.min(쇠.째, 들.length - 1)] || null; }
    else { const 들 = 줄.filter(x => 줄쇠(x) === 쇠.r); if(쇠.수 && 들.length !== 쇠.수) return null; const tr = 들[쇠.째 || 0]; if(!tr) return null;
      if(쇠.k) td = [...tr.cells].filter(x => x.dataset.k === 쇠.k)[쇠.k째] || null;
      if(!td){ td = 칸at(줄.indexOf(tr), 쇠.c); if(td && 쇠.k && td.dataset.k) td = null; } }   /* 칸 이름이 아직 안 붙은 칸(품번 — 그린 뒤 폐기칠이 붙임) = 같은 열 */
    return td ? 격자(t).자리.get(td) : null; }
  const 범위쇠 = () => { const [r0, , r1] = 범위(); return 줄들(지금.표).slice(r0, r1 + 1).map(줄쇠).join('\n'); };
  function 적기(){ const { 표, r0, c0, r1, c1 } = 지금; 지금.적 = 쇠표(표) ? { 표, r0, c0, r1, c1, 머:칸쇠(r0, c0), 끝:칸쇠(r1, c1), 줄:범위쇠() } : { 표 }; }
  function 맞추기(){   /* 고른 칸이 아직 그 줄·칸인지 — 아니면 옮김 · 참 = 고름 있음 */
    if(!지금) return false;
    if(!지금.표.isConnected){ const 새 = 지금.어 && 지금.어.이름 && 이름표.get(지금.어.이름); if(새 && 새 !== 지금.표 && 새.isConnected){ 지금.표 = 새; 지금.어 = 어들.get(새); } }
    const a = 지금.적, 같은표 = !!a && a.표 === 지금.표;
    if(!a || (!a.머 && 같은표)){ 적기(); return true; }
    if(!a.머){ a.표 = 지금.표; return true; }   /* 열쇠 없는 표 */
    if(같은표 && (a.r0 !== 지금.r0 || a.c0 !== 지금.c0 || a.r1 !== 지금.r1 || a.c1 !== 지금.c1)){ 적기(); return true; }   /* 사람이 옮김 */
    if(같은표 && 칸at(a.r0, a.c0) === a.머.td && 칸at(a.r1, a.c1) === a.끝.td && a.머.td && a.머.td.dataset.k === a.머.k && (!a.머.p || a.머.td.dataset.p === a.머.p) && 범위쇠() === a.줄) return true;
    if(채우기){ cancelAnimationFrame(채우기.틀); 채우기 = null; }
    const 머 = 칸찾(a.머), 끝 = 머 && 칸찾(a.끝);
    if(!머){ 잃음(); return false; }
    [지금.r0, 지금.c0] = 머; [지금.r1, 지금.c1] = 끝 || 머; if(범위쇠() !== a.줄){ 지금.r1 = 지금.r0; 지금.c1 = 지금.c0; }   /* 사이 줄이 달라졌으면 머리 칸만 */
    if(편집){ const td = 머칸(); if(td !== 편집.td){ 편집.td = td; 편집.옮김 = true; } }
    적기(); return true;
  }
  const 못넣음 = v => '표가 바뀌어 넣지 못함' + (v ? ' — 「' + v + '」' : '');
  function 잃음(){ const 어 = 지금.어, v = 칸.value, 침 = !!편집 && v !== 편집.원; if(편집) 끝내기(false); 풀기(); if(침 && 어 && 어.알림) 어.알림(null, 못넣음(v)); }
  function 바꿔끼움(t){ if(!지금) return; 지금.표 = t; 지금.어 = 어들.get(t); if(맞추기()) 다시(); }
  function 고르기(td, 넓힘){
    const t = td.closest('table'), 어 = 어들.get(t); if(!어) return;
    if(넓힘) 맞추기();
    const r = 줄들(t).indexOf(td.parentNode), c = 열of(td);
    if(넓힘 && 지금 && 지금.표 === t){ 지금.r1 = r; 지금.c1 = c; }
    else 지금 = { 표:t, 어, r0:r, c0:c, r1:r, c1:c };
    그리기(); 초점();
  }
  function 풀기(){ if(편집) 끝내기(true); 지금 = null; 줄표시(null); [틀, 채틀, 손, 세모, 목록].forEach(e => e.style.display = 'none'); 칸.classList.add('숨음'); if(document.activeElement === 칸) 칸.blur(); }
  function 초점(){ if(!지금) return; 칸위치(); if(document.activeElement !== 칸) 칸.focus({ preventScroll:true }); }
  const 머칸 = () => 칸at(지금.r0, 지금.c0);
  /* v16 폰·태블릿 */
  const 거친 = () => matchMedia('(pointer:coarse)').matches;
  const 목록뜸 = () => 목록.style.display === 'block';
  const 보틀 = () => { const v = window.visualViewport; return v ? { t:v.offsetTop, b:v.offsetTop + v.height } : { t:0, b:innerHeight }; };
  const 쪽목록 = (어, td) => !!(어.목록머리 && 어.목록머리(td)) || (어.목록 ? 어.목록(td) || [] : []).some(x => { const v = typeof x === 'string' ? x : x && x.v; return v !== '' && v != null; });

  function 보이는틀(L, T, R, B){   /* 표 상자·머리·붙박이 열에 가려지는 곳을 깎음 */
    const 통 = 지금.표.closest('.표통') || 지금.표.parentNode, s = 통.getBoundingClientRect();
    const 머 = 지금.표.tHead ? Math.min(지금.표.tHead.getBoundingClientRect().bottom, s.bottom) : s.top;
    let 붙 = s.left; const tr = 줄들(지금.표).find(x => !숨줄(x));
    if(tr) for(const td of tr.cells){ if(열of(td) >= Math.min(지금.c0, 지금.c1)) break; if(getComputedStyle(td).position === 'sticky') 붙 = Math.max(붙, td.getBoundingClientRect().right); }
    return { l:Math.max(L, 붙, s.left), t:Math.max(T, 머, s.top), r:Math.min(R, s.right - 10), b:Math.min(B, s.bottom - 10) };
  }
  function 둘레(판){ let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity;
    for(const 줄 of 판) for(const td of [줄[0], 줄[줄.length - 1]]){ const q = td.getBoundingClientRect(); L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); }
    return [L, T, R, B]; }
  function 그리기(){
    그림틀 = 0;
    if(!지금) return;
    if(!맞추기()) return;
    if(!지금.표.isConnected){ 풀기(); return; }
    줄표시(줄들(지금.표)[지금.r1] || null);   /* v7 */
    const 판 = 칸판(); if(!판.length){ 틀.style.display = 손.style.display = 'none'; return; }
    const [L, T, R, B] = 둘레(판), 보 = 보이는틀(L, T, R, B);
    if(보.r <= 보.l || 보.b <= 보.t){ 틀.style.display = 손.style.display = 'none'; }
    else {
      Object.assign(틀.style, { display:'block', left:보.l + 'px', top:보.t + 'px', width:(보.r - 보.l) + 'px', height:(보.b - 보.t) + 'px' });
      Object.assign(손.style, { display:편집 ? 'none' : 'flex', left:Math.min(R, 보.r - 6) + 'px', top:Math.min(B, 보.b - 6) + 'px' });   /* 범위 끝이 상자 밖이면 보이는 끝에 */
    }
    세모그리기();
    if(채우기){ const [cl, ct, cr, cb] = 둘레(칸판(채우기.b)), 보2 = 보이는틀(cl, ct, cr, cb);
      Object.assign(채틀.style, { display:'block', left:보2.l + 'px', top:보2.t + 'px', width:Math.max(0, 보2.r - 보2.l) + 'px', height:Math.max(0, 보2.b - 보2.t) + 'px' }); }
    else 채틀.style.display = 'none';
    칸위치();
  }
  function 칸위치(){
    const td = 머칸(); if(!td){ return; }
    const q = td.getBoundingClientRect();
    Object.assign(칸.style, { left:q.left + 'px', top:q.top + 'px', width:Math.max(q.width, 편집 ? 80 : 0) + 'px', height:q.height + 'px' });
    if(편집 && 목록.style.display !== 'none') 목록자리();
  }
  let 재는판 = null;
  const 글꼴 = cs => cs.font || [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily].join(' ');   /* v9.1 크롬이 font 를 빈 글로 줄 때 */
  function 글범위(td, q){   /* v8 칸에 보이는 글의 왼쪽·오른쪽 끝(화면 자리) · 글 없으면 null */
    if(편집){ const v = 칸.value; if(!v) return null; const cs = getComputedStyle(칸); 재는판 = 재는판 || document.createElement('canvas'); const c = 재는판.getContext('2d'); c.font = 글꼴(cs);
      const k = 칸.getBoundingClientRect(), 왼 = parseFloat(cs.paddingLeft) || 0, 오 = parseFloat(cs.paddingRight) || 0, 너 = Math.min(c.measureText(v).width, Math.max(0, k.width - 왼 - 오 - 4));   /* v9 칸 안 글 자리까지 */
      if(cs.textAlign === 'right' || cs.textAlign === 'end') return { l:k.right - 오 - 너, r:k.right - 오 };
      return { l:k.left + 왼, r:k.left + 왼 + 너 }; }
    const 상 = [...td.querySelectorAll('select, input:not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea')].find(x => x.getClientRects().length);   /* v9 칸 안 입력 상자·고르기 */
    if(상){ const v = 상.tagName === 'SELECT' ? ((상.options[상.selectedIndex] || {}).text || '') : 상.value; if(!v) return null;
      const cs = getComputedStyle(상); 재는판 = 재는판 || document.createElement('canvas'); const c = 재는판.getContext('2d'); c.font = 글꼴(cs);
      const k = 상.getBoundingClientRect(), 왼 = (상.clientLeft || 0) + (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.textIndent) || 0), 안오 = k.left + (상.clientLeft || 0) + 상.clientWidth - (parseFloat(cs.paddingRight) || 0);
      const 너 = Math.min(c.measureText(v).width, Math.max(0, 안오 - k.left - 왼));
      if(cs.textAlign === 'right' || cs.textAlign === 'end') return { l:안오 - 너, r:안오 };
      return { l:k.left + 왼, r:k.left + 왼 + 너 }; }
    if(!td.textContent.trim()) return null;
    const rg = document.createRange(); rg.selectNodeContents(td); const rs = [...rg.getClientRects()].filter(x => x.width > 0 && x.right > q.left && x.left < q.right);
    if(!rs.length) return null;
    const 안오 = q.right - (parseFloat(getComputedStyle(td).paddingRight) || 0);   /* v9 글이 넘쳐 잘려도 끝 = 칸 안 글 자리 끝 */
    return { l:Math.max(q.left, Math.min(...rs.map(x => x.left))), r:Math.min(안오, Math.max(...rs.map(x => x.right))) }; }
  /* v9.3 입력 칸 = 모두 td.세모자리(오른쪽 여백 = ▾ 자리 — 기억 드롭은 어느 입력 칸에나 생기므로) · 줄을 다시 그려도 다시 붙임(MutationObserver) → 고르거나 입력해도 열 너비 안 바뀜 */
  const 지켜봄 = new WeakSet();
  function 자리달기(t){
    const 어 = 어들.get(t); if(!어 || !t.isConnected) return;
    for(const b of t.tBodies) for(const tr of b.rows) for(const td of tr.cells)
      if(!td.classList.contains('세모자리') && 어.칸(td) && !(어.막음 && 어.막음(td))) td.classList.add('세모자리');
  }
  const 크기봄 = window.ResizeObserver ? new ResizeObserver(() => { if(!지금) return; if(그림틀){ cancelAnimationFrame(그림틀); 그림틀 = 0; } 그리기(); }) : null;   /* v9.5 칸 넓이를 끌어 바꾸는 동안에도 ▾ 가 글 끝을 따라감(표·고른 칸 크기 바뀜 = 다시 그림) */
  function 자리지킴(t){
    자리달기(t); if(지켜봄.has(t)) return; 지켜봄.add(t); if(크기봄) 크기봄.observe(t);
    let f = 0; new MutationObserver(() => { if(!f) f = requestAnimationFrame(() => { f = 0; 자리달기(t); if(지금 && 지금.표 === t && 지금.적 && 지금.적.머) 다시(); }); }).observe(t, { childList:true, subtree:true });
  }
  let 세모난때 = 0, 세모칸 = null;   /* ▾ 가 막 나타난 직후의 누름(같은 손가락의 뒤따른 click)은 무시 */
  function 세모그리기(){   /* 고른 칸 하나(또는 고치는 중) + 그 칸에 목록이 있을 때만 · 끌기 중엔 숨김 */
    const td = 지금 && 머칸(), 하나 = 지금 && 지금.r0 === 지금.r1 && 지금.c0 === 지금.c1;
    if(세모칸 && 세모칸 !== td){ 세모칸.classList.remove('표입력세모칸'); 세모칸 = null; }
    if(!td || (!하나 && !편집) || 끌기 || 채우기 || !지금.어.칸(td) || !목록들(td).length && !(지금.어.목록머리 && 지금.어.목록머리(td))){ 세모.style.display = 'none'; if(세모칸){ 세모칸.classList.remove('표입력세모칸'); 세모칸 = null; } return; }
    if(!td.classList.contains('세모자리')) td.classList.add('세모자리');   /* v9.3 쪽이 class 를 다시 쓴 칸 */
    const q = td.getBoundingClientRect(), 보 = 보이는틀(q.left, q.top, q.right, q.bottom), 거 = matchMedia('(pointer:coarse)').matches;
    if(편집){ const pr = 거 ? '36px' : '28px'; if(칸.style.paddingRight !== pr) 칸.style.paddingRight = pr; }   /* v9 고치는 글도 ▾ 자리 앞까지(겹친 입력 칸 = 표 모양 안 바뀜) */
    const w = 거 ? 22 : 15, h = 거 ? 18 : 12, y = q.top + 1;
    /* v8(11-27) 사장님 「드롭선택목록 확정버튼은 입력된 텍스트 끝에 셀안에 두어 이버튼이 텍스트를 가리지 않게 해주세요」 — ▾ = 칸 안 글자 끝 바로 뒤(3px) ·
       글 끝 뒤에 자리가 없으면(오른쪽 맞춤 숫자 등) 글 앞 · 그것도 없으면 칸 오른쪽 끝(전 자리) · 고치는 중이면 치는 글 끝 */
    const 끝 = y + h <= q.bottom - 6 ? Math.min(q.right, 보.r) - 2 : Math.min(q.right, 보.r - 6) - 6 - 3, 글자리 = 글범위(td, q);   /* v9.2 칸이 ▾+손잡이보다 높으면 위아래로 안 겹침 → 칸 오른쪽 2px 까지 */   /* v8.2 + 손잡이(모서리 ±6px)보다 3px 왼쪽까지 — 끌어 채우기를 가리지 않음 */
    /* v9 빈 칸 = 글 시작 자리(오른쪽 맞춤 칸은 끝) · 글 끝 뒤 자리 없으면 글 앞 · 그것도 없으면 안 그림(글 위에 안 그림) */
    const ts = getComputedStyle(td), 오맞 = ts.textAlign === 'right' || ts.textAlign === 'end';
    let x = 오맞 || 편집 ? 끝 - w : q.left + (parseFloat(ts.paddingLeft) || 0);
    if(편집 && !글자리){ const k = 칸.getBoundingClientRect(); x = k.left + (parseFloat(getComputedStyle(칸).paddingLeft) || 0) + 3; }
    if(글자리){ if(글자리.r + 3 + w <= 끝) x = 글자리.r + 3; else if(글자리.l - 3 - w >= q.left + 1) x = 글자리.l - 3 - w; else x = NaN; }
    if(!(x >= 보.l) || x + w > 끝 + 0.5 || y < 보.t - 1 || y + h > 보.b + 2){ 세모.style.display = 'none'; if(세모칸){ 세모칸.classList.remove('표입력세모칸'); 세모칸 = null; } return; }
    if(세모칸 !== td){ if(크기봄 && 세모칸) 크기봄.unobserve(세모칸); 세모칸 = td; td.classList.add('표입력세모칸'); if(크기봄) 크기봄.observe(td); }
    if(세모.style.display !== 'flex') 세모난때 = Date.now();
    Object.assign(세모.style, { display:'flex', left:x + 'px', top:y + 'px' });
  }
  const 다시 = () => { if(지금 && !그림틀) 그림틀 = requestAnimationFrame(그리기); };
  addEventListener('scroll', e => { if(e.target !== 목록) 다시(); }, true); addEventListener('resize', 다시);   /* v16 목록 안 밀기 = 자리 다시 안 셈 */
  if(window.visualViewport){ visualViewport.addEventListener('resize', 다시); visualViewport.addEventListener('scroll', 다시);
    visualViewport.addEventListener('resize', () => { if(!편집 || document.activeElement !== 칸 || !거친()) return;   /* v16 자판이 칸을 덮으면 표 상자를 밈 */
      const td = 머칸(), 통 = td && td.closest('.표통'), 넘 = td ? td.getBoundingClientRect().bottom - 보틀().b + 12 : 0; if(통 && 넘 > 0) 통.scrollTop += 넘; }); }

  /* 고른 칸이 보이게 표 상자를 민다(머리·붙박이 열 고려) */
  function 보이게(td){
    const 통 = td.closest('.표통'); if(!통) return;
    const s = 통.getBoundingClientRect(), q = td.getBoundingClientRect();
    const 머 = 지금.표.tHead ? 지금.표.tHead.getBoundingClientRect().bottom : s.top;
    let 붙 = s.left; for(const x of td.parentNode.cells){ if(x === td) break; if(getComputedStyle(x).position === 'sticky') 붙 = Math.max(붙, x.getBoundingClientRect().right); }
    if(q.top < 머) 통.scrollTop -= 머 - q.top + 2; else if(q.bottom > s.bottom - 12) 통.scrollTop += q.bottom - s.bottom + 14;
    if(getComputedStyle(td).position !== 'sticky'){ if(q.left < 붙) 통.scrollLeft -= 붙 - q.left + 2; else if(q.right > s.right - 12) 통.scrollLeft += q.right - s.right + 14; }
  }
  function 옮김(dr, dc, 넓힘){
    if(!맞추기()) return;
    const 줄 = 줄들(지금.표), 기r = 넓힘 ? 지금.r1 : 지금.r0, 기c = 넓힘 ? 지금.c1 : 지금.c0;
    let r = 기r, c = 기c;
    const 격 = 격자(지금.표), 칸 = (i, j) => (격.g[i] || [])[j], 지금칸 = 칸(r, c);
    if(dr){ let i = r + dr; while(줄[i] && (숨줄(줄[i]) || 칸(i, c) === 지금칸)) i += dr; if(줄[i]) r = i; }
    if(dc){ let i = c + dc; while(칸(r, i) && (!보임(칸(r, i)) || 칸(r, i) === 지금칸)) i += dc; if(칸(r, i)) c = i; }
    const td = 칸(r, c); if(!td) return; r = 격.자리.get(td)[0];   /* 합친 칸 = 그 칸 첫 줄 */
    if(넓힘){ 지금.r1 = r; 지금.c1 = c; } else { 지금.r0 = 지금.r1 = r; 지금.c0 = 지금.c1 = c; }
    보이게(td); 그리기(); 초점();
  }

  /* ── 고치기(겹친 입력 칸 하나 + 기억 드롭) ── */
  function 목록들(td){
    const 어 = 지금.어, 원 = (어.목록 ? 어.목록(td) || [] : []).map(x => typeof x === 'string' ? { v:x } : x).filter(x => x && x.v !== '' && x.v != null);
    const 있음 = new Set(원.map(x => String(x.v)));
    const 만 = (어.목록만 && 어.목록만(td)) || (어.기억안씀 && 어.기억안씀(td));   /* v13 기억안씀(td) = 그 칸은 기억 줄 안 붙임(손 입력은 됨) */
    const 열 = 열이름(어, td), 합 = Object.assign({}, 기억[열] || {});
    for(const [v, n] of Object.entries(기억더할[열] || {})) 합[v] = (합[v] || 0) + n;   /* 아직 창고로 안 간 것도 바로 */
    const 업있 = 원.some(x => Array.isArray(x.업));   /* v12(11-29) 분배 방(사장님 「이미 완료된 품목이 연동이 아닌 걸로 보인다」) — 업체 체크가 있는 목록이면 기억 줄도 같은 판단: 쪽 업of(td, v) 업체(없으면 「없음」) · 덧 = 그 업체 */
    const 기 = Object.entries(합).filter(([v]) => !있음.has(v) && !만).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko')).map(([v]) => { if(!업있) return { v, 기억:true };
      const u = (어.업of && 어.업of(td, v)) || []; return { v, 기억:true, 업:u, 덧:u.join(' · ') }; });
    return 원.concat(기);
  }
  let 목록줄 = [], 목록고름 = -1;
  /* v17 찾기 = 띄어 친 낱말이 모두 들어 있으면 걸림(차례·붙임 상관없음 — 「백색코 재단」 → 백색코/443-72 재단) · 값·글·덧·찾(줄에 따로 주는 찾을 글, 화면엔 안 보임) */
  const 찾맞음 = (g, ...글들) => { const 낱 = String(g || '').toLowerCase().split(/\s+/).filter(Boolean); if(!낱.length) return true; const 통 = 글들.map(x => Array.isArray(x) ? x.join(' ') : String(x ?? '')).join(' ').toLowerCase(); return 낱.every(w => 통.includes(w)); };
  /* v10 등록완료 업체 체크 — 끈 업체 = 이 기기 localStorage(열마다) */
  const 업없음 = '없음', 업열쇠 = () => '표입력_업체끔:' + (편집 ? 열이름(지금.어, 편집.td) : '');
  const 업끔읽기 = () => { try{ return new Set(JSON.parse(localStorage.getItem(업열쇠()) || '[]')); }catch(e){ return new Set(); } };
  const 업끔쓰기 = set => { try{ localStorage.setItem(업열쇠(), JSON.stringify([...set])); }catch(e){} };
  function 목록그리기(){
    if(!편집){ 목록.style.display = 'none'; return; }
    const g = 칸.value.trim().toLowerCase(), 다0 = 편집.목록;
    const 업있 = 다0.some(x => Array.isArray(x.업)), 끔 = 업있 ? 업끔읽기() : new Set(), 업수 = new Map();
    if(업있) for(const x of 다0) if(Array.isArray(x.업)){ const u = x.업.length ? x.업 : [업없음]; for(const n of u) 업수.set(n, (업수.get(n) || 0) + 1); }
    const 보임 = x => !Array.isArray(x.업) || (x.업.length ? x.업 : [업없음]).some(n => !끔.has(n));
    const 다 = 업있 ? 다0.filter(보임) : 다0;
    목록줄 = 편집.처음글 ? 다 : 다.filter(x => 찾맞음(g, x.v, x.글, x.덧, x.찾));   /* v17 띄어 친 낱말 모두 · 덧·찾(규격·소분류) 도 */
    if(!목록줄.length && 편집.손목) 목록줄 = 다;   /* v16 폰 목록 칸 = 목록에 없는 값을 쳐도 목록은 남음 */
    편집.다보임 = 편집.처음글; 편집.처음글 = false;
    if(!목록줄.length && !업있 && !편집.머리){ 목록.style.display = 'none'; 목록고름 = -1; return; }
    목록고름 = Math.min(목록고름, 목록줄.length - 1);
    const 업들 = [...업수].sort((a, b) => (a[0] === 업없음) - (b[0] === 업없음) || b[1] - a[1] || a[0].localeCompare(b[0], 'ko'));
    const 업줄 = 업있 ? `<div class="업줄">${업들.map(([n, c]) => `<label data-업="${글(n)}" title="${글(n === 업없음 ? '입력폼 등록완료 업체 없음' : '입력폼 등록완료 업체')} · ${c}"><input type="checkbox"${끔.has(n) ? '' : ' checked'}>${글(n)}</label>`).join('')}</div>` : '';
    목록.innerHTML = (편집.머리 ? `<div class="목머리">${글(편집.머리)}</div>` : '') + 업줄 + 목록줄.map((x, i) => `<div data-i="${i}" class="${[x.맞음 ? '맞음' : '', x.기억 ? '기억' : '', x.다름 ? '다름' : '', i === 목록고름 ? '지금' : ''].join(' ')}"${x.title ? ` title="${String(x.title).replace(/"/g, '&quot;')}"` : ''}>${글(x.표 != null ? x.표 : x.v)}${x.글 && x.글 !== x.v ? `<span class="곁">${글(x.글)}</span>` : ''}${x.덧 ? `<span class="덧">${글(x.덧)}</span>` : ''}</div>`).join('');
    목록.style.display = 'block'; 목록자리();
  }
  const 글 = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  function 손목록자리(){   /* v16 폰·태블릿 — 보이는 화면(자판 위) 안 · 칸을 안 덮게 아래·위 중 넓은 쪽 */
    const { t, b } = 보틀(), 밀 = 목록.scrollTop; 목록.style.maxHeight = Math.max(80, Math.min(420, b - t - 16)) + "px";
    const q = 칸.getBoundingClientRect(), w = 목록.offsetWidth; let h = 목록.offsetHeight, x, y = Math.max(t + 4, Math.min(q.top, b - h - 4));
    if(q.right + 10 + w <= innerWidth) x = q.right + 10;
    else if(q.left - 10 - w >= 0) x = q.left - 10 - w;
    else { const 아래 = b - 4 - q.bottom - 10, 위 = q.top - 10 - t - 4, 밑 = h <= 아래 || 아래 >= 위;
      const 높 = Math.max(100, 밑 ? 아래 : 위); if(h > 높){ 목록.style.maxHeight = 높 + 'px'; h = 목록.offsetHeight; }
      x = Math.max(4, Math.min(q.left, innerWidth - w - 4)); y = Math.max(t + 4, Math.min(밑 ? q.bottom + 10 : q.top - 10 - h, b - h - 4)); }
    목록.style.left = x + 'px'; 목록.style.top = y + 'px'; if(목록.scrollTop !== 밀) 목록.scrollTop = 밀;
  }
  function 목록자리(){ if(거친()){ 손목록자리(); return; }   /* 다른 드롭과 같게: 칸 옆 10px(오른쪽, 자리 없으면 왼쪽, 그것도 없으면 아래·위 10px) */
    const 끝 = window.visualViewport ? visualViewport.offsetTop + visualViewport.height : innerHeight;
    목록.style.maxHeight = Math.max(80, Math.min(420, 끝 - 8)) + 'px';   /* 11-23 화면보다 길면 잘렸음 — 보이는 높이 안으로(자리 있으면 420px 까지 = 워크센터 10곳이 한눈에) */
    const q = 칸.getBoundingClientRect(), w = 목록.offsetWidth, h = 목록.offsetHeight;
    let x, y = Math.max(4, Math.min(q.top, 끝 - h - 4));
    if(q.right + 10 + w <= innerWidth) x = q.right + 10;
    else if(q.left - 10 - w >= 0) x = q.left - 10 - w;
    else { x = Math.max(4, Math.min(q.left, innerWidth - w - 4)); y = q.bottom + 10 + h <= 끝 ? q.bottom + 10 : q.top - 10 - h >= 4 ? q.top - 10 - h : Math.max(4, 끝 - h - 4); }   /* 아래 자리 없으면 위 · 위도 없으면 화면 안 끝에 붙임 */
    목록.style.left = x + 'px'; 목록.style.top = y + 'px';
  }
  function 고치기(방식, 첫글, 열기, 글쇠){   /* 방식 'F2' = 지금 값(←→ 글자 사이) · '친' = 친 글로 바꿈(←→ = 넣고 옮김) */
    if(!맞추기()) return false;
    const td = 머칸(), 어 = 지금.어;
    if(!td) return false;
    if(!어.칸(td)){ if(어.막음 && 어.막음(td) && 어.알림) 어.알림(td); return false; }
    if(어.대신 && 어.대신(td, { 열기:!!열기, 글쇠:글쇠 || 첫글 || '' })){ const v = 칸.value; 칸.value = ''; if(v && 창상){ 창상.찾.value = v; 창그림(); } return 방식 === '친'; }   /* v14 쪽이 맡는 칸 — 친 글자는 쪽이 연 찾기 칸으로(글쇠 = 그대로 · 겹친 칸에 이미 들어온 글 = 옮김) */
    편집 = { td, 방식, 원:어.읽기(td), 목록:목록들(td), 머리:(어.목록머리 && 어.목록머리(td)) || '', 처음글:!!열기 };
    편집.손목 = !!열기 && 거친();   /* v16 폰 = 목록만(초점 없음 → 자판 없음) · 뜬 칸을 누르면 초점 */
    칸.classList.remove('숨음'); 칸.readOnly = !!(어.목록만 && 어.목록만(td) && 거친());
    { const 쪽 = 편집.목록.filter(x => !x.기억); 칸.inputMode = 거친() && 쪽.length && 쪽.every(x => /^\d[\d,]*(\.\d+)?$/.test(String(x.v).trim())) ? 'decimal' : ''; }
    if(방식 === 'F2'){ 칸.value = 편집.원; } else if(첫글 != null){ 칸.value = 첫글; }
    목록고름 = -1; 칸위치(); 그리기(); if(편집.손목) 칸.blur(); else 칸.focus({ preventScroll:true });
    if(방식 === 'F2') 칸.setSelectionRange(칸.value.length, 칸.value.length);
    if(방식 === '친' || 열기){ 목록그리기(); if(편집.손목) 목록.scrollTop = 0; } else 목록.style.display = 'none';   /* F2·두 번 누름 = 고치기만, 목록은 ▾·Alt+↓·글 치기 */
    return true;
  }
  function 끝내기(넣기, 값){
    if(!편집) return;
    if(넣기) 맞추기(); if(!편집) return;
    const { td, 원, 방식, 옮김:옮 } = 편집, 어 = 지금 && 지금.어, 쇠 = !!(지금 && 지금.적 && 지금.적.머); 편집 = null;
    칸.style.paddingRight = '';
    const v = 값 != null ? 값 : 칸.value;
    칸.value = ''; 칸.classList.add('숨음'); 칸.readOnly = false; 칸.inputMode = ''; 목록.style.display = 'none';
    if(넣기 && 어 && 쇠 && (!td.isConnected || !어.칸(td))){ if(v !== 원 && 어.알림) 어.알림(null, 못넣음(v)); }   /* 표가 없어졌거나 그 사이 잠긴 칸 */
    else if(넣기 && 옮 && 값 == null && 방식 === 'F2' && v === 원){}   /* 안 고친 채 표가 바뀜 = 다른 데서 온 새 값을 옛 값으로 덮지 않음 */
    else if(넣기 && 어 && td.isConnected && v !== 어.읽기(td)){
      if(어.목록만 && 어.목록만(td) && v.trim() && !목록들(td).some(x => String(x.v) === v.trim())){ if(어.알림) 어.알림(td, '목록에 없음 — 드롭에서 고르세요'); }
      else 어.쓰기([[td, v]]);
    }
    다시();
  }
  function 목록닫기(){ 목록.style.display = 'none'; 목록고름 = -1; }
  function 목록열닫(){   /* ▾ · Alt+↓ */
    if(!지금) return;
    if(편집 && 거친()){   /* v16 떠 있으면 ▾ = 칸 누름과 같음(자판 켬 · 켜져 있으면 내림 — 짧은 글 칸은 ▾ 가 칸 가운데라 닫으면 안 됨) · 안 떠 있음 = 자판 내리고 목록만 */
      if(목록뜸()){ if(document.activeElement === 칸) 칸.blur(); else if(!칸.readOnly) 칸.focus({ preventScroll:true }); return; }
      편집.처음글 = 편집.손목 = true; 목록그리기(); if(목록뜸()) 칸.blur(); return; }
    if(편집){ if(목록.style.display !== 'none') 목록닫기(); else { 편집.처음글 = true; 목록그리기(); } 칸.focus({ preventScroll:true }); return; }
    고치기('F2', null, true);
  }
  let 누르는중 = false;   /* 목록·▾ 를 누르는 동안 입력 칸이 초점을 잃어도 고치기를 끝내지 않음(폰) */
  [목록, 세모].forEach(el => { el.addEventListener('pointerdown', e => { 누르는중 = true; if(el === 세모) e.preventDefault(); }); el.addEventListener('pointercancel', () => { 누르는중 = false; }); el.addEventListener('mousedown', e => e.preventDefault()); });
  세모.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); 누르는중 = false; if(Date.now() - 세모난때 < 400 && 톡뒤()) return; 목록열닫(); });
  목록.addEventListener('click', e => { 누르는중 = false;
    { const u = e.target.closest('[data-업]'); if(u){ e.preventDefault(); if(!편집) return; const 끔 = 업끔읽기(), n = u.dataset.업; if(끔.has(n)) 끔.delete(n); else 끔.add(n); 업끔쓰기(끔); 편집.처음글 = !!편집.다보임; 목록그리기(); if(!거친()) 칸.focus({ preventScroll:true }); return; } }   /* v10 업체 체크 */
    const d = e.target.closest('[data-i]'); if(!d || !편집) return; 끝내기(true, String(목록줄[+d.dataset.i].v)); if(거친()) 칸.blur(); else 초점(); });

  /* ── 글쇠 ── */
  칸.addEventListener('keydown', e => {
    if(!지금 || e.isComposing || !맞추기()) return;
    const 명 = e.ctrlKey || e.metaKey;
    if(편집){
      const 목보임 = 목록.style.display !== 'none' && 목록줄.length;
      if(e.key === 'Escape'){ e.preventDefault(); if(목록.style.display !== 'none'){ 목록닫기(); return; } 끝내기(false); 초점(); return; }
      if(e.altKey && e.key === 'ArrowDown'){ e.preventDefault(); 목록열닫(); return; }
      if(e.key === 'Enter'){ e.preventDefault(); const 고른 = 목보임 && 목록고름 >= 0 ? String(목록줄[목록고름].v) : null; 끝내기(true, 고른); 옮김(e.shiftKey ? -1 : 1, 0); return; }
      if(e.key === 'Tab'){ e.preventDefault(); 끝내기(true); 옮김(0, e.shiftKey ? -1 : 1); return; }
      if((e.key === 'ArrowDown' || e.key === 'ArrowUp') && 목보임){ e.preventDefault(); 목록고름 = Math.max(0, Math.min(목록줄.length - 1, 목록고름 + (e.key === 'ArrowDown' ? 1 : -1))); 목록그리기(); const 고 = 목록.querySelector('.지금'); if(고) 고.scrollIntoView({ block:'nearest' }); return; }
      const 화 = { ArrowUp:[-1,0], ArrowDown:[1,0], ArrowLeft:[0,-1], ArrowRight:[0,1] }[e.key];
      if(화 && (편집.방식 === '친' || 화[0])){ e.preventDefault(); 끝내기(true); 옮김(화[0], 화[1]); }
      return;
    }
    /* 고름 상태 */
    const 화 = { ArrowUp:[-1,0], ArrowDown:[1,0], ArrowLeft:[0,-1], ArrowRight:[0,1] }[e.key];
    if(화 && !명 && !e.altKey){ e.preventDefault(); 옮김(화[0], 화[1], e.shiftKey); return; }
    if(e.key === 'Enter'){ e.preventDefault(); 옮김(e.shiftKey ? -1 : 1, 0); return; }
    if(e.key === 'Tab'){ e.preventDefault(); 옮김(0, e.shiftKey ? -1 : 1); return; }
    if(e.altKey && e.key === 'ArrowDown'){ e.preventDefault(); 목록열닫(); return; }
    if(e.key === 'F2'){ e.preventDefault(); 고치기('F2'); return; }
    if(e.key === 'Escape'){ e.preventDefault(); 풀기(); return; }
    if(e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); 지우기(); return; }
    if(명 && (e.key === 'a' || e.key === 'A')){ e.preventDefault(); const 줄 = 줄들(지금.표); 지금.r0 = 0; 지금.r1 = 줄.length - 1; 그리기(); return; }
    if(명 || e.altKey) return;   /* ⌘C·⌘V·⌘X = copy/paste 이벤트로 */
    if(e.key.length === 1 || e.key === 'Process'){
      if(!고치기('친', null, false, e.key)) e.preventDefault();   /* 입력 칸 아님 = 글자 버림 · 맞으면 글자가 그대로 칸으로 들어감(한글 조합 포함) */
    }
  });
  칸.addEventListener('compositionstart', () => { if(지금 && !편집) 고치기('친'); });
  칸.addEventListener('input', () => { if(편집){ 목록그리기(); 세모그리기(); } else if(지금 && 칸.value){ const v = 칸.value; if(!고치기('친', v)) 칸.value = ''; else 세모그리기(); } });   /* v8 ▾ 가 치는 글 끝을 따라감 */
  칸.addEventListener('blur', () => { setTimeout(() => { if(누르는중){ 누르는중 = false; return; } if(편집 && document.activeElement !== 칸 && !(목록뜸() && 거친())) 끝내기(true); }, 0); });   /* v16 폰 = 자판을 내려도 목록·친 값 그대로 */
  const 떠남 = () => { if(편집 && 거친() && 칸.value !== 편집.원) 끝내기(true); };   /* v16 친 값을 둔 채 화면을 떠나면 넣음 */
  addEventListener('pagehide', 떠남); document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') 떠남(); });

  /* ── 복사·붙여넣기·지우기 ── */
  const 칸값 = td => String(지금.어.칸(td) ? 지금.어.읽기(td) : td.textContent.trim()).replace(/[\t\r\n]+/g, ' ');
  function 막음보기(tds){ const 어 = 지금.어; if(!어.막음 || !어.알림) return; const 막 = tds.find(td => 어.막음(td)); if(막) 어.알림(막); }
  function 지우기(){ const 모두 = 칸판().flat(), 어 = 지금.어; 막음보기(모두); const 목 = 모두.filter(td => 어.칸(td) && 어.읽기(td) !== '').map(td => [td, '']); if(목.length) 어.쓰기(목); 다시(); }
  const 복사글 = () => 칸판().map(줄 => 줄.map(칸값).join('\t')).join('\n');
  function 붙이기(글자){
    if(글자 == null || 글자 === '' || !맞추기()) return;
    const 어 = 지금.어, 줄 = String(글자).replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').map(l => l.split('\t').map(v => v.replace(/^"(.*)"$/s, '$1').replace(/""/g, '"')));
    const 모두 = 칸판().flat();
    if(줄.length === 1 && 줄[0].length === 1){ 막음보기(모두); 어.쓰기(모두.filter(td => 어.칸(td)).map(td => [td, 줄[0][0]])); 다시(); return; }
    const [r0, c0] = 범위(), 표줄 = 줄들(지금.표), 목 = [], 닿은 = [];
    const 덮임 = tr => { const 격 = 격자(지금.표), ri = 표줄.indexOf(tr), td = (격.g[ri] || [])[c0]; return !!td && 격.자리.get(td)[0] !== ri; };   /* v14 합친줄 */
    const 아래 = 표줄.slice(r0).filter(tr => !숨줄(tr) && !(어.합친줄 && 덮임(tr)));
    let 끝r = r0, 끝c = c0;
    for(let i = 0; i < 줄.length && i < 아래.length; i++){
      const 격 = 격자(지금.표), ri = 표줄.indexOf(아래[i]), 보칸 = [...new Set((격.g[ri] || []).slice(c0))].filter(td => td && 보임(td) && 격.자리.get(td)[0] === ri);   /* 합친 칸은 첫 줄에서만 */
      for(let j = 0; j < 줄[i].length && j < 보칸.length; j++){ const td = 보칸[j]; 닿은.push(td); if(어.칸(td)) 목.push([td, 줄[i][j]]); 끝r = Math.max(끝r, 표줄.indexOf(td.parentNode)); 끝c = Math.max(끝c, 열of(td)); }
    }
    지금.r0 = r0; 지금.c0 = c0; 지금.r1 = 끝r; 지금.c1 = 끝c;
    적기(); 막음보기(닿은); if(목.length) 어.쓰기(목); 다시();
  }
  칸.addEventListener('copy', e => { if(편집 || !맞추기()) return; e.preventDefault(); e.clipboardData.setData('text/plain', 복사글()); });
  칸.addEventListener('cut', e => { if(편집 || !맞추기()) return; e.preventDefault(); e.clipboardData.setData('text/plain', 복사글()); });
  칸.addEventListener('paste', e => { if(!지금 || 편집) return; e.preventDefault(); 붙이기((e.clipboardData || window.clipboardData).getData('text')); });

  /* ── 마우스: 누름 = 고름 · 끌기 = 범위 · 두 번 = 고치기 ── */
  const 내표칸 = el => { const td = el && el.closest && el.closest('td'); const t = td && td.closest('table'); return t && 어들.has(t) && t.tBodies[0] && t.tBodies[0].contains(td) ? td : null; };
  const 놔둠 = el => { const td = 내표칸(el), 어 = td && 어들.get(td.closest('table')); return !!(어 && 어.놔둠 && el.closest(어.놔둠)); };   /* v14 */
  const 쓸칸 = td => { const 어 = 어들.get(td.closest('table')); return 어.칸(td) || (어.막음 && 어.막음(td)); };
  let 최근톡 = 0;   /* 폰 누름 뒤 따라오는 흉내 마우스 이벤트는 무시(폰 = 터치범위가 맡음) */
  document.addEventListener('pointerdown', e => { if(e.pointerType === 'touch') 최근톡 = Date.now(); }, true);
  const 톡뒤 = () => Date.now() - 최근톡 < 1200;
  document.addEventListener('mousedown', e => {
    if(e.button !== 0 || 톡뒤()) return;
    if(e.target === 칸 || 목록.contains(e.target) || e.target === 손 || e.target === 세모) return;
    const td = 내표칸(e.target);
    if(td && 놔둠(e.target)){ if(편집) 끝내기(true); 풀기(); return; }
    if(!td || !쓸칸(td) || (e.target.closest('input[type=checkbox],button,a,.칸끈'))){
      if(편집) 끝내기(true);
      if(!td && !e.target.closest('.터치띠,.터치손,.표입력목록,.표입력세모')) 풀기();
      return;
    }
    e.preventDefault(); e.stopPropagation();   /* 쪽의 옛 누름·끌기 고르기·네이티브 칸 초점을 막음 — 이 파일 하나가 맡음 */
    if(편집) 끝내기(true);
    고르기(td, e.shiftKey);
    끌기 = { 시작:td };
  }, true);
  document.addEventListener('mouseover', e => {
    if(!끌기 || !맞추기()) return; const td = 내표칸(e.target); if(!td || td.closest('table') !== 지금.표) return;
    const r = 줄들(지금.표).indexOf(td.parentNode), c = 열of(td); if(r === 지금.r1 && c === 지금.c1) return;
    지금.r1 = r; 지금.c1 = c; 그리기();
  }, true);
  addEventListener('mouseup', () => { if(끌기){ 끌기 = null; 다시(); } });
  document.addEventListener('dblclick', e => { if(톡뒤()) return; const td = 내표칸(e.target); if(!td || !쓸칸(td) || 놔둠(e.target)) return; e.preventDefault(); e.stopPropagation(); 고르기(td); 고치기('F2'); }, true);
  document.addEventListener('click', e => { if(e.pointerType === 'touch' || 톡뒤()) return; const td = 내표칸(e.target); if(td && 쓸칸(td) && !놔둠(e.target) && !e.target.closest('input[type=checkbox],button,a')){ e.stopPropagation(); } }, true);

  /* ── + 끌기 = 복사(위·아래, 옆) ── */
  손.addEventListener('pointerdown', e => {
    if(e.pointerType === 'touch' || !맞추기()) return;
    e.preventDefault(); e.stopPropagation(); try{ 손.setPointerCapture(e.pointerId); }catch(_){}
    목록닫기(); 세모.style.display = 'none';
    채우기 = { id:e.pointerId, x:e.clientX, y:e.clientY, b:범위() }; 채우기.원 = 채우기.b.slice();
    채우기.틀 = requestAnimationFrame(채우며밀기);
  });
  function 채움범위(x, y){
    const 원 = 채우기.원; let 다 = null;
    for(const el of document.elementsFromPoint(x, y)){ const td = el.closest && el.closest('td'); if(td && td.closest('table') === 지금.표 && 보임(td)){ 다 = td; break; } }
    if(!다) return;
    const r = 줄들(지금.표).indexOf(다.parentNode), c = 열of(다);
    const 아래 = r - 원[2], 위 = 원[0] - r, 옆 = c - 원[3], 왼 = 원[1] - c;
    const 세 = Math.max(아래, 위, 0), 가 = Math.max(옆, 왼, 0);
    if(세 >= 가 && 세 > 0) 채우기.b = 아래 > 0 ? [원[0], 원[1], r, 원[3]] : [r, 원[1], 원[2], 원[3]];
    else if(가 > 0) 채우기.b = 옆 > 0 ? [원[0], 원[1], 원[2], c] : [원[0], c, 원[2], 원[3]];
    else 채우기.b = 원.slice();
    그리기();
  }
  function 채우며밀기(){
    if(!채우기 || !지금) return;
    const 통 = 지금.표.closest('.표통'); if(통){ const s = 통.getBoundingClientRect(); let dy = 0, dx = 0;
      if(채우기.y > s.bottom - 24) dy = 12; else if(채우기.y < s.top + 30) dy = -12;
      if(채우기.x > s.right - 24) dx = 12; else if(채우기.x < s.left + 24) dx = -12;
      if(dy || dx){ 통.scrollTop += dy; 통.scrollLeft += dx; 채움범위(채우기.x, 채우기.y); } }
    채우기.틀 = requestAnimationFrame(채우며밀기);
  }
  손.addEventListener('pointermove', e => { if(!채우기 || e.pointerId !== 채우기.id) return; 채우기.x = e.clientX; 채우기.y = e.clientY; 채움범위(e.clientX, e.clientY); });
  const 채움끝 = 넣기 => e => {
    if(!채우기 || e.pointerId !== 채우기.id || !맞추기() || !채우기) return;
    const { 원, b, 틀:f } = 채우기; cancelAnimationFrame(f); 채우기 = null;
    if(넣기 && b.join() !== 원.join()){
      const 어 = 지금.어, 원판 = 칸판(원), 목 = [];
      const 세로 = b[0] !== 원[0] || b[2] !== 원[2];
      if(세로){   /* 열마다 원래 줄 값을 차례로 되풀이 */
        const 새줄 = 칸판(b[0] < 원[0] ? [b[0], 원[1], 원[0] - 1, 원[3]] : [원[2] + 1, 원[1], b[2], 원[3]]);
        const 원값 = 원판.map(줄 => 줄.map(td => 칸값(td)));
        const 위로 = b[0] < 원[0];
        새줄.forEach((줄, i) => 줄.forEach((td, j) => { const n = 원값.length, k = 위로 ? (n - 1 - ((새줄.length - 1 - i) % n)) : (i % n); const v = (원값[k] || [])[j]; if(v != null && 어.칸(td)) 목.push([td, v]); }));
      } else {
        const 새칸 = 칸판(b[1] < 원[1] ? [원[0], b[1], 원[2], 원[1] - 1] : [원[0], 원[3] + 1, 원[2], b[3]]);
        원판.forEach((줄, i) => { const 원값 = 줄.map(칸값), 왼으로 = b[1] < 원[1], n = 원값.length;
          (새칸[i] || []).forEach((td, j, 다) => { const k = 왼으로 ? (n - 1 - ((다.length - 1 - j) % n)) : (j % n); if(어.칸(td)) 목.push([td, 원값[k]]); }); });
      }
      막음보기(칸판(b).flat().filter(td => !원판.flat().includes(td)));
      지금.r0 = b[0]; 지금.c0 = b[1]; 지금.r1 = b[2]; 지금.c1 = b[3]; 적기();
      if(목.length) 어.쓰기(목);
    }
    그리기(); 초점();
  };
  손.addEventListener('pointerup', 채움끝(true)); 손.addEventListener('pointercancel', 채움끝(false));

  /* ── 폰: 터치범위가 고른 칸을 한 번 더 누르면 고치기 ── */
  let 앞톡 = null, 톡자리 = null, 톡막음 = false;
  document.addEventListener('pointerdown', e => { if(e.pointerType === 'touch'){ 톡자리 = [e.clientX, e.clientY]; 톡막음 = false; } }, true);
  document.addEventListener('touchend', e => { if(톡막음){ 톡막음 = false; if(e.cancelable) e.preventDefault(); } }, { capture:true, passive:false });   /* v16 */
  document.addEventListener('pointerup', e => {
    if(e.pointerType !== 'touch') return;
    const 톡 = !!톡자리 && Math.hypot(e.clientX - 톡자리[0], e.clientY - 톡자리[1]) <= 10;
    if(편집 && 톡 && 거친() && (편집.손목 || 목록뜸()) && e.target !== 칸 && !목록.contains(e.target) && !세모.contains(e.target)){ 끝내기(true); 칸.blur(); }   /* v16 바깥 누름 = 닫음 */
    const td = 내표칸(e.target); if(!td || 놔둠(e.target)){ 앞톡 = null; return; }
    const 목 = 거친() && !e.target.closest('select,button,a,label,input[type=checkbox]') && 쓸칸(td) && 어들.get(td.closest('table')).칸(td) && 쪽목록(어들.get(td.closest('table')), td);   /* v16 쪽 목록이 있는 칸 */
    if(목 && 톡) 톡막음 = true;
    const 터 = window.터치범위 && 터치범위.지금();
    const 같음 = 앞톡 === td && 터 && 터.표 === td.closest('table') && 터.범위[0] === 터.범위[2] && 터.범위[1] === 터.범위[3];
    앞톡 = td;
    if(같음 && 쓸칸(td)){ 앞톡 = null; 지금 = { 표:td.closest('table'), 어:어들.get(td.closest('table')), r0:0, c0:0, r1:0, c1:0 };
      const r = 줄들(지금.표).indexOf(td.parentNode); 지금.r0 = 지금.r1 = r; 지금.c0 = 지금.c1 = 열of(td);
      if(window.터치범위) 터치범위.끝(); 그리기(); 고치기('F2', null, 목); }   /* 쪽 목록이 없는 칸 = 바로 자판 · 목록은 ▾·글 치기로 */
  }, true);
  document.addEventListener('click', e => { if(e.pointerType === 'touch' && 내표칸(e.target) && 쓸칸(내표칸(e.target)) && !놔둠(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);   /* 쪽 옛 폰 누름 동작 대신 */

  /* ── v11 고르기 창(표 밖 칸) — 줄 = [글 | {v, 글?, 덧?, 업?:[업체…], 맞음?, title?}] · 열쇠 = 업체 체크 기억 · 고름(v) ── */
  const 창 = 만들('div', '표입력목록 표입력창'); let 창상 = null;
  창.addEventListener('mousedown', e => { if(e.target.tagName !== 'INPUT') e.preventDefault(); });
  function 창닫기(){ 창.style.display = 'none'; 창상 = null; }
  function 창자리(처음){ if(!창상) return; if(window.고르기창 && 창상.앵커.closest('.표통')){ 고르기창.놓기(창, 창상.앵커, 처음 === true); return; }   /* v23 명세 세 쪽 = 그 줄을 안 덮음 */
    const { t:위끝, b:끝 } = 거친() ? 보틀() : { t:0, b:보틀().b };   /* v16 */
    창.style.maxHeight = Math.max(120, Math.min(420, 끝 - 위끝 - 8)) + 'px';
    const q = 창상.앵커.getBoundingClientRect(), w = 창.offsetWidth, h = 창.offsetHeight; let x, y = Math.max(위끝 + 4, Math.min(q.top, 끝 - h - 4));
    if(q.right + 10 + w <= innerWidth) x = q.right + 10; else if(q.left - 10 - w >= 0) x = q.left - 10 - w;
    else { x = Math.max(4, Math.min(q.left, innerWidth - w - 4)); y = q.bottom + 10 + h <= 끝 ? q.bottom + 10 : q.top - 10 - h >= 위끝 + 4 ? q.top - 10 - h : Math.max(위끝 + 4, 끝 - h - 4); }
    창.style.left = x + 'px'; 창.style.top = y + 'px'; }
  const 창끔 = () => { try{ return new Set(JSON.parse(localStorage.getItem('표입력_업체끔:' + 창상.열쇠) || '[]')); }catch(e){ return new Set(); } };
  function 창그림(){
    if(!창상) return;
    const 다0 = 창상.줄, 업있 = 다0.some(x => Array.isArray(x.업)), 끔 = 업있 ? 창끔() : new Set(), 업수 = new Map();
    if(업있) for(const x of 다0) if(Array.isArray(x.업)){ for(const n of (x.업.length ? x.업 : [업없음])) 업수.set(n, (업수.get(n) || 0) + 1); }
    const g = 창상.찾.value.trim().toLowerCase();
    창상.보 = 다0.filter(x => (!Array.isArray(x.업) || (x.업.length ? x.업 : [업없음]).some(n => !끔.has(n))) && 찾맞음(g, x.v, x.글, x.덧, x.찾));   /* v17 */
    창상.고 = Math.min(창상.고, 창상.보.length - 1);
    const 업들 = [...업수].sort((a, b) => (a[0] === 업없음) - (b[0] === 업없음) || b[1] - a[1] || a[0].localeCompare(b[0], 'ko'));
    const 업줄 = 업있 ? `<div class="업줄">${업들.map(([n, c]) => `<label data-업="${글(n)}" title="${글(n === 업없음 ? '입력폼 등록완료 업체 없음' : '입력폼 등록완료 업체')} · ${c}"><input type="checkbox"${끔.has(n) ? '' : ' checked'}>${글(n)}</label>`).join('')}</div>` : '';
    [...창.querySelectorAll(':scope > div:not(.창머리)')].forEach(d => d.remove());
    창.querySelector('.창업').innerHTML = 업줄;
    창.insertAdjacentHTML('beforeend', 창상.보.length ? 창상.보.map((x, i) => `<div data-i="${i}" class="${[x.맞음 ? '맞음' : '', x.다름 ? '다름' : '', i === 창상.고 ? '지금' : ''].join(' ')}"${x.title ? ` title="${글(x.title)}"` : ''}>${글(x.표 != null ? x.표 : x.v)}${x.글 && x.글 !== x.v ? `<span class="곁">${글(x.글)}</span>` : ''}${x.덧 ? `<span class="덧">${글(x.덧)}</span>` : ''}</div>`).join('') : '<div class="창빈">없음</div>');
    창.style.display = 'block'; 창자리(); }
  function 창열기(앵커, 줄들, 열쇠, 고름){
    if(!창.isConnected) document.body.append(창);
    창.innerHTML = '<div class="창머리"><input class="창찾" type="search" autocomplete="off" spellcheck="false" aria-label="찾기"><div class="창업"></div></div>';
    창상 = { 앵커, 열쇠:String(열쇠 || ''), 고름, 고:-1, 줄:(줄들 || []).map(x => typeof x === 'string' ? { v:x } : x).filter(x => x && x.v !== '' && x.v != null), 찾:창.querySelector('.창찾') };
    창상.찾.addEventListener('input', () => { 창상.고 = -1; 창그림(); });
    창상.찾.addEventListener('keydown', e => { if(!창상 || e.isComposing) return;
      if(e.key === 'Escape'){ e.preventDefault(); const a = 창상.앵커; 창닫기(); 창초점(a); return; }
      if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); 창상.고 = Math.max(0, Math.min(창상.보.length - 1, 창상.고 + (e.key === 'ArrowDown' ? 1 : -1))); 창그림(); const 고 = 창.querySelector('.지금'); if(고) 고.scrollIntoView({ block:'nearest' }); return; }
      if(e.key === 'Enter'){ e.preventDefault(); const x = 창상.보[창상.고 >= 0 ? 창상.고 : 0]; if(x) 창고름(x); } });
    창그림(); 창자리(true); 창.scrollTop = 0;
    if(!matchMedia('(pointer:coarse)').matches) 창상.찾.focus({ preventScroll:true }); }
  const 창초점 = a => { if(a.tagName === 'TD'){ if(지금) 초점(); return; } try{ a.focus({ preventScroll:true }); }catch(_){} };
  function 창고름(x){ const f = 창상.고름, a = 창상.앵커; 창닫기(); if(!거친()) 창초점(a); if(f) f(String(x.v), x); }
  창.addEventListener('click', e => { if(!창상) return;
    const u = e.target.closest('[data-업]'); if(u){ e.preventDefault(); const 끔 = 창끔(), n = u.dataset.업; if(끔.has(n)) 끔.delete(n); else 끔.add(n); try{ localStorage.setItem('표입력_업체끔:' + 창상.열쇠, JSON.stringify([...끔])); }catch(_){} 창그림(); return; }
    const d = e.target.closest('[data-i]'); if(d) 창고름(창상.보[+d.dataset.i]); });
  document.addEventListener('pointerdown', e => { if(창상 && !창.contains(e.target) && e.target !== 창상.앵커) 창닫기(); }, true);
  addEventListener('resize', () => 창자리()); addEventListener('scroll', e => { if(창상 && !창.contains(e.target)) 창자리(); }, true);
  if(window.visualViewport) for(const ev of ['resize', 'scroll']) visualViewport.addEventListener(ev, () => { if(거친()) 창자리(); });   /* v16 자판 위 */
  window.표입력 = { 창:창열기, 창닫기, 쪽(이름){ 쪽이름 = 이름; 기억구독(); }, 표:등록, 풀기, 지금:() => 지금 && { 범위:범위(), 표:지금.표, 편집:!!편집 }, 기억:() => 기억 };
})();
