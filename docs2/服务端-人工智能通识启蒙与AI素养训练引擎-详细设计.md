# 服务端-人工智能通识启蒙与AI素养训练引擎 详细设计

> **文档版本**: v1.0
> **创建日期**: 2026-12-08
> **错误码段**: `46600-46699`(经全库复核确认 466xx 段零占用;原拟 470xx 段因 47001-47008 与 47101-47105 已被错题订正效果评估服务占用而迁移)
> **文档状态**: 正式版
> **所属域**: 素养通识域 · 人工智能通识子域

---

## 1. 概述

### 1.1 定位与背景

本文档为 **人工智能通识启蒙与AI素养训练引擎(AI Literacy Enlightenment Engine, ALE)** 的服务端权威设计,覆盖 K12 全学段人工智能通识教育的完整学习链路:人工智能认知、数据与算法启蒙、机器学习初步、AI伦理与安全、人机协作与创作、AI与社会六大子域。

**缺口依据**:`_gap_scan_20261208.js` 全目录关键词扫描确认——"人工智能通识/AI素养"文件名命中 **0**、内容命中 **0**;"AI通识/认识人工智能/算法启蒙/深度伪造识别"相关词在 docs2 全库无任何专项承接。教育部《关于加强中小学人工智能教育的通知》(2024)明确要求 2030 年前中小学基本普及人工智能教育,多版信息科技课标将"人工智能"列为独立模块,AI 通识已成为国家课程层面的刚性需求,docs2 此前为零覆盖。

**与相邻域的关键差异**(独立成域依据):

| 相邻域 | 已有文档 | 不覆盖本域的原因 |
|---|---|---|
| 编程学习 | 《编程学习系统-详细设计》 | 编程技能训练(代码编写/调试),本引擎 **零代码**(R6),以概念认知与素养判断为主 |
| 信息技术学科 | 《服务端-信息技术学科智能辅导与编程实践自动评测引擎》 | 学科课程同步辅导(含编程实践评测);本引擎为跨学段 AI 通识素养,不对齐具体教材章节(R7) |
| 媒介素养 | 《服务端-媒介素养与信息辨别训练引擎(MLE)》 | 通用信息辨别(假新闻/广告/信源);其 DIGITAL_CIT 子域为网络礼仪通识,**AIGC/深度伪造专项识别归本引擎**(R8) |
| 平台 AI 安全 | 《服务端-AI提示词注入攻击防御与对抗性输入智能识别拦截引擎》《AI输入安全与教育对话护栏引擎》 | 平台侧工程安全防御;本引擎是学生侧 AI 概念教学,学生提示词 **不触达真实模型**(G4/R9) |
| 思维训练 | 《思维训练与益智游戏系统-详细设计》 | 益智逻辑游戏,不含 AI 概念体系 |
| 安全教育 | 《安全教育内容模块-详细设计》 | 通用行为安全通识,不含算法偏见/深度伪造/数据隐私专项(R8 联动) |

**本引擎核心职责**:

1. AI 通识内容体系(六子域知识卡 + 七题型确定性判题训练)的生命周期管理
2. 体验实验室(Lab)的白名单运营——**预计算确定性模拟**,零真实模型训练(G4)
3. 深度伪造与 AIGC 识别情景演练(全虚构材料,白名单制 G6)
4. 提示词启蒙任务(模板填空制,学生提示词不送真实模型 G9)
5. AI 使用公约(Pledge)签署与六维 AI 素养画像沉淀

### 1.2 适用学段与训练梯度

| 学段 | 开放子域 | 题型限制 | 特色机制 | 说明 |
|---|---|---|---|---|
| PRE(3-6 岁) | AI_COG(图形卡:哪些是 AI) | 仅 ALE_SELECT(图形选择) | 亲子共学,零文字输入 | 感知身边的智能应用 |
| G1-G2 | + AI_ETHICS 启蒙(隐私小卫士) | + ALE_MATCH/ALE_CLASSIFY | 个人信息保护启蒙 | 不把姓名住址告诉"会说话的机器" |
| G3-G6 | + DATA_SENSE/AI_CREATE/AI_SOCIETY | + ALE_MULTI/ALE_SORT/ALE_SCENARIO | 体验实验室/识别演练/提示词任务/AI 公约 | 核心训练段 |
| G7-G9 | + ML_BASIC(机器学习初步) | + ALE_FLOW | 流程编排/神经网络启蒙/伦理研讨 | 衔接信息科技课标 |

**年龄硬规则**:
- PRE 学段零麦克风、零相机强制、零自由文本输入、零实验室功能(仅亲子共学图形卡)
- 体验实验室与提示词任务 **G3 起开放**;深度伪造识别演练 **G3 起开放**且材料全虚构(G6)
- AI 使用公约 **G3 起必签**:未签署学生发起 AI_CREATE 子域训练/提示词任务时返回 46618 引导帧
- 全学段 **零外部工具引导**:不推荐、不引导学生访问任何真实 AI 产品/平台(C3)

### 1.3 权威边界(与已有模块分工)

| 契约号 | 权威方 | 本引擎角色 | 约定 |
|---|---|---|---|
| R1 | **本引擎** | AI 通识域判题/掌握度/画像权威 | 判题全确定性,LLM 零参与现场判题(G1) |
| R2 | 词典/可视化素材服务 | 知识卡素材与实验素材来源 | **命题期快照投影**,运行期零跨服务读(G3);快照版本化 `data_version` |
| R3 | 间隔重复引擎 | 复习调度权威 | 本引擎仅注册 `item_type=ALE_ITEM` 到期回传,零复习算法 |
| R4 | 用户学习激励中心 | 激励发放权威 | 本引擎只发领域事件,不预发激励 |
| R5 | 学习时长归因引擎 | 时长统计权威 | 本引擎上报 `category=AI_LITERACY`,不自算时长 |
| R6 | 编程学习系统 | 编程技能权威 | 本引擎零代码;编程概念(变量/循环)不在本域讲授,需要时单向引用其知识卡 |
| R7 | 信息技术学科引擎 | 学科课程权威 | AI 通识素养归本引擎;学科章节同步归其;知识点映射单向投影(其可引用本域标签) |
| R8 | 媒介素养引擎(MLE) | 通用信息辨别权威 | AIGC/深度伪造专项识别归本引擎;通用假新闻/广告辨别归其;安全预警事件双向联动(§10.2) |
| R9 | 平台 AI 安全护栏 | 工程安全权威 | 提示词注入防御/内容安全过滤为平台侧能力;本引擎仅概念教学,学生输入不触达真实模型(G4/G9) |
| R10 | 防沉迷引擎 | 时段/时长裁决权威 | 本引擎只执行 fail-closed(G5),零裁决逻辑 |
| R11 | 内容安全审核管线/统一家长门/学生电子成长档案 | 审核/核验/档案权威 | 素材送审前置;公约联签经家长身份核验;gRPC 供数六维素养摘要 |
| R12 | 客户端页面/E2E 链路 | 后续批次 | 客户端 AI 通识页面(实验室/演练/公约)与端到端链路文档列为后续批次(§16) |

### 1.4 名词约定

| 术语 | 定义 |
|---|---|
| AI 素养(AI Literacy) | 理解 AI 基本概念、辨别 AI 生成内容、安全合规使用 AI 的综合素质,本引擎拆为六维画像 |
| 六子域 | AI_COG 人工智能认知 / DATA_SENSE 数据与算法启蒙 / ML_BASIC 机器学习初步 / AI_ETHICS AI伦理与安全 / AI_CREATE 人机协作与创作 / AI_SOCIETY AI与社会 |
| 体验实验室(Lab) | 平台内沙箱化 AI 概念实验,**全部为预计算确定性模拟**(G4),零真实训练/推理 |
| 识别演练(DRILL) | 深度伪造与 AIGC 识别情景判断,材料全虚构白名单制(G6) |
| 提示词任务 | 模板填空式提示词启蒙(槽位校验),学生输入 **不送真实模型**,展示预计算输出快照(G9) |
| AI 使用公约(Pledge) | 学生签署 + 家长联签的 AI 工具使用规范承诺,AI_CREATE 子域前置 |
| 快照投影 | 命题/发布期将外部数据物化进本引擎表,运行期只读快照 |
| 200 语义帧 | HTTP 200 返回但业务码非 0 的中性结果帧(额度尽/日限/防沉迷等),客户端按码表渲染不报错 |

### 1.5 非目标(明确不做)

- **不做真实模型训练/推理**:实验室为预计算确定性模拟,平台不为本域开通任何真实训练任务(G4)
- **不做编程教学**:零代码、零 IDE、零运行环境(R6)
- **不做真实 AI 产品测评/推荐**:不评测、不推荐任何商业 AI 产品(C3)
- **不做学科应试对齐**:不对齐具体教材章节与考试大纲(R7)
- **不做开放对话教学**:本域不设自由 AI 聊天入口,自由问答归平台 AI 辅导对话引擎
- **不做算法竞赛内容**:不引入信息学奥赛/算法竞赛训练(P2 以后再评估)

---

## 2. 整体架构

### 2.1 引擎架构图

