const fs = require('fs');
const path = require('path');
const dir = 'D:\\Workspace\\individual\\PrimeTop\\docs2';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));

// candidate topics: [label, [keywords for filename match], [keywords for content match]]
const candidates = [
  ['劳动教育/烹饪/收纳/种植', ['劳动', '烹饪', '收纳', '种植', '家政'], ['劳动教育', '劳动课', '任务群', '烹饪与营养', '整理与收纳']],
  ['天文启蒙/星空', ['天文', '星空', '观星'], ['天文启蒙', '太阳系', '星座观测']],
  ['少儿财商/理财启蒙', ['财商', '理财'], ['财商启蒙', '少儿理财', '金钱观']],
  ['法治教育/普法', ['法治', '普法', '法律启蒙'], ['法治教育', '普法教育', '未成年人保护法']],
  ['演讲口才/辩论', ['演讲', '口才', '辩论'], ['演讲训练', '口才训练', '辩论赛']],
  ['毛笔书法/软笔', ['毛笔', '软笔', '书法'], ['毛笔书法', '软笔书法', '书法考级']],
  ['研学/综合实践', ['研学', '综合实践', '营地'], ['研学旅行', '综合实践活动']],
  ['人工智能通识/AI素养', ['AI通识', '人工智能启蒙', 'AI素养'], ['人工智能通识', 'AI素养', '认识人工智能']],
  ['中医药文化', ['中医', '中药', '本草'], ['中医药文化', '本草启蒙']],
  ['国际象棋', ['国际象棋'], ['国际象棋']],
  ['快速阅读/速读', ['速读', '快速阅读'], ['快速阅读训练', '速读训练']],
  ['记忆法/记忆宫殿', ['记忆法', '记忆宫殿'], ['记忆宫殿', '记忆术', '联想记忆法']],
  ['机器人/开源硬件', ['机器人', '开源硬件', '单片机'], ['机器人编程', '开源硬件', '单片机']],
  ['健康教育/营养', ['健康教育', '营养', '近视防控'], ['健康教育课程', '营养健康', '口腔健康']],
  ['方言/地方文化', ['方言', '地方文化'], ['方言保护', '地方文化']],
  ['青春期教育', ['青春期'], ['青春期教育', '青春期健康']],
  ['国防教育/军训', ['国防', '军训'], ['国防教育', '军训']],
  ['环保教育/生态文明', ['环保', '生态文明', '垃圾分类'], ['环保教育', '生态文明教育', '垃圾分类']],
];

const contents = new Map();
for (const f of files) {
  try { contents.set(f, fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) {}
}

const out = [];
for (const [label, fnKeys, ctKeys] of candidates) {
  const fnHits = files.filter(f => fnKeys.some(k => f.includes(k)));
  let ctCount = 0; const ctSamples = [];
  for (const [f, c] of contents) {
    if (ctKeys.some(k => c.includes(k))) { ctCount++; if (ctSamples.length < 3) ctSamples.push(f); }
  }
  out.push(`${label}\t文件名命中=${fnHits.length}\t内容命中=${ctCount}\t样例:${fnHits.concat(ctSamples).slice(0, 4).join(' | ')}`);
}
fs.writeFileSync(path.join(dir, '_gap_scan_20261208.txt'), out.join('\n'), 'utf8');
console.log(out.join('\n'));
