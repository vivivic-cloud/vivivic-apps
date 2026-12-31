/* node 이카운트API.시험.mjs — 지어낸 자료로 보낼 것만 확인(통신 없음) */
import A from 'node:assert';
import {보낼것,고르기,줄결과} from './이카운트API.mjs';
const ok=o=>({status:'완료',...o}),긴='BA-800_O_aw-doL_wt_ed';
const D={vendors:[ok({name:'가나',bizno:'123-45-67890'}),ok({name:'새곳',bizno:'111-11-11111',rep:'홍'}),ok({name:'해외'})],processes:[ok({name:'엣지'})],
 items:[],materials:[ok({code:긴,name:'문',asset:'재공품',unit:'EA',small:'재공품'}),ok({code:'W',name:'판',asset:'원자재',unit:'EA가나다라마',small:''})],
 boms:[ok({pcode:긴,pname:'문',proc:'엣지',rows:[{ccode:'W',qn:'1',qd:'1'}]})],purprices:[ok({code:'W',vendor:'가나',price:1000,cur:'KRW'})]};
let o=보낼것(D,[]);A.equal(o.거래처.length,3);A.ok(o.거래처.every(x=>x.막.length));   /* 이카운트 목록 없이는 아무 거래처도 안 보냄 */
A.deepEqual(o.품목[0].막,['공정 코드 모름','품목그룹 코드 모름']);
const 문=(t,a)=>({t,목록at:'1',j:JSON.stringify(a)});
o=보낼것(D,[문('cust',[['c:1234567890',{c:'123-45-67890',v:{'거래처명':'(주)가나'},s:'목록'}]]),문('proc',[['n:엣지',{c:'02',s:'목록'}]]),문('grp',[['n:품목그룹3|재공품',{c:'G3',s:'목록'}]])]);
A.deepEqual(o.거래처.map(x=>[x.k,x.막.length]),[['c:1111111111',0],['n:해외',1]]);A.deepEqual(o.거래처[0].몸,{BUSINESS_NO:'1111111111',CUST_NAME:'새곳',BOSS_NAME:'홍'});
A.deepEqual(o.품목[0],{k:'c:'+긴,몸:{PROD_CD:'BA-800_O_aw-doLwt_ed',PROD_DES:'문',UNIT:'EA',PROD_TYPE:'2',WH_CD:'02',CLASS_CD3:'G3'},막:[]});
A.equal(o.품목[1].몸.CUST,'123-45-67890');A.equal(o.품목[1].몸.IN_PRICE,'1000');A.deepEqual(o.품목[1].막,['UNIT 6자 넘음']);
A.equal(고르기(o.거래처,'BUSINESS_NO','1111111111')[0].CUST_NAME,'새곳');A.throws(()=>고르기(o.품목,'PROD_CD','W'),/못 보냄/);A.throws(()=>고르기(o.거래처,'BUSINESS_NO','없음'),/0건/);
A.equal(고르기(o.거래처,'BUSINESS_NO','전부').length,1);A.equal(고르기(o.거래처,'BUSINESS_NO','전부',{1111111111:{결과:'답 못 받음'}}).length,0);A.throws(()=>고르기(o.거래처,'BUSINESS_NO','1111111111',{1111111111:{결과:'등록됨'}}),/이미/);
A.deepEqual(줄결과({Status:'200',Error:null,Data:{SuccessCnt:1,ResultDetails:'[{"IsSuccess":true,"TotalError":"a"},{"IsSuccess":false,"TotalError":"b"}]'}},2),[{됨:true,글:'a'},{됨:false,글:'b'}]);
A.equal(줄결과({Status:'200',Data:{SuccessCnt:1,ResultDetails:[{IsSuccess:true}]}},2),null);A.equal(줄결과({Status:'500',Data:null},1),null);
o=보낼것(D,[문('cust',[['c:999',{c:'999',v:{'거래처명':'(주) 새곳'},s:'목록'}]])]);A.deepEqual(o.거래처.find(x=>x.몸.CUST_NAME==='새곳').막,['이름 같은 거래처가 다른 코드로 있음']);
console.log('통과');