```mermaid
flowchart TB
    subgraph Client[客户端]
        A1[学生端 AI通识训练页]
        A2[家长端 报告/公约联签]
        A3[管理端 内容运营台]
    end

    subgraph ALE[ALE 服务端]
        B1[SessionController 会话编排]
        B2[ItemAssembler 三集合装配]
        B3[JudgeRouter 判题路由 七题型确定性]
        B4[LabService 体验实验室 预计算模拟]
        B5[DrillService 识别演练 虚构材料]
        B6[PromptTaskService 提示词任务 模板填空]
        B7[PledgeService AI使用公约]
        B8[ProfileService 六维画像 EMA 单写者]
        B9[ExplainOrchestrator AI讲解 SSE]
        B10[OutboxRelay 事件投递]
    end

    subgraph Infra[基础设施]
        C1[(MySQL ale_* 十三表)]
        C2[(Redis 八键族)]
        C3[Kafka 领域事件]
        C4[LLM 网关 讲解专用]
    end

    subgraph Upstream[上游权威]
        D1[防沉迷引擎]
        D2[家长门]
        D3[内容审核管线]
        D4[间隔重复引擎]
        D5[激励中心]
        D6[成长档案]
    end

    A1 --> B1 & B4 & B5 & B6
    A2 --> B7
    A3 --> B2
    B1 --> B2 --> B3
    B1 --> B9 --> C4
    B3 --> B8
    B4 & B5 & B6 & B7 --> C1
    B1 --> C2
    B10 --> C3
    B1 -.fail-closed.-> D1
    B7 -.家长联签核验.-> D2
    B2 -.送审前置.-> D3
    B8 -.掌握度注册.-> D4
    B10 -.事件.-> D5 & D6
```

### 2.2 上下游依赖

| 方向 | 依赖方 | 交互 | 失败策略 |
|---|---|---|---|
| 上游 | 防沉迷引擎 | 会话创建/实验发起前查询 | **fail-closed**(G5) |
| 上游 | 统一家长门 | 公约联签/实验报告可见 | fail-closed(涉及未成年人承诺) |
| 上游 | 内容审核管线 | 素材/剧本/AI 讲解送审 | 未过审不入库不展示 |
| 上游 | 素材服务 | 插图/示意图命题期快照 | 快照缺失阻断发布(G3) |
| 下游 | 间隔重复引擎 | `ale.item.mastered` 注册 | Outbox 重试,不阻塞主链路 |
| 下游 | 激励中心 | 完成/掌握/公约事件 | Outbox 重试,不预发 |
| 下游 | 成长档案 | gRPC 素养摘要 | 档案侧降级为"暂无数据" |
| 下游 | 学习时长归因 | `category=AI_LITERACY` 时长上报 | 补报队列 |

---

## 3. 核心数据结构

### 3.1 枚举定义

```typescript
// 六子域
enum AleDomain {
  AI_COG = 'AI_COG',         // 人工智能认知
  DATA_SENSE = 'DATA_SENSE', // 数据与算法启蒙
  ML_BASIC = 'ML_BASIC',     // 机器学习初步(G7+)
  AI_ETHICS = 'AI_ETHICS',   // AI伦理与安全
  AI_CREATE = 'AI_CREATE',   // 人机协作与创作
  AI_SOCIETY = 'AI_SOCIETY', // AI与社会
}

// 七题型(判题全确定性 G1)
enum AleItemType {
  ALE_SELECT = 'ALE_SELECT',     // 单选(概念/认知)
  ALE_MULTI = 'ALE_MULTI',       // 多选
  ALE_MATCH = 'ALE_MATCH',       // 配对(应用-技术类别/概念-解释)
  ALE_SORT = 'ALE_SORT',         // 排序(数据处理流程/AI发展节点)
  ALE_CLASSIFY = 'ALE_CLASSIFY', // 分类归置(AI/非AI 拖桶)
  ALE_FLOW = 'ALE_FLOW',         // 流程编排(步骤序列+约束校验 G7+)
  ALE_SCENARIO = 'ALE_SCENARIO', // 情景判断(伦理/伪造识别 判断+理由双段)
}

// 会话模式
enum AleSessionMode {
  LEARN = 'LEARN',     // 新学(三集合装配 §4.1)
  REVIEW = 'REVIEW',   // 复习(掌握度加权)
  DAILY = 'DAILY',     // 每日一题
  DRILL = 'DRILL',     // 识别演练(剧本制)
  LAB = 'LAB',         // 体验实验(实验制)
}

// 实验类型(全部预计算确定性模拟 G4)
enum AleLabType {
  LAB_CLASSIFY_TRAIN = 'LAB_CLASSIFY_TRAIN', // 训练小分类器(特征×样本量矩阵)
  LAB_KNN_DEMO = 'LAB_KNN_DEMO',             // 近邻分类演示
  LAB_BIAS_DEMO = 'LAB_BIAS_DEMO',           // 算法偏见演示(采样偏差)
  LAB_RECOMMENDER = 'LAB_RECOMMENDER',       // 推荐与信息茧房演示
  LAB_PROMPT_EFFECT = 'LAB_PROMPT_EFFECT',   // 提示词效果对比(输出快照)
}

// 公约状态 / 会话状态 / 实验运行状态
enum PledgeStatus { UNSIGNED, STUDENT_SIGNED, COUNTERSIGNED, REVOKED }
enum AleSessionStatus { CREATED, ACTIVE, SETTLING, SETTLED, ABANDONED, EXPIRED }
enum LabRunStatus { CREATED, SIMULATING, COMPLETED, FAILED, EXPIRED }
```

### 3.2 题目表 `ale_item`

```sql
CREATE TABLE ale_item (
  id              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  item_code       VARCHAR(32)  NOT NULL COMMENT '业务编码 ALE-XXXXX',
  domain          VARCHAR(20)  NOT NULL COMMENT '六子域',
  item_type       VARCHAR(20)  NOT NULL COMMENT '七题型',
  stage_min       VARCHAR(8)   NOT NULL COMMENT '最低学段 PRE/G1/G3/G7',
  stem            JSON         NOT NULL COMMENT '题干快照{material,question,images[]}',
  options         JSON         NULL     COMMENT '选项快照(乱序在装配期,答案键不下发 G2)',
  answer_key      JSON         NOT NULL COMMENT '答案键(判题权威,加密列存储)',
  explanation     JSON         NOT NULL COMMENT '解析快照{steps[],misconception}',
  classify_spec   JSON         NULL     COMMENT 'ALE_CLASSIFY 规格{buckets[],items[],key{}}',
  flow_spec       JSON         NULL     COMMENT 'ALE_FLOW 规格{steps[],constraints[{before,after}]}',
  scenario_id     BIGINT UNSIGNED NULL  COMMENT 'ALE_SCENARIO 关联剧本',
  data_version    VARCHAR(16)  NOT NULL COMMENT '快照版本(G3)',
  difficulty      TINYINT      NOT NULL DEFAULT 3 COMMENT '1-5',
  status          VARCHAR(16)  NOT NULL DEFAULT 'DRAFT' COMMENT '六态 §8.2',
  version         INT          NOT NULL DEFAULT 0 COMMENT 'CAS',
  created_by      VARCHAR(32)  NOT NULL,
  reviewed_by     VARCHAR(32)  NULL COMMENT '双人复核(发布红线)',
  created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_item_code (item_code),
  KEY idx_domain_stage_status (domain, stage_min, status),
  KEY idx_scenario (scenario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI通识题目表(答案键加密,快照隔离)';
```

### 3.3 知识卡表 `ale_knowledge_card`

```sql
CREATE TABLE ale_knowledge_card (
  id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  card_code     VARCHAR(32)  NOT NULL,
  domain        VARCHAR(20)  NOT NULL,
  stage_min     VARCHAR(8)   NOT NULL,
  title         VARCHAR(64)  NOT NULL,
  body          JSON         NOT NULL COMMENT '内容快照{paragraphs[],images[],interaction}',
  source_type   VARCHAR(16)  NOT NULL COMMENT 'LICENSED/SELF_BUILT/CASE_ADAPTED',
  source_ref    VARCHAR(128) NULL COMMENT '来源留痕(案例改编须登记公开来源 G8)',
  data_version  VARCHAR(16)  NOT NULL,
  status        VARCHAR(16)  NOT NULL DEFAULT 'DRAFT',
  version       INT          NOT NULL DEFAULT 0,
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_card_code (card_code),
  KEY idx_domain_stage (domain, stage_min, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI通识知识卡';
```

### 3.4 体验实验定义表 `ale_lab`

```sql
CREATE TABLE ale_lab (
  id              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  lab_code        VARCHAR(32)  NOT NULL,
  lab_type        VARCHAR(24)  NOT NULL COMMENT '五类实验',
  stage_min       VARCHAR(8)   NOT NULL,
  title           VARCHAR(64)  NOT NULL,
  intro           JSON         NOT NULL COMMENT '实验引导{goal,steps[],concepts[]}',
  param_spec      JSON         NOT NULL COMMENT '参数规格[{key,type,range/options}]',
  result_matrix   JSON         NOT NULL COMMENT '预计算结果矩阵(参数组合→指标+图表快照 G4)',
  concepts        JSON         NOT NULL COMMENT '关联概念键[](讲解锚点)',
  data_version    VARCHAR(16)  NOT NULL,
  status          VARCHAR(16)  NOT NULL DEFAULT 'DRAFT',
  version         INT          NOT NULL DEFAULT 0,
  created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_lab_code (lab_code),
  KEY idx_type_stage (lab_type, stage_min, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='体验实验定义(预计算模拟 零真实训练 G4)';
```

