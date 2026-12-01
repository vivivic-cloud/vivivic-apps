#!/usr/bin/env node
/* 보링파일 크기 색인 (보링변환 v1.16.0 · 12-01)

   사장님(12-01): 「폴더 선택이 되지 않더라도 가로2mm 세로 2mm 이내 오차범위의 파일을 확인하여 입력칸의 규격과 유사하다면
   폴더목록위에 해당 파일을 먼저 보여주고 파일을 바로 확인할 수 있게 해주세요」
   → 영림원품목등록 보링수량 검색 창은 파일 3,854개 속을 다 받지 않고, 이 색인 하나로 「규격이 비슷한 파일」 을 고른다.

       node 보링변환/tools/보링크기색인.mjs            # 창고 boring_bpp 를 읽어 셈하고 색인을 쓴다
       node 보링변환/tools/보링크기색인.mjs --볼것만   # 셈만(안 씀)

   셈 = 화면과 같은 한 벌 보링변환/보링도면.js — bpp읽기 → 도면쪽(제품만) 의 W·H·T(PAN= 셈) · 보링 합계(= 도면 「보링 합계」 — 세기: 펼침·겹침·관통 합침).
   쓰는 곳 artifacts/vivivic-4b7ef/public/data/boring_bpp_size/목록 { 글: JSON [[열쇠, W, H, T, 보링 합계], …], 수, 만든때 }
     열쇠 = 보링파일올리기.py 와 같은 sha1(길 NFC) 앞 20자. 판 크기를 못 셈 = W·H·T null.
   ⚠ 저절로 돌리지 마라 — 보링파일올리기.py 를 돌린 뒤(파일이 바뀐 뒤) 사람이 이것도 한 번 돌린다.
   이름없는 손님(익명)으로 들어간다. 열쇠는 보링파일올리기.py 와 같은 웹 열쇠다. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const 보링도면 = require(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '보링도면.js'));

const KEY = 'AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs';
const DOCS = 'projects/vivivic-4b7ef/databases/(default)/documents';
const 자리 = 'artifacts/vivivic-4b7ef/public/data/boring_bpp_size/' + encodeURIComponent('목록');

const 볼것만 = process.argv.includes('--볼것만');
const 둘 = n => n == null ? null : Math.round(n * 10) / 10;

/* 읽는 곳 = 창고 boring_bpp(보링파일올리기.py 가 올린 글 그대로 — 화면이 보는 것과 같은 자료). 드라이브 폴더는 안 읽는다. */
const 들어감 = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
if (!들어감.ok) { console.error('들어가지 못했습니다', 들어감.status, await 들어감.text()); process.exit(1); }
const 토큰 = (await 들어감.json()).idToken;
const 머리 = { Authorization: 'Bearer ' + 토큰 };
const 줄 = [];
let 못셈 = 0, 쪽 = '';
do {
    const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/artifacts/vivivic-4b7ef/public/data/boring_bpp?pageSize=300` + (쪽 ? '&pageToken=' + encodeURIComponent(쪽) : ''), { headers: 머리 });
    if (!r.ok) { console.error('읽기 실패', r.status, (await r.text()).slice(0, 300)); process.exit(1); }
    const d = await r.json();
    for (const doc of d.documents || []) {
        const 열쇠 = doc.name.split('/').pop(), 글 = doc.fields && doc.fields.글 && doc.fields.글.stringValue;
        if (typeof 글 !== 'string') continue;
        const 그림 = 보링도면.도면쪽(보링도면.bpp읽기(글), '', '', { 제품만: true });
        if (그림.W == null || 그림.H == null) 못셈++;
        줄.push([열쇠, 둘(그림.W), 둘(그림.H), 둘(그림.T), 그림.수량 ? 그림.수량.합계 : null]);
    }
    쪽 = d.nextPageToken || '';
    process.stdout.write(`\r${줄.length}`);
} while (쪽);
console.log('');
const 글 = JSON.stringify(줄);
console.log(`파일 ${줄.length} · 판 크기 못 셈 ${못셈} · ${Buffer.byteLength(글)} 바이트`);
if (볼것만) process.exit(0);

const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/${자리}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + 토큰 },
    body: JSON.stringify({ fields: { 글: { stringValue: 글 }, 수: { integerValue: String(줄.length) },
                                     만든때: { integerValue: String(Date.now()) } } }) });
if (!r.ok) { console.error('쓰기 실패', r.status, (await r.text()).slice(0, 300)); process.exit(1); }
console.log('boring_bpp_size/목록 에 썼습니다');
