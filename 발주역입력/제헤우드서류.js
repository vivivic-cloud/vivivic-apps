/* 제헤우드서류.js v1 (12-26) — 서류관리 창고 `docs_files` 의 원본표(발주서 · CI)를 수입관리 `내용` 줄 꼴로. 읽기만, 화면 없음. 시험 node tools/제헤우드시험.mjs
   사장님 「수입관리업체에 서류관리에 있는 제헤우드 자료이용해서 동일한 제헤우드 박스 만들어줘」 — 저장해 두지 않고 열 때 읽음 → 서류관리에 새 서류가 뜨면 여기도 나옴.
   만들기(문서들, 단품들 [{코드, 이름}]) → { 서류: [{차수, PO:[{이름, 드라이브}], CI:[…]}], 줄: [{거래처, 차수, 서류, 날짜, 파일, 시트, 열, 값, 가림, 단품}] }
   - 발주서 = 시트 「발주서」, CI = 시트 「CI」. 계약서(合同) · PL · 영수증은 안 씀. 다른 공장 CI(CODE# 칸이 없는 F-0NN)도 뺌.
   - 차수 = 파일 이름 속 번호가 먼저(26-25 폴더에 든 26-26 발주서가 있음), 없으면 폴더. 차수를 모르는 서류(25년 것 · 포니엘)는 뺌.
   - 단가·금액은 서류관리가 이미 「•」 로 가려 둠 + 여기서도 머리로 한 번 더 가림.
   - 단품 = 서류에 적힌 코드가 벤더피아 단품이면 그대로 맞음(사장님 「서류에 단품코드매친된거면 말없이 매칭시켜」). 같은 코드 = 한 제품명. */