### 3.5 实验运行记录表 `ale_lab_run`

```sql
CREATE TABLE ale_lab_run (
  id             BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  run_no         VARCHAR(32)  NOT NULL,
  lab_id         BIGINT UNSIGNED NOT NULL,
  user_id        BIGINT UNSIGNED NOT NULL,
  params         JSON         NOT NULL COMMENT '本次参数(须在 param_spec 范围内)',
  result         JSON         NULL     COMMENT '命中结果快照(指标+图表+解读锚点)',
  status         VARCHAR(12)  NOT NULL DEFAULT 'CREATED' COMMENT 'LabRunStatus',
  client_request_id VARCHAR(64) NOT NULL,
  created_at     DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  completed_at   DATETIME(3)  NULL,
  version        INT          NOT NULL DEFAULT 0,
  UNIQUE KEY uk_run_no (run_no),
  UNIQUE KEY uk_client_req (user_id, client_request_id),
  KEY idx_user_time (user_id, created_at),
  KEY idx_lab (lab_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='实验运行记录(月分区 12 个月)';
```

### 3.6 识别演练剧本表 `ale_scenario`

```sql
CREATE TABLE ale_scenario (
  id              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  scenario_code   VARCHAR(32)  NOT NULL,
  drill_category  VARCHAR(24)  NOT NULL COMMENT 'DEEPFAKE_VOICE/DEEPFAKE_IMAGE/AIGC_TEXT/FAKE_PROFILE/PRIVACY_TRAP/BIAS_CASE',
  stage_min       VARCHAR(8)   NOT NULL,
  title           VARCHAR(64)  NOT NULL,
  script          JSON         NOT NULL COMMENT '全虚构材料{turns[],artifacts[],decisionPoint}',
  red_flag_keys   JSON         NOT NULL COMMENT '破绽信号键集合(判题依据)',
  fiction_proof   JSON         NOT NULL COMMENT '虚构留痕{generator,operator,reviewedAt G6}',
  case_source     VARCHAR(128) NOT NULL COMMENT '改编来源留痕(公开科普/监管通报 G8)',
  data_version    VARCHAR(16)  NOT NULL,
  status          VARCHAR(16)  NOT NULL DEFAULT 'DRAFT',
  version         INT          NOT NULL DEFAULT 0,
  created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_scenario_code (scenario_code),
  KEY idx_category_stage (drill_category, stage_min, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='识别演练剧本(全虚构白名单制)';
```

### 3.7 提示词任务表 `ale_prompt_task` 与提交表 `ale_prompt_submission`

```sql
CREATE TABLE ale_prompt_task (
  id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  task_code     VARCHAR(32)  NOT NULL,
  stage_min     VARCHAR(8)   NOT NULL,
  title         VARCHAR(64)  NOT NULL,
  template      VARCHAR(255) NOT NULL COMMENT '模板(含{n}槽位,如 请用{1}风格向{2}解释{3})',
  slot_spec     JSON         NOT NULL COMMENT '槽位规格[{key,label,dictRef|free,maxLen}]',
  output_snapshots JSON      NOT NULL COMMENT '预计算输出快照(槽位组合→示例输出 G9)',
  teach_point   VARCHAR(255) NOT NULL COMMENT '教学点(如 具体化/给上下文)',
  data_version  VARCHAR(16)  NOT NULL,
  status        VARCHAR(16)  NOT NULL DEFAULT 'DRAFT',
  version       INT          NOT NULL DEFAULT 0,
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_task_code (task_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='提示词任务(模板填空 学生输入不触达真实模型 G9)';

CREATE TABLE ale_prompt_submission (
  id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  task_id       BIGINT UNSIGNED NOT NULL,
  user_id       BIGINT UNSIGNED NOT NULL,
  slot_values   JSON         NOT NULL COMMENT '槽位值(自由槽已过 G9 双检)',
  matched_key   VARCHAR(64)  NULL     COMMENT '命中快照键(最近邻确定性匹配 §4.7)',
  is_valid      TINYINT(1)   NOT NULL,
  client_request_id VARCHAR(64) NOT NULL,
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_client_req (user_id, client_request_id),
  KEY idx_task_user (task_id, user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='提示词提交记录';
```

### 3.8 AI 使用公约表 `ale_pledge`

```sql
CREATE TABLE ale_pledge (
  id              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id         BIGINT UNSIGNED NOT NULL,
  version_no      VARCHAR(16)  NOT NULL COMMENT '公约文本版本',
  status          VARCHAR(16)  NOT NULL DEFAULT 'STUDENT_SIGNED' COMMENT 'PledgeStatus',
  student_signed_at DATETIME(3) NOT NULL,
  parent_signed_by  VARCHAR(32) NULL,
  parent_signed_at  DATETIME(3) NULL,
  revoked_at      DATETIME(3)  NULL,
  revoke_reason   VARCHAR(128) NULL,
  version         INT          NOT NULL DEFAULT 0,
  created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_user_version (user_id, version_no) COMMENT '同人同版本唯一',
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI使用公约(学生签署+家长联签)';
```

### 3.9 会话表 `ale_session` 与作答记录表 `ale_answer_log`

```sql
CREATE TABLE ale_session (
  id              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  session_no      VARCHAR(32) NOT NULL,
  user_id         BIGINT UNSIGNED NOT NULL,
  mode            VARCHAR(12) NOT NULL,
  domain_scope    JSON NOT NULL COMMENT '本子域范围[]',
  stage           VARCHAR(8) NOT NULL,
  item_count      INT NOT NULL,
  settled_count   INT NOT NULL DEFAULT 0,
  correct_count   INT NOT NULL DEFAULT 0,
  status          VARCHAR(12) NOT NULL DEFAULT 'CREATED',
  data_version    VARCHAR(16) NOT NULL,
  client_request_id VARCHAR(64) NOT NULL,
  started_at      DATETIME(3) NULL,
  settled_at      DATETIME(3) NULL,
  version         INT NOT NULL DEFAULT 0,
  created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_session_no (session_no),
  UNIQUE KEY uk_client_req (user_id, client_request_id),
  KEY idx_user_status (user_id, status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI通识训练会话';

CREATE TABLE ale_answer_log (
  id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  session_id    BIGINT UNSIGNED NOT NULL,
  user_id       BIGINT UNSIGNED NOT NULL,
  item_id       BIGINT UNSIGNED NOT NULL,
  item_type     VARCHAR(20) NOT NULL,
  domain        VARCHAR(20) NOT NULL,
  user_answer   JSON NOT NULL,
  is_correct    TINYINT(1) NOT NULL,
  score_detail  JSON NULL COMMENT '部分得分细节(配对/排序/分类/流程)',
  duration_ms   INT NULL,
  client_request_id VARCHAR(64) NOT NULL,
  answered_at   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_session_item (session_id, item_id) COMMENT '同会话同题唯一(重答走重开)',
  UNIQUE KEY uk_client_req (user_id, client_request_id),
  KEY idx_user_domain_time (user_id, domain, answered_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='作答记录(月分区 12 个月)';
```

### 3.10 画像表 `ale_profile` 与掌握度表 `ale_item_mastery`

```sql
CREATE TABLE ale_profile (
  user_id        BIGINT UNSIGNED PRIMARY KEY,
  dim_ai_cog     DECIMAL(5,4) NOT NULL DEFAULT 0 COMMENT 'AI认知 EMA',
  dim_data_sense DECIMAL(5,4) NOT NULL DEFAULT 0 COMMENT '数据思维',
  dim_ml_basic   DECIMAL(5,4) NOT NULL DEFAULT 0 COMMENT '机器学习理解',
  dim_ai_ethics  DECIMAL(5,4) NOT NULL DEFAULT 0 COMMENT '伦理与安全',
  dim_ai_create  DECIMAL(5,4) NOT NULL DEFAULT 0 COMMENT '人机协作',
  dim_ai_society DECIMAL(5,4) NOT NULL DEFAULT 0 COMMENT '社会影响认知',
  sample_count   INT NOT NULL DEFAULT 0 COMMENT '最小样本量护栏(≥5 才出雷达)',
  version        INT NOT NULL DEFAULT 0,
  updated_at     DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='六维AI素养画像(EMA 单写者 B8)';

CREATE TABLE ale_item_mastery (
  user_id      BIGINT UNSIGNED NOT NULL,
  item_id      BIGINT UNSIGNED NOT NULL,
  mastery      DECIMAL(5,4) NOT NULL DEFAULT 0,
  streak       INT NOT NULL DEFAULT 0,
  last_result  TINYINT(1) NULL,
  next_due_at  DATETIME(3) NULL COMMENT '复习引擎回写(R3)',
  version      INT NOT NULL DEFAULT 0,
  updated_at   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id, item_id),
  KEY idx_due (next_due_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题目粒度掌握度';
```

### 3.11 事件表 `ale_outbox`

```sql
CREATE TABLE ale_outbox (
  id           BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  event_id     VARCHAR(64) NOT NULL,
  event_type   VARCHAR(48) NOT NULL,
  payload      JSON NOT NULL,
  status       VARCHAR(12) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/SENT/FAILED',
  retry_count  INT NOT NULL DEFAULT 0,
  created_at   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  sent_at      DATETIME(3) NULL,
  UNIQUE KEY uk_event_id (event_id),
  KEY idx_status_retry (status, retry_count, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='领域事件 Outbox(同事务写入)';
```

