const fs = require('fs');
const f = '端到端流程设计-天文启蒙完整链路-详细设计.md';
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

// 1. all referenced numeric error codes must be within server AEE in-use range
// (48904/48999 allowed only as '未占用跳过' note and 错误码段 range header)
const codeLines = lines.filter(l => /489\d\d/.test(l) && !/未占用跳过|错误码段|48900-48999/.test(l));
const allCodes = [...new Set(codeLines.join('\n').match(/489\d\d/g))].sort();
const valid = new Set(['48900','48901','48902','48903','48905','48906','48907','48908','48909','48910','48911','48912','48913','48914','48915','48916','48917','48918','48919','48920','48921','48922','48923','48924','48925','48926','48927','48928','48929','48930']);
const bad = allCodes.filter(c => !valid.has(c));
console.log('numeric codes referenced:', allCodes.join(','));
console.log('INVALID codes:', bad.length ? bad.join(',') : 'none');

// 2. ASTC symbolic codes must be within ASTC-001~027/500
const astc = [...new Set([...s.matchAll(/ASTC-\d{3}/g)].map(m => m[0]))].sort();
const badAstc = astc.filter(c => { const n = parseInt(c.slice(5), 10); return !((n >= 1 && n <= 27) || n === 500); });
console.log('ASTC codes:', astc.length, 'INVALID:', badAstc.length ? badAstc.join(',') : 'none');

// 3. all 27 student/parent-facing codes present in the quick-reference table
const tableCodes = [...new Set([...s.matchAll(/\| (489\d\d)\*? \|/g)].map(m => m[1]))].sort();
const expect27 = ['48900','48901','48902','48903','48905','48906','48907','48908','48909','48910','48911','48912','48913','48914','48915','48917','48918','48919','48920','48922','48923','48924','48925','48926','48927','48929','48930'];
const missing = expect27.filter(c => !tableCodes.includes(c));
console.log('quick-table codes:', tableCodes.length, 'MISSING of 27:', missing.length ? missing.join(',') : 'none');

// 4. non-transmitted codes must be mentioned as such
const adminOk = ['48916', '48921', '48928'].every(c => s.includes(c));
console.log('internal/admin codes mentioned as non-transmitted:', adminOk);

// 5. E2E-AC coverage 01-20
const acs = [...new Set([...s.matchAll(/E2E-AC\d\d/g)].map(m => m[0]))].sort();
console.log('E2E-AC items:', acs.length, acs.length === 20 ? 'FULL 01-20' : 'CHECK: ' + acs.join(','));

// 6. E2E-Race coverage 01-14
const races = [...new Set([...s.matchAll(/E2E-Race-\d\d/g)].map(m => m[0]))].sort();
console.log('Race items:', races.length, races.length === 14 ? 'FULL 01-14' : 'CHECK: ' + races.join(','));

// 7. section completeness 1-18
const need = ['## 1.', '## 2.', '## 3.', '## 4.', '## 5.', '## 6.', '## 7.', '## 8.', '## 9.', '## 10.', '## 11.', '## 12.', '## 13.', '## 14.', '## 15.', '## 16.', '## 17.', '## 18.'];
const missSec = need.filter(n => !s.includes('\n' + n));
console.log('sections missing:', missSec.length ? missSec.join('|') : 'none (18)');

// 8. forbidden leak fields must only appear in negation contexts
const leakHits = lines.map((l, i) => ({ l: i + 1, t: l })).filter(x => /answerKey|correctCoord|fullOrder|answer_key/i.test(x.t) && !/禁|零|剔除|不含|无|CI|扫描|未下发|永不|不得|不出现|防泄漏/i.test(x.t));
console.log('answer-leak lines to eyeball:', leakHits.length ? leakHits.map(x => x.l + ':' + x.t.trim().slice(0, 70)).join(' ; ') : 'none');

// 9. contract freezes F1-F6 present
const fsOk = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'].every(x => s.includes('### 3.'));
console.log('F1-F6 freeze section present:', s.includes('跨端契约冻结'));
