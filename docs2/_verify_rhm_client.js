'use strict';
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const clientFile = path.join(dir, '客户端-机器人与开源硬件创客学习页面架构与交互设计-详细设计.md');
const serverFile = path.join(dir, '服务端-机器人与开源硬件创客学习引擎-详细设计.md');

const errors = [];
const notes = [];

// 1. UTF-8 无 BOM 与可解码性
const raw = fs.readFileSync(clientFile);
if (raw.length >= 3 && raw[0] === 0xEF && raw[1] === 0xBB && raw[2] === 0xBF) {
  errors.push('文件包含 UTF-8 BOM');
}
let text;
try {
  text = new TextDecoder('utf-8', { fatal: true }).decode(raw);
} catch (e) {
  errors.push('非法 UTF-8 编码: ' + e.message);
  process.exit(1);
}
const lines = text.split(/\r?\n/);
const lineCount = lines.length;

// 2. CommonMark 严格围栏状态机（仅识别行首 ```）
let inFence = false;
let openLine = 0;
let fenceMarkers = 0;
const fenceLangs = {};
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^```([A-Za-z0-9_-]*)\s*$/);
  if (!m) continue;
  fenceMarkers++;
  if (!inFence) {
    inFence = true;
    openLine = i + 1;
    const lang = m[1] || '(none)';
    fenceLangs[lang] = (fenceLangs[lang] || 0) + 1;
  } else {
    inFence = false;
  }
}
if (inFence) errors.push(`代码围栏未闭合，起始于第 ${openLine} 行`);

// 3. 零占位符
const forbidden = [/\bTODO\b/i, /\bFIXME\b/i, /\bTBD\b/i, /待补充/, /待完善/, /UnimplementedError/, /throw\s+new\s+Error\(['"]not implemented/i];
for (const re of forbidden) {
  for (let i = 0; i < lines.length; i++) {
    if (re.test(lines[i])) errors.push(`第 ${i + 1} 行存在占位符: ${re}`);
  }
}

// 4. 章节骨架 §1～§14
for (let n = 1; n <= 14; n++) {
  if (!new RegExp(`^## ${n}\\. `, 'm').test(text)) errors.push(`缺少一级章节 ## ${n}.`);
}

// 5. 服务端错误码 45601..45631 + 45699 全量覆盖与符号码映射
const expectedServerCodes = [];
for (let c = 45601; c <= 45631; c++) expectedServerCodes.push(c);
expectedServerCodes.push(45699);
for (let i = 0; i < expectedServerCodes.length; i++) {
  const code = expectedServerCodes[i];
  const sym = i < 31 ? `RHMC-${String(i + 1).padStart(3, '0')}` : 'RHMC-032';
  const rowRe = new RegExp(`\\|\\s*${code}\\s*\\|[^\\n]*\\|\\s*\`${sym}\`\\s*\\|`);
  if (!rowRe.test(text)) errors.push(`错误码映射缺失或不匹配: ${code} -> ${sym}`);
  if (!text.includes(`\`${sym}\``)) errors.push(`缺少客户端符号码 ${sym}`);
}
if (!text.includes('`RHMC-500`')) errors.push('缺少 RHMC-500 传输/桥异常符号码');

// 9 项 HTTP 200 语义帧核验
const semantic200 = [45605, 45608, 45609, 45611, 45615, 45619, 45622, 45626, 45630];
for (const code of semantic200) {
  if (!new RegExp(`\\|\\s*${code}\\s*\\|[^\\n]*200 \\[语义\\]`).test(text)) {
    errors.push(`${code} 未标注为 200 [语义]`);
  }
}

// 客户端文档自身 456xx 扫描：不得越出 45601..45631 / 45699
const all456 = [...new Set([...text.matchAll(/\b456\d{2}\b/g)].map(m => Number(m[0])))].filter(c => c !== 45600); // 45600 仅出现于段头范围说明，引擎主动避让
const invalid456 = all456.filter(c => !expectedServerCodes.includes(c));
if (invalid456.length) errors.push('客户端文档出现未授权 456xx 码: ' + invalid456.join(','));

