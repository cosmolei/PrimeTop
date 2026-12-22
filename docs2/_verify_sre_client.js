const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '客户端-快速阅读训练页面架构与交互设计-详细设计.md');
const raw = fs.readFileSync(file);
const txt = raw.toString('utf8');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) fails++; };

// 1. UTF-8 no BOM
ok(raw[0] !== 0xEF && raw[1] !== 0xBB, 'UTF-8 无 BOM');

// 2. Fence balance + mermaid count
const fences = txt.split('\n').filter(l => l.trim().startsWith('```')).length;
ok(fences % 2 === 0, `围栏成对 ${fences}/${fences} BALANCED`);
const opens = txt.split('\n').filter(l => l.trim() === '```mermaid').length;
console.log(`INFO mermaid 块=${opens}`);

// 3. Client codes SREC-001~016 + 500 continuous, zero new numeric segments
const codes = new Set();
for (const m of txt.matchAll(/SREC-(\d{3})/g)) codes.add(parseInt(m[1], 10));
const expected = [1,2,3,4,5,6,10,11,12,15,20,21,22,30,31];
for (const e of expected) ok(codes.has(e), `SREC-${String(e).padStart(3,'0')} 存在`);
ok(codes.has(500), 'SREC-500 存在');
ok(codes.size === 16, `SREC 共 16 个(实际 ${codes.size})`);
const nums = [...codes].filter(c => c !== 500).sort((a,b)=>a-b);
ok(nums.join(',') === '1,2,3,4,5,6,10,11,12,15,20,21,22,30,31', 'SREC 编号与服务端在用码 1:1 无跳号无新增');

// 4. Server codes coverage 458xx in-use
for (const c of ['45801','45802','45803','45804','45805','45806','45810','45811','45812','45815','45820','45821','45822','45830','45831','45899']) {
  ok(txt.includes(c), `服务端码 ${c} 已映射`);
}
ok(!/458(4\d|5\d)/.test(txt.replace(/45840-45859/g, '').replace(/458xx/g,'')), '管理端码 45840-45859 仅以区间说明出现,无逐项透传');

// 5. Zero local judging banned words in renderer/controller code blocks
const banned = ['isCorrect', 'answerKey', 'correctSeq', 'targetChar', '一目十行', '照相记忆', '波动速读', '量子速读', '右脑开发', '全脑潜能'];
for (const b of banned) {
  const hits = txt.split('\n').map((l,i)=>[l,i+1]).filter(([l]) => l.includes(b));
  const inGuard = hits.every(([l]) => /禁|词表|扫描/.test(l));
  ok(hits.length === 0 || inGuard, `禁词 "${b}" 仅出现于守卫/词表语境(命中 ${hits.length} 行)`);
}
// 硬断言:伪科学词只允许出现在 CI 扫描说明行
const pseudoLines = txt.split('\n').filter(l => /一目十行|照相记忆|波动速读|量子|右脑|全脑/.test(l));
ok(pseudoLines.every(l => /词表|扫描|拦截|禁/.test(l)), '伪科学词全部处于词表/扫描语境');

// 6. 15 chapters
for (let i = 1; i <= 15; i++) {
  ok(new RegExp(`^## ${i}\\. `, 'm').test(txt), `第 ${i} 章存在`);
}

// 7. Guards / contracts / acceptance complete
for (let i = 1; i <= 12; i++) ok(txt.includes(`UI-G${i}`), `UI-G${i} 存在`);
for (let i = 1; i <= 12; i++) ok(new RegExp(`R${i}\\b`).test(txt), `R${i} 存在`);
for (let i = 1; i <= 6; i++) ok(txt.includes(`F${i}`), `F${i} 冻结项存在`);
for (let i = 1; i <= 18; i++) ok(new RegExp(`AC${String(i).padStart(2,'0')}`).test(txt), `AC${String(i).padStart(2,'0')} 存在`);
for (let i = 1; i <= 10; i++) ok(new RegExp(`D${i}\\b`).test(txt), `D${i} 存在`);
for (let i = 1; i <= 10; i++) ok(new RegExp(`C${i}\\b`).test(txt), `C${i} 存在`);

// 8. Zero TODO placeholder
ok(!/TODO|FIXME|待补充|待细化/.test(txt), '零 TODO 占位');

// 9. Routes & parent namespace
ok(txt.includes('/speedread/home') && txt.includes('/speedread/session/:sessionNo') && txt.includes('/parent/speedread/report'), '学生端/家长端路由齐全');
ok(txt.includes('beatMs'), 'beatMs 节拍契约存在(F5)');
ok(txt.includes('judgeDigest'), 'judgeDigest 回放契约存在(F3)');
ok(txt.includes('eyeCareTemplate'), '眼健康模板契约存在(C5)');

console.log(fails === 0 ? '\nALL PASSED' : `\n${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
