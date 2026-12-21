'use strict';
// EPP 端到端链路文档核验脚本（批次八十一）
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const e2eFile = path.join(dir, '端到端流程设计-中高考专项会员完整链路-详细设计.md');
const serverFile = path.join(dir, '中高考专项会员服务-详细设计.md');
const clientFile = path.join(dir, '客户端-中高考专项会员购买与通行证管理页面架构与交互设计-详细设计.md');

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
    }
  } else {
    const re = new RegExp('^ {0,3}' + ch + '{' + fenceLen + ',}\\s*$');
    if (re.test(line)) {
      inFence = false;
      blocks++;
    }
  }
}
if (inFence) errors.push(`代码围栏未闭合，起始于第 ${openLine} 行`);

// 3. 零占位符与已知排版残留
const forbidden = [
  /\bTODO\b/i, /\bFIXME\b/i, /\bTBD\b/i, /待补充/, /待完善/, /待编写/,
  /UnimplementedError/, /throw\s+new\s+Error\(['"]not implemented/i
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

// 5. 23 项服务端错误码全量覆盖与 EPPC 符号码映射（§13.3）
const expectedServerCodes = [];
for (let c = 45700; c <= 45721; c++) expectedServerCodes.push(c);
expectedServerCodes.push(45799);
const eppcMap = {};
for (let i = 1; i <= 21; i++) eppcMap[45700 + i] = `EPPC-${String(i).padStart(3, '0')}`;
eppcMap[45700] = 'EPPC-022';
eppcMap[45799] = 'EPPC-023';
for (const code of expectedServerCodes) {
  const sym = eppcMap[code];
  const rowRe = new RegExp(`\\|\\s*\`${code}\`\\s*\\|[^\\n]*\\|\\s*(?:是|否)\\s*\\|\\s*\`${sym}\``);
  if (!rowRe.test(text)) errors.push(`§13.3 错误码速查缺失或映射不匹配: ${code} -> ${sym}`);
}
if (!text.includes('`EPPC-500`')) errors.push('缺少 EPPC-500 本地传输/存储异常符号码');

const semantic200 = [45701, 45702, 45704, 45705, 45706, 45707, 45708, 45709, 45715, 45717, 45719];
for (const code of semantic200) {
  if (!new RegExp(`\\|\\s*\`${code}\`\\s*\\|[^\\n]*\\|\\s*是\\s*\\|`).test(text)) {
    errors.push(`${code} 未在 §13.3 标注为 200* 语义帧`);
  }
}
// 非 200* 帧不得误标（45700/45703/45710-45714/45716/45718/45720/45721/45799）
for (let c = 45700; c <= 45721; c++) {
  if (semantic200.includes(c)) continue;
  if (new RegExp(`\\|\\s*\`${c}\`\\s*\\|[^\\n]*\\|\\s*是\\s*\\|`).test(text)) {
    errors.push(`${c} 被误标注为 200* 语义帧（与服务端 §8.1 不符）`);
  }
}

const all457 = [...new Set([...text.matchAll(/\b457\d{2}\b/g)].map(m => Number(m[0])))];
const invalid457 = all457.filter(c => !expectedServerCodes.includes(c));
if (invalid457.length) errors.push('E2E 文档出现未授权 457xx 码: ' + invalid457.join(','));
for (const c of expectedServerCodes) {
  if (!all457.includes(c)) errors.push('E2E 文档未引用服务端错误码: ' + c);
}

if (fs.existsSync(serverFile)) {
  const serverText = fs.readFileSync(serverFile, 'utf8');
  const server457 = [...new Set([...serverText.matchAll(/\b457\d{2}\b/g)].map(m => Number(m[0])))];
  const missingFromE2E = server457.filter(c => !all457.includes(c));
  if (missingFromE2E.length) errors.push('E2E 遗漏服务端已定义错误码: ' + missingFromE2E.join(','));
}

// 6. 其他五位数排查（白名单：通用码/家长门/支付域引用段）
const other5 = [...new Set([...text.matchAll(/\b\d{5}\b/g)].map(m => m[0]))]
  .filter(s => !/^457\d{2}$/.test(s));
notes.push('非 457xx 五位数: ' + other5.join(', '));
const whitelist5 = ['40001', '40101', '40103', '40901', '42901', '110401'];
for (const n of other5) {
  if (!whitelist5.includes(n)) errors.push(`出现未登记五位数 ${n}（若非错误码请加入白名单说明）`);
}
// 支付域六位引用段存在性
for (const p of ['404001', '409001', '403001', '429001', '400001', '403002']) {
  if (!text.includes(p)) errors.push('缺少支付域引用码 ' + p);
}

// 7. 结构化清单完整性
const groups = [
  ['F', 1, 9, n => `F${n}`],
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

// 8. 关键链路与安全契约要素
const mustContain = [
  'exam_prep.purchase', 'exam_prep.early_target', 'precheckToken', 'quoteToken',
  'grantToken', 'uk_order_no', 'uk_user_exam_year', 'uk_pass_idem', 'uk_old_pass',
  'X-Act-As-Child', 'X-Client-Request-Id', 'expectedVersion', 'serverOffset',
  'epp.pass.activated', 'epp.pass.expiring_soon', 'epp.pass.grace_started',
  'epp.pass.expired', 'epp.pass.revoked', 'epp.calendar.updated', 'epp.retake.linked',
  'ActivatePass', 'RevokePass', 'SnapshotWriter', 'MergedEntitlement',
  'POST_EXAM_GRACE', 'PassLifecycleJob', 'ActivateDispatcher', 'CalendarChangeReconciler',
  'CalendarChangeReconciler', 'R1', 'R2', 'R3', 'R4',
  'member.snapshot.updated', 'parent.gate.grant.revoked', 'FROZEN', 'REFUNDED'
];
for (const k of mustContain) {
  if (!text.includes(k)) errors.push('缺少关键契约要素: ' + k);
}

// 9. 关联文档存在性
for (const f of [
  '中高考专项会员服务-详细设计.md',
  '客户端-中高考专项会员购买与通行证管理页面架构与交互设计-详细设计.md',
  '支付服务与订单管理-详细设计.md',
  '服务端-统一家长门与监护人授权核验引擎-详细设计.md',
  '考前冲刺学习包-详细设计.md'
]) {
  if (!fs.existsSync(path.join(dir, f))) errors.push('关联文档不存在: ' + f);
}

const summary = {
  file: path.basename(e2eFile),
  bytes: raw.length,
  lines: lines.length,
  utf8NoBom: !(raw[0] === 0xEF && raw[1] === 0xBB && raw[2] === 0xBF),
  fencePairs: blocks,
  fenceBalanced: !inFence,
  fenceLangs,
  serverCodesCovered: expectedServerCodes.length,
  semantic200Count: semantic200.length,
  status: errors.length ? 'FAILED' : 'PASSED',
  notes,
};
console.log(JSON.stringify(summary, null, 2));
if (errors.length) {
  console.error('\nERRORS:\n' + errors.map(e => ' - ' + e).join('\n'));
  process.exit(1);
}
