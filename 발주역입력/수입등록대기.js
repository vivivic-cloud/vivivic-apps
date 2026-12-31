/* 수입등록대기.js v2 (12-28) — 수입관리에서 확정한 차수의 품목등록·수입Order 를 입력폼 「등록대기」(erp_items · erp_imporders, status 대기)로 보냄. 사람이 단추를 눌렀을 때만.
   사장님 「영림원은 이를 등록하고 싶어하는 등록 저장 단계로 보내는것으로하자」. 문서 꼴 = 영림원외주입력/입력폼.js items · imporders(칸을 바꾸면 여기도).
   겹침: 품번·P/O No. 문서가 이미 있으면 안 만듦 + 문서 id 를 품번·P/O No. 로 정해 동시에 눌러도 하나. 단가는 erp_ 자리(승인된 로그인)에만 씀. 시험 = node tools/수입등록대기시험.mjs */
(function(뿌리){
  const 트 = v => String(v ?? '').trim(), 아이디 = v => 'imp_' + encodeURIComponent(트(v)).replace(/\./g, '%2E');
  const 품칸 = { name: '품명', code: '품번', spec: '규격', eng: '영문명', asset: '품목자산분류', unit: '기준단위', state: '품목상태', io: '내외자구분', imp: '중요도', dept: '부서', buyVendor: '기본구매처' };
  const 빈글 = ['emp', 'url', 'vatKind', 'vatType', 'expKind', 'expTerm', 'serialCode', 'reqCalc', 'reqBasis', 'inLoss', 'outLoss', 'prodType', 'lotSize', 'leadDays', 'batchSize', 'outKind', 'maker', 'buyMin', 'buyStep', 'avgDays', 'orderQty', 'dutyRate', 'dueKind', 'consignee', 'desc'], 빈체크 = ['setYn', 'saleVat', 'lotYn', 'serialYn', 'batchYn', 'buyVat', 'rep'];
  const 길 = { items: { step: 6, menuPath: ['기본', '[기본] 품목정보', '품목등록'], screen: '품목등록', method: '화면 입력(건별)', dependsOn: ['classes'], specRef: 'erp-spec.json' },
    imporders: { step: '수입0', menuPath: ['구매/수입', '[수입] 수입관리', '수입Order입력'], screen: '수입Order입력', method: '화면 입력(머리 + 표)', dependsOn: ['vendors', 'materials'], specRef: 'erp-spec.json' } };
  const 줄들 = 답 => 답.docs.map(d => ({ id: d.id, ...d.data() }));
  async function 찾기(창, 모음, 칸, 값들){
    const { F, fs } = 창, 답 = [];
    for(let i = 0; i < 값들.length; i += 30) 답.push(...줄들(await F.getDocs(F.query(F.collection(fs, 모음), F.where(칸, 'in', 값들.slice(i, i + 30))))));
    return 답;
  }
  /* 품번(대소문자 무시) → 입력폼 문서 */
  async function 품목상태(창, 코드들){
    const 맵 = new Map(), 순 = { 완료: 3, 진행중: 2, 수정대기: 2, 대기: 1 };
    for(const d of await 찾기(창, 'erp_items', 'code', [...new Set(코드들.flatMap(c => [c, c.toLowerCase(), c.toUpperCase()]))])){ const c = 트(d.code).toLowerCase(), 앞 = 맵.get(c); if(!앞 || (순[d.status] || 0) > (순[앞.status] || 0)) 맵.set(c, d); }
    return 맵;
  }
  const 쓸수있음 = d => !!d && d.status === '완료' && !d.ylwGone && 트(d.state) !== '폐기';
  const 주문찾기 = async (창, 번호) => (await 찾기(창, 'erp_imporders', 'pono', [번호]))[0] || null;
  async function 막힘(창){
    const u = 창.uid; if(!u) return;
    const d = await 창.F.getDoc(창.F.doc(창.fs, 'erp_staff', u)).catch(() => null);
    if(d && d.exists() && d.data().regBlock === true) throw new Error('이 계정은 등록 버튼이 막혀 있습니다');
  }
  /* 화면은 서류의 정식 업체명(= 영림원 거래처 「상호」), 영림원 거래처 칸은 「거래처명」 으로 잡히므로 입력폼 거래처에서 바꿔 넣음. 거래처명을 바꾸면 저절로 따라감 */
  async function 거래처명(창, 이름){
    if(!트(이름)) return '';
    const 열 = v => 트(v).toLowerCase().replace(/[\s.,]/g, ''), 들 = 줄들(await 창.F.getDocs(창.F.collection(창.fs, 'erp_vendors'))).filter(r => r.status === '완료' && !r.ylwGone);
    const 맞 = [...new Set((들.some(r => 트(r.name) === 트(이름)) ? 들.filter(r => 트(r.name) === 트(이름)) : 들.filter(r => 열(r.sangho) === 열(이름))).map(r => 트(r.name)))];
    if(맞.length !== 1) throw new Error(맞.length ? `입력폼 거래처에 상호가 같은 곳이 여럿입니다: ${맞.join(', ')}` : `입력폼 거래처에 없는 업체입니다: ${트(이름)}`);
    return 맞[0];
  }
  async function 쓰기(창, 모음, 문서들){   /* [[열쇠, 문서]] → 새로 만든 열쇠들 */
    const { F, fs } = 창, 만든 = await F.runTransaction(fs, async t => {
      const 곳 = 문서들.map(([키]) => F.doc(fs, 모음, 아이디(키))), 있 = []; for(const r of 곳) 있.push((await t.get(r)).exists());
      return 문서들.filter(([, 문], i) => !있[i] && (t.set(곳[i], 문), true)).map(([키]) => 키); });
    if(만든.length) await F.setDoc(F.doc(fs, 'erp_agentq', 'ping'), { n: F.increment(1), at: new Date().toISOString() }, { merge: true }).catch(() => {});   /* 입력 PC 깨우미 — 못 보내도 5분마다 훑음 */
    return 만든;
  }
  const 꼬리 = (모음, 차수, n = 0) => ({ status: '대기', agentNote: '', createdAt: new Date(Date.now() + n).toISOString(), route: 길[모음], from: { 출처: '수입관리', 차수 } });
  /* 품목들 = [{칸이름: 값}] (수입관리 품열) → {보냄, 이미, 분류없음} */
  async function 품목보내기(창, 차수, 품목들){
    await 막힘(창);
    const 있 = await 품목상태(창, 품목들.map(p => 트(p.품번))), 새 = 품목들.filter(p => !있.has(트(p.품번).toLowerCase())), 이미 = 품목들.length - 새.length, 분류 = new Map();
    if(새.length) for(const r of 줄들(await 창.F.getDocs(창.F.query(창.F.collection(창.fs, 'erp_classes'), 창.F.where('kind', '==', '제상품'))))) if(r.status !== '오류' && !r.ylwGone){ const 이름 = 트(r.name); 분류.set(이름, [...new Set([...(분류.get(이름) || []), [r.big, r.mid, r.name].map(트).join(' > ')])]); }
    const 분류없음 = 새.filter(p => (분류.get(트(p.품목소분류)) || []).length !== 1).map(p => 트(p.품번));
    const 처들 = new Map(); for(const 이름 of new Set(새.map(p => 트(p.기본구매처)))) 처들.set(이름, await 거래처명(창, 이름));
    const 문서들 = 새.filter(p => !분류없음.includes(트(p.품번))).map((p, n) => [트(p.품번).toLowerCase(), { ...Object.fromEntries(빈글.map(a => [a, ''])), ...Object.fromEntries(빈체크.map(a => [a, false])), ...Object.fromEntries(Object.entries(품칸).map(([a, b]) => [a, 트(p[b])])), buyVendor: 처들.get(트(p.기본구매처)), small: 분류.get(트(p.품목소분류))[0], ...꼬리('items', 차수, n) }]);
    return { 보냄: 문서들.length ? (await 쓰기(창, 'erp_items', 문서들)).length : 0, 이미, 분류없음 };
  }
  /* 주문 = {환율, 발주일, 번호, 수입처, 조건, 통화, 줄: [{품번, 품명, 규격, 단가, 수량, 선적}]} · 환율 = 수입관리 화면에 보이는 값(하나은행 송금 보낼 때 또는 직접 입력) */
  async function 주문보내기(창, 차수, 주문){
    await 막힘(창); if(!(주문.환율 > 0)) throw new Error('환율이 비어 있습니다');
    /* 0원 단품은 됨(사장님 12-31 「풀어」), 빈칸은 안 됨 */
    if(주문.줄.some(r => typeof r.단가 !== 'number' || !(r.단가 >= 0) || !(r.수량 > 0))) throw new Error('단가나 수량이 빈 단품이 있습니다');
    const 앞 = await 주문찾기(창, 주문.번호); if(앞) throw new Error(`P/O No. ${주문.번호}는 이미 입력폼에 있습니다 (${앞.status})`);
    const 있 = await 품목상태(창, 주문.줄.map(r => r.품번)), 못 = [...new Set(주문.줄.map(r => r.품번))].filter(c => !쓸수있음(있.get(c.toLowerCase())));
    if(못.length) throw new Error(`영림원 품목등록이 끝나지 않은 단품이 ${못.length}개 있습니다: ${못.join(', ')}`);
    const 처 = await 거래처명(창, 주문.수입처); if(!처) throw new Error('수입처가 비어 있습니다');
    const 만든 = await 쓰기(창, 'erp_imporders', [[주문.번호, { podate: 주문.발주일, pono: 주문.번호, vendor: 처, term: 주문.조건, cur: 주문.통화, rate: 주문.환율,
      rows: 주문.줄.map(r => ({ cname: r.품명, ccode: r.품번, cspec: r.규격 || '', unit: 'EA', price: r.단가, qty: r.수량, shipdue: r.선적 })), ...꼬리('imporders', 차수) }]]);
    if(!만든.length) throw new Error(`P/O No. ${주문.번호}는 이미 입력폼에 있습니다`);
  }
  뿌리.수입등록대기 = { 품목상태, 주문찾기, 품목보내기, 주문보내기, 쓸수있음 };
})(typeof window === 'undefined' ? globalThis : window);