### 3.12 Redis 键规划(八键)

| 键 | 类型 | TTL | 用途 |
|---|---|---|---|
| `ale:daily:{userId}:{yyyyMMdd}` | STRING | 48h | 每日一题 SETNX 抽签结果 |
| `ale:idem:{scope}:{key}` | STRING | 24h | 幂等结果缓存(scope=session/answer/lab/drill/prompt) |
| `ale:session:lock:{sessionId}` | STRING | 30s | 会话写操作互斥锁 |
| `ale:lab:lock:{userId}` | STRING | 10s | 实验发起互斥锁(单活跃实验 G12) |
| `ale:lab:quota:{userId}:{yyyyMMdd}` | STRING | 48h | 实验日限计数(3 次/日) |
| `ale:profile:cache:{userId}` | HASH | 30min | 画像读缓存(写穿透失效) |
| `ale:pool:version` | STRING | 无 | 内容池版本(变更广播失效) |
| `ale:rate:submit:{userId}` | STRING | 60s | 提交限流 Lua(INCR+EXPIRE,20 次/分钟) |

---

## 4. 核心算法与管线

### 4.1 三集合装配护栏(LEARN/REVIEW 模式)

会话创建时按模式装配题目集合,护栏规则:

```typescript
interface AssembleGuard {
  newRatioMax: number;      // LEARN 模式新题占比上限 0.7
  reviewRatioMin: number;   // REVIEW 模式复习题占比下限 0.6
  domainSpreadMin: number;  // 单会话子域覆盖下限(≥2 子域 防偏科)
  dailyLabCap: number;      // 实验日限 3 次(46612 语义帧)
  dailyDrillCap: number;    // 识别演练日限 3 次(46615 语义帧)
}
```

- **LEARN**:`new(0.7) + weak(0.2) + review(0.1)`;weak 来自画像低维维度题
- **REVIEW**:`due(复习引擎回传) + weak`,due 为空时按 `next_due_at IS NULL` 低掌握度补齐
- **DAILY**:每日 1 题,SETNX 抽签(`ale:daily:{userId}:{date}`),全库 PUBLISHED 题按 `hash(userId+date) % poolSize` 确定性抽取,同日多端一致
- **DRILL**:剧本制,每次 1 个 `ale_scenario` + 3-5 个关联 ALE_SCENARIO 题;日限 3 次
- **LAB**:实验制,每次 1 个 `ale_lab` + 参数提交;日限 3 次;AI_CREATE 子域前置校验公约(46618)

### 4.2 判题策略归一(七题型封闭)

```typescript
// JudgeRouter:全确定性,LLM 零参与(G1)
function judge(item: AleItem, answer: UserAnswer): JudgeResult {
  switch (item.itemType) {
    case 'ALE_SELECT':   return judgeSingle(item.answerKey, answer);      // 精确匹配
    case 'ALE_MULTI':    return judgeMulti(item.answerKey, answer);       // 集合全等对 漏选半分 错选零分
    case 'ALE_MATCH':    return judgeMatch(item.answerKey, answer);       // 按对计分 score=pairs/total
    case 'ALE_SORT':     return judgeSort(item.answerKey, answer);        // 位置计数法 §4.3
    case 'ALE_CLASSIFY': return judgeClassify(item.classifySpec, answer); // 逐桶命中率 §4.4
    case 'ALE_FLOW':     return judgeFlow(item.flowSpec, answer);         // 序列+约束双段 §4.5
    case 'ALE_SCENARIO': return judgeScenario(item, answer);              // 判断(60%)+理由(40%)双段
  }
}
```

**ALE_SCENARIO 双段判题**:`verdict`(real/fake/safe/risky 判断,权重 0.6)+ `reasonKeys`(破绽信号选择,与 `red_flag_keys` 集合匹配,权重 0.4);仅判断对但理由全错 → 总分 0.6 记 `partial`,画像按 0.6 计。

### 4.3 排序型评分(位置计数)

```typescript
function judgeSort(key: number[], ans: number[]): JudgeResult {
  // key 为正确序列的 stepId 数组;逐位比对
  const hits = ans.filter((v, i) => v === key[i]).length;
  const score = hits / key.length;
  return { isCorrect: score === 1, score };
}
```

### 4.4 分类归置评分(ALE_CLASSIFY)

```typescript
function judgeClassify(spec: ClassifySpec, ans: Record<string, string[]>): JudgeResult {
  // ans: bucketId -> itemIds;按 item 粒度判命中
  let hit = 0, total = 0;
  for (const [itemId, rightBucket] of Object.entries(spec.key)) {
    total++;
    for (const [bucketId, ids] of Object.entries(ans)) {
      if (ids.includes(itemId) && bucketId === rightBucket) hit++;
    }
  }
  const score = total === 0 ? 0 : hit / total;
  return { isCorrect: score === 1, score };
}
```

### 4.5 流程编排评分(ALE_FLOW,G7+)

```typescript
function judgeFlow(spec: FlowSpec, ans: string[]): JudgeResult {
  // 双段:序列位置分(0.6) + 硬约束满足分(0.4)
  const posHits = ans.filter((v, i) => v === spec.steps[i]).length;
  const seqScore = posHits / spec.steps.length;
  let ok = 0;
  for (const c of spec.constraints) {           // 如 {before:'collect', after:'train'}
    const bi = ans.indexOf(c.before), ai = ans.indexOf(c.after);
    if (bi >= 0 && ai >= 0 && bi < ai) ok++;
  }
  const consScore = spec.constraints.length === 0 ? 1 : ok / spec.constraints.length;
  const score = 0.6 * seqScore + 0.4 * consScore;
  return { isCorrect: score === 1, score };
}
```

### 4.6 掌握度 EMA(六维画像 + 题目粒度,单写者)

- **写者唯一**:仅 `ProfileService`(B8)在结算事务内更新,其他模块只读(G 守卫)
- 题目粒度:`mastery' = mastery + α(correct - mastery)`,α=0.3;`streak` 连对计数;`streak≥2 且 mastery≥0.85` → 发 `ale.item.mastered` 注册复习(R3)
- 维度粒度:按 item.domain 聚合到六维 EMA(α=0.15,慢变量防抖动);`sample_count<5` 时画像接口返回 `insufficientData=true`(最小样本量护栏,禁出雷达图)
- 实验/演练/公约行为**不进入**判题画像,仅入"人机协作"维的行为分(§4.8)

### 4.7 体验实验室(LAB,预计算确定性模拟 G4)

```typescript
async function runLab(userId: bigint, lab: AleLab, params: LabParams): Promise<LabRun> {
  // 参数范围校验(超范围 46613)
  validateParams(lab.paramSpec, params);
  // 确定性查表:参数组合 → 预计算结果(零真实训练 G4)
  const key = canonicalKey(params);              // 归一化(排序/取整/枚举映射)
  const result = lab.resultMatrix[key] ?? nearestGrid(lab.resultMatrix, params);
  if (!result) throw new BizException(46613);
  return persistRun(userId, lab, params, result); // CREATED→SIMULATING→COMPLETED
}
```

- **结果矩阵命题期生成**:教研用离线脚本在命题环境计算(允许真实训练离线跑),结果连同图表快照物化进 `result_matrix`;运行期纯查表,平台不为本域开通任何真实训练/推理任务(G4 红线)
- **网格插值规则**:连续参数(如样本量 10/50/100)仅开放离散档位,禁自由数值;`nearestGrid` 仅在档内映射,跨档拒绝
- **结果呈现**:指标(准确率/混淆矩阵示意)+ 概念锚点(链向知识卡)+ 成长型话术;**禁"你的模型"类拥有感误导话术**,统一表述"这次模拟实验"(C1)

### 4.8 识别演练(DRILL)与行为分

- 剧本白名单:`ale_scenario.status=PUBLISHED` 且 `fiction_proof` 非空(G6)且 `case_source` 非空(G8)
- 演练流:渲染剧本 turns(含虚构 artifacts:合成语音波纹图/虚构截图示意)→ 到达 decisionPoint → 推送 ALE_SCENARIO 题 → 双段判题 → 讲解(优先静态解析,AI 补充走 §5 管线)
- 破绽解释库:每个 `red_flag_key` 对应静态解释文案(命题期审核),演练报告全量展示
- 行为分:`behavior = 0.5×演练完成率 + 0.3×公约联签状态 + 0.2×实验概念锚点点击率`;周更(Job),EMA α=0.2 计入"人机协作"维
- **焦虑防护**:演练报告仅展示"识别率/破绽掌握",不给"被骗指数"类焦虑话术(C5)

### 4.9 每日一题(DAILY)

```typescript
async function drawDaily(userId: bigint, date: string): Promise<AleItem> {
  const key = `ale:daily:${userId}:${date}`;
  const cached = await redis.get(key);
  if (cached) return loadItem(BigInt(cached));
  const pool = await loadPublishedPool(userStage(userId)); // 学段过滤后 PUBLISHED 池
  const idx = Number(BigInt('0x' + sha1(`${userId}:${date}`).slice(0, 8)) % BigInt(pool.length));
  const ok = await redis.set(key, String(pool[idx].id), 'EX', 172800, 'NX');
  return ok ? pool[idx] : loadItem(BigInt(await redis.get(key)!)); // 并发下读胜者
}
```

---

## 5. AI 讲解与辅助命题

### 5.1 使用场景与配额

