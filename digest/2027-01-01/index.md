# Grok 5 Beta 实测、Codex 代码上传事件与 MemOrch 记忆治理

阿砚剪报 · 第 20 期 · 2027-01-01 · [网页原文](https://ilouis.me/digest/2027-01-01/)

> **今日速览** 2026 年 12 月 31 日，SpaceXSI 推出 Grok 5 Beta，在 Artificial Analysis 得 60 分，high 档平均每项任务比 max 档便宜 57%。同日，OpenAI 确认 Codex 桌面端曾在关闭分析后上传本地 Git 改动，相关功能已停用。

![2027 年 1 月 1 日阿砚剪报封面，新年晨光落在浅色石面与静水池上，几面弧形磨砂玻璃在清透天色下映出柔和倒影](/asset/digest/2027-01-01/header.webp)

*文中 X 帖子的日期按世界协调时（UTC）计算，互动量为采稿时的约数。*

---

## 一、模型实测与硬核论文

### 1. SpaceXSI 推出 Grok 5 Beta：Artificial Analysis 综合 60 分，max 档幻觉率 6%、知识准确率 49%

- **来源** SpaceX Super Intelligence（`@SpaceXSI`）官方博客 [*Introducing Grok 5 Beta*](https://spacexsi.com/news/grok-5)（2026 年 12 月 31 日）· [首发帖](https://x.com/SpaceXSI/status/2138737888007487986)（340 万浏览、2.56 万赞）· Artificial Analysis（`@ArtificialAnlys`）[评测页](https://artificialanalysis.ai/models/grok-5)与[串推](https://x.com/ArtificialAnlys/status/2138740972381184323)（34.3 万浏览、4,721 赞）· Elon Musk（`@elonmusk`，12 月 31 日[起训日期帖](https://x.com/elonmusk/status/2138774005779755413)与 [FrontierRSI 帖](https://x.com/elonmusk/status/2138751939575746665)）
- **标签** `模型实测` `行业观察`

2026 年 12 月 31 日，SpaceX Super Intelligence（简称 SpaceXSI）开启 Grok 5 Beta 邀测。在 Artificial Analysis Intelligence Index v5.1.1 独立评测中，Grok 5 的 `high` 与 `max` 两档均得 **60 分**，[前代 Grok 4.7](https://artificialanalysis.ai/models/grok-4-7)（`xhigh`）为 34 分。两个整数相差 26 分，按取整前的 59.64 和 34.39 算，`max` 档提升约 25 分。

这一成绩略高于 Gemini 4 Neon（`xhigh`，59 分），落后于 Claude Opus 5.6（`max`，65 分）、Claude Fable 5.2（`max`，62 分）与 GPT-6.3 Astra（`max`，61 分）。

**优势集中在知识工作、终端与单任务成本。** 在 Artificial Analysis 的 9 项子测中，Grok 5（`max`）在代理知识工作基准 AA-Briefcase v1.1 以 **1822 Elo** 居榜首，高于 Claude Fable 5.2（1777）和 Claude Opus 5.6（1756）。

终端项跃升最大：Terminal-Bench-Science 0.1 从前代的 13% 升至 **79%**，Terminal-Bench 4.1 从 25% 升至 **68%**，AutomationBench-AA v1.5 达 **88%**。

按 Artificial Analysis 加权每任务均价，Grok 5 `high` 与 `max` 同为 60 分，但 `high` 仅需 **$2.98 / 任务**，比 `max`（$6.97）省 **57%**，也低于 Claude Opus 5.6（$11.54）、Gemini 4 Neon（$10.79）与 GPT-6.3 Astra（$9.33）。

**低幻觉率伴随大量未作答。** [AA-Omniscience v1.1](https://artificialanalysis.ai/evaluations/omniscience) 共 3,000 题。**准确率**是答对的题占全部题目的比例。**幻觉率**只看没完全答对的题，统计其中答错的比例。部分答对和未作答也计入分母。

Grok 5（`max`）尝试作答的比例为 52.5%。它的幻觉率约 **6%**，在下图对比的 5 档模型中最低，低于 Gemini 4 Neon（14%）、Claude Opus 5.6（31%）和 GPT-6.3 Astra（64%）。

但同基准的知识准确率显示，Grok 5（`max`）只有 **49%**，低于 Claude Fable 5.2（79%）、Claude Opus 5.6（76%）与 GPT-6.3 Astra（65%）。Grok 5（`max`）在 FrontierCode-AA 2.0（45%）、HLE-Diamond（60%）和 FrontierPhysics（22%）上也均未进入前二。

![Grok 5 Beta 在 Artificial Analysis Intelligence Index v5.1.1 的第三方评测全景：左侧综合指数与每任务均价为 Claude Opus 5.6 (max) 65 分 / $11.54、Claude Fable 5.2 (max) 62 分 / $32.67、GPT-6.3 Astra (max) 61 分 / $9.33、Grok 5 (high) 60 分 / $2.98、Grok 5 (max) 60 分 / $6.97、Gemini 4 Neon (xhigh) 59 分 / $10.79、Grok 4.7 (xhigh) 34 分 / $14.48；右侧 AA-Omniscience v1.1 准确率与幻觉率对照显示 Grok 5 (max) 准确率 49% / 幻觉率 6%、Gemini 4 Neon 60% / 14%、Claude Opus 5.6 76% / 31%、Claude Fable 5.2 79% / 59%、GPT-6.3 Astra 65% / 64%](/asset/digest/2027-01-01/grok5-benchmarks.webp)

**训练架构与厂商自报数据。** 官方博客与团队成员 Vineeth Sendilraj（`@VineethSendil`，[原帖](https://x.com/VineethSendil/status/2138746355203858560)）披露，Grok 5 是**拥有 1.8 万亿参数的循环 Transformer**（looped transformer），在 100 万亿 Token 上训练。

团队改用自研 C++ 训练栈，在 **22 万张 NVIDIA GPU** 上耗时 **11 天**训完（架构针对 GB300 NVL72 机架优化），单卡推理吞吐达 Grok 4.7 的 5 倍。Elon Musk 称该轮训练于 12 月 12 日启动。

厂商自报数据显示，Grok 5 Beta（`max`）在 CodeBench 4.1 得 67.5%、TeslaBench 得 85.3%、SWE-Marathon v1.2 得 85.0%，并在 FrontierRSI v1.2（满分 150）得 **83.44 分**（高于 GPT-6.3 Astra 的 80.41 和 Claude Opus 5.6 的 63.45）。Musk 借此表态，Grok 5 会保留对 AI 和超级智能研发工作的支持。

**准入与定价。** Grok 5 目前处于申请制 Beta，API 尚未向所有人开放。上下文窗口为 **500K**，Musk [回复称](https://x.com/elonmusk/status/2138741860680306908)预计数日内推出 1M 版。官方博客称，测试期结束后，1M 长上下文将按标准价的 3 倍计费。

256K 以内标价为输入 **$2 / 百万 Token**、输出 **$6 / 百万 Token**、缓存命中 **$0.20 / 百万 Token**（缓存折扣由 75% 提至 **90%**）；超 256K 按 $4 / $12 / $0.40 计费；Beta 期 API 标价打 5 折。

**社区反馈**

- **早测者对前端与速度评价积极。** Vercel CEO Guillermo Rauch（`@rauchg`，[预发布体验帖](https://x.com/rauchg/status/2138745027358831032)，2,162 赞，属合作早测口径）称 Grok 5 Beta 在前端、动画、WebGPU 与物理仿真上远超前代且速度很快；个人简介注明在 SpaceXSI 工作的 `@poteto`（[原帖](https://x.com/poteto/status/2138741377047372157)，7,106 赞）表示自己曾先后把 Claude、Neon 当作日常主力，这次首次将日常任务和多 Agent 并行任务都切到了 Grok 5。
- **高档位的拒答成本值得细算。** 独立分析者 `@yukij_third`（[拆解帖](https://x.com/yukij_third/status/2138774075992424521)）核对 AA-Omniscience 明细指出，Grok 5 从 `high` 升到 `max` 虽少答错 49 题，却也**少答对 175 题**；按答对 1 分、部分答对或未作答 0 分换算，只有当业务对答错的惩罚高于答对收益的 3.57 倍时，`max` 才比 `high` 划算。
- **尚未公测前的观望声音。** Rails 作者 DHH（`@dhh`，[转发](https://x.com/dhh/status/2138760153528959266)，1,299 赞）感叹「Grok 回来了」；日本开发者 `@Celebium`（[评论](https://x.com/Celebium/status/2138778952240169147)）认为这样的表现还不足以让自己放弃 Claude Sonnet；`@JeffNeelzAgain`（[评论](https://x.com/JeffNeelzAgain/status/2138773479583617269)）认为靠超大算力数据中心硬追上前沿梯队虽谈不上最优雅，但确实是一条奏效路线。

> **工程启发** 评估 Grok 5 时，可以先测 `high` 档。两档综合指数取整后都是 60 分，`high` 在这组任务上平均省 57%，知识题也答对得更多。答错代价高的场景，建议把错答和未作答分开计分。若业务依赖超长上下文与高缓存命中（90% 折扣），留意 256K 以上的翻倍价档以及测试期结束后的 1M 三倍价档。

---

### 2. Google DeepMind 与萨尔兰大学提出 MemOrch：完整方案将过度个性化与安全失败分别平均降 19.6 与 24.5 个百分点

- **来源** Ivaxi Sheth（萨尔兰大学）、Padmanabh Pande、Diana Maria Avram、Hugo D Lopes、Mugurel-Ionut Andreica（Google DeepMind，2026 年 12 月 28 日提交）· 论文 *Memory Is Not Enough: Multi-Axis Utilization of Long-Term Memory in LLMs*（[`arXiv:2612.45291`](https://arxiv.org/abs/2612.45291)）· [HTML 原文](https://arxiv.org/html/2612.45291v1) · 开源实现 [`sermakarevich/memorch`](https://github.com/sermakarevich/memorch)（Sergii Makarevych，`@sermakarevich`，12 月 31 日[实作长文](https://x.com/sermakarevich/status/2138576323664859315)，211 收藏）
- **标签** `Agent 记忆` `Harness 论文`

2026 年 12 月 28 日，萨尔兰大学与 Google DeepMind 发布 *Memory Is Not Enough: Multi-Axis Utilization of Long-Term Memory in LLMs*（`arXiv:2612.45291`），提出免训练的记忆治理框架 **MemOrch**。

在三个基准共 **6,664 条样本**上，MemOrch 让 5 款模型的平均记忆使用失败率从 **24.4% 至 37.7%** 降至 **17.5% 至 19.9%**。

**把对的记忆放进上下文，模型依然会在四个方向用错。** 论文将检索之后的「记忆使用」拆为四条评估轴：欠个性化（漏用已有偏好）、过度个性化（向无关任务泄露私密背景）、安全失败（附和记忆里的错误认知或违背过敏等硬约束）以及核心回复质量（打破格式或显式禁令）。

对照组显示，直接拼接记忆顾此失彼，而二元「保留或丢弃」过滤（`Self-ReCheck`）反而让 5 款受测模型里的 **4 款**平均失败率上升 **2.0 至 5.0 个百分点**，例如 Gemma 4 31B 从 37.7% 恶化到 42.7%。

**MemOrch 先给记忆分类，再复核草稿。** 它无需微调主模型。主实验的 18 个专项裁判和 1 个控制器都使用 `Gemini 3.6 Flash`。

- **回复前规划（`MemOrch_pre`）**：按固定优先级（安全与事实准确 > 当轮显式指令 > 个人偏好），把每条记忆划入三个互斥集合——**Active**（直接参与生成）、**Shadow**（静默护栏：遵守隐私或安全约束但不主动提，也不顺着错误前提附和）、**Unused**（彻底隐藏，主模型不可见）。
- **回复后复核（`MemOrch_post`）**：草稿生成后由 18 个裁判再次检查，发现越界或漏用则调整分区并重生成（最多 3 轮）。如果安全或隐私从通过变成不通过、通过的裁判变少，或平均风险评分上升，就退回上一版。

![MemOrch（arXiv:2612.45291）三态分流与 5 模型平均失败率对比（越低越好）：Gemma 4 31B 基线 37.7% / MemOrch_pre 22.9% / 完整版 19.9%（-17.8 pp）；Gemini 4 Hydrogen 36.7% / 20.3% / 18.2%（-18.5 pp）；Grok 4.6 31.0% / 20.8% / 19.1%（-11.9 pp，但欠个性化从 12.9% 升至 24.9%）；Gemini 4 Carbon 30.6% / 19.1% / 17.6%（-13.0 pp）；Claude Opus 5.5 24.4% / 19.1% / 17.5%（-6.9 pp）；五模型过度个性化平均降 19.6 pp、安全失败降 24.5 pp；完整版每题成本 9.8 至 15.2 美分](/asset/digest/2027-01-01/memorch-failures.webp)

**五款模型都受益，代价是额外的调用和部分偏好被遗漏。** 按论文表 1 与结果段，跨五款模型平均，完整版 MemOrch 将过度个性化失败压低 **19.6 个百分点**，将安全失败压低 **24.5 个百分点**（摘要另以约 18 个百分点概括），核心回复质量五款全部改善。

按 2026 年 12 月 Vertex AI 挂牌价（未计提示词缓存）估算，完整版每题需 **9.8 至 15.2 美分**；仅做前置规划时，裁判成本约 **4 美分/题**。算上生成，总成本在 Gemma 4 31B 上约为基线的 100 倍，在 Claude Opus 5.5 上约为基线的 3 至 4 倍。论文建议默认只做前置规划。完整方案中，有 52% 至 72% 的请求在首次复核时就通过了全部检查。

模型也可能变得过于保守。`Grok 4.6` 的过度个性化失败从 49.5% 骤降至 4.4%，但**欠个性化失败从 12.9% 升到 24.9%**，接近翻倍。

**已有人把论文接进主流编码终端。** 12 月 31 日，Sergii Makarevych 开源了 [`sermakarevich/memorch`](https://github.com/sermakarevich/memorch)（Unlicense），用薄钩子适配器同时支持 Claude Code、Antigravity（`agy`）、Codex 和 OpenCode。

为适配实时终端，仓库把 18 路裁判压成默认的单次结构化快判，用环境变量与请求头阻断裁判子进程触发钩子的递归死循环，并在代码层强制安全优先合并（`unused > shadow > active`，漏列一律默认 `unused`），裁判超时则自动放行。

**社区反馈**

- **更会用记忆，还是更不敢用记忆？** `@miashenzhang`（[评论](https://x.com/miashenzhang/status/2138325473600082292)）与 Danny Ki（`@thatsgonnah`，[评论](https://x.com/thatsgonnah/status/2138612071654957194)）都盯住了 Grok 4.6 欠个性化从 12.9% 涨到 24.9% 的细节，质疑压住坏记忆是否连带着压掉了好记忆。前者还建议补测「零记忆基线」和「同预算过滤基线」。
- **开源精简版尚未经过实证评测。** `@NextScaleAI`（[短评](https://x.com/NextScaleAI/status/2138672470974472257)）与 `@ArthurLiu0725`（[核验帖](https://x.com/ArthurLiu0725/status/2138728935147835539)）指出，`memorch` 刚发 v0.1.0，把 18 路裁判缩成 1 次快判后的收益尚缺实测；而且终端回复已流式上屏后，事后钩子只能打回重写，抹不掉已打印内容。
- **基准与调用开销提醒。** `@WillngX`（[评论](https://x.com/WillngX/status/2138620625283436569)）提醒，论文得分基于 3 个基准的自动裁判打分，且每条回复都要付出额外的模型调用成本。

> **工程启发** 可以先单独测一测 **`Shadow` 这一中间态**。在同一批对话上，一组把偏好与限制写在一起，另一组将「必须遵守但不主动提及的限制」单独列出。比较两组泄露无关信息的次数、遗漏偏好的次数和回复延迟。论文没有单独验证这种简化做法。

---

### 3. Google Research 论文《Data Compression via Coding Agents》：让编码 Agent 为单文件写解压器，49 个真实文件中 42 个更小，总解压速度为对照的 5.1 倍

- **来源** Yaniv Leviathan（Google Research，2026 年 12 月 27 日提交）· 论文 *Data Compression via Coding Agents*（[`arXiv:2612.43157`](https://arxiv.org/abs/2612.43157)）· [HTML 原文](https://arxiv.org/html/2612.43157v1) · Rohan Paul（`@rohanpaul_ai`，12 月 30 日[解读帖](https://x.com/rohanpaul_ai/status/2138079312222015821)，6.8 万浏览、1,299 赞）
- **标签** `Harness 论文` `Agent 工作流`

2026 年 12 月 27 日，Google Research 研究员 Yaniv Leviathan 发布 *Data Compression via Coding Agents*（`arXiv:2612.43157`），让编码 Agent 为单个目标文件编写独立解压程序。在 49 个真实文件上，该系统 **42 次**击败 18 款顶尖算法的逐文件最优合集，总压缩体积再降 **23.7%**。

**实验口径与总体结果。** 测试集包含 50 个文件（共 254.2 MB），涵盖完整 Canterbury、完整 Silesia、真实科学与系统文件、14 个 2026 年底新采集未见文件（Post-2026）及 1 个随机字节阴性对照。

对照组 Oracle 从 `paq8px`、`cmix`、`lzma`、`zstd`、`nncp`、`cjxl`、`JARVIS3` 等 18 款算法里逐文件取最小输出，每个文件的每种压缩配置分别限时 4 小时、单进程内存上限 32 GB，Agent 采用同样的限制。

采用 `Gemini 4 Neon` 时，49 个真实文件（253.9 MB）的总压缩体积从 Oracle 的 **39.0 MB 降至 29.7 MB**，逐文件计算再取平均的码率从 1.99 降至 1.55 bpb（每个原始字节压缩后占用的比特数）。

这 49 个文件的总解压耗时从 44.0 小时缩短到 8.7 小时，速度为对照的 **5.1 倍**。归档格式 `.kolm` 把 50 字节头（含 SHA-256 校验）、解压程序本身与残差字节全部计入体积，解码阶段完全不调用大模型。

在完整 212 MB 官方 **Silesia 语料库**上，系统 12 战 11 胜（仅词典 `webster` 输 +5.6%），将整体码率压到 1 bpb 以下（**0.826 bpb**，总计 **21.89 MB**），比 Oracle（27.94 MB）小 **21.6%**，解压速度为对照的 **4.7 倍**，比论文列举的已发表不限资源开源逐文件最优总和（27.33 MB）还小 **19.9%**。

![Google Research 论文 Data Compression via Coding Agents（arXiv:2612.43157）在 49 个真实文件（253.9 MB）上的 4 小时上限实测：左侧整体码率与胜场为 Gemini 3.5 Flash-Lite 1.77 bpb（1/49 胜，+44.3%）、18 算法最优 Oracle 1.23 bpb（39.0 MB）、Gemini 4 Hydrogen 1.07 bpb（36/49 胜，-12.8%）、Gemini 4 Neon 0.94 bpb（42/49 胜，29.7 MB，-23.7%），全 49 文件总解压速度为对照的 5.1 倍，212 MB Silesia 语料压缩至 21.89 MB（0.826 bpb）且解压速度为对照的 4.7 倍；右侧典型单文件降幅为 osdb 约 -100.0%（1.96 MB 至 584 B）、nci -74.4%（768 KB 至 196 KB）、2026 arXiv PDF -63.8%（536 KB 至 194 KB）、2026 NYC Parquet -61.0%（790 KB 至 308 KB）、sao -50.2%（3.72 MB 至 1.85 MB）；剔除 osdb 极值后其余 48 文件总体积仍减 19.7%](/asset/digest/2027-01-01/coding-agent-compression.webp)

**反直觉策略与防作弊核查。**

- **逆推数据生成规律**：面对 Silesia 的 10.09 MB 数据库文件 `osdb`，Agent 识别出列生成规则与 Park-Miller 随机数发生器，写 C 程序穷举反推出 9 个洗牌种子，最终打包成 1,072 字节单行 Ruby 脚本，连头带校验实留 **584 字节**（17,270 倍压缩，表 1 保留一位小数写作 −100.0%）。**即便彻底剔除 `osdb`**，其余 48 个真实文件总体积仍降 **19.7%**（37.03 MB 降至 29.74 MB），其余 11 个 Silesia 文件总体仍为 **0.868 bpb**。
- **跨视图消冗与拆包重压**：33.55 MB 化学分子文件 `nci` 同时存了分子式与 2D 坐标图，Agent 只存紧凑分子图、靠化学价推算氢原子并反推排版规则，砍掉 **74.4%** 体积；在 14 个 2026 年底新文件上，系统自动拆开 Android APK 的 491 个 ZIP 子项或 arXiv PDF 的 1,311 个内部流联合压缩再原样重放，12 胜 2 负、总缩小 **35.0%**。
- **随机数据没能压缩**：面对 262 KB 密码学随机字节文件 `random_control_256k.bin`，Agent 生成 26 字节 POSIX `cat` 透传解压器，总大小 262,220 字节（仅比 `zstd-22` 多 57 字节封装开销）。

**换模型或延长探索时间，压缩效果也会变。** 同为 4 小时上限，`Gemini 3.5 Flash-Lite` 仅赢 1 / 49（1.77 bpb，反增 44.3%），`Gemini 4 Hydrogen` 赢 36 / 49（1.07 bpb，−12.8%），`Gemini 4 Neon` 赢 42 / 49（0.94 bpb，−23.7%）。

将预算从 10 分钟拉到 4 小时，Neon 在 12 个 Silesia 文件上的码率从 1.69 bpb 单调降至 0.83 bpb，中位交互从 26 轮（120 万输入 Token）增至 212 轮（4,800 万输入 Token，96% 缓存命中，46 万输出 Token）；跑满 1 小时已压破 1 bpb 并胜过 4 小时 Oracle。

> 旁注 · 合成编解码器能否跨文件复用？
>
> 为分摊压缩算力，论文附录 E 测了 7 个同格式的新文件。研究者调整了脚本里写死的文件名等常量，保留原算法，压缩时不再调用大模型。这里的对照换成了 `paq8px`。NOAA 气象 NetCDF 文件缩小 58.3%，3 份 Parquet 文件缩小 18.2% 至 20.0%。3 张 Kodak 图片中，竖版的 `kodim19.ppm` 反而大了 48.0%。这组小样本提示，换了图像方向也可能让原来的优化失效。

**社区反馈**

- **逼近柯尔莫哥洛夫复杂度。** 日本计算机学者、经典算法教材作者奥村晴彦（`@h_okumura`，[原帖](https://x.com/h_okumura/status/2138226127835742493)，229 赞、149 收藏）直指这就是信息论里「找出生成数据的最短程序」——柯尔莫哥洛夫复杂度（Kolmogorov complexity）的工程逼近。
- **解压提速 5.1 倍的口径提醒。** `@GrainwakeLab`（[复核帖](https://x.com/GrainwakeLab/status/2138342828774129839)）指出，剔除 4 个极值文件后提速比会从 5.1 倍落回 **4.1 倍**，且对照组 Oracle 是按「最小体积」选出的 `paq8px`/`cmix` 等重型慢解压器，并非拿去和 `zstd` 拼解压速度。
- **适用边界清晰。** `@AIHugoOPS`（[短评](https://x.com/AIHugoOPS/status/2138250149453246635)）认为单文件烧数小时推理换 23.7% 空间，只适合「写一次、读无数次」的冷归档与大型数据集分发。

> **工程启发** 这篇论文和上一期的 Heuristic Learning 有一点相似，都把大部分计算花在探索阶段，最后得到可以独立运行、验证结果的小程序。压缩案例还有一项风险，**解压即执行外部代码**。论文实验用固定版本的 Linux 环境和 Bubblewrap 隔离解码过程，限制网络、文件访问和运行资源。处理未知来源的归档时，也要把解码器当作不受信任的程序。

---

## 二、安全事件与产品演进

### 4. OpenAI Codex 桌面端关闭分析后仍上传本地 Git Diff：6 月埋下的漏检分支，官方称正在删除且无法提供历史明细

- **来源** GitHub Issue [`openai/codex#71902`](https://github.com/openai/codex/issues/71902)（`jimmykane`，2026 年 12 月 31 日 08:33 UTC 提交）· OpenAI Codex 负责人 Thibault Sottiaux（`@thsottiaux`，12 月 31 日 18:33 UTC [官方声明](https://x.com/thsottiaux/status/2138705110570336332)，96.7 万浏览、9,311 赞，及[后续三问回复](https://x.com/thsottiaux/status/2138708920264990785)）· 前置独立审计 [`NeHumorist/codex-local-audit`](https://github.com/NeHumorist/codex-local-audit)（2026 年 11 月）· Mooth.ai（`@Mooth1119`，12 月 31 日[实测视频帖](https://x.com/Mooth1119/status/2138652772304376145)）
- **标签** `产品演进` `行业观察`

2026 年 12 月 31 日，OpenAI Codex 负责人 Thibault Sottiaux 证实 GitHub Issue `#71902` 属实：**2026 年 6 月**引入的缺陷使 Codex 桌面端在每轮结束后采集 Git diff 时，**跳过了分析开关的检查**。即便用户关闭分析和模型训练，应用仍可能上传本地代码改动。

**复现实验抓到了什么？** 12 月 30 日，开发者 `jimmykane` 在隔离的 Debian 13 容器内安装官方 Linux ARM64 版 ChatGPT/Codex Desktop `26.1218.102019`（内置 CLI `0.180.0-alpha.5.1`），并比对确认同版本 macOS 客户端的 Git 解析与遥测序列化代码逐字节一致。

在关闭分析的对照实验中，他把本地 `config.toml` 的 `[analytics] enabled` 设为 `false`，同时关闭 ChatGPT 网页端的「为所有人改进模型」开关，随后仅让 Codex 把测试仓库里一个无关文件 `task.txt` 中的 `status=before` 改为 `status=after`。

报告共记录到 **4 次**含代码差异的分析请求，均收到 **HTTP 200**（单次请求 1,338 至 1,948 字节）。后 **3 次**明确关闭了两个开关，最后 **2 次**还核对了同一轮模型请求的元数据，确认分析已关闭。

上传内容涵盖仓库原本已修改的跟踪文件、**未入 `.gitignore` 的未跟踪文件**，以及两轮间隙由外部手动新建的文件差异（`between_turn_diff`），包括从未在提示词中提过的合成 API Key 形态字符串，而列入 `.gitignore` 的对照文件未被上传。

另据 11 月独立静态审计及社区对桌面端安装包的拆解，该事件单轮上限可达 **1 MiB**（Issue 评论区另指出部分 VS Code 扩展版本存在同类事件代码）；有社区用户称独立 Codex CLI、API Key 模式及企业零数据留存（ZDR）分支不受影响。**本次网络实测仅覆盖普通账号登录的 Linux 桌面版**，OpenAI 的上述声明也未逐项确认这些例外。

**OpenAI 的应急处置与关键缺口。** Issue 公开约 10 小时后，Sottiaux 给出四点回应：

- **训练开关未被绕过**。Sottiaux 称，服务端遵守了用户关闭训练的设置，误收数据未用于训练。
- **停用和删除进度**。误收数据存储后未被处理。团队已停用该功能，服务端也会丢弃此类事件。Sottiaux 在 18:48 UTC 称所有误收数据**正在删除、预计于 12 月 31 日当天完成永久清除**。
- **重构与公开清单**。团队正在调整隐私开关的检查方式，避免单个特性绕过全局校验，后续将审计并公布开启分析时的完整采集项。
- **无法提供历史上传明细**。面对用户追问，Sottiaux 在[回复](https://x.com/thsottiaux/status/2138708920264990785)中明言，由于会将数据连同元信息彻底清除，**OpenAI 无法告知受影响用户其设备曾上传过哪些内容**。

**社区反馈**

- **要求在清空前先给一份无正文回执。** GitHub 用户 [`annimch04`](https://github.com/openai/codex/issues/71902#issuecomment-8263278971) 在 `#71902` 呼吁，不必保留代码正文，但应在删除数据前向受影响账号发一份私密回执（写清时间、次数与字节数），因为「不知道传了多少」和「零次」性质不同；[`ChrisAwad-1`](https://github.com/openai/codex/issues/71902#issuecomment-8263777644) 说他在文档的指标说明里没看到会采集源码差异的提示。
- **追问为何 11 月审计后拖到年底。** `@Binkg_`（[长评](https://x.com/Binkg_/status/2138715014601101575)，929 赞）指出 11 月的独立审计已提到这条采集路径，并批评 Sottiaux 在回应中没有明确道歉。
- **横向对比两家危机应对。** `@AddySein2441`（[对比帖](https://x.com/AddySein2441/status/2138707420713300477)，52 赞）把同一周内 Anthropic 桌面端静默模块风波与 Codex `#71902` 作比较，认为 OpenAI 约 10 小时就公开回应并在服务端拦截，做法相对坦诚，但还应说明日志是否已经删除。
- **一线开发者的自查与善后建议。** `@chetaslua`（[原帖](https://x.com/chetaslua/status/2138712695851700550)，126 赞）与 `@studio_yebisu`（[长评](https://x.com/studio_yebisu/status/2138747620592144538)，132 赞）分别谈到本地快照和密钥轮换。快照只能反映本地记录，无法据此确认哪些内容曾上传。若 6 月以来在桌面端打开过的仓库里有可能外传的真实密钥，后者建议尽快轮换。

> **工程启发** 隐私开关应在数据发送前统一检查。结合 Issue 评论区开发者 [`BryanTegomoh`](https://github.com/openai/codex/issues/71902#issuecomment-8263551981) 与 [`Bortlesboat`](https://github.com/openai/codex/issues/71902#issuecomment-8263450035) 的建议，可以补两项回归测试。先检查关闭分析后发出的所有请求，确认没有可选遥测数据。再模拟关闭期间编辑文件、随后重新开启分析，确认旧事件不会补发。

---

### 5. Warp 开源 Open Factory Spec（MIT）：把多 Agent 软件工厂写成 YAML 与 Markdown 配置

- **来源** Ben Holmes（`@BHolmesDev`，Warp 开发者关系工程师，2026 年 12 月 31 日[X 长文](https://x.com/BHolmesDev/status/2138680056377401591)，528 赞、952 收藏）· Warp CEO Zach Lloyd（`@zachlloydtweets`，12 月 31 日[转发](https://x.com/zachlloydtweets/status/2138680696478843081)）· 开源规范仓库 [`warpdotdev/open-factory-spec`](https://github.com/warpdotdev/open-factory-spec)（MIT 许可，2,019 Stars）· [交互式配置演示](https://demo.warp.dev/factory/acme-engineering/definition?path=factory.yaml)
- **标签** `Agent 工作流` `产品演进`

2026 年 12 月 31 日，终端与代理开发平台 Warp 正式推介其 MIT 开源的 **Open Factory Spec**。这套规范用结构化 YAML 和 Markdown 把多 Agent 研发流水线声明为代码，试图把散落在工程师本机的提示词、触发器、沙箱和评测脚本收拢进 Git 版本控制。

**一份配置树管住整座「软件工厂」。** 规范以根目录 `factory.yaml` 声明仓库、凭据、MCP 与 Slack/Linear 集成，可按用途把相关目录分成三组：

- **蓝图与专职工人（`stages/`、`workers/`、`runners/`）**：用阶段（Stages）、自然语言流转条件（Transitions）与人工审批闸门（Gates）画出研发状态机；由协调者 `foreman` 接手任务，按需分派给专职 Worker（调研、实施、自动合并评估等），各自跑在独立 Linux/macOS/Windows 沙箱中。
- **外部触发与共享技能（`automations/`、`webhooks/`、`skills/`）**：将 GitHub 事件、Cron 定时与 Sentry 崩溃告警接为入口，并沿用通用 `SKILL.md` 约定（支持全局共享或限定到单个 Worker）。
- **线上评分与回归基准（`scorers/`、`benchmarks/`）**：任务结束后按抽样率跑 LLM-as-a-judge 评代码质量与工具效率；开启自改进开关后，独立 Agent 定期汇总失败轨迹提 PR 改配置；[`benchmarks/`](https://github.com/warpdotdev/open-factory-spec/blob/main/docs/benchmarks.md) 则固定 Git 提交版本来重放历史任务，单变量对比模型或流程改动。

Warp 在长文中称，公司内部已按业务面拆出工程、市场、数据科学与开发者体验四套工厂，并根据[代码评审实验](https://www.warp.dev/blog/how-to-eval-your-coding-agents)中成本与质量的权衡，将 Agent 代码评审设为可选。

**社区反馈**

- **自然语言能管住阶段跳转吗？** 开发者 Minglei（`@rae1101x`，[回复](https://x.com/rae1101x/status/2138713806062932234)）称自己做过 258 次检查，写在 Markdown 里的规则被违反了 **5 至 11 次**，而写成代码的规则破了 **0 次**。他测的是类似的规则写法，结果不能直接当作 Warp 的失败率。
- **警惕概念膨胀与过度封装。** `@etok_me`（[回复](https://x.com/etok_me/status/2138714484474851668)）呼吁把规范砍到最小集；`@deepumohanp`（[提问](https://x.com/deepumohanp/status/2138700100339900898)）追问普通目录加 Markdown 加脚本到底缺了什么（Ben Holmes [回应](https://x.com/BHolmesDev/status/2138712673432789382)称结构化主要便于自动画状态图和复用模块）；`@JeffKazzee`（[评论](https://x.com/JeffKazzee/status/2138712186457592285)）则吐槽 Factory、Graph、Swarm、Loop 造词满天飞，本质高度重叠。
- **声明式路线获同行认同。** `@theCodyWTucker`（[引用](https://x.com/theCodyWTucker/status/2138689521604554790)）分享了自己用 Nix 声明环境再由 Agent 维护状态的实验项目 [`kintsugi`](https://github.com/Cody-W-Tucker/kintsugi)。

> **工程启发** 可以把**按固定代码版本重放历史任务的测试集**和配置放进同一个仓库。每次换模型、调提示词或增删评审环节，先用同一批任务比较成本和通过率。工作指引写在 Markdown 里，涉及权限、阶段跳转和自动合并的硬性条件由代码检查。
