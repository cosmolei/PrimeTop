# 客户端-人工智能通识启蒙与AI素养训练页面架构与交互设计 详细设计

> **文档版本**: v1.0
> **创建日期**: 2026-12-22
> **批次**: 批次八十八
> **符号码**: `ALEC-001 ~ ALEC-028` + `ALEC-500`(与服务端 `46600-46627` 在用码 1:1 映射,零新增数字错误码)
> **文档状态**: 正式版
> **所属域**: 素养通识域 · 人工智能通识子域 · 客户端页面层

---

## 1. 概述

### 1.1 定位与背景

本文档为 **人工智能通识启蒙与AI素养训练引擎(ALE)** 的客户端页面层权威设计,兑现《服务端-人工智能通识启蒙与AI素养训练引擎》§1.3 R12/§16 R12 登记的"客户端 AI 通识页面(实验室/演练/公约)列为后续批次"缺口。经全库扫描确认:"人工智能通识/AI 通识/AI 素养训练"的客户端页面层此前**零覆盖**(媒介素养 MLE 客户端页面与财商 FLE 客户端页面已存在,均不含本域入口)。

**客户端核心职责**:

1. 七题型(ALE_SELECT/MULTI/MATCH/SORT/CLASSIFY/FLOW/SCENARIO)的统一渲染与交互采集
2. 体验实验室的参数化配置 UI(仅离散档位,UI-G4)与预计算结果可视化
3. 识别演练剧本的回合式渲染(虚构材料)与破绽双段作答
4. 提示词任务的模板填空交互(自由槽本地预检,UI-G11)
5. AI 使用公约的学生签署与家长联签(家长门一次性授权)
6. 六维素养画像雷达(最小样本量不足时诚实降级,不造假数据)

### 1.2 学段梯度与客户端硬约束

| 学段 | 客户端开放范围 | 交互策略 |
|---|---|---|
| PRE(3-6 岁) | 仅 `/ale` 首页图形卡(AI_COG)+ 亲子共学入口;**零麦克风/零相机/零自由文本输入**(UI-G5 红线) | 大图卡、语音引导(TTS 播放知识卡朗读版)、家长陪同模式 |
| G1-G2 | + AI_ETHICS 启蒙(隐私小卫士)、ALE_MATCH/ALE_CLASSIFY 题型、知识卡 | 拖拽配对、大按钮、即时鼓励 |
| G3-G6 | 全开(实验室/演练/提示词任务/公约) | 完整训练闭环 |
| G7-G9 | + ML_BASIC 子域、ALE_FLOW 流程编排题型 | 高密度信息、专业表述 |

**服务端权威,客户端禁本地裁决**(UI-G9):

- 学段开放矩阵(服务端 46608 为最终裁决,客户端仅做入口置灰提示,禁本地闸门拒绝请求)
- 防沉迷时段(服务端 46621 fail-closed,客户端不预判、不缓存放行)
- 实验日限/演练日限(服务端 46612/46615 语义帧,客户端禁本地计数判定)
- 公约状态(服务端 46618 引导帧,客户端拉取状态渲染入口,禁本地推断已签)
- 内容版本(服务端 46609,客户端收到后整页刷新重拉)

### 1.3 权威边界(与相邻客户端模块分工)

| 契约号 | 权威方 | 本文档角色 | 约定 |
|---|---|---|---|
| R1 | **本文档** | ALE 域客户端页面层权威 | 七题型渲染器/实验室参数 UI/演练播放器/公约签署交互的客户端 SSOT |
| R2 | 客户端组件库 | 基础组件(按钮/卡片/弹窗/骨架屏) | 复用设计系统组件,不重复定义 |
| R3 | 客户端主题引擎 | 分龄视觉参数 | 学段梯度配色/字号从主题引擎读取,本文档只定义结构 |
| R4 | 服务端 ALE 引擎 | 判题/掌握度/画像/状态机数据权威 | 客户端零本地判分(UI-G1),答案键零驻留(UI-G2) |
| R5 | 统一家长门客户端组件 | 家长授权交互 | 联签走 `X-Parent-Grant-Token` 标准组件,本文档定义业务参数 |
| R6 | 客户端埋点体系 | 埋点通道 | 本文档定义 module=ale 事件白名单,上报通道复用 |
| R7 | SSE 流式响应客户端引擎 | 流式通道 | 讲解 SSE 复用统一 SSE 客户端,本文档定义帧消费规约 |
| R8 | 客户端防沉迷执行层 | 防沉迷客户端执行 | 本域只消费 46621/46622 语义帧,零裁决逻辑 |
| R9 | 学习内容统一卡片系统 | 知识卡外形 | 知识卡列表复用统一卡片,进入本域后按本文档渲染正文 |
| R10 | 客户端路由系统 | 路由注册 | `/ale/*`、`/parent/ale/*` 路由挂到主框架 Shell |
| R11 | 本地持久层 | 草稿/缓存 | 会话草稿与首页缓存走本地持久层规范,含加密与注销清理 |
| R12 | 端到端流程设计-人工智能通识完整链路 | 后续批次 | 服务端(批次六十七)+ 客户端(本文档,批次八十八)就绪后,E2E 链路文档列为后续批次 |

### 1.4 名词约定

| 术语 | 客户端语义 |
|---|---|
| 语义帧 | HTTP 200 但业务码非 0 的响应(46605/46606/46607/46611/46612/46613/46615/46617/46618/46620/46621/46623),客户端按码渲染中性 UI,不弹错误 |
| 引导帧 | 语义帧的一种(46617/46618),渲染引导性 UI(跳转签署页/输入提示),禁止报错式呈现 |
| 诚实渲染 | 服务端未下发的能力(如额度尽/样本不足)以中性文案呈现,禁客户端伪造数据填充 |
| 离散档位 | 实验参数仅允许 param_spec 枚举值,客户端用档位选择器渲染,禁自由数值输入 |

## 2. 信息架构与路由

### 2.1 学生端路由(`/ale/*`)

| # | 路由 | 页面 | 对应服务端 API |
|---|---|---|---|
| 1 | `/ale` | AI 通识首页:六子域入口、六维雷达缩略、每日一题卡、实验室/演练/公约入口 | #8 #16 #17 #18 |
| 2 | `/ale/daily` | 每日一题页(轻会话,1 题) | #8 #1(mode=DAILY) #4 #5 |
| 3 | `/ale/session` | 会话核心页(LEARN/REVIEW/DRILL 共用容器,七题型渲染器宿主) | #1 #3 #4 #6 |
| 4 | `/ale/session/summary` | 结算页(正确率/维度增量/复习回环/激励弹窗由激励中心统一渲染) | #2 #5 |
| 5 | `/ale/cards` | 知识卡列表(六子域筛选) | #7 |
| 6 | `/ale/cards/:code` | 知识卡详情(图文+交互点;AI 讲解悬浮窗复用全局浮窗) | #7 |
| 7 | `/ale/labs` | 体验实验室列表(学段过滤后)+ 今日剩余次数(服务端下发) | #9 |
| 8 | `/ale/labs/:id` | 实验参数配置与运行页(档位选择器+运行) | #10 #11 |
| 9 | `/ale/lab-runs/:id` | 实验结果页(指标+图表快照+概念锚点) | #11 |
| 10 | `/ale/drills` | 识别演练剧本列表(深度伪造/AIGC 分类签) | #12 |
| 11 | `/ale/drills/:id` | 演练播放页(剧本 turns 渲染→decisionPoint→双段作答) | #13 #3 #4 |
| 12 | `/ale/prompt-tasks` | 提示词任务列表(未签公约置灰+引导) | #14 |
| 13 | `/ale/prompt-tasks/:id` | 模板填空任务页(槽位输入+快照输出展示) | #15 |
| 14 | `/ale/pledge` | AI 使用公约签署页(学生签→家长联签引导) | #17 #18 |
| 15 | `/ale/profile` | 六维素养画像雷达页(样本不足诚实降级) | #16 |

