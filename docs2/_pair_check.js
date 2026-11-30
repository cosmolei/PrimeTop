// 服务端学生向学习引擎/服务 ↔ 客户端页面 关键词配对
const fs = require('fs');
const path = require('path');
const dir = 'D:/Workspace/individual/PrimeTop/docs2';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_'));
const strip = s => s.replace(/^服务端-|^客户端-/, '').replace(/-详细设计\.md$/, '').replace(/\.md$/, '');
const server = files.filter(f => f.startsWith('服务端-')).map(strip);
const clientNames = files.filter(f => f.startsWith('客户端-')).map(strip).join('|');
const e2e = files.filter(f => f.startsWith('端到端')).map(strip).join('|');

// 仅看学生向学习功能型(训练/启蒙/练习/学习类),排除纯基础设施
const infraKw = /平台|架构|规范|策略|框架|总线|管线|治理|防护|调度|编排|容灾|监控|对账|结算|审计|合规|水印|字典|事务|CDC|SLO|混沌|压测|Mock|BFF|网关|SDK|供应商|版权|发票|合同|审核|标注|指标|埋点|实验|种子|图谱构建|图数据库|课标|术语|NLP|敏感词|RLHF|Prompt|评测|回归|微调|Token计量|切换|护栏|注入|复用|复核|溯源|提取|追问|漂移|教材版本一致性|模型版本|上下文窗口|队列|高峰期|安全过滤|异常恢复|适配层|抽象|沙箱|智能体|推理|RAG|向量|嵌入|多跳|追踪|蓝图|细目|测量|统计|督导|司法|协查|风控|反爬虫|验证码|短信|推送通道|公告|资源位|Banner|抽奖|拼团|秒杀|优惠券|兑换码|短链|回调|计费|账单|额度|门控|实名|协议|工单|多端登录|事件|消息队列|异步|延迟任务|进度中心|搜索意图|联想|热搜|召回|排序|冷启动|多样性|茧房|解释|曝光|负载|布鲁姆|事实性|时效|版权到期|紧急下线|质量|备课|教研|教务|成绩管理|转码|字幕|可读性|查重|摘要|切片|有声化|翻译|难度|变体|情境化|认知|负载|优化|视频|数字人|微课|图片|转码|流媒体|多模态|语义|推荐|排序|融合|候选|疲劳|热度|作业总量|协同调控|隐私|去标识|匿名化|数据主体|DSR|值班|OnCall|应急|事故|根因|自愈|混沌|韧性|流水线|容器|K8s|弹性|容量|高可用|故障|演练|巡检|合成|性能|基线|错误预算|权限|角色|RBAC|多租户|私有化|交付|许可|发布|CI|CD|渗透|脱敏|日志|告警|看板|驾驶舱|后台|运营|题库|题目|知识点|教材|课程|资源|章节|导入|解析|结构化|组装|下线|预警|检测|验证|准确性|决策|标签|讲解策略|策略库|数字人|播报|素材|字幕|召回|破壁|加权|调控|总量|管控|治理|对账|归因|统计|基线|波动|边界|频控|到期|触发|同步|语义查询|集成|接入|主体权利|误充值|展示|工作台|生产|运维|管理/;

const miss = [];
for (const s of server) {
  if (infraKw.test(s)) continue;
  // 取服务端主题前8字内的所有4字窗口,检查客户端名是否包含
  let hit = false;
  for (let i = 0; i + 4 <= Math.min(s.length, 12) && !hit; i++) {
    const w = s.substr(i, 4);
    if (clientNames.includes(w)) hit = true;
  }
  // 同时接受端到端链路文档作为配对
  if (!hit) {
    for (let i = 0; i + 4 <= Math.min(s.length, 12) && !hit; i++) {
      if (e2e.includes(s.substr(i, 4))) hit = true;
    }
  }
  if (!hit) miss.push(s);
}
console.log('未配对服务端文档(学生向候选):', miss.length);
for (const m of miss) console.log(' -', m);
