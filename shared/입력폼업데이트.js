/* shared/입력폼업데이트.js — 「입력폼 업데이트」 단추 하나 (12-26). 입력폼 자료(erp_*)를 통째로 읽어 셈하던 쪽이, 열 때는 마지막 결과 문서 하나만 읽게 한다.
   사장님(그대로): 「입력폼도 입력폼업데이트 통해서 새로읽고 그전까지는 마지막 기록을 보게 하면?」 → 생산입고 · 주문관리 「확인」(12-26)
   열 때 = 공용 창고 `발주역입력_입력폼업데이트/{이름}` 한 장을 지켜봄(읽기 1건). 누가 어디서 눌러도 열린 쪽이 모두 새 결과로 바뀜.
   누름 = 입력폼 로그인이 있어야 함. 표들을 서버에서 새로 읽어(표마다 문서 수만큼 읽기) 셈하고 결과를 문서 하나로 저장.
   문서 = {표(번호표), 결과표(결과를 낸 번호표), 시각(서버 시각), 값:{…}}
     ⚠ 공용 창고는 익명도 읽는다 → 값에는 품번·상태만. 단가·거래처·사람 이름을 넣지 마라.
   반쪽 결과를 막는 법: ① getDocs 가 아니라 getDocsFromServer(getDocs 는 끊긴 때 빈 답을 줌) ② 표 하나라도 못 읽거나 비었으면 저장 안 함 ③ 결과는 한 문서를 한 번에 갈아 끼움
     ④ 여럿이 누르면 누른 순서대로 번호표를 받고, 더 늦게 누른 사람의 결과가 이미 있으면 덮지 않음(컴퓨터 시계에 기대지 않음).
   쓰는 법: 폼업데이트.달기(붙일 요소, { F:파이어스토어 함수들, 보는:db, 폼:() => 입력폼 로그인된 db 또는 null, 이름, 표들:['erp_…'], 셈(자료:{표:[{id,…}]}) → 값, 바뀜(값 또는 null, 시각), 저장됨(값): 내가 누른 결과가 저장된 뒤만(없어도 됨) }) → 떼는 함수 */