(function(){
  const 이름 = '제헤우드', 가격 = /price|fob|amount|^\s*total\s*$|단가|금액|单价|金额/i;
  const 코드꼴 = s => String(s ?? '').normalize('NFC').replace(/[_▁＿‗]/g, '_').trim();
  /* → 「26-10」, 모르면 ''. 「ING26 -102026.06.18」 = 10차 */
  function 차수번호(길, 파일){
    const m = String(파일).match(/(?:\(ZH\)\s*|AMT_ZH_|ING\s*|^ZH-?)(2\d)\s*-\s*0*(\d{1,2})(?=20\d\d|\D|$)/i) || String(파일).match(/(2\d)-\d{3}-AMT-ZH-0*(\d{1,2})(?!\d)/i) || String(길).match(/(?:^|\/)zh-(2\d)-0*(\d{1,2})(?!\d)/i);
    return m ? `${m[1]}-${m[2].padStart(2, '0')}` : '';
  }
  const 차수말 = n => `${이름} ${n}차`;
  /* 서류관리가 옛날에 읽어 표 위 글이 없는 CI — 원본 엑셀 CI 시트의 INVOICE DATE 를 직접 보고 적음(12-27). 새로 읽힌 서류는 여기 안 적어도 됨 */
  const 원본발행 = { 'ZEHE-ING26-72026.04.27-CI&PL...xls': '2026-03-26', '날짜수정.ZEHE-ING26-162026.08.15-CI&PL...xls': '2026-08-15', 'ZEHE-ING26-182026.08.31-CI&PL...xls': '2026-08-25', 'ZEHE-ING26-192026.09.10-CI&PL...xls': '2026-09-10', 'ZEHE-ING26-202026.9.17-CI&PL...xls': '2026-09-17', 'ZEHE-ING26-212026.09.18-CI&PL...xls': '2026-09-18', 'ZEHE-ING26-232026.10.16-CI&PL...xlsx': '2026-10-16' };
  const 날짜 = s => { const m = String(s || '').match(/(20\d\d)[.\-/]?(\d{1,2})[.\-/]?(\d{1,2})(?!\d)/); return m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : ''; };
  const 열쇠 = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for(const c of s){ const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } return 'z' + (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); };
  const 뼈 = s => 코드꼴(s).toLowerCase().replace(/[^0-9a-z가-힣]/g, ''), 수 = s => Number(String(s ?? '').replace(/[^\d.]/g, '')) || 0;
  const 색꼴 = [/크림|cream/i, /블랙|black/i, /화이트|w[hi]{2}te/i, /내추럴|natural/i], 색 = s => 색꼴.findIndex(a => a.test(s));   /* 「블랙/자작엣지」 = 먼저 적힌 몸 색. 엣지 색은 아래서 떼고 봄 */
  const 몸색 = s => 색(String(s).split('/')[0]);
  /* 제품명 글자 모음 — 「비요크 침대 헤드 SS」 + 내추럴오크 = 「비요크 침대 SS 헤드_내추럴오크」. 띄어쓰기·차례만 다른 것을 후보로 */
  const 글자들 = s => [...String(s).normalize('NFC').replace(/\(([^)\d]*)\)/g, '').replace(/\)\s*-\s*1\b/g, ')').replace(/앤드/g, '엔드').toLowerCase().replace(/[^0-9a-z가-힣]/g, '')].sort().join('');
  function 단품찾개(단품들){
    const 코 = new Map(단품들.map(d => [코드꼴(d.코드), d])), 뼈들 = new Map(), 이름들 = new Map(), 담 = (m, k, d) => m.set(k, [...(m.get(k) || []), d]);
    for(const d of 단품들){ 담(뼈들, 뼈(d.코드), d); if(!/사용안함|샘플|시험/.test(d.이름)) 담(이름들, 글자들(d.이름), d); }
    const 맞색 = (d, 줄색) => { const a = 몸색(String(d.이름).split('_').pop()); return a < 0 || 줄색 < 0 || a === 줄색; };
    /* 수입서류단품.py `꼴풀기` 와 같은 뜻 — ① 글자 그대로 ② 밑줄·대소문자만 다름 ③ 상자로 나눈 제품(ZGR_SSN = 프레임 1/3 + 2/3, 이름이 다른 다리 3/3 은 빼고) */
    function 코드로(적힌, 줄색){
      const 들 = String(적힌).split(/\s+/).filter(Boolean), 풀 = t => {
        if(코.has(t)) return [코.get(t)];
        const b = 뼈(t).length > 4 ? 뼈들.get(뼈(t)) || [] : []; if(b.length === 1) return b;
        const 상 = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 코.get(t + n)).filter(d => d && /\d\/\d/.test(d.이름)), 몸 = d => d.이름.replace(/\s*\d\/\d/, ''), 한 = 상.filter(d => 몸(d) === 몸(상[0]));
        return 한.length > 1 ? 한 : [];
      };
      if(들.length === 1 && 코.has(들[0])) return [코.get(들[0])];
      const 맞 = 들.map(풀).filter(a => a.length && a.every(d => 맞색(d, 줄색))); return 맞.length === 1 ? 맞[0] : [];   /* 한 칸에 코드 둘이면 그 줄 색과 맞는 것 하나 */
    }
    return { 코드로, 이름으로: (명, 색말) => (이름들.get(글자들(명 + 색말)) || []).filter(d => 맞색(d, 몸색(색말))) };
  }
  /* 서류 코드 → 벤더피아 코드(12-29 사장님 「모든 발주서와 시아이를 비교하고 … 구매 입고등의 단서를 찾아서 다시한번 매칭해 주세요」) — 26-01 ~ 26-30차 입고 코드·수량과 차수마다 같은 것만. 없으면 ''.
     26-16 · 17차 침대는 B18_*(비요크 18T), 나머지 차수는 BY_* 로 입고 */
  const 옛코드 = { kidb_C: 'toto_bc', kidt_C: 'toto_tc', to_2C: 'to_2B', to_3C: 'to_3B', groC_C: 'gro3C_C', gro3C_B: 'groC_B', gro3C_w: 'groC_W', 'Tr-el 600': 'Tr-el600', BST8_N: 'GST_8N', BST8_B: 'GST_8B', BSD_80ON: 'GST_8N', BSD_80OB: 'GST_8B', GHP8_N: 'BHP8_N', GHP8_B: 'BHP8_B' };
  /* 무헤드 침대 한 대 = 상자 1/3 · 2/3 + 다리 3/3(발주명 「(2/2)」 로 같은 날 같은 수량 입고). 서류에는 첫 상자나 묶음 코드만 적힘 — 차수마다 입고된 코드로(12-29, 구매입고와 견줌).
     26-13 · 14차 = ZGR 로 적혔어도 BY_ + 협, 26-16 · 17차 = 18T(B18_), 26-18차 블랙 LK = 프레임만 GR_. 협이 서류에 따로 적힌 차수(26-23차부터)는 협을 안 넣음 */
  function 침대상자(차, 코, 명 = '', 색말 = ''){
    const 빈 = !코 && 명.match(/^그로브 무헤드 침대 (LK|Q\/K|SS)/), 빈색 = /black|블랙/i.test(색말) ? 'B' : /natural|내추럴/i.test(색말) ? 'N' : '';
    if(빈 && 빈색) 코 = `ZGR_${빈[1].replace('/', '')}${빈색}`;   /* 26-11 · 12차 PDF 는 코드가 없음 */
    const m = 코.match(/^(Z?BY|ZGR)_(LK|QK|SS)([NB])1?$/); if(!m) return [];
    const [, 앞, 크, 색] = m, 셋 = t => [1, 2, 3].map(i => t + i);
    if(/^26-1[67]$/.test(차)) return 셋(`B18_${크[0]}${색}`);
    if(/^26-1[34]$/.test(차)) return [...셋(`BY_${크}${색}`), 'BY_' + 색 + 4];
    if(차 === '26-18' && 코 === 'ZGR_LKB') return ['GR_LKB1', 'GR_LKB2', 'ZGR_LKB3'];
    return 셋(`${앞 === 'ZGR' ? 'ZGR' : 'BY'}_${크}${색}`);
  }
  function 지금코드(차, 코, 명, 색말){
    if(옛코드[코]) return 옛코드[코];
    const 크림 = /cream|크림/i.test(색말), 검 = /black|블랙/i.test(색말) ? 'B' : /natural|내추럴/i.test(색말) ? 'N' : '';
    if(/^myB_W03[CB]$/.test(코)) return `myB_${/D-op/i.test(명) ? 'DO3' : 'O3'}${코.at(-1)}`;
    if(/^gro[23]N_[CBW]$/.test(코)) return `gro${/3S/i.test(명) ? 3 : 코[3]}co_${크림 ? 'C' : 코.at(-1)}`;
    if(코 === 'gro3E_W' && 크림) return 'gro3E_C';
    if(/^B(H|HP|SD|ST)_/.test(코) || /^BSD-/.test(코)) return 'G' + 코.slice(1).replace('-', '_');
    if(/Grove Side Table 450/i.test(명)) return /^GST_[NB]$/.test(코) ? 코 : !코 && 검 ? 'GST_' + 검 : '';
    return !코 && 검 && /Grove Head Panel -1/i.test(명) ? 'GHP_' + 검 : '';
  }
  /* 표에서 제품 줄만 — 합계(소계 포함) · 계약금 줄은 뺌. `f` 가 머리에 붙어 있으면(표를 못 가른 서류) 합계 줄까지 */
  function 몸줄(s, h){
    const 온 = s.rows.slice(h).map(r => r.c || []), 합 = c => c.some(t => /^\s*(s\/|sub-?)?total\b/i.test(t || ''));
    if(s.f != null && s.f > h) return 온.slice(0, s.f - h).filter(c => !합(c));
    const 끝 = 온.findIndex(합); return s.f == null || 끝 < 0 ? 온.filter(c => !합(c)) : 온.slice(0, 끝);
  }
  /* 서류관리가 PDF 의 붙은 두 줄을 한 칸으로 읽고 두 줄에 되풀이한 것(26-41차 비요크 헤드 Q/K 15 · LK 30, 원본 PDF 와 견줌 12-29) → 코드 차례대로 제 줄에. 칸마다 똑같이 나뉠 때만 */
  function 겹줄풀기(몸, 코, 명, 수칸){
    const 답 = 몸.map(r => [...r]);
    for(let a = 0; a < 몸.length; a++){
      const 코들 = String(몸[a][코] || '').trim().split(/\s+/), k = 코들.length; if(k < 2 || new Set(코들).size !== k || !코들.every(c => /^[a-z][a-z0-9]*[_▁-][\w▁-]+$/i.test(c))) continue;
      const 떼 = 몸.slice(a, a + k); if(떼.length < k || 떼.some(r => r[코] !== 몸[a][코])) continue;
      const 가름 = (t, i) => {
        const 말 = String(t || '').trim().split(/\s+/), 조각 = i === 명 ? String(t || '').trim().split(/(?<=[a-z0-9)\]])\s+(?=[가-힣])/i) : 말.length % k ? [] : 말.reduce((m, w, j) => { (m[Math.floor(j / (말.length / k))] ||= []).push(w); return m; }, []).map(w => w.join(' '));
        return 조각.length === k ? 조각 : null;
      };
      const 겹칸 = [...new Set(떼.flatMap(r => r.map((_, i) => i)))].filter(i => i !== 수칸 && 몸[a][i] && 떼.every(r => r[i] === 몸[a][i])), 나 = 겹칸.map(i => [i, 가름(몸[a][i], i)]);
      if(!나.some(([i, m]) => i === 명 && m)) continue;   /* 제품명까지 나뉘어야 두 줄이 합쳐진 것 */
      for(const [i, m] of 나) if(m) 떼.forEach((_, j) => { 답[a + j][i] = m[j]; });
      a += k - 1;
    }
    return 답;
  }
  function 만들기(문서들, 단품들){
    const 찾개 = 단품찾개(단품들), 차수 = new Map(), 줄 = [], 본 = new Set(), 이름표 = [];
    const 들 = 문서들.map(d => ({ ...d, path: String(d.path).normalize('NFC'), name: String(d.name).normalize('NFC') })).filter(d => d.vendor === 이름 && d.cipl).sort((a, b) => /분류전/.test(a.path) - /분류전/.test(b.path) || String(a.path).localeCompare(String(b.path), 'ko', { numeric: true }));
    for(const d of 들) for(const s of d.cipl.sheets || []){
      const g = { 발주서: 'PO', CI: 'CI' }[s.name], n = 차수번호(d.path, d.name), 머 = (s.rows || []).slice(0, s.h || 1).map(r => r.c || []); if(!g || !n || !머.length) continue;
      if(g === 'CI' && !머.flat().some(m => /code/i.test(m))) continue;
      const 표 = [n, g, JSON.stringify((s.rows || []).map(r => r.c))].join('|');   /* 폴더와 「분류전」 에 같은 서류가 겹쳐 있음 */
      const 파일꼴 = [n, g, d.name.replace(/^_?TalkF(ile)?_/i, '').replace(/[^0-9a-z가-힣]/gi, '').replace(/(pdf|xlsx?)+$/i, '').toLowerCase()].join('|');
      if(본.has(표) || (/분류전/.test(d.path) && 본.has(파일꼴))) continue; 본.add(표); 본.add(파일꼴);
      if(!차수.has(n)) 차수.set(n, { 차수: 차수말(n), PO: [], CI: [] });
      const 파일 = d.path.replace(/^제헤우드\/(?!분류전)[^/]+\//, '').replace(/^제헤우드\//, ''), c = 차수.get(n); c[g].push({ 이름: 파일, 드라이브: d.driveId });
      let 몸 = 몸줄(s, s.h || 1); const 폭 = Math.max(...머.map(r => r.length)), 몇 = {}, 칸 = [];
      for(let i = 0; i < 폭; i++){
        let m = 머.map(r => r[i] || '').filter(Boolean).join(' '); if(!m && !몸.some(r => r[i])) continue;
        if(!m) m = '(이름 없는 칸)'; 몇[m] = (몇[m] || 0) + 1; 칸.push({ i, 열: 몇[m] > 1 ? `${m} (${몇[m]})` : m, 돈: 가격.test(m) });
      }
      const 열 = 칸.map(k => k.열), 찾 = 꼴 => 칸.find(k => 꼴.test(k.열)), 코칸 = 찾(/code/i), 명칸 = 찾(/item nam|product model/i), 색칸 = 찾(/colou?r/i), 수칸 = 찾(/order qty|qty pcs/i), 크칸 = 찾(/^size|packing size/i);
      if(코칸 && 명칸) 몸 = 겹줄풀기(몸, 코칸.i, 명칸.i, 수칸 && 수칸.i);
      const 끝 = 몸.at(-1); if(끝 && 수칸 && !(명칸 && 끝[명칸.i]) && !(코칸 && 끝[코칸.i]) && 몸.length > 1 && 수(끝[수칸.i]) === 몸.slice(0, -1).reduce((a, r) => a + 수(r[수칸.i]), 0)) 몸.pop();   /* 글자 없이 숫자만 있는 합계 줄 */
      /* 여러 쪽 PDF 는 서류관리에 첫 쪽 표만 있음 → 나머지 제품은 품목 목록의 코드와 수량만. 더해서 서류의 전체 수량을 넘으면 안 더함 */
      if(/26-11 Ordersheet_(2차)?수정/.test(d.name.normalize('NFC')) && Array.isArray(d.cipl.items) && !d.cipl.items.some(t => t.code === 'GH_SSB')) d.cipl.items = [...d.cipl.items, { code: 'GH_SSB', qty: 5 }];   /* 원본 PDF 1쪽 끝 줄 「그로브 침대 헤드 SS 블랙 5」 를 서류관리가 못 읽음(12-26 원본에서 확인) */
      const 있 = 몸.reduce((a, r) => a + (수칸 ? 수(r[수칸.i]) : 0), 0), 온 = ((d.cipl.brief || {}).qty) || 0;
      if(g === 'PO' && 코칸 && 수칸 && Array.isArray(d.cipl.items) && 온 > 있){
        const 남 = 몸.map(r => 코드꼴(r[코칸.i]) + '|' + 수(r[수칸.i])), 더 = d.cipl.items.filter(t => { if(!/[a-z]/i.test(t.code || '')) return false; const i = 남.findIndex(a => { const [c, q] = a.split('|'); return +q === (t.qty || 0) && c.split(' ').includes(코드꼴(t.code)); }); if(i >= 0) 남.splice(i, 1); return i < 0; });
        if(있 + 더.reduce((a, t) => a + (t.qty || 0), 0) <= 온) for(const t of 더){ const r = []; r[코칸.i] = t.code; r[수칸.i] = String(t.qty); 몸.push(r); }
      }
      const 위 = (s.위 || []).flatMap(r => r.c || []).map(t => (String(t).match(/invoice date\s*[:：]?\s*(.*)/i) || [])[1]).find(날짜);
      /* CI 날짜 = INVOICE DATE 와 파일 이름 날짜 중 늦은 것 — 앞 차수 CI 를 고쳐 쓰며 INVOICE DATE 를 안 바꾼 것이 있음(26-03 · 06 · 15차) */
      const 앞 = { 거래처: 이름, 차수: c.차수, 서류: g, 날짜: g === 'CI' ? [날짜(위), 날짜(d.name.replace(/2016(?=\.)/, '2026'))].sort().at(-1) || 날짜(d.cipl.invoiceDate) : 날짜(d.cipl.brief && d.cipl.brief.orderDate) || 날짜(d.name), 파일, 시트: s.name, 열 };
      /* 이슈날짜 칸에 보일 것 — 이 파일에 적힌 INVOICE DATE(파일 이름 날짜와 같은 것 먼저, 아니면 늦은 것) · 발주서는 주문일. 없으면 '' 이고 파일 이름 날짜만 */
      const 적 = g === 'CI' ? (d.cipl.sheets || []).flatMap(t => (t.위 || []).flatMap(r => r.c || [])).map(t => 날짜((String(t).match(/invoice date\s*[:：]?\s*(.*)/i) || [])[1])).concat(날짜(d.cipl.invoiceDate)).filter(Boolean).sort() : [날짜(d.cipl.brief && d.cipl.brief.orderDate)].filter(Boolean);
      앞.이름날 = 날짜(d.name.replace(/2016(?=\.)/, '2026')); 앞.발행 = 적.includes(앞.이름날) ? 앞.이름날 : 적.at(-1) || (g === 'CI' && 원본발행[d.name.replace(/\s+/g, '')]) || '';
      for(const r of 몸){
        const 값 = {}, 가림 = [], v = k => k ? String(r[k.i] ?? '').trim() : '';
        for(const k of 칸){ const t = v(k); if(!t) continue; if(k.돈) 가림.push(k.열); else 값[k.열] = t; }
        if(!Object.keys(값).length) continue;
        const 코 = 코드꼴(v(코칸)), 명 = v(명칸).replace(/\s+/g, ' '), 색말 = v(색칸).replace(/\s+/g, ' '), 지금 = 지금코드(n, 코, 명, 색말), 상자 = 침대상자(n, 코, 명, 색말).flatMap(c => 찾개.코드로(c, -1)), 바뀐 = 상자.length ? 상자 : 지금 ? 찾개.코드로(지금, -1) : [], 산 = 바뀐.length ? 바뀐 : 코 ? 찾개.코드로(코, 몸색(색말)) : [], 이 = [명, 색말].filter(Boolean).join(' · ');
        const x = { ...앞, 값, 가림 };
        const 한글 = 명.replace(/\bQ\/K\b/g, 'QK').split(/\s?(?=(?:Grove|Bjork|Tori|Totori|Growingfit|Rookyup)\b)/)[0], 색 = 색말.replace(/[^가-힣]/g, ' ').trim().split(' ')[0];
        if(이 || 코){
          /* 코드가 벤더피아에 없으면 이름(한글 부분)과 색의 글자가 모두 같은 단품을 후보로만 */
          const 후보 = 산.length || !/[가-힣]/.test(한글) ? [] : 찾개.이름으로(한글, 색).map(d => d.코드);
          const 꼴 = [...new Set((명 + ' ' + 코.replace(/\D/g, ' ')).match(/\d+/g) || [])].sort().join() + (명.match(/\b[a-z](?=-)/i) || [''])[0].toLowerCase();   /* CI 는 다른 크기에 같은 코드를 잘못 적은 곳이 있어 이름 속 숫자도 봄 */
          x.단품 = { 상: 산.length ? '맞음' : 후보.length ? '확인' : '없음', 코드: 산.map(d => d.코드), 후보, 까닭: 산.length ? '서류에 적힌 단품코드' : '', ...(바뀐.length ? { 확: 1 } : {}), 양: 수(v(수칸)), 명: [이, 코].filter(Boolean).join(' · '), 제: 명, 제코: v(코칸), 곁: [색말].filter(Boolean),
            명키: 열쇠(산.length ? '코드|' + 산.map(d => d.코드).join('+') : 코 ? ['적힌', 뼈(코), 꼴].join('|') : ['글', 이, v(크칸)].join('|').toLowerCase()), 열쇠: 열쇠([c.차수, g, 파일, 줄.length].join('|')) };
          if(색말 && 명) 이름표.push([글자들(/[가-힣]/.test(한글) && 색 ? 한글 + 색 : 명 + 색말), x.단품, !!코]);
        }
        줄.push(x);
      }
    }
    /* 코드 칸이 없는 발주서(26-28 · 26-29차) — 다른 차수 서류에 같은 제품명 · 색이 한 코드로만 적혀 있으면 그것. 적힌 코드가 벤더피아에 없는 줄은 후보로만 */
    const 이름코 = new Map(); for(const [k, 단] of 이름표) if(단.상 === '맞음') 이름코.set(k, (이름코.get(k) || new Set()).add(단.코드.join('+')));
    for(const [k, 단, 코] of 이름표){
      const a = 단.상 !== '맞음' && 이름코.get(k); if(!a || a.size !== 1) continue; const c = [...a][0];
      if(코) Object.assign(단, { 상: '확인', 후보: [...new Set([c, ...단.후보])] }); else Object.assign(단, { 상: '맞음', 코드: c.split('+'), 후보: [], 까닭: '발주서의 제품명과 같음', 명키: 열쇠('코드|' + c) });
    }
    return { 서류: [...차수].sort((a, b) => a[0].localeCompare(b[0])).map(a => a[1]), 줄 };
  }
  const 것 = { 이름, 만들기, 차수번호, 차수말, 코드꼴, 지금코드, 침대상자, 겹줄풀기 };
  if(typeof module !== 'undefined') module.exports = 것; else window.제헤우드서류 = 것;
})();
