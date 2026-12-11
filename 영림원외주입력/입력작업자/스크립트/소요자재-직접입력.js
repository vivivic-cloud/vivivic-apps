// 소요자재 500299 직접 입력 도우미(11-28, 이 방 전용 — 소요자재-채우기.js 위에 얹음)
// v395(12-01) 사장님 「시간단위	표준 작업시간  분,1 로 모든상황 통일」 — 영림원에 넣는 시간단위·표준작업시간 = 늘 분 · 1(문서 값 안 씀)
ylw.sleep = (ms) => { ms = Number.isFinite(ms) ? Math.min(ms, 60000) : 1500; return new Promise(res => { const end = performance.now() + ms; const ch = new MessageChannel(); ch.port1.onmessage = () => { if (performance.now() >= end) { ch.port1.close(); res(); } else ch.port2.postMessage(0); }; ch.port2.postMessage(0); }); };
const S = x => x == null ? '' : String(x), yes = x => x === true || /^(1|true|y|예|✓)$/i.test(S(x).trim());
const W = () => ylw.win('500299').document;
window.__popClose = async () => { let n = 0; for (let k = 0; k < 3; k++) { const t = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /^(생산 품번|자재|공정|워크센터|품목|생산품번)$/.test(e.textContent.trim()) && e.getClientRects().length && e.getBoundingClientRect().top < 250 && e.getBoundingClientRect().left > 300); if (!t) break; let box = t; for (let j = 0; j < 10 && box; j++) { const x = [...box.querySelectorAll('a,button,span,i')].find(b => /close|닫기/i.test((b.className || '') + (b.title || '') + (b.getAttribute && b.getAttribute('aria-label') || '')) && b.getClientRects().length); if (x) { x.click(); n++; await ylw.sleep(1200); break; } box = box.parentElement; } } return n; };
window.__save = async (sid) => { sid = sid || 'SS2'; await __popClose(); const w = ylw.win('500299'), d = w.document, b = [...d.querySelectorAll('a')].find(e => /^\s*저장\s*$/.test(e.textContent));
  const click = () => { const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: w, clientX: r.x + 5, clientY: r.y + 5, button: 0 }; for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) b.dispatchEvent(new (t.startsWith('pointer') ? w.PointerEvent : w.MouseEvent)(t, o)); };
  for (let a = 0; a < 2; a++) { click(); for (let i = 0; i < 360; i++) { await ylw.sleep(500); const ok = document.getElementById('msgBtnOk'); if (ok && ok.getClientRects().length) { const msg = S((document.getElementById('messageBoxInfo') || {}).textContent).replace(/\s+/g, ' ').trim().slice(0, 200); ok.click(); await ylw.sleep(800); return { msg }; } if (!ylw.rows(d.getElementById(sid)).some(x => x.WorkingTag)) return { msg: '' }; } }
  return { msg: '' }; };
window.__discard = async () => {
  const b = document.querySelector('li[pgmseq="500299"] a.devBtnCloseOpenPage'); if (b) { const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, clientX: r.x + 3, clientY: r.y + 3, button: 0 }; for (const t of ['mousedown', 'mouseup', 'click']) b.dispatchEvent(new MouseEvent(t, o)); await ylw.sleep(2000); }
  if (document.getElementById('500299_iframe')) { const pop = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /변경된 내용이 반영되지 않습니다/.test(e.textContent) && e.getClientRects().length); if (!pop) throw new Error('닫기 확인창 못 찾음');
    let box = pop; for (let k = 0; k < 8 && box && ![...box.querySelectorAll('button,a,input')].some(x => /^\s*확인\s*$/.test(x.textContent || x.value)); k++) box = box.parentElement;
    [...box.querySelectorAll('button,a,input')].find(x => /^\s*확인\s*$/.test(x.textContent || x.value)).click(); await ylw.sleep(2000); }
  if (document.getElementById('500299_iframe')) throw new Error('500299 안 닫힘');
  Home.OpenPageSeq(500299); for (let i = 0; i < 40 && !document.getElementById('500299_iframe'); i++) await ylw.sleep(500); await ylw.sleep(5000); return 'reopened'; };
