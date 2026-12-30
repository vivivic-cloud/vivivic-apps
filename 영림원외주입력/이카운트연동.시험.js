/* node 이카운트연동.시험.js — 지어낸 자료로 셈만 확인 */
var A=require('assert'),E=require('./이카운트연동.js'),T={};E.TABS.forEach(function(x){T[x.id]=x;});
var ok=function(o){return Object.assign({status:'완료'},o);};
var D={vendors:[ok({name:'가나',sangho:'(주)가나',bizno:'123-45-67890',kinds:['외주가공거래처']}),ok({name:'해외A',kinds:['해외매입거래처']}),{status:'대기',name:'대기처'}],
 processes:[ok({name:'재단'})],warehouses:[ok({name:'가나',type:'생산외주창고',cust:'가나'}),ok({name:'본사창고',type:'현장창고'})],workcenters:[ok({name:'가나',kind:'사외외주',vendor:'가나',whSite:'가나'})],
 items:[ok({code:'P1',name:'책상',asset:'제품',unit:'EA',small:'방 > 책상 > 흰색'}),ok({code:'P0',name:'폐기',asset:'제품',state:'폐기',small:''}),ok({code:'P9',name:'없음',asset:'제품',small:'',ylwGone:'x'})],
 materials:[ok({code:'P1-a_c',name:'상판_재단',asset:'재공품',unit:'EA',small:'재공품'}),ok({code:'W',name:'원장',asset:'원자재',unit:'EA',small:'판 > 15 > 흰'}),ok({code:'123456789012345678901',name:'긴코드',asset:'원자재',unit:'EA',small:''})],
 boms:[ok({pcode:'P1-a_c',pname:'상판_재단',proc:'재단',rows:[{ccode:'W',cname:'원장',qn:'1',qd:'12'},{ccode:'P1',cname:'x',qn:'2',qd:'8'}]})],
 contracts:[ok({vendor:'가나',rows:[{ocode:'P1-a_c',proc:'재단',price:'90.75',cur:'KRW',vat:true}]})],purprices:[ok({code:'W',vendor:'가나',price:1000,cur:'KRW'})]};
var gone=function(r){return !!r.ylwGone;},M=E.만들기(D,gone);
A.deepEqual(M.item.map(function(x){return x.c;}),['P1','P1-a_c','W','123456789012345678901']);
A.equal(M.cust.length,2);A.equal(M.wh[0].rows[0]['구분'],'공장(외주비관리)');A.equal(M.wh[0].rows[0]['생산공정'],'재단');
var a=M.item[1].rows[0];A.equal(a['품목구분'],'반제품');A.equal(a['생산공정'],'재단');A.equal(a['외주비단가'],90.75);A.equal(M.item[2].rows[0]['입고단가'],1000);
var b=M.bom[0].rows;A.equal(b[0]['생산수량'],24);A.equal(b[0]['소모수량'],2);A.equal(b[1]['소모수량'],6);   /* 1/12 · 2/8 그대로 */
var st=function(id,R){return M[id].map(function(z){return E.견줌(T[id],z,R).s;});};
A.deepEqual(st('item',{}),['입력할 것','입력할 것','입력할 것','확인 필요']);
var L=E.목록읽기(T.item,[['회사명 : 가'],['품목코드','품목명','규격정보','품목구분','입고단가'],['P1','책상','','[제품]','0'],['W','원장판','','[원재료]','1,000'],['옛것','x','','','']],M.item);
A.deepEqual(st('item',L.ent),['확인 필요','입력할 것','확인 필요','확인 필요']);   /* 표시 없이 목록에만 있음 = 옛 자료 */
var 표={'c:P1':{s:'표시',at:'1',v:{}},'c:W':{s:'목록',m:'1',v:{}}};E.표시잇기(L.ent,표);
A.deepEqual(st('item',L.ent),['완료','입력할 것','고칠 것','확인 필요']);
var C=E.목록읽기(T.cust,[['거래처코드','거래처명'],['123-45-67890','주식회사 가나'],['F01','해외A']],M.cust);A.deepEqual(st('cust',C.ent),['완료','완료']);
E.거래처맞춤(M,C.ent);E.거래처맞춤(M,C.ent);A.equal(M.item[2].rows[0]['구매처'],'주식회사 가나');A.equal(M.wh[0].rows[0]['외주거래처코드'],'123-45-67890');
A.equal(E.견줌(T.cust,M.cust[1],C.ent).e.c,'F01');
var B=E.목록읽기(T.bom,[['생산품목코드','생산수량','소모품목코드','소모수량'],['P1-a_c','24','W','2'],['','','P1','6']],M.bom);A.deepEqual(st('bom',B.ent),['확인 필요']);B.ent['c:P1-a_c'].m='1';A.deepEqual(st('bom',B.ent),['완료']);
var B2=E.목록읽기(T.bom,[['생산품목코드','생산수량','소모품목코드','소모수량'],['P1-a_c','24','W','2']],M.bom).ent;B2['c:P1-a_c'].m='1';A.deepEqual(st('bom',B2),['고칠 것']);
A.ok(E.목록읽기(T.item,[['아무','표']],M.item).err);
A.deepEqual(E.풀기(E.묶기('item',L.ent,'2026','x').map(function(x){return x.doc;}),'item').E,L.ent);
console.log('통과');