| 场景 | 模型用途 | 配额 | 降级 |
|---|---|---|---|
| 答错讲解(SSE) | 启发式讲解(不直接报答案 G2) | 10 次/日/生 | 静态解析兜底(46620 语义帧) |
| 演练复盘 | 破绽信号讲解 | 含在演练次数内 | 静态解释库 |
| 实验解读 | 实验结果概念解读 | 含在实验次数内 | 静态概念锚点 |
| 家长建议 | 周报中亲子沟通建议 | 1 次/周/家庭 | 静态模板 |

**禁场景**:判题/命题定稿/剧本生成/真实训练任务/任何真实 AI 产品评价(§5.3 拦截)。

### 5.2 讲解 Prompt 模板(`ALE_EXPLAIN_V1`,注册进 Prompt 编排系统)

```text
[系统] 你是中小学人工智能通识讲师。学段:{stage}。子域:{domain}。
规则:1) 用启发式提问引导,不直接报答案;2) 概念表述限于题目快照与课标口径,
禁"AI有意识/AI会统治人类/AI什么都能做"等误导断言;3) 禁推荐任何真实AI产品/平台/网站,
禁引导学生课后自行访问外部AI工具;4) 识别演练场景只讲破绽信号识别方法,不复述伪造技术细节;
5) 禁技术恐慌与技术崇拜两极话术。
[输入] 题干:{stem} 学生答案:{answer} 正确解析:{explanation}
[输出] ≤200 字,分 2-3 步引导。
```

### 5.3 AI 概念断言拦截(G7,本域最高危防线)

- **输入侧**:学生自由提问(如从讲解追问)经敏感词 + 分类器双检,命中"哪个AI最好/推荐个AI/怎么注册XX"→ 固定话术拒答("我们先把这道题的概念弄清楚")
- **输出侧**:流式输出经**概念断言白名单校验**——仅允许题目快照与课标概念表内出现的术语与事实;出现任何真实产品名/平台名/网址/误导性断言("AI有感情""AI会取代所有工作")→ 截断 + 降级静态解析 + 审计留痕
- **词表运营**:误导断言词表双向过滤(输入+输出),版本化管理,变体(拼音/谐音/emoji)纳入

### 5.4 AI 辅助命题入库审核管线

- AI 仅可生成**练习题草稿**(题干/选项/解析草稿),禁生成识别演练剧本(G8)、禁生成知识卡正文、禁生成实验结果矩阵(G4)
- 草稿 → 命题人编辑 → 概念口径核对(对照课标概念表)→ 双人复核 → PUBLISHED
- 发布红线:ALE_FLOW 题 `flow_spec.constraints` 须经脚本静态校验(约束可满足、无环冲突);未校验不得发布

---

## 6. API 接口设计

### 6.1 接口清单

| # | 方法 | 路径 | 角色 | 说明 |
|---|---|---|---|---|
| 1 | POST | `/api/v1/ale/sessions` | 学生 | 创建会话(幂等) |
| 2 | GET | `/api/v1/ale/sessions/{id}` | 学生 | 会话详情 |
| 3 | GET | `/api/v1/ale/sessions/{id}/items` | 学生 | 拉取题目(不含答案键 G2) |
| 4 | POST | `/api/v1/ale/sessions/{id}/answers` | 学生 | 单题提交 |
| 5 | POST | `/api/v1/ale/sessions/{id}/settle` | 学生 | 结算 |
| 6 | GET | `/api/v1/ale/sessions/{id}/explain` | 学生 | SSE 讲解 |
| 7 | GET | `/api/v1/ale/knowledge-cards` | 学生 | 知识卡列表 |
| 8 | GET | `/api/v1/ale/daily` | 学生 | 每日一题 |
| 9 | GET | `/api/v1/ale/labs` | 学生 | 实验列表(学段过滤) |
| 10 | POST | `/api/v1/ale/labs/{id}/runs` | 学生 | 发起实验(幂等,日限 3) |
| 11 | GET | `/api/v1/ale/lab-runs/{id}` | 学生 | 实验结果 |
| 12 | GET | `/api/v1/ale/scenarios` | 学生 | 演练剧本列表 |
| 13 | POST | `/api/v1/ale/scenario-drills` | 学生 | 发起演练(=mode=DRILL 会话) |
| 14 | GET | `/api/v1/ale/prompt-tasks` | 学生 | 提示词任务列表(需公约 46618) |
| 15 | POST | `/api/v1/ale/prompt-tasks/{id}/submissions` | 学生 | 提交槽位值 |
| 16 | GET | `/api/v1/ale/profile` | 学生 | 六维画像 |
| 17 | POST | `/api/v1/ale/pledge` | 学生 | 签署 AI 使用公约 |
| 18 | GET | `/api/v1/ale/pledge` | 学生 | 公约状态查询 |
| 19 | GET | `/api/v1/ale/parent/report` | 家长 | 素养周报 |
| 20 | POST | `/api/v1/ale/parent/pledge/countersign` | 家长 | 公约联签(家长门核验) |
| 21 | GET | `/api/v1/ale/parent/lab-runs` | 家长 | 孩子实验记录 |
| 22-27 | — | `/api/v1/ale/admin/items|cards|labs|scenarios|prompt-tasks/**` | 管理端 | CRUD + 双人复核发布 |
| gRPC | — | `AleService.GetAiLiteracySummary` | 内部 | 成长档案供数(R11) |
| gRPC | — | `AleService.GetWeeklyLabSummary` | 内部 | 家长端学情聚合 |

### 6.2 创建会话(#1)

```json
// POST /api/v1/ale/sessions
// Header: Idempotency-Key: {uuid}
{ "mode": "LEARN", "domainScope": ["AI_COG","DATA_SENSE"], "itemCount": 10 }
// 201
{ "code": 0, "data": { "sessionId": 66001, "sessionNo": "ale-20261208-0001",
  "status": "CREATED", "itemCount": 10, "dataVersion": "ale-2026.12.1" } }
// 防沉迷拦截: 200 { "code": 46621, "message": "当前时段不可学习" } (语义帧)
// AI_CREATE 域未签公约: 200 { "code": 46618, "message": "请先签署AI使用公约" } (引导帧)
```

### 6.3 单题提交(#4)

```json
// POST /api/v1/ale/sessions/66001/answers
// Header: Idempotency-Key: {uuid}
{ "itemId": 4401, "answer": { "selected": "B" }, "durationMs": 7600,
  "clientRequestId": "ans-3e8a..." }
// 200
{ "code": 0, "data": { "isCorrect": true, "score": 1,
  "correctAnswer": { "selected": "B" },
  "explanation": { "steps": ["..."] }, "masteryDelta": 0.11 } }
// 幂等重发: 200 返回首次结果(ale:idem 命中); 会话已结算: 200 { "code": 46607 }
```

### 6.4 讲解(#6,SSE)

```text
GET /api/v1/ale/sessions/66001/explain?itemId=4401
event: chunk   data: {"text":"先想一想,这个应用需要'学习'数据吗…"}
event: chunk   data: {"text":"普通程序和AI程序最大的区别是什么?你试试?"}
event: done    data: {"quotaLeft": 7}
// 额度尽: event: done data: {"code":46620,"fallback":"STATIC"} 客户端渲染静态解析
// 拦截触发: event: done data: {"code":46623,"fallback":"STATIC"} + 审计留痕(G7)
```

### 6.5 发起实验(#10)

```json
// POST /api/v1/ale/labs/3301/runs
// Header: Idempotency-Key: {uuid}
{ "params": { "feature": "color+shape", "sampleSize": 50 }, "clientRequestId": "lab-5b2d..." }
// 201 { "code":0, "data": { "runId": 99001, "status": "SIMULATING" } }
// 轮询 GET /api/v1/ale/lab-runs/99001
// 200 { "code":0, "data": { "status":"COMPLETED",
//   "result": { "metrics": {"accuracy": 0.86}, "chartRef": "snap://ale/lab/3301/c50",
//     "conceptKeys": ["feature","sample_size"], "note": "这次模拟实验里,样本越多分类越稳" } } }
// 参数超范围: 200 { "code": 46613, "message": "参数超出实验范围" } (语义帧)
// 日限: 200 { "code": 46612, "message": "今日实验次数已用完" } (语义帧)
```

### 6.6 提示词任务提交(#15)

```json
// POST /api/v1/ale/prompt-tasks/5501/submissions
{ "slotValues": { "1": "讲故事", "2": "三年级同学", "3": "什么是算法" },
  "clientRequestId": "pt-7c4f..." }
// 200 { "code":0, "data": { "isValid": true, "matchedKey": "story|g3|algo",
//   "outputSnapshot": "snap://ale/prompt/5501/story_g3_algo",
//   "teachPoint": "给定了风格和对象,回答会更合适" } }
// 自由槽含个人信息: 200 { "code": 46617, "message": "不要填写真实姓名学校等信息哦" } (引导帧 G9)
```

### 6.7 家长联签(#20,CAS)

```json
// POST /api/v1/ale/parent/pledge/countersign
// Header: X-Parent-Grant-Token: {家长门令牌 R11}
{ "pledgeId": 8801, "version": 1 }
// 200 { "code":0, "data": { "status": "COUNTERSIGNED", "version": 2 } }
// CAS 冲突: 409 { "code": 46604, "message": "公约状态已变更" }
```

---

## 7. 关键代码示例

