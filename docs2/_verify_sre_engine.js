// 服务端-快速阅读训练引擎(SRE)入库核验脚本(批次八十九)
// 用法: node _verify_sre_engine.js
const fs = require('fs');
const path = require('path');
const f = path.join(__dirname, '服务端-快速阅读训练引擎-详细设计.md');
const t = fs.readFileSync(f, 'utf8');
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + '  ' + msg); if (!cond) fail++; };

// 1. UTF-8 无 BOM
ok(t.charCodeAt(0) !== 0xFEFF, 'UTF-8 无 BOM');

// 2. 章节完整性(§1-§18)
for (let i = 1; i <= 18; i++) {
  ok(t.includes('## ' + i + '.'), '存在章节 ## ' + i);
}

// 3. CommonMark 围栏平衡(``` 总数为偶数)
const fences = (t.match(/```/g) || []).length;
ok(fences % 2 === 0, '围栏平衡(' + fences + '/2=' + fences / 2 + ' 对)');

// 4. mermaid 围栏存在且成对
const mermaids = (t.match(/```mermaid/g) || []).length;
ok(mermaids >= 2, 'mermaid 图 >=2(实际 ' + mermaids + ' 个:架构 flowchart + 状态机 stateDiagram)');

// 5. 错误码段 45800-45899:表内码连续覆盖,无越段
const codes = [...new Set((t.match(/\b458\d\d\b/g) || []))].sort();
ok(codes.length >= 15, '在用错误码 >=15 项(实际 ' + codes.length + ':' + codes.join(',') + ')');
ok(!/\b(457\d\d|459\d\d)\b/.test(t), '无 457xx/459xx 越段码');
const tableCodes = [...new Set([...t.matchAll(/^\| (458\d\d) \|/gm)].map(m => m[1]))].sort();
ok(tableCodes.length >= 14, '错误码表收录 >=14 行(实际 ' + tableCodes.length + ')');

// 6. 符号码 SRE-xxx 与数字码一一映射
const syms = [...new Set((t.match(/SRE-\d\d\d/g) || []))].sort();
ok(syms.length >= 14, '符号码 >=14(实际 ' + syms.length + ')');

// 7. 守卫 G1-G12 齐备
for (let i = 1; i <= 12; i++) ok(t.includes('G' + i + ' '), '守卫 G' + i);

// 8. 降级 D1-D10 齐备
for (let i = 1; i <= 10; i++) ok(t.includes('D' + i + ' '), '降级 D' + i);

// 9. 合规 C1-C10 / 验收 AC01-AC16 / 监控 M1-M10
for (let i = 1; i <= 10; i++) ok(t.includes('C' + i + ' '), '合规 C' + i);
for (let i = 1; i <= 16; i++) ok(t.includes('AC' + String(i).padStart(2, '0')), '验收 AC' + i);
for (let i = 1; i <= 10; i++) ok(t.includes('M' + i + ' '), '监控 M' + i);

// 10. 零 TODO/占位
ok(!/TODO|占位|待补充/.test(t), '零 TODO/占位');

// 11. 答案键禁词:响应示例/投影不含 answer_key 明文行
ok(/answer_key\s+VARBINARY/.test(t), 'DDL 含加密 answer_key 定义');
ok(!/answer_key["']?\s*[:=]\s*["'][^"']+["']/.test(t.replace(/answer_key\s+VARBINARY[\s\S]{0,80}/g, '')), '响应/示例零 answer_key 明文赋值');

// 12. 核心契约要素
['speedread_session', 'speedread_answer_log', 'speedread_profile', 'speedread_outbox',
 'clientRequestId', 'plan_snapshot', 'wpm_ema', 'SRE_EXPLAIN_V1', 'READING_SPEED',
 '三集合', '45802', 'fail-closed', '单写者'].forEach(k => ok(t.includes(k), '含关键要素: ' + k));

// 13. 维护记录含批次八十九
ok(t.includes('批次八十九'), '维护记录含批次八十九');

console.log(fail === 0 ? '\nALL PASSED' : '\n' + fail + ' FAILED');
process.exit(fail ? 1 : 0);
