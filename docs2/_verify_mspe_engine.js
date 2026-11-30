const fs = require('fs');
const path = 'D:\\Workspace\\individual\\PrimeTop\\docs2\\客户端-音乐端侧信号处理引擎-详细设计.md';
const buf = fs.readFileSync(path);
// BOM check
const hasBom = buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
const text = buf.toString('utf8');
const lines = text.split(/\r?\n/);
// CommonMark strict fence state machine
let inFence = false, fenceChar = '', fenceLen = 0, openLine = 0, fenceCount = 0;
lines.forEach((ln, i) => {
  const m = ln.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
  if (!m) return;
  const tok = m[1];
  if (!inFence) {
    inFence = true; fenceChar = tok[0]; fenceLen = tok.length; openLine = i + 1; fenceCount++;
  } else {
    if (tok[0] === fenceChar && tok.length >= fenceLen && /^\s*$/.test(m[2])) {
      inFence = false; fenceCount++;
    }
  }
});
// zero new numeric error-code segment assertion:
// engine must only use symbolic MSPE-xxx codes; no new 5xxxxx numeric codes introduced.
const numericCodesRaw = text.match(/\b(?!488\d\d)\d{5}\b/g) || [];
// 非错误码数值白名单(经语义核验):16000=采样率 Hz;60000=ms/min 换算因子
const NON_ERROR_NUMERICS = new Set(['16000', '60000']);
const numericCodes = numericCodesRaw.filter(c => !NON_ERROR_NUMERICS.has(c));
const mspeCodes = [...new Set(text.match(/MSPE-\d{3}/g) || [])].sort();
// CI forbidden-word presence (the doc itself must declare the CI list)
const declaresCi = /hitRate\/judgeRhythm\/judgePitch/.test(text);
const todoHits = (text.match(/\bTODO\b/g) || []).length;
console.log(JSON.stringify({
  file: path.split('\\').pop(),
  bytes: buf.length,
  lines: lines.length,
  hasBom,
  fenceCount,
  fenceBalanced: !inFence,
  openFenceLine: inFence ? openLine : null,
  todoHits,
  numericCodesOutsideMreSegment: [...new Set(numericCodes)],
  mspeSymbolicCodes: mspeCodes,
  declaresCiForbiddenList: declaresCi,
  done: !hasBom && !inFence && todoHits === 0 && numericCodes.length === 0 && declaresCi
}, null, 2));