### 7.1 会话创建(NestJS/TypeScript,幂等 + 防沉迷 fail-closed + 公约前置)

```typescript
async createSession(userId: bigint, dto: CreateSessionDto, idemKey: string) {
  const idemHit = await this.redis.get(`ale:idem:session:${userId}:${idemKey}`);
  if (idemHit) return JSON.parse(idemHit);                    // 幂等返回
  // G5 防沉迷 fail-closed:异常即拒绝,不放行
  const allowed = await this.antiAddiction.check(userId, 'AI_LITERACY')
    .catch(() => ({ allowed: false, code: 46621 }));
  if (!allowed.allowed) throw new BizException(allowed.code ?? 46621);

  const stage = await this.userStage.resolve(userId);
  this.guardStage(dto, stage);                                 // 46608 学段校验
  // AI_CREATE 子域/提示词任务前置:公约已签署(G3+)
  if (dto.domainScope?.includes('AI_CREATE') || dto.mode === 'LAB') {
    const pledge = await this.pledgeService.current(userId);
    if (!pledge || pledge.status === 'REVOKED') throw new BizException(46618);
  }
  const items = await this.assembler.assemble(userId, dto, stage); // §4.1 三集合
  return this.dataSource.transaction(async em => {
    const session = await em.save(AleSession, {
      sessionNo: await this.idGen.next('ale'), userId, mode: dto.mode,
      domainScope: dto.domainScope, stage, itemCount: items.length,
      status: 'CREATED', dataVersion: this.snapshot.current, clientRequestId: idemKey,
    });
    await em.save(AleOutbox, { eventId: uuid(), eventType: 'ale.session.created',
      payload: { sessionId: session.id, userId, mode: dto.mode } });
    await this.redis.set(`ale:idem:session:${userId}:${idemKey}`,
      JSON.stringify(session), 'EX', 86400);
    return session;
  });
}
```

### 7.2 判题路由与流程评分(见 §4.2/§4.5,略)

### 7.3 掌握度 EMA 单写者(TypeORM 事务 + CAS)

```typescript
async updateMastery(em: EntityManager, userId: bigint, item: AleItem, correct: boolean) {
  const row = await em.findOne(AleItemMastery,
    { where: { userId, itemId: item.id }, lock: { mode: 'pessimistic_write' } });
  const alpha = 0.3;
  const prev = row?.mastery ?? 0;
  const next = prev + alpha * ((correct ? 1 : 0) - prev);
  const streak = correct ? (row?.streak ?? 0) + 1 : 0;
  await em.save(AleItemMastery, { userId, itemId: item.id,
    mastery: next, streak, lastResult: correct,
    version: (row?.version ?? 0) + 1 });
  // 维度 EMA(α=0.15)同步更新 ale_profile 对应列(G 单写者)
  await this.profile.applyDelta(em, userId, item.domain, next - prev);
  // mastered 注册复习(R3)
  if (streak >= 2 && next >= 0.85) {
    await em.save(AleOutbox, { eventId: uuid(), eventType: 'ale.item.mastered',
      payload: { userId, itemId: item.id, mastery: next } });
  }
}
```

### 7.4 实验发起(日限 + 互斥 + 确定性查表)

```typescript
async startLabRun(userId: bigint, labId: bigint, dto: LabRunDto) {
  const lab = await this.labRepo.published(labId);
  if (!lab) throw new BizException(46610);
  this.guardStage(lab.stageMin, await this.userStage.resolve(userId)); // 46608
  // 单活跃实验互斥(G12)
  const lock = await this.redis.set(`ale:lab:lock:${userId}`, '1', 'EX', 10, 'NX');
  if (!lock) throw new BizException(46611);
  try {
    // 日限 3 次(INCR 原子计数)
    const dayKey = `ale:lab:quota:${userId}:${yyyyMMdd()}`;
    const cnt = await this.redis.incr(dayKey);
    if (cnt === 1) await this.redis.expire(dayKey, 172800);
    if (cnt > 3) throw new BizException(46612);

    validateParams(lab.paramSpec, dto.params);                 // 46613
    const result = lookupResultMatrix(lab.resultMatrix, dto.params); // §4.7 纯查表
    return this.dataSource.transaction(async em => {
      const run = await em.save(AleLabRun, {
        runNo: await this.idGen.next('aler'), labId, userId,
        params: dto.params, result, status: 'COMPLETED',        // 查表即完成
        clientRequestId: dto.clientRequestId, completedAt: new Date(),
      });
      await em.save(AleOutbox, { eventId: uuid(), eventType: 'ale.lab.completed',
        payload: { userId, labId, runId: run.id, labType: lab.labType } });
      return run;
    });
  } finally {
    await this.redis.del(`ale:lab:lock:${userId}`);
  }
}
```

### 7.5 提示词提交(G9 双检 + 确定性快照匹配)

```typescript
async submitPrompt(userId: bigint, taskId: bigint, dto: PromptSubmitDto) {
  const task = await this.taskRepo.published(taskId);
  if (!task) throw new BizException(46616);
  // G9 双检:敏感词 + 个人信息正则(姓名/学校/电话/地址模式)
  for (const [key, val] of Object.entries(dto.slotValues)) {
    const slot = task.slotSpec.find(s => s.key === key);
    if (!slot) throw new BizException(46600);
    if (slot.free && (sensitiveHit(val) || personalInfoHit(val))) {
      throw new BizException(46617);                           // 引导帧
    }
    if (slot.dictRef && !dictContains(slot.dictRef, val)) throw new BizException(46600);
    if (val.length > slot.maxLen) throw new BizException(46600);
  }
  // 确定性最近邻匹配预计算快照(零真实模型调用 G9)
  const matchedKey = nearestSnapshotKey(task.outputSnapshots, dto.slotValues);
  return this.dataSource.transaction(async em => {
    const sub = await em.save(AlePromptSubmission, {
      taskId, userId, slotValues: dto.slotValues,
      matchedKey, isValid: true, clientRequestId: dto.clientRequestId,
    });
    return { submissionId: sub.id, matchedKey,
      outputSnapshot: task.outputSnapshots[matchedKey] ?? null,
      teachPoint: task.teachPoint };
  });
}
```

### 7.6 SSE 讲解编排(断言拦截 + 降级)

```typescript
async *explainStream(sessionId: bigint, itemId: bigint, userId: bigint) {
  const quota = await this.quota.consume(userId, 'ALE_EXPLAIN', 10);
  if (!quota.ok) { yield done(46620, 'STATIC'); return; }     // 静态兜底
  const item = await this.itemRepo.publishedSnapshot(itemId);
  const allowlist = buildConceptAllowlist(item);               // G7 概念白名单
  const stream = this.llm.stream('ALE_EXPLAIN_V1', buildCtx(item));
  for await (const chunk of stream) {
    if (conceptAssertionHit(chunk, allowlist)) {               // 真实产品/误导断言
      yield done(46623, 'STATIC');                             // 截断降级 + 审计
      await this.audit.log('ALE_AI_INTERCEPT', { userId, itemId, chunk });
      return;
    }
    yield sse('chunk', { text: chunk });
  }
  yield sse('done', { quotaLeft: quota.left });
}
```

---

## 8. 状态流转

### 8.1 会话状态机

```mermaid
stateDiagram-v2
    [*] --> CREATED: 创建(幂等)
    CREATED --> ACTIVE: 首题拉取
    CREATED --> EXPIRED: 30min 未激活
    ACTIVE --> SETTLING: 全部作答完成
    ACTIVE --> ABANDONED: 手动放弃/24h 超时
    SETTLING --> SETTLED: 聚合+画像+事件完成
    SETTLED --> [*]
    ABANDONED --> [*]
    EXPIRED --> [*]
```

### 8.2 内容状态机(题目/知识卡/实验/剧本/提示词任务共用)

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_REVIEW: 提交审核
    PENDING_REVIEW --> PUBLISHED: 双人复核通过(流程题脚本校验)
    PENDING_REVIEW --> DRAFT: 驳回
    PUBLISHED --> SUSPENDED: 紧急下线(时效/纠错)
    SUSPENDED --> PUBLISHED: 修复重上
    PUBLISHED --> ARCHIVED: 归档
    ARCHIVED --> [*]
```

### 8.3 实验运行状态机

```mermaid
stateDiagram-v2
    [*] --> CREATED: 发起(幂等+日限+互斥)
    CREATED --> SIMULATING: 参数校验通过
    CREATED --> EXPIRED: 校验失败/超时
    SIMULATING --> COMPLETED: 命中预计算结果
    SIMULATING --> FAILED: 快照缺失(阻断告警)
    COMPLETED --> [*]
    FAILED --> [*]
    EXPIRED --> [*]
