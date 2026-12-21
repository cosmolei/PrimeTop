// 核验:端到端流程设计-谜语灯谜完整链路-详细设计.md
// 检查项:围栏配对(含 mermaid 计数)/ UTF-8 无 BOM / 零 TODO / 关键章节与错误码一致性
const fs = require('fs');
const path = require('path');
const f = path.join(__dirname, '端到端流程设计-谜语灯谜完整链路-详细设计.md');
const buf = fs.readFileSync(f);
const s = buf.toString('utf8');

let fail = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) fail++; };

// 1. BOM
ok(buf[0] !== 0xEF || buf[1] !== 0xBB || buf[2] !== 0xBF, 'UTF-8 无 BOM');

// 2. 围栏配对
const lines = s.split(/\r?\n/);
let fenceCount = 0, mermaidCount = 0, openFence = false, openLine = 0;
lines.forEach((l, i) => {
  if (/^```/.test(l)) {
    fenceCount++;
    if (!openFence) {
      openFence = true; openLine = i + 1;
      if (/^```mermaid/.test(l)) mermaidCount++;
    } else { openFence = false; }
  }
});
ok(fenceCount % 2 === 0, `CommonMark 围栏 ${fenceCount}/${fenceCount} BALANCED`);
ok(!openFence, `无未闭合围栏(最后开置于 L${openLine})`);
console.log(`INFO 围栏总数=${fenceCount} mermaid=${mermaidCount}`);

// 3. 零 TODO
ok(!/TODO|FIXME|XXX占位|待补/.test(s), '零 TODO/FIXME');

// 4. 关键章节
['## 3. 跨端契约冻结裁决（F1-F6 闭环）','## 8. 场景五：字谜工坊拆解树链路','## 9. 场景六：节日灯会点灯链路',
 '## 13.3 全局竞态裁决索引','## 14.3 服务端 26 项在用错误码','## 17. 验收场景清单','## 19. 维护记录'
].forEach(h => ok(s.includes(h), `章节存在: ${h.slice(0, 30)}`));

// 5. 错误码覆盖(服务端 26 项在用码)
const codes = ['49100','49101','49102','49103','49104','49105','49106','49107','49108','49109','49110',
  '49111','49112','49113','49114','49115','49116','49117','49118','49119','49120','49130','49131','49140','49150','49199'];
codes.forEach(c => ok(s.includes(c), `错误码 ${c} 在速查表`));
// 禁止新增数字码(49121-49129 段应为零)
ok(!/4912[1-9]/.test(s), '无新增 49121-49129 段错误码');
ok(!/4914[1-9]/.test(s) && !/491[5-8]\d/.test(s.replace(/49150/g,'')), '无新增 49141-49149/49151-49198 段错误码');

// 6. F1-F6 闭环
['F1','F2','F3','F4','F5','F6'].forEach(x => ok(s.includes(`### 3.` ) && s.includes(x + '：'), `冻结项 ${x}`));

// 7. 竞态索引
ok(/E2E-Race-01/.test(s) && /E2E-Race-14/.test(s), '竞态索引 E2E-Race-01~14');

// 8. RDEC 映射引用
ok(/RDEC-001/.test(s) && /RDEC-026/.test(s), 'RDEC 符号码映射引用');

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
