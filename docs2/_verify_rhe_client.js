// 2026-12-25 批次一百一十九:客户端-朗诵与播音主持训练页面架构与交互设计 全量核验
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '客户端-朗诵与播音主持训练页面架构与交互设计-详细设计.md');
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

// 3. Client codes RHEC-001~022 + 500, zero new numeric segments
const codes = new Set();
for (const m of txt.matchAll(/RHEC-(\d{3})/g)) codes.add(parseInt(m[1], 10));
for (let i = 1; i <= 22; i++) ok(codes.has(i), `RHEC-${String(i).padStart(3,'0')} 存在`);
ok(codes.has(500), 'RHEC-500 存在');
ok(codes.size === 23, `RHEC 共 23 个(实际 ${codes.size})`);

// 4. Server codes coverage 40601-40621 + 40629 all mapped
for (let i = 1; i <= 21; i++) ok(txt.includes(`406${String(i).padStart(2,'0')}`), `服务端码 406${String(i).padStart(2,'0')} 已映射`);
ok(txt.includes('40629'), '服务端码 40629 已映射');
ok(/40640-40659/.test(txt), '管理端码 40640-40659 仅以区间说明不透传');
ok(txt.includes('40622-40628'), '40622-40628 未启用不预占声明存在');
ok(!/406(2[2-8])(?!\d)/.test(txt.replace(/40622-40628/g, '')), '未启用码无逐项映射');
const mgmtHits = txt.split('\n').filter(l => /406(4\d|5\d)(?!\d)/.test(l.replace(/40640-40659/g, '')));
ok(mgmtHits.length === 0 || mgmtHits.every(l => /不透传|不下发|冻结|禁/.test(l)), '管理端码无逐项透传(非透出语境需含不透传/不下发/冻结/禁)');

// 5. Zero local judging / banned claim words only in guard/CI context
const banned = ['等同×级证书', '官方认证', '发证', '声音变现', '直播打赏', '治病', '提升智商', '女生腔', '天赋一般'];
for (const b of banned) {
  const hits = txt.split('\n').filter(l => l.includes(b));
  const inGuard = hits.every(l => /禁|词表|扫描|拦截|零|同口径/.test(l));
  ok(hits.length === 0 || inGuard, `禁词 "${b}" 仅出现于守卫/词表语境(命中 ${hits.length} 行)`);
}
ok(txt.includes('assertNoAnswerLeak'), 'CI 断言 assertNoAnswerLeak 存在');
ok(txt.includes('零本地判题') && txt.includes('学段开放矩阵'), 'UI-G1/UI-G5 红线存在');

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
ok(txt.includes('/recite/home') && txt.includes('/recite/session/:sessionNo') && txt.includes('/recite/record/:sessionNo/:seq') && txt.includes('/recite/level-exam'), '学生端核心路由齐全');
ok(txt.includes('/parent/recite/summary'), '家长端路由齐全');
ok(txt.includes('markerView') && txt.includes('targetWpm'), '作品详情 wire 契约存在(F2)');
ok(txt.includes('audioRef') && txt.includes('durationMs'), '录音提交 wire 契约存在(F3)');
ok(txt.includes('serverNow') && txt.includes('serverOffsetMs'), '时钟锚契约存在(UI-G9/F4)');
ok(txt.includes('clientRequestId'), '幂等键契约存在');
ok(txt.includes('explainId') && txt.includes('Last-Event-ID'), '讲解 SSE 契约存在(F5)');
ok(txt.includes('module=recite'), '埋点命名空间存在');

// 10. Tracking whitelist: 11 events exactly
const evs = new Set();
for (const m of txt.matchAll(/`recite_[a-z_]+`/g)) evs.add(m[0]);
ok(evs.size === 11, `recite_* 事件共 11 个(实际 ${evs.size})`);

console.log(fails === 0 ? '\nALL PASSED' : `\n${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
