// node tools/보드자재시험.mjs — 단품자동.js 보드자재(합판코드 고르기에 더 나오는 등록완료 자재) 규칙 확인(자료 없이)
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
const ctx = { window:{}, document:{ getElementById: () => 1 } }; vm.runInNewContext(fs.readFileSync(new URL('../단품자동.js', import.meta.url), 'utf8'), ctx);
const 봄 = (code, name, big, sm = '') => ctx.window.단품자동.보드자재({ code, name, big, sm });
for(const x of [['PB18T_201', 'PB18T(E0) 201/양', 'pb'], ['md-2.7LPM-giv', 'E0 LMD2.7T(G아이보리)양무', 'md'], ['MDF3T_S808', 'MDF3T(E0) S808/양', '구매'], ['pb-15-or-aco', '아카시트(아카4 0.15)(P15(E0))', 'pb'],
  ['hjma-ct-15', '쫄대 재단(P15(E0))', '현진가공', '현진가공_재단_15쫄대'], ['md-6-gal4*8-su', '', '공통부속'], ['x-1', '백색 pb 18T', '기타'], ['x-2', 'Mdf 3T', '기타'], ['x-3', '백색코(M2.7(E0))', '기타'], ['x-4', '자작 합판', '기타']]) assert(봄(...x), x[0]);
for(const x of [['PbW82-doR_br', '', '재공품'], ['M600-b_wt-tp_wt_c', '', '재공품'], ['ed_mt_0119', 'S-HL001 메탈 ABS 1.0*19', 'ed'], ['tr_1*18_wo', '수입1T*18mm용 화이트오크', 'ed'], ['sh_mk_017', '밀크 0.17', '시트지'],
  ['hjma-ed-15', '엣지비(P15(E0))', '현진가공', '현진가공_엣지_sp'], ['x-5', 'PB용 엣지', '기타'], ['x-6', '경첩 MDX', '기타']]) assert(!봄(...x), x[0]);
console.log('통과');
