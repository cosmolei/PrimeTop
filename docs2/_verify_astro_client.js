// 核验脚本:严格 CommonMark 围栏状态机 + UTF-8 BOM + TODO 占位 + 错误码映射完整性
// 用法: node _verify_astro_client.js
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '客户端-天文启蒙与星空观测学习页面架构与交互设计-详细设计.md');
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

// 3. TODO/占位检查(排除代码中合法子串如 mapToDouble/)
const todoHits = lines.filter((l, i) => /TODO|FIXME|待补|待填|占位符|UnimplementedError|此处略/.test(l) && !/mapToDouble|占位图文案|零遗留占位/.test(l));
ok(todoHits.length === 0, `零 TODO 占位(${todoHits.length} 处)`);

// 4. 错误码映射完整性:服务端 489 在用码(除 48904/48916/48921/48928)全出现
const serverCodes = ['48900','48901','48902','48903','48905','48906','48907','48908','48909','48910','48911','48912','48913','48914','48915','48917','48918','48919','48920','48922','48923','48924','48925','48926','48927','48929','48930'];
const missing = serverCodes.filter(c => !text.includes(c));
ok(missing.length === 0, `服务端在用码全覆盖(缺:${missing.join(',') || '无'})`);

// 5. ASTC 符号码连续 001~027 + 500
const astc = new Set([...text.matchAll(/ASTC-(\d{3})/g)].map(m => m[1]));
const expectAstc = [...Array(27).keys()].map(i => String(i + 1).padStart(3, '0'));
const missA = expectAstc.filter(a => !astc.has(a));
ok(missA.length === 0 && astc.has('500'), `ASTC-001~027+500 全覆盖(缺:${missA.join(',') || '无'},500=${astc.has('500')})`);

// 6. 章节完整性
const sections = ['## 1. 概述','## 2. 信息架构','## 3. 数据模型','## 4. 页面详细设计','## 5. 分龄','## 6. 状态机','## 7. 关键代码','## 8. 错误处理','## 9. 合规','## 10. 埋点','## 11. 性能','## 12. 契约','## 13. 验收','## 14. 关联文档','## 15. 维护记录'];
const missS = sections.filter(s => !text.includes(s));
ok(missS.length === 0, `15 章完整(缺:${missS.join(',') || '无'})`);

// 7. 200 语义帧断言
for (const c of ['48905','48912','48914','48918','48922','48925','48926','48929']) {
  ok(text.includes(c + ''), `200 语义帧 ${c} 存在`);
}

// 8. 守卫/降级/合规/验收计数
ok((text.match(/UI-G\d+/g) || new Set()).length >= 12 || new Set(text.match(/UI-G\d+/g)).size >= 12, '守卫 UI-G1~G12');
ok(new Set(text.match(/ASTC-0\d\d/g)).size === 27, '映射表 27 行');

// 9. 禁词自查:客户端判题禁词不得出现在 dart 代码语义中(粗查 isCorrect 赋值)
const badAssign = lines.filter(l => /isCorrect\s*=|scoreRatio\s*=/.test(l) && !/lastResult|AnswerResult|server|CI 禁词扫描/.test(l));
ok(badAssign.length === 0, `零本地判分赋值(${badAssign.length} 处)`);

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
