/* 발주서틀.js v2 (12-27) — 업체 원본 발주서 엑셀을 틀로 써서 수량·날짜·비고만 바꿈. 사장님 「발주서 만드는 단계부터 해야해」 · 「해피코 양식 발주서 완전동일하게 만들어야해」
   엑셀을 새로 짓지 않고 원본 묶음 속 글자만 고침 → 글꼴·테두리·병합·그림·시트·인쇄 모양이 원본 그대로. 안 바꾼 칸은 한 글자도 안 건드림.
   원본에 단가가 있으므로 틀은 erp_prices(입력폼 승인된 로그인)에만 둔다 — tools/발주서틀올리기.py. 시험 = node tools/발주서틀시험.mjs */
(function(뿌리){
  const 막 = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const 칸꼴 = 자 => new RegExp(`<c r="${자}"((?: [^>]*?)?)(?:/>|>([\\s\\S]*?)</c>)`);
  const 값 = (xml, 자) => { const m = xml.match(칸꼴(자)), v = m && m[2] && !/ t="s"/.test(m[1]) && m[2].match(/<v>([^<]*)<\/v>/); return v ? Number(v[1]) || 0 : 0; };
  function 숫자(xml, 자, 수){   /* 수식은 두고 값만 */
    if(!칸꼴(자).test(xml)) throw new Error('원본에 없는 칸 ' + 자);
    return xml.replace(칸꼴(자), (_, 꼴, 속 = '') => { const 식 = (속.match(/<f[^>]*?(?:\/>|>[\s\S]*?<\/f>)/) || [''])[0], 안 = 식 + (수 === '' ? '' : `<v>${수}</v>`); return `<c r="${자}"${꼴.replace(/ t="[^"]*"/, '')}` + (안 ? `>${안}</c>` : '/>'); });
  }
  /* 말이 여러 토막 = 원본 칸의 글자 크기가 토막마다 다름 → 토막 꼴은 두고 글만 바꿈 */
  const 토막 = (원, 말) => { let i = 0; const 답 = 원.replace(/<phoneticPr[^>]*\/>/g, '').replace(/<t(?: [^>]*)?>[^<]*<\/t>/g, () => `<t xml:space="preserve">${막(말[i++])}</t>`); if(i !== 말.length) throw new Error('원본 글 토막 수가 다름'); return 답; };
  const 글자 = (xml, 자, 말, 글들) => { if(!칸꼴(자).test(xml)) throw new Error('원본에 없는 칸 ' + 자); return xml.replace(칸꼴(자), (_, 꼴, 속) => `<c r="${자}"${꼴.replace(/ t="[^"]*"/, '')} t="inlineStr"><is>${Array.isArray(말) ? 토막(글들[Number(속.match(/<v>(\d+)/)[1])], 말) : `<t xml:space="preserve">${막(말)}</t>`}</is></c>`); };
  /* 줄 = [{행, 단가, 양, 부피?}] 모든 제품 줄(부피 = 원본 cbm 칸이 빈 제품의 개당 CBM — 숨은 S·T 열에 원본 다른 줄과 같은 식으로) · 글 = {칸: 새 글} 바꿀 것만 */
  function 시트고침(xml, 줄, 글, 글들){
    let 바뀜 = false;
    for(const { 행, 단가, 양 } of 줄){
      if(값(xml, 'P' + 행) === 양) continue; 바뀜 = true;
      xml = 숫자(xml, 'P' + 행, 양 || '');
      xml = 숫자(xml, 'Q' + 행, typeof 단가 === 'number' ? 양 * 단가 : '');
      if(/<f/.test((xml.match(칸꼴('T' + 행)) || [])[2] || '')) xml = 숫자(xml, 'T' + 행, 값(xml, 'S' + 행) * 양);
      xml = xml.replace(new RegExp(`<row r="${행}"[^>]*>`), r => { const 맨 = r.replace(/ hidden="1"/, ''); return 양 ? 맨 : 맨.replace(/>$/, ' hidden="1">'); });   /* 원본처럼 수량 없는 줄은 숨김 */
    }
    const 끝 = 줄.reduce((a, r) => Math.max(a, r.행), 0);
    for(const { 행, 양, 부피 } of 줄) if(양 && 부피 && !값(xml, 'S' + 행)){
      바뀜 = true; xml = 숫자(숫자(xml, 'S' + 행, 부피), 'T' + 행, '').replace(칸꼴('T' + 행), (_, 꼴) => `<c r="T${행}"${꼴}><f>S${행}*P${행}</f><v>${부피 * 양}</v></c>`);
      xml = xml.replace(/(<f>SUBTOTAL\(9,T\d+:T)(\d+)(\)<\/f>)/, (m, 앞, 수, 뒤) => Number(수) < 끝 ? 앞 + 끝 + 뒤 : m);   /* 26-28차 원본은 합계가 마지막 제품 줄을 빠뜨림 */
    }
    if(바뀜) for(const [열, 식] of [['P', 'SUM\\('], ['Q', 'SUBTOTAL\\(9,'], ['T', 'SUBTOTAL\\(9,']]){
      const m = xml.match(new RegExp(`<c r="(${열}\\d+)"[^>]*><f>${식}${열}\\d+:`)); if(!m){ if(열 === 'T') continue; throw new Error('합계 칸을 못 찾음 ' + 열); }
      xml = 숫자(xml, m[1], 줄.reduce((a, r) => a + 값(xml, 열 + r.행), 0));
    }
    for(const [자, 말] of Object.entries(글)) xml = 글자(xml, 자, 말, 글들);
    return { xml, 바뀜 };
  }
  const 열쇠 = (코드, 이름) => [코드, 이름].map(v => String(v ?? '').replace(/\s+/g, '')).join('\t');
  /* 틀 = {파일(base64), 줄:[{행, 코드, 이름, 단가}]} · 양 = Map(열쇠(코드, 이름) → 수) · 차수 = [원본, 새] */
  function 만들기(X, 틀, 양, 글, 차수, 부피 = {}){
    const c = X.CFB.read(틀.파일, { type: 'base64' }), 곳 = 길 => { const i = c.FullPaths.findIndex(p => p.endsWith('/' + 길)); if(i < 0) throw new Error('원본에 없음 ' + 길); return c.FileIndex[i]; };
    const 읽 = 길 => new TextDecoder().decode(new Uint8Array(곳(길).content)), 씀 = (길, 말) => { const f = 곳(길); f.content = new TextEncoder().encode(말); f.size = f.content.length; };
    const 줄 = 틀.줄.map(r => ({ ...r, 양: 양.get(열쇠(r.코드, r.이름)) || 0, 부피: 부피[열쇠(r.코드, r.이름)] })), 시트 = 'xl/worksheets/sheet1.xml';
    if([...양].filter(([, n]) => n).length !== 줄.filter(r => r.양).length) throw new Error('원본 발주서에 없는 제품이 들어 있습니다');
    const 답 = 시트고침(읽(시트), 줄, 글, 읽('xl/sharedStrings.xml').match(/<si>[\s\S]*?<\/si>|<si\/>/g).map(t => t.replace(/^<si>|<\/si>$/g, ''))); 씀(시트, 답.xml);
    let 책 = 읽('xl/workbook.xml'); if(답.바뀜) 책 = 책.replace(/<calcPr /, '<calcPr fullCalcOnLoad="1" ');
    if(차수[0] !== 차수[1]) for(const 길 of ['xl/workbook.xml', 'docProps/app.xml']){ const 바꾼 = (길 === 'xl/workbook.xml' ? 책 : 읽(길)).replace(/(해피코 )\d\d-\d+(차 발주서)/g, `$1${차수[1]}$2`); if(길 === 'xl/workbook.xml') 책 = 바꾼; else 씀(길, 바꾼); }
    씀('xl/workbook.xml', 책); X.CFB.utils.cfb_del(c, '/\u0001Sh33tJ5');
    return new Uint8Array(X.CFB.write(c, { fileType: 'zip', type: 'array', compression: true }));
  }
  뿌리.발주서틀 = { 시트고침, 만들기, 열쇠 };
})(typeof window === 'undefined' ? globalThis : window);
