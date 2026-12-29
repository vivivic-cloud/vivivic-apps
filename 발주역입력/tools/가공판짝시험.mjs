// node tools/가공판짝시험.mjs — 가공판의 짝 원장이 단가표 자재에 따로 적혀 있으면 소요자재에 한 번만 · 안 적혀 있으면 전처럼 짝을 덧붙임
import fs from 'fs'; import assert from 'assert';
const s = fs.readFileSync(new URL('../영림원품목등록.js', import.meta.url), 'utf8'), i = s.indexOf('const 적힌 = new Set(진아원장줄(g)');
const 글 = s.slice(i, s.indexOf('for(const f of 진아필름줄(g))', i));
const 돌림 = 자재 => { const 밖 = []; new Function('진아원장줄', 'g', '새', '가공쌍', '자재찾기', 글)(() => 자재.map(번 => ({ 번, 량:8 })), {}, (_, x) => 밖.push(x.번), new Map([['판', '코팅판'], ['코팅판', '민판']]), () => null); return 밖.join(); };
assert.equal(돌림(['판', '코팅판']), '판,코팅판,민판'); assert.equal(돌림(['판']), '판,코팅판'); assert.equal(돌림(['코팅판']), '코팅판,민판');
console.log('됨');
