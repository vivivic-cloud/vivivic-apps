/* node 벤더피아상품.시험.js — 지어낸 자료로 셈만 확인 */
var A=require('assert'),V=require('./벤더피아상품.js'),ok=function(o){return Object.assign({status:'완료'},o);};
var D={items:[ok({code:'A',name:'가',asset:'상품',io:'외자',buyVendor:'W1',small:'키 > 키_침대 > 키_침대_흰'}),ok({code:'b',name:'나',asset:'상품',io:'외자',buyVendor:'W1',small:'키_부속_흰'}),ok({code:'old',state:'폐기'}),ok({code:'Pdup',asset:'상품'}),{status:'대기',code:'w',name:'다'}],materials:[],
 warehouses:[ok({name:'W1'}),ok({name:'W2'})],vendors:[ok({name:'W1'})],classes:[ok({kind:'제상품',big:'키',mid:'키_침대',name:'키_침대_흰'}),ok({kind:'제상품',big:'키',mid:'키_부속',name:'키_부속_흰'})],
 setitems:[ok({pcode:'PS1',rows:[{ccode:'A',qty:'1'},{ccode:'B',qty:'1'}]}),ok({pcode:'pS2',rows:[{ccode:'A',qty:'1'},{ccode:'B',qty:'1'}]})]},M=V.자료(D);
var p=function(c,l,st,w){return [c,c,st||'판매중',l,w||l.map(function(){return 'W1';})];};
var R=[{단품:[['A','가','W1','홈','판매중'],['n','새','W1','홈','판매중'],['m','자재','W1','erp.부자재','판매중'],['old','옛','W1','홈','중지']],
 상품:[p('s1',['a','b']),p('S2',['a','b','b']),p('S1',['a'],'중지'),p('N1',['a','B','b']),p('N1',['a'],'중지'),p('one',['a']),p('X1',['a','n']),p('X2',['a','b'],'',['W1','W9']),p('dup',['a','b']),p('T',['a','b'],'',['W1']),p('M',['a','b']),p('M',['a','w'])]}];
var P=V.나눔(R,M,null,null),왜={};P.확인.forEach(function(x){왜[x.c]=x.why;});
A.deepEqual(P.단품.map(function(x){return [x.c,x.asset,x.io,x.why.length];}),[['n','상품','외자',0],['old','상품','외자',1]]);
A.deepEqual(P.상품.map(function(x){return x.c;}),['PN1']);A.equal(P.상품[0].small,'키 > 키_침대 > 키_침대_흰');
A.deepEqual(P.바뀜.map(function(x){return x.c;}),['PS2']);
A.deepEqual(왜,{PX1:['영림원에 없는 단품: n'],PX2:['영림원에 없는 창고: W9'],Pdup:['같은 품번이 상품으로 있음'],PT:['구성이 길어 잘림'],PM:['매출처마다 구성이 다름']});
var s=V.세트값(P.상품[0]);A.equal(s.autoin,false);A.deepEqual(s.rows.map(function(r){return [r.ccode,r.cname,r.qty,r.wh];}),[['A','가','1','W1'],['b','나','2','W1']]);
A.deepEqual(V.나눔(R,M,{x1:1,n:1},null).단품.length,1);A.equal(V.나눔(R,M,{x1:1},null).확인.length,1);A.equal(V.나눔(R,M,{x1:1},null).상품.length,0);
/* 상품코드 = 단품코드여도 P 가 붙어 새 상품으로 나옴 · 좁힘은 벤더피아 상품코드로 */
var 같=V.나눔([{단품:[],상품:[p('A',['a','b'])]}],M,{a:1},null);A.deepEqual(같.상품.map(function(x){return [x.c,x.k];}),[['PA','pa']]);A.equal(V.세트품값(같.상품[0]).code,'PA');A.equal(V.세트값(같.상품[0]).pcode,'PA');
console.log('통과');
