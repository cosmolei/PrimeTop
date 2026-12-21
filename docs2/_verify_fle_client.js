// 核验脚本:严格 CommonMark 围栏状态机 + UTF-8 BOM + TODO 占位 + 错误码映射完整性
// 用法: node _verify_fle_client.js
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '客户端-少儿财商启蒙与理财素养训练页面架构与交互设计-详细设计.md');
const buf = fs.readFileSync(file);
const text = buf.toString('utf8');

let fail = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + '  ' + msg); if (!cond) fail++; };

// 1. BOM 检查
ok(buf[0] !== 0xEF || buf[1] !== 0xBB || buf[2] !== 0xBF, 'UTF-8 无 BOM');

// 2. 严格围栏状态机(闭合规则:同字符 + 长度>=开头 + 仅尾随空白)
const lines = text.split(/\r?\n/);
let inFence = false, fenceChar = '', fenceLen = 0, opened = 0, closed = 0;
for (const ln of lines) {
  if (!inFence) {
    const m = ln.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (m) { inFence = true; fenceChar = m[1][0]; fenceLen = m[1].length; opened++; }
  } else {
    const re = new RegExp('^ {0,3}' + (fenceChar === '`' ? '`' : '~') + '{' + fenceLen + ',}\\s*$');
    if (re.test(ln)) { inFence = false; closed++; }
  }
}
ok(opened === closed && !inFence, `围栏 BALANCED(开 ${opened}/闭 ${closed},EOF 未闭合=${inFence})`);

// 3. TODO/占位检查
const todoHits = lines.filter((l) => /TODO|FIXME|待补|待填|占位符|UnimplementedError|此处略/.test(l) && !/零遗留占位/.test(l));
ok(todoHits.length === 0, `零 TODO 占位(${todoHits.length} 处)`);

// 4. 错误码映射完整性:服务端 49900-49929 全出现
const serverCodes = [...Array(30).keys()].map(i => String(49900 + i));
const missing = serverCodes.filter(c => !text.includes(c));
ok(missing.length === 0, `服务端在用码 49900-49929 全覆盖(缺:${missing.join(',') || '无'})`);

// 5. FLC 符号码连续 001~030 + 500
const flc = new Set([...text.matchAll(/FLC-(\d{3})/g)].map(m => m[1]));
const expectFlc = [...Array(30).keys()].map(i => String(i + 1).padStart(3, '0'));
const missF = expectFlc.filter(a => !flc.has(a));
ok(missF.length === 0 && flc.has('500'), `FLC-001~030+500 全覆盖(缺:${missF.join(',') || '无'},500=${flc.has('500')})`);

// 6. 章节完整性
const sections = ['## 1. 概述','## 2. 信息架构','## 3. 数据模型','## 4. 页面详细设计','## 5. 分龄','## 6. 状态机','## 7. 关键代码','## 8. 错误处理','## 9. 合规','## 10. 埋点','## 11. 性能','## 12. 契约','## 13. 验收','## 14. 关联文档','## 15. 维护记录'];
const missS = sections.filter(s => !text.includes(s));
ok(missS.length === 0, `15 章完整(缺:${missS.join(',') || '无'})`);

// 7. 200 语义帧断言(11 项)
for (const c of ['49905','49906','49907','49912','49913','49915','49917','49921','49925','49926','49928']) {
  ok(text.includes(c), `200 语义帧 ${c} 存在`);
}

// 8. 守卫/降级/合规/验收存在性
ok(new Set(text.match(/UI-G\d+/g)).size >= 12, '守卫 UI-G1~G12');
ok(new Set(text.match(/D\d+/g)).size >= 10, '降级 D1~D10');
ok(new Set(text.match(/AC\d+/g)).size >= 18, '验收 AC01~AC18');
ok(new Set(text.match(/R\d+/g)).size >= 12, '契约 R1~R12');

// 9. 禁词自查:零本地判分赋值(粗查 isCorrect/score 赋值)
const badAssign = lines.filter(l => /isCorrect\s*=|score\s*=/.test(l) && !/lastResult|result|服务端|CI 禁词|渲染|authority|来自/.test(l));
ok(badAssign.length === 0, `零本地判分赋值(${badAssign.length} 处)`);

// 10. 答案键零驻留:禁词模型字段不得出现在 Dart 模型区(粗查全文档)
for (const w of ['answerKey','redFlagKeys','expectedAmount','calcSpec','budgetSpec']) {
  const hits = lines.filter(l => l.includes(w) && !/禁|CI|扫描|零出现|不下发/.test(l));
  ok(hits.length === 0, `禁词 ${w} 零出现(${hits.length} 处)`);
}

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
