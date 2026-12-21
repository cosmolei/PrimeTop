'use strict';
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const e2eFile = path.join(dir, '端到端流程设计-机器人与开源硬件创客完整链路-详细设计.md');
const serverFile = path.join(dir, '服务端-机器人与开源硬件创客学习引擎-详细设计.md');
const clientFile = path.join(dir, '客户端-机器人与开源硬件创客学习页面架构与交互设计-详细设计.md');

const errors = [];
const notes = [];

// 1. UTF-8 无 BOM 与严格解码
const raw = fs.readFileSync(e2eFile);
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

// 2. CommonMark 严格围栏状态机
let inFence = false;
let ch = '';
let fenceLen = 0;
let openLine = 0;
let blocks = 0;
const fenceLangs = {};
const mermaidBlocks = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!inFence) {
    const m = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (m) {
      inFence = true;
      ch = m[1][0];
      fenceLen = m[1].length;
      openLine = i + 1;
      const lang = m[2].trim() || '(none)';
      fenceLangs[lang] = (fenceLangs[lang] || 0) + 1;
      if (lang === 'mermaid') mermaidBlocks.push({ start: i + 1, end: -1 });
    }
  } else {
    const re = new RegExp('^ {0,3}' + ch + '{' + fenceLen + ',}\\s*$');
    if (re.test(line)) {
      inFence = false;
      blocks++;
      if (mermaidBlocks.length && mermaidBlocks[mermaidBlocks.length - 1].end === -1) {
        mermaidBlocks[mermaidBlocks.length - 1].end = i + 1;
      }
    }
  }
}
if (inFence) errors.push(`代码围栏未闭合，起始于第 ${openLine} 行`);
for (const mb of mermaidBlocks) {
  if (mb.end === -1) errors.push(`mermaid 代码块未闭合 @L${mb.start}`);
}

