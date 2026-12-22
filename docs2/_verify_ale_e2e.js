// 批次八十九:端到端流程设计-人工智能通识完整链路 入库核验
const fs = require('fs');
const path = 'docs2/端到端流程设计-人工智能通识完整链路-详细设计.md';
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

// 零 TODO / 占位
ok(!/TODO|UnimplementedError/.test(txt), '零 TODO/UnimplementedError');

// 错误码全覆盖 46600-46627
for (let c = 46600; c <= 46627; c++) {
  ok(txt.includes(String(c)), `错误码 ${c} 出现`);
}
ok(!/4662[89]|466[3-9]\d/.test(txt), '零新增 46628+ 数字码');
// ALEC 映射 001-028 + 500
for (let i = 1; i <= 28; i++) {
  ok(txt.includes('ALEC-' + String(i).padStart(3, '0')), `ALEC-${String(i).padStart(3, '0')} 出现`);
}
ok(txt.includes('ALEC-500'), 'ALEC-500 出现');

// 12 项 200 语义帧断言
for (const c of [46605, 46606, 46607, 46611, 46612, 46613, 46615, 46617, 46618, 46620, 46621, 46623]) {
  ok(txt.includes(String(c) + '*') || txt.includes(String(c) + '('), `语义帧 ${c} 标注`);
}

// 结构完整性
const need = ['E2E-AC20', 'E2E-Race-14', 'R12', 'F6', 'S-D10', 'UI-D10', 'E1', 'E12',
  'ale.pledge.countersign', 'ale:lab:lock', 'ale:daily:', 'uk_user_version', 'uk_session_item',
  'static', 'fallback:STATIC', 'result_matrix', 'fiction_proof', 'case_source', 'outputSnapshots',
  'GetAiLiteracySummary', 'category=AI_LITERACY', 'X-Parent-Grant-Token', 'COUNTERSIGNED',
  'STUDENT_SIGNED', 'REVOKED', 'insufficientData', 'data_version', 'ALE_EXPLAIN_V1',
  'Last-Event-ID', 'SETNX', 'INCR', 'ale_outbox'];
for (const n of need) ok(txt.includes(n), `包含 ${n}`);

process.exit(fail ? 1 : 0);
