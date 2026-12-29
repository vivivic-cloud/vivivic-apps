/* shared/벤더피아업데이트.js — 「벤더피아 업데이트」 단추 하나 (12-26). 벤더피아 단품·상품 목록을 쓰는 쪽이 모두 이것을 제목 바로 옆에 단다.
   사장님(그대로): 「그럼 이버튼을 동일한 곳에서 동일하게 각자 사용하게 하면 되잖아」 · 「어디서 누가 업데이트했던 동일하게 적용되게」 · 「버튼 쓰는곳 벤더피아 연동까지 다 찾아서 수정해」
   누름 = 벤더피아 단품관리 탭(벤더피아실시간.js `갱신`) → goods.js `VP목록갱신` 이 단품·재고·상품(판매중·중지)을 새로 받아 공용 창고(납품내역_단품목록·납품내역_상품목록)에 저장.
     받은 것을 이 쪽에만 쓰는 길은 없다 — 누른 쪽도 창고에서 다시 읽는다. 그래서 누가 어디서 눌러도 같다.
   열린 다른 쪽 = 창고 `_정보` 두 장을 지켜보다가 바뀌면 새로고침 없이 다시 읽는다. 벤더피아 단품관리를 열 때의 자동 올림은 20초마다 여러 번 쓰므로 30초 잠잠해진 뒤 한 번만(읽기 줄이기),
     글자를 치는 중이면 칸에서 나온 뒤에.
   확장이 없는 기기(폰) = 누르면 창고의 가장 최근 것을 다시 읽고 받은 때를 보임(12-30 사장님 「모바일에서 … 제일 최근의 기록이 업로드 되게해줘」).
   쓰는 법: 벤더피아실시간.js 다음에 부르고  VP업데이트.달기(제목요소, { db, doc, onSnapshot, 바뀜(): 창고에서 다시 읽기, 끝(답): 누른 쪽만 }) → 떼는 함수 */
(() => {
  if (window.VP업데이트) return;
  const 자리 = ['artifacts', 'vivivic-4b7ef', 'public', 'data'], 칸들 = ['납품내역_단품목록', '납품내역_상품목록'];
  const 꼴 = document.createElement('style');
  꼴.textContent = `.vp업뎃{display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px 8px;margin-left:10px;vertical-align:middle;letter-spacing:0;line-height:1.4}
.vp업뎃 button{font:inherit;font-size:12px;font-weight:700;line-height:20px;height:26px;padding:0 11px;margin:0;border:1px solid #E2E2DF;border-radius:999px;background:#fff;color:#1A1A19;cursor:pointer;white-space:nowrap}
.vp업뎃 button:hover{background:#F4F4F2}.vp업뎃 button:disabled{color:#9C9C98;cursor:wait}
.vp업뎃 span{font-size:11.5px;font-weight:600;color:#9C9C98}.vp업뎃 span.틀{color:#FF3B30}`;
  document.head.appendChild(꼴);
  const 때글 = (t) => { const d = new Date(t); return !t || isNaN(d) ? '' : `${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const 치는중 = () => { const a = document.activeElement; return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };

  function 달기(제목, { db, doc, onSnapshot, 바뀜, 끝 }) {
    const 통 = 제목.appendChild(document.createElement('span')); 통.className = 'vp업뎃';
    통.innerHTML = '<button type="button">벤더피아 업데이트</button><span role="status"></span>';
    const 단 = 통.firstChild, 글 = 통.lastChild, 때 = {};
    let 본 = null, 시 = 0;
    const 지금 = () => 칸들.map((k) => 때[k] || '').join('|');
    const 말 = (t, 틀) => { 글.textContent = t; 글.classList.toggle('틀', !!틀); };
    const 목록때 = () => { const t = 때글(칸들.map((k) => 때[k] || '').sort()[0]); return t && t + ' 받음'; };
    function 적용() {
      clearTimeout(시); 시 = 0;
      if (본 === null || 본 === 지금()) return;
      if (치는중()) { 시 = setTimeout(적용, 3000); return; }
      본 = 지금(); 바뀜();
    }
    const 끊기 = 칸들.map((k) => onSnapshot(doc(db, ...자리, k, '_정보'), (d) => {
      때[k] = (d.exists() && d.data().올린때) || '-';
      if (!칸들.every((x) => 때[x])) return;
      if (!단.disabled) 말(목록때());
      if (본 === null) { 본 = 지금(); return; }
      clearTimeout(시); 시 = setTimeout(적용, 30000);
    }, (e) => console.warn('벤더피아 목록 때', e)));
    단.addEventListener('pointerdown', (e) => e.preventDefault());      // 치던 칸의 초점을 안 뺏음
    단.addEventListener('click', async () => {
      if (단.disabled) return;
      if (!document.documentElement.hasAttribute('data-벤더피아연동')) { if (본 !== null) { 본 = 지금(); 바뀜(); 말(목록때() || '받은 기록이 없습니다'); } return; }
      단.disabled = true; 말('벤더피아를 여는 중…');
      const 답 = await window.VP실시간.갱신(말).catch((e) => ({ 됨: false, 까닭: String((e && e.message) || e) }));
      단.disabled = false;
      if (답.됨) { 말('업데이트했습니다' + (답.까닭 ? '. ' + 답.까닭 : ''), !!답.까닭); setTimeout(() => { if (!답.까닭) 말(목록때()); 적용(); }, 1500); }
      else 말(답.까닭 || '벤더피아에서 받지 못했습니다', true);
      if (끝) 끝(답);
    });
    return () => { clearTimeout(시); 끊기.forEach((f) => f()); 통.remove(); };
  }
  window.VP업데이트 = { 달기 };
})();