const waitRow = async (sh, i, test) => { let r; for (let w = 0; w < 360; w++) { r = ylw.rows(sh).find(x => +x.IDX_NO === i + 1) || {}; if (test(r)) return { r, ok: true }; await ylw.sleep(500); } return { r, ok: false }; };
window.__fillProcs = async (v) => {
  const d = W(), s1 = d.getElementById('SS1'), code = v.code;
  if (d.getElementById('txtItemNo_txt').value !== code) throw new Error(code + ' 머리 다름');
  if (ylw.rows(s1).length) throw new Error(code + ' 공정 표 비어 있지 않음');
  const good = p => r => +r.ProcNo === +p.seq && S(r.ProcName) === S(p.proc) && +r.ToProcNo === +p.next && S(r.WorkCenterName) === S(p.wc) && S(r.TimeUnitName) === '분' && +r.WorkHour === 1 && S(r.AssyItemNo) === S(p.pcode);
  for (let i = 0; i < v.procs.length; i++) { const p = v.procs[i]; let k;
    for (let t = 0; t < 3; t++) {
      const cur = ylw.rows(s1).find(x => +x.IDX_NO === i + 1) || {};
      if (!(+cur.ProcNo === +p.seq && S(cur.ProcName) === S(p.proc) && S(cur.WorkCenterName) === S(p.wc))) { await ylw.paste(s1, i, 'ProcNo', [S(p.seq), S(p.proc), S(p.next), S(p.wc)], 2800); await waitRow(s1, i, r => S(r.WorkCenterName) === S(p.wc)); }
      const c2 = ylw.rows(s1).find(x => +x.IDX_NO === i + 1) || {}; if (!(S(c2.TimeUnitName) === '분' && +c2.WorkHour === 1)) await ylw.paste(s1, i, 'TimeUnitName', ['분', '1'], 1800);
      const c3 = ylw.rows(s1).find(x => +x.IDX_NO === i + 1) || {}; if (S(p.pcode) && S(c3.AssyItemNo) !== S(p.pcode)) await ylw.paste(s1, i, 'AssyItemNo', [S(p.pcode)], 2800);
      k = await waitRow(s1, i, good(p)); if (k.ok) break;
      await __popClose(); const ok = document.getElementById('msgBtnOk'); if (ok && ok.getClientRects().length) { ok.click(); await ylw.sleep(800); }
    }
    if (!k.ok) throw new Error(code + ' 공정 ' + (i + 1) + '행 세 번 넣어도 안 맞음: ' + [k.r.ProcNo, k.r.ProcName, k.r.ToProcNo, k.r.WorkCenterName, k.r.TimeUnitName, k.r.WorkHour, k.r.AssyItemNo].join('/'));
    if (yes(p.insp)) ylw.setChk(s1, i, 'IsProcQC', true); if (yes(p.last)) ylw.setChk(s1, i, 'IsLastProc', true);
  }
  await ylw.sleep(2500); await __popClose(); return ylw.im.check2(v, 'procs'); };
// list = 넣을 문서 줄(빈 표면 전부, 이미 있는 줄이 있으면 빠진 줄만) · at = 이미 있는 줄 수(그 아래부터 붙임)
window.__fillMats = async (v, list = v.mats, at = 0) => {
  const d = W(), s1 = d.getElementById('SS1'), s2 = d.getElementById('SS2'), code = v.code;
  if (d.getElementById('txtItemNo_txt').value !== code) throw new Error(code + ' 머리 다름');
  if (!ylw.rows(s1).length || ylw.rows(s1).some(r => r.WorkingTag || !+r.ProcSeq)) throw new Error(code + ' 공정 표 먼저 저장');
  if (ylw.rows(s2).length !== at) throw new Error(code + ' 소요자재 표 줄 수 ' + ylw.rows(s2).length + ' / ' + at + ' — 넣지 않음');
  const good = m => r => S(r.MatItemNo) === S(m.ccode) && +r.UserNo === +m.order && +r.NeedQtyNumerator === +m.qn && +r.NeedQtyDenominator === +m.qd && S(r.UnitName) === S(m.inunit) && S(r.SMDelvTypeName) === S(m.supply) && S(r.ProcName) === S(m.proc) && +r.ProcSeq;
  for (let i = at; i < at + list.length; i++) { const m = list[i - at]; let k;
    for (let t = 0; t < 3; t++) {
      const cur = ylw.rows(s2).find(x => +x.IDX_NO === i + 1) || {};
      if (S(cur.MatItemNo) !== S(m.ccode)) { await ylw.paste(s2, i, 'MatItemNo', [S(m.ccode)], 3000); await waitRow(s2, i, r => S(r.MatItemNo) === S(m.ccode) && S(r.UnitName)); }
      await ylw.paste(s2, i, 'UserNo', [S(m.order), S(m.proc)], 2000);
      await ylw.paste(s2, i, 'UnitName', [S(m.inunit), S(m.qn), S(m.qd), S(m.supply)], 2000);
      if (S(m.srev) || S(m.inLoss) || S(m.outLoss) || S(m.pos) || S(m.note)) await ylw.paste(s2, i, 'SubItemProcRevName', [S(m.srev), S(m.inLoss), S(m.outLoss), S(m.pos), S(m.note)], 1500);
      k = await waitRow(s2, i, good(m)); if (k.ok) break;
      await __popClose(); const ok = document.getElementById('msgBtnOk'); if (ok && ok.getClientRects().length) { ok.click(); await ylw.sleep(800); }
    }
    if (!k.ok) throw new Error(code + ' 소요자재 ' + (i + 1) + '행 세 번 넣어도 안 맞음: ' + [k.r.UserNo, k.r.MatItemNo, k.r.ProcName, k.r.NeedQtyNumerator, k.r.NeedQtyDenominator, k.r.UnitName, k.r.SMDelvTypeName].join('/'));
  }
  await ylw.sleep(2000); return ylw.im.check2(v); };
