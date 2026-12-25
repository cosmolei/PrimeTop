// 2026-12-25 批次一百二十:客户端-漫画绘本创作页面架构与交互设计 全量核验
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '客户端-漫画绘本创作页面架构与交互设计-详细设计.md');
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

// 3. Client codes CPCC-001~019 + 500, zero new numeric segments
const codes = new Set();
for (const m of txt.matchAll(/CPCC-(\d{3})/g)) codes.add(parseInt(m[1], 10));
for (let i = 1; i <= 19; i++) ok(codes.has(i), `CPCC-${String(i).padStart(3,'0')} 存在`);
ok(codes.has(500), 'CPCC-500 存在');
ok(codes.size === 20, `CPCC 共 20 个(实际 ${codes.size})`);

// 4. Server codes coverage 43801-43819 + 43899 all mapped; 43800 success unmapped; 3 个 200 语义帧声明
for (let i = 1; i <= 19; i++) ok(txt.includes(`438${String(i).padStart(2,'0')}`), `服务端码 438${String(i).padStart(2,'0')} 已映射`);
ok(txt.includes('43899'), '服务端码 43899 已映射');
ok(txt.includes('43800'), '43800 成功码提及(不映射声明)');
for (const f of ['43804', '43807', '43813']) ok(txt.includes(f + '(已有活跃作品') || txt.includes(f) && /200 语义/.test(txt.split('\n').find(l => l.startsWith(`| ${f} `)) || ''), `${f} 为 200 语义帧声明`);
ok(!/4382\d|4383\d|438[4-8]\d/.test(txt.replace(/43899/g, '')), '零新增数字错误码段(43820-43898 无占用)');

// 5. Banned words only in guard/CI context
const banned = ['画得好', '画得差', '官方认证', '发证', '全服榜', '投票', '分数排名'];
for (const b of banned) {
  const hits = txt.split('\n').filter(l => l.includes(b));
  const inGuard = hits.every(l => /禁|词表|扫描|拦截|零|同口径|不出现/.test(l));
  ok(hits.length === 0 || inGuard, `禁词 "${b}" 仅出现于守卫/禁述语境(命中 ${hits.length} 行)`);
}
ok(txt.includes('aigcLabel') && txt.includes('AIGC'), 'AIGC 角标契约存在(UI-G3)');
ok(txt.includes('KEEP_GOING'), '涂色中性话术键存在(F4)');
ok(txt.includes('baseVersion'), '乐观锁契约存在(F3)');
ok(txt.includes('strokesRef'), '笔画命名空间契约存在(F3)');
ok(txt.includes('maskRef'), '涂色掩码契约存在(F4)');
ok(txt.includes('cpc-works/'), 'OSS 命名空间钳制存在(闸3)');

// 6. 15 chapters
for (let i = 1; i <= 15; i++) {
  ok(new RegExp(`^## ${i}\\. `, 'm').test(txt), `第 ${i} 章存在`);
}

// 7. Guards / contracts / acceptance complete
for (let i = 1; i <= 12; i++) ok(txt.includes(`UI-G${i}`), `UI-G${i} 存在`);
for (let i = 1; i <= 11; i++) ok(new RegExp(`R${i}\\b`).test(txt), `R${i} 存在`);
for (let i = 1; i <= 6; i++) ok(txt.includes(`F${i}`), `F${i} 冻结项存在`);
for (let i = 1; i <= 18; i++) ok(new RegExp(`AC${String(i).padStart(2,'0')}`).test(txt), `AC${String(i).padStart(2,'0')} 存在`);
for (let i = 1; i <= 10; i++) ok(new RegExp(`D${i}\\b`).test(txt), `D${i} 存在`);
for (let i = 1; i <= 10; i++) ok(new RegExp(`C${i}\\b`).test(txt), `C${i} 存在`);

// 8. Zero TODO placeholder
ok(!/TODO|FIXME|待补充|待细化/.test(txt), '零 TODO 占位');

// 9. Routes & namespace & wire contracts
ok(txt.includes('/cpc/home') && txt.includes('/cpc/studio/:workId') && txt.includes('/cpc/coloring/:sessionNo') && txt.includes('/cpc/works'), '学生端核心路由齐全');
ok(txt.includes('/parent/cpc/gallery') && txt.includes('/parent/cpc/report'), '家长端路由齐全');
ok(txt.includes('serverTime') || txt.includes('CpcClockSync'), '时钟锚存在');
ok(txt.includes('clientRequestId'), '幂等键契约存在');
ok(txt.includes('module=cpc'), '埋点命名空间存在');
ok(txt.includes('43809') && txt.includes('禁静默覆盖'), '版本冲突裁决存在(UI-G4)');

// 10. Tracking whitelist: 10 cpc_* events
const evs = new Set();
for (const m of txt.matchAll(/`cpc_(?:home|work|coloring|assist|gallery)_[a-z_]+`/g)) {
  if (!/_box`?$/.test(m[0])) evs.add(m[0]);
}
ok(evs.size === 10, `cpc_* 事件共 10 个(实际 ${evs.size})`);

console.log(fails === 0 ? '\nALL PASSED' : `\n${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
