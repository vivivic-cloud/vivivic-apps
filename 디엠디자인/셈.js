/* 디엠디자인 거래 기록 — 셈만 (화면·창고 없음). 시험: node 디엠디자인/셈시험.cjs
   차수 = { 이름, 날짜, 품목:[{이름, 수량, 재고사용, 프레임, 세라믹, 가공비, PI}], 비용:[{이름, 금액}], 남긴재고:[{이름, 수량}], 메모 } */
(function (밖) {
    /* 글자 → 수. 빈칸 = 0, 수가 아니거나 음수면 NaN(0 으로 바꾸지 않는다) */
    function 수(v) {
        const s = String(v ?? '').replace(/,/g, '').trim();
        if (!s) return 0;
        return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
    }
    const 둥글 = (n) => Math.round(n * 100) / 100;
    /* 재고에서 쓴 만큼은 전에 값을 치렀으니 프레임·세라믹 값이 안 든다. 가공비는 모든 수량에 든다. */
    function 줄셈(p) {
        const q = 수(p.수량), 원가 = (수(p.프레임) + 수(p.세라믹)) * (q - 수(p.재고사용)) + 수(p.가공비) * q;
        const PI = 수(p.PI) * q, 마진 = PI - 원가;
        return { 수량: q, PI: 둥글(PI), 원가: 둥글(원가), 마진: 둥글(마진), 개당: q ? 둥글(마진 / q) : 0 };
    }
    function 차수셈(r) {
        const t = { 수량: 0, PI: 0, 원가: 0, 마진: 0 };
        for (const p of r.품목 || []) { const s = 줄셈(p); for (const k in t) t[k] += s[k]; }
        for (const k in t) t[k] = 둥글(t[k]);
        const 비용 = 둥글((r.비용 || []).reduce((a, x) => a + 수(x.금액), 0));
        return { ...t, 비용, 최종: 둥글(t.마진 - 비용) };
    }
    /* 남은 재고 = 모든 차수의 남긴재고 − 같은 이름 품목의 재고사용 */
    function 재고셈(차수들) {
        const m = new Map(), 더 = (이름, n) => { const k = String(이름 ?? '').trim(); if (k && n) m.set(k, (m.get(k) || 0) + n); };
        for (const r of 차수들) {
            for (const x of r.남긴재고 || []) 더(x.이름, 수(x.수량));
            for (const p of r.품목 || []) 더(p.이름, -수(p.재고사용));
        }
        return [...m].map(([이름, 수량]) => ({ 이름, 수량 }));
    }
    const 셈 = { 수, 줄셈, 차수셈, 재고셈 };
    if (typeof module !== 'undefined') module.exports = 셈; else 밖.셈 = 셈;
})(this);
