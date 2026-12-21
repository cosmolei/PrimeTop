const fs = require('fs');
const f = '端到端流程设计-对联学习完整链路-详细设计.md';
const buf = fs.readFileSync(f);
const s = buf.toString('utf8');
const lines = s.split(/\r?\n/);
console.log('BOM:', buf[0] === 0xEF && buf[1] === 0xBB ? 'YES' : 'no');
let count = 0, mermaid = 0;
lines.forEach(l => {
  const t = l.trimStart();
  if (t.startsWith('```')) {
    count++;
    if (t.startsWith('```mermaid')) mermaid++;
  }
});
console.log('fences:', count, count % 2 === 0 ? 'BALANCED' : 'BAD');
console.log('mermaid blocks:', mermaid);
console.log('lines:', lines.length);
console.log('TODO markers:', (s.match(/TODO|待补|占位符/g) || []).length);

// 1. all referenced numeric error codes must be within server CPL student/admin range and valid
const allCodes = [...new Set([...s.matchAll(/496\d\d/g)].map(m => m[0]))].sort();
const valid = new Set(['49601','49602','49603','49604','49605','49606','49607','49608','49609','49610','49611','49612','49613','49614','49615','49616','49617','49618','49619','49620','49621','49622','49623','49624','49625','49630']);
const bad = allCodes.filter(c => !valid.has(c));
console.log('numeric codes referenced:', allCodes.join(','));
console.log('INVALID codes:', bad.length ? bad.join(',') : 'none');

// 2. CPLC symbolic codes must be within CPLC-001~022/500
const cplc = [...new Set([...s.matchAll(/CPLC-\d{3}/g)].map(m => m[0]))].sort();
const badCplc = cplc.filter(c => { const n = parseInt(c.slice(5), 10); return !((n >= 1 && n <= 22) || n === 500); });
console.log('CPLC codes:', cplc.length, 'INVALID:', badCplc.length ? badCplc.join(',') : 'none');

// 3. all 22 student-facing codes present in the quick-reference table
const tableCodes = [...new Set([...s.matchAll(/\| (496\d\d) \|/g)].map(m => m[1]))].sort();
const expect22 = ['49601','49602','49603','49604','49605','49606','49607','49608','49609','49610','49611','49612','49613','49614','49615','49616','49620','49621','49622','49623','49624','49630'];
const missing = expect22.filter(c => !tableCodes.includes(c));
console.log('quick-table codes:', tableCodes.length, 'MISSING of 22:', missing.length ? missing.join(',') : 'none');

// 4. admin codes must be marked as not transmitted
const adminOk = ['49617','49618','49619','49625'].every(c => s.includes(c));
console.log('admin codes mentioned as non-transmitted:', adminOk);

// 5. E2E-AC coverage
const acs = [...new Set([...s.matchAll(/E2E-AC\d\d/g)].map(m => m[0]))].sort();
console.log('E2E-AC items:', acs.length, acs.length === 20 ? 'FULL 01-20' : 'CHECK: ' + acs.join(','));

// 6. E2E-Race coverage
const races = [...new Set([...s.matchAll(/E2E-Race-\d\d/g)].map(m => m[0]))].sort();
console.log('Race items:', races.length, races.length === 14 ? 'FULL 01-14' : 'CHECK: ' + races.join(','));

// 7. section completeness
const need = ['## 1.', '## 2.', '## 3.', '## 4.', '## 5.', '## 6.', '## 7.', '## 8.', '## 9.', '## 10.', '## 11.', '## 12.', '## 13.', '## 14.', '## 15.', '## 16.', '## 17.', '## 18.'];
const missSec = need.filter(n => !s.includes('\n' + n));
console.log('sections missing:', missSec.length ? missSec.join('|') : 'none (18)');

// 8. no judge/answer leaks as client fields (sanity: 'judge' only appears in red-line contexts)
const judgeHits = lines.map((l, i) => ({ l: i + 1, t: l })).filter(x => /judge/i.test(x.t) && !/零|剔除|白名单|禁|G2|不含|无 judge|judge 列|judgeJson|answer_json 仅存服务端/i.test(x.t));
console.log('judge-context lines to eyeball:', judgeHits.length ? judgeHits.map(x => x.l + ':' + x.t.trim().slice(0, 60)).join(' ; ') : 'none');
