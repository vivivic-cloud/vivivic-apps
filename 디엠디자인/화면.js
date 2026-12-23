/* 디엠디자인 거래 기록 — 화면·저장. 셈은 셈.js */
(function () {
'use strict';
const $ = (id) => document.getElementById(id);
const 자리 = ['artifacts', 'vivivic-4b7ef', 'public', 'data', 'vp_디엠디자인'];
const 글 = (n) => Number.isFinite(n) ? n.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) : '—';
const 복사 = (x) => JSON.parse(JSON.stringify(x));
let 차수들 = [], 받음 = false, 끊기 = null, 지금 = null, 처음글 = '', 넣을것 = null, 바쁨 = false;

/* el('td', {class:'수'}, 자식…) — 글은 늘 textContent 로 넣는다 */
function el(t, 속성, ...자식) {
    const e = document.createElement(t);
    for (const [k, v] of Object.entries(속성 || {})) {
        if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
        else if (k === 'value') e.value = v;
        else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...자식.filter((x) => x != null));
    return e;
}
function 말(t, 나쁨) { $('말').textContent = t || ''; $('말').className = 나쁨 ? '빼' : '흐'; }
const 바뀜 = () => !!지금 && JSON.stringify(지금) !== 처음글;

/* ── 창고 ── */
window.들어옴 = function () {
    $('앱').hidden = false;
    if (끊기) return;
    if (!받음) 말('불러오는 중…');
    끊기 = fb.onSnapshot(fb.collection(db, ...자리), (s) => {
        차수들 = s.docs.map((d) => ({ ...d.data(), id: d.id }));
        차수들.sort((a, b) => String(b.날짜 || '').localeCompare(String(a.날짜 || '')) || b.id.localeCompare(a.id));
        if (!받음) 말('');
        받음 = true;
        if (!지금) 목록();          // 고치는 중이면 치던 글을 건드리지 않는다
    }, (e) => {
        끊기 = null;
        말(e.code === 'permission-denied' ? '이 계정으로는 볼 수 없습니다.' : '불러오지 못했습니다 — ' + (e.code || e.message), true);
    });
};
window.나옴 = function () {
    if (끊기) 끊기();
    끊기 = null; 받음 = false; 차수들 = []; 지금 = null;
    $('판').replaceChildren(); $('앱').hidden = true;
};
/* 읽은 뒤 다른 기기에서 바뀌었으면 덮지 않는다 */
async function 쓰기(r, 지움) {
    const ref = fb.doc(db, ...자리, r.id);
    const 새 = { ...복사(r), 고친때: new Date().toISOString() };
    delete 새.id;
    await fb.runTransaction(db, async (t) => {
        const s = await t.get(ref);
        const 있던때 = s.exists() ? s.data().고친때 : '';
        if ((r.고친때 || '') !== 있던때) throw new Error(r.고친때 ? '다른 곳에서 먼저 고쳤습니다. 뒤로 갔다가 다시 열어 주세요.' : '이미 있는 차수입니다.');
        if (지움) t.delete(ref); else t.set(ref, 새);
    });
    return 새.고친때;
}

/* ── 목록 ── */
function 목록() {
    지금 = null;
    $('제목').textContent = '디엠디자인'; $('뒤로').hidden = true; $('새차수').hidden = false;
    const 안 = [];
    if (넣을것 && 받음) {
        const 새것 = 넣을것.filter((r) => !차수들.some((x) => x.id === r.id));
        if (새것.length) 안.push(el('section', { class: '판' }, el('h2', {}, '넣을 기록'),
            ...새것.map((r) => { const s = 셈.차수셈(r); return el('div', { class: '합' }, el('span', {}, r.이름), el('span', {}, 'PI ' + 글(s.PI) + ' · 최종 마진 ' + 글(s.최종))); }),
            el('button', { class: '진', style: 'width:100%', onclick: () => 넣기(새것) }, '저장')));
    }
    const 재고 = 셈.재고셈(차수들);
    if (재고.length) 안.push(el('section', { class: '판' }, el('h2', {}, '남은 재고'),
        el('div', { class: '재고' }, ...재고.map((x) => el('span', { class: x.수량 < 0 ? '빼' : null }, x.이름 + ' ', el('b', {}, 글(x.수량)))))));
    for (const r of 차수들) {
        const s = 셈.차수셈(r);
        안.push(el('button', { class: '차수', onclick: () => 열기(r) },
            el('div', { class: '위' }, el('span', {}, r.이름 || '이름 없음'), el('span', { class: '흐' }, r.날짜 || '')),
            el('dl', {}, ...[['수량', s.수량], ['PI 합계', s.PI], ['비용', s.비용], ['최종 마진', s.최종]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', { class: v < 0 ? '빼' : null }, 글(v)))))));
    }
    if (받음 && !안.length) 안.push(el('p', { class: '흐' }, '기록 없음'));
    $('판').replaceChildren(...안);
}
async function 넣기(것들) {
    if (바쁨) return; 바쁨 = true;
    try {
        for (const r of 것들) await 쓰기(r);
        넣을것 = null; 말('저장됨');
    } catch (e) { 말('저장 안 됨 — ' + (e.code || e.message), true); }
    바쁨 = false;
    if (!지금) 목록();
}

/* ── 한 차수 ── */
function 열기(r) {
    const 오늘 = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    지금 = r ? 복사(r) : {
        id: 'r' + Date.now().toString(36), 이름: '', 날짜: 오늘,
        품목: ['1400', '2000', '2600'].map((이름) => ({ 이름 })),
        비용: ['수수료', 'FOB', '은행비용', '물류비'].map((이름) => ({ 이름 })), 남긴재고: [], 메모: '',
    };
    for (const k of ['품목', '비용', '남긴재고']) 지금[k] = 지금[k] || [];
    처음글 = JSON.stringify(지금);
    말(''); 상세(); scrollTo(0, 0);
}
let 다시셈 = () => {};
/* 입력칸 하나 — 친 글을 그대로 담고, 수 칸은 저장할 때 수로 바꾼다 */
function 칸(것, k, 수칸, 이름) {
    return el('input', { value: 것[k] ?? '', class: 수칸 ? '수' : null, inputmode: 수칸 ? 'decimal' : null, 'aria-label': 이름 || k, 'data-수': 수칸 ? '1' : null,
        oninput: (e) => { 것[k] = e.target.value; if (수칸) e.target.classList.toggle('틀림', Number.isNaN(셈.수(e.target.value))); 다시셈(); } });
}
function 줄묶음(제목, 목, 수키) {
    return el('section', { class: '판' }, el('h2', {}, 제목),
        ...목.map((x, i) => el('div', { class: '줄' }, 칸(x, '이름', false, 제목 + ' 이름'), 칸(x, 수키, true, 제목 + ' ' + 수키),
            el('button', { class: '작', 'aria-label': '줄 지우기', onclick: () => { 목.splice(i, 1); 상세(); } }, '×'))),
        el('button', { onclick: () => { 목.push({ 이름: '' }); 상세(); } }, '＋ 줄'));
}
const 열 = [['수량', '수량'], ['재고사용', '재고 사용'], ['프레임', '프레임'], ['세라믹', '세라믹'], ['가공비', '가공비'], ['PI', 'PI 단가']];
function 상세() {
    const r = 지금;
    $('제목').textContent = r.이름 || '새 차수'; $('뒤로').hidden = false; $('새차수').hidden = true;
    const 셈칸 = [];
    const 몸 = r.품목.map((p, i) => {
        const 개당 = el('td', { class: '수 셈', 'data-n': '1개당 마진' }), 마진 = el('td', { class: '수 셈', 'data-n': '마진 합계' });
        셈칸.push([p, 개당, 마진]);
        return el('tr', {}, el('td', { class: '이름', 'data-n': '품목' }, 칸(p, '이름', false, '품목')),
            ...열.map(([k, n]) => el('td', { 'data-n': n }, 칸(p, k, true, (p.이름 || '') + ' ' + n))), 개당, 마진,
            el('td', { class: '지움' }, el('button', { class: '작', 'aria-label': '품목 지우기', onclick: () => { r.품목.splice(i, 1); 상세(); } }, '×')));
    });
    const 합 = {}, 합줄 = (k, 이름, c) => el('div', { class: '합' + (c || '') }, el('span', {}, 이름), 합[k] = el('span', { class: '수' }));
    const 수량합 = el('td', { class: '수' });
    $('판').replaceChildren(
        el('section', { class: '판 둘' },
            el('label', {}, '차수', el('input', { value: r.이름 || '', oninput: (e) => { r.이름 = e.target.value; $('제목').textContent = r.이름 || '새 차수'; } })),
            el('label', {}, '날짜', el('input', { type: 'date', value: r.날짜 || '', oninput: (e) => { r.날짜 = e.target.value; } }))),
        el('section', { class: '판' }, el('h2', {}, '품목 (위안)'),
            el('table', { id: '품목표' },
                el('thead', {}, el('tr', {}, ...['품목', ...열.map((x) => x[1]), '1개당 마진', '마진 합계', ''].map((x) => el('th', {}, x)))),
                el('tbody', {}, ...몸),
                el('tfoot', {}, el('tr', {}, el('td', {}, '총수량'), 수량합))),
            el('button', { style: 'margin-top:10px', onclick: () => { r.품목.push({ 이름: '' }); 상세(); } }, '＋ 품목')),
        줄묶음('비용 (위안)', r.비용, '금액'),
        줄묶음('남긴 재고', r.남긴재고, '수량'),
        el('section', { class: '판' }, el('label', {}, '메모', el('textarea', { rows: 3, value: r.메모 || '', oninput: (e) => { r.메모 = e.target.value; } }))),
        el('section', { class: '판' }, 합줄('PI', 'PI 합계'), 합줄('원가', '원가 합계'), 합줄('마진', '제품 마진'), 합줄('비용', '비용 합계'), 합줄('최종', '최종 마진', ' 끝')),
        el('div', { class: '밑' }, r.고친때 ? el('button', { class: '빨', onclick: 지우기 }, '지우기') : null, el('button', { class: '진', id: '저장', onclick: 저장 }, '저장')));
    다시셈 = () => {
        for (const [p, a, b] of 셈칸) { const s = 셈.줄셈(p); a.textContent = 글(s.개당); b.textContent = 글(s.마진); }
        const s = 셈.차수셈(r);
        수량합.textContent = 글(s.수량);
        for (const k in 합) { 합[k].textContent = 글(s[k]); 합[k].classList.toggle('빼', s[k] < 0); }
    };
    다시셈();
    document.querySelectorAll('input[data-수]').forEach((e) => e.classList.toggle('틀림', Number.isNaN(셈.수(e.value))));
}
async function 저장() {
    if (바쁨) return;
    if (document.querySelector('input.틀림')) return 말('빨간 칸은 숫자만 넣어 주세요.', true);
    if (!String(지금.이름 || '').trim()) return 말('차수를 적어 주세요.', true);
    const 넘침 = 지금.품목.find((p) => 셈.수(p.재고사용) > 셈.수(p.수량));
    if (넘침) return 말((넘침.이름 || '품목') + ' 재고 사용이 수량보다 많습니다.', true);
    const r = 복사(지금), 수로 = (x, k) => { if (String(x[k] ?? '').trim() === '') delete x[k]; else x[k] = 셈.수(x[k]); };
    r.품목.forEach((p) => 열.forEach(([k]) => 수로(p, k)));
    r.비용.forEach((x) => 수로(x, '금액')); r.남긴재고.forEach((x) => 수로(x, '수량'));
    바쁨 = true; $('저장').disabled = true; 말('저장 중…');
    try { await 쓰기(r); 지금 = null; 목록(); 말('저장됨'); }
    catch (e) { 말('저장 안 됨 — ' + (e.code || e.message), true); if ($('저장')) $('저장').disabled = false; }
    바쁨 = false;
}
async function 지우기(e) {
    const b = e.currentTarget;
    if (!b.dataset.물음) { b.dataset.물음 = '1'; b.textContent = '정말 지우기'; return; }
    if (바쁨) return;
    바쁨 = true; b.disabled = true;
    try { await 쓰기(지금, true); 지금 = null; 목록(); 말('지웠습니다'); }
    catch (err) { 말('지우지 못했습니다 — ' + (err.code || err.message), true); b.disabled = false; }
    바쁨 = false;
}
$('새차수').addEventListener('click', () => { if (받음) 열기(null); });
$('뒤로').addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (바뀜() && !b.dataset.물음) { b.dataset.물음 = '1'; 말('저장하지 않았습니다. 한 번 더 누르면 버리고 나갑니다.', true); setTimeout(() => delete b.dataset.물음, 4000); return; }
    delete b.dataset.물음; 지금 = null; 말(''); 목록();
});
window.addEventListener('beforeunload', (e) => { if (바뀜()) e.preventDefault(); });

/* 주소 끝 #넣기=<base64url JSON 배열> — 값을 저장소에 안 두고 건네는 길(# 뒤는 서버로 안 간다).
   보여 주고 「저장」 을 눌러야 들어간다. 이미 있는 차수는 건드리지 않는다. */
(function () {
    const h = decodeURIComponent(location.hash), 앞 = '#넣기=';
    if (!h.startsWith(앞)) return;
    history.replaceState(null, '', location.pathname + location.search);
    try {
        const b = atob(h.slice(앞.length).replace(/-/g, '+').replace(/_/g, '/'));
        const v = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0))));
        if (Array.isArray(v) && v.every((r) => r && /^[\w-]{1,60}$/.test(r.id) && Array.isArray(r.품목))) 넣을것 = v.map((r) => { delete r.고친때; return r; });
    } catch (e) { console.warn('넣기 못 읽음', e); }
})();
})();
