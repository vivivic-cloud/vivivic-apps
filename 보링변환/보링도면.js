/* 보링도면.js — 보링파일 읽기·셈·도면 한 벌 (보링변환 v1.17.0 · 12-01)
   보링변환.html 의 껍질벗기기·쉼표쪼개기·bpp읽기·식재기·펴기·세기·도면쪽 을 이 파일 하나로 옮겼다 — 보링변환 「보링파일」 화면과
   발주역입력 영림원품목등록 「보링수량」 검색 창이 **같은 읽는 자 · 같은 셈 · 같은 도면**을 쓴다(둘을 두면 하나만 틀린다).
   사장님(12-01): 「품목등록업로드 의 보링수량 칸 우클릭시 검색을 클릭하면 -- 현재 깃에배포된 보링파일 정리된 페이지의 폴더를 검색 …
   해당파일의 도면을 팝업으로 전체 도면에서 제품도면 부만 보여주고 그곳에서 계산된 사이즈와 보링수량을 보여줘」
   ⚠ 코드는 옮기기만 했다(보링변환 v1.16.1 글자 그대로). 더한 것 = 도면쪽 넷째 칸 옵션 {제품만}(viewBox 를 판·옆면·치수 부분으로 자름) ·
     돌려주는 값에 W·H·T. 읽기·셈·도면을 고칠 땐 이 파일만 — 고치면 보링변환·영림원품목등록 두 쪽 `?v=` 를 같이 올린다.
   window.보링도면 = { 쉼표쪼개기, 껍질벗기기, bpp읽기, 식재기, 펴기, 세기, 도면쪽, 구멍이름, 쓰는자리, 두장세기 } (node 에서는 module.exports) */
