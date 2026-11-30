// 烂尾文档检测:检查每个 md 结尾是否异常
const fs = require('fs');
const path = require('path');
const dir = 'D:/Workspace/individual/PrimeTop/docs2';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_'));
const bad = [];
for (const f of files) {
  const t = fs.readFileSync(path.join(dir, f), 'utf8');
  const lines = t.replace(/\s+$/, '').split('\n');
  const tail = lines.slice(-3).map(s => s.trim());
  // 1) 代码围栏未闭合
  const fences = (t.match(/```/g) || []).length;
  const unclosed = fences % 2 !== 0;
  // 2) 结尾是标题行
  const endsHeading = /^#{1,4}\s/.test(tail[tail.length - 1]);
  // 3) 结尾行过短且不像正常收束(如代码/表格中间截断:以 | 或 ```js 或半句)
  const last = tail[tail.length - 1];
  const oddEnd = /^(```|\||[-*]\s*$|if\s*\(|return|const|def|func|SELECT|VALUES|INSERT|\{|\}|else)/.test(last);
  // 4) 结尾非完整句子(中文句号/冒号收尾才算正常),排除代码块结尾 ```
  const endsIncomplete = !/[。！？;；：`]$/.test(last) && last !== '```' && !/\}\)?;?$/.test(last);
  if (unclosed || endsHeading || oddEnd) {
    bad.push({ f, unclosed, endsHeading, oddEnd, tail: tail.join(' || ').substring(0, 120) });
  }
}
console.log('SUSPECTS:', bad.length);
for (const b of bad) console.log(JSON.stringify(b));
