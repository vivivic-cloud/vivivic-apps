/* node 벤더피아주문.시험.js — 지어낸 자료로 셈만 확인 */
var A=require('assert'),V=require('./벤더피아주문.js'),ok=function(o){return Object.assign({status:'완료'},o);};
var D={items:['a','B','c'].map(function(c){return ok({code:c});}),materials:[],warehouses:[ok({name:'W1'}),ok({name:'W2'}),ok({name:'W3',notUse:true})],vendors:[ok({name:'네이버',kinds:['국내매출거래처']}),ok({name:'쿠팡',kinds:['비용거래처']})],
 setitems:[ok({pcode:'PSET',autoin:false,rows:[{ccode:'A',qty:'1'},{ccode:'b',qty:'1'}]}),ok({pcode:'PAUTO',autoin:true,rows:[{ccode:'a',qty:1},{ccode:'c',qty:1}]}),{status:'대기',pcode:'pWAIT',rows:[]}]},M=V.자료(D);
var 주=function(n,c,q,L,cs,m){return [n,cs||'',m||'스마트스토어',c,c,q,L];},l=function(c,w,q){return [c,c,q||1,w];};
var O=[주('1','SET',1,[l('A','W1'),l('B','W2')]),주('2','set',2,[l('A','W1',2),l('B','W2',2)]),주('3','SET',1,[l('A','W2'),l('B','W2')]),주('4','c',1,[l('c','W1')]),
 주('5','SET',1,[l('A','W1'),l('B','W2')],'AS'),주('6','SET',1,[l('A','W1'),l('c','W1')]),주('7','x',1,[l('x','W3')]),주('8','c',1,[l('c','W1')],'','쿠팡'),주('9','AUTO',1,[l('a','W1'),l('c','W1')]),주('10','WAIT',1,[l('a','W1'),l('c','W1')]),주('11','',0,[l('c','W1')])];
