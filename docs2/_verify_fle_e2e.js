// 批次八十七:端到端流程设计-少儿财商启蒙完整链路 入库核验
const fs = require('fs');
const path = 'docs2/端到端流程设计-少儿财商启蒙完整链路-详细设计.md';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + m); if (!c) fail++; };

if (!fs.existsSync(path)) { console.log('FAIL file missing'); process.exit(1); }
const buf = fs.readFileSync(path);
const txt = buf.toString('utf8');
ok(buf[0] !== 0xEF || buf[1] !== 0xBB, 'UTF-8 无 BOM');
const lines = txt.split(/\r?\n/);
console.log('lines=' + lines.length);

// 围栏配对
const fenceCount = (txt.match(/```/g) || []).length;
ok(fenceCount % 2 === 0, `CommonMark 围栏 ${fenceCount / 2}/${fenceCount / 2} BALANCED`);
const mermaids = (txt.match(/```mermaid/g) || []).length;
console.log('mermaid blocks=' + mermaids);

// 零 TODO / 占位
ok(!/TODO|UnimplementedError/.test(txt), '零 TODO/UnimplementedError');

// 错误码全覆盖 49900-49929
for (let c = 49900; c <= 49929; c++) {
  ok(txt.includes(String(c)), `错误码 ${c} 出现`);
}
// FLC 映射 001-030 + 500
for (let i = 1; i <= 30; i++) {
  ok(txt.includes('FLC-' + String(i).padStart(3, '0')), `FLC-${String(i).padStart(3, '0')} 出现`);
}
ok(txt.includes('FLC-500'), 'FLC-500 出现');
ok(!/4993\d/.test(txt), '零新增 4993x 数字码');

// 结构完整性
const need = ['E2E-AC20', 'E2E-Race-14', 'R12', 'F6', 'S-D10', 'UI-D10', 'E1', 'E12', 'fle.goal.confirm', 'fle.ledger.void', 'fle.goal.match', 'FleClockSync', 'serverOffsetMs', 'drawn:true', 'staticExplain', 'uk_goal_date', 'SETNX'];
for (const n of need) ok(txt.includes(n), `包含 ${n}`);

process.exit(fail ? 1 : 0);
