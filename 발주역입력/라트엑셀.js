/* 라트엑셀.js v1 (12-29) — 사장님 「발주서 확정후 라트생성누르면 해당 단품수량으로 라트 발행되게 하고 이를 중국업체에 제품명으로 어느 제품에 붙여야 하는지 설명하는 엑셀파일도 같이 생성되게 해줘」
   제품들 = [{코드, 명, 영문, 양, 코드들}](발주서 차례) · 바코드 = ["단품코드\t라트번호\t바코드"](일련번호 차례) · 이름 = 단품코드 → 단품명
   한 단품이 두 제품에 들면 앞 제품부터 수량만큼 나눠 가짐. 바코드 수가 모자라거나 남으면 엑셀을 안 만듦(틀린 라벨 안내가 나가지 않게). 시험 = tools/라트생성시험.mjs */
(function(뿌리){
  function 나누기(제품들, 바코드, 이름){
    const 통 = new Map(); for(const s of 바코드){ const [c, l, b] = s.split('\t'); if(!통.has(c)) 통.set(c, []); 통.get(c).push([l, b]); }
    const 줄 = [], 낱 = [];
    for(const p of 제품들) for(const c of p.코드들){
      const 몫 = (통.get(c) || []).splice(0, p.양); if(몫.length !== p.양) throw new Error(`라트 수가 발주 수량과 다릅니다: ${이름(c)}`);
      let 앞 = null; for(const [l, b] of 몫){ if(!앞 || 앞.라트 !== l) 줄.push(앞 = { p, 단: 이름(c), 라트: l, 처음: b, 끝: b, 수: 0 }); 앞.끝 = b; 앞.수++; 낱.push([p.코드, p.명, p.영문, 이름(c), l, b]); }
    }
    for(const [c, 남] of 통) if(남.length) throw new Error(`라트 수가 발주 수량과 다릅니다: ${이름(c)}`);
    return { 줄, 낱 };
  }
  async function 만들기(E, 제목, 제품들, 바코드, 이름){
    const { 줄, 낱 } = 나누기(제품들, 바코드, 이름), 책 = new E.Workbook(), 선 = { style: 'thin', color: { argb: 'FFBFBFBF' } };
    const 시트 = (탭, 머리, 넓이, 줄들) => {
      const s = 책.addWorksheet(탭, { views: [{ state: 'frozen', ySplit: 2 }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '1:2' } });
      s.columns = 넓이.map(width => ({ width })); s.addRow([제목]); s.mergeCells(1, 1, 1, 머리.length); s.getRow(1).font = { bold: true, size: 14 }; s.addRow(머리); s.addRows(줄들);
      s.eachRow((r, i) => { if(i > 1) r.eachCell({ includeEmpty: true }, c => { c.border = { top: 선, left: 선, bottom: 선, right: 선 }; c.alignment = { vertical: 'middle', wrapText: true }; if(i === 2){ c.font = { bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F1EF' } }; } }); });
      return s;
    };
    const s = 시트('LOT', ['code#', 'ITEM NAME (KRO)', 'ITEM NAME (ENG)', '箱 BOX', '数量 QTY', 'LOT', '条码 BARCODE (起)', '条码 BARCODE (止)'], [14, 34, 28, 38, 10, 14, 24, 24], 줄.map(r => [r.p.코드, r.p.명, r.p.영문, r.단, r.수, r.라트, r.처음, r.끝]));
    for(let i = 0; i < 줄.length;){ let j = i; while(j + 1 < 줄.length && 줄[j + 1].p === 줄[i].p) j++; if(j > i) for(const 열 of [1, 2, 3]) s.mergeCells(i + 3, 열, j + 3, 열); i = j + 1; }
    시트('BARCODE', ['code#', 'ITEM NAME (KRO)', 'ITEM NAME (ENG)', '箱 BOX', 'LOT', '条码 BARCODE'], [14, 34, 28, 38, 14, 24], 낱);
    return 책.xlsx.writeBuffer();
  }
  뿌리.라트엑셀 = { 나누기, 만들기 };
})(typeof window === 'undefined' ? globalThis : window);
