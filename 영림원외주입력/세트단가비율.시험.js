/* node 세트단가비율.시험.js — 지어낸 자료로 저장할 값만 확인 */
var A=require('assert'),V=require('./세트단가비율.js'),줄=function(a,b){return [{ccode:'A',qty:'1',ratio:a,wh:'W1'},{ccode:'B',qty:'2',ratio:b,wh:'W2'}];};
var 본=function(a,b){return {품번:['A','B'],비율:[a,b]};},G=function(c,b,v){var o={},r=V.고침(c,b,v,o,'T');return r||o.why;};
/* 완료 → 수정대기, 비율만 바뀜 */
var 완={status:'완료',agentNote:'n',rows:줄('1','2')},r=G(완,본('1','2'),['100','']);
A.equal(r.status,'수정대기');A.deepEqual(r.rows,줄('100','0'));A.deepEqual(r.edit,{changed:['rows'],before:{rows:줄('1','2')},after:{rows:줄('100','0')},at:'T',prevNote:'n'});A.equal(r.editLog.length,1);
/* 수정대기를 다시 고침 = before 그대로 · 원래 값 = 완료로 */
var 대=Object.assign({},완,r),r2=G(대,본('100','0'),['0','100']);
A.equal(r2.status,'수정대기');A.deepEqual(r2.edit.before.rows,줄('1','2'));A.deepEqual(r2.edit.after.rows,줄('0','100'));A.equal(r2.editLog.length,2);
var r3=G(대,본('100','0'),['1','2']);A.equal(r3.status,'완료');A.equal(r3.edit,null);A.equal(r3.agentNote,'n');A.deepEqual(r3.rows,줄('1','2'));
/* 수정 오류 → 다시 수정대기 */
A.equal(G(Object.assign({},대,{status:'오류'}),본('100','0'),['0','100']).status,'수정대기');
/* 아직 영림원에 없는 세트 = 비율만 */
A.deepEqual(G({status:'대기',rows:줄('1','1')},본('1','1'),['100','0']),{rows:줄('100','0')});
A.deepEqual(G({status:'오류',rows:줄('1','1')},본('1','1'),['100','0']),{rows:줄('100','0')});
/* 막음 */
A.match(G(완,본('1','2'),['0','']),/모두 0/);A.match(G(완,본('1','2'),['-1','1']),/0 이상/);A.match(G(완,본('1','2'),['1','2.0']),/바뀐 비율/);
A.match(G(Object.assign({},완,{status:'진행중'}),본('1','2'),['1','0']),/처리하는 중/);A.match(G(완,본('5','2'),['1','0']),/그 사이/);A.match(G(완,{품번:['A','C'],비율:['1','2']},['1','0']),/그 사이/);
console.log('통과');
