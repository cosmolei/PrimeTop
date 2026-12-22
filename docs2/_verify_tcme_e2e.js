// 批次九十四:端到端流程设计-中医药文化启蒙完整链路 入库核验
const fs = require('fs');
const path = 'docs2/端到端流程设计-中医药文化启蒙完整链路-详细设计.md';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + m); if (!c) fail++; };

if (!fs.existsSync(path)) { console.log('FAIL file missing'); process.exit(1); }
const buf = fs.readFileSync(path);
const txt = buf.toString('utf8');
ok(buf[0] !== 0xEF || buf[1] !== 0xBB, 'UTF-8 无 BOM');
const lines = txt.split(/\r?\n/);
console.log('lines=' + lines.length);

// 围栏配对
const fenceCount = (txt.match(/```/g) || []).length;
ok(fenceCount % 2 === 0, `CommonMark 围栏 ${fenceCount / 2}/${fenceCount / 2} BALANCED`);
const mermaids = (txt.match(/```mermaid/g) || []).length;
console.log('mermaid blocks=' + mermaids);
ok(mermaids >= 8, 'mermaid 时序/流程图 >= 8');

// 零 TODO / 占位
ok(!/TODO|UnimplementedError/.test(txt), '零 TODO/UnimplementedError');

// 错误码全覆盖 45900-45926
for (let c = 45900; c <= 45926; c++) {
  ok(txt.includes(String(c)), `错误码 ${c} 出现`);
}
// 45927-45938/45960-45998 不得以独立在用码出现(仅允许段界说明行)
const stray = txt.split('\n').filter(l => /4592[7-9]|4593\d|459[6-9]\d/.test(l) && !/预留|不透传|段界/.test(l));
ok(stray.length === 0, '45927+ 无独立在用码(仅段界说明)');

// TCMC 映射 001-027 + 500
for (let i = 1; i <= 27; i++) {
  ok(txt.includes('TCMC-' + String(i).padStart(3, '0')), `TCMC-${String(i).padStart(3, '0')} 出现`);
}
ok(txt.includes('TCMC-500'), 'TCMC-500 出现');

// 11 项 200 语义帧断言(带 * 标注)
for (const c of [45905, 45906, 45907, 45911, 45912, 45913, 45915, 45917, 45918, 45920, 45923]) {
  ok(txt.includes(String(c) + '*'), `语义帧 ${c} 标注 *`);
}

// 结构完整性
const need = ['E2E-AC20', 'E2E-Race-14', 'R12', 'F6', 'S-D10', 'UI-D10', 'E1', 'E12',
  'tcm.pledge.countersign', 'tcm:daily:', 'tcm:explain:quota', 'uk_user_herb', 'uk_user_pledge',
  'uk_idem', 'COUNTERSIGNED', 'STUDENT_SIGNED', 'REVOKED', 'UNSIGNED',
  'arriveDate', 'ruleDesc', 'progress', 'fallback:"STATIC"', 'channel:"STATIC"', 'channel:"LLM_POLISHED"',
  'Last-Event-ID', 'SETNX', 'SOLAR_ARRIVE', 'PLEDGE_SIGNED', 'STORY_READ', 'SESSION_FINISH', 'ITEM_MASTERED',
  'GetTcmLiteracySummary', 'category=TCM_CULTURE', 'clock_unsynced', 'serverOffsetMs',
  'explainId', 'Grant Token', 'grantToken', 'insufficientData',
  'exact_dates', 'typical_date', '00:05', 'tcm.session.finished', 'tcm.item.mastered',
  'tcm.herb.collected', 'tcm.pledge.signed', 'tcm.pledge.revoked', 'tcm.solar.arrived', 'tcm.story.read',
  'safety.medication_alert', 'parent.child.unbound', 'user.cancelling',
  '附子', '乌头', '马钱子', '曼陀罗', '请告诉爸爸妈妈', 'rewardHint',
  '0.6', '0.4', 'TCM_SCENARIO', 'TCM_BLANK', 'TCM_CLASSIFY', 'TCM_SORT', 'TCM_MATCH',
  '45908', '45918', '45921', '45922', '45924', '45925', '45926', '45909', '45919'];
for (const n of need) ok(txt.includes(n), `包含 ${n}`);

// 九大场景齐全
for (const s of ['场景一', '场景二', '场景三', '场景四', '场景五', '场景六', '场景七', '场景八', '场景九']) {
  ok(txt.includes(s), `包含 ${s}`);
}

process.exit(fail ? 1 : 0);