### 2.2 家长端路由(`/parent/ale/*`)

| # | 路由 | 页面 | 对应服务端 API |
|---|---|---|---|
| 16 | `/parent/ale/report` | AI 素养周报(聚合级数据,**零题目/零作答原文/零学生输入文本**可见) | #19 |
| 17 | `/parent/ale/pledge` | 公约联签页(家长门授权→countersign) | #20 |
| 18 | `/parent/ale/lab-runs` | 孩子实验记录列表(仅实验标题/时间/概念锚点,零参数明细中的个人信息) | #21 |

### 2.3 嵌入组件

| 组件 | 宿主 | 说明 |
|---|---|---|
| `AleDailyCard` | 首页工作台 | 每日一题卡:未做显示题干首行+「今日一题」CTA;已做(46606 幂等帧命中)显示「已完成」;服务端时间权威,跨天由首页聚合刷新(禁本地跨天倒计时) |
| `AlePledgeBanner` | `/ale` 首页顶部 | 公约未签署且学段≥G3 时常驻:「和你的约定还差一步」(引导帧 46618 的客户端预渲染,点击进 `/ale/pledge`) |

### 2.4 导航结构

- 学生端:`/ale` 为容器页(底部无独立导航,复用 App Shell 主导航);详情页左上角返回容器。
- 从 AI 辅导对话/搜索跳转:深链接 `primetop://ale/cards/{code}?from=ai_tutor` 直接进入知识卡详情(回落 `/ale/cards`)。
- 家长端:挂「家长中心」分组下「AI 素养」入口。

## 3. 数据契约(DTO)

### 3.1 会话 DTO

```dart
// 与服务端 §6.2/§6.3 契约冻结(F3)
class AleSessionDto {
  final int sessionId;        // 66001
  final String sessionNo;     // ale-20261208-0001
  final String status;        // CREATED/ACTIVE/SETTLING/SETTLED/ABANDONED/EXPIRED
  final int itemCount;
  final String dataVersion;   // ale-2026.12.1
}

// 题目 DTO:不含答案键(UI-G2,CI 禁词扫描断言)
class AleItemDto {
  final int itemId;
  final String itemType;      // 七题型之一
  final String domain;
  final AleStemDto stem;      // {material, question, images[]}
  final List<AleOptionDto>? options;      // SELECT/MULTI 用(装配期已乱序)
  final AleClassifySpecDto? classifySpec; // ALE_CLASSIFY {buckets[],items[]}
  final AleFlowSpecDto? flowSpec;         // ALE_FLOW {steps[],constraints[]}
  final int difficulty;       // 1-5(展示用)
}

class AleOptionDto {
  final String optionId;
  final String text;
  final String? imageRef;     // snap:// 前缀资源
}

class AleClassifySpecDto {
  final List<AleBucketDto> buckets;   // 桶
  final List<AleClassifyItemDto> items; // 待归置项
}

class AleFlowSpecDto {
  final List<AleFlowStepDto> steps;           // 全量步骤(乱序展示)
  final List<AleFlowConstraintDto> constraints; // {before,after}
}

class AleFlowConstraintDto {
  final String before;
  final String after;
}

// 提交响应(F4):幂等重发(46606)返回首次结果,渲染同构
class AleAnswerResultDto {
  final bool isCorrect;
  final double score;              // 0~1,partial 时 <1
  final Map<String, dynamic> correctAnswer; // 判题后返回,展示解析用
  final Map<String, dynamic> explanation;    // {steps[],misconception}
  final double masteryDelta;
}
```

### 3.2 实验 DTO

```dart
class AleLabDto {
  final int labId;
  final String labType;    // 五类实验
  final String title;
  final AleLabIntroDto intro;      // {goal, steps[], concepts[]}
  final List<AleLabParamSpecDto> paramSpec; // [{key,type,range/options}]
}

class AleLabParamSpecDto {
  final String key;
  final String type;       // enum|int(档位)|bool
  final List<String>? options;   // enum 档位
  final List<int>? intSteps;     // int 档位序列(如 [10,50,100])
}

class AleLabRunResultDto {
  final String status;     // CREATED/SIMULATING/COMPLETED/FAILED/EXPIRED
  final Map<String, num>? metrics;      // {accuracy:0.86}
  final String? chartRef;               // snap://ale/lab/3301/c50
  final List<String>? conceptKeys;      // 概念锚点(链知识卡)
  final String? note;                   // 成长型话术(服务端权威)
}
```

### 3.3 演练剧本 DTO

```dart
class AleScenarioDto {
  final int scenarioId;
  final String drillCategory; // DEEPFAKE_VOICE/DEEPFAKE_IMAGE/AIGC_TEXT/...
  final String title;
  final List<AleScenarioTurnDto> turns;       // 剧本回合
  final AleDecisionPointDto decisionPoint;    // 决策点
}

class AleScenarioTurnDto {
  final int turnNo;
  final String role;          // narrator/system/fiction_actor(虚构人物标签)
  final String contentType;   // text|image_ref|audio_wave|chat_mock
  final String content;       // 文案或 snap:// 引用
  final bool isSynthetic;     // 合成素材恒 true,渲染 AIGC 徽标(C7)
}

class AleDecisionPointDto {
  final int turnNo;           // 到达该回合后推送题目
  final int linkedItemId;     // 关联 ALE_SCENARIO 题(双段判题)
}
```

### 3.4 提示词任务 DTO

```dart
class AlePromptTaskDto {
  final int taskId;
  final String title;
  final String template;            // 含{n}槽位原文
  final List<AleSlotSpecDto> slotSpec; // [{key,label,dictRef?,free,maxLen}]
}

class AleSlotSpecDto {
  final String key;
  final String label;
  final String? dictRef;    // 非空=字典槽(选项选择),空=自由槽
  final bool free;          // 服务端冗余下发,客户端以 dictRef 判空为准
  final int maxLen;
}
```

### 3.5 画像与公约 DTO

```dart
class AleProfileDto {
  final Map<String, double> dims;        // 六维 0~1
  final int sampleCount;
  final bool insufficientData;           // <5 样本,客户端禁渲染雷达(C 诚实)
}

class AlePledgeDto {
  final String status;          // UNSIGNED/STUDENT_SIGNED/COUNTERSIGNED/REVOKED
  final String versionNo;
  final DateTime? studentSignedAt;
  final DateTime? parentSignedAt;
}
```

## 4. 页面详细设计

### 4.1 `/ale` AI 通识首页