(() => {
  if (window.폼업데이트) return;
  const 자리 = ['artifacts', 'vivivic-4b7ef', 'public', 'data', '발주역입력_입력폼업데이트'], 기다림 = 90000;
  const 꼴 = document.createElement('style');
  꼴.textContent = `.폼업뎃{display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px 8px;margin-left:10px;vertical-align:middle;letter-spacing:0;line-height:1.4}
.폼업뎃 button{font:inherit;font-size:12px;font-weight:700;line-height:20px;height:26px;padding:0 11px;margin:0;border:1px solid #E2E2DF;border-radius:999px;background:#fff;color:#1A1A19;cursor:pointer;white-space:nowrap}
.폼업뎃 button:hover{background:#F4F4F2}.폼업뎃 button:disabled{color:#9C9C98;cursor:wait}
.폼업뎃 span{font-size:11.5px;font-weight:600;color:#9C9C98}.폼업뎃 span.틀{color:#FF3B30}`;
  document.head.appendChild(꼴);
  const 때글 = (d) => (d ? `${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '');

  async function 새로읽기({ F, 폼db, 이름, 표들, 셈, 그만 }) {
    const 문 = F.doc(폼db, ...자리, 이름);
    const 번 = await F.runTransaction(폼db, async (tx) => {
      const d = await tx.get(문), n = ((d.exists() && d.data().표) || 0) + 1;
      tx.set(문, { 표: n }, { merge: true });
      return n;
    });
    const 답 = await Promise.all(표들.map((k) => F.getDocsFromServer(F.collection(폼db, k)))), 자료 = {};
    표들.forEach((k, i) => {
      자료[k] = 답[i].docs.map((d) => ({ id: d.id, ...d.data() }));
      if (!자료[k].length) throw new Error('입력폼 자료가 비어 있습니다');
    });
    const 값 = 셈(자료);
    return F.runTransaction(폼db, async (tx) => {
      const d = await tx.get(문), 옛 = (d.exists() && d.data()) || {};
      if (그만()) throw new Error('시간이 너무 걸립니다');
      if ((옛.결과표 || 0) > 번) return null;
      tx.set(문, { 표: Math.max(옛.표 || 0, 번), 결과표: 번, 시각: F.serverTimestamp(), 값 });
      return 값;
    });
  }

  function 달기(요소, { F, 보는, 폼, 이름, 표들, 셈, 바뀜, 저장됨 }) {
    const 통 = 요소.appendChild(document.createElement('span')); 통.className = '폼업뎃';
    통.innerHTML = '<button type="button">입력폼 업데이트</button><span role="status"></span>';
    const 단 = 통.firstChild, 글 = 통.lastChild;
    let 본 = null, 마지막 = '';
    const 말 = (t, 틀) => { 글.textContent = t; 글.classList.toggle('틀', !!틀); };
    const 끊기 = F.onSnapshot(F.doc(보는, ...자리, 이름), (s) => {
      const d = (s.exists() && s.data()) || {}, 있 = !!d.결과표;
      마지막 = 있 ? 때글(d.시각 && d.시각.toDate()) + ' 상태' : '아직 업데이트하지 않았습니다';
      if (!단.disabled) 말(마지막);
      const 새 = 있 ? d.결과표 : 0;
      if (본 === 새) return;                                    // 번호표만 바뀐 것(누가 막 누름)
      본 = 새; 바뀜(있 ? d.값 : null, 있 && d.시각 ? d.시각.toDate() : null);
    }, (e) => { console.warn('입력폼 마지막 상태', e); 말('마지막 상태를 읽지 못했습니다', true); });
    단.addEventListener('click', async () => {
      if (단.disabled) return;
      const 폼db = 폼();
      if (!폼db) { 말('입력폼 로그인이 필요합니다', true); return; }
      단.disabled = true; 말('입력폼을 읽는 중…');
      let 끝남 = false, 시;
      try {
        const 값 = await Promise.race([새로읽기({ F, 폼db, 이름, 표들, 셈, 그만: () => 끝남 }),
          new Promise((_, 못) => { 시 = setTimeout(() => 못(new Error('시간이 너무 걸립니다')), 기다림); })]);
        말(마지막);
        if (값 && 저장됨) 저장됨(값);
      } catch (e) {
        console.warn('입력폼 업데이트', e);
        말('업데이트하지 못했습니다. 전 상태 그대로입니다', true);
      } finally { 끝남 = true; clearTimeout(시); 단.disabled = false; }
    });
    return () => { 끊기(); 통.remove(); };
  }
  /* 자재 결과 — 로앤·이룸산업 합판코드(shared/구매처.js) 와 색상두께자재가 같은 것을 씀(이름 '자재'). 등록완료 자재의 번호·소분류, 이름·규격은 고르는 자재만(재공품·공통부속은 번호와 소분류만). 거래처·단가 없음 */
  const 자재 = { 이름: '자재', 표들: ['erp_materials'],
    셈: ({ erp_materials: 들 }) => ({ 자재: 들.filter((r) => r.status === '완료' && !r.ylwGone).map((r) => (/^(재공품|공통부속)\s*(>|$)/.test(String(r.small || '').trim()) ? [r.code, '', '', r.small] : [r.code, r.name, r.spec, r.small]).map((x) => String(x == null ? '' : x).trim().replace(/\s+/g, ' ')).join('\t')).join('\n') }),
    풀기: (v) => v && v.자재.split('\n').filter(Boolean).map((z) => { const [code, name, spec, small] = z.split('\t'); return { code, name, spec, small }; }) };
  window.폼업데이트 = { 달기, 자재 };
})();