window.__done = (v) => ylw.im.finish(v.code, '500299 직접 입력');   // 대조·완료는 공통 한 곳(소요자재-채우기.js finish)
window.__mats = async (v) => { const bad = (await __fillMats(v)).틀린칸; if (bad.length) throw new Error(v.code + ' 소요자재 저장 전 대조: ' + bad.join(' · '));
  const s = await __save('SS2'); if (ylw.rows(W().getElementById('SS2')).some(r => r.WorkingTag)) throw new Error(v.code + ' 소요자재 저장 안 됨 ' + JSON.stringify(s)); return await __done(v); };
// 한 건: 대기 → 진행중 → 공정 → 저장 → 소요자재 → 저장 → 대조 → 완료. 진행중(공정만 저장된) 건은 이어서.
window.__one = async (code) => {
  const v = (await ylw.imp.list('erp_itemmats')).find(x => x.code === code);
  if (!v || !(v.status === '대기' || v.status === '진행중')) throw new Error(code + ' 대기 아님 ' + (v && v.status));
  if (v.wips && v.wips.length) throw new Error(code + ' wips 있음 — 손으로');
  if (v.status === '대기') await ylw.imp.patch('erp_itemmats', v.id, { status: '진행중' });
  await ylw.im.open(code); const d = W();
  if (d.getElementById('txtItemNo_txt').value !== code) throw new Error(code + ' 제품 못 엶');
  const sel = i => { const e = d.getElementById(i); return e.options[e.selectedIndex].text; };
  if (sel('cmbProcRev_ul') !== v.rev) throw new Error(code + ' 공정차수 ' + sel('cmbProcRev_ul'));
  if (sel('cmbProcType_ul') !== v.flow) throw new Error(code + ' 공정흐름 화면 ' + sel('cmbProcType_ul') + ' / 문서 ' + v.flow);
  const s1 = d.getElementById('SS1'), s2 = d.getElementById('SS2');
  if (ylw.rows(s1).length) {   // 이미 공정 저장됨(앞서 멈춘 건)
    if (ylw.rows(s1).some(r => r.WorkingTag)) throw new Error(code + ' 공정 표 저장 안 된 줄');
    const bad = ylw.im.check2(v, 'procs').틀린칸; if (bad.length) throw new Error(code + ' 저장된 공정 표 다름: ' + bad.join(' · '));
    if (ylw.rows(s2).length) { if (ylw.rows(s2).some(r => r.WorkingTag)) throw new Error(code + ' 소요자재 저장 안 된 줄'); return await __done(v); }
    return await __mats(v);
  }
  const bad = (await __fillProcs(v)).틀린칸; if (bad.length) throw new Error(code + ' 공정 표 저장 전 대조: ' + bad.join(' · '));
  const s = await __save('SS1'); if (ylw.rows(s1).some(r => r.WorkingTag)) throw new Error(code + ' 공정 표 저장 안 됨 ' + JSON.stringify(s));
  return await __mats(v); };