**线框(ASCII)**:

```text
┌──────────────────────────────┐
│ AI 通识            [画像雷达] │  顶部:PledgeBanner(条件渲染)
├──────────────────────────────┤
│  六维雷达缩略图(样本不足则   │
│  显示"再完成 N 次训练解锁")  │
├──────────────────────────────┤
│ ┌──────────┐ ┌──────────┐   │
│ │  今日一题 │ │  体验实验 │   │  快捷入口×4
│ │  AleDaily│ │  /ale/labs│   │
│ └──────────┘ └──────────┘   │
│ ┌──────────┐ ┌──────────┐   │
│ │ 识别演练  │ │ AI 公约   │   │
│ │/ale/drills│ │/ale/pledge│  │
│ └──────────┘ └──────────┘   │
├──────────────────────────────┤
│ 知识卡        [全部>]        │
│ [AI是什么][数据从哪来]...    │  横向滑动卡片(复用统一卡片)
├──────────────────────────────┤
│ 六子域训练入口                │
│ [认知][数据][机器学习]...     │  按学段开放矩阵置灰(G3 以下置灰 ML_BASIC)
└──────────────────────────────┘
```

**交互逻辑**:

| 交互 | 行为 | 守卫 |
|---|---|---|
| 入口点击 | 按学段置灰规则渲染(置灰项 tooltip:「小 X 年级再开放」);未置灰直接路由 | 服务端 46608 为最终裁决,客户端置灰仅为体验优化 |
| AleDailyCard 点击 | 未做→`/ale/daily`;已做(服务端帧)→toast「今天的已完成,明天再来」 | 同日多端一致(服务端 SETNX) |
| 雷达缩略图点击 | `insufficientData` → `/ale/profile` 顶部展示诚实文案,不渲染空雷达 | 禁造假 |
| 首页数据 | 并行拉取 #8 #16 #17 #18;任一失败按块降级(卡片级骨架屏/错误重试),不整页失败 | D1 |

### 4.2 `/ale/daily` 每日一题页

**流程**:拉取 #8(每日一题题目)→ 复用会话核心页的**单题渲染器**作答 → 提交 #4 → 展示判定+解析 → 「去训练」CTA 跳 `/ale/session`(LEARN)。

**关键交互**:

- 进入页若服务端返回已作答(幂等帧语义),直接渲染「今日已完成」态+题目回顾(解析可回看)。
- 每日一题为轻会话:客户端本地不维护独立状态机,直接以 mode=DAILY 创建会话后复用主链路。

### 4.3 `/ale/session` 会话核心页(核心容器)

**线框**:

```text
┌──────────────────────────────┐
│ ←  数据与算法启蒙   3/10 [═══]│  顶部:子域名+进度条
├──────────────────────────────┤
│                              │
│        题目渲染区            │  按 itemType 分发渲染器(§5)
│     (七题型渲染器宿主)       │
│                              │
├──────────────────────────────┤
│ [再想想]        [确认作答]   │  底部操作区
└──────────────────────────────┘
作答后:判定动画→解析卡(分步)→[AI讲解(答错)]/[下一题]
```

**交互逻辑**:

| 交互 | 行为 | 守卫 |
|---|---|---|
| 创建会话 | POST #1(Header Idempotency-Key=uuid);防沉迷/公约引导帧(46621/46618)按码渲染中性页 | UI-G5 |
| 拉取题目 | GET #3;ALE_CLASSIFY/FLOW 题 option/step 顺序由服务端乱序下发,客户端原样渲染 | UI-G2 |
| 确认作答 | 按钮双击防抖 500ms;提交 #4 携带 clientRequestId | 幂等 |
| 判定渲染 | `score<1` 时渲染 partial 态(「差一点点」),完整解析折叠展示 misconception | 诚实渲染 |
| AI 讲解 | 答错时出现「听 AI 讲讲思路」;点击订阅 SSE #6;explainId=itemId 会话内去重,断线重入禁重复请求 | UI-G7 |
| 中途退出 | 弹确认「进度不会保存」;确认后丢弃,会话走服务端 ABANDONED | 禁伪造续答 |
| 全部作答 | 自动 POST #5 结算;结算返回前禁重复触发(按钮置灰) | 单飞 |

### 4.4 `/ale/session/summary` 结算页

- 展示:正确率环、各题正误列表(可回看解析)、维度增量文案(服务端下发)。
- 激励弹窗(星星/徽章)由激励中心统一组件渲染,本页只透传事件结果,禁本地造奖励。
- CTA:「复习错题」(跳复习会话 REVIEW)/「再练一组」/「回到首页」。

### 4.5 `/ale/cards` + `/ale/cards/:code` 知识卡

- 列表:六子域 Tab 筛选;卡片复用统一学习内容卡片系统(封面/标题/子域标签/适龄)。
- 详情:分段图文渲染;PRE 学段提供「朗读」按钮(TTS 播放服务端音频或端侧 TTS,按语音服务规范);交互点(`interaction`)渲染为轻互动(翻卡/点选)。
- AI 即时问答悬浮窗:复用全局浮窗 AI 助手组件,上下文注入 `domain=AI_COG&cardCode=xxx`(由服务端编排,客户端只传参)。

### 4.6 `/ale/labs` 体验实验室列表

- 展示实验卡:标题/类型标签/适龄/今日剩余次数(服务端随列表下发,客户端禁本地计数)。
- 46612(日限尽):卡片 CTA 变「明天再来」(中性置灰,非错误)。
- PRE 学段列表为空态:「等上小学再来做实验吧」(服务端已学段过滤,客户端兜底文案)。

### 4.7 `/ale/labs/:id` 实验参数配置与运行页

**线框**:

```text
┌──────────────────────────────┐
│ ← 训练小分类器                │
├──────────────────────────────┤
│ 实验目标:看看特征怎么影响...  │  intro.goal
│ 步骤:①选特征 ②选样本量 ③运行 │  intro.steps
├──────────────────────────────┤
│ 特征选择                      │  paramSpec[0] 档位选择器
│ ( )颜色  ( )形状  (●)颜色+形状│  enum options 渲染
├──────────────────────────────┤
│ 样本量                        │  paramSpec[1] 档位 stepper
│      [10]—[●50]—[100]       │  intSteps 渲染,禁自由输入
├──────────────────────────────┤
│ 概念锚点:[特征][样本量]      │  链知识卡
├──────────────────────────────┤
│        [开始模拟实验]        │  文案恒「模拟实验」(C1)
└──────────────────────────────┘
```

**交互逻辑**:

| 交互 | 行为 | 守卫 |
|---|---|---|
| 参数选择 | 仅渲染 param_spec 内档位;切换时本地预览说明文案(不含结果) | UI-G4 |
| 开始 | 防双击;POST #10(params+clientRequestId)→ 轮询 #11(SIMULATING 态展示动画) | 幂等 |
| 46611(进行中) | 引导「先完成正在进行的实验」,点击跳该 run 结果页 | 单活跃 |
| 46613(参数超范围) | 参数面板抖动+「这个组合暂时不能试」+重置为默认档 | 诚实渲染 |
| 46612(日限) | 整页中性态:「今天的 3 次模拟机会用完啦,明天再来」 | 服务端权威 |

