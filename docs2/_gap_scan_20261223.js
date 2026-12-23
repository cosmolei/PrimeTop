// 2026-12-23 缺口扫描:候选域关键词在 docs2 文件名与内容中的覆盖统计
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));

const candidates = [
  { domain: '绕口令', kws: ['绕口令'] },
  { domain: '手抄报', kws: ['手抄报', '黑板报', '小报'] },
  { domain: '节日节气', kws: ['节气', '春节', '中秋节', '端午节', '清明节', '传统节日', '元宵节'] },
  { domain: '正念/情绪训练', kws: ['正念', '冥想', '呼吸训练', '情绪管理', '放松训练'] },
  { domain: '自然观察', kws: ['自然观察', '植物识别', '观鸟', '标本'] },
  { domain: '记忆法训练', kws: ['记忆法', '记忆宫殿', '联想记忆', '数字编码', '记忆术'] },
  { domain: '国际象棋', kws: ['国际象棋', 'chess960', '王车易位', '吃过路兵', '升变'] },
  { domain: '跳棋/军棋/斗兽棋', kws: ['跳棋', '军棋', '斗兽棋', '飞行棋', '陆战棋'] },
  { domain: '编程竞赛/信奥', kws: ['信息学奥赛', 'CSP', 'NOIP', '蓝桥杯', '编程竞赛', '算法竞赛'] },
  { domain: '朗诵/播音主持', kws: ['朗诵', '播音主持', '配音朗诵', '诗歌朗诵'] },
  { domain: '戏剧/课本剧', kws: ['课本剧', '戏剧', '剧本', '角色扮演表演', '舞台剧'] },
  { domain: '漫画/绘本创作', kws: ['漫画创作', '绘本创作', '四格漫画', '分镜', '连环画'] },
  { domain: '应用文写作', kws: ['应用文', '请假条', '通知写作', '书信', '说明书'] },
  { domain: '说明文/议论文专项', kws: ['说明文', '议论文', '文体训练'] },
  { domain: '小语种', kws: ['日语', '韩语', '法语', '德语', '西班牙语', '小语种'] },
  { domain: '应急救护', kws: ['急救', '心肺复苏', '海姆立克', '止血包扎', '应急救护'] },
  { domain: '防欺凌', kws: ['欺凌', '霸凌', '校园暴力', '防欺负'] },
  { domain: '青春期教育', kws: ['青春期', '生理期', '生长发育', '变声期'] },
  { domain: '专注力训练', kws: ['专注力训练', '注意力训练', '舒尔特', '抗干扰'] },
  { domain: '硬笔书法考级', kws: ['书法考级', '硬笔书法', '书法等级'] },
  { domain: '围棋进阶/定式', kws: ['定式', '布局', '官子', '死活', '手筋'] },
  { domain: '象棋残局/古谱', kws: ['残局', '古谱', '橘中秘', '梅花谱', '杀法'] },
  { domain: '拼图/七巧板', kws: ['七巧板', '拼图', 'tangram', '鲁班锁', '九连环'] },
  { domain: '科学小实验(家庭)', kws: ['家庭实验', '小实验', '科学小制作', '动手实验'] },
  { domain: '地理研学/地图技能', kws: ['野外考察', '地图技能', '方向辨别', '等高线'] },
  { domain: '历史时空/年代学', kws: ['年代学', '历史年表', '朝代歌', '纪年', '公元纪年'] },
  { domain: '军训/国防教育', kws: ['军训', '国防教育', '军事知识', '队列'] },
  { domain: '校园生活技能', kws: ['值日', '班干部', '同学矛盾', '师生关系'] },
  { domain: '谜语/字谜/灯谜', kws: ['谜语', '字谜', '灯谜', '脑筋急转弯', '猜谜'] },
  { domain: '对联/春联', kws: ['对联', '春联', '楹联', '对仗'] },
  { domain: '少儿财商', kws: ['财商', '理财', '零花钱', '储蓄', '金钱观'] },
  { domain: '天文启蒙', kws: ['天文', '观星', '太阳系', '行星', '星座', '日食', '望远镜'] },
  { domain: '毛笔/软笔书法', kws: ['毛笔', '软笔', '书法', '中锋', '提按', '碑帖'] },
  { domain: '演讲/口才', kws: ['演讲', '口才', '主持', '辩论', '即兴表达', '当众讲话'] },
  { domain: '快速阅读', kws: ['快速阅读', '速读', '扫读', 'skimming', 'scanning'] },
  { domain: '劳动/烹饪', kws: ['劳动教育', '烹饪', '做饭', '收纳', '整理', '家务'] },
  { domain: '机器人/开源硬件', kws: ['机器人', 'Arduino', 'micro:bit', '传感器', '开源硬件', '单片机'] },
  { domain: '媒介素养', kws: ['媒介素养', '信息素养', '媒体素养', '新闻辨别', '谣言识别'] },
  { domain: '研学', kws: ['研学'] },
  { domain: '非遗文化', kws: ['非遗', '非物质文化遗产', '剪纸', '皮影', '京剧', '昆曲', '脸谱'] },
  { domain: '红色文化/党史', kws: ['党史', '红色文化', '革命故事', '爱国教育'] },
  { domain: '人工智能通识', kws: ['人工智能通识', 'AI素养', 'AI通识'] },
  { domain: '中医药文化', kws: ['中医药', '中草药', '经络', '穴位', '中医'] },
  { domain: '法治教育/普法', kws: ['法治教育', '普法', '未成年人保护法', '民法典', '宪法'] },
  { domain: '健康教育/营养', kws: ['健康教育', '营养', '食品安全', '均衡饮食'] },
  { domain: '方言/地方文化', kws: ['方言', '地方文化', '民俗'] },
  { domain: '环保教育/生态文明', kws: ['环保教育', '生态文明', '垃圾分类', '碳中和'] },
];

const results = [];
for (const c of candidates) {
  let fileHits = [];
  let contentFiles = new Set();
  for (const f of files) {
    for (const kw of c.kws) {
      if (f.includes(kw)) { fileHits.push(f); break; }
    }
    try {
      const txt = fs.readFileSync(path.join(dir, f), 'utf8');
      for (const kw of c.kws) {
        if (txt.includes(kw)) { contentFiles.add(f); break; }
      }
    } catch (e) {}
  }
  results.push({ domain: c.domain, fileNameHits: fileHits.length, contentFileHits: contentFiles.size, sampleFiles: [...contentFiles].slice(0, 4) });
}

results.sort((a, b) => (a.fileNameHits - b.fileNameHits) || (a.contentFileHits - b.contentFileHits));
for (const r of results) {
  console.log(`${r.domain}\t文件名命中:${r.fileNameHits}\t内容命中文件数:${r.contentFileHits}\t样例:${r.sampleFiles.join(' | ')}`);
}
