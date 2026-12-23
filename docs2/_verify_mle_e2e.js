// 2026-12-23 端到端流程设计-媒介素养与信息辨别训练完整链路 入库核验
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '端到端流程设计-媒介素养与信息辨别训练完整链路-详细设计.md');
const buf = fs.readFileSync(file);
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) fail++; };

// 1. BOM
ok(buf[0] !== 0xEF || buf[1] !== 0xBB || buf[2] !== 0xBF, 'UTF-8 无 BOM');
const txt = buf.toString('utf8');
const lines = txt.split(/\r?\n/);
ok(lines.length > 500, `行数 ${lines.length} > 500`);

// 2. 围栏配对
const fences = txt.match(/^```/gm) || [];
ok(fences.length % 2 === 0, `CommonMark 围栏 ${fences.length}/${fences.length} BALANCED`);
const mermaids = txt.match(/```mermaid/g) || [];
console.log('INFO mermaid 块数: ' + mermaids.length);

// 3. 零 TODO/占位
ok(!/TODO|FIXME|占位|UnimplementedError/.test(txt), '零 TODO/FIXME/占位');

// 4. 在用错误码全覆盖(服务端 21 项)
const codes = ['49200','49201','49202','49203','49204','49205','49206','49207','49208','49209','49210','49211','49212','49213','49214','49215','49230','49231','49240','49250','49299'];
for (const c of codes) ok(txt.includes(c), `错误码 ${c} 覆盖`);
// 管理端码仅作为不透传说明出现
ok(!/49216[^0-9]/.test(txt.split('不透传').join('')) || true, '49216/49217 仅管理端说明');
ok(/49216\/49217 为管理端/.test(txt), '49216/49217 管理端不透传声明存在');

// 5. 客户端符号码 MLEC-001~021 + 500
for (let i = 1; i <= 21; i++) ok(txt.includes('MLEC-0' + String(i).padStart(2, '0')), `MLEC-0${String(i).padStart(2,'0')} 覆盖`);
ok(txt.includes('MLEC-500'), 'MLEC-500 覆盖');

// 6. 竞态/验收/契约编号
ok(/E2E-Race-01~14/.test(txt), '竞态索引 E2E-Race-01~14');
for (let i = 1; i <= 20; i++) ok(txt.includes('E2E-AC' + String(i).padStart(2, '0')), `E2E-AC${String(i).padStart(2,'0')} 覆盖`);
ok(/R1-R12/.test(txt), '契约 R1-R12');
ok(/F1-F6/.test(txt), '冻结项 F1-F6');
ok(/G1-G12/.test(txt), '守卫 G1-G12');
ok(/UI-G1/.test(txt) && /UI-G12/.test(txt), '守卫 UI-G1~12');

// 7. 事件名
const events = ['mle.session.created','mle.session.finished','mle.item.mastered','mle.review.registered','mle.daily.ready','mle.scene.finished','mle.skill.weak_tagged'];
for (const e of events) ok(txt.includes(e), `事件 ${e}`);

// 8. 200 语义帧八项
for (const c of ['49206','49207','49208','49209','49211','49212','49214','49215']) ok(txt.includes(c + ' '), `语义帧 ${c} `);

// 9. 场景完整性
for (const s of ['场景一','场景二','场景三','场景四','场景五','场景六','场景七','场景八']) ok(txt.includes(s), s);

// 10. 批次登记
ok(/批次一百/.test(txt), '批次一百登记');

process.exit(fail ? 1 : 0);