### 4.8 `/ale/lab-runs/:id` 实验结果页

- 展示:指标卡(accuracy 等,百分比格式化)+ 图表快照(chartRef 走统一图片加载框架)+ note(成长型话术原样展示,客户端禁改写)+ 概念锚点链知识卡。
- 禁「你的模型」拥有感表述——服务端 note 已统一「这次模拟实验」口径,客户端不做二次措辞加工(C1)。
- 分享:**本页禁分享按钮**(实验结果仅本人+家长可见,G10/C8)。

### 4.9 `/ale/drills` 识别演练列表

- 分类签:DEEPFAKE_VOICE/DEEPFAKE_IMAGE/AIGC_TEXT/FAKE_PROFILE/PRIVACY_TRAP/BIAS_CASE。
- 每剧本卡:标题+适龄+「识别 N 个破绽」提示;46615(日限尽)后列表可浏览但 CTA 置灰。
- 剧本材料警示条:列表顶部常驻「演练里的声音和图片都是虚构的,用来练习识别」(C2/C5 去敏感化)。

### 4.10 `/ale/drills/:id` 演练播放页

**流程**:渲染 turns(逐回合出现,可点「继续」)→ 到达 decisionPoint → 渲染 ALE_SCENARIO 题(双段:①判断 real/fake/safe/risky ②选择破绽信号 reasonKeys)→ 提交 #4 → 破绽解释库全量展示 → 演练报告(识别率/破绽掌握,零焦虑话术)。

**关键守卫**:

- 合成素材(音频波纹/聊天示意)渲染 `AIGC` 徽标常驻(C7),`isSynthetic=true` 必现。
- 剧本内禁出现真实品牌/平台/账号——命题期保障(G6),客户端 CI 扫描剧本素材资源包禁词(微信/抖音/淘宝等真实平台名)。
- 双段作答:verdict 与 reasonKeys 缺一不可提交;提交后展示两段各自得分(0.6/0.4 权重由服务端判,客户端只展示 score)。
- 退出再入:服务端幂等返回已演进到 decisionPoint 的状态,客户端按服务端进度渲染,禁本地剧本进度缓存断点续播(版本一致性)。

### 4.11 `/ale/prompt-tasks` + `/ale/prompt-tasks/:id` 提示词任务

**列表**:未签公约(46618 预检)整页引导:「先和爸爸妈妈一起签下 AI 使用公约」→ 跳 `/ale/pledge`。

**任务页交互**:

| 交互 | 行为 | 守卫 |
|---|---|---|
| 模板渲染 | template 原文展示,{n} 槽位渲染为输入框/选项(按 slotSpec) | — |
| 字典槽 | 渲染选项选择(禁键盘输入) | UI-G11 |
| 自由槽 | 本地实时预检:长度(>maxLen 红框禁提交)+敏感词本地表(命中即时提示「换个说法」) | 本地预检仅为体验,最终裁决服务端 46617 |
| 提交 | POST #15 → 展示预计算输出快照(outputSnapshot)+ teachPoint | 学生输入不触达真实模型(G9),客户端禁调任何 LLM |
| 46617 | 红框定位到问题槽位+服务端 message 提示,不清空其他槽 | 引导帧 |

### 4.12 `/ale/pledge` AI 使用公约签署页

**流程**:展示公约文本(版本化 versionNo)→ 学生勾选「我承诺」→ POST #17(学生签)→ 状态 STUDENT_SIGNED → 引导「请爸爸妈妈确认」→ 生成家长门授权请求(标准组件)→ 家长端联签(#20)→ 轮询 #18 至 COUNTERSIGNED → 庆祝动效+解锁 AI_CREATE/实验入口。

**关键守卫**:

- 公约文本由服务端下发(禁客户端硬编码文本,版本升级即时生效)。
- 家长联签前学生可反复进入页面查看签署进度(幂等)。
- REVOKED 态(家长撤回):入口即时关闭提示「公约需要重新确认」,AI_CREATE/实验/提示词任务入口置灰,禁本地缓存放行状态。

### 4.13 `/ale/profile` 六维画像雷达页

- `insufficientData=true`:渲染「完成 5 次训练后解锁你的 AI 素养雷达」+ 进度(服务端下发 sampleCount),**禁渲染空雷达或假数据**(诚实渲染红线)。
- 正常:六维雷达图(复用学习数据可视化图表组件)+ 每维最近一次训练时间+建议入口(链对应子域训练)。
- 零排名:本页无任何同伴/班级对比数据展示(C6),服务端不下发,客户端禁请求。

### 4.14 家长端三页

| 页面 | 要点 |
|---|---|
| `/parent/ale/report` | 周报:六维趋势(周环比)/训练次数/实验概念锚点覆盖/公约状态;**零题目原文、零作答详情、零学生自由输入文本**(可见性矩阵,服务端裁剪);AI 亲子建议(LLM 生成,含 AIGC 徽标)失败降级静态模板 |
| `/parent/ale/pledge` | 家长门一次性 Grant Token → POST #20(version CAS);46604 冲突时重拉状态渲染;联签后回执(孩子端入口解锁) |
| `/parent/ale/lab-runs` | 列表:实验标题/完成时间/概念锚点;详情只读结果页同学生端但禁操作;零参数明细展示(防实验参数构成侧写,C8) |

## 5. 七题型渲染器(关键代码)

### 5.1 渲染器注册表(零本地判分 UI-G1)

```dart
// lib/modules/ale/quiz/ale_quiz_renderers.dart
// CI 禁词扫描断言:本文件全库禁出现 correctAnswer/answerKey/isCorrect = 本地赋值
typedef AleRenderer = Widget Function(AleItemDto item, AleAnswerDraftController draft);

final Map<String, AleRenderer> aleRenderers = {
  'ALE_SELECT':   (item, draft) => AleSelectRenderer(item: item, draft: draft),
  'ALE_MULTI':    (item, draft) => AleMultiRenderer(item: item, draft: draft),
  'ALE_MATCH':    (item, draft) => AleMatchRenderer(item: item, draft: draft),
  'ALE_SORT':     (item, draft) => AleSortRenderer(item: item, draft: draft),
  'ALE_CLASSIFY': (item, draft) => AleClassifyRenderer(item: item, draft: draft),
  'ALE_FLOW':     (item, draft) => AleFlowRenderer(item: item, draft: draft),
  'ALE_SCENARIO': (item, draft) => AleScenarioRenderer(item: item, draft: draft),
};

class AleQuizContainer extends StatelessWidget {
  final AleItemDto item;
  final AleAnswerDraftController draft;
  @override
  Widget build(BuildContext context) {
    final render = aleRenderers[item.itemType];
    if (render == null) {
      // 未知题型:诚实错误态,禁猜测渲染(版本不一致 46609 由外层处理)
      return const AleUnknownItemView();
    }
    return render(item, draft);
  }
}
```

### 5.2 作答草稿控制器(采集层,零判定层)

