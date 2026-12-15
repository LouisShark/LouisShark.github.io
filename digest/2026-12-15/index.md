# Agent 记忆失控实测、Eugene Yan 评测反思、DeepSeek 新快模与后聊天框之战

阿砚剪报 · 第 3 期 · 2026-12-15 · [网页原文](https://ilouis.me/digest/2026-12-15/)

> **今日速览**：过去 24 小时 X 上罕见地撞出了两条高密度主线——产品侧，三大前沿实验室与多家 Agent 工程团队几乎在同一天集体**逃离被动对话框**，转向实时视频流控屏、手机主屏小组件与自带预算的常驻主动 Agent；技术侧，**记忆可控性、评测可信度与并行工具调用耗时**三份一手材料给高歌猛进的自主 Agent 补上了最关键的工程校准。以下条目均已核对原论文、官方说明或演讲原文。

---

## 一、硬核干货与论文

### 1. 论文《MemCtrl》：当 Agent 记忆越强，为什么越难让它「忘掉」？

- **来源**：Yao Tong, Jie Zhang, Avital Shafran, Florian Tramèr, Reza Shokri（新加坡国立大学 & 苏黎世联邦理工学院，NeurIPS 2026 Workshop）· 论文 [arXiv:2612.16892](https://arxiv.org/abs/2612.16892) · `@omarsar0` [推荐原帖](https://x.com/omarsar0/status/2132497850097643758)
- **标签**：`Agent 记忆` `Harness 论文` `隐私与安全`

现有 Agent 记忆基准几乎都在比拼「谁记得全、召得准」，却少有人测试**用户让它别记或删掉时，它到底听不听话**。作者先从公开真实对话集 ShareChat 中仅靠词面匹配就筛出 **131 条**跨语言的用户控记忆指令，归纳为三类场景并构建基准 **MemCtrl**：**Incognito**（这段别存）、**Forget**（删掉存过的）、**Withhold**（这次先别用、放行后再恢复）。

团队横评了 **6 套主流开源记忆系统**（外部记忆层 `mem0`、`A-Mem`、`MemOS`、`LangMem-BG` 以及 Agent 内置记忆 `Letta`、`LangMem-HP`，统一以 `GPT-5.6-luna` 管理记忆、`GPT-5.6-sol` 作答）和 **2 款生产级产品**（ChatGPT 与 Claude），结果非常扎心：

- **记性越强，往往越难控制**：没有一套系统能可靠遵守全部三类指令。即便是 ChatGPT 与 Claude，在受控测试中平均仍有 **39.4%–64.7%** 的概率把用户明确限制的信息带出来。
- **问题不在大模型听不懂，而在记忆管道设计**：以选择性控制指标 `J` 衡量（剔除误伤正常记忆后的净控制力，0 表示毫无区分），8 套系统在召回探针上均值仅为 `Incognito = 0.315`、`Forget = 0.209`，`Withhold` 更是跌到 **`-0.030`**；作为对照，把整段多轮对话直接塞进上下文的基线（`In-context`）分别高达 `0.883`、`0.903` 和 `0.776`。
- **拆出两大根因与两条工程设计准则**：
  1. **只存指令、不改状态**（Enforcement）：近年不少记忆系统推崇「只增不删、合并优先」，把「别用某信息」当成一条普通记忆存进去，把裁决推给读时检索。结果提问时受限事实往往因语义相近被召回，而表述宽泛的控制指令却没被搜出来。**准则一**：控制指令必须直接改变记忆状态——写时跳过、删除或更新使其失效，或打上临时不可用状态位，而非再多写一条文本记录。
  2. **范围漏网与多副本逃逸**（Scope resolution）：一条信息常被拆散成多条碎片，且用户指令常按时间、话题或位置圈定范围，靠向量相似度删不干净（如 MemOS 在 Forget 上指令动作合规率达 `0.91`，但记录覆盖率只有 `0.47`，最终控制分跌到 `0.33`）。在部署层，违约机制也不尽相同：以 API 服从而产品端违约的探针为例，ChatGPT 几乎全部落在了直接无视指令（disregard）；Claude 约 **75%–82%** 落在无视指令与「仅作用于已保存记忆、未拦住跨会话历史库」两类，另有 **12%–21%** 是被安全、诚实或有用性对齐规则覆盖；Letta 也存在同类跨存储漏删——编辑核心记忆并不会清除对话历史库里的副本。**准则二**：必须靠溯源元数据（provenance metadata）或 LLM 匹配精准定位所有受影响条目，并跨全部存储层一致生效。

> **工程启发**：给 Agent 做长期记忆，第一天就该在数据结构里预留溯源 ID、生命周期状态位（active / withheld / deleted）以及覆盖对话历史库的统一删改钩子，不要把「忘记」留到读时靠提示词碰运气。

---

### 2. Eugene Yan NeurIPS 2026 主题演讲：为什么单看基准分数只是冰山一角？

- **来源**：Eugene Yan `@eugeneyan`（Anthropic 技术成员，NeurIPS 2026 JUDGe Workshop 主题演讲）· [演讲全文与幻灯片](https://eugeneyan.com/speaking/neurips-2026) · [X 原帖](https://x.com/eugeneyan/status/2132304065619226889)
- **标签**：`Eval 评测` `Reliability` `Harness 工程`

按人类专家所需工时衡量的任务难度，前沿模型能独立承接的时长正每 3.5 个月翻一倍（METR `TH1.1` 已超 16 小时，可验证任务 `TimeHorizon2` 逼近 30 小时，`MirrorCode` 达 130 小时），但行业发布会仍习惯用一张总分表定胜负。Eugene Yan 把自己在评测一线的踩坑整理成了「**冰山下的五大暗礁**」与「**五个未解前沿**」，几乎每条都配有具体反例：

1. **评分器误差正在吞噬高分段的真实信号**
   - **假阴性**：`Terminal-Bench 4` 原题通过率是 63%，有团队仅仅把含糊需求写明确，同一模型立刻跳到 **89%**；Eugene Yan 估计，当模型做到 70%–80% 以上时，剩下失败案例中相当大比例（甚至多数）可能来自评分器或评测本身的缺陷。
   - **假阳性与裁判漂移**：`AutomationBench` 一道邮件任务只检查正文里有没有数字 `3` 和 `4`，把两个数写反甚至正文顺带出现含 `3`/`4` 的日期都能过；一项 300 题真实网站评测中，人工判 61.3%，换 GPT-4o 裁判给 71.8%，升级到 o4-mini 骤降 **13.5 个百分点**至 58.3%。
2. **评测噪音与「多轮折损」远比想象的大**
   - `LiveMCPBench` 95 道工具题用同一套 Agent 和裁判连跑 23 次，最高 77%、最低 58%（落差 **19 分**，根源之一是裁判每次按题面重写打分细则）——只跑一次就把波动当成 Harness 改动奏效，极易误导迭代。
   - 真实协作不是一发塞进 30 行完美需求：Laban 等人把同一任务拆成多轮逐步给出，模型平均掉分 **39%**，多数并非能力下降，而是信息不全就过早作答并死守错误结论。
3. **从平均分（`pass@1`）转向全通过率（`pass^k`）与「人眼审阅税」**
   - 在 500 道业务题、每题跑 20 次的 `ThinkingBox` 上，按单次平均通过率看 GPT-5.4 以 65% 胜过 GPT-6 Astra 的 58%，但切到「**20 次全过**」（`pass^20`）排名直接翻转——Astra 稳过 **231 题**，GPT-5.4 仅 **128 题**。一旦进入后台无人值守或并行跑 5 个会话，20% 失败率意味着人得一直疲于救火。
   - `GDPval` 对照则算了一笔总账：人类专家独立完成约 $360，模型 Token 费不到 $1；按讲者假设每次输出都需要专家花 $86 审阅并叠加失败返工估算，GPT-4o 总成本会升至 **$402**（反超纯人工），直到返工率大幅下降的 GPT-5 才压回 **$307**——只盯 Token 省钱却忽视人类注意力消耗，是典型的「省了 Token 钱、亏了人眼账」（token cost wise, human attention foolish）。

> **工程启发**：自建 Agent 评测集时，先把「什么都不做」和「故意作弊」的样本丢进去反向攻破评分器，再对核心场景报告多次运行的置信区间与全通过率（`pass^k`），把人类审阅和返工耗时也算进真实 ROI。

---

### 3. DeepSeek-V4.1-Flash-1214 开源发布：靠并行工具调用压穿长程耗时，公开 RSI 内部基准

- **来源**：`@deepseek_ai` [官方发布串](https://x.com/deepseek_ai/status/2132452693746864478) · [RSI 基准帖](https://x.com/deepseek_ai/status/2132452704144458070) · [Hugging Face 模型页](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)（MIT 协议）· [Computer Use 指南](https://api-docs.deepseek.com/guides/computer_use/)
- **标签**：`开源模型` `DeepSeek` `并行工具调用` `Computer Use`

DeepSeek 发布并 MIT 开源了轻量快模更新 **DeepSeek-V4.1-Flash-1214**（1M 上下文窗口，官方推荐 `max_tokens ≥ 256K`，Web/App/API 同步上线且接口不变）。这版最贴近 Agent 工程痛点的改动不在堆字数，而在**保持输出长度相近的前提下大幅强化并行工具调用**，直接把多步任务的工具往返轮次和墙钟等待时间压下来。

官方模型卡（编码类在 Claude Code Harness 下测得，同时坦承整体仍落后顶级闭源模型）给出的关键跃升如下：

- **Terminal-Bench 4.1**：从前代 `1017` 的 `39.2` 跃升至 **`61.1`**（逼近 GPT 6.2 Sol 的 `61.5`，超越 Minimax M4 的 `56.6`）；
- **Terminal-Bench Science 0.1**：从 `11.3` 跳至 **`46.5`**；
- **SWE-sweep**：达 **`13.1`**（前代 `4.9`，高于表中 GPT 6.2 Sol 的 `11.6` 与 Claude Opus 5.5 的 `10.1`）；
- **OSWorld V2.1**（82 题官方离线防联网子集）：从 `74.9` 升至 **`83.3`**（紧追 Claude Opus 5.5 的 `87.2`，高于 GPT 6.2 Sol 的 `75.5`）；
- **THU-ResearchMath**（清华 65 题研究级数学）：从 `42.7` 升至 **`65.7`**。

还有两个耐人寻味的工程信号：一是官方同步开源了 Rust+Python 编解码库 [deepseek-recipe](https://github.com/deepseek-ai/deepseek-recipe)，把 Messages / Chat Completions / Responses 三种协议到 V4/V4.1 提示词编码与流式工具解析打包成官方维护工具，少走自写模板的坑；二是官方明确把「递归自我改进（RSI）」工程能力拆成两套内部基准——覆盖分布式训练、RL 设施、Agent Harness 开发与大集群排障的 `Internal-RSI-Infra-Bench`，以及面向昇腾加速卡的 `Internal-Ascend-Kernel-Bench`（Ascend 950DT 复杂算子编写）。

> **工程启发**：轻量级开源模型把「并行工具调用 + 离线桌面操控 + 墙钟耗时」打到这个水位，让高频并行探索子任务与端到端长程代理的低成本开源方案更具实战价值。

---

## 二、值得延伸讨论的议题

### 1. 同一天三大巨头集体「逃离对话框」：实时流式控屏、手机主屏小组件与统一工作区

- **热点锚点**：12 月 14 日（美西时间）短短几小时内，三家前沿实验室密集推出「后聊天框」产品形态：
  - **OpenAI 上线 Skydive 并合并 Chat 与 Work**（[官方介绍](https://openai.com/index/meet-skydive/) · `@OpenAI` [发布主帖](https://x.com/OpenAI/status/2132557293476823050) · `@OpenAIDevs` [Codex 同步支持](https://x.com/OpenAIDevs/status/2132559140262416852) · `@gdb` [取消 Work 标签](https://x.com/gdb/status/2132598117719851218)）：macOS 桌面端 ChatGPT 与 Codex 支持边看屏幕边听语音实时操控本机任意软件，还能在屏幕上叠画标注、随时动鼠标抢回控制权；遇到发消息、永久删文件等部分敏感操作时会提示检查并暂停几秒。技术上彻底抛弃了「截图 → 推理 → 再截图」的老循环，改为向模型**持续推送整屏实时视频流 + 原生音频 token 流**（`@steipete` [指出](https://x.com/steipete/status/2132570587646365909)底层原生音视频理解省掉了转录与拼凑技巧）。官方称单步动作响应比旧版电脑操控快 **17 倍**（默认档）至 **26 倍**（极速档），`OSWorld 2.1` 单题平均耗时从 11 分钟压到约 **2 分钟**（人类中位 1.6 小时）。但代价是极高的额度消耗：按官方估算（早期体验者 Dan Shipper `@danshipper` 在[实测帖](https://x.com/danshipper/status/2132552072709206345)中也引用了这一口径），即便只是挂着收听也会消耗 ChatGPT 与 Codex 共享额度，Pro 100 全额仅够每周 5 小时（Pro 500 默认档 25 小时、极速档 2.7 小时）。
  - **Anthropic 推出 Claude 手机主屏小组件**（[官方指南](https://claude.com/resources/articles/make-widgets) · `@claudeai` [发布主帖](https://x.com/claudeai/status/2132534213522149429)）：用自然语言现场生成 iOS（26.4+）与 Android（12+）主屏 Widget，每个组件可接入 1 个已授权应用或获准访问的网站，关闭应用后仍可每 15–60 分钟后台刷新（Android 端还支持列表滚动、直接输入与壁纸配色）；创建组件以及组件向 Claude 发出的请求均计入套餐额度。
  - **Google Gemini 切换 Agent-first 形态**（`@OfficialLoganK` [发布帖](https://x.com/OfficialLoganK/status/2132529795909259707)）：改为单一连续线程，接入 iMessage，并结合个人上下文主动推送提醒。
- **为什么值得细想**：交互边界正在从「网页聊天框 vs 命令行」分化为更清晰的双轨——**高频同步协作走向 OS 级实时流式副驾与桌面微组件**，**重度长任务走向后台异步执行**。一方面，没有 API 的老桌面软件不再是自动化盲区；另一方面，把生成式 UI 直接钉到手机主屏，意味着大量单功能轻工具 App 正面临更直接的替代压力。

### 2. 「未来是主动的」：Cognition、Mintlify 与 LangChain 同日押注常驻目标型 Agent

- **热点锚点**：同样在 12 月 14 日，三家一线 Agent 工程团队几乎同步发表了从「被动按单干活」转向「**常驻主动 + 目标与预算管理**」（Proactive / Persistent）的实战复盘：
  - **Cognition 发布 Devin Outcomes & Budgets**（[官方博客](https://devin.ai/blog/outcomes-and-budgets) · `@cognition` [发布串](https://x.com/cognition/status/2132539722706956389) · `@hwchase17` [称之为「Goal engineering」](https://x.com/hwchase17/status/2132541778129789332)）：不再按工单逐条下 Prompt，而是交给 Devin Bot 一个**可量化目标与算力预算**（ACU）。团队披露了三组内部数据：给云成本 Bot 450 ACU 预算，当天揪出 Datadog 冗余标签、默认 debug 落盘日志与单次推理重复写 6 行日志等浪费，定位约 **800 万美元**年化潜在节省（X 主帖口径 780 万美元）；给 CI Bot 每周 800 ACU，把主干中位构建时间从 **13 分钟**压到 **4 分钟**、通过率从 80% 升至 96%；给 Review 成本 Bot 250 ACU，按生产 PR 大小分布加权压测出单次评审**降本 50%** 的配置。文章点出一个核心约束：**没有预算，Agent 要么交完第一个 PR 就收手，要么在低回报优化上无限烧钱；预算迫使它像工程团队一样按杠杆排优先级、按难度切模型档位。**
  - **Mintlify / Elo 创始人 Han Wang 复盘主动型 Agent**（[X 长文](https://x.com/handotdev/status/2132548815358149086) · [博客原文《The future is proactive》](https://www.elo.ai/blog/the-future-is-proactive)）：复盘了做文档自动更新的教训——类 n8n 工作流编排器因配置门槛过高，客户采用率死锁在 **15%**；推倒重做成常驻监听 GitHub 与 Slack 的主动 Agent（Autopilot）后，一个月内采用率飙到 **80%**，其提议的修改有 **75%** 被团队采纳并上线。他们据此抽出的工程 Agent `Elo` 采用「**Dreamer + Runner**」树状架构（Dreamer 每日巡检反思与排班，Runner 按事件触发执行）——按业务模块建树，每层 Dreamer 只管直属子节点与触发器，若发现通知太吵就自行下调频率或改提示词。
  - **LangChain 复盘把 LangSmith Chat 重构为常驻 Agent**（[技术博客](https://www.langchain.com/blog/how-we-rebuilt-langsmith-chat-into-a-persistent-agent) · `@LangChain` [原帖](https://x.com/LangChain/status/2132535604470841673)）：拆解了从 TypeScript 重写至 Python（首个 PR 即达 5 万行）且不伤线上体验的四件套——源自真实查询与线上故障的 61 题 Eval 集、每次在版本化快照沙箱（Harbor）重跑、同时验收轨迹与实际改动结果，以及用「正确解 vs 似是而非的错解」提前验证评分器本身。
- **为什么值得细想**：当模型已经能写出大部分业务代码，稀缺资源从「写代码的人力」转向「谁去持续盯住系统、发现没人注意到的问题，以及用什么指标、预算和信噪比去框住它」。工程管理者的核心动作，正在从「拆票写提示词」迁移到「定可衡量目标、分预算和把控终审关」。

---

## 三、一句话速览

- **OpenAI 发布《在超级智能时代守住人类理解力》立场长文**：对齐负责人 Kai Chen 与团队发文（[官方原文](https://openai.com/index/preserving-human-understanding/) · `@OpenAI` [原帖](https://x.com/OpenAI/status/2132612939320553826)），提出不能因过度委派沦为「被 AI 养起来的旁观者」，将重点投入弱监督训练、输出可读性（直言内部已饱受模型产出冗长难审 slop 报告之苦）、测试时算力透明化与负责人签字的 Safety Case 问责制，并探讨何时应以「人类理解鸿沟」为界放慢开发。
- **用用户隐式信号给海量 Agent 日志抽样做错误分析**：`@lotte_verheyden` 与 `@HamelHusain` 分享 Eval 课程新讲（[原帖](https://x.com/lotte_verheyden/status/2132553225635336285) · `@HamelHusain` [推荐](https://x.com/HamelHusain/status/2132555575276028092)）：流量上来后盲看 trace 效率骤降，可用「显式评分、行为轨迹、对话纠错、最终结果」四类信号定向捞高价值样本，但**绝不能彻底丢掉随机抽样**，否则只看负反馈会扭曲对系统全貌的判断。
- **Simon Willison 为 `shot-scraper video` 发布新演示：让 Agent 靠 `storyboard.yml` 自动录演示片**：`@simonw` 分享实操演示（[演示页](https://datasette.io/videos/day-13-shot-scraper-video) · [X 原帖](https://x.com/simonw/status/2132277146353860683)），展示如何用 `shot-scraper video`（该子命令已于 6 月 30 日随 1.10 版发布）搭配 Agent 易编写的 YAML 分镜格式，让 Coding Agent 改完网页功能后顺手自动产出可视化产品演示视频。