(function(){
'use strict';
const _e = v => String(v == null ? '' : v)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

function 껍질벗기기(v){
  const s = String(v).trim();
  return (s.length >= 2 && s[0] === '"' && s[s.length-1] === '"') ? s.slice(1, -1) : s;
}
function 쉼표쪼개기(글){
  const 것 = []; let 이번 = '', 안 = false;
  for (const c of String(글)) {
    if (c === '"') { 안 = !안; 이번 += c; continue; }
    if (c === ',' && !안) { 것.push(이번.trim()); 이번 = ''; continue; }
    이번 += c;
  }
  것.push(이번.trim());
  return 것;
}
/* ── bpp 읽기 ───────────────────────────────────────────────────────────
   사장님: 「bpp 로 만드는게 이 프로그램의 목적이 아니고 이파일을 프로그램 내에서
   읽어들여 실제 보링의 도면을 보려고 하는거야」(10-02).
   **읽는 자는 하나다.** 도면도 되짚기도 이 하나를 쓴다 — 둘을 두면 하나만 틀린다.
   돌려주는 꼴은 cix읽기 와 같다({판, 구멍}) — 그래야 도면그리기 가 그대로 받는다.

   사장님 기계에서 나온 bpp 는 우리가 만든 것과 꼴이 다를 수 있다. 그래서:
     · 판 크기를 못 찾으면 null 로 두고 구멍만이라도 읽는다
     · 한 줄이 이상해도 그 줄만 못읽은줄 에 담고 나머지는 다 읽는다
     · 줄 끝이 CRLF 든 LF 든 읽는다 */
function bpp읽기(글){
  const 줄들 = String(글 == null ? '' : 글).replace(/\r\n?/g, '\n').split('\n');

  const 판 = { LPX: null, LPY: null, LPZ: null };
  for (const k of ['LPX','LPY','LPZ']) {
    const 줄 = 줄들.find(s => s.startsWith('PAN=' + k + '|'));
    const 값 = 줄 && /^PAN=[A-Z]+\|([^|]*)\|/.exec(줄);
    판[k] = 값 ? 값[1] : null;
  }

  const 줄정보 = [], 구멍 = [], 못읽은줄 = [];
  줄들.filter(s => /^@\s*BG\s*,/.test(s)).forEach((줄, i) => {
    const 나눔 = 줄.indexOf(' : ');
    if (나눔 < 0) {
      줄정보.push({ 꼴맞나: false, 날것: 줄 });
      못읽은줄.push({ 번째: i + 1, 날것: 줄 });
      return;
    }
    const 머리 = 쉼표쪼개기(줄.slice(0, 나눔));
    const 꼬리 = 쉼표쪼개기(줄.slice(나눔 + 3));
    const 이름칸 = 꼬리[32] != null ? 껍질벗기기(꼬리[32]) : '';
    const 값 = {
      id:   이름칸 !== '' ? 이름칸 : String(i + 1),
      side: 꼬리[0], crn: 껍질벗기기(꼬리[1]),
      x: 꼬리[2], y: 꼬리[3], z: 꼬리[4], dp: 꼬리[5], dia: 꼬리[6],
    };
    줄정보.push({ 꼴맞나: true, 머리칸: 머리.length, 값: 값, 꼬리: 꼬리, 날것: 줄 });
    구멍.push(값);
  });

  /* v1.14.0 (12-01) — 「보링파일」 도면이 쓰는 것 두 가지를 **덧붙인다.** 위에서 읽던 것
     (판·구멍·줄정보·못읽은줄)은 한 글자도 안 바꿨다 — 되짚기·바꾸기 화면은 그대로다.
       변수 — [VARIABLES] 의 PAN=이름|값| 전부. 이름은 작은 글자로(값에 lpy/2 · LPY/2 가 섞여 온다)
       가공 — [PROGRAM] 칸의 줄 전부. 맨 앞 @(켜짐)·'(꺼짐), 이름(BG·BH·BV·WAIT…),
              「:」 앞뒤를 쉼표로 쪼갠 것. 꼴이 안 맞는 줄은 읽음:false 로 그 줄 그대로 든다. */
  const 변수 = {};
  줄들.forEach(s => {
    const m = /^PAN=([A-Za-z_][A-Za-z0-9_]*)\|([^|]*)\|/.exec(s.trim());
    if (m) 변수[m[1].toLowerCase()] = m[2];
  });
  const 가공 = [];
  let 프로그램안 = false;
  줄들.forEach((날, n) => {
    const s = 날.trim();
    if (/^\[[A-Z]+\]$/.test(s)) { 프로그램안 = s === '[PROGRAM]'; return; }
    if (!프로그램안 || !s) return;
    const m = /^([@'])\s*([A-Za-z_][A-Za-z0-9_]*)\s*,/.exec(s);
    const 나눔 = s.indexOf(' :');
    if (!m || 나눔 < 0) { 가공.push({ 줄: n + 1, 날것: 날, 읽음: false }); return; }
    const 꼬리글 = s.slice(나눔 + 2);
    가공.push({ 줄: n + 1, 날것: 날, 읽음: true, 켜짐: m[1] === '@', 이름: m[2].toUpperCase(),
                머리: 쉼표쪼개기(s.slice(0, 나눔)), 꼬리: 꼬리글.trim() ? 쉼표쪼개기(꼬리글) : [] });
  });

  // cix읽기 와 같은 꼴로 돌려준다 — 화면이 둘을 갈라 보지 않아도 되게
  return { 꼴: 'bpp', 판: 판, 구멍: 구멍, 줄정보: 줄정보, 못읽은줄: 못읽은줄,
           버린것: { GEOTEXT: 0, VB: 0 }, 모르는것: [], 변수: 변수, 가공: 가공 };
}

/* ── 셈 — 그림에만 쓴다 ─────────────────────────────────────────────
   숫자 · + − × ÷ · 괄호 · PAN= 이름(lpx·LPY… 큰 글자 작은 글자 같게)만 받는다.
   그 밖의 꼴이 오면 null — 그 구멍은 안 그리고 「그림에 못 그린 구멍」 으로 센다. */
function 식재기(글, 변수, 깊이){
    깊이 = 깊이 || 0;
    const s = String(글 == null ? '' : 글).trim();
    if (!s || 깊이 > 6) return null;
    const t = s.match(/\d+(?:\.\d*)?|\.\d+|[A-Za-z_][A-Za-z0-9_]*|[-+*/()]|\S/g) || [];
    let i = 0;
    const 인자 = () => {
        const x = t[i++];
        if (x === undefined) throw 0;
        if (x === '-') return -인자();
        if (x === '+') return 인자();
        if (x === '(') { const v = 합(); if (t[i++] !== ')') throw 0; return v; }
        if (/^[\d.]/.test(x)) return parseFloat(x);
        if (/^[A-Za-z_]/.test(x)) {
            const k = x.toLowerCase();
            if (!변수 || !(k in 변수)) throw 0;
            const v = 식재기(껍질벗기기(변수[k]), 변수, 깊이 + 1);
            if (v === null) throw 0;
            return v;
        }
        throw 0;
    };
    const 곱 = () => { let v = 인자();
        while (t[i] === '*' || t[i] === '/') { const o = t[i++], r = 인자(); v = o === '*' ? v * r : v / r; }
        return v; };
    const 합 = () => { let v = 곱();
        while (t[i] === '+' || t[i] === '-') { const o = t[i++], r = 곱(); v = o === '+' ? v + r : v - r; }
        return v; };
    try { const v = 합(); return (i === t.length && Number.isFinite(v)) ? v : null; }
    catch (e) { return null; }
}

/* ── 구멍 줄 하나를 그릴 자리들로 편다 ─────────────────────────────
   「:」 뒤 자리(1부터): 1 SIDE · 2 CRN · 3 X · 4 Y · 5 Z · 6 DP · 7 DIA · 9 RTY · 10 DX · 11 DY · 15 NRP · 33 ID.
   9~15째 이름은 사장님 파일에 「\BG … RTY=rpY DX=0 DY=288 R=0 DA=0 NRP=2」 로 적힌 줄이 있어 그 차례로 맞췄다.
   ⚠ 꼭짓점·옆면 자리는 짐작이다 — 화면에는 안 적는다(v1.22.2). 보링변환/CLAUDE.md 「읽는 법」 표에 적는다. 바꾸면 거기도 같이 고쳐라. */
const 구멍이름 = { BG:1, BH:1, BV:1 };
const 쓰는자리 = new Set([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 14, 32]);
function 펴기(줄, 판, 변수){
    const 꼬 = 줄.꼬리, 셈 = i => 식재기(꼬[i], 변수);
    const side = 셈(0), x = 셈(2), y = 셈(3), dp = 셈(5), dia = 셈(6);
    const rty = 셈(8), ddx = 셈(9) || 0, ddy = 셈(10) || 0, nrp = 셈(14);
    const 꼭짓점들 = 껍질벗기기(꼬[1] || '').split(',').map(s => s.trim()).filter(Boolean);
    if (side === null || x === null || y === null || !꼭짓점들.length) return null;
    if (!꼭짓점들.every(c => /^[1-4]$/.test(c))) return null;
    if (![0, 1, 2, 3, 4, 5].includes(side)) return null;
    const n = ((rty === 0 || rty === 1) && nrp >= 1) ? Math.round(nrp) : 1;
    const { W, H, T } = 판;
    const 자리 = [];
    for (const c of 꼭짓점들) {
        for (let k = 0; k < n; k++) {
            const lx = x + k * ddx, ly = y + k * ddy;
            if (side === 0 || side === 5) {
                // 꼭짓점 1 = 왼쪽 위 · 2 = 왼쪽 아래 · 3 = 오른쪽 아래 · 4 = 오른쪽 위 (Y 0 이 판 위쪽)
                const X = (c === '3' || c === '4') ? W - lx : lx;
                const Y = (c === '2' || c === '3') ? H - ly : ly;
                자리.push({ 면: side, X, Y, dia, dp });
            } else {
                // 옆면 — 1 왼쪽 · 3 오른쪽(세로 변) · 2 아래쪽 · 4 위쪽(가로 변).
                // X = 그 변을 따라 잰 자리, Y = 윗면에서 두께 쪽으로 잰 자리(0 이면 두께 가운데로 그린다)
                const 세로변 = side === 1 || side === 3;
                const 따라 = 세로변 ? ((c === '2' || c === '3') ? H - lx : lx)
                                    : ((c === '3' || c === '4') ? W - lx : lx);
                const 두께 = ly === 0 ? T / 2 : ly;
                자리.push({ 면: side, 따라, 두께, dia, dp });
            }
        }
    }
    return 자리;
}

/* ── 도면 한 쪽 — NRS 부속쪽SVG 와 같은 꼴 ─────────────────────────
   viewBox 0 0 210 297, 단위 = mm. 여백 10 · 머리글 · 밑줄 · 왼쪽 13 은 세로 치수 자리 ·
   오른쪽 66 은 정보 칸 · 아래는 가로 치수 자리. 치수선·글자 자·글꼴은 NRS 의 것 그대로다.
   판(겉면) 둘레에 두께만큼 옆면 넷을 1.5 띄워 편다 — NRS 가 겉면 옆에 두께를 나란히 놓는 그 꼴이다. */
const A4 = { W:210, H:297, 여백:10, 정보:66 };
const n2 = n => String(Math.round(n * 100) / 100);
const fmt = n => { const r = Math.round(n * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };
const 글자폭 = (str, em) => [...str].reduce((a, c) => a + (c.charCodeAt(0) > 127 ? em : em * 0.62), 0);
const 줄여서 = (str, em, 넓이) => { let t = str;
    while (t.length > 1 && 글자폭(t + '…', em) > 넓이) t = t.slice(0, -1);
    return t === str ? str : t + '…'; };

/* ── 실제 구멍 세기 (v1.16.0 · 12-01) ────────────────────────────────
   사장님: 「보링의 수량도 계산해서 보여줘 - 물리적인 실제 구멍의 숫자를 세여야해」 ·
   「지름별도 보여주고 보링작업이 수직/수평을 나눠서 파이별로 수량 표기해주고 전체 총 보링의 합계도 보여줘」
   · 줄 수가 아니라 **펼친 자리**로 센다 — 펴기() 가 그림에 쓰는 그 자리 그대로(CRN 꼭짓점마다 · RTY 되풀이 NRP 개마다).
   · 같은 면 · 같은 자리 · 같은 지름이 겹치면 1개(0.01mm 로 맞춤).
   · 윗면(0)·아랫면(5)이 같은 자리 · 같은 지름이고 두 깊이 합이 LPZ 이상이면 만나 뚫리는 한 구멍 = 1개.
     지름이 다르면 합치지 않는다(어느 지름으로 셀지 모른다).
   · 수직 = SIDE 0·5, 수평 = SIDE 1~4 — 매크로 이름(BG·BH)이 아니라 면으로 가른다(BG 가 SIDE 1·3 에 오는 파일이 있다).
   · ' 로 시작하는 줄은 안 센다. 펼 수 없는 줄은 따로 센다. */
function 세기(것, 판){
    const 변수 = 것.변수 || {};
    const 켜진 = (것.가공 || []).filter(g => g.읽음 && g.켜짐 && 구멍이름[g.이름]);
    const r = v => v === null || v === undefined ? 'null' : String(Math.round(v * 100) / 100);
    const 모 = new Map();
    let 펼친 = 0, 겹침 = 0, 못센 = 0, 관통 = 0;
    for (const 줄 of 켜진) {
        const 자리 = 펴기(줄, 판, 변수);
        if (!자리) { 못센++; continue; }
        for (const p of 자리) {
            펼친++;
            const k = (p.면 === 0 || p.면 === 5) ? [p.면, r(p.X), r(p.Y), r(p.dia)].join('|')
                                                 : [p.면, r(p.따라), r(p.두께), r(p.dia)].join('|');
            if (모.has(k)) 겹침++; else 모.set(k, p);
        }
    }
    for (const [k, p] of [...모]) {
        if (p.면 !== 0) continue;
        const k5 = '5' + k.slice(1), q = 모.get(k5);
        if (q && (p.dp || 0) + (q.dp || 0) >= 판.T - 0.01) { 모.delete(k5); 관통++; }
    }
    const 표 = new Map();
    let 수직 = 0, 수평 = 0;
    for (const p of 모.values()) {
        const ø = p.dia === null || p.dia === undefined ? '모름' : fmt(p.dia);
        if (!표.has(ø)) 표.set(ø, { 수직: 0, 수평: 0 });
        if (p.면 === 0 || p.면 === 5) { 표.get(ø).수직++; 수직++; } else { 표.get(ø).수평++; 수평++; }
    }
    const 줄들 = [...표.entries()].sort((a, b) => (parseFloat(a[0]) || 1e9) - (parseFloat(b[0]) || 1e9));
    return { 줄들, 수직, 수평, 합계: 수직 + 수평, 펼친, 겹침, 관통, 못센 };
}

function 도면쪽(것, 이름, 폴더길, 옵션){
    const 제품만 = !!(옵션 && 옵션.제품만);   /* 영림원품목등록 보링수량 검색 — 판·옆면·치수 부분만 보이게 viewBox 를 자름(사장님 「전체 도면에서 제품도면 부만」) */
    let 틀 = null;
    const 변수 = 것.변수 || {};
    const W = 식재기(것.판.LPX, 변수), H = 식재기(것.판.LPY, 변수), T = 식재기(것.판.LPZ, 변수);
    const 판됨 = !(W === null || H === null || T === null || W <= 0 || H <= 0 || T <= 0);
    const 수량 = 판됨 ? 세기(것, { W, H, T }) : null;
    const M = A4.여백, x0 = M, x1 = A4.W - M, o = [];
    const 선 = (ax,ay,bx,by,c) => o.push(`<line class="${c}" x1="${n2(ax)}" y1="${n2(ay)}" x2="${n2(bx)}" y2="${n2(by)}"/>`);
    const 글 = (str,x,y,c,a) => o.push(`<text class="${c}" x="${n2(x)}" y="${n2(y)}" text-anchor="${a || 'middle'}">${_e(String(str))}</text>`);
    const 가로치수 = (ax,bx,y,str) => { 선(ax,y-2.6,ax,y+1,'dim'); 선(bx,y-2.6,bx,y+1,'dim'); 선(ax,y,bx,y,'dim'); 글(str,(ax+bx)/2,y+3.4,'t3'); };
    const 세로치수 = (ay,by,x,str) => { 선(x-1,ay,x+2.6,ay,'dim'); 선(x-1,by,x+2.6,by,'dim'); 선(x,ay,x,by,'dim');
        o.push(`<text class="t3" x="${n2(x-2.6)}" y="${n2((ay+by)/2)}" text-anchor="middle" transform="rotate(-90 ${n2(x-2.6)} ${n2((ay+by)/2)})">${_e(str)}</text>`); };

    // 머리글 — NRS 는 「부속 도면 — 이름」 · 오른쪽 작은 글. 여기는 파일 이름 · 폴더 길이다.
    // ⚠ 자를 때는 폰 글자 크기로 잰다(NRS §4.9844 — 2.9 로 재면 375 에서 쪽 밖으로 잘린다)
    /* v1.16.1 — 「…」 로 자르지 않는다(사장님 「판재사이즈 LPX LPY 값을 정확하게 보여줘 .... 처리되지 않게 사이즈 적당히 줄이고」).
       들어갈 만큼 글자를 줄이고(최소까지), 그래도 넘치면 줄을 바꾼다. 크기는 폰 자로 재서 style 로 박는다 —
       쪽 폭이 PC 에서도 430 안(.bwrap)이라 폰 자가 PC 에서도 맞다. */
    const 맞춤 = (str, 넓이, 큰, 작) => {
        str = String(str); const w1 = 글자폭(str, 1) || 1;
        const 크기 = Math.max(작, Math.min(큰, 넓이 / w1));
        if (w1 * 크기 <= 넓이 + 0.01) return { 크기, 줄: [str] };
        const 줄 = []; let 이번 = '';                       // 최소 크기에서도 넘치면 줄을 나눈다(빈칸 뒤에서 먼저 끊는다)
        for (const 조각 of str.split(/(?<=[\s)\]_\-\/›])/)) {
            if (글자폭(이번 + 조각, 크기) <= 넓이) { 이번 += 조각; continue; }
            if (이번) 줄.push(이번);
            이번 = '';
            for (const c of 조각) { if (글자폭(이번 + c, 크기) > 넓이 && 이번) { 줄.push(이번); 이번 = ''; } 이번 += c; }
        }
        if (이번) 줄.push(이번);
        return { 크기, 줄 };
    };
    const 맞춰쓰기 = (m, x, y, 줄간, cls, a) => m.줄.forEach((t, i) =>
        o.push(`<text class="${cls}" style="font-size:${n2(m.크기)}px" x="${n2(x)}" y="${n2(y + i * 줄간)}" text-anchor="${a || 'start'}">${_e(t)}</text>`));
    const 머리 = 맞춤(이름, x1 - x0, 6, 3.6);
    const 길 = 맞춤(폴더길 || '', x1 - x0, 4.8, 3);
    맞춰쓰기(머리, x0, M + 2, 머리.크기 * 1.15, 't2', 'start');
    const 길위 = M + 2 + 머리.크기 * 1.15 * 머리.줄.length + 1.2;
    맞춰쓰기(길, x1, 길위, 길.크기 * 1.15, 't4', 'end');
    const 밑줄 = Math.max(M + 12, 길위 + 길.크기 * 1.15 * (길.줄.length - 1) + 길.크기 * 0.7 + 1.2);
    선(x0, 밑줄, x1, 밑줄, 'ln2');
    const 덧 = 밑줄 - (M + 12);                            // 머리가 늘어난 만큼 아래를 민다
    const 정보이름 = 맞춤(이름.replace(/\.bpp$/i, ''), A4.정보, 8, 5);
    const 이름덧 = (정보이름.줄.length - 1) * 정보이름.크기 * 1.15;

    const ix = x1 - A4.정보;
    const 켜진구멍 = (것.가공 || []).filter(g => g.읽음 && g.켜짐 && 구멍이름[g.이름]);
    const 꺼진 = (것.가공 || []).filter(g => g.읽음 && !g.켜짐).length;
    const 줄수 = 3 + ['BG','BH','BV'].filter(n => 켜진구멍.some(g => g.이름 === n)).length + (꺼진 ? 1 : 0) + 4;
    const 정보끝 = M + 14.5 + 덧 + 이름덧 + 17 + (줄수 - 1) * 7.2;      // 정보 칸 마지막 줄 (수직·수평·합계 + 못 그린 줄 한 줄 몫까지 잡는다)
    let 그린수 = 0, 못그린 = 0;

    if (W === null || H === null || T === null || W <= 0 || H <= 0 || T <= 0) {
        글('판 크기를 못 셌습니다 — 그림 없이 표만 보입니다', x0, M + 22, 't4', 'start');
        못그린 = 켜진구멍.length;
    } else {
        const 틈 = 1.5;
        /* 정보 칸(오른쪽 위) 밑부터는 쪽 폭을 다 쓴다 — 판 하나만 그리는 쪽이라 NRS 처럼 오른쪽 66 을
           아래까지 비워 두면 폰에서 그림이 3분의 1 크기로 눌린다(375 에서 재 봤다). */
        const ax0 = x0 + 13, ax1 = x1, ay0 = 정보끝 + 8, ay1 = A4.H - M - 4 - 12;
        const k = Math.min((ax1 - ax0 - 2 * 틈) / (W + 2 * T), (ay1 - ay0 - 2 * 틈) / (H + 2 * T));
        const w = W * k, h = H * k, tw = T * k;
        const 전체w = w + 2 * (tw + 틈), 전체h = h + 2 * (tw + 틈);
        const fx = ax0 + (ax1 - ax0 - 전체w) / 2 + tw + 틈, fy = ay0 + (ay1 - ay0 - 전체h) / 2 + tw + 틈;
        const 네모 = (x, y, ww, hh) => o.push(`<rect class="ln" x="${n2(x)}" y="${n2(y)}" width="${n2(ww)}" height="${n2(hh)}"/>`);
        네모(fx, fy, w, h);                                   // 윗면 (SIDE 0)
        네모(fx - 틈 - tw, fy, tw, h);                        // SIDE 1 — 왼쪽 옆면
        네모(fx + w + 틈, fy, tw, h);                         // SIDE 3 — 오른쪽 옆면
        네모(fx, fy - 틈 - tw, w, tw);                        // SIDE 4 — 위쪽 옆면
        네모(fx, fy + h + 틈, w, tw);                         // SIDE 2 — 아래쪽 옆면
        글('SIDE 4', fx + w / 2, fy - 틈 - tw - 2.2, 't5');
        글('SIDE 1', fx - 틈 - tw / 2, fy - 틈 - tw - 2.2, 't5');
        글('SIDE 3', fx + w + 틈 + tw / 2, fy - 틈 - tw - 2.2, 't5');
        글('SIDE 2', fx + w / 2, fy + h + 틈 + tw + 2.4, 't5');

        /* 반지름 — 보링변환 도면의 자(10-06 「지름에 따라 보링표현의 크기를 달리」)를 mm 로 옮겼다.
           최소 0.45, 그보다 작으면 먹히지 않고 줄기만(0.27 + 0.4×참). 큰 지름이 늘 더 크다. */
        const 반지름 = d => { if (d === null || d <= 0) return null; const 참 = d / 2 * k; return 참 >= 0.45 ? 참 : 0.27 + 0.4 * 참; };
        const 동그라미 = (cx, cy, r, cls) => o.push(`<circle class="${cls}" cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r === null ? 0.45 : r)}"${r === null ? ' style="fill:none;stroke:#1A1A19;stroke-width:.2px"' : ''}/>`);
        const 숨은네모 = (x, y, ww, hh) => o.push(`<rect class="숨은" x="${n2(Math.min(x, x + ww))}" y="${n2(Math.min(y, y + hh))}" width="${n2(Math.abs(ww))}" height="${n2(Math.abs(hh))}"/>`);

        for (const 줄 of 켜진구멍) {
            const 자리 = 펴기(줄, { W, H, T }, 변수);
            if (!자리) { 못그린++; continue; }
            for (const p of 자리) {
                const r = 반지름(p.dia);
                if (p.면 === 0 || p.면 === 5) {
                    동그라미(fx + p.X * k, fy + p.Y * k, r, p.면 === 0 ? '구멍' : '뒷구멍');
                } else {
                    const 반 = (p.dia || 0) / 2 * k, 깊 = (p.dp || 0) * k;
                    if (p.면 === 1) { 동그라미(fx - 틈 - p.두께 * k, fy + p.따라 * k, r, '구멍'); if (깊) 숨은네모(fx, fy + p.따라 * k - 반, 깊, 2 * 반); }
                    if (p.면 === 3) { 동그라미(fx + w + 틈 + p.두께 * k, fy + p.따라 * k, r, '구멍'); if (깊) 숨은네모(fx + w, fy + p.따라 * k - 반, -깊, 2 * 반); }
                    if (p.면 === 4) { 동그라미(fx + p.따라 * k, fy - 틈 - p.두께 * k, r, '구멍'); if (깊) 숨은네모(fx + p.따라 * k - 반, fy, 2 * 반, 깊); }
                    if (p.면 === 2) { 동그라미(fx + p.따라 * k, fy + h + 틈 + p.두께 * k, r, '구멍'); if (깊) 숨은네모(fx + p.따라 * k - 반, fy + h, 2 * 반, -깊); }
                }
                그린수++;
            }
        }
        // 치수 — NRS 그대로: 가로는 아래, 두께는 그 옆, 세로는 왼쪽
        const 아래 = fy + h + 틈 + tw + 4.5 + 2.4;
        가로치수(fx, fx + w, 아래, fmt(W));
        가로치수(fx + w + 틈, fx + w + 틈 + tw, 아래, fmt(T));
        세로치수(fy, fy + h, fx - 틈 - tw - 4.5, fmt(H));
        if (제품만) { const 왼 = fx - 틈 - tw - 4.5 - 6, 위 = fy - 틈 - tw - 6; 틀 = [왼, 위, fx + w + 틈 + tw + 3 - 왼, 아래 + 6 - 위]; }
    }

    // 정보 칸 — NRS 의 부속 정보 줄 꼴(이름 t4 왼쪽 · 값 t2 오른쪽 · 7.2 간격). 값은 파일 글자 그대로다.
    const ty = M + 14.5 + 덧;
    const 셈 = 이름 => 켜진구멍.filter(g => g.이름 === 이름).length;
    const 줄 = [['LPX', 것.판.LPX == null ? '—' : 것.판.LPX], ['LPY', 것.판.LPY == null ? '—' : 것.판.LPY],
                ['LPZ', 것.판.LPZ == null ? '—' : 것.판.LPZ]];
    ['BG', 'BH', 'BV'].forEach(n => { if (셈(n)) 줄.push([n, 셈(n) + '줄']); });
    if (꺼진) 줄.push(["' 꺼진 줄", 꺼진 + '줄']);
    // v1.16.0 실제 구멍 수(세기) — 펼치고 겹침·관통을 합친 수. 지름별은 아래 「보링 수량」 표.
    if (수량) { 줄.push(['수직', 수량.수직 + '개'], ['수평', 수량.수평 + '개'], ['보링 합계', 수량.합계 + '개']); }
    if (못그린) 줄.push(['못 그린 줄', 못그린 + '줄']);
    /* v1.16.0 판재 크기를 여백에 크게 — 사장님 「최종파일의 판재 x y 값을 파일여백에 좀 크게 보여주고」.
       v1.16.1 사장님 「… 혹시 +,- 값이 있다면 계산해서 보여줘라」 — 여기는 **셈한 숫자**(1201+0.3 → 1201.3, 소수 둘째 자리까지).
       셈 못 하면 파일 글자 그대로. 정보 칸 줄과 「읽은 것」 표는 파일 글자 그대로다.
       「…」 로 자르지 않는다 — 들어갈 만큼 줄인다(.tb 폰 14 부터). */
    const 셈글 = (raw, v) => raw == null ? '—' : v !== null ? String(Math.round(v * 100) / 100) : String(raw);
    글('LPX × LPY', x0, ty + 5, 't4', 'start');
    const 큰판 = 맞춤(셈글(것.판.LPX, W) + ' × ' + 셈글(것.판.LPY, H), ix - x0 - 4, 14, 5);
    맞춰쓰기(큰판, x0, ty + 15, 큰판.크기 * 1.1, 'tb', 'start');
    const 판아래 = ty + 15 + 큰판.크기 * 1.1 * (큰판.줄.length - 1);
    const 두께 = 맞춤('LPZ ' + 셈글(것.판.LPZ, T), ix - x0 - 4, 8, 4);
    맞춰쓰기(두께, x0, 판아래 + 11, 두께.크기 * 1.1, 'tz', 'start');
    맞춰쓰기(정보이름, ix, ty + 8, 정보이름.크기 * 1.15, 't1', 'start');
    선(ix, ty + 11 + 이름덧, x1, ty + 11 + 이름덧, 'ln2');
    줄.forEach(([a, b], j) => { const y = ty + 이름덧 + 17 + j * 7.2;
        const 길다 = 글자폭(String(a), 4.8) + 글자폭(String(b), 6) > (x1 - ix);
        글(a, ix, y, 't4', 'start'); 글(b, x1, y, 길다 ? 'tv' : 't2', 'end'); });

    const svg = `<svg class="pg" xmlns="http://www.w3.org/2000/svg" viewBox="${틀 ? 틀.map(n2).join(' ') : '0 0 ' + A4.W + ' ' + A4.H}" role="img" aria-label="${_e(이름)} 보링 도면">${o.join('')}</svg>`;
    return { svg, 그린수, 못그린, 수량, W, H, T };
}

/* ── 두 장 겹친 파일 위·아래 판 셈 (12-14 · 영림원품목등록 보링검색 v15) ─────────────────────
   사장님(그대로): 「두장이 겹친 경우 상하 작업량을 따로 기록 할 수 있는지 여부도 확인하여 보링파일 계산에 적요하게 해주세요. 경우에따라 두장이 겹치더라도 상 하 보링 수량등 작업이 다를 수 있습니다.」
     · 「보링파일안에 부속 1개의 두께를 특징할 수 있는 단서가 있는지 확인하여 이런작업을 구분할 수 있다면 해야 합니다. 단 해당 파일의 단서가 확실한 경우」
   대상 = LPZ 가 한 장 두께(18 · 15 · 28)의 두 배(±1). 한 장 t = LPZ ÷ 2. 구멍 자리 = 세기 와 같은 펴기·겹침 합침(관통 합침은 안 함 — 판마다 따로).
   · 윗면(SIDE 0) 구멍 깊이 ≤ t = 위 판 · 아랫면(SIDE 5) ≤ t = 아래 판 · 깊이 ≥ LPZ = 두 판 모두 · 그 사이(판 경계를 넘다 멈춤)·깊이 모름 = 애매.
   · 옆면(SIDE 1~4) 구멍 = 높이(윗면에서 잰 자리)로 위 반·아래 반. 판 경계 t ±2 안·높이 0(가운데로 그림) = 애매.
     옆면 높이를 윗면에서 재는지 아랫면에서 재는지는 확인 안 됨 → 위 반·아래 반 옆면 구멍 수가 같을 때만 확실(다르면 애매).
   · 두 장 단서 = 옆면 구멍이 두 반에 다 있음 · 또는 윗면·아랫면 구멍이 다 있음 · 또는 이름(& · up.down · 2 piece · 36t). 단서가 없으면 「없음」.
   돌려줌 null(두 장 두께 아님) 또는 { 판정:'확실'|'애매'|'없음', t, 상, 하, 단서:[..], 까닭 } — 상 = 윗면 + 옆면 한 반 · 하 = 아랫면 + 옆면 다른 반. */
function 두장세기(것, 판, 이름){
    const { W, H, T } = 판; if (W == null || H == null || T == null) return null;
    const 한 = [18, 15, 28].find(t => Math.abs(T - 2 * t) <= 1); if (!한) return null;
    const t = T / 2, 변수 = 것.변수 || {}, r = v => v === null || v === undefined ? 'null' : String(Math.round(v * 100) / 100);
    const 모 = new Map();
    for (const 줄 of (것.가공 || []).filter(g => g.읽음 && g.켜짐 && 구멍이름[g.이름])) {
        const 자리 = 펴기(줄, 판, 변수); if (!자리) return { 판정:'애매', t, 상:null, 하:null, 단서:[], 까닭:'펼 수 없는 구멍 줄' };
        for (const p of 자리) { const k = (p.면 === 0 || p.면 === 5) ? [p.면, r(p.X), r(p.Y), r(p.dia)].join('|') : [p.면, r(p.따라), r(p.두께), r(p.dia)].join('|'); if (!모.has(k)) 모.set(k, p); }
    }
    let 위 = 0, 아래 = 0, 둘다 = 0, 옆위 = 0, 옆아래 = 0; const 애 = [];
    for (const p of 모.values()) {
        if (p.면 === 0 || p.면 === 5) {
            if (p.dp == null) { 애.push('깊이 모름'); continue; }
            if (p.dp <= t + 0.5) { if (p.면 === 0) 위++; else 아래++; }
            else if (p.dp >= T - 0.5) 둘다++;
            else 애.push((p.면 === 0 ? '윗면' : '아랫면') + ' 깊이 ' + fmt(p.dp) + ' — 판 경계 ' + fmt(t) + ' 넘음');
        } else {
            const z = p.두께;
            if (Math.abs(z - t) < 2) { 애.push('옆면 높이 ' + fmt(z) + ' — 판 경계 ' + fmt(t) + ' 근처'); continue; }
            if (z < t) 옆위++; else 옆아래++;
        }
    }
    const 단서 = [];
    if (옆위 && 옆아래) 단서.push('옆면 높이 두 반(위 ' + 옆위 + ' · 아래 ' + 옆아래 + ')');
    if (위 && 아래) 단서.push('윗면 ' + 위 + ' · 아랫면 ' + 아래 + ' (깊이 ≤ ' + fmt(t) + ')');
    if (/&|up\s*\.?\s*down|2\s*piece|36\s*t/i.test(String(이름 || ''))) 단서.push('이름');
    if (애.length) return { 판정:'애매', t, 상:null, 하:null, 단서, 까닭:[...new Set(애)].join(' · ') };
    if (옆위 !== 옆아래) return { 판정:'애매', t, 상:null, 하:null, 단서, 까닭:'옆면 위 반 ' + 옆위 + ' · 아래 반 ' + 옆아래 + ' 다름 — 옆면 높이 기준(윗면·아랫면) 확인 안 됨' };
    if (!단서.length) return { 판정:'없음', t, 상:null, 하:null, 단서, 까닭:'두 장 단서 없음(옆면 두 반·윗면 아랫면·이름)' };
    return { 판정:'확실', t, 상: 위 + 옆위 + 둘다, 하: 아래 + 옆아래 + 둘다, 단서, 까닭:'' };
}

const 보링도면 = { 쉼표쪼개기, 껍질벗기기, bpp읽기, 식재기, 펴기, 세기, 도면쪽, 구멍이름, 쓰는자리, 두장세기 };
if (typeof window !== 'undefined') window.보링도면 = 보링도면;
if (typeof module !== 'undefined' && module.exports) module.exports = 보링도면;
})();
