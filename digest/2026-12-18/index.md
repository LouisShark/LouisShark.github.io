# Claude Code 新最佳实践、Claude Conjectures 与模型想法聚类

阿砚剪报 · 第 6 期 · 2026-12-18 · [网页原文](https://ilouis.me/digest/2026-12-18/)

> **今日速览**：2026 年 12 月 16 至 17 日，Anthropic 连发新版 Claude Code 最佳实践与生物猜想目录 Claude Conjectures；沃顿商学院量化 11 模型在产品创意上的三簇结构，Long Lake 公开多企业 Agent 工厂，工程圈热议高吞吐曲线与「技术信用」。

---

## 一、硬核干货与论文

### 1. Anthropic 重写 Claude Code 最佳实践：从「抠提示词」转向沙盒、云端 Hook 与独立审查

- **来源**：Lydia Hallie（Anthropic，官方长文标注 2026 年 12 月 16 日发表、`@ClaudeDevs` 2026 年 12 月 17 日 UTC 推送）· [官方长文](https://claude.dev/blog/rethinking-claude-code-best-practices/) · `@ClaudeDevs` [发布帖](https://x.com/ClaudeDevs/status/2133677663692947473)
- **标签**：`Agent 工作流` `Harness 工程` `Eval 评测`

Anthropic 于 2026 年 12 月 16 日发表 38 分钟长文 *Rethinking Claude Code best practices*，指出模型自主运行数小时后，工程重心已从 `CLAUDE.md` 提示词迁往权限规则、隔离环境与自动化校验。

Lydia Hallie 将原先由开发者手动完成的五件事分流给模型、Harness 与运行环境：引导归模型、常规审批归 **Auto Mode**、不可逆拦截归 `deny` 规则与沙盒或云端会话、验收归测试与独立审查、多会话派发归主协调会话。文章给出四段可落地细则：

- **提示词做减法**：目录导览、`think hard`（现由 effort 档位控制）、全大写 `IMPORTANT`/`MUST` 及旧模型补丁，反而会把 `Claude Opus 5.5` 等新模型带偏。建议换代时先跑 `/doctor prompt-audit` 清理，只留代码里看不到的上下文并写明原因。
- **Auto Mode 实测与不可逆边界**：文章援引 Anthropic 2026 年 8 月实验（1,053 名付费测试者，在会话中途悄然将一次权限弹窗换成明显危险命令）：仅约 **14%** 人类识破，**Auto Mode** 分类器拦下 **89%**。但分类器仍非绝对可靠，旧 `allow` 规则（如 `Bash(git push *)` 会放行 `--force`）应清理；读 `.env`、`git * --hard*`、`gh pr merge *` 等不可逆操作宜落 `deny` 规则、系统级 `/sandbox` 或云端出站注入的 `network secret`。
- **云端 `Stop` Hook 与合并前 CI 兜底**：长会话压缩后模型可能漏掉提示词与 `verify` 技能，作者建议将 `scripts/check.sh` 挂进 `Stop` Hook，失败时转成 `exit 2` 并将报错送 `stderr`（`exit 1` 会被视作脚本故障直接放行）。由于 Hook 在本地沙盒之外运行，示例脚本仅在云端会话执行，且最多要求重试 3 次，耗尽仍可停；因此最终拦截仍依赖 PR 必过 CI、`Edit` 拒绝规则及受保护分支上的 `.github/CODEOWNERS`。
- **审查三权分立与防夜间循环**：写码 Agent、新开上下文的审查 Agent（读默认分支 `REVIEW.md`）与预置分支规则分离。作者举例称其团队曾有一个 PR 一夜跑了 **50 余轮**审查与修复；为减少反复修复细枝末节（Nit）的拉锯，官方 `REVIEW.md` 模板建议将 `Nit` 上限设为 **5 条**并要求附文件名与行号证据。

> **工程启发**：这份手册把「提示词 vs 确定性机制」划成一条极简判断——**做错一次能不能撤回**。代码写歪可回滚，归模型与审查；删未提交改动、泄密钥、改验收测试不可逆，更适合下沉到 `deny` 规则、沙盒、必过 CI 与分支保护，而不是在 `CLAUDE.md` 里堆大写感叹号。

---

### 2. 沃顿商学院研究：产品创意任务上 11 个前沿模型聚成三簇，跨簇平均多样性净增达各自同簇基准的 2.8–3.5 倍

- **来源**：Lennart Meincke（宾夕法尼亚大学沃顿商学院 / WHU，SSRN 页面标注 2026 年 12 月 16 日发布、12 月 17 日修订；`@emollick` 2026 年 12 月 17 日 UTC 帖附三张原图）· [论文原文（SSRN 7829959）](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7829959) · `@emollick` [发布与图表帖](https://x.com/emollick/status/2133641926641668201)
- **标签**：`模型路由` `Harness 论文` `Eval 评测`

沃顿商学院 Lennart Meincke 于 2026 年 12 月 17 日修订 *Great Minds Shouldn’t Think Alike: Why AI Needs Many Ways of Learning*（`SSRN 7829959`），在产品创意任务上测得 11 个前沿模型聚成三簇，跨簇组合相对各自同簇基准的平均多样性净增达 **2.8 倍**（两模型）与 **3.5 倍**（三模型）。

该研究沿用既有产品创意头脑风暴基准（Meincke et al., 2024），采集 7 家实验室 11 个模型各 **n = 1,000** 条产品创意（总计 **N = 11,000**），按平均向量嵌入绘制模型间距离（二维投影保留 **73%** 组间离散度，半数样本重抽聚类不变），结果清晰分成三簇：

- **GPT 独立一簇**：`GPT-6 Astra` 与 `GPT-6.1 Sol` 几乎重合，远离其余两大阵营。
- **Gemini 独立一簇**：`Gemini 3.8 Flash`、`Gemini 4 Neon` 与 `Gemini 4 Carbon` 聚在同一区域。
- **Claude 与主流开源权重同簇**：`Claude Opus 5.5`、`Claude Fable 5.1` 与 `DeepSeek V4 Pro`、`Qwen3.8-2.4T`、`GLM-5.3`、`Kimi K3` 全部落入同一簇，跨厂距离甚至近于同厂两代模型。

在等权汇总 1,000 条产品创意的口径下，论文以「不同实验室但同一簇」两模型平均多样性净增作基准 **1×**：同实验室配对（n = 5）均值仅 **0.5×**，**跨簇两模型**平均多样性净增达 **2.8×**（最高近 5.8×）；三模型组合以「同簇三模型」平均净增作基准 **1×**，**每簇各取一模型**平均多样性净增达 **3.5×**（约 2.7×–4.5×）。研究警示，仅换供应商不等于换视角，趋同训练正带来「算法单一文化」风险。

> **工程启发**：做多路并行方案、对抗式评审或产品创意发散时，把 `Claude` 与 `DeepSeek`/`Qwen`/`GLM`/`Kimi` 混编，表面跨了多家厂商，实质仍在同一想法簇打转。要在同质化风险较高的发散任务里真正拉开视角，路由宜按「GPT 簇 × Gemini 簇 × Claude/开源簇」跨簇配对，而非按供应商数量凑数。

---

### 3. Long Lake 公开多企业 Agent 工厂架构：不可变 YAML + Temporal 队列，并借 Vals 榜单量化 Harness 2.4 倍成本差

- **来源**：Varun Shenoy（Long Lake 应用 AI 团队，2026 年 12 月 17 日 UTC）· `@varunshenoy_` [X 长文原文](https://x.com/varunshenoy_/status/2133673232460845221) · [Vals AI Harness Benchmark（页面标注 2026 年 12 月 9 日、12 月 17 日重评）](https://www.vals.ai/benchmarks/harness-benchmark)
- **标签**：`Agent 工作流` `模型路由` `Eval 评测`

Long Lake 工程师 Varun Shenoy 于 2026 年 12 月 17 日（UTC）发表 *Building the Agent Factory at Long Lake*，公开其向旗下 **40 余家**实体服务企业交付生产 Agent 的控制平面 **Nexus Managed Agents**（NMA）。

Long Lake 收购并长期持有物业管理、建筑事务所及刚完成收购的 American Express Global Business Travel 等实体企业。为避免每家重造底座，NMA 把每个 Agent 抽象为简短、不可变、带版本的 YAML（剥离业务逻辑），运行时按租户绑定凭据库、记忆库与文件：

- **异步削峰与出站沙盒**：发票邮件等外部事件先经 **Temporal** 后台队列排队，避免洪峰拖慢交互式会话；Worker 挂载持久化存储启动可替换 Harness（Codex、Pi 或自研），需执行代码时由 Webhook 唤醒隔离沙盒并通过**出站隧道**回连 Harness，结束时把轨迹送往 OpenTelemetry（OTEL）并同步记忆。
- **模型可换与自有后训练**：改一行 YAML 即可换模型；Long Lake 还将业务操作员评判过的真实 Trace 用于后训练自有模型，上线同样只改一行配置。
- **Harness 为何需要解耦**：Varun Shenoy 援引 **Vals AI** `Harness Benchmark`（页面标注 2026 年 12 月 9 日、更新日志于 12 月 17 日按 `Vibe Code Bench v1.1.1` 重评原跑次，含 5 个编程基准共 **155 题**中档难度任务）。12 月 17 日重评后的现榜显示，同一强模型跨三个框架总分差均在 **6 个百分点内**，但单题成本最高差 **2.4 倍**，且三款模型最低成本均非各自原生框架：

| 模型（Medium） | 厂商原生 Harness | OpenCode | Pi |
| :--- | :--- | :--- | :--- |
| `GPT-6.2 Sol` | Codex：59.28% / **$1.61** | 60.62% / **$3.18** | 58.29% / **$1.33** |
| `Gemini 4 Neon` | Antigravity：54.87% / **$7.12** | 53.64% / **$4.73** | 53.01% / **$5.08** |
| `Claude Opus 5.5` | Claude Code：58.63% / **$26.29** | 60.75% / **$24.48** | 63.60% / **$19.95** |

> **工程启发**：Vals 榜文观察到，成本差异在许多任务上与**步数和子代理开销**等运行习惯相关（如 `Claude Opus 5.5` 在 Claude Code 跑 155 题走了 46,166 步、启 539 次子代理，在 OpenCode 为 17,498 步），但这只是可能因素之一，不能概括为全部任务的统一主因。将 Harness 与 Temporal 队列和存储解耦，价值在于把框架演进与账单波动从业务代码里剥离。

---

### 4. Anthropic 推出 `Claude Conjectures`：数千 Agent 扫描基因组产出数百条待验猜想，设最高 1 亿美元资助

- **来源**：Anthropic Science 团队（官方页标注 2026 年 12 月 17 日、`@AnthropicAI` 2026 年 12 月 17 日 UTC 发布）· [官方发布页](https://www.anthropic.com/conjectures) · `@AnthropicAI` [发布帖](https://x.com/AnthropicAI/status/2133613460378243115)
- **标签**：`产品演进` `Agent 工作流` `开源模型`

Anthropic 于 2026 年 12 月 17 日发布 **Claude Conjectures** 分子生物学猜想目录，首批开放数千 Agent 两月筛出的数百条待实验验证猜想，并设最高 **1 亿美元**资助供外部实验室开展湿实验验证。

Anthropic 团队在过去两个月用数千个 Claude Agent 扫描公开基因组与蛋白结构数据，产出数万条候选线索，经多轮复核后精炼出数百条尚未经实验证实的待验猜想：

- **多种发现路径与开源工具**：一类方法是「基因组直视（genome gazing）」，直接向模型输入最多 **64,000 碱基**原始 DNA 寻找异常模式（例如推测某种土壤病毒可能以 8 碱基读码的待验猜想）；另有多组 Agent 通过数据库检索、蛋白折叠预测与跨组线索拼合，提出诸如鲨鱼鼻 `GPR139-like` 候选嗅觉受体家族、4/8/16 碱基读码例外等**待检验猜想**。Anthropic 同步开源蛋白结构比对工具 **`VIA-align`**（官方称精度持平慢速工具、速度接近快速工具）并开放亿级蛋白/DNA 连接器 **`mgdb`**。
- **多 Agent 对抗筛查**：线索产出后，第二组 Agent 独立挑刺、检索公开文献查新并尝试复现分析，第三组 Agent 评估潜在重要性，过关条目再发进内部论坛标记科学家反复质询定稿。
- **早期实验与资助条款**：Anthropic 自有实验室已对 **4 条**猜想取得初步实验支持（含新型 RNA 引导 DNA 切割酶家族 `FRIDGE`、困扰学界 50 年的细菌酶功能等）并同步发布技术论文；约翰霍普金斯、芝加哥大学、印第安纳大学与西班牙 CSIC-UPF 已启动跟进。获批项目初始获 **12 万美元现金**（含最高 2 万间接费）加 **10 万美元 Claude 额度**，成果归实验室所有；主办方请求受资助方在 6 个月内公开含阴性结果在内的进展，公开后可申请追加资助。

> **工程启发**：科研 AI 最稀缺的不是「吐出一万条假说」，而是把假说压缩到湿实验团队愿花半年押注的信噪比。Anthropic 把发现、文献挑刺、复现与价值排序拆成独立 Agent 再交人类把关，与前文 Claude Code 的「生成与独立验证分离」同构。

---

## 二、值得延伸讨论的议题

### 吞吐翻倍后的工程新分层：Shopify / Vercel 曲线口径之争与「技术信用（Tech Credit）」

- **热点锚点**：2026 年 12 月 16 至 17 日（UTC），两条呼应的软件工程讨论在 X 上集中发酵：
  - **Shopify 晒出 PR 峰值与滚动事故率曲线**：12 月 16 日（UTC），Jean-Michel Lemieux（`@jmwind` [原帖](https://x.com/jmwind/status/2133007274528379291)）发布 2025 年 5 月至 2026 年 11 月曲线——橙线为每周合并 PR（从约 1–1.5 万攀升至 2026 年 11 月 **7 万+** 峰值），蓝线为每 10,000 个合并 PR 的严重/最严重事故 **4 周滚动率**（从高位超 **3.0** 降至 2026 年 10–11 月标注的 **0.05–0.08**）。
  - **Vercel 跟进晒出同形曲线**：12 月 17 日（UTC），Vercel CEO Guillermo Rauch（`@rauchg` [原帖](https://x.com/rauchg/status/2133635805621129381)）晒出 2025 年 11 月至 2026 年 12 月曲线：周合并 PR 涨至区间峰值 100%（约去年底的 4 倍），外部 SEV0/SEV1 占合并 PR 的 4 周滚动比例从 2026 年 5 月 **0.45%** 降至 12 月 **0.02%**，且 PR 增速与对外 Changelog 增速同形。两家公司的趋势图仅展示统计变化，本身不能证明高吞吐与低事故率是由 Agent 直接导致。
  - **指标口径交锋**：12 月 16 日（UTC），Elixir 作者 José Valim（`@josevalim` [评论](https://x.com/josevalim/status/2133075314771218900)）提醒「每万 PR 事故数」可被拆小 PR 稀释，应并列绝对事故数；同日 Gergely Orosz（`@GergelyOrosz` [分析](https://x.com/GergelyOrosz/status/2133117136721580319)）则据图自行估算称 Shopify 的 PR 吞吐增约 7 倍而总事故数减半。
  - **Boris Cherny 提出「技术信用（Tech Credit）」**：12 月 17 日（UTC），Claude Code 负责人 Boris Cherny（`@bcherny` [原帖](https://x.com/bcherny/status/2133385146942529738)）称团队正刻意将部分功能推迟一两个月等更强模型完成，将其命名为技术债的反面 **Tech Credit**，同时反思工程师对「模型还难半自主做完的活」越来越过敏。
  - **管理层跟进与 Bitter Lesson 提醒**：12 月 17 日（UTC），Box CEO Aaron Levie（`@levie` [转发](https://x.com/levie/status/2133449114579050827)）称长周期 ERP 与代码库迁移须将未来几代模型跃迁计入工期；同日（UTC）Ethan Mollick（`@emollick` [评论](https://x.com/emollick/status/2133386071035826313)）提醒企业高管比押注 AGI 更需吃透「苦涩的教训」，避免在会被下一代通用模型吞掉的方向做重投资。
- **为什么值得细想**：两条线拼出 2026 年底的研发分层讨论——即便单看趋势图还不能把低事故直接归因于 Agent，行业普遍在把可被测试、CI 与审查兜住的改动推向高吞吐流水线，同时把边界模糊的硬骨头记进「技术信用」账本押注模型换代。若团队把补可观测性、拆遗留耦合这类底座活也一并拖延，反会削弱承接高吞吐的工程基础。

---

## 三、一句话速览

- **Google DeepMind 开源 `EmbeddingGemma for Biomedicine`**：官方博客标注 2026 年 12 月 17 日基于 Gemma 4 / EmbeddingGemma 2 发布（[官方博客](https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed/) · `@GoogleDeepMind` 12 月 17 日 UTC [发布帖](https://x.com/GoogleDeepMind/status/2133608262620561906)），按需加载纯文本 270M（约 550 MB）或图文 440M（约 880 MB，部分 LiteRT-LM 端侧压缩版本低于 200 MB），8,192 上下文映射 X 光、病理切片、病历与单细胞数据至统一 768 维空间（支持截断至 512/256 维）；模型卡 33 项主基准 32 项领先基线，配 `MedGemma 2 26B A4B` 仅取 Top-5 记录在合成纵向病历问答达 **95.0%** 准确率（直接提供全部相关记录的上限为 97.4%）。
- **Claude Desktop 公测全局语音 `Quick Write`**：官方更新日志标注 2026 年 12 月 17 日面向 Free/Pro/Max/Ultra 开放（macOS / Windows / Linux X11，[更新日志](https://claude.com/changelog/dictate-with-quick-write) · [帮助文档](https://support.claude.com/en/articles/18981055-use-quick-write-in-claude-desktop) · `@claudeai` 12 月 17 日 UTC [发布帖](https://x.com/claudeai/status/2133624240683589660)），按住右 Command / 右 Ctrl 可在大多数应用光标处语音转写（终端、密码框等除外，默认自动顺句且可关闭），加按右 Option / 右 Shift 可口述拟稿或改写选中文本。
- **Claude Platform 公测企业前沿护栏零数据留存（EFS ZDR）**：官方说明标注 2026 年 12 月 17 日登陆原生 API、AWS Bedrock 与 Google Cloud（[官方说明](https://claude.com/resources/articles/offer-zero-data-retention-with-enterprise-frontier-safeguards) · `@claudeai` 12 月 17 日 UTC [发布帖](https://x.com/claudeai/status/2133640163351777650)），面向接入方与终端客户双方均符合条件者，提供 `Claude Fable 5.2` 等前沿模型零数据留存，输入输出仅存放在客户或厂商自有 S3/GCS 桶中供跨请求自动安全监控。
- **OpenAI 发布首份《2026 公益公司影响力报告》，披露周活超 12 亿**：`@OpenAI` 于 2026 年 12 月 17 日（UTC）发布首份年度公益报告（[官方页面](https://openai.com/index/pbc-impact-report-2026/) · `@OpenAI` [发布帖](https://x.com/OpenAI/status/2133672576673026071)），披露截至 2026 年 10 月周活超 **12 亿**，截至 2026 年 9 月覆盖 180 个国家和地区且 **90%+** 周活为免费用户；报告同时称服务覆盖近 150 种语言、超半数个人活跃成人用户主用非英语、每周超 **3 亿**人咨询健康问题，并提及今年曾因安全评估暂停训练与推迟发布。
