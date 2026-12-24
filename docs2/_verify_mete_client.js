const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '客户端-正念情绪训练页面架构与交互设计-详细设计.md');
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

// 3. Client codes METEC-001~023 + 024 reserved + 500, zero new numeric segments
const codes = new Set();
for (const m of txt.matchAll(/METEC-(\d{3})/g)) codes.add(parseInt(m[1], 10));
for (let i = 1; i <= 23; i++) ok(codes.has(i), `METEC-${String(i).padStart(3,'0')} 存在`);
ok(codes.has(24), 'METEC-024 预留存在');
ok(codes.has(500), 'METEC-500 存在');
ok(codes.size === 25, `METEC 共 25 个(实际 ${codes.size})`);

// 4. Server codes coverage 44301-44323 all mapped
for (let i = 1; i <= 23; i++) {
  ok(txt.includes(`443${String(i).padStart(2,'0')}`), `服务端码 443${String(i).padStart(2,'0')} 已映射`);
}
ok(/44340-44359/.test(txt), '管理端码 44340-44359 仅以区间说明不透传');
ok(!/443(4\d|5\d)(?!\d)/.test(txt.replace(/44340-44359/g, '')), '管理端码无逐项透传');

// 5. Zero local judging / banned words only in guard/CI context
const banned = ['治疗焦虑', '疗愈', '治愈', '抗抑郁', '焦虑症', '抑郁症', '多动症', '提升情商', '开发潜能'];
for (const b of banned) {
  const hits = txt.split('\n').filter(l => l.includes(b));
  const inGuard = hits.every(l => /禁|词表|扫描|拦截|零/.test(l));
  ok(hits.length === 0 || inGuard, `禁词 "${b}" 仅出现于守卫/词表语境(命中 ${hits.length} 行)`);
}
ok(txt.includes('assertNoAnswerLeak'), 'CI 断言 assertNoAnswerLeak 存在');
ok(txt.includes('零本地判题') && txt.includes('零本地协议') , 'UI-G1/UI-G5 红线存在');

// 6. 15 chapters
for (let i = 1; i <= 15; i++) {
  ok(new RegExp(`^## ${i}\\. `, 'm').test(txt), `第 ${i} 章存在`);
}

// 7. Guards / contracts / acceptance complete
for (let i = 1; i <= 12; i++) ok(txt.includes(`UI-G${i}`), `UI-G${i} 存在`);
for (let i = 1; i <= 14; i++) ok(new RegExp(`R${i}\\b`).test(txt), `R${i} 存在`);
for (let i = 1; i <= 6; i++) ok(txt.includes(`F${i}`), `F${i} 冻结项存在`);
for (let i = 1; i <= 18; i++) ok(new RegExp(`AC${String(i).padStart(2,'0')}`).test(txt), `AC${String(i).padStart(2,'0')} 存在`);
for (let i = 1; i <= 10; i++) ok(new RegExp(`D${i}\\b`).test(txt), `D${i} 存在`);
for (let i = 1; i <= 10; i++) ok(new RegExp(`C${i}\\b`).test(txt), `C${i} 存在`);

// 8. Zero TODO placeholder
ok(!/TODO|FIXME|待补充|待细化/.test(txt), '零 TODO 占位');

// 9. Routes & parent namespace & key contracts
ok(txt.includes('/mindful/home') && txt.includes('/mindful/session/:sessionNo') && txt.includes('/mindful/journal/write'), '学生端路由齐全');
ok(txt.includes('/parent/mindful/overview') && txt.includes('/parent/mindful/weekly') && txt.includes('/parent/mindful/settings'), '家长端路由齐全');
ok(txt.includes('beatMs') && txt.includes('targetSecs'), '呼吸协议 wire 契约存在(F2)');
ok(txt.includes('serverOffsetMs'), '时钟锚契约存在(UI-G9)');
ok(txt.includes('clientRequestId'), '幂等键契约存在(F4)');
ok(txt.includes('module=mindful'), '埋点命名空间存在');

// 10. Tracking whitelist: 11 events exactly
const evs = new Set();
for (const m of txt.matchAll(/`mindful_[a-z_]+`/g)) evs.add(m[0]);
ok(evs.size === 11, `mindful_* 事件共 11 个(实际 ${evs.size})`);

console.log(fails === 0 ? '\nALL PASSED' : `\n${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