window.__run = (list) => { window.__g = { 끝: false, 결과: [] }; (async () => { for (const c of list) { __g.cur = c; try { __g.결과.push(await __one(c)); } catch (e) { __g.오류 = S(e.message || e); try { await __discard(); __g.버림 = 1; } catch (e2) { __g.버림 = 'ERR ' + e2.message; } break; } } __g.끝 = true; })(); return '시작 ' + list.length; };

// ★ 11-28 사장님 결정 길: 525162 「일괄등록」 → 500299 에서 문서와 다른 칸만 고침 → 저장 → 대조 → 폼 완료. ⛔ 525162 「일괄삭제」 탭 금지.
//   쓰는 법: 525162·500299 두 화면을 연 채 __runB(['품번', …]) → window.__g 를 읽는다(한 건 약 25초).
window.__reg = async (code) => { const w = ylw.win('525162'), d = w.document, sh = d.getElementById('SS1'); w.confirm = (m) => { throw new Error('확인창: ' + m); };
  const mouse = (b) => { const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: w, clientX: r.x + 5, clientY: r.y + 5, button: 0 }; for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) b.dispatchEvent(new (t.startsWith('pointer') ? w.PointerEvent : w.MouseEvent)(t, o)); };
  const q = async () => { const el = d.getElementById('txtItemNo_txt'); el.focus(); el.value = code; ['input', 'keyup', 'change', 'blur'].forEach(t => el.dispatchEvent(new Event(t, { bubbles: true }))); mouse([...d.querySelectorAll('a')].find(e => /^\s*조회\s*$/.test(e.textContent))); for (let i = 0; i < 60; i++) { await ylw.sleep(500); const r = ylw.rows(sh); if (r.length && r.every(x => x.ItemNo.includes(code))) break; } return ylw.rows(sh); };
  let rows = await q(); const i = rows.findIndex(r => r.ItemNo === code); if (i < 0) throw new Error(code + ' 525162 표에 없음 ' + rows.map(r => r.ItemNo).join(','));
  if (rows[i].IsReg === '1') return '이미 등록';
  rows.forEach((r, j) => { if (r.Select === '1' && j !== i) ylw.setChk(sh, j, 'Select', false); }); ylw.setChk(sh, i, 'Select', true); await ylw.sleep(600);
  if (ylw.rows(sh).filter(r => r.Select === '1').length !== 1 || ylw.rows(sh)[i].Select !== '1') throw new Error(code + ' 선택 안 됨/여럿');
  mouse(d.getElementById('btn_proc_btn')); for (let k = 0; k < 60; k++) { await ylw.sleep(500); const ok = document.getElementById('msgBtnOk'); if (ok && ok.getClientRects().length) { ok.click(); break; } }
  await ylw.sleep(800); rows = await q(); const a = rows.find(r => r.ItemNo === code); if (!a || a.IsReg !== '1') throw new Error(code + ' 일괄등록 뒤 등록여부 꺼짐'); return '일괄등록 됨'; };
// 영림원에 이미 있는 줄 ↔ 폼 줄 짝(같은 자재번호끼리, 투입공정까지 같은 것 먼저). hit = 있는 줄 · add = 빠진 폼 줄 · extra = 폼에 없는 줄
window.__plan = (mats, rows) => { const left = rows.slice(), take = (f) => { const i = left.findIndex(f); return i < 0 ? null : left.splice(i, 1)[0]; };
  const A = mats.map(m => ({ m, r: take(r => S(r.MatItemNo) === S(m.ccode) && S(r.ProcName) === S(m.proc)) })); A.forEach(a => { if (!a.r) a.r = take(r => S(r.MatItemNo) === S(a.m.ccode)); });
  return { hit: A.filter(a => a.r), add: A.filter(a => !a.r).map(a => a.m), extra: left }; };