// 跨服务端文档比对：456xx 集合必须一致
if (fs.existsSync(serverFile)) {
  const serverText = fs.readFileSync(serverFile, 'utf8');
  const server456 = [...new Set([...serverText.matchAll(/\b456\d{2}\b/g)].map(m => Number(m[0])))].filter(c => c !== 45600);
  const missingFromClient = server456.filter(c => !all456.includes(c));
  if (missingFromClient.length) errors.push('客户端遗漏服务端已定义错误码: ' + missingFromClient.join(','));
}

// 其他 5 位数字语义排查（排除 456xx）
const other5 = [...new Set([...text.matchAll(/\b\d{5}\b/g)].map(m => m[0]))]
  .filter(s => !/^456\d{2}$/.test(s));
notes.push('非 456xx 五位数字（物理常量/全局参数与鉴权码）: ' + other5.join(', '));
for (const n of other5) {
  if (!['10000', '31416', '65000', '40001', '40101'].includes(n)) {
    notes.push(`请人工复核五位数字 ${n} 是否为非错误码数值`);
  }
}

// 6. 结构化清单完整性
const groups = [
  ['UI-G', 1, 12, n => `UI-G${n}`],
  ['D', 1, 10, n => `D${n}`],
  ['C', 1, 10, n => `C${n}`],
  ['R', 1, 12, n => `R${n}`],
  ['F', 1, 8, n => `F${n}`],
  ['AC', 1, 18, n => `AC${String(n).padStart(2, '0')}`],
  ['T', 1, 10, n => `T${n}`],
];
for (const [name, from, to, fmt] of groups) {
  for (let n = from; n <= to; n++) {
    const id = fmt(n);
    if (!text.includes(id)) errors.push(`结构清单缺失: ${name} -> ${id}`);
  }
}

// 7. 路由与接口路径对齐
const routes = [
  '/robotics', '/robotics/courses', '/robotics/courses/:courseNo',
  '/robotics/session/:sessionNo', '/robotics/hardware/:sessionNo',
  '/robotics/result/:sessionNo', '/robotics/profile', '/robotics/reviews',
  '/robotics/projects', '/parent/robotics',
];
for (const r of routes) if (!text.includes(r)) errors.push('缺少路由: ' + r);

const endpoints = [
  'GET /home', 'GET /courses', 'POST /sessions', 'GET /sessions/{sessionNo}',
  'PUT /sessions/{sessionNo}/program', 'POST /sessions/{sessionNo}/simulations',
  'GET /sessions/{sessionNo}/runs/{runNo}', 'POST /sessions/{sessionNo}/finish',
  'POST /sessions/{sessionNo}/hardware/authorize',
  'POST /sessions/{sessionNo}/hardware/flash-jobs/{flashNo}/token',
  'POST /hardware/flash-jobs/{flashNo}/heartbeat',
  'POST /hardware/flash-jobs/{flashNo}/emergency-stop',
  'GET /sessions/{sessionNo}/coach', 'POST /projects', 'GET /profile', 'GET /reviews/due',
  'GET /overview', 'GET /hardware-grants', 'POST /hardware-grants/revoke', 'GET /projects',
];
for (const ep of endpoints) {
  if (!text.includes(ep)) errors.push('缺少接口路径: ' + ep);
}

// 8. 前向引用一致性检查
if (/保活，见 R5/.test(text)) errors.push('后台 BLE 保活应引用 F5 而非 R5');

const summary = {
  file: path.basename(clientFile),
  bytes: raw.length,
  lines: lineCount,
  utf8NoBom: true,
  fenceMarkers,
  fenceBalanced: !inFence,
  fencePairs: fenceMarkers / 2,
  fenceLangs,
  serverCodesMapped: expectedServerCodes.length,
  semantic200Count: semantic200.length,
  status: errors.length ? 'FAILED' : 'PASSED',
  notes,
};
console.log(JSON.stringify(summary, null, 2));
if (errors.length) {
  console.error('\nERRORS:\n' + errors.map(e => ' - ' + e).join('\n'));
  process.exit(1);
}
