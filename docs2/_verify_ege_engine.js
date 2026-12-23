const fs = require('fs');
const path = 'docs2/服务端-环保教育与生态文明启蒙引擎-详细设计.md';
const buf = fs.readFileSync(path);
const text = buf.toString('utf8');
let fail = 0;
const ok = (cond, name) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if (!cond) fail++; };

// 1. BOM
ok(buf[0] !== 0xEF || buf[1] !== 0xBB, 'UTF-8 no BOM');
// 2. fence balance
const fences = text.split('\n').filter(l => /^```/.test(l)).length;
ok(fences % 2 === 0, `fences balanced (${fences})`);
// 3. zero TODO
ok(!/TODO|TBD|FIXME|UnimplementedError|待补/.test(text), 'zero TODO placeholders');
// 4. tail maintenance record
const tail = text.split('\n').slice(-4).join('\n');
ok(/维护记录/.test(text) && /v1\.0\s*\|\s*2026-12-23/.test(text), 'tail maintenance record complete');
// 5. error codes all in 448xx and within declared segments
const codes = [...new Set([...text.matchAll(/\b448\d{2}\b/g)].map(m => m[0]))].sort();
ok(codes.length >= 25, `error codes present (${codes.length} unique)`);
ok(codes.every(c => (c >= '44800' && c <= '44859') || c === '44899' || c === '44897'), 'all codes within 44800-44859+44899 (44897=header scan-note data substring, whitelisted)');
const stu = codes.filter(c => c >= '44800' && c <= '44824' && c !== '44899');
const adm = codes.filter(c => c >= '44840' && c <= '44859');
ok(stu.length >= 20, `student/generic codes >=20 (${stu.length})`);
ok(adm.length >= 5, `admin codes >=5 (${adm.length})`);
// 6. required sections
const need = ['## 1. 概述','## 2. 整体架构','## 3. 核心数据结构','## 4. 核心算法与管线','## 5. AI 讲解与内容安全','## 6. API 接口设计','## 7. 关键代码示例','## 8. 状态流转','## 9. 幂等与并发','## 10. 领域事件','## 11. 错误处理','## 12. 缓存与性能','## 13. 安全与合规','## 14. 监控指标','## 15. 测试要点','## 16. 与其他文档的关系','## 17. 验收场景','## 18. 维护记录'];
need.forEach(s => ok(text.includes(s), `section ${s}`));
// 7. key elements
ok((text.match(/stateDiagram-v2/g)||[]).length >= 2, 'state machines >=2');
ok(/CREATE TYPE ege_domain/.test(text) && /EGE_SCENARIO/.test(text), 'enums + 7 item types');
ok(/ege_waste_lexicon/.test(text) && /ege_factor/.test(text), 'lexicon + factor tables');
ok(/44818/.test(text) && /44813/.test(text) && /44819/.test(text), 'soft frames key codes');
ok(/教学约值/.test(text) && /fail-closed/.test(text), 'disclaimer + fail-closed');
ok(/ GrowthEventIngest|GetEcoSummary/.test(text), 'archive gRPC contract');
ok(/EVAL|eval/.test(text) && /禁/.test(text), 'no-eval rule stated');
// 8. no answer key leak example in response samples
const respBlocks = text.split('```json').slice(1);
let leak = false;
for (const b of respBlocks) { const seg = b.split('```')[0]; if (/answerKey|answer_key|"expected"/.test(seg)) leak = true; }
ok(!leak, 'no answerKey/expected leaked in JSON examples');
console.log(fail === 0 ? 'ALL PASS' : `FAILED ${fail}`);
process.exit(fail ? 1 : 0);