```dart
// lib/modules/ale/quiz/ale_answer_draft_controller.dart
class AleAnswerDraftController extends ChangeNotifier {
  AleAnswerDraftController(this.item);
  final AleItemDto item;
  final Map<String, dynamic> _answer = {};

  // SELECT: {"selected":"B"}  MULTI: {"selected":["A","C"]}
  // MATCH: {"pairs":{"left1":"right2",...}}  SORT: {"sequence":["s3","s1","s2"]}
  // CLASSIFY: {"buckets":{"bucketA":["i1","i4"],...}}
  // FLOW: {"sequence":["collect","clean","train",...]}
  // SCENARIO: {"verdict":"fake","reasonKeys":["rf_urgency","rf_private"]}

  bool get canSubmit {
    switch (item.itemType) {
      case 'ALE_SELECT': return _answer['selected'] != null;
      case 'ALE_MULTI':  return (_answer['selected'] as List?)?.isNotEmpty ?? false;
      case 'ALE_MATCH':  return _completePairs();
      case 'ALE_SORT':
      case 'ALE_FLOW':   return _completeSequence();
      case 'ALE_CLASSIFY': return _allItemsPlaced();
      case 'ALE_SCENARIO': return _answer['verdict'] != null &&
          (_answer['reasonKeys'] as List?)?.isNotEmpty == true;
      default: return false;
    }
  }

  Map<String, dynamic> payload() => Map.unmodifiable(_answer);
  // 提交前零判定逻辑:本类不存在 correct/score/判断字段
}
```

### 5.3 会话主控制器

```dart
// lib/modules/ale/session/ale_session_controller.dart
class AleSessionController extends ChangeNotifier {
  AleSessionController(this._repo);
  final AleRepository _repo;

  AleSessionDto? session;
  List<AleItemDto> items = [];
  int currentIndex = 0;
  AleAnswerDraftController? draft;
  bool submitting = false;
  AleAnswerResultDto? lastResult;
  final _sseGuard = <int>{}; // explainId 去重(UI-G7)

  Future<void> create({required String mode, List<String>? domainScope}) async {
    final dto = await _repo.createSession(mode: mode, domainScope: domainScope);
    session = dto;
    items = await _repo.fetchItems(dto.sessionId);
    _enterItem(0);
    notifyListeners();
  }

  Future<void> submit() async {
    if (submitting || draft == null || !draft!.canSubmit) return;
    submitting = true;
    notifyListeners();
    try {
      final item = items[currentIndex];
      final result = await _repo.submitAnswer(
        session!.sessionId,
        item.itemId,
        draft!.payload(),
        durationMs: _elapsedMs,
        clientRequestId: const Uuid().v7(),
      );
      lastResult = result; // 46606 幂等帧:服务端返回首次结果,渲染同构
    } on AleSemanticException catch (e) {
      // 46607 结算后提交/46605 过期:导航结算页/首页,禁本地重试
      if (e.code == 46607 || e.code == 46605) { toSummary(); return; }
      rethrow;
    } finally {
      submitting = false;
      notifyListeners();
    }
  }

  Future<void> explain() async {
    final item = items[currentIndex];
    if (_sseGuard.contains(item.itemId)) return; // 断线重入禁重复请求
    _sseGuard.add(item.itemId);
    try {
      await _repo.explainStream(session!.sessionId, item.itemId).forEach((frame) {
        if (frame.event == 'chunk') appendExplainText(frame.data['text']);
        if (frame.event == 'done') {
          final code = frame.data['code'] as int?;
          if (code == 46620 || code == 46623) {
            // 诚实降级:渲染静态解析,禁客户端自调 LLM 补讲(UI-G7)
            showStaticExplanation();
          }
        }
      });
    } finally { _sseGuard.remove(item.itemId); }
  }

  void _enterItem(int index) {
    currentIndex = index;
    draft = AleAnswerDraftController(items[index]);
    lastResult = null;
  }
}
```

### 5.4 实验室控制器(离散档位 UI-G4)

```dart
// lib/modules/ale/lab/ale_lab_controller.dart
class AleLabController extends ChangeNotifier {
  AleLabController(this._repo);
  final AleRepository _repo;
  AleLabDto? lab;
  final Map<String, dynamic> _params = {};
  AleLabRunResultDto? result;
  bool running = false;

  void initParams(AleLabDto l) {
    lab = l;
    _params.clear();
    for (final p in l.paramSpec) {
      // 默认档位:首选项;自由数值禁入(UI-G4)
      _params[p.key] = p.options?.first ?? p.intSteps?.first;
    }
  }

  void setParam(String key, dynamic value) {
    final spec = lab!.paramSpec.firstWhere((p) => p.key == key);
    final valid = spec.options?.contains(value) ?? spec.intSteps?.contains(value) ?? false;
    if (!valid) return; // 超范围档位禁选(服务端 46613 兜底)
    _params[key] = value;
    notifyListeners();
  }

  Future<void> run() async {
    if (running) return;
    running = true;
    notifyListeners();
    try {
      final run = await _repo.startLabRun(lab!.labId, _params);
      result = await _repo.pollLabRun(run.runId); // SIMULATING→COMPLETED
      // FAILED(快照缺失)渲染「实验开小差了」中性态,禁重试风暴
    } on AleSemanticException catch (e) {
      if (e.code == 46611) { /* 跳进行中实验 */ }
      if (e.code == 46612 || e.code == 46613) { /* 中性提示,参数面板可改 */ }
      rethrow;
    } finally {
      running = false;
      notifyListeners();
    }
  }
}
```

### 5.5 演练播放器控制器

```dart
// lib/modules/ale/drill/ale_drill_player_controller.dart
class AleDrillPlayerController extends ChangeNotifier {
  AleDrillPlayerController(this._repo);
  final AleRepository _repo;
  AleScenarioDto? scenario;
  int turnCursor = 0;
  bool atDecisionPoint = false;

  Future<void> load(int scenarioId) async {
    scenario = await _repo.fetchScenario(scenarioId);
    turnCursor = 0; // 服务端幂等可返回已演进进度,以服务端为准
    notifyListeners();
  }

  void nextTurn() {
    final dp = scenario!.decisionPoint;
    if (turnCursor + 1 >= dp.turnNo) {
      atDecisionPoint = true; // 渲染双段题(§5.1 SCENARIO 渲染器)
    } else {
      turnCursor++;
    }
    notifyListeners();
  }

  // 合成素材渲染规约:turn.isSynthetic==true 必渲染 AIGC 徽标(C7 常驻)
  bool get badgeVisible => scenario!.turns[turnCursor].isSynthetic;
}
```

### 5.6 提示词任务控制器(本地预检 UI-G11)

```dart
// lib/modules/ale/prompt/ale_prompt_task_controller.dart
class AlePromptTaskController extends ChangeNotifier {
  AlePromptTaskController(this._repo);
  final AleRepository _repo;
  AlePromptTaskDto? task;
  final Map<String, String> _slots = {};
  String? slotError; // 本地预检仅体验层,最终裁决服务端 46617

  static const _localSensitiveHints = ['真实姓名', '学校名称', '电话', '住址'];

  void setSlot(String key, String value) {
    final spec = task!.slotSpec.firstWhere((s) => s.key == key);
    if (value.length > spec.maxLen) {
      slotError = '太长了,简单说就好';
      notifyListeners();
      return;
    }
    for (final w in _localSensitiveHints) {
      if (value.contains(w)) {
        slotError = '不要填写$w哦'; // 本地表仅覆盖常见提示,服务端全量双检
        notifyListeners();
        return;
      }
    }
    slotError = null;
    _slots[key] = value;
    notifyListeners();
  }

  Future<AlePromptSubmissionResult> submit() async {
    final res = await _repo.submitPrompt(task!.taskId, _slots);
    // 展示 outputSnapshot(预计算) + teachPoint;客户端禁调 LLM 生成输出(G9)
    return res;
  }
}
```