var P=V.계획(O,M,{},{}),왜={};P.보류.forEach(function(x){왜[x.o[0]]=x.why;});
A.deepEqual(P.세트.map(function(x){return [x.전,x.c,x.q,x.s];}),[[1,'PSET',3,'대기'],[2,'PSET',1,'대기']]);
A.deepEqual(P.판매.map(function(x){return [x.n,x.c,x.q,x.wh,x.거];}),[['1','PSET',1,'본사','네이버'],['2','Pset',2,'본사','네이버'],['3','PSET',1,'본사','네이버'],['4','c',1,'W1','네이버']]);
A.deepEqual(Object.keys(왜),['5','6','7','8','9','10','11']);A.equal(왜['7'].length,2);A.deepEqual(왜['8'],['거래처 없는 몰: 쿠팡']);A.deepEqual(왜['9'],['세트 자동입고가 켜져 있음']);A.deepEqual(왜['10'],['영림원에 없는 세트']);
/* 단가 비율 수정대기 세트 = 이미 영림원에 있음 */
A.ok(V.자료({setitems:[{status:'수정대기',pcode:'PE',rows:[{ccode:'a',qty:1}],edit:{changed:['rows']}}]}).세트.pe);A.ok(!V.자료({setitems:[{status:'대기',pcode:'PE',rows:[]}]}).세트.pe);
/* 몰 짝은 저장한 것이 먼저, 빈칸으로 지운 것도 지킴 */
A.equal(V.계획([O[7]],M,{'쿠팡':'네이버'},{}).판매.length,1);A.equal(V.계획([O[3]],M,{'스마트스토어':''},{}).보류.length,1);
/* 넣은 뒤 다시 불러옴 = 늘어난 만큼만 대기 · 빠진 주문은 확인 필요 */
var R={'판매|1':{s:'완료',no:'N1'},'판매|99':{s:'완료'}};R[P.세트[0].k]={s:'완료',수량:2,no:'S1'};
var Q=V.계획(O,M,{},R);A.deepEqual(Q.세트.map(function(x){return [x.q,x.s];}),[[2,'완료'],[1,'대기'],[1,'대기']]);A.equal(Q.판매[0].s,'완료');A.equal(Q.보류[Q.보류.length-1].o[0],'99');
A.deepEqual(V.미등록(P.보류,M),{코드:['x','WAIT'],처:['W1','W3']});
/* 판매금액 — 벤더피아 주문 금액 그대로, 없으면 없음 */
var 금=O[0].concat([129000]);A.equal(V.계획([금],M,{},{}).판매[0].amt,129000);A.equal(P.판매[0].amt,undefined);
/* 세트품번 = P + 상품코드 · 상품코드가 단품코드와 같아도 단품과 안 섞임 · P 없는 옛 세트품번과 p 로 시작하는 상품코드는 안 이어짐 */
var 피=V.자료(Object.assign({},D,{setitems:[ok({pcode:'Pa',rows:[{ccode:'a',qty:1},{ccode:'b',qty:1}]}),ok({pcode:'plu',rows:[{ccode:'a',qty:1},{ccode:'b',qty:1}]})]})),피계=V.계획([주('30','a',1,[l('a','W1'),l('b','W2')]),주('31','a',1,[l('a','W1')]),주('32','plu',1,[l('a','W1'),l('b','W2')])],피,{},{});
A.deepEqual(피계.판매.map(function(x){return [x.n,x.c];}),[['30','Pa'],['31','a']]);A.deepEqual(피계.세트.map(function(x){return x.c;}),['Pa']);A.deepEqual(피계.보류[0].why,['영림원에 없는 세트']);A.deepEqual(V.미등록(피계.보류,피).코드,['plu']);
/* 매입처 「코티가구」 = 창고 「E공장1 -코티가구」 · 다른 이름은 그대로 */
var 코=V.자료(Object.assign({},D,{warehouses:D.warehouses.concat([ok({name:'E공장1 -코티가구'})])})),Z=V.계획([주('20','SET',1,[l('A','코티가구'),l('B','W2')]),주('21','c',1,[l('c','코티가구')]),주('22','c',1,[l('c','유한가구')])],코,{},{});
A.deepEqual(Z.세트[0].l.map(function(x){return x.wh;}),['E공장1 -코티가구','W2']);A.deepEqual(Z.판매.map(function(x){return [x.n,x.wh];}),[['20','본사'],['21','E공장1 -코티가구']]);
A.deepEqual(Z.보류.map(function(x){return x.why;}),[['영림원에 없는 창고: 유한가구']]);
/* 나눠 나간 주문 — 다 나간 날 한 건 · 덜 나간 날은 일부 출고 · 여러 개는 갖춰진 수만큼 · 금액은 합이 주문 금액 */
var 나=function(n,q,L,금,나뉨){return 주(n,'SET',q,L).concat([금,나뉨]);},한=function(o){var p=V.계획([o],M,{},{});return [p.세트.map(function(x){return [x.c,x.q,x.l.map(function(y){return y.c+y.one+y.wh;}).join()];}),p.판매.map(function(x){return [x.n,x.c,x.q,x.amt,x.wh];}),p.일부.length,p.보류.length];};
var 에=l('A','W1'),비=l('B','W2');
A.deepEqual(한(나('40',1,[에],1000,['B',[],[]])),[[],[],1,0]);   /* 나머지 안 나감 */
A.deepEqual(한(나('40',1,[에],1000,['',[],[['2026-12-31','B','B',1]]])),[[],[],1,0]);   /* 앞 날짜를 나중에 다시 불러옴 */
A.deepEqual(한(나('40',1,[비],1000,['',[['2026-12-30','A','A',1,'W1']],[]])),[[['PSET',1,'A1W1,B1W2']],[['40','PSET',1,1000,'본사']],0,0]);   /* 다 나간 날 */
var 둘=한(나('41',2,[l('A','W1',2),비],1001,['B',[],[]]));A.deepEqual(둘,[[['PSET',1,'A1W1,B1W2']],[['41','PSET',1,501,'본사']],1,0]);   /* 2개 중 1개만 갖춰짐 */
A.deepEqual(한(나('41',2,[비],1001,['',[['2026-12-30','A','A',2,'W1'],['2026-12-30','B','B',1,'W2']],[]])),[[['PSET',1,'A1W1,B1W2']],[['41','PSET',1,500,'본사']],0,0]);
A.deepEqual(한(주('42','c',3,[l('c','W1',1)]).concat([900,['',[['2026-12-30','c','c',2,'W1']],[]]])),[[],[['42','c',1,300,'W1']],0,0]);   /* 단품 한 가지 */
A.deepEqual(V.계획([나('43',1,[비],1,['',[['2026-12-30','A','A',1,'W1'],['2026-12-30','B','B',1,'W1']],[]])],M,{},{}).보류[0].why,['나눠 나간 단품의 매입처가 다름: B','세트 구성과 나간 단품이 다름']);
A.deepEqual(V.계획([나('44',1,[에],1,['B',[],[]])],M,{},{'판매|44':{s:'완료'}}).보류.length,1);
/* 단품이 한 가지인 상품 — 상품(P)이 완료면 상품으로, 없거나 대기면 단품으로 · 같은 단품 두 줄은 합침 · 매입처가 둘이거나 구성과 다르면 확인 필요 · 구성이 두 가지인 상품에서 하나만 나간 것은 전과 같음 */
var 낱=V.자료(Object.assign({},D,{setitems:D.setitems.concat([ok({pcode:'Pone',rows:[{ccode:'c',qty:1}]}),ok({pcode:'Pone2',rows:[{ccode:'c',qty:2}]}),{status:'대기',pcode:'Pone3',rows:[{ccode:'c',qty:1}]}])})),낱계=V.계획([주('50','one',2,[l('c','W1',2)]),주('51','one2',1,[l('c','W1'),l('C','W1')]),주('52','one3',1,[l('c','W1')]),주('53','c',1,[l('c','W1')]),주('54','one2',1,[l('c','W1'),l('c','W2')]),주('55','one',1,[l('a','W1')]),주('56','SET',1,[l('A','W1')])],낱,{},{});
A.deepEqual(낱계.세트.map(function(x){return [x.c,x.q,x.l.map(function(y){return y.c+y.one+y.wh;}).join()];}),[['Pone',2,'c1W1'],['Pone2',1,'c2W1']]);
A.deepEqual(낱계.판매.map(function(x){return [x.n,x.c,x.q,x.wh];}),[['50','Pone',2,'본사'],['51','Pone2',1,'본사'],['52','c',1,'W1'],['53','c',1,'W1'],['56','A',1,'W1']]);
A.deepEqual(낱계.보류.map(function(x){return [x.o[0],x.why];}),[['54',['같은 단품이 여러 줄']],['55',['세트 구성과 나간 단품이 다름']]]);
console.log('통과');
