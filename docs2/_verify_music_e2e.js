const fs = require('fs');
const f = process.argv[2] || '端到端流程设计-音乐启蒙完整链路-详细设计.md';
const b = fs.readFileSync(f);
console.log('BOM:', (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) ? 'YES(BAD)' : 'no');
const lines = b.toString('utf8').split(/\r?\n/);
let open = null, blocks = 0;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(`{3,})/);
  if (m) {
    if (!open) { open = { ch: m[1][0], len: m[1].length, line: i + 1 }; }
    else if (m[1][0] === open.ch && m[1].length >= open.len && /^[`\s]*$/.test(lines[i])) { open = null; blocks++; }
  }
}
console.log('fences:', open ? ('UNCLOSED @' + open.line) : 'BALANCED', 'blocks:', blocks);
console.log('lines:', lines.length);
const todo = lines.filter(l => /TODO|FIXME|待补充/i.test(l));
console.log('TODO hits:', todo.length);
const placeholder = lines.filter(l => /占位/.test(l));
console.log('占位(info, UI 术语):', placeholder.length);
// 音乐 E2E 专项断言
const text = b.toString('utf8');
const mustContain = [
  '48800-48899', 'mus.session.completed', 'mus.item.mastered', 'playStartAt',
  'E2E-AC18', 'MUS_EXPLAIN_V1', 'category=MUSIC', 'review.schedule.due',
  'account.deleted', '48820', '48818', '48815', '48813', '48812', '48811',
  '零麦克风', 'explainId', 'serverOffset', 'notCounted', '三集合'
];
let miss = 0;
for (const k of mustContain) { if (!text.includes(k)) { console.log('MISSING:', k); miss++; } }
console.log('keyword check:', miss === 0 ? 'ALL PRESENT' : miss + ' MISSING');
// 零新增错误码断言:不得出现 48822-48898(48800/48899 为段边界声明,48800-48821 为在用码)
const invented = text.match(/488(?:2[2-9]|[3-8]\d|9[0-8])/g);
console.log('invented 488xx codes:', invented ? invented.join(',') : 'none');
