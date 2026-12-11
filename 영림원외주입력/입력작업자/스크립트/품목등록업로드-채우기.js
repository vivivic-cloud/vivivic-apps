// 품목등록업로드(500259) 채우기 — 표에 여러 건을 한 번에 붙여넣는다(엑셀 파일 받기·올리기 없음). 저장은 누르지 않는다. 먼저 공통.js 실행.
// 메뉴: 도입 › STEP1 거래처/품목/물류 초기설정 › 품목관리 「품목등록 업로드」.
// 받는 것: 폼 erp_items 문서 배열 [{name, code, spec, eng, asset, state, io, imp, unit, small('대 > 중 > 소' 경로)}].
// 쓰는 법: 화면 열고(빈 표) → await ylw.itemUp.fill(목록) → 대조표 모두맞음 → 「저장」 → 품목조회(500260) 「조회」 → ylw.itemUp.verify(목록).
// 붙여넣기 둘(여러 줄 한 번에 \r\n, 11-26): ItemName 부터 [품명, 품번, 규격, 영문명, 품목자산분류, 기준단위] + ItemClassSName 부터 [소분류 이름, 품목상태, 내외자구분, 중요도].
//   기준단위·소분류·자산분류·상태·내외자·중요도 모두 이름으로 코드가 잡히고 대·중분류는 저절로(11-01).
// 대조: 보이는 45칸 전부 = 문서 값(폼 v345 부터 45칸 모두 문서 칸 — 체크는 1/0, 숫자는 수로, 빈 숫자 = 0).
//   ⚠ 품목등록(500215)으로 넣으면 저장 때 부서 대표이사·담당자·과세·MRP·작업지시별 출고요청이 들어가지만, 이 표는 그 칸이 빈칸이다(11-01).
// 같은 화면 꼴이 BOM등록업로드에도 있다 — 열 이름만 바꿔 같은 방식으로 쓴다(공통.js 의 ylw.paste·ylw.check).
// 확인: 2026-11-01 T알렉스 18건.
(function () {
  const Y = window.ylw;
  if (!Y || !Y.paste) throw new Error('먼저 공통.js 를 실행');
  const PAGE = '500259';
  const path = (v) => String(v.small || '').split(' > ');
  // 폼 v345(11-26 사장님 「영림원과 맞춰주세요」): 500259 45칸 = 문서 칸. 더한 33칸 = [문서 키, 화면 칸(DataField), 꼴] — 꼴은 화면별-요령 5-2(11-26 화면 칸 정의).
  const EXTRA = [['setYn', 'IsSet', 'chk'], ['dept', 'DeptName'], ['emp', 'EmpName'], ['saleVat', 'IsVat', 'chk'], ['url', 'URL'], ['vatKind', 'SMVatKindName'], ['vatType', 'SMVatTypeName'],
    ['lotYn', 'IsLotMng', 'chk'], ['serialYn', 'IsSerialMng', 'chk'], ['expKind', 'SMLimitTermKindName'], ['expTerm', 'LimitTerm', 'num'], ['serialCode', 'SeriNoCd'], ['reqCalc', 'SMMrpKindName'],
    ['reqBasis', 'SMMatMrpTypeName'], ['inLoss', 'InLoss', 'num'], ['outLoss', 'OutLoss', 'num'], ['prodType', 'SMProdMethodName'], ['lotSize', 'LotSize', 'num'], ['leadDays', 'LeadTime', 'num'],
    ['batchYn', 'IsBatch', 'chk'], ['batchSize', 'BatchSize', 'num'], ['outKind', 'SMOutKindName'], ['maker', 'MkCustName'], ['buyVendor', 'PurCustName'], ['buyMin', 'MinQty', 'num'],
    ['buyStep', 'StepQty', 'num'], ['avgDays', 'DelvDay', 'num'], ['orderQty', 'OrderQty', 'num'], ['buyVat', 'IsPurVat', 'chk'], ['dutyRate', 'CustomTaxRate', 'num'], ['dueKind', 'PurKind'],
    ['consignee', 'TrustCustName'], ['desc', 'ItemRemark']];
  const KIND = Object.fromEntries(EXTRA.map(([, c, k]) => [c, k || 'txt']));
  // 붙여넣기 덩이(이어진 글·숫자·목록·코드도움 칸). 체크 칸은 붙여넣기로 안 켜져 Y.setChk · 세트품목여부(IsSet)는 보기만(DIS)이라 대조만.
  const BLOCKS = [['DeptName', 'EmpName'], ['URL', 'SMVatKindName', 'SMVatTypeName'], ['SMLimitTermKindName', 'LimitTerm', 'SeriNoCd', 'SMMrpKindName', 'SMMatMrpTypeName', 'InLoss', 'OutLoss', 'SMProdMethodName', 'LotSize', 'LeadTime'],
    ['BatchSize', 'SMOutKindName', 'MkCustName', 'PurCustName', 'MinQty', 'StepQty', 'DelvDay', 'OrderQty'], ['CustomTaxRate', 'PurKind', 'TrustCustName', 'ItemRemark']];
  const CHKS = ['IsVat', 'IsLotMng', 'IsSerialMng', 'IsBatch', 'IsPurVat'];
  const yes = (x) => /^(1|true|y|예|✓)$/i.test(String(x == null ? '' : x).trim());
  const formCols = (v) => {
    const p = path(v), o = { ItemName: v.name, ItemNo: v.code, Spec: v.spec || '', ItemEngName: v.eng || '', AssetName: v.asset, UnitName: v.unit, ItemClassLName: p[0], ItemClassMName: p[1], ItemClassSName: p[2], SMStatusName: v.state || '사용', SMInOutKindName: v.io || '내자', SMABCName: v.imp || 'A등급' };
    for (const [k, c, t] of EXTRA) { const x = v[k] == null ? '' : String(v[k]).trim(); o[c] = t === 'chk' ? (yes(x) ? '1' : '0') : x; }
    return o;
  };
  const spec = (sh) => {   // 화면에 보이는 칸 전부(왼쪽→끝)
    const S = sh.Sheet, o = sh.objOriSheetData || [], out = [];
    for (let i = 0; i < S.getColumnCount(); i++) { if (!S.getColumnVisible(i) || !(S.getColumnWidth(i) > 0)) continue; out.push({ col: o[i] ? o[i].DataField : '', label: String(S.getValue(0, i, 1)) }); }
    return out;
  };
  const blank = (x) => x == null || x === '' || String(x) === '0';
  Y.itemUp = {
    async fill(list) {
      const sh = Y.sheet(PAGE, 'SS1');
      if (Y.rows(sh).length) throw new Error('표가 비어 있지 않음 — 「신규」로 비우고 다시');
      // 11-26 부터 여러 줄 한 번에(\r\n) — 앞 덩이(품명~기준단위) 전체 → 뒤 덩이(소분류~중요도) 전체. 줄 수가 모자라면 멈춤.
      await Y.pasteRows(sh, 0, 'ItemName', list.map((v) => [v.name, v.code, v.spec, v.eng, v.asset, v.unit]));
      if (Y.rows(sh).length !== list.length) throw new Error('붙인 줄 ' + Y.rows(sh).length + ' / 목록 ' + list.length + ' — 「신규」로 비우고 다시(신규 직후 바로 붙이면 빠진 적 있음)');
      await Y.pasteRows(sh, 0, 'ItemClassSName', list.map((v) => [path(v)[2], v.state || '사용', v.io || '내자', v.imp || 'A등급']));
      // v345 더한 칸: 값이 하나라도 있는 덩이만 붙인다(모두 빈칸이면 영림원 기본값 그대로) · 체크 칸은 켤 줄만 켬
      const F = list.map(formCols);
      for (const b of BLOCKS) if (F.some((f) => b.some((c) => f[c] !== ''))) await Y.pasteRows(sh, 0, b[0], F.map((f) => b.map((c) => f[c])));
      F.forEach((f, i) => CHKS.forEach((c) => { if (f[c] === '1') Y.setChk(sh, i, c, true); }));
      await Y.sleep(500);
      return this.check(list);
    },
    check(list) {
      const sh = Y.sheet(PAGE, 'SS1'), rows = Y.rows(sh), cols = spec(sh), table = [];
      if (rows.length !== list.length) table.push({ 행: '-', 칸: '줄 수', 폼: String(list.length), 화면: String(rows.length), 맞음: false });
      list.forEach((v, i) => {
        const r = rows.find((x) => +x.IDX_NO === i + 1) || {}, f = formCols(v);
        for (const c of cols) {
          const want = c.col in f ? String(f[c.col]) : '', got = r[c.col] == null ? '' : String(r[c.col]);
          const k = KIND[c.col];
          const ok = !(c.col in f) ? blank(got) : k === 'chk' ? want === (yes(got) ? '1' : '0') : k === 'num' ? (blank(want) ? blank(got) : Number(want) === Number(got)) : want === got;
          if (!ok) table.push({ 행: i + 1, 칸: c.label, 폼: want || '(빈칸)', 화면: got, 맞음: false });
        }
        for (const k of ['AssetSeq', 'UnitSeq', 'UMItemClassS', 'SMStatus']) if (blank(r[k])) table.push({ 행: i + 1, 칸: k + '(코드)', 폼: '잡혀야 함', 화면: String(r[k]), 맞음: false });
      });
      return { 모두맞음: !table.length, 틀린칸: table, 줄: rows.length, 칸수: cols.length };
    },
    // 품목조회(500260) 「조회」 뒤
    verify(list) {
      const rows = Y.rows(Y.win('500260').SS1), bad = [], seq = {};
      for (const v of list) {
        const hit = rows.filter((x) => String(x.ItemNo) === v.code), r = hit[0], f = formCols(v);
        if (!r) { bad.push(v.code + ' 없음'); continue; }
        if (hit.length > 1) bad.push(v.code + ' 같은 품번 줄 ' + hit.length);   // 한 번만(AGENTS 0절 3번, 12-11)
        seq[v.code] = r.ItemSeq;
        for (const k of ['ItemName', 'Spec', 'AssetName', 'UnitName', 'ItemClassLName', 'ItemClassMName', 'ItemClassSName', 'SMStatusName', 'SMInOutKindName', 'SMABCName'])
          if (String(r[k] == null ? '' : r[k]) !== String(f[k])) bad.push(v.code + ' ' + k + ': 폼 ' + f[k] + ' / 영림원 ' + r[k]);
        if (String(r.ItemEngName || '') !== String(v.eng || '')) bad.push(v.code + ' 영문명');
      }
      return { 모두맞음: !bad.length, 틀린것: bad, ItemSeq: seq };
    },
  };
  return '품목등록업로드 준비됨';
})();
