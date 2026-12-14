const fs = require('fs');
const path = require('path');
const f = process.argv[2] || path.join(__dirname, '端到端流程设计-演讲与辩论完整链路-详细设计.md');
const b = fs.readFileSync(f);
console.log('file:', path.basename(f));
console.log('BOM:', (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) ? 'YES(BAD)' : 'no');
const text = b.toString('utf8').replace(/\r\n/g, '\n');
const lines = text.split('\n');

// CommonMark strict fence state machine
let inFence = false, ch = '', len = 0, openLine = 0, blocks = 0;
const mermaidBlocks = [];
let curFenceStart = -1;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!inFence) {
    const m = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (m) {
      inFence = true; ch = m[1][0]; len = m[1].length; openLine = i + 1;
      curFenceStart = i;
      if (m[2].trim() === 'mermaid') mermaidBlocks.push({ start: i + 1, end: -1 });
    }
  } else {
    const re = new RegExp('^ {0,3}' + ch + '{' + len + ',}\\s*$');
    if (re.test(line)) {
      inFence = false; blocks++;
      if (mermaidBlocks.length && mermaidBlocks[mermaidBlocks.length - 1].end === -1) {
        mermaidBlocks[mermaidBlocks.length - 1].end = i + 1;
      }
    }
  }
}
console.log('fences:', inFence ? ('UNCLOSED @' + openLine) : 'BALANCED', 'blocks:', blocks);
console.log('lines:', lines.length);
const todo = lines.filter(l => /TODO|FIXME|待补充/i.test(l));
console.log('TODO hits:', todo.length);
if (todo.length) console.log(todo.join('\n'));

// SDE E2E specific assertions
const mustContain = [
  '46700-46799', 'sde.session.finished', 'sde.mastery.updated', 'sde.debate.completed',
  'category=SPEECH_DEBATE', 'SDE_DEBATE_BOT_V1', 'SDE_EXPLAIN_V1', 'SDE_SPEECH_COACH_V1',
  'Last-Event-ID', 'audioDeletedAt', 'ACOUSTIC_DEGRADED', 'SdeClockSync', 'SdeResumeCoordinator',
  'S-D10', 'UI-D10', 'E2E-AC18', 'E1', 'E12', 'R12', 'F6', 'grantToken', '46719', '46720', '46721',
  '46715', '46714', '46718', '46717', '46711', 'LATE_IGNORED', 'review.schedule.completed'
];
let miss = 0;
for (const k of mustContain) { if (!text.includes(k)) { console.log('MISSING:', k); miss++; } }
console.log('keyword check:', miss === 0 ? 'ALL PRESENT (' + mustContain.length + ')' : miss + ' MISSING');

// All 28 in-use server codes 46700..46727 must be referenced
const missingCodes = [];
for (let c = 46700; c <= 46727; c++) { if (!text.includes(String(c))) missingCodes.push(c); }
console.log('46700-46727 coverage:', missingCodes.length === 0 ? '28/28 ALL PRESENT' : 'MISSING ' + missingCodes.join(','));

// Zero invented 467xx codes: only 46700..46727 and 46799 (segment boundary) allowed
const all467 = [...new Set(text.match(/\b467\d{2}\b/g) || [])].map(Number).sort((a, b) => a - b);
const invented = all467.filter(n => (n > 46727 && n < 46799) || n < 46700 || n > 46799);
console.log('invented 467xx codes:', invented.length ? invented.join(',') : 'none');

// No SDEC code outside 001..026 and 500
const sdec = [...new Set(text.match(/SDEC-\d{3}/g) || [])];
const badSdec = sdec.filter(s => { const n = Number(s.slice(5)); return !((n >= 1 && n <= 26) || n === 500); });
console.log('SDEC codes used:', sdec.length, 'invalid:', badSdec.length ? badSdec.join(',') : 'none');

const ok = !inFence && todo.length === 0 && miss === 0 && missingCodes.length === 0 && invented.length === 0 && badSdec.length === 0;
console.log('VERIFY RESULT:', ok ? 'PASS' : 'FAIL');
process.exit(ok ? 0 : 1);