// ★ 일괄등록 길(12-11 하나로 합침 — 1공정·2공정·3공정·제품 모두): 525162 일괄등록 → 500299 에서 폼과 다른 칸만 고치고 빠진 줄만 넣음 → 저장 → 공통 대조 → 완료.
//   ⚠ 2·3공정 부속은 일괄등록이 소요자재를 「일부만」 만든다(0줄이 아니다 — 전체보기가 꺼져 0줄로 보였을 뿐). 그래서 이미 있는 줄은 두고 빠진 줄만 넣는다.
window.__bulk1 = async (code) => { const t0 = Date.now(); const v = (await ylw.imp.list('erp_itemmats')).find(x => x.code === code); if (!v || !(v.status === '대기' || v.status === '진행중')) throw new Error(code + ' 대기 아님 ' + (v && v.status)); if (v.wips && v.wips.length) throw new Error(code + ' wips');
  if (v.status === '대기') await ylw.imp.patch('erp_itemmats', v.id, { status: '진행중' });
  const said = await __reg(code); await ylw.im.open(code);
  const d = W(), s1 = d.getElementById('SS1'), s2 = d.getElementById('SS2');
  if (d.getElementById('txtItemNo_txt').value !== code) throw new Error(code + ' 머리 다름');
  if (ylw.rows(s1).length !== v.procs.length) throw new Error(code + ' 공정 줄 수 ' + ylw.rows(s1).length + '/' + v.procs.length);
  const P = __plan(v.mats, ylw.rows(s2)); if (P.extra.length) throw new Error(code + ' 폼에 없는 소요자재 줄이 영림원에 있음(지우는 것은 사장님 허락) — 멈춤: ' + P.extra.map(r => r.MatItemNo + '/' + r.ProcName).join(', '));
  const tag = () => [...ylw.rows(s1), ...ylw.rows(s2)].some(r => r.WorkingTag);
  const save = async () => { if (!tag()) return; await __save('SS1'); for (let i = 0; i < 60 && tag(); i++) await ylw.sleep(500); if (tag()) throw new Error(code + ' 저장 안 됨'); };
  for (const p of v.procs) { const row = () => ylw.rows(s1).find(x => +x.ProcNo === +p.seq) || {}, r = row(), i = +r.IDX_NO - 1;
    if (!r.IDX_NO || S(r.ProcName) !== S(p.proc) || +r.ToProcNo !== +p.next) throw new Error(code + ' 공정 ' + p.seq + ' 다름 ' + r.ProcName);
    if (S(r.WorkCenterName) !== S(p.wc)) { await ylw.paste(s1, i, 'WorkCenterName', [S(p.wc)], 3000); for (let k = 0; k < 60 && S(row().WorkCenterName) !== S(p.wc); k++) await ylw.sleep(500); }
    const c = row(); if (S(c.TimeUnitName) !== '분' || +c.WorkHour !== 1) await ylw.paste(s1, i, 'TimeUnitName', ['분', '1'], 2000);
    if (S(p.pcode) && S(row().AssyItemNo) !== S(p.pcode)) { await ylw.paste(s1, i, 'AssyItemNo', [S(p.pcode)], 3000); for (let k = 0; k < 60 && S(row().AssyItemNo) !== S(p.pcode); k++) await ylw.sleep(500); } }
  for (const { m, r } of P.hit) { const j = +r.IDX_NO - 1;
    if (+r.UserNo !== +m.order) await ylw.paste(s2, j, 'UserNo', [S(m.order)], 1200);
    if (S(r.ProcName) !== S(m.proc)) await ylw.paste(s2, j, 'ProcName', [S(m.proc)], 2000);
    if (S(r.Remark) !== S(m.note)) await ylw.paste(s2, j, 'Remark', [S(m.note)], 1200); }
  if (P.add.length) { await save(); await __fillMats(v, P.add, P.hit.length); }   // 투입공정은 저장된 공정만 잡히므로 먼저 저장
  let bad; for (let k = 0; k < 20; k++) { bad = ylw.im.check2(v).틀린칸; if (!bad.length) break; await ylw.sleep(500); } if (bad.length) throw new Error(code + ' 저장 전 대조(저장 안 함): ' + bad.join(' · '));
  await save();
  await ylw.im.finish(code, '525162 일괄등록(' + said + ') → 500299 다른 칸만 고침' + (P.add.length ? ' · 빠진 소요자재 ' + P.add.length + '줄만 넣음' : '')); return code + ' ' + Math.round((Date.now() - t0) / 1000) + '초'; };
window.__runB = (list) => { window.__g = { 끝: false, 결과: [] }; (async () => { for (const c of list) { __g.cur = c; try { __g.결과.push(await __bulk1(c)); } catch (e) { __g.오류 = S(e.message || e); break; } } __g.끝 = true; })(); return '시작 ' + list.length; };
window.__runB2 = window.__runB;   // 12-11 하나로 합침(옛 이름으로 불러도 같은 길 · 결과 = window.__g)
'도우미 준비됨';
