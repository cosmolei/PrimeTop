'use strict';
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const docFile = path.join(dir, '客户端-中高考专项会员购买与通行证管理页面架构与交互设计-详细设计.md');
const serverFile = path.join(dir, '中高考专项会员服务-详细设计.md');

const errors = [];
const notes = [];

// 1. UTF-8 无 BOM 与严格解码
const raw = fs.readFileSync(docFile);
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
  /APPEND_PART_/
];
for (const re of forbidden) {
  for (let i = 0; i < lines.length; i++) {
    if (re.test(lines[i])) errors.push(`第 ${i + 1} 行命中禁用模式 ${re}: ${lines[i].slice(0, 80)}`);
  }
}

// 4. 章节骨架 §1～§14
for (let n = 1; n <= 14; n++) {
  if (!new RegExp(`^## ${n}\\. `, 'm').test(text)) errors.push(`缺少一级章节 ## ${n}.`);
}

// 5. 错误码映射完整性（45700 段基 + 45701~45721 + 45799；通用码白名单）
const expectedServerCodes = [];
for (let c = 45701; c <= 45721; c++) expectedServerCodes.push(c);
expectedServerCodes.push(45799);
for (const code of expectedServerCodes) {
  const sym = code === 45799 ? 'EPPC-023' : `EPPC-${String(code - 45700).padStart(3, '0')}`;
  const rowRe = new RegExp('\\|\\s*`?' + sym + '`?\\s*\\|\\s*`?' + code + '`?\\s*\\|');
  if (!rowRe.test(text)) errors.push(`§9.1 错误码映射缺失或不匹配: ${sym} -> ${code}`);
}
if (!text.includes('`EPPC-022`')) errors.push('缺少 EPPC-022 段内预留说明');
if (!text.includes('`EPPC-500`')) errors.push('缺少 EPPC-500 客户端传输/本地异常符号码');
if (!text.includes('45700')) errors.push('缺少 45700 段基说明');

const all457 = [...new Set([...text.matchAll(/\b457\d{2}\b/g)].map(m => Number(m[0])))].filter(c => c !== 45700);
const invalid457 = all457.filter(c => !expectedServerCodes.includes(c));
if (invalid457.length) errors.push('出现未授权 457xx 码: ' + invalid457.join(','));
for (const c of expectedServerCodes) {
  if (!all457.includes(c)) errors.push(`文档未引用服务端错误码: ${c}`);
}

if (fs.existsSync(serverFile)) {
  const serverText = fs.readFileSync(serverFile, 'utf8');
  const server457 = [...new Set([...serverText.matchAll(/\b457\d{2}\b/g)].map(m => Number(m[0])))].filter(c => c !== 45700);
  const missing = server457.filter(c => !all457.includes(c));
  if (missing.length) errors.push('遗漏服务端已定义错误码: ' + missing.join(','));
}

const other5 = [...new Set([...text.matchAll(/\b\d{5}\b/g)].map(m => m[0]))]
  .filter(s => !/^457\d{2}$/.test(s));
notes.push('非 457xx 五位数字: ' + other5.join(', '));
const allowedGeneric = new Set(['40001', '40101', '40103', '40901', '42901']);
for (const n of other5) {
  if (!allowedGeneric.has(n)) errors.push(`出现未授权五位数字（疑似错误码）: ${n}`);
}

// 6. 结构化清单完整性
const groups = [
  ['UI-G', 1, 12, n => `UI-G${n}`],
  ['D', 1, 10, n => `D${n}`],
  ['C', 1, 10, n => `C${n}`],
  ['AC', 1, 18, n => `AC${String(n).padStart(2, '0')}`],
  ['R', 1, 12, n => `R${n}`],
  ['F', 1, 8, n => `F${n}`],
];
for (const [name, from, to, fmt] of groups) {
  for (let n = from; n <= to; n++) {
    const id = fmt(n);
    if (!text.includes(id)) errors.push(`结构清单缺失: ${name} -> ${id}`);
  }
}

// 7. 关键契约与代码要素
const mustContain = [
  'plan_exam_sprint', 'exam_sprint_plan', 'DefaultCompositeEntitlementAdapter',
  'snapshotVersion', 'exam_prep.purchase', 'exam_prep.early_target', 'grantToken',
  'precheckToken', 'quoteToken', 'existingPassNo', 'X-Client-Request-Id',
  'expectedVersion', 'POST_EXAM_GRACE', 'calendarVersion', 'mergedPreview',
  'retakeEligible', 'complianceNotice', 'FeatureGateDecisionEngine',
  'DefaultEppPurchaseCoordinator', 'DefaultEppTargetController',
  'DefaultEppPassController', 'DefaultEppRetakeController', 'EppRouteGuard'
];
for (const k of mustContain) {
  if (!text.includes(k)) errors.push('缺少关键契约要素: ' + k);
}

// 8. 关联文档存在性核验
const related = [
  '中高考专项会员服务-详细设计.md',
  '客户端-会员中心与订阅购买交互设计-详细设计.md',
  '客户端-功能门控与会员权益客户端决策引擎-详细设计.md',
  '考前冲刺学习包-详细设计.md',
  '支付与会员订阅-详细设计.md',
  '客户端-机器人与开源硬件创客学习页面架构与交互设计-详细设计.md',
];
for (const f of related) {
  if (!fs.existsSync(path.join(dir, f))) errors.push('关联文档不存在: ' + f);
}

// 9. 全库 Markdown 围栏配对复扫
let totalMd = 0;
const badMd = [];
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.md'))) {
  totalMd++;
  const t = fs.readFileSync(path.join(dir, f), 'utf8');
  let inF = false, chF = '', lenF = 0;
  for (const ln of t.split(/\r?\n/)) {
    if (!inF) {
      const m = ln.match(/^ {0,3}(\x60{3,}|~{3,})/);
      if (m) { inF = true; chF = m[1][0]; lenF = m[1].length; }
    } else if (new RegExp('^ {0,3}' + (chF === '\x60' ? '\\x60' : '~') + '{' + lenF + ',}\\s*$').test(ln)) {
      inF = false;
    }
  }
  if (inF) badMd.push(f);
}
notes.push(`全库复扫: totalMd=${totalMd}, badCount=${badMd.length}`);

const summary = {
  file: path.basename(docFile),
  bytes: raw.length,
  lines: lines.length,
  utf8NoBom: true,
  fencePairs: blocks,
  fenceBalanced: !inFence,
  mermaidBlocks: mermaidBlocks.length,
  fenceLangs,
  serverCodesCovered: expectedServerCodes.length,
  status: errors.length ? 'FAILED' : 'PASSED',
  notes,
};
console.log(JSON.stringify(summary, null, 2));
if (errors.length) {
  console.error('\nERRORS:\n' + errors.map(e => ' - ' + e).join('\n'));
  process.exit(1);
}
