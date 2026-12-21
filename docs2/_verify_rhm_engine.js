// 核验:服务端-机器人与开源硬件创客学习引擎-详细设计.md (批次七十七)
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '服务端-机器人与开源硬件创客学习引擎-详细设计.md');
const buf = fs.readFileSync(file);
const text = buf.toString('utf8');

let fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -- ' + detail : ''}`);
  if (!ok) fail++;
};

// 1. UTF-8 无 BOM
check('UTF-8 无 BOM', !(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF));

// 2. CommonMark 围栏配对(col-0 严格状态机)
const lines = text.split(/\r?\n/);
let inFence = false, fenceCount = 0, openLine = 0;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(`{3,}|~{3,})(.*)$/);
  if (!m) continue;
  if (!inFence) { inFence = true; openLine = i + 1; fenceCount++; }
  else if (m[1][0] === '`' && m[1].length >= 3 && m[2].trim() === '') { inFence = false; fenceCount++; }
}
check('围栏配对 BALANCED', !inFence && fenceCount % 2 === 0, `fence=${fenceCount}${inFence ? ' unclosed@L' + openLine : ''}`);

// 3. 零 TODO 占位
const todos = lines.filter(l => /\bTODO\b|\bFIXME\b|UnimplementedError|待补充|待完善/.test(l));
check('零 TODO 占位', todos.length === 0, todos.slice(0, 3).join(' | '));

// 4. 456xx 错误码全库兄弟文档零占用(排除 README、自身;45600/45620/45632/45678/45680 等仅出现在 JSON 指标数值)
const siblings = fs.readdirSync(__dirname).filter(f => f.endsWith('.md') && !['README.md', path.basename(file)].includes(f));
const collisions = [];
for (const f of siblings) {
  const lines = fs.readFileSync(path.join(__dirname, f), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    // 剔除 JSON 指标计数/金额等数值字段(如 "calls": 45620, "original_price_cents": 45600)
    const stripped = line.replace(/"\w+":\s*456\d{2}\b/g, '"metric":0');
    const hits = (stripped.match(/\b456\d{2}\b/g) || []).filter(c => (c >= '45601' && c <= '45631') || c === '45699');
    if (hits.length) collisions.push(`${f}:${[...new Set(hits)].join(',')}`);
  }
}
check('45601-45631/45699 兄弟文档零错误码占用', collisions.length === 0, collisions.slice(0, 3).join(' | '));

// 5. 必备章节(§1-§18)
for (let i = 1; i <= 18; i++) {
  check(`章节 §${i}`, new RegExp(`^## ${i}\\. `, 'm').test(text));
}

// 6. DDL 表数量 = 13
const tables = [...text.matchAll(/CREATE TABLE (rhm_\w+)/g)].map(m => m[1]);
check('DDL 表数量 = 13', tables.length === 13, tables.join(','));

// 7. 错误码 45601-45631 + 45699 共 32 项
const missingCodes = [];
for (let c = 45601; c <= 45631; c++) if (!text.includes(`| ${c} |`)) missingCodes.push(c);
if (!text.includes('| 45699 |')) missingCodes.push(45699);
check('错误码表 32 项完整', missingCodes.length === 0, missingCodes.join(','));

// 8. 200 语义帧 9 项
const semantic200 = [45605, 45608, 45609, 45611, 45615, 45619, 45622, 45626, 45630];
check('200 语义帧 9 项完整', semantic200.every(c => text.includes(`| ${c} | RHM_`) && new RegExp(`\\| ${c} \\|[^\\n]*200 \\[语义\\]`).test(text)));

// 9. 接口编号 S1-S16 / P1-P4 / A1-A6 / g1-g3
for (const p of ['S', 'P', 'A']) {
  const max = p === 'S' ? 16 : p === 'P' ? 4 : 6;
  for (let i = 1; i <= max; i++) check(`接口 ${p}${i}`, new RegExp(`\\| ${p}${i} \\|`).test(text));
}
for (let i = 1; i <= 3; i++) check(`gRPC g${i}`, new RegExp(`\\| g${i} \\|`).test(text));

// 10. 守卫 G1-G12 / 合规 C1-C10 / 契约 R1-R12 / 降级 D1-D10 / 监控 M1-M10 / 对账 R1-R5
for (let i = 1; i <= 12; i++) check(`守卫 G${i}`, new RegExp(`\\bG${i}\\b`).test(text));
for (let i = 1; i <= 10; i++) check(`合规 C${i}`, new RegExp(`\\| C${i} \\|`).test(text));
for (let i = 1; i <= 12; i++) check(`契约 R${i}`, new RegExp(`\\| R${i} \\|`).test(text));
for (let i = 1; i <= 10; i++) check(`降级 D${i}`, new RegExp(`\\| D${i} \\|`).test(text));
for (let i = 1; i <= 10; i++) check(`监控 M${i}`, new RegExp(`\\| M${i} \\|`).test(text));
for (let i = 1; i <= 5; i++) check(`对账 R${i}`, new RegExp(`\\| R${i} \\|`).test(text));

// 11. 验收场景 AC01-AC16
for (let i = 1; i <= 16; i++) {
  const ac = `AC${String(i).padStart(2, '0')}`;
  check(`验收 ${ac}`, text.includes(`| ${ac} |`));
}

// 12. 关键枚举与红线
for (const kw of ['VIRTUAL_KIT_V1', 'MICROBIT_V2', 'EDU_BOARD_V1', 'VIRTUAL_SIM', 'HARDWARE_LAB', 'rhm.hardware_flash', 'RHM-BC v1', 'rhm:device:hb:{flashNo}', 'rhm:flash:tok:{flashNo}']) {
  check(`关键契约 ${kw}`, text.includes(kw));
}

console.log(`INFO  总行数: ${lines.length}`);
check('行数 >= 1400', lines.length >= 1400);

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
