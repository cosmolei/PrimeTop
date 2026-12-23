const fs = require('fs');
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.md') && !f.startsWith('_'));
const targets = ['408','411','413','416','419','421','428','441','461','462','469','473','476','493','497'];
const report = {};
for (const f of files) {
  const s = fs.readFileSync(__dirname + '/' + f, 'utf8');
  const lines = s.split(/\r?\n/);
  lines.forEach((l, i) => {
    targets.forEach(t => {
      let idx = 0;
      while (true) {
        idx = l.indexOf(t, idx);
        if (idx < 0) break;
        const before = idx === 0 ? ' ' : l[idx - 1];
        const after = l[idx + 5] || ' ';
        if (!/[0-9]/.test(before) && l.length >= idx + 5 && !/[0-9]/.test(after)) {
          const code = l.slice(idx, idx + 5);
          (report[code] = report[code] || []).push(f.slice(0, 36) + ':' + (i + 1) + ': ' + l.trim().slice(0, 100));
          idx += 5;
        } else {
          idx += 1;
        }
      }
    });
  });
}
Object.keys(report).sort().forEach(c => {
  console.log('== ' + c + ' ==');
  report[c].slice(0, 4).forEach(x => console.log('  ' + x));
});
