const fs = require('fs');
const files = ['docs2/端到端流程设计-软笔书法临摹完整链路-详细设计.md'];
for (const f of files) {
  const buf = fs.readFileSync(f);
  const s = buf.toString('utf8');
  const bom = buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
  const FENCE = '```';
  let inF = false, opens = 0, closes = 0;
  const info = [];
  for (const line of s.split(/\r?\n/)) {
    const t = line.trim();
    if (t.startsWith(FENCE)) {
      if (!inF) { inF = true; opens++; info.push('OPEN:' + t); }
      else { inF = false; closes++; info.push('CLOSE'); }
    }
  }
  const todos = (s.match(/TODO|FIXME|UnimplementedError/g) || []).length;
  const lines = s.split(/\r?\n/).length;
  const digitCodes = [...new Set((s.match(/\b4\d{4}\b/g) || []))].sort();
  console.log('=== ' + f);
  console.log('lines=' + lines, 'BOM=' + bom, 'fences=' + opens + '/' + closes, 'balanced=' + (opens === closes && !inF), 'todoHits=' + todos);
  console.log('digitCodes(' + digitCodes.length + '):', digitCodes.join(','));
  // key element checks
  const required = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'E2E-Race-14', 'E2E-AC20', 'E2E-AC01',
    '46300', '46329', 'BCEC-001', 'BCEC-030', 'BCEC-500', 'UI-G12', 'bce.char.mastered',
    'bce.session.finished', 'OFFLINE_LICENSE', 'OUTCOME_UNCERTAIN', 'PRINT_EXPORT', 'X-Idempotency-Key'];
  const missing = required.filter(r => !s.includes(r));
  console.log('missingRequired(' + missing.length + '):', missing.join(',') || 'NONE');
  // error code coverage 46300-46329
  const cov = [];
  for (let c = 46300; c <= 46329; c++) if (!s.includes(String(c))) cov.push(c);
  console.log('codeCoverageMissing(' + cov.length + '):', cov.join(',') || 'NONE');
  // BCEC coverage
  const bc = [];
  for (let i = 1; i <= 30; i++) if (!s.includes('BCEC-0' + String(i).padStart(2, '0'))) bc.push(i);
  console.log('bcecMissing(' + bc.length + '):', bc.join(',') || 'NONE');
}
