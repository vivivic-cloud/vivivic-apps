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
/* 줄인 품번 ↔ 영림원 품번 */
[['BA-800_O_aw-doL_wt_ed','BA-800_O_aw-doLwt_ed'],['A1-SU412_wth-doR_wt_br','A1-SU412_wthdoRwt_br'],['DA-4190O_wth-siL_wth_ed','DA-4190OwthsiLwth_ed'],['kf/al/bkts-ab12-gd_wt_c','kf/al/bktsab12gdwt_c'],['sh-유백A 친환경(시트)-017-wt','sh-유백A 친환경(시트)-017wt'],['P1-a_c','P1-a_c']].forEach(function(x){A.equal(E.줄임(x[0]),x[1]);});
var 긴='BA-800_O_aw-doL_wt_ed',짧='BA-800_O_aw-doLwt_ed',재=function(c){return ok({code:c,name:'문',asset:'재공품',unit:'EA',small:''});};
var D3={materials:[재(긴),재('W')],boms:[ok({pcode:긴,pname:'문',proc:'엣지',rows:[{ccode:'W',qn:'1',qd:'1'}]}),ok({pcode:'W',pname:'x',proc:'',rows:[{ccode:긴,qn:'1',qd:'1'}]})]},M3=E.만들기(D3);
A.deepEqual([M3.item[0].c,M3.item[0].k,M3.item[0].막,M3.item[0].rows[0]['영림원 품번'],M3.item[1].rows[0]['영림원 품번']],[짧,'c:'+긴,'',긴,'']);
A.deepEqual([M3.bom[0].rows[0]['생산품목코드'],M3.bom[1].rows[0]['소모품목코드'],M3.bom[1].막],[짧,짧,'']);A.deepEqual(M3.새짝,[[긴,짧,'문']]);
A.ok(E.목록읽기(T.item,[['품목코드','품목명'],[짧,'문']],M3.item).ent['c:'+긴]);
var LB=E.목록읽기(T.bom,[['생산품목코드','생산수량','소모품목코드','소모수량'],[짧,'1','W','1'],['W','1',짧,'1']],M3.bom).ent;LB['c:'+긴].m=LB['c:W'].m='1';A.deepEqual(M3.bom.map(function(z){return E.견줌(T.bom,z,LB).s;}),['완료','완료']);
/* 남긴 짝은 나중 품목이 겹쳐도 그대로, 나중 것이 막힘 · 안 남긴 채 겹치면 긴 것이 막힘 */
var j=E.이음더('',M3.새짝),I=E.이음([{t:'link',j:j}]).m;D3.materials.push(재(짧));
var M4=E.만들기(D3,null,I);A.equal(M4.item[0].c,짧);A.ok(M4.item[2].막);A.equal(M4.새짝.length,0);
var M5=E.만들기(D3);A.ok(M5.item[0].막&&!M5.item[2].막);A.equal(M5.item[0].c,긴);A.ok(M5.bom[0].막&&M5.bom[1].막);
var M6=E.만들기({materials:[재('BA-800_O_aw-do-Lwt_ed'),재(긴)]});A.ok(M6.item[0].막&&M6.item[1].막);A.equal(M6.새짝.length,0);
A.ok(E.만들기({materials:[재('가나다라마바사아자차카타파하가나다라마바사')]}).item[0].막);
A.equal(E.이음더(j,[[긴,'다른것','문'],['또다른',짧,'문']]),null);
console.log('통과');