### 5.7 路由守卫

```dart
// lib/modules/ale/ale_route_guard.dart
class AleRouteGuard {
  static Future<String?> guard(String route, AlePledgeDto pledge, String stage) async {
    // 46621/46622 语义帧:防沉迷与注销中,所有写操作路由 fail-closed
    // 提示词任务与 AI_CREATE:公约前置(46618 引导,服务端最终裁决)
    if (route.startsWith('/ale/prompt-tasks') &&
        (pledge.status == 'UNSIGNED' || pledge.status == 'REVOKED')) {
      return '/ale/pledge'; // 引导帧预路由,服务端兜底 46618
    }
    // PRE 学段实验/演练:入口在首页已置灰,深链接兜底跳转首页(服务端 46608 最终裁决)
    if (stage == 'PRE' &&
        (route.startsWith('/ale/labs') || route.startsWith('/ale/drills'))) {
      return '/ale';
    }
    return null;
  }
}
```

## 6. 状态机与守卫

### 6.1 会话镜像状态机(客户端)

```mermaid
stateDiagram-v2
    [*] --> Loading: 创建会话
    Loading --> Active: 拉题成功
    Loading --> Blocked: 46621/46618 语义帧
    Blocked --> [*]: 中性提示页
    Active --> Judged: 单题判定返回
    Judged --> Active: 下一题
    Active --> Settling: 全部作答/46607
    Settling --> Summary: 结算成功
    Settling --> Recoverable: 网络失败
    Recoverable --> Settling: 重试(幂等)
    Active --> Abandoned: 确认退出
    Abandoned --> [*]
    Summary --> [*]
```

### 6.2 实验运行镜像状态机(客户端)

```mermaid
stateDiagram-v2
    [*] --> Config: 进入实验页
    Config --> Running: 开始模拟实验
    Running --> Result: COMPLETED
    Running --> Limited: 46611/46612/46613
    Limited --> Config: 参数可改(46613)
    Limited --> [*]: 日限/互斥(中性态)
    Result --> [*]
```

### 6.3 演练播放状态机(客户端)

```mermaid
stateDiagram-v2
    [*] --> Playing: 剧本回合推进
    Playing --> Decision: 到达 decisionPoint
    Decision --> Report: 双段提交返回
    Report --> [*]
```

### 6.4 公约签署状态机(客户端镜像)

```mermaid
stateDiagram-v2
    [*] --> Unsigned: 初始
    Unsigned --> StudentSigned: 学生签署成功
    StudentSigned --> WaitingParent: 等待家长确认
    WaitingParent --> Countersigned: 家长联签成功(轮询)
    WaitingParent --> StudentSigned: 46604 冲突重拉
    Countersigned --> Revoked: 家长撤回(事件推送)
    Revoked --> Unsigned: 入口关闭引导重签
```

### 6.5 守卫总表(UI-G)

| 守卫 | 规则 | 失败处理 |
|---|---|---|
| UI-G1 | 零本地判题:渲染器与控制器不存在任何判分逻辑 | CI 静态扫描(`isCorrect\s*=`/`score\s*=` 禁词)+代码评审红线 |
| UI-G2 | 答案键零驻留:题目 DTO 无答案键字段;判题后 correctAnswer 只进判定展示组件内存,禁落盘/禁打印日志 | CI 禁词扫描(correctAnswer 仅允许出现于结果展示文件白名单) |
| UI-G3 | 单活跃会话/单活跃实验:同域重进先完成或确认放弃 | 服务端 46611 兜底;本地路由栈去重 |
| UI-G4 | 实验参数仅离散档位:渲染器只产 param_spec 枚举值 | 46613 服务端兜底 |
| UI-G5 | 防沉迷/注销 fail-closed:46621/46622 一律中性提示,禁任何放行路径 | 总红线,不可降级 |
| UI-G6 | 家长门一次性 Grant Token:联签授权票据即用即焚,禁落盘缓存 | 标准家长门组件约束 |
| UI-G7 | SSE 讲解断线重入禁重复请求(explainId 去重);额度尽/拦截(46620/46623)只渲染静态解析,禁客户端自调 LLM 补讲 | 审计红线 |
| UI-G8 | 合成素材 AIGC 徽标常驻(isSynthetic=true 必渲染);剧本素材禁真实品牌(资源包禁词表) | CI 资源包禁词扫描 |
| UI-G9 | 时段/日限/版本/适龄等判定全部服务端权威:客户端只做入口置灰体验优化,禁本地闸门拦截请求 | 46608/46612/46615/46609 服务端兜底 |
| UI-G10 | 零排名零榜单+零外部链接:本域全部页面禁渲染排行类组件与外链跳转 | C3/C6;深链接仅 primetop:// 内链 |
| UI-G11 | 个人信息本地预检:提示词自由槽长度/常见敏感模式即时提示;本地表仅体验层,最终裁决服务端 46617 | 双检对齐服务端 G9 |
| UI-G12 | 公约状态禁本地缓存放行:每次进入 AI_CREATE 相关入口实时拉取 #18(可 60s 内存缓存,家长撤回事件即时失效) | 46618 兜底 |

## 7. 错误处理与降级

### 7.1 错误码映射(ALEC 符号码,与服务端 46600-46627 一一对应,零新增数字码)

