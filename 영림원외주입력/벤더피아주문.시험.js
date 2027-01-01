/* node 벤더피아주문.시험.js — 지어낸 자료로 셈만 확인 */
var A=require('assert'),V=require('./벤더피아주문.js'),ok=function(o){return Object.assign({status:'완료'},o);};
var D={items:['a','B','c'].map(function(c){return ok({code:c});}),materials:[],warehouses:[ok({name:'W1'}),ok({name:'W2'}),ok({name:'W3',notUse:true})],vendors:[ok({name:'네이버',kinds:['국내매출거래처']}),ok({name:'쿠팡',kinds:['비용거래처']})],
 setitems:[ok({pcode:'SET',autoin:false,rows:[{ccode:'A',qty:'1'},{ccode:'b',qty:'1'}]}),ok({pcode:'AUTO',autoin:true,rows:[{ccode:'a',qty:1},{ccode:'c',qty:1}]}),{status:'대기',pcode:'WAIT',rows:[]}]},M=V.자료(D);
var 주=function(n,c,q,L,cs,m){return [n,cs||'',m||'스마트스토어',c,c,q,L];},l=function(c,w,q){return [c,c,q||1,w];};
var O=[주('1','SET',1,[l('A','W1'),l('B','W2')]),주('2','set',2,[l('A','W1',2),l('B','W2',2)]),주('3','SET',1,[l('A','W2'),l('B','W2')]),주('4','c',1,[l('c','W1')]),
 주('5','SET',1,[l('A','W1'),l('B','W2')],'AS'),주('6','SET',1,[l('A','W1'),l('c','W1')]),주('7','x',1,[l('x','W3')]),주('8','c',1,[l('c','W1')],'','쿠팡'),주('9','AUTO',1,[l('a','W1'),l('c','W1')]),주('10','WAIT',1,[l('a','W1'),l('c','W1')]),주('11','',0,[l('c','W1')])];
var P=V.계획(O,M,{},{}),왜={};P.보류.forEach(function(x){왜[x.o[0]]=x.why;});
A.deepEqual(P.세트.map(function(x){return [x.전,x.c,x.q,x.s];}),[[1,'SET',3,'대기'],[2,'SET',1,'대기']]);
A.deepEqual(P.판매.map(function(x){return [x.n,x.c,x.q,x.wh,x.거];}),[['1','SET',1,'본사','네이버'],['2','set',2,'본사','네이버'],['3','SET',1,'본사','네이버'],['4','c',1,'W1','네이버']]);
A.deepEqual(Object.keys(왜),['5','6','7','8','9','10','11']);A.equal(왜['7'].length,2);A.deepEqual(왜['8'],['거래처 없는 몰: 쿠팡']);A.deepEqual(왜['9'],['세트 자동입고가 켜져 있음']);A.deepEqual(왜['10'],['영림원에 없는 세트']);
/* 몰 짝은 저장한 것이 먼저, 빈칸으로 지운 것도 지킴 */
A.equal(V.계획([O[7]],M,{'쿠팡':'네이버'},{}).판매.length,1);A.equal(V.계획([O[3]],M,{'스마트스토어':''},{}).보류.length,1);
/* 넣은 뒤 다시 불러옴 = 늘어난 만큼만 대기 · 빠진 주문은 확인 필요 */
var R={'판매|1':{s:'완료',no:'N1'},'판매|99':{s:'완료'}};R[P.세트[0].k]={s:'완료',수량:2,no:'S1'};
var Q=V.계획(O,M,{},R);A.deepEqual(Q.세트.map(function(x){return [x.q,x.s];}),[[2,'완료'],[1,'대기'],[1,'대기']]);A.equal(Q.판매[0].s,'완료');A.equal(Q.보류[Q.보류.length-1].o[0],'99');
A.deepEqual(V.미등록(P.보류,M),{코드:['x','WAIT'],처:['W1','W3']});
/* 판매금액 — 벤더피아 주문 금액 그대로, 없으면 없음 */
var 금=O[0].concat([129000]);A.equal(V.계획([금],M,{},{}).판매[0].amt,129000);A.equal(P.판매[0].amt,undefined);
/* 매입처 「코티가구」 = 창고 「E공장1 -코티가구」 · 다른 이름은 그대로 */
var 코=V.자료(Object.assign({},D,{warehouses:D.warehouses.concat([ok({name:'E공장1 -코티가구'})])})),Z=V.계획([주('20','SET',1,[l('A','코티가구'),l('B','W2')]),주('21','c',1,[l('c','코티가구')]),주('22','c',1,[l('c','유한가구')])],코,{},{});
A.deepEqual(Z.세트[0].l.map(function(x){return x.wh;}),['E공장1 -코티가구','W2']);A.deepEqual(Z.판매.map(function(x){return [x.n,x.wh];}),[['20','본사'],['21','E공장1 -코티가구']]);
A.deepEqual(Z.보류.map(function(x){return x.why;}),[['영림원에 없는 창고: 유한가구']]);
console.log('통과');
