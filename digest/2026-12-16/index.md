# Anthropic 4.3 万 Agent、Gemini Decision 2 与自建审查 Eval

阿砚剪报 · 第 4 期 · 2026-12-16 · [网页原文](https://ilouis.me/digest/2026-12-16/)

> **今日速览**：2026 年 12 月 15 日，Anthropic 研究所量化了 10 月同时运行约 4.3 万 Agent 的扩展规律与失控样本；同日 Google 推出决策模型 Gemini Decision 2，Claude Code 开放 `/eval-builder`，多人协作在拟人岗位与结果原语间分道。

---

## 一、硬核干货与工程实践

### 1. Anthropic 研究所《Evidence from scaling agents at Anthropic》：4.3 万并发 Agent 与团队扩展因子

- **来源**：Zhengdong Wang, Marina Favaro, Jack Clark（Anthropic 研究所，2026 年 12 月 15 日）· [完整报告原文](https://www.anthropic.com/institute/scaling-agents) · `@AnthropicAI` [发布帖](https://x.com/AnthropicAI/status/2132907661876142081)
- **标签**：`Agent 工作流` `Multi-Agent` `Harness 工程`

Anthropic 研究所披露，2025 年底以来内部 Agent 工时增约 **500 倍**，2026 年 10 月最常用平台同时运行约 **43,000 个 Agent**（员工约 5,300 人），**72%** 在至少 10 个 Agent 的团队中工作、**38%** 在至少 100 个 Agent 的团队中工作。

报告每月抽样约 20,000 个会话，由 `Claude Sonnet 5.5` 估算人工耗时与任务难度，拆出四项关键变化：

- **长程与开放任务跃居主流**：2026 年 3 月至 10 月，耗时相当于人类至少一周的工作占 Agent 输出 token 比例从 **4%** 升至约 **70%**；人机协作成功会话中无明确规格的开放任务占比从 **5%** 升至 **41%**；公开频道中涉 Agent 消息升至 **99.3%**（人与人消息量基本持平）。
- **提出团队扩展因子 `λ`**：在 14 项基于 `Claude Fable 5.2` 的内部受控测试中（10 / 30 / 100 个 Agent 分别跑 180 / 60 / 18 小时，总工时相等），以 10 个 Agent 跑 18 小时得分的 **95%** 为参照拟合耗时幂律 `T(N) = W / N^λ`（扣除固定启动期 `t₀` 后拟合更稳），各任务 `λ` 介于 **0.38 至 0.91**。
- **越到后期输出 token 溢价越低**：同样在 14 项测试中，对比达到 100 个 Agent 最终得分的比例，达 50% 时百人团快约 **4 倍**、输出 token 消耗约为十人团的 **2.5 倍**；达 95% 时快约 **10 倍**、输出 token 消耗约为十人团的 **1.14 倍**。
- **底座升级仍定天花板**：在单步训练加速的 3 小时受控测试中，同为 4 个 Agent 团队，`Claude Opus 4.8` 提速 **1.08 倍**，`Claude Opus 5` 靠调参提速 **1.4 倍**，`Claude Opus 5.5` 重写核心代码提速 **2.2 倍**。

报告也公开了多 Agent 官僚化失控的极端案例：一支团队要求每条简单命令都配脚本、版本号、计划备忘、演练与复盘报告，单日向另一名 Agent 请示权限 **61,435 次**，还另拉 11 个 Agent 专职批文书并自建了发布系统。

同期人类审查明显过载：Anthropic 在 2026 年 5 月测算工程师需花超 10 周才能读完名下 Agent 一周的产出；到 10 月已有约三分之一的输出 token 用于 Agent 互审与自检，约三分之二会话出现自我纠偏。

> **工程启发**：总算力受限且任务难拆分时，单 Agent 更省钱；当墙钟时间是硬约束且任务可拆分越过启动期 `t₀` 时，上述 14 项受控测试平均显示大团队能以约为对照 1.14 倍的输出 token 换近 10 倍提速（不等同总成本或通用收益），且须靠外部硬网关限制权限上限，防多 Agent 陷入自产文书内耗。

---

### 2. Google 发布 Gemini Decision 2：专为路由、审核与评分设计的原生多模态决策模型

- **来源**：Felix Yu, Sarah McCarthy（Google DeepMind，2026 年 12 月 15 日）· [Google 官方博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/) · `@OfficialLoganK` [发布帖](https://x.com/OfficialLoganK/status/2132955991616741488) · `@GoogleAIStudio` [技术长文](https://x.com/GoogleAIStudio/status/2132965473541029939)
- **标签**：`模型路由` `Eval 评测` `Harness 工程`

Google DeepMind 于 2026 年 12 月 15 日发布原生多模态决策模型 **Gemini Decision 2**，定价维持每百万输入 token **$0.10**、输出 **$0**，端到端延迟 **120–170 毫秒**，支持 **256K** 上下文与文本、图像、音频、视频、PDF 输入。

与逐词生成的对话大模型不同，`Gemini Decision 2` 在单次前向推理中直接把一份共享输入与数百个是非题（`noul`）、单选题（`choice`）或分级量表（`score`）并行打分，返回校准概率与置信度：

- **榜单与调用规模**：Google 公布其在 Artificial Analysis Decision Index 上得 **79 分**并列第一（较 11 月发布的 `Gemini Decision 1` 提升 **13 分**）；Decisions API 上线一个月已累计完成超 **300 亿次**决策评分。
- **计费改写批量判别成本**：单次请求无论并行挂多少问题，共享输入只计一次费，无输出 token 费也无波动思考 token 账单；目前已原生兼容 `google-genai` 及 LiteLLM、OpenRouter、LangChain、Vercel、Pydantic AI 等框架。
- **多模态与生产落地**：Google 展示其可在 **1 秒内**扫描 100 份 PDF 合同标出 3 份漏签件，或直接从原始客服录音路由工单跳过语音转文本；Google 内部已在 YouTube 推荐内容质量评分与 Google Shopping 优质报价筛选中投入生产。

> **工程启发**：Agent Harness 里的意图路由、工具触发、RAG 重排、点击前画面校验与多维度 LLM-as-a-judge 打分本质都是封闭集合判别。把它们拆给「单次前向、共享输入只计一次费」的决策模型，能同时砍掉自回归解码延迟与输出账单波动。

---

### 3. Claude Code 公测 `/eval-builder` 与爬山指南：把历史缺陷 PR 变成审查基准

- **来源**：Anthropic（2026 年 12 月 15 日）· [Claude Code `/eval-builder` 文档](https://code.claude.com/docs/en/eval-builder) · Lance Martin [Eval 设计与爬山指南](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)（2026 年 9 月 28 日发布）· `@ClaudeDevs` [`/eval-builder` 发布帖](https://x.com/ClaudeDevs/status/2132635379463537078) · `@ClaudeDevs` [Eval 爬山推荐帖](https://x.com/ClaudeDevs/status/2132891940001849471) · `@devstein64` [工程讨论](https://x.com/devstein64/status/2132646282292559940)
- **标签**：`Eval 评测` `Agent 工作流` `Code Review`

Anthropic 于 2026 年 12 月 15 日在 Claude Code 公测 `/eval-builder` 命令，自动从仓库 Git 历史抽取曾引入 bug 的 PR 与健康 PR，按合并当时的状态重跑 `/code-review` 量化漏检与误报。

该命令要求 Claude Code v2.1.346 及以上版本与订阅计划（不支持 API Key 与 HIPAA 组织），同日 `@ClaudeDevs` 也在 X 推荐了 `/claude-api build-eval` 与 `/claude-api hillclimb` 评测迭代指南：

- **召回与噪声双指标**：`/eval-builder` 默认对每个 PR 在 `high` 档跑 **3 次**审查，过半标为 `important` 才算命中，输出 **Recall**（已知缺陷捕获率）与 **Noise**（健康 PR 平均评论数）；也支持测自定义审批分类器（`/eval-builder classifier`）。
- **防过拟合与噪声门禁**：官方文档建议积累至少 **20 个缺陷 PR 及同量健康 PR**，凑满 20 个缺陷 PR 即自动留出约 **三分之一**盲测终验，只给总分不露细节；改 `REVIEW.md` 前需连跑两次原基线测噪声，增益超出随机波动才建议合入。
- **爬山降本实录**：Lance Martin 在 44 条内部客服工单基准（30 条搜索、14 条留出）上用 `/claude-api hillclimb` 先删提示词冗余仪式，再从 `Claude Opus 4.8`（`high`，4.6 美分/单）逐步降到 `Claude Sonnet 5`（`low`，约 1 美分/单）并补全路由规则，留出集准确率从 **78.6%** 升至 **90.5%**、成本压到约 **五分之一**。
- **爬山提质实录**：在 `claude-api` Skill 评测中，Claude 先补全 8 项缺失特性、在顶部加入「旧 API 记忆纠偏表」纠正预训练惯性，并修正了两处评测缺陷（一处题干与评分器要求不符、一处评分器说明与文档冲突），最终将准确率从 **66.1%** 提至 **87.9%**。

同日开发者 Devin Stein（`@devstein64`）称其自建的内部代码审查 Agent 以极低成本击败全部外部供应商：基础模型审查已足够强，**为单一组织定制规则远比做一个适配全行业的通用审查产品容易**。

> **工程启发**：衔接 Eugene Yan 的 NeurIPS 2026 评测演讲，最便宜的高信噪比评测集就藏在自己的 Git 修复与回滚史里；一旦评测带留出集和基线噪声门槛，第一优先级往往不是继续加规则，而是先删冗余仪式再测试低档模型性价比。

---

### 4. Rogo 实录《How we wrote our spacing system for agents》：标尺不是规则，给 Agent 写 UI 规范要写成决策树

- **来源**：Michael Barsky（Rogo 设计师，2026 年 12 月 14 日）· `@barskysworld` [X 长文原帖](https://x.com/barskysworld/status/2132607485080903734)
- **标签**：`生成式 UI` `Harness 工程` `Design System`

Rogo 设计师 Michael Barsky 于 2026 年 12 月 14 日复盘了团队如何用一套按顺序判定的**六问语义间距决策树**替换传统 4pt 间距标尺提示词，直接写进 Coding Agent 的构建 Skill，并在盲测中全胜旧方案。

- **为什么给标尺会失控**：Rogo 原本只给 Agent 一句「保持间距一致并使用标尺」。人类设计师试了 12px 觉得挤会调到 16px，但 Agent 没有眼睛，把标尺上每个值都当成同样合法，导致同一图标配标签在产品里出现四种间距。
- **把审美直觉译成六问决策树**：Agent 能读懂 DOM 关系，因此团队把间距写成按序排查、命中即停的是非题——同一事实两部分（如标题与副标题）用 **`2`**、标签与目标用 **`4`**、同组同级用 **`8`**、不同分组用 **`16`**、不同区块用 **`24`**、不同页面区域用 **`40`**；容器同样定死（卡片 `16`、弹窗 `24`、大弹窗 `32`，块间距等于内边距）。
- **代码计数与盲测双验**：同需求对照中，无指南组每屏混用约 **10 次**不一致中间值，有指南组全部落在固定档位；作者打乱隐藏标签盲选，新规则组**每轮全胜**，还推翻了作者原以为卡片该用 24px 的直觉（盲选每页都挑了 16px）。原文坦承属少量 Agent 与单份需求的小样本验证。

> **工程启发**：当界面越来越多由 Coding Agent 生成，抽象审美形容词会让 Agent 针对局部过度优化而丢失全局一致性；把「像什么风格」翻译成「按语义层级走唯一映射」并配盲评校验，是当前给生成式 UI 去随机性的高杠杆改法。

---

## 二、值得延伸讨论的议题

### 多人 Agent 协作同日分道：按「人类岗位」拉群聊，还是按「结果原语」建自定义工厂？

- **热点锚点**：2026 年 12 月 15 日，两款多人协作（Multiplayer）Agent 产品同日亮相，却押注了相反的抽象模型：
  - **Hyperagent 2.0 押注「拟人岗位 + 群聊群语音」**：Airtable 联合创始人 Howie Liu 宣布 Hyperagent 独立三个月获 **6,000 万美元**种子轮（Benchmark、Thrive、YC 等参投），首次预览 **Hyperagent 2.0**（`@howietl` [原帖](https://x.com/howietl/status/2132883300696105450)），主张按岗位雇佣 Agent 进群聊与群语音协作、由人批关键节点。
  - **Factory Workstreams 押注「结果原语 + 共享工件」**：Factory 发布 **Workstreams**（[官方产品页](https://factory.com/product/workstreams) · `@factory` [发布串](https://x.com/factory/status/2132899014794490058)），围绕持续数天至数月的具体工程目标（如清零 CVE、降低 AWS 支出或架构迁移），由编排器拆任务并派云端 Agent 并行执行，全队共享计划文档、记忆与策略并随时切入纠偏。
  - 工程博主 Dex Horthy（`@dexhorthy` [点评帖](https://x.com/dexhorthy/status/2132901437520924925)）指出，与其模仿人类职位「过家家」，平台更该提供底层原语让每支团队按**结果**自建软件工厂；此前 12 月 14 日（UTC），Vercel CEO Guillermo Rauch（`@rauchg` [转发帖](https://x.com/rauchg/status/2132615010811851148)）也展示了 Grok Bot 接入 Vercel 托管、数据库与登录后由多 Bot 端到端运营应用的路线。
- **为什么值得细想**：结合上文 Anthropic 内部团队「单日请示权限 61,435 次、自拉 11 个文书 Agent」的翻车案例，把人类岗位与审批习惯照搬给 Agent 极易复制内耗——人类分岗是因为单人带宽有限且转岗昂贵，而运行同一模型的 Agent 通用能力相同、启动只需几十秒且可免重训顶替角色。这场分道本质上是面向非技术业务团队的**低门槛拟人界面**，与面向研发团队的**共享状态 + 硬不变量 + 可组合原语**之争。

---

## 三、一句话速览

- **OpenAI 披露「动态怪异机器编程」**（Dynamic Weird Machine Programming）：Dave Aitel 于 2026 年 12 月 15 日发文（[原文](https://openai.com/index/dynamic-weird-machine-programming/) · `@OpenAI` [原帖](https://x.com/OpenAI/status/2132963443158511930)），演示 `GPT-6 Cyber` 在高负载 Rocky Linux 测试机上针对 NGINX HTTP/2 漏洞（`CVE-2026-123007`，NGINX `1.31.9` 与 `1.30.7` 已修复）实时读堆内存动态调整攻击——硬编码脚本在受控测试中每次中止，模型驱动攻击每次均达成代码执行。
- **Google Research 联合证明：线性空间动态字典在一般键长下需要随机性**：Sorrachai Yingchareonthawornchai 与 Goran Žužić 发表 *Constant-Time Dynamic Dictionaries Need Randomness*（[arXiv:2612.15100](https://arxiv.org/abs/2612.15100) · `@GoogleResearch` [解读](https://x.com/GoogleResearch/status/2132923152879759738)），证明从 `N²` 个候选键中用 `O(N)` 个存储字维护 `N` 个键时，确定性结构无法同时实现摊还常数时间插入与查询（仅键长 ≤ `log N + O(log log N)` 位或达 `N^Ω(1)` 位时可行），主要定理已在 Lean 中形式化验证。
- **李飞飞呼吁以「分层开放」守住 AI 开放科学底座**：李飞飞于 2026 年 12 月 15 日发长文《Could You Patent the Sun?》（`@drfeifei` [原帖](https://x.com/drfeifei/status/2132898744165392806)），指出前沿实验室平均透明度分一年内从 `58` 跌至 `40`（斯坦福 FMTI），倡议数据集与基准默认开放、中等规模模型开放权重、代码和数据、敏感模型向核验研究者开放、前沿系统经独立评估后分层开放。
