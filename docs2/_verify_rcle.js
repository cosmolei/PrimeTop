const fs = require('fs');
const txt = fs.readFileSync('D:/Workspace/individual/PrimeTop/docs2/服务端-红色文化与党史学习启蒙引擎-详细设计.md', 'utf8');
const hasBOM = txt.charCodeAt(0) === 0xFEFF;
const lines = txt.split('\n');
let fenceCount = 0;
for (const line of lines) {
  if (line.startsWith('```')) fenceCount++;
}
const todoCount = (txt.match(/TODO/g) || []).length;
console.log('Lines:', lines.length);
console.log('BOM:', hasBOM);
console.log('Col-0 fences:', fenceCount, fenceCount % 2 === 0 ? 'BALANCED' : 'UNBALANCED');
console.log('TODO count:', todoCount);
console.log('File size:', Buffer.byteLength(txt, 'utf8'), 'bytes');