| 服务端码 | 标识 | ALEC | 客户端呈现 |
|---|---|---|---|
| 46600 | ALE_PARAM_INVALID | ALEC-001 | 参数错误通用提示+返回 |
| 46601 | ALE_ITEM_NOT_FOUND | ALEC-002 | 题目失效提示+回列表刷新 |
| 46602 | ALE_ITEM_NOT_PUBLISHED | ALEC-003 | 同 ALEC-002(内容下线) |
| 46603 | ALE_SESSION_NOT_FOUND | ALEC-004 | 会话失效+回首页 |
| 46604 | ALE_STATE_ILLEGAL | ALEC-005 | 状态冲突:重拉状态渲染,禁本地重试写操作 |
| 46605 | ALE_SESSION_EXPIRED | ALEC-006 | 200 语义帧:「时间太久啦,重新开始一组」 |
| 46606 | ALE_ANSWER_DUPLICATE | ALEC-007 | 200 幂等帧:渲染首次结果(同构) |
| 46607 | ALE_ANSWER_AFTER_SETTLE | ALEC-008 | 200 语义帧:直接导航结算页 |
| 46608 | ALE_STAGE_NOT_ALLOWED | ALEC-009 | 403:「这个内容等你大一点再开放」+回首页 |
| 46609 | ALE_CONTENT_VERSION_STALE | ALEC-010 | 409:整页刷新重拉(内容更新提示) |
| 46610 | ALE_LAB_NOT_FOUND | ALEC-011 | 实验失效+回列表 |
| 46611 | ALE_LAB_BUSY | ALEC-012 | 200 语义帧:「先完成正在进行的实验」+跳转 |
| 46612 | ALE_LAB_DAILY_LIMIT | ALEC-013 | 200 语义帧:「今天的 3 次模拟机会用完啦」 |
| 46613 | ALE_LAB_PARAM_OUT_OF_RANGE | ALEC-014 | 200 语义帧:参数面板重置默认档提示 |
| 46614 | ALE_SCENARIO_NOT_FOUND | ALEC-015 | 剧本失效+回列表 |
| 46615 | ALE_DRILL_DAILY_LIMIT | ALEC-016 | 200 语义帧:「今天的识别训练完成啦」 |
| 46616 | ALE_PROMPT_TASK_NOT_FOUND | ALEC-017 | 任务失效+回列表 |
| 46617 | ALE_PROMPT_INPUT_REJECTED | ALEC-018 | 200 引导帧:槽位红框+服务端 message,不清空其他槽 |
| 46618 | ALE_PLEDGE_REQUIRED | ALEC-019 | 200 引导帧:跳公约页(按钮文案「去签署」) |
| 46619 | ALE_PLEDGE_NOT_FOUND | ALEC-020 | 按未签署处理,跳公约页 |
| 46620 | ALE_AI_QUOTA_EXHAUSTED | ALEC-021 | 200 语义帧:静态解析兜底(含 AIGC 徽标) |
| 46621 | ALE_ANTI_ADDICTION_BLOCKED | ALEC-022 | 200 语义帧:防沉迷中性页(总红线) |
| 46622 | ALE_ACCOUNT_CANCELLING | ALEC-023 | 403:注销中禁写提示+只读 |
| 46623 | ALE_AI_ASSERTION_INTERCEPTED | ALEC-024 | 200 语义帧:静态解析兜底(静默,不渲染「被拦截」) |
| 46624 | ALE_PARENT_NOT_BOUND | ALEC-025 | 家长端未绑定提示 |
| 46625 | ALE_RATE_LIMITED | ALEC-026 | 429:退避后自动重试一次,仍失败提示稍后再试 |
| 46626 | ALE_FLOW_SPEC_INVALID | ALEC-027 | 管理端校验码,客户端兜底为题目失效(ALEC-002 同文案) |
| 46627 | ALE_INTERNAL | ALEC-028 | 通用错误态+重试按钮 |
| — | 网络超时/无网络 | ALEC-500 | 统一网络错误组件,写操作禁自动重发(幂等键保留待用户触发) |

### 7.2 降级矩阵(D1-D10)

| # | 故障 | 降级 |
|---|---|---|
| D1 | 首页聚合任一接口失败 | 区块级骨架屏+单块重试,不整页失败 |
| D2 | SSE 讲解断连 | Last-Event-ID 续传一次;仍失败渲染静态解析,禁重复扣额度请求 |
| D3 | 实验轮询超时 | SIMULATING 态最长 30s 后提示「稍后在记录里看结果」,结果页可再入 |
| D4 | 家长门不可用 | 联签引导「请稍后再确认」,禁伪造授权 |
| D5 | 激励弹窗数据缺失 | 结算页跳过激励区块,主链路无感 |
| D6 | 图表快照加载失败 | 指标卡数字保留+图表占位「图片加载失败」,note 正常展示 |
| D7 | 本地缓存损坏 | 丢弃缓存重拉,禁基于损坏缓存渲染状态 |
| D8 | 内容版本过期(46609) | 整页刷新重拉,禁局部补丁 |
| D9 | 演练素材资源缺失 | 该剧本渲染「内容维护中」+回列表,禁跳过回合直接出题 |
| D10 | **总红线** | 防沉迷(46621)/注销禁写(46622)/答案键零驻留(UI-G2)/零本地判题(UI-G1)/零外部链接(UI-G10)/AIGC 徽标(UI-G8)不可降级 |

## 8. 埋点(module=ale 白名单)

| 事件 | 触发 | 禁采字段 |
|---|---|---|
| `ale_home_view` | 首页曝光 | — |
| `ale_session_start` | 会话创建成功 | 禁采题目原文 |
| `ale_answer_submit` | 单题提交返回 | 禁采作答内容明细(仅 itemType/score 分档) |
| `ale_explain_view` | 讲解开始 | 禁采讲解文本 |
| `ale_lab_run` | 实验完成 | 禁采参数组合映射到个人(仅 labType/档位索引) |
| `ale_drill_complete` | 演练完成 | 禁采剧本原文/verdict 明细(仅 drillCategory) |
| `ale_prompt_submit` | 提示词提交 | **禁采自由槽输入文本**(仅槽位数/是否字典槽) |
| `ale_pledge_signed` | 学生签署 | 禁采公约文本内容 |
| `ale_card_view` | 知识卡详情曝光 | 禁采正文 |
| `ale_profile_view` | 画像页曝光 | 禁采六维数值上报(服务端权威,客户端不重复采集) |

## 9. 性能

| 项 | 预算 |
|---|---|
| `/ale` 首页首屏 | ≤1.5s(并行四接口+骨架屏);AleDailyCard 磁盘缓存直出<100ms |
| 题目切换 | 渲染器首帧<100ms;拖拽类题型 60fps(低端机≥45fps) |
| 实验页 | 参数面板交互<16ms;运行动画低端机降级为静态进度 |
| 演练播放 | 回合切换预加载下两回合素材;音频波纹图禁实时 FFT(服务端快照) |
| 内存 | 会话页图片缓存上限 50MB;退出会话清理题目 DTO(答案键驻留防护) |
| 离线 | 知识卡正文支持离线缓存(资源包);会话/实验/演练禁离线作答(服务端权威态) |

## 10. 合规(C1-C10)

| # | 红线 | 客户端落实 |
|---|---|---|
| C1 | 科学性与反误导 | 话术库禁「AI有意识/统治/万能」;note 原样展示禁二改;「模拟实验」文案恒现 |
| C2 | 零真实人物伪造材料 | 剧本资源包禁词 CI 扫描;合成素材 AIGC 徽标 |
| C3 | 零外部工具引导 | UI-G10:禁外链、禁「回家试试 XX」话术;讲解渲染禁产品名(服务端 G7 拦截,客户端兜底词表) |
| C4 | 个人信息零收集 | 自由槽本地预检+服务端 46617;埋点禁采输入文本 |
| C5 | 价值观向善 | 演练报告零焦虑话术;伦理题结论引导科技向善(展示服务端文案) |
| C6 | 零排名零榜单 | 全页面禁排行组件;雷达仅个人纵向对比 |
| C7 | AIGC 标识常驻 | isSynthetic=true 素材徽标必渲染;AI 讲解卡徽标常驻 |
| C8 | 数据最小化 | 实验结果页禁分享;埋点最小化白名单 |
| C9 | 注销即删 | 本地缓存(首页/知识卡/草稿)注销级联清理(复用本地持久层注销管线) |
| C10 | 广告隔离 | 本域零运营位/零商业植入 |

## 11. 契约对齐(R1-R12,与服务端文档 §1.3/§16 对应)