// 3. 零占位符与已知排版残留
const forbidden = [
  /\bTODO\b/i, /\bFIXME\b/i, /\bTBD\b/i, /待补充/, /待完善/,
  /UnimplementedError/, /throw\s+new\s+Error\(['"]not implemented/i,
  /\brbm:/, /\br hm\./
];
for (const re of forbidden) {
  for (let i = 0; i < lines.length; i++) {
    if (re.test(lines[i])) errors.push(`第 ${i + 1} 行命中禁用模式 ${re}: ${lines[i].slice(0, 80)}`);
  }
}

// 4. 章节骨架 §1～§18
for (let n = 1; n <= 18; n++) {
  if (!new RegExp(`^## ${n}\\. `, 'm').test(text)) errors.push(`缺少一级章节 ## ${n}.`);
}

// 5. 32 项服务端错误码全量覆盖与 RHMC 符号码映射
const expectedServerCodes = [];
for (let c = 45601; c <= 45631; c++) expectedServerCodes.push(c);
expectedServerCodes.push(45699);
for (let i = 0; i < expectedServerCodes.length; i++) {
  const code = expectedServerCodes[i];
  const sym = `RHMC-${String(i + 1).padStart(3, '0')}`;
  const rowRe = new RegExp(`\\|\\s*\`?${code}\`?\\s*\\|[^\\n]*\\|\\s*\`?${sym}\`?\\s*\\|`);
  if (!rowRe.test(text)) errors.push(`§13.3 错误码速查缺失或不匹配: ${code} -> ${sym}`);
}
if (!text.includes('`RHMC-500`')) errors.push('缺少 RHMC-500 传输/桥异常符号码');

const semantic200 = [45605, 45608, 45609, 45611, 45615, 45619, 45622, 45626, 45630];
for (const code of semantic200) {
  if (!new RegExp(`\\|\\s*\`?${code}\`?\\s*\\|[^\\n]*200\\*`).test(text)) {
    errors.push(`${code} 未在 §13.3 标注为 200* 语义帧`);
  }
}

const all456 = [...new Set([...text.matchAll(/\b456\d{2}\b/g)].map(m => Number(m[0])))].filter(c => c !== 45600);
const invalid456 = all456.filter(c => !expectedServerCodes.includes(c));
if (invalid456.length) errors.push('E2E 文档出现未授权 456xx 码: ' + invalid456.join(','));
for (const c of expectedServerCodes) {
  if (!all456.includes(c)) errors.push('E2E 文档未引用服务端错误码: ' + c);
}

if (fs.existsSync(serverFile)) {
  const serverText = fs.readFileSync(serverFile, 'utf8');
  const server456 = [...new Set([...serverText.matchAll(/\b456\d{2}\b/g)].map(m => Number(m[0])))].filter(c => c !== 45600);
  const missingFromE2E = server456.filter(c => !all456.includes(c));
  if (missingFromE2E.length) errors.push('E2E 遗漏服务端已定义错误码: ' + missingFromE2E.join(','));
}

// 其他五位数字排查（物理常量/全局参数与白名单数值）
const other5 = [...new Set([...text.matchAll(/\b\d{5}\b/g)].map(m => m[0]))]
  .filter(s => !/^456\d{2}$/.test(s));
notes.push('非 456xx 五位数字: ' + other5.join(', '));
for (const n of other5) {
  if (!['10000', '31416', '32500', '62832', '40001', '40101'].includes(n)) {
    notes.push(`请人工复核五位数字 ${n} 是否为非错误码数值`);
  }
}

// 6. 结构化清单完整性
const groups = [
  ['F', 1, 8, n => `F${n}`],
  ['S-D', 1, 10, n => `S-D${n}`],
  ['UI-D', 1, 10, n => `UI-D${n}`],
  ['E', 1, 14, n => `E${n}`],
  ['R', 1, 12, n => `R${n}`],
  ['E2E-Race-', 1, 16, n => `E2E-Race-${String(n).padStart(2, '0')}`],
  ['E2E-AC', 1, 20, n => `E2E-AC${String(n).padStart(2, '0')}`],
];
for (const [name, from, to, fmt] of groups) {
  for (let n = from; n <= to; n++) {
    const id = fmt(n);
    if (!text.includes(id)) errors.push(`结构清单缺失: ${name} -> ${id}`);
  }
}

// 7. 关键链路与安全契约要素
const mustContain = [
  'rhm:sim:async:queue', 'rhm:estop:', 'rhm:pg:revoke:', 'rhm:device:hb:',
  'estop:{flashNo}', 'Last-Event-ID', 'stoppedLatch', 'VIRTUAL_KIT_V1',
  'rhm.hardware_flash', 'ROBOTICS_MAKER', 'robotics_maker', 'category=ROBOTICS_MAKER',
  'AST_BASE_CONFLICT', 'LOCAL_PENDING', 'PENDING_REVIEW_LOCAL', 'CRC-16/CCITT-FALSE',
  'CRC-32/IEEE 802.3', 'writeOutputsZero', 'purgeUser', 'userScopeGeneration',
  'rhm_client_answer_leak', 'rhm_client_trace_mismatch', 'RHM_DEBUG_COACH_V1',
  '45610', '45613', '45619', '45626', '45627', '45630'
];
for (const k of mustContain) {
  if (!text.includes(k)) errors.push('缺少关键契约要素: ' + k);
}

const summary = {
  file: path.basename(e2eFile),
  bytes: raw.length,
  lines: lines.length,
  utf8NoBom: true,
  fencePairs: blocks,
  fenceBalanced: !inFence,
  mermaidBlocks: mermaidBlocks.length,
  fenceLangs,
  serverCodesCovered: expectedServerCodes.length - errors.filter(e => e.startsWith('E2E 文档未引用')).length,
  semantic200Count: semantic200.length,
  status: errors.length ? 'FAILED' : 'PASSED',
  notes,
};
console.log(JSON.stringify(summary, null, 2));
if (errors.length) {
  console.error('\nERRORS:\n' + errors.map(e => ' - ' + e).join('\n'));
  process.exit(1);
}
