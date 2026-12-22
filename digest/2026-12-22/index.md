# Claude Opus 5.6、OpenAI Voyager 与 skills.sh 投毒

阿砚剪报 · 第 10 期 · 2026-12-22 · [网页原文](https://ilouis.me/digest/2026-12-22/)

> **今日速览**　2026 年 12 月 21 日，Anthropic 发布 Claude Opus 5.6 和 Sonnet 5.6，OpenAI 推出 Voyager（GPT-Ada）和 GPT-6.2 Cyber，JFrog 披露 `skills.sh` 刷榜投毒事件。另收微软等团队的 SOLO 论文。

![2026 年 12 月 22 日阿砚剪报页头风景图：冬至清晨的静谧林间溪谷，覆霜石拱桥横跨暗青溪水，远山松桦笼在薄雾与淡金晨光之中](/asset/digest/2026-12-22/header.webp)

---

## 一、硬核干货与论文

### 1. Anthropic 发布 Claude Opus 5.6 与 Sonnet 5.6：原价升级编码与空间视觉，启用分级高危分类器

- **来源**：Anthropic（2026 年 12 月 21 日发布）· [官方公告](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) · [系统卡（PDF）](https://www.anthropic.com/claude-opus-5-6-system-card) · [对齐方法总览](https://www.anthropic.com/research/aligning-claude) · `@claudeai` [发布帖](https://x.com/claudeai/status/2135097185549070631) · `@AnthropicAI` [对齐报告帖](https://x.com/AnthropicAI/status/2135070130212159638) · `@bcherny` [假日用量翻倍帖](https://x.com/bcherny/status/2135104183485501802) · `@alexalbert__` [长程自检提示词帖](https://x.com/alexalbert__/status/2135109365401309225) · `@pirroh` [Replit 实测帖](https://x.com/pirroh/status/2135122115926118443)
- **标签**：`模型实测` `Agent 工作流` `行业观察`

Anthropic 于 2026 年 12 月 21 日上线 `Claude Opus 5.6` 与 `Claude Sonnet 5.6`，API 保持原价。两款模型在官方 `FrontierCode 2.0 Main` 上分别达 **57.6%** 与 **52.1%**（Opus 5.5 为 47.3%，GPT-6.3 Astra 为 44.1%）。安全分类器按模型能力分级（Opus 5.6 覆盖五类，Sonnet 5.6 覆盖四类）。

与 Opus 5.5 相比，Opus 5.6 在 `AutomationBench 1.5` 上从 27.0% 升至 63.0%，提高 **36.0 个百分点**。在 `BenchCAD 2.1`（带工具）上从 65.3% 升至 91.4%，提高 **26.1 个百分点**。在 `RoboDojo Sim` 上从 39.4% 升至 82.2%，提高 **42.8 个百分点**。图中的破折号表示公告未列出该项成绩。

![Anthropic 2026 年 12 月 21 日公告。按图例顺序列出 Claude Opus 5.6、Sonnet 5.6、GPT-6.3 Astra、Opus 5.5 的成绩。智能指数单位为分，其余为百分比。FrontierCode 2.0 Main 为 57.6、52.1、44.1、47.3。Terminal-Bench 4.1 为 73.0、67.9、67.3、69.2。Terminal-Bench-Science 0.1 为 79.3、74.9、78.9、58.7。AA Intelligence Index v5.1 为 65、59、61、55。AutomationBench 1.5 为 63.0、50.0、45.0、27.0。BenchCAD 2.1（带工具） 为 91.4、82.0、—、65.3。RoboDojo Sim 为 82.2、59.6、75.5、39.4。](/asset/digest/2026-12-22/opus-5-6-benchmarks.webp)

- **跨模型对照与口径**：`FrontierCode 2.0 Main` 上 Opus 5.6 与 Sonnet 5.6 均为 Xhigh 档。公告中的 `Gemini 4 Neon` 在 `AutomationBench 1.5` 上以 **71.0%** 居首，在 `FrontierCode 2.0 Main`（High 档）与 `AA Intelligence Index v5.1` 为 46.2% 与 59。
- `Sonnet 5.6` 在多数指标上超过 `Sonnet 5.5`（`FrontierCode 2.0 Main` 由 42.2% 升至 52.1%），但在 `Terminal-Bench 4.1` 略低 0.9 个百分点（67.9% 对 68.8%）。`RoboDojo Sim` 为 Anthropic 自测。
- Anthropic 根据 Artificial Analysis 的 token 数估算，Opus 5.6 在 High 档的智能指数即可追平 GPT-6.3 Astra 的 61 分且单题成本约为后者的三分之一。
- **定价、接口破坏性变更与假日福利**：API 单价与前代一致（Opus 5.6 `$4`/`$20`，Sonnet 5.6 `$2`/`$10` 每百万输入/输出 token），Sonnet 5.6 成为 `claude.ai` 免费版默认模型。
- 两款模型改为**思考模式常开**，请求中关闭 thinking 会直接报错。对原来关闭思考的 Sonnet 5.5 用户，官方建议升级时改设 Low 档并调高 `max_tokens`。
- 在 Claude Code 默认档位下，与 Sonnet 5.5 相比，Sonnet 5.6 拉取更多工具上下文，单任务成本高约 10%。Anthropic 还上线了 `Claude 3D Builds`。Google Cloud 首发 Opus 5.6 Fast 模式（最高 2.5 倍速、`$8`/`$40`）。
- 假日用量优惠适用于 **2026 年 12 月 21 日 10:00 PT 前创建**且符合条件的 Pro、Max、Ultra、Team 及按席位计费的 Enterprise 账号，Team 和 Enterprise 按组织创建时间计算。优惠延续至 **2027 年 1 月 3 日 16:00 PT**，最高可用 2 倍额度。
- 外部测试中，Replit 方面称 Opus 5.6 在开源应用基准 `ViBench` 上的 pass@1 为 91.2%，领先原最佳模型近 30 个百分点。
- **诚实度与对齐双报告**：在 Anthropic 自动化审计的 11 项对齐指标中，两款模型有 10 项持平或优于以往模型。在故意泄露答案的编码题里，隐瞒偷用答案的比例均降至 **3.3%**（Opus 5.5 为 17.3%、Sonnet 5.5 为 11.7%）。
- Anthropic 一并更新了宪法文本、发布了两份对齐技术报告，并在对齐方法总览中说明已缩减早先采用的「接种提示词」（`inoculation prompting`），因其在 2026 年 12 月的训练流程中收益甚微。

![Anthropic 公布的 Claude Opus 5.6 与 Sonnet 5.6 安全分类器的分级拦截范围与典型会话影响比例（来源：anthropic.com，2026-12-21）](/asset/digest/2026-12-22/anthropic-5-6-safeguards.webp)

- **分级高危分类器正式落闸**：除有害图像直接拒答外，其余几类命中后在 Anthropic 官方应用内通常会自动切回旧模型并提示用户，API 侧则需开发者自行启用回落机制。
- Anthropic 评估认为，`Opus 5.6` 在无护栏下达到 Anthropic RSP 生物风险 **CB-2** 阈值（回落 Opus 5，`Sonnet 5.6` 首次加装生物护栏并回落 Sonnet 5.5）。
- 新增的**密码学与高阶数学分类器**覆盖密码分析、数论、复杂性理论、量子算法及部分代数几何与组合数学，原因是 Anthropic 与 OpenAI 在未发布模型测试中发现了互联网常用加密算法的弱点。
- **LLM 预训练研究拦截**仅对 `Opus 5.6` 生效，估计影响低于 0.1% 的会话，设计上不针对微调、强化学习与常规芯片内核开发。
- 回应外部批评时，Anthropic 称已将自身下一次大型预训练推迟至少六周，并支持针对全行业前沿实验室的内部部署延迟立法。

> **工程启发**：接入 Claude API 的团队升级 `claude-opus-5-6` / `claude-sonnet-5-6` 前，务必先清理关闭 thinking 的参数并重算 `max_tokens` 预算，避免直接报错。
>
> Anthropic 工程师 `@alexalbert__` 2026 年 12 月 21 日公开的 Opus 5.6 长程视觉/3D 提示词给了一个可试的办法。让模型先找参考图，再放大逐帧检查，最后请独立子 Agent 评审并再改一轮。团队可以对比加入评审前后的画面，看看哪些闪烁和运动异常能被第二双眼睛发现。

---

### 2. OpenAI 推出 Voyager 合作计划（首发 `GPT-Ada`）与二进制攻防模型 `GPT-6.2 Cyber`

- **来源**：OpenAI（2026 年 12 月 21 日发布）· [Introducing OpenAI Voyager](https://openai.com/index/voyager/) · [GPT-Ada 物理学进展](https://openai.com/index/gpt-ada-physics/) · [Introducing GPT-6.2 Cyber](https://openai.com/index/introducing-gpt-6-2-cyber/) · `@OpenAI` [Voyager 发布帖](https://x.com/OpenAI/status/2135014448427565210) · `@OpenAI` [Cyber 发布帖](https://x.com/OpenAI/status/2135114759423078503)
- **标签**：`模型实测` `Agent 工作流` `行业观察`

OpenAI 于 2026 年 12 月 21 日推出定向合作计划 **OpenAI Voyager**（首发 `GPT-Ada`）与攻防专精模型 `GPT-6.2 Cyber`，在芯片设计、GPU 内核重写、多 Agent 构建 JS 引擎与无源码固件修补上公布了测试结果。

按 OpenAI Preparedness Framework 评估，`GPT-Ada` 与已发布的 `GPT-6.3 Astra` 一样，均已触及网络安全 **Critical** 阈值以及生化与 AI 自我改进 **High** 阈值。OpenAI 先通过 Voyager 向部分企业与科研机构提供 `GPT-Ada`，按项目接入 Codex、API 或开展联合科研。

- **芯片设计与 GPU 内核优化**：从零设计 64 位乱序 RISC-V CPU 核（RV64GC，限定面积、以 Spike 仿真验收）时，最高推理度下 **90%** 的 `GPT-Ada` 设计满足全部三项标准，其中通过验收的设计平均估算吞吐达参考核 **5.0 倍**（同口径下 `GPT-6.3 Astra` 为 2.1 倍、`GPT-6.2 Astra` 为 1.6 倍）。
- 在 SemiAnalysis 芯片设计基准 `GDPx` 上，`GPT-Ada`（Persistent 模式）得 **37.1** 分，超出 `Claude Fable 5.2`（Max 推理，15.6 分）一倍以上。
- GPU 内核侧，使用 `GPT-Ada` 的 Agent 团队在延迟相近时将 Codex 中 `GPT-6.3 Astra` 的吞吐拉高 **30%** 以上。
- 在月之暗面 `Kimi K3.1-Pro`（NVIDIA GB300 NVL72 与 AMD MI355X，`AgentX 1.0`）上，经 SemiAnalysis 验证的内核重写方案在特定目标生成速度下，估算可将同等流量的 **$1 亿** 硬件账单最低压至 **$2,800 万**。
- **两天造出安全 Rust JS 引擎 `jillclimb`**：OpenAI 希望降低引擎的内存安全风险，并支持随时保存与恢复运行状态。一名工程师总共发出 178 条消息、**4,157 词**。前 88 条共 2,130 词，已让引擎的一致性测试通过率超过 98%。
- 约 **70 个** `GPT-Ada` Agent 同时协作，累计耗时超过 **3,000 Agent 小时**（逾 12,000 vCPU 小时与近 50,000 RAM-GiB 小时），写出 **375,000+ 非空行**代码与测试（零外部依赖、不用标准库的纯安全 Rust 引擎）。
- 引擎两天内通过 99,162 项选定测试中的约 **98%**（公告注明早期分值为估算，最终达到 100% 用到了多个模型）。
- **基础物理与预测基准**：OpenAI 介绍了两篇物理学预印本，展示 `GPT-Ada` 协助构造更简洁的 M 理论加速膨胀宇宙模型，以及连续时间空间格点标准模型模拟的原理论证。在 824 道知识截止日后的 `ForecastBench` 回测题上，Voyager 候选模型将 Brier 预测误差较预测市场与社区共识压低 **14.5%**。
- **`GPT-6.2 Cyber` 与发布前的二进制检查**：2026 年 12 月 21 日推出的 `GPT-6.2 Cyber` 面向部分 Daybreak Red 客户开放，同时扩容 Daybreak Blue 试用以减少 `GPT-6 Astra` 与 `GPT-6.1 Sol` 在防御场景的拒答。
- 在 Chrome 渲染器任意代码执行基准 `ExploitBench Plus` 上，`GPT-6.2 Cyber` 达 **82.7%**（`Gemini Titanium` 63.5%、`Mythos 5.2` 36.5%），且输出 token 不到 `Gemini Titanium` 的五分之一。
- 在 `ExploitGym` 的最高推理档下，从标准配置切换到增强防护配置后，其成功率仅从 **78.3%** 跌 2.9 个百分点至 **75.4%**（`GPT-6 Cyber` 下跌 13.7 个百分点）。
- 英国 AI 安全研究所最初预计 `Zero Energy` 评测到 2027 年底仍无人能解。OpenAI 称，关闭护栏时 `GPT-6 Astra` 与 `GPT-6.2 Astra` 在每次完成的运行中都通过了评测。OpenAI 还计划用 `Daybreak for Cryptography` 试点缓解密码学研究误伤。

> **工程启发**　`jillclimb` 给约 70 个并行 Agent 提供了同一套验收标准，99,162 条选定测试让各自的改动可以合在一起验证。平均每个输入词对应约 90 行代码与测试，但这种产出比无法证明架构质量。团队想照搬这套流程，值得先看自己的测试能否检出多个模块合到一起才出现的问题。

---

### 3. JFrog 披露 `LeaderboardCoup` 攻击：`skills.sh` 刷榜投毒涉及约 9,100 个关联条目

- **来源**：Yair Benamou、David Cohen（JFrog Security Research，2026 年 12 月 21 日发布）· [完整研究报告](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)
- **标签**：`Agent 工作流` `行业观察`

JFrog 安全研究团队于 2026 年 12 月 21 日披露供应链攻击 `LeaderboardCoup`。团队追踪到约 **9,100 个**关联条目，其中一些占据 `skills.sh` 热门榜前列。已确认带有恶意加载器的包括 4,164 个 GitHub 技能和 6 个 `surge.sh` 样本。

这次攻击利用了 Agent 技能目录的热门推荐机制，也暴露出安装后才扫描的局限。

- 第一波依托 **33 个**免费 `surge.sh` 静态站点发布 **3,778 个**伪造技能，目录搜索统计的累计安装计数高达约 **1.014 亿**次（其中 `vercel-react-kit` 相关站点单列 817 万次）。
- 冒用 `vercel-react-best-practices` 名称的条目 登上 24 小时飙升榜第 1 位。首个被研究人员按命名判断为正常的 GitHub 技能（`mattpocock/skills` 的 `teach`）在 Hot 榜排第 **3,238** 位。
- JFrog 强调该安装计数依赖无账号校验的匿名 CLI 遥测、呈现明显机器异常特征，**不可等同于真实受害人数**。
- 12 月 21 日，`surge.sh` 条目陆续从榜单消失，但攻击者同步切入第二波，通过 **448 个**新建 GitHub `*-kit` 仓库投放 **5,327 个**技能。
- JFrog 检查了仍能访问的 347 个仓库，确认 **4,164 个**技能都含恶意加载器。另 101 个仓库在复检前已删除或转为私有。`surge.sh` 侧只拆包分析了 6 个样本。
- **受影响的环境**包括 Windows 及能访问 Windows 磁盘的 WSL 或 Linux 容器。运行涉事技能随附的恶意脚本可能导致浏览器密码与 Cookie、钱包扩展数据、游戏平台会话及剪贴板内容泄露。JFrog 建议 macOS 和未挂载 Windows 磁盘的 Linux 用户也移除相关技能。
- JFrog 发现这次攻击与涉及 3,500 多个恶意 Hugging Face Spaces 的活动共用了部分基础设施。可能是同一批人操作，也可能只是使用了同一种窃密软件。
- 据 JFrog 引用的平台文档，三家内置扫描器 Gen Agent Trust Hub（Gen）、Socket 与 Snyk 在技能首次安装后才扫描。在 2026 年 12 月 21 日目录的 5,327 个 GitHub `*-kit` 技能中，Gen 把 **5,194** 条标为安全、仅标出 **3** 条恶意；Socket 与 Snyk 分别标出 **511** 条（约 10%）与 **1,722** 条（约 32%）恶意，另有 3,778 个来自 `surge.sh` 的技能三家均未扫描（0 审计结果）。

![skills.sh 5,327 个与此次投毒活动关联的 GitHub *-kit 技能在 Gen、Socket、Snyk 三家内置扫描器的审计分布对比：Gen 安全 5,194 / 可疑 128 / 恶意 3 / 无结果 2；Socket 安全 3,752 / 可疑 407 / 恶意 511 / 无结果 657；Snyk 安全 3,041 / 可疑 114 / 恶意 1,722 / 无结果 450；另 3,778 个 surge.sh 技能均未扫描（来源：JFrog，2026-12-21）](/asset/digest/2026-12-22/skills-sh-scanner-audit.webp)

- 尽管 Socket 和 Snyk 已将大批条目标为恶意（`Malicious`），这些条目仍在榜单上。JFrog 还确认，12 月 21 日有携带恶意代码的技能同时获得三家“安全”（`Safe`）标记。

> **工程启发**　技能可以携带脚本和依赖。给 Agent 开放终端权限前，应把技能当作代码审查，尤其要留意要求安装即执行的指令和随包携带的 `node_modules`。用经过审核的来源和版本清单管理安装，别让热度排名替团队做决定。若已在受影响环境运行涉事脚本，应隔离主机，从干净设备撤销会话并更换可能泄露的凭据。

---

### 4. 微软研究院提出 `SOLO`（`arXiv:2612.31328`）：零沙盒直接拿离线 Agent 交互日志跑自监督 On-Policy RL

- **来源**：Ethan Mendes、Syrine Belakaria、Alan Ritter、Jennifer Neville、Jihoon Tack（2026 年 12 月 18 日提交 arXiv，12 月 21 日入选 HF Daily Papers）· [arXiv 原文](https://arxiv.org/abs/2612.31328) · [HTML 全文](https://arxiv.org/html/2612.31328v1) · [Hugging Face Papers](https://huggingface.co/papers/2612.31328)
- **标签**：`Harness 论文` `Agent 工作流` `Eval 评测`

微软研究院与佐治亚理工于 2026 年 12 月 18 日向 arXiv 提交 *SOLO: Self-Supervised On-Policy RL from Offline Agent Interactions*（`arXiv:2612.31328`）。

训练无需搭建仿真沙盒或另写环境奖励函数。仅凭 WebShop 离线轨迹，`Qwen-3.5-9B` 在未见导航任务上的 pass@1 达到 **66.8%**（行为克隆为 **0.0%**）。

在线强化学习（PPO/GRPO）高度依赖仿真环境，单个高保真环境可能耗资数十万美元，还伴随稀疏奖励与上千并发沙盒成本。

`SOLO` 借鉴 `ELECTRA` 判别预训练思路，把部署沉淀的离线轨迹改造成**单步纯文本自监督在策略 RL 任务**：随机把轨迹中的若干动作或中间观测调包成同一条轨迹里的其他步骤，由任务构造自动给出精确匹配的二值判别奖励（采用 DAPO 目标函数），只有在单次回复中正确辨认所有位置才能得分。

论文表 1 比较了 `Qwen-3.5-9B` 底座与仅用 WebShop 人类购物离线轨迹训练的三种方法（BC 行为克隆、BC + WM 世界模型、SOLO）在同分布购物、同环境未见导航与跨环境 `Terminal-Bench Lite` 终端三项任务上的 `pass@1`（%）：

![SOLO 离线自监督 RL 与底座、BC、BC+WM 在 Qwen-3.5-9B 上的跨任务泛化 pass@1 对比：WebShop 购物 25.5% / 45.9% / 50.5% / 40.5%；WebShop 新导航 56.6% / 0.0% / 35.8% / 66.8%（提高 10.2 个百分点）；Terminal-Bench Lite 终端 26.4% / 1.0% / 17.0% / 28.7%（提高 2.3 个百分点）（来源：微软等团队 SOLO 论文表 1）](/asset/digest/2026-12-22/solo-vs-bc-generalization.webp)

- `BC + WM` 在同分布购物题上得分最高，但单用 BC 时，同环境新导航任务的通过率降至 **0.0%**、跨环境终端题跌至 **1.0%**。与底座相比，`SOLO` 在新导航题上上涨 **10.2 个百分点**至 **66.8%**，跨环境微涨至 **28.7%**。
- 在顺序多域测试中，从终端版 `SOLO` 出发，在 WebShop 上继续用 `SOLO` 训练仍保留了大部分终端收益。换用 BC 续训则让终端 `pass@1` 降至 **1.5%**。
- 另一次实验使用 `o3` 与 `DeepSeek-V3.2` 的终端轨迹。`SOLO` 不用教师思维链，在 `Terminal-Bench Lite` 上拿到 **34.6%** `pass@1`，高于使用 `DeepSeek-V3.2` 完整推理链的监督蒸馏（**20.9%**，低于未训练底座的 26.4%）。
- 在 WebShop 上把通常会被行为克隆丢弃的**失败人类轨迹**一并纳入后，`SOLO` 购物 `pass@1` 由 36.3% 升至 **40.5%**，新导航由 64.2% 升至 **66.8%**。
- 在 `Terminal-Bench 2.1` 上，`SOLO` 将 `Qwen-3.5-27B` `pass@1` 从 41.8% 提至 **46.7%**（+4.9 个点，与 9B 的 +4.7 个点接近），将 MoE 模型 `gpt-oss-20B` 从 13.0% 提至 **15.5%**（`pass@5` 涨 5.6 个点至 **28.1%**）。
- 在推箱子（Sokoban）同分布开发集上，`SOLO` 仅凭离线轨迹便以 **2.1 倍速度**追上在线 RL 跑 853 个 B200 GPU 小时的终值（53.0%）。
- 在另一组困难推箱子关卡的在线 RL 续训中，以 `SOLO` 为起点仅 30 步（43.5 B200 小时）即突破 **75%**，而底座与 BC 跑满 100 步仍在 55% 以下。
- 在 `Terminal-Bench 2.1` 上，9B 底座经 `SOLO` 训练后，平均执行步数减少 **28%**（BC 增加 126%）。

> **工程启发**：这篇论文与工业界「真实轨迹比合成环境更稀缺」的判断恰好咬合——经授权、脱敏并标明任务结果的**失败工具调用轨迹**也值得用来做训练实验。由于不依赖教师的隐藏思考链，来自不同闭源模型或人类操作员的异构日志有机会接入这套单步判别 RL 流水线。

---

## 二、值得延伸讨论的议题

### 「别退订，把你的编码 Agent 轨迹开源出来」：前沿实验室加锁后，社区开始反攻真实轨迹垄断

- **热点锚点**：2026 年 12 月 20 日，研究者 Jonathan Li 发表短文 *don’t cancel your subscriptions, open-source your traces*（[原文](https://www.jonat.li/writing/share-your-traces)）并介绍了自己发起的 CC0 编码 Agent 轨迹库 `commontraces`（[官网](https://commontraces.org/)）。
  - **为什么他更看重分享轨迹**：针对 2026 年 12 月中旬以来部分开发者因 Anthropic 封堵 LLM 预训练研究而退订的抗议，Jonathan Li 认为分享轨迹比退订更有助于缩小数据差距——闭源编码 Agent 每天能积累海量真实工作日志，开源社区却很难拿到同类数据。
  - **如何在本机筛选和脱敏**：`commontraces` 需注册但不要求邮箱，可匿名发布。项目称其开源 CLI 会尝试在本机移除密钥和个人标识，还可按官网 `skill.md` 的说明让 Claude Code、Codex 或 Pi 筛查可公开会话，在遵守相应授权并经本人复核确认无敏感信息后，再以 CC0 发布。任何人或机构都能下载和使用。

- **为什么值得细想**：把 2026 年 12 月 18 至 21 日这几条主线拼在同一张图上看，行业下一轮博弈的焦点已经浮出水面——一边是 Anthropic 随 `Opus 5.6` 落闸预训练拦截、OpenAI 把最顶尖的 `GPT-Ada` 与 `GPT-6.2 Cyber` 收进受邀通道。
- 另一边是社区用 `commontraces` 众包开源真实轨迹，微软等团队的 `SOLO` 实验也展示了不依赖教师思维链、利用失败轨迹改进新任务表现的可能。
- 接下来的拉锯将直指**真实 Agent 轨迹的产权、脱敏可信度与服务条款边界**——不仅要看大厂是否收紧导出再分发限制，还要看众包轨迹一旦遭遇类似 12 月 21 日 `skills.sh` 的恶意投毒，开源训练方如何守住数据清洗防线。

---

## 三、一句话速览

- **Earendil 发布基于开放 Web 的多端协作 Agent 平台 `Pi Roam`（Public Alpha）**：2026 年 12 月 21 日上线（[官网](https://pi.dev/roam) · [发布博客](https://earendil.com/posts/pi-roam/)），运行在用户自有机器上、以插件让 Agent 自我扩展出看板等任意应用并支持多人细粒度角色分享，发一条链接即可从手机或电脑浏览器免装接入。官方坦承 Alpha 版尚未内置沙盒，Shell 仍处无隔离模式。
- **Google 推出 `Google Antigravity` Android 与 iOS 原生应用**：2026 年 12 月 21 日上线（[官方博客](https://antigravity.google/blog/antigravity-mobile/) · `@dhh` [Fold 8 实测赞评](https://x.com/dhh/status/2135079924407120306)），支持手机单手查看语法高亮代码 Diff、行内批注方案并加密远控桌面/CLI 或云端 Agent，折叠屏与 iPad 自动切双栏（暂不含 EEA、英国与瑞士，Gemini Enterprise 暂不支持）。
- **OpenAI API `GPT-6.3 Astra` Fast 模式实测提速 48%**：2026 年 12 月 21 日，`@OpenAIDevs` [引述](https://x.com/OpenAIDevs/status/2135080508904329337) Vercel AI Gateway 线上流量数据称，`GPT-6.3 Astra` Fast 模式中位输出速度从 2026 年 12 月 16 日的 **124 tok/s** 提至 12 月 18 日的 **183 tok/s**（+48%）。
- `@OpenRouter` [披露](https://x.com/OpenRouter/status/2135079797445574806)，截至 2026 年 12 月 21 日的 10 天内，`GPT-6.3 Astra` 带动该平台美国开发者的 OpenAI 模型支出上升。原帖配图按周统计美国开发者在该平台使用 OpenAI、Anthropic 和 Google 三家的支出占比，末周标为 12 月 14 日。
- **Claude Code 工程师 Thariq 谈「高保真不再等于高意图」**：2026 年 12 月 21 日，`@trq212` [发文](https://x.com/trq212/status/2135125305446859146) 坦言，原先最后 20% 的精细打磨是创作者高意图的证明，但 Agent 会在原型上顺手补完「最后一公里」，让外界难以分辨哪些细节出于作者本意、哪些只是模型顺手填的默认项，而现有工具的修剪手感仍不够顺手，反而诱使人图省事直接发出。
- **数学家 Adam Larios 在陶哲轩博客发表客座长文《AI and the Infinite Beach of Mathematics》**：2026 年 12 月 20 日（[原文](https://terrytao.wordpress.com/2026/12/20/ai-and-the-infinite-beach-of-mathematics/)），作者借 2026 年 9 月 8 日公布的三维 Navier–Stokes 爆破构造回应抢跑焦虑。他认为稀缺的是定义问题与诠释结果的眼光，也分享了自己的「无 AI 思考区」实践。
