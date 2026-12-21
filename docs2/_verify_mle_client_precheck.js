const fs = require('fs');
const f = '客户端-媒介素养与信息辨别训练页面架构与交互设计-详细设计.md';
const buf = fs.readFileSync(f);
const s = buf.toString('utf8');
console.log('BOM:', buf[0] === 0xEF && buf[1] === 0xBB ? 'YES' : 'no');
let count = 0;
const lines = s.split(/\r?\n/);
lines.forEach(l => { if (l.trimStart().startsWith('```')) count++; });
console.log('fences:', count, count % 2 === 0 ? 'BALANCED' : 'BAD');
console.log('lines:', lines.length);
console.log('TODO markers:', (s.match(/TODO|待补|占位符/g) || []).length);
const codes = [...new Set([...s.matchAll(/MLEC-\d{3}/g)].map(m => m[0]))].sort();
console.log('MLEC codes (' + codes.length + '):', codes.join(','));
// check last line non-empty
console.log('last line:', JSON.stringify(lines[lines.length - 1].slice(0, 80)));