| 契约 | 对齐要点 |
|---|---|
| R1 | 判题/画像权威归服务端:客户端零判定,七题型渲染器仅采集(§5) |
| R2 | 知识卡素材走统一卡片与图片加载框架,版本以服务端 dataVersion 为准 |
| R3 | 复习会话(REVIEW)入口由复习体系驱动,客户端只发起 mode=REVIEW |
| R4 | 激励渲染归激励中心组件,本域禁本地造奖励 |
| R5 | 时长归因 category=AI_LITERACY 由服务端上报,客户端只埋点曝光 |
| R6 | 零代码红线:本域无代码编辑器组件,编程入口单向跳编程学习系统 |
| R7 | 信息技术学科入口不在本域;本域六子域归 AI 通识 |
| R8 | 媒介素养(MLE)客户端页面已有独立路由,本域不重复;AIGC 识别归本域演练 |
| R9 | 学生输入不触达真实模型:提示词输出为服务端快照,客户端禁调 LLM |
| R10 | 防沉迷只消费语义帧,零裁决 |
| R11 | 家长门标准组件;成长档案数据由服务端 gRPC 供数,客户端禁直查 |
| R12 | E2E 链路文档(端到端流程设计-人工智能通识完整链路)列为后续批次;本文档+服务端文档为双端就绪状态 |

## 12. 联调冻结项(F1-F6)

| # | 冻结项 | 内容 |
|---|---|---|
| F1 | 200 语义帧双通道归一 | 46605/46606/46607/46611/46612/46613/46615/46617/46618/46620/46621/46623 共 12 项:HTTP 200 出站,业务码非 0;客户端统一走 AleSemanticException 通道,禁按 HTTP 状态码分流渲染 |
| F2 | SSE 讲解帧字段 | `event: chunk data:{text}` / `event: done data:{quotaLeft}`;降级帧 `done data:{code:46620\|46623, fallback:"STATIC"}`;续传走 Last-Event-ID,字段冻结 |
| F3 | 会话创建响应字段 | `{sessionId, sessionNo, status, itemCount, dataVersion}` 五字段冻结;客户端不消费额外字段 |
| F4 | 提交响应字段与幂等同构 | `{isCorrect, score, correctAnswer, explanation, masteryDelta}`;46606 幂等重发返回首次结果,渲染组件同构禁差异分支 |
| F5 | 实验参数与结果字段 | 请求 `{params:{key:value}, clientRequestId}`;响应 `result:{metrics, chartRef, conceptKeys, note}`;档位键值与 param_spec 冻结 |
| F6 | 演练剧本字段 | `turns[{turnNo, role, contentType, content, isSynthetic}]` + `decisionPoint{turnNo, linkedItemId}`;SCENARIO 题作答 `{verdict, reasonKeys}` 双段字段冻结 |

## 13. 验收场景(AC01-AC18)

| # | 场景 | 验收点 |
|---|---|---|
| AC01 | G3 学生 LEARN 会话全流程 | 七题型渲染正确,提交后解析展示,无本地判分字段(CI 扫描通过) |
| AC02 | PRE 学段深链接 `/ale/labs` | 兜底跳 `/ale`,入口置灰 |
| AC03 | 46621 防沉迷帧 | 中性页渲染,无任何可继续操作的写入口 |
| AC04 | 同题双击提交 | 一次请求;46606 幂等帧渲染同构 |
| AC05 | 答错触发 AI 讲解后断网重连 | explainId 去重,无重复请求;静态解析兜底 |
| AC06 | 实验参数切换 | 仅离散档位可选;越档渲染禁选;46613 重置提示 |
| AC07 | 实验日限(46612) | 「明天再来」中性态,无错误弹窗 |
| AC08 | 演练播放至决策点 | AIGC 徽标全程可见;双段题缺一不可提交 |
| AC09 | 提示词自由槽输入真实姓名 | 本地即时提示;服务端 46617 红框定位,其他槽保留 |
| AC10 | 未签公约进入提示词任务 | 引导跳公约页;签署+联签后入口解锁 |
| AC11 | 家长撤回联签后学生端 | 入口即时置灰,禁缓存放行 |
| AC12 | 画像样本不足 | 诚实文案+进度,零空雷达渲染 |
| AC13 | 结算激励弹窗数据缺失 | 结算页正常,激励区块跳过 |
| AC14 | 46609 内容版本过期 | 整页刷新重拉,无局部错乱 |
| AC15 | 演练素材资源缺失(D9) | 「内容维护中」+回列表,不跳过回合出题 |
| AC16 | 家长端周报 | 零题目原文/零作答/零输入文本;AI 建议含 AIGC 徽标 |
| AC17 | CI 禁词扫描 | 渲染器/控制器零判分赋值;剧本资源包零真实平台名;埋点零输入文本 |
| AC18 | 注销清理 | 本地缓存/草稿 24h 级联清理(对账) |

## 14. 关联文档

| 文档 | 关系 |
|---|---|
| 《服务端-人工智能通识启蒙与AI素养训练引擎-详细设计》 | 服务端权威(批次六十七):API/错误码/状态机/守卫 G1-G12 的 SSOT |
| 《客户端-媒介素养与信息辨别训练页面架构与交互设计》 | 相邻素养域客户端页面(R8 边界:AIGC 识别归本域) |
| 《客户端-少儿财商启蒙与理财素养训练页面架构与交互设计》 | 同构素养域客户端文档(批次八十六),模式对齐 |
| 《客户端-底部导航栏与App主框架Shell架构设计》 | 路由挂载(T10) |
| 《客户端统一图片加载缓存框架与智能预加载引擎》 | 图表快照/知识卡图加载 |
| 《SSE流式响应与AI增量渲染引擎》 | 讲解流式渲染通道 |
| 《客户端-统一家长门客户端组件规范》(如有,以统一家长门为准) | 联签授权(标准组件) |
| 《客户端埋点事件体系与数据采集规范》 | 埋点通道与禁采规约 |
| 《端到端流程设计-人工智能通识完整链路》 | 后续批次(R12) |

## 15. 维护记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v1.0 | 2026-12-22 | 初版(批次八十八):兑现服务端 ALE 引擎(批次六十七)§1.3 R12/§16 R12 登记的客户端页面缺口(全库扫描 AI 通识域客户端页面层零覆盖)。覆盖 `/ale/*` 学生端 15 路由+`/parent/ale/*` 家长端 3 路由+2 嵌入组件:七题型渲染器注册表(零本地判题 UI-G1+CI 禁词扫描)/实验离散档位参数 UI(UI-G4)/演练剧本播放器(AIGC 徽标常驻 UI-G8)/提示词模板填空(本地预检 UI-G11,学生输入不触达真实模型 R9)/公约签署+家长联签(Grant Token 即用即焚 UI-G6)/六维雷达诚实降级;ALEC-001~028+ALEC-500 与服务端 46600-46627 在用码 1:1 映射(零新增数字码,12 项 200 语义帧);UI-G1~G12+竞态裁决+D1~D10(D10 总红线)/C1~C10/埋点 10 事件白名单(禁采题目原文与自由槽输入文本)/R1~R12/F1~F6 联调冻结项/AC01~AC18;附交核验脚本 _verify_ale_client.js。后续可选:端到端流程设计-人工智能通识完整链路(R12) |