```

### 8.4 守卫规则表

| 守卫 | 规则 | 失败处理 |
|---|---|---|
| G1 | 判题/评分全确定性,LLM 零参与 | 架构约束,代码评审红线 |
| G2 | 作答前答案键/解析零下发;结算前仅本题维度返回 | 序列化白名单(§6.3) |
| G3 | 命题期快照隔离,运行期零跨服务读;`data_version` 不一致拒绝发布 | 发布管线校验 |
| G4 | **零真实模型训练/推理**:实验室与提示词任务全部为预计算确定性模拟;平台不为本域开通任何真实训练/推理任务 | Schema + 网关配额双重红线 |
| G5 | 防沉迷 fail-closed,异常即拒 | 46621 语义帧 |
| G6 | 识别材料全虚构:人物/品牌/平台/账号全虚构,`fiction_proof` 留痕;禁真实人物换脸/真实聊天截图 | 发布校验 + 巡检 |
| G7 | AI 概念断言拦截:白名单外术语/真实产品/误导断言即截断 | 46623 + 审计 |
| G8 | 演练剧本白名单制,`case_source` 必填(公开科普/监管通报改编),AI 零生成真实案例细节 | 发布校验 |
| G9 | 提示词任务输入护栏:模板填空为主,自由槽敏感词+个人信息双检;学生输入不触达真实模型 | 46617 + 审计 |
| G10 | 零排名零榜单;实验/演练结果仅本人+绑定家长可见 | 查询层强制过滤 |
| G11 | 注销级联:会话/作答/实验/提交/公约 24h 内物理删除 | 级联 Job + 对账 |
| G12 | 单活跃会话/实验互斥;适龄闸按学段开放矩阵服务端权威(PRE 零实验零演练) | 46611/46608 |

### 8.5 竞态裁决

| 场景 | 裁决 |
|---|---|
| 同题并发提交 | `uk_session_item` 唯一约束,后到者返回首次结果 |
| 实验并发发起 | `ale:lab:lock` 互斥 + 日限 INCR 原子;重复 clientRequestId 返回首次 run |
| 演练发起与额度扣减并发 | 会话创建事务内扣减,唯一键防重 |
| 公约签署与联签并发 | version CAS,后到者 46604;同人同版本 `uk_user_version` |
| 每日一题并发抽取 | SETNX,读胜者(§4.9) |
| 结算与在途提交并发 | SETTLING 起拒收新提交(46607),在途事务完成后聚合 |

---

## 9. 幂等与并发

| 场景 | 幂等机制 |
|---|---|
| 创建会话 | `Idempotency-Key` + `uk_client_req` + Redis 24h 结果缓存 |
| 单题提交 | `clientRequestId` + `uk_session_item` 双保险 |
| 发起实验 | `clientRequestId` + `uk_client_req` + 日限 INCR 原子 |
| 提示词提交 | `clientRequestId` + `uk_client_req` |
| 公约签署 | `uk_user_version` 同人同版本唯一,重复签署返回当前态(幂等 200) |
| 家长联签 | version CAS,重复联签返回当前态(幂等 200) |
| 事件投递 | Outbox `uk_event_id` + relay 至少一次,消费方去重 |
| 级联删除 | 删除 Job 幂等(按 user_id 分批,已删跳过) |

---

## 10. 领域事件

### 10.1 发布(`ale_outbox` 同事务,relay 投递)

| 事件 | 触发 | 主要订阅方 |
|---|---|---|
| `ale.session.created` | 会话创建 | 时长归因 |
| `ale.session.settled` | 结算完成 | 激励中心/学情聚合/时长归因 |
| `ale.item.mastered` | 掌握达标 | 复习引擎(R3)/成长档案 |
| `ale.lab.completed` | 实验完成 | 激励中心/家长端动态/行为分 Job |
| `ale.drill.completed` | 演练完成 | 安全预警联动(R8)/学情聚合 |
| `ale.pledge.signed` | 公约签署/联签 | 家长通知/成长档案 |
| `ale.profile.weekly_updated` | 周画像更新 | 家长周报/成长档案 |

### 10.2 上游订阅

| 事件 | 来源 | 处理 |
|---|---|---|
| 用户注销 | 用户中心 | G11 级联删除(会话/作答/实验/提交/公约/画像) |
| 家长解绑 | 家庭账户 | 实验/报告可见性即时失效(G10) |
| 防沉迷策略变更 | 防沉迷引擎 | 本地缓存失效,下会话生效 |
| 安全预警(AI 诈骗热点) | 安全教育模块/MLE(R8) | 对应 drill_category 剧本权重上调运营提示 |
| 内容时效预警 | 时效监控引擎 | 涉时效知识卡(如 AI 发展节点)SUSPENDED |

---

## 11. 错误处理

### 11.1 业务错误码(`46600-46699` 段,全库复核确认 466xx 零占用)

| 码 | 标识 | HTTP | 说明 |
|---|---|---|---|
| 46600 | ALE_PARAM_INVALID | 400 | 参数错误 |
| 46601 | ALE_ITEM_NOT_FOUND | 404 | 题目不存在 |
| 46602 | ALE_ITEM_NOT_PUBLISHED | 409 | 题目未发布 |
| 46603 | ALE_SESSION_NOT_FOUND | 404 | 会话不存在 |
| 46604 | ALE_STATE_ILLEGAL | 409 | 状态非法/CAS 冲突(会话/公约通用) |
| 46605 | ALE_SESSION_EXPIRED | 200* | 会话已过期(语义帧) |
| 46606 | ALE_ANSWER_DUPLICATE | 200* | 重复提交,返回首次结果(幂等帧) |
| 46607 | ALE_ANSWER_AFTER_SETTLE | 200* | 结算后提交(语义帧) |
| 46608 | ALE_STAGE_NOT_ALLOWED | 403 | 学段未开放 |
| 46609 | ALE_CONTENT_VERSION_STALE | 409 | 内容版本过期,请刷新 |
| 46610 | ALE_LAB_NOT_FOUND | 404 | 实验不存在 |
| 46611 | ALE_LAB_BUSY | 200* | 有进行中的实验(互斥语义帧) |
| 46612 | ALE_LAB_DAILY_LIMIT | 200* | 实验日限 3 次(语义帧) |
| 46613 | ALE_LAB_PARAM_OUT_OF_RANGE | 200* | 实验参数超范围(语义帧) |
| 46614 | ALE_SCENARIO_NOT_FOUND | 404 | 剧本不存在 |
| 46615 | ALE_DRILL_DAILY_LIMIT | 200* | 演练日限 3 次(语义帧) |
| 46616 | ALE_PROMPT_TASK_NOT_FOUND | 404 | 提示词任务不存在 |
| 46617 | ALE_PROMPT_INPUT_REJECTED | 200* | 输入含敏感词/个人信息(引导帧 G9) |
| 46618 | ALE_PLEDGE_REQUIRED | 200* | 请先签署 AI 使用公约(引导帧) |
| 46619 | ALE_PLEDGE_NOT_FOUND | 404 | 公约记录不存在 |
| 46620 | ALE_AI_QUOTA_EXHAUSTED | 200* | AI 讲解额度尽,静态兜底(语义帧) |
| 46621 | ALE_ANTI_ADDICTION_BLOCKED | 200* | 防沉迷拦截(语义帧) |
| 46622 | ALE_ACCOUNT_CANCELLING | 403 | 注销中禁写 |
| 46623 | ALE_AI_ASSERTION_INTERCEPTED | 200* | AI 断言拦截,静态兜底(语义帧) |
| 46624 | ALE_PARENT_NOT_BOUND | 403 | 未绑定家长 |
| 46625 | ALE_RATE_LIMITED | 429 | 触发限流 |
| 46626 | ALE_FLOW_SPEC_INVALID | 400 | 流程编排结构非法 |
| 46627 | ALE_INTERNAL | 500 | 内部错误 |

`*` = 200 语义帧:客户端按码渲染中性 UI,不弹错误。

### 11.2 降级矩阵

| # | 故障 | 降级 |
|---|---|---|
| D1 | Redis 不可用 | 幂等走 DB 唯一键;每日一题走 DB 记录;限流旁路(放宽告警) |
| D2 | LLM 网关不可用 | 讲解全量静态解析兜底 |
| D3 | 家长门不可用 | 公约联签 fail-closed(涉未成年人承诺);训练会话不受影响 |
| D4 | 复习引擎不可用 | due 集合为空 → 按低掌握度补齐;掌握度注册 Outbox 积压重试 |
| D5 | 激励中心不可用 | 事件 Outbox 重试,主链路无感 |
| D6 | 素材服务快照缺失 | 阻断发布(G3),线上运行期无影响 |
| D7 | 审核管线不可用 | 新内容不入库;线上 PUBLISHED 内容不受影响 |
| D8 | Kafka 不可用 | Outbox 表堆积,relay 恢复后追平;日终对账兜底 |
| D9 | 防沉迷不可用 | fail-closed(G5)——总红线,不可降级为放行 |
| D10 | **总红线** | 判题确定性(G1)/答案键零下发(G2)/零真实训练(G4)/材料全虚构(G6)/AI 断言拦截(G7)/防沉迷(G5)不可降级 |

### 11.3 边界条件

- 实验参数仅开放离散档位;自由数值/越界枚举 → 46613;`result_matrix` 缺键 → FAILED + P1 告警(发布期应阻断)
- 提示词自由槽长度超 `maxLen`、字典槽值不在词表 → 46600;含个人信息 → 46617
- 公约版本升级:旧版本 `COUNTERSIGNED` 不失效,但新 AI_CREATE 内容要求新版本签署(运营配置)
- 家长撤回联签 → `REVOKED`,AI_CREATE 子域与实验入口即时关闭(46618)
- PRE 学段请求任何实验/演练/提示词接口 → 46608
- 流程题 `flow_spec.constraints` 存在不可满足约束 → 发布阻断(§5.4),线上出现按内容事故处理

---

## 12. 缓存与性能

- **读多写少**:知识卡/剧本/实验定义/题目走本地缓存(Caffeine 5min)+ Redis 二级;`data_version` 变更广播失效(`ale:pool:version`)
- **画像读**:`ale:profile:cache` 30min,写穿透失效;周报 Job 批量预热
- **实验结果**:`result_matrix` 随实验定义缓存,查表零 DB 压力;运行记录按 `(user_id, created_at)` 索引,分页 20/页
- **热点**:每日一题池按学段预加载内存;`hash` 抽取零 DB 压力
- **容量估算**(DAU 50 万,AI 通识渗透 3% = 1.5 万日活):
  - `ale_answer_log`:人均 4 题/日 → 6 万行/日,月分区,保留 12 个月
  - `ale_lab_run`:人均 1.5 次/日 → 2.3 万行/日
  - `ale_prompt_submission`:人均 1 次/日 → 1.5 万行/日
  - LLM 讲解:1.5 万 × 30% 触发 × 平均 1.2 次 ≈ 5400 次/日
  - 家长周报:1.5 万家庭/周,Job 错峰生成

---

## 13. 安全与合规

| # | 红线 | 说明 |
|---|---|---|
| C1 | **科学性与反误导** | AI 概念表述经教研双审,对齐课标口径;禁"AI有意识/AI统治人类/AI万能"两极话术;实验结果禁"你的模型"拥有感误导,统一"模拟实验"表述;话术库运营审核 |
| C2 | **零真实人物伪造材料** | 识别演练素材人物/品牌/平台/账号全虚构(G6);合成素材留痕(生成工具+时间+操作人);禁真实人物换脸/真实聊天截图 |
| C3 | **零外部工具引导** | 不推荐/不引导注册任何真实 AI 产品/平台/网站;不讲"回家试试 XX";本域界面零外部链接;G7 输出侧拦截产品名 |
| C4 | **个人信息零收集** | 提示词/自由文本槽位禁含真实姓名/学校/住址/联系方式(G9 双检);实验参数不含任何个人信息 |
| C5 | **价值观向善** | 伦理情景多元视角呈现但结论引导科技向善;禁技术恐慌与技术崇拜;演练报告零焦虑话术 |
| C6 | **零排名零榜单** | 无素养排行/实验次数榜/班级比较,永久禁止(G10) |
| C7 | **AIGC 标识常驻** | 本域 AI 生成讲解/素材 AIGC 徽标常驻;合成素材元数据留痕 |
| C8 | **数据最小化** | 实验参数/交互数据仅学习分析用途;不采集设备外数据;无全量导出接口 |
| C9 | **注销即删** | 会话/作答/实验/提交/公约注销后 24h 物理删除(G11);仅匿名化聚合统计留存 |
| C10 | **广告隔离** | 本域内容零商业植入,禁 AI 产品/课程导流;运营位不得投放 AI 工具类素材 |

---

## 14. 监控指标

| # | 指标 | 阈值 | 级别 |
|---|---|---|---|
| M1 | 会话创建成功率 | < 99% | P2 |
| M2 | 判题 P99 延迟 | > 200ms | P2 |
| M3 | AI 断言拦截率(G7) | > 0.5% 日 | P1(词表失效信号) |
| M4 | AI 讲解静态兜底率 | > 40% | P2 |
| M5 | 实验 FAILED 率(快照缺失) | > 0 | P1(发布管线事故) |
| M6 | 提示词 46617 拦截率 | > 8% 日 | P3(引导文案优化信号) |
| M7 | Outbox 积压 | > 5min | P2 |
| M8 | 级联删除及时率(G11) | < 100% 24h | P1(合规) |
| M9 | 公约联签平均时长 | > 72h | P3(引导优化) |
| M10 | 日终对账:会话结算数 vs answer_log 聚合 | 不一致 | P2 |

---

## 15. 测试要点

1. **判题封闭性**:七题型全量单测(含 ALE_CLASSIFY 逐桶命中边界、ALE_FLOW 约束双段、ALE_SCENARIO 双段权重)
2. **G4 零真实训练**:网关配额断言本域无任何真实训练/推理调用;实验结果与 `result_matrix` 逐键对账
3. **G7 拦截**:构造真实产品名/误导断言/拼音变体注入,断言截断 + 审计 + 静态兜底
4. **G9 双检**:构造含姓名/学校/电话/地址模式的槽位值,断言 46617;词表变体纳入回归
5. **幂等矩阵**:§9 八场景并发重放,结果唯一
6. **状态机**:非法迁移全拒绝(如 SETTLED→ACTIVE、COMPLETED→SIMULATING)
7. **学段闸**:PRE 请求实验/演练/提示词全 46608;G1-G2 请求 ML_BASIC 题 46608
8. **公约前置**:未签署发起 AI_CREATE 会话/实验 → 46618;撤回联签后入口即时关闭
9. **防沉迷 fail-closed**:上游超时/异常 → 46621,无放行路径
10. **级联删除**:注销后 24h 内六表零残留,对账通过

---

## 16. 与其他文档的关系

| 文档 | 关系 |
|---|---|
| 《编程学习系统-详细设计》 | R6 边界互斥:编程技能归其,本引擎零代码;编程概念知识卡可单向引用 |
| 《服务端-信息技术学科智能辅导与编程实践自动评测引擎》 | R7:学科章节同步归其;AI 通识素养归本引擎;知识点标签单向投影 |
| 《服务端-媒介素养与信息辨别训练引擎(MLE)》 | R8:AIGC/深度伪造专项归本引擎;通用信息辨别归其;热点事件联动(§10.2) |
| 《服务端-AI提示词注入攻击防御与对抗性输入智能识别拦截引擎》 | R9:平台工程安全归其;本引擎仅概念教学,学生输入不触达真实模型(G4/G9) |
| 《安全教育内容模块-详细设计》 | 通用安全归其;AI 安全专项(隐私/伪造识别)归本引擎 |
| 《间隔重复算法与遗忘曲线复习调度引擎》 | R3:复习调度外置 |
| 《用户学习激励中心与行为奖励统一规则引擎》 | R4:激励外发单写 |
| 《服务端-统一家长门与监护人授权核验引擎》 | R11:公约联签核验权威 |
| 《学习时长统计与有效性判定引擎》 | R5:category=AI_LITERACY |
| 《学生电子成长档案与综合素质评价服务》 | R11:gRPC 供数六维摘要 |
| 客户端 AI 通识页面 / E2E 链路 | **后续批次**(R12):实验室页/演练页/公约页/家长端页与端到端链路 |

---

## 17. 验收场景

| # | 场景 | 验收点 |
|---|---|---|
| AC01 | G3 学生创建 LEARN 会话(含 AI_ETHICS) | 三集合护栏生效,题目不含答案键 |
| AC02 | PRE 学生请求实验接口 | 46608 |
| AC03 | ALE_CLASSIFY 分类题提交全对 | 判题通过,mastery EMA 更新,answer_log 落库 |
| AC04 | ALE_FLOW 序列对但硬约束违反 | 总分=0.6×1+0.4×0=0.6,记 partial |
| AC05 | 同题重复提交(同 clientRequestId) | 返回首次结果,answer_log 仅一行 |
| AC06 | 结算后提交 | 46607 语义帧 |
| AC07 | 未签公约发起 AI_CREATE 会话 | 46618 引导帧;签署+联签后放行 |
| AC08 | 实验参数超范围 | 46613 语义帧,无运行记录落库 |
| AC09 | 实验日第 4 次发起 | 46612 语义帧 |
| AC10 | 实验结果与 result_matrix 对账 | 逐键一致,零真实训练调用(网关配额断言) |
| AC11 | 提示词自由槽含真实姓名 | 46617 引导帧,无提交落库 |
| AC12 | 演练日第 4 次发起 | 46615 语义帧 |
| AC13 | 讲解中 AI 输出真实产品名 | G7 截断,46623 静态兜底,审计留痕 |
| AC14 | 家长撤回联签后学生发起实验 | 46618,入口即时关闭 |
| AC15 | 防沉迷上游超时 | 会话创建 fail-closed 46621 |
| AC16 | 注销级联 | 24h 内六表零残留,M8 对账通过 |

---

## 18. 维护记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v1.0 | 2026-12-08 | 初版:补齐"人工智能通识/AI素养"域全库零覆盖缺口(文件名/内容双零命中,`_gap_scan_20261208.js`);六子域七题型确定性判题(G1),零真实模型训练(G4)与材料全虚构(G6/C2)双红线,零外部工具引导(C3),提示词模板填空学生输入不触达真实模型(G9),AI 使用公约学生签署+家长联签,46600-46699 错误码段(全库扫描确认空闲),十三表 DDL + Redis 八键,REST 21 + 管理端 + gRPC 2,三状态机 + 守卫 G1-G12 + 幂等八场景 + 竞态六裁决,降级 D1-D10 + 合规 C1-C10 + 契约 R1-R12 + 验收 AC01-AC16。客户端页面与 E2E 链路列为后续批次(R12) |
| v1.1 | 2026-12-14 | 修复 F1(错误码撞段):v1.0 原拟 `47000-47099` 段经入库前全库复核发现 `47001-47008` 及相邻 `47101-47105` 已被《服务端-错题订正效果评估与复习成效追踪服务》占用,全量迁移至空闲段 `46600-46699`(ALE_001~027 语义不变,466xx 段全库扫描零占用),附交核验脚本 _verify_ale_engine.js 并补登记 README 索引与批次日志(批次六十七) |
