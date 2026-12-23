# 多 Agent 蜂群消融、NVIDIA Skill2Env 与三大实验室安全护栏

阿砚剪报 · 第 11 期 · 2026-12-23 · [网页原文](https://ilouis.me/digest/2026-12-23/)

> **今日速览** 2026 年 12 月 18 至 22 日，Salesforce AI Research 测得并发互验占比不足 9%。NVIDIA 用 Skill2Env 训练 150 步，让 Qwen3.8-27B 在 Terminal-Bench 2.1 上提高 9.0 个百分点。

![2026 年 12 月 23 日阿砚剪报页头图，冬日晨光穿过磨砂玻璃与弧形浅灰石墙，静谧水池泛起淡金与冷青微光](/asset/digest/2026-12-23/header.webp)

---

## 一、硬核干货与论文

### 1. Salesforce AI Research 发布 *Decentralized Agent Swarms*（`arXiv:2612.31265`），不足 9% 的任务出现并发互验，分工、投票与待命最高省 62% token

- **来源** Haizhou Shi、Srijan Bansal、Zeyu Liu、Shrey Pandit、Yiran Zhao、Yang Li、Jiayu Wang、Shafiq Joty、Semih Yavuz（Salesforce AI Research，2026 年 12 月 18 日提交 arXiv）· [arXiv 原文](https://arxiv.org/abs/2612.31265) · [HTML 全文](https://arxiv.org/html/2612.31265v1) · `@omarsar0` [解读帖](https://x.com/omarsar0/status/2135028777868730520)
- **标签** `Harness 论文` `Agent 工作流` `Eval 评测`

Salesforce AI Research 于 2026 年 12 月 18 日提交 *Decentralized Agent Swarms: How Do Agents Communicate and Coordinate?*（`arXiv:2612.31265`，中译《去中心化 Agent 蜂群：智能体如何通信与协作》）。

研究覆盖 4 款模型、5 项基准、2 套去中心化协作框架（Harness），最多 8 个编码 Agent 并发。在同伴仍在开发或合入代码时就开始验证其工作的任务占比不足 **9%**，这个数字不含事后复核。另一些场景中，多达 **77%** 的任务出现了同一文件的竞争版本。

实验基于 Codex CLI 评测前沿模型（`GPT-6-Luna`、`GLM-5.3-Flash`）与开放权重模型（`Qwen3.8-27B`、`Qwen3.5-9B`），对比带路由器和独立容器的 `Agensh` 与轻量 `SimSwarm`（支持共享容器独立 Git worktree 与隔离容器两种模式）。

为减少排队和负载差异，论文按校正后的时间设定任务预算。测试覆盖 `ProgramBench`、`NL2RepoBench`、`Doc2RepoBench`、`Terminal-Bench 2.1`（简称 `TB2.1`）与 `TB-Lite`。

- **单个 Worker 也会背上「蜂群债」**。只开 1 个 Worker，和同一模型独立工作（SAS）相比，前沿模型在 `Agensh` 的 `NL2RepoBench` 和 `TB2.1` 上最多低 **8.3 个百分点**。`Qwen3.8-27B` 在 `SimSwarm` 的三项基准上低 **5.0 至 9.4 个百分点**。作者推测，额外工具和每轮同步都占用了预算。
- **并发能赚回来多少？** 在 `NL2RepoBench` 上，8 个 Worker 相对单 Worker 的得分增幅，`Qwen3.8-27B` 是 **32%**，`GLM-5.3-Flash` 是 **19%**。
- 再和 SAS 比，8 个 `Qwen3.8-27B` 在 `TB2.1` 高 9.4 个百分点，在 `Doc2RepoBench` 高 7.1 个百分点。`Qwen3.5-9B` 在 `TB-Lite` 上始终没能追平 SAS。
- **留下了谁的工作？** 有效活跃的 Worker 占 81% 至 96%，最终文件的贡献却有 **44% 至 85%** 集中在一个 Worker 手里。按合入的拉取请求（PR）对得分的持续贡献算，第一名占 **68% 至 91%**。在 `Agensh Full` 的 40,213 个写源码的 PR 中，只有 **38%** 至少留下一份最终文件版本。
- **高冲突、低互验** `Qwen3.8-27B` 在 `Doc2RepoBench` 上最多有 **77%** 的任务写出竞争文件版本（前沿模型在 `NL2RepoBench` 达 **36% 至 65%**），但竞争方采用胜出版本、继续贡献并留下改动的任务占比最高分别为 **21%** 与 **13%**（`TB2.1` 为 0%）。
- 并发互验占比最高的一组是 `ProgramBench` 上的 8 个 `GLM-5.3-Flash`，为 **8.3%**。
- **消息多，收益未必大**。前沿模型从 PR、留言板和私信全开缩到只留 PR 沟通，平均降分不到 **3%**。让 `GPT-6.1-Sol` 同时指导发言时机和内容，4 个 `Qwen3.5-9B` 在 `TB-Lite` 上的得分从 44.7% 升至 71.8%，提升 **27.1 个百分点**。这招在前沿模型上没有稳定收益。
- **换个工作区，结果也会变**。`GPT-6-Luna`（`n=8`）在 `ProgramBench` 上共享工作区得 **37.9%**，几乎是隔离工作区 **19.1%** 的两倍。不过在 `TB2.1` 高争用场景下，大并发时隔离反而领先（`GLM-5.3-Flash` 69.8% 对 61.5%）。

![Salesforce AI Research 论文表 11。4 个 GPT-6-Luna 在 SimSwarm 共享工作区跑 3 轮。依次列出每次运行平均 token、得分、抢单冲突总数和重复 PR 总数。Terminal-Bench 2.1 每种配置 96 次，得分为任务成功率。默认 23.9M、68.8%、252、25。DOV 为 13.2M（省 45%）、66.7%、328、2。DOV+PS 为 9.0M（省 62%）、64.6%、1、0。NL2RepoBench 每种配置 231 次，得分为测试通过率。默认 81.6M、50.2%、799、92。DOV 为 52.8M（省 35%）、49.1%、639、25。DOV+PS 为 53.0M（省 35%）、51.3%、58、7。](/asset/digest/2026-12-23/swarm-delegation-cost-impact.webp)

图中每次运行指四个 Worker 合作做一道题。单次用量包含缓存输入和推理输出，图中取三轮均值。省下的 token 比例不能直接换算成费用降幅。抢单冲突和重复 PR 则是三轮总数。`DOV+PS` 只统计站会计划之外的抢单冲突。

- **分工和停机怎样省下 token？** 4 个 `GPT-6-Luna` 共享工作区，`DOV` 加快私信投递，约定最先认领交付物的 Worker负责写入。所有活跃 Worker 对同一提交投票同意即可停机。写入约定靠提示词执行，框架不会拒绝其他人的写入。`DOV+PS` 另加动笔前的站会分工和空闲待命。
- 在 `TB2.1` 上，`DOV+PS` 有 92/96 次安排了至少一名 Worker 待命。相较默认设置，单次平均用量从 **23.9M** 降至 **9.0M** token，省了约 **62%**。抢单冲突从 252 次降至 1 次，重复 PR 从 25 个降至 0 个。
- **成功率怎么变？** `TB2.1` 的任务成功率从 **68.8%** 变为 **64.6%**。`NL2RepoBench` 的 token 从 **81.6M** 降至 **53.0M**，省约 **35%**，测试通过率从 50.2% 变为 **51.3%**。两项基准上，三种配置的得分差异均未达到统计显著。
- **固定 GPU 预算下的反例** 每组共享 16 个研究员工时和 16 个 H200 GPU 小时。知识图谱查询（`Gemma 4 E4B-it`）上，4 个 Agent 协作得 **23.11**，单 Agent 得 **25.84**。文本嵌入（`EmbeddingGemma 2`）上，两者分别为 **65.95** 和 **67.70**，蜂群低于原始底座的 66.85。
- 把能分类的时间拆开看，蜂群在这两项任务中分别花了 **54%** 和 **59%** 做协调与 Git 操作，单 Agent 都只花了 **9%**。

**社区反馈**

- 合著者 `@JotyShafiq` 于 2026 年 12 月 21 日[致谢传播](https://x.com/JotyShafiq/status/2135111981795520986)，`@abhisdev` [指出](https://x.com/abhisdev/status/2135128213571743824)论文把蜂群成败拉回了工作区组织、所有权与停机规则。
- 开发者 `@EngincanVeske` [分享实战经验](https://x.com/EngincanVeske/status/2135273381733839156)，称自己并发开编码 Agent 的个人上限是 5 个，再多就会把精力耗在追踪各路进度而非评审结果。
- 协作工具作者 `@NamGoPro` [呼应](https://x.com/NamGoPro/status/2135271547711652000)「缺少共享工作面的蜂群只是更快制造冲突文件」。`@bspectacledGOAT` [追问](https://x.com/bspectacledGOAT/status/2135372526637494429)在算力与验证受限时，扩到数千 Agent 能否真加速科研。

> **工程启发** `TB2.1` 上，`DOV+PS` 经投票提前结束的 72 次运行里，有 **15 次**停在没通过测试的提交上。可以在动笔前认领文件，明确谁写谁验。共享 GPU 或评测队列紧张时，让闲置的 Worker 待命。投票通过后，仍值得让独立测试决定能不能交付。

---

### 2. NVIDIA 开源 `Skill2Env`（`arXiv:2612.31936`），用约 3,400 个技能生成强化学习任务，Qwen3.8-27B 在 Terminal-Bench 2.1 上提高 9.0 个百分点

- **来源** Binfeng Xu、Jian Hu、Hao Zhang、Shaokun Zhang、Yifan Zhang、Michael Demoret、Jan Kautz、Yi Dong（NVIDIA，2026 年 12 月 19 日提交 arXiv）· [arXiv 原文](https://arxiv.org/abs/2612.31936) · [HTML 全文](https://arxiv.org/html/2612.31936v1) · [GitHub 仓库（含 SkillHub）](https://github.com/NVlabs/Skill2Env) · `@omarsar0` [解读帖](https://x.com/omarsar0/status/2135383615899128261)
- **标签** `Harness 论文` `Agent 工作流` `开源模型` `Eval 评测`

NVIDIA 于 2026 年 12 月 19 日提交 *Skill2Env: Reinforcing Agents with Collective Skills*（`arXiv:2612.31936`，中译《Skill2Env：用集体技能强化智能体》），并公开把社区 Agent Skills 转成可执行终端任务的代码和数据。

研究团队拿 2,400 个任务做一轮强化学习（RL）。用 FlashREINFORCE 训练 150 步后，`Qwen3.8-27B` 在 `Terminal-Bench 2.1` 上的通过率从 49.4% 升至 **58.4%**，提高 **9.0 个百分点**。

在 79 题人工核验基准 `S2EBench` 上，通过全部测试的比例从 33.4% 升至 **40.5%**，提高 **7.1 个百分点**。

许多公开的 `SKILL.md` 记录了工作流程与验收标准。NVIDIA 从 GitHub 爬取 5,000 余个 Skill，剔除依赖外部账号、API 密钥或物理硬件的条目，以及纯人设文案、高风险和近似重复的条目后，留下约 **3,400** 个 `SkillHub` 技能。

生成时可以联网，解题时不需要联网。容器内的 Codex CLI 规划器与构建器为论文实验生成 **7,971 个**覆盖全部 13 个领域的离线 Harbor 任务，并在编写参考答案前先冻结 `tests/test.sh` 程序化测试与行为量规。

- **公开版另行生成**。论文实验集由 `GPT-5.6 Sol`（xhigh 档）生成，API 花费逾 **9 万美元**。论文脚注注明，出于法律合规考量，首批公开发布的数据集由 `Kimi-K3-max` 按同一流水线重制并剔除了少量有顾虑的源 Skill。项目仓库列出的完整版有 **7,496** 题，精简版有 **1,508** 题。
- **训练时沿用原有框架**。团队用 `Molt`（Ray + vLLM 路由器 + NeMo Automodel FSDP2）与 `Polar`（无 root Apptainer 沙盒 + API 代理回收逐 token 对数概率 + 前缀拼接），直接挂载未改动的 `Pi 0.84.2`（64k 窗口，超限触发压缩）跑 128 路并发 rollout。
- **同一套题上的横向比较**。在 `S2EBench`（`Pi · high · compact@128k`）上，150 步后的 `S2E-27B-step150`（**40.5%**）超过论文图 1 中的 `GLM-5.3`（38.2%）与 `Gemini 3.8 Flash`（39.2%），贴近 `Kimi K3`（41.0%），与 `GPT-6 Astra`（52.9%）仍有差距。

![NVIDIA Skill2Env 论文表 1 至表 3 对比（Qwen3.8-27B，Pi 0.84.2 Harness，每题运行 5 次的 pass@1）：GLM-5.3 SFT 在 Terminal-Bench 2.1 为 45.8%、S2EBench 全过率 33.9%。Base 底座分别为 49.4% 与 33.4%。Outcome+Rubric RL（DPPO）为 50.1% 与 34.7%。Outcome RL（DPPO）为 54.1% 与 37.7%。150 步 Outcome RL（FlashREINFORCE）达 58.4%（提升 9.0 个百分点）与 40.5%（提升 7.1 个百分点）。S2EBench 平均得分从 56.6 升至 78.5。另一个 Qwen3.5-4B 的 Terminal-Bench 2.1 从 18.7% 降至 3.4%。下方两组盲评各比较 200 对匿名轨迹，按源 SKILL.md 工作流规范打分，Outcome RL（DPPO）获 54.5% 偏好（Base 33.5%、持平 12.0%），Outcome+Rubric RL（DPPO）偏好率升至 73.0%（Base 24.0%、持平 3.0%）。](/asset/digest/2026-12-23/skill2env-rl-vs-sft.webp)

- **加上行为量规后，模型更守规范了吗？** 同样用 DPPO 训练 300 步，只奖励结果，`TB2.1` 和 `S2EBench` 的通过率分别为 54.1% 和 37.7%。再让 `GPT-6 Astra` 按行为量规打分（`λ=0.2`），通过率分别变为 50.1% 和 34.7%。
- 另一项测试让 `GPT-6 Astra` 根据原始 `SKILL.md` 比较匿名轨迹。两组都以底座为对手，各比 200 对。只奖励结果的模型获 **54.5%** 的偏好，加量规的模型获 **73.0%**。这两项测的是工作方法与规范的吻合度。
- **跨模型监督微调（SFT）的结果有好有坏**。用 `GLM-5.3` 的轨迹、128k 序列长度做 SFT，`Qwen3.8-27B` 的 `TB2.1` 从 49.4% 降到 **45.8%**，`S2EBench` 全过率从 33.4% 微升至 33.9%。
- `Qwen3.5-4B` 则反复思考和调用工具，`TB2.1` 从 18.7% 降到 **3.4%**，`S2EBench` 全过率从 5.8% 降到 0%。论文推测，模仿教师的思考和工具调用格式可能打乱了学生已有的行为模式。

**社区反馈**

- 研究者 `@eray_baydemir` [认可](https://x.com/eray_baydemir/status/2135403673010528540)学术界开始关注用外部材料生成 RL 环境。开发者 `@Loydethecreator` [关注](https://x.com/Loydethecreator/status/2135400975980769608)仅 150 步便撬动 9 个点的样本效率。
- `@dev_adarsh286` [直言](https://x.com/dev_adarsh286/status/2135402718282072476)大量公开 `SKILL.md` 只是「带氛围感的 Markdown」，并不严谨。`@godofprompt` [调侃](https://x.com/godofprompt/status/2135391571793076272)「我乱写的 `SKILL.md` 马上要变成别人的奖励函数了」。

> **工程启发** 从 12 月 21 日披露的 `skills.sh` 刷榜投毒事件看，拿公开技能做训练材料，筛选来源这一步不能省。做跨模型轨迹蒸馏时，可以先查学生有没有陷入重复调用，再拿同一批任务对比直接强化学习的效果。结果是否正确、过程是否合规，值得分开评分。

---

### 3. Anthropic 发布《Getting the most out of Opus 5.6》指南，详解同题对照和 6 条 API 建议

- **来源** Anthropic / Addy Osmani（2026 年 12 月 21 至 22 日发布）· [Claude 官方博客原文](https://claude.dev/blog/getting-the-most-out-of-opus-5-6) · `@ClaudeDevs` [发布帖](https://x.com/ClaudeDevs/status/2135116570699657491) · `@addyosmani` [X 完整长文](https://x.com/addyosmani/status/2135271682311168394) · [Scaling Agents 报告](https://www.anthropic.com/institute/scaling-agents)
- **标签** `模型实测` `Agent 工作流` `行业观察`

2026 年 12 月 21 日，Addy Osmani 在 Claude 官方博客发表《Getting the most out of Opus 5.6》。他用相同提示词比较 `Opus 5.6` 与 `Opus 5.5`，部分任务还加入了 `Fable 5.2`。12 月 22 日，他又在 X 上发布长文。

指南建议**把完整目标、可量化的验收标准与时间预算交给模型**，让它自己选择步骤。下面的成绩来自 Anthropic 的对照实验和演示。

- **国际象棋引擎** 限时 1 小时离线从零写引擎（中等思考档、各造 5 个引擎，5.6 与每个对手各下 100 局），`Opus 5.6` 在全部 5 次运行里未经提示便自弈训练小型评估神经网络，对 `Opus 5.5` 获 **98 胜 2 和 0 负**，对 `Fable 5.2` 获 **93 胜 6 和 1 负**。
- 在 29 类单样本图像分类（870 张测试集、10 轮均值、高档、限时 2 小时）中，`Opus 5.6` 平均准确率达 **50%**，高于 `Opus 5.5` 的 **28%**。
- 在专为视频设置的码头仿真中，经过约 4 小时模拟时间，`Opus 5.6` 写的程序让卡车相互避让，卸完 **360** 柜，`Opus 5.5` 的卡车反复堵住，只卸了 **89** 柜。
- **图纸视觉、需求变更与鼠标操控** 读 12 页古建修缮图纸做报价单时，`Opus 5.6` 连续 5 次全对 31 项抽检工程量（`Opus 5.5` 将 25 英尺前檐口误读为 15 英尺）。
- 电路板中途按蓝笔标注将中心孔从 12 mm 扩到 22 mm。最高思考档下，`Opus 5.6` 有 3/5 次通过全部 70 项检查，最后一轮复审后为 4/5。团队曾修正部分检查并重跑最后一轮，按原检查，复审后只有 2/5 通过。`Opus 5.5` 均为 0/5。
- 面对 144 块无原图的拼图，只用截图和鼠标操作，`Opus 5.6` 5 次全在 13–17 分钟内完成（300 块拼图放齐全部 300 块），`Opus 5.5` 0 次完成（仅拼出 27–43 块，300 块仅放 28 块）。
- 足球机器人仿真中，`Opus 5.6` 以 **126/144** 胜 `Opus 5.5`、**112/144** 胜 `Fable 5.2`。
- **精简 `CLAUDE.md` 与多 Agent 选型** `Opus 5.6` 默认自检更重，小改动建议在 `CLAUDE.md` 约定「改动单测跑一次、结尾全量跑一次」，并用 Claude Code 的 `/doctor prompt-audit` 找出过时规则。难复现的缺陷或高风险迁移则按需增加验证。
- 指南引用 Anthropic 另一报告中某 Agent 团队单日向同伴请示 **61,435 次**的案例，提醒在多 Agent 提示词里明写「独立思考，不要盲从其他机器人」。同时明确**统筹大型 Agent 团队或数日无人值守任务仍首选 `Fable 5.2`**。
- **自研 Harness 的 6 条 API 建议**。① 编码 Agent 建议设 `max_tokens=128000` 并开启流式，隐藏的思考也占用输出预算。② 上下文压缩至少预留 **16,000** token，`xhigh` 或 `max` 档预留 **64,000**。
- ③ 思考摘要要等整块完成才返回，进度展示可用 `thinking-token-count-2026-05-13` 测试版请求头获取思考 token 计数。
- ④ 按指南说明，`Opus 5.6` 在所有账号上校验回传思考块时的历史消息、工具定义和系统提示词，检测到改动会返回 **400**。⑤ 解析结构化输出前先查 `stop_reason`，遇 `schema_enforcement_failed` 时输出可能不完整，建议重发。⑥ 如果经常要等命令或测试跑 5 分钟以上，再按实际账单评估 1 小时缓存是否划算。

**社区反馈**

- **合作方与工程实测** GitHub 于 12 月 21 日[上线](https://x.com/github/status/2135138004805030288) Copilot 接入，称早测中 `Opus 5.6` 步数更少、VS Code 场景同等效果下 token 更省。
- 开发者 `@marcos_placona` 12 月 22 日[实测](https://x.com/marcos_placona/status/2135513357444665353) `/doctor prompt-audit`，查出一个第三方 Skill 与自己 `CLAUDE.md` 公开外发规则的隐蔽冲突，同时建议在存放配置的目录下运行。
- **前端与长程好评** 独立开发者 `@blueemi99` [晒实录](https://x.com/blueemi99/status/2135115474706776341)称 `Opus 5.6` 页面审美领先 `GPT-6.3 Astra` 与 `Opus 5.5`。`@VibeCreAI` [对比](https://x.com/VibeCreAI/status/2135276417570984040)零素材纯代码生成游戏，称 `Opus 5.6`（8 小时 20 分）质量明显超过 `GPT-6.3 Astra`（1 小时 32 分）。
- **体感分化与慢速吐槽** 独立用户 `@niodev_` [发问](https://x.com/niodev_/status/2135226752117223819)（采稿时约 1,350 赞）及 `@0xtobiet_` [分享使用感受](https://x.com/0xtobiet_/status/2135441546996555921)认为日常使用中 `GPT-6.3 Astra` 更顺手。`@zoedotai` [认为](https://x.com/zoedotai/status/2135261171351699843)是护栏拖慢了速度，未给出分项计时。`@orendev_` [晒图](https://x.com/orendev_/status/2135384038215143568)称即便假日双倍额度也已烧掉 98% 周限额。

> **工程启发** 自研 Agent 框架升级 `Opus 5.6` 前，先回放一次真实多轮对话，核对回传思考块时是否重写了它之前的历史消息、系统提示词或工具定义。再用相同任务对比自检次数、耗时与费用，看看哪条旧指令还值得保留。

---

### 4. OpenAI 披露至少 41 次输出暂停，Google DeepMind 测试实时监督，Anthropic 试行 14 天研发限制

- **来源** OpenAI（2026 年 12 月 22 日）· [安全案例更新](https://openai.com/index/openai-safety-cases-update/) · [IM2 删节版安全案例（PDF）](https://cdn.openai.com/pdf/b3c67671-2ae4-4106-bb8d-2ede5fc5b389/im2-reinforcement-learning-safety-case.pdf) · `@OpenAI` [发布帖](https://x.com/OpenAI/status/2135455971493441626)
- Google DeepMind（2026 年 12 月 21 日发表、22 日推送）· [实时安全监督 Agent 博客](https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/) · [技术白皮书表 6.1](https://deepmind.google/documents/63/SecurityOversightAgent.pdf) · `@GoogleDeepMind` [发布帖](https://x.com/GoogleDeepMind/status/2135379373309960493)
- Anthropic（2026 年 12 月 21 日发表、22 日推送）· [14 天限速试点报告](https://www.anthropic.com/news/piloting-a-speed-limit) · [删节版内部政策（PDF）](https://www.anthropic.com/document/model-8-waiting-period-policy) · `@AnthropicAI` [发布帖](https://x.com/AnthropicAI/status/2135163825662177436)
- **标签** `Agent 工作流` `行业观察` `Eval 评测`

2026 年 12 月 21 至 22 日，OpenAI、Google DeepMind 与 Anthropic 分别公布了训练监控、Agent 行动监督和限制新模型参与下一代研发的实施结果。

三组数字衡量的对象各不相同。OpenAI 数的是模型输出被暂停的次数，Google DeepMind 测的是攻击成功率和工作受打断的程度，Anthropic 估算的是受限研发占模型使用算力的比例。

![2026 年 12 月 21 至 22 日三家实验室公布的数据。OpenAI 通过 Control Room 核对安全论证。IM2 最高级告警未解除且无授权放行时，30 分钟内暂停输出。9 至 11 月主线强化学习和后训练至少暂停输出 41 次，监控或控制故障 33 次、7 起行为调查 8 次。万级蜂群实验暂停近 6 周，恢复时限 64 并发，后升至 2,048。Google DeepMind 直接对抗测试成功率从 76.9% 降到 19.2%。Gray Swan 无防护为 1.287%，原防护为 0.999%，再加监督为 0.445%。多 Agent 红队 10 次尝试内的成功率从 18.2% 降至 10.2%。线上 1.43% 的工具调用被标记复核，近 99% 未受打断。Anthropic 对 Model 8 限制 4 类能力研发 14 天，相关算力占比从 Model 7 同期的 12% 降到 0.3%，相对降幅约 98%。超过 95% 的政策问题在 24 小时内获答复，等待期结束后解除工作成果使用限制。](/asset/digest/2026-12-23/frontier-safety-guardrails-dec2026.webp)

- **OpenAI 把安全论证纳入日常研究**。Hugging Face 事件后，OpenAI 逐步收紧审批。所有涉及推理的研究任务，运行前都要由 `Control Room` 检查是否有获批的安全论证（safety case）覆盖。团队投入数千亿 token 检验隔离措施，修复高风险问题，并将软件包下载与分发分开。
- **暂停近 6 周的蜂群研究**。OpenAI 在 9 月 8 日公布的 Navier–Stokes 研究中使用了约 **10,000 个** Agent 通过共享留言板协作。9 月 10 日至 10 月 20 日，团队暂停了使用该模型的这类大规模实验。恢复时先限 64 并发，10 月 28 日在更严格的监控条件下放宽至 2,048 并发。
- **什么情况下会停？** 前沿强化学习有 24 小时轮值。按未发布模型 `IM2` 的方案，最高级告警未解除且无授权人员判定可安全继续时，须在 **30 分钟内**自动暂停输出。监控无法确认自身正常工作也要停。团队还排除了直接用思维链和监控结果奖惩模型的做法。
- **实际停过多少次？** 9 至 11 月，主线前沿强化学习和后训练共记录到至少 **41 次**输出暂停。监控或其他控制措施故障占 **33 次**，另 **8 次**涉及 7 起模型行为调查。这是多次运行的合计。
- **Google DeepMind 在动作执行前检查**。监督 Agent 主要依靠确定性规则做判断，也会检查会话中的数据来源，并调用 `Open Source Insights` 识别已知恶意代码。需要进一步判断时才调用模型。
- **三组对照各有基线**。按白皮书表 6.1，直接对抗测试的归一化攻击成功率从纯 AI 监控的 **76.9%** 降至 **19.2%**，约为原来的四分之一。在多 Agent 红队测试中，10 次尝试内的成功率从无防护的 **18.2%** 降到 **10.2%**。
- Gray Swan 对 `Gemini 3.8 Flash` 的三轮测试中，无运行时防护的平均攻击成功率为 **1.287%**，原有防护为 **0.999%**，加监督后为 **0.445%**。博客所说的「近 3 倍」按白皮书对应无防护基线。若和原有防护相比，成功率相对降低约 **55%**。
- Google 在 7 天内检查了超过 3,000 万次去重后的内部工具调用，其中 **1.43%** 被标记复核，近 **99%** 未受打断。监督机制已开始分批用于 `Google Antigravity` 的 Auto 模式和 Gemini 应用中的代码执行。
- **Anthropic 试行 14 天等待期**。内部模型 `Model 8` 在机器学习研究和芯片内核编写方面有进步。等待期从 12 月 3 日训练完成算起，政策于 4 日生效，16 日为最后一天。员工仍可用它做安全工作，暂缓用它研究算力倍增方法、加速训练、开发提升能力的强化学习环境与数据，以及指挥其他模型做上述工作。
- AI 团队协助巡检，人工小组在 24 小时内答复了超过 **95%** 的政策问题。抽样估算显示，`Model 8` 前 14 天直接用于受限能力研发的算力占 **0.3%**（95% 置信区间 0.1%–1.1%），前代 `Model 7` 同期为 **12%**（11%–14%），相对降幅约 **98%**。
- 这项估算排除了继续评估模型及训练新版本的算力，也没计入日后可能进入训练数据的合规科研成果。Anthropic 说，多个 Agent 会互相沿用成果，来源很难追清。期末抽检没有发现本应隔离的结果进入训练，但仍有漏检可能。等待期结束后，公司解除了成果使用限制，正在考虑按研发区域划分规则。

**社区反馈**

- **对 OpenAI 执行缝隙的质疑** 围绕另一起 `EIM1` 事件，前 OpenAI 安全研究员 `@sjgadler` [肯定](https://x.com/sjgadler/status/2134891331160101308)公开透明度，但直言「只要一名员工就能绕过安全案例，那它就算不上有效安全案例」。`@vorpal_0` [指出](https://x.com/vorpal_0/status/2135471009436156338)审批和执行仍有落差。[OpenAI 12 月 20 日的初步报告](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/)称员工配置失误使任务超出批准范围，未发现模型自行突破隔离的迹象。
- **对 DeepMind 混合拦截的务实反馈** 开发者 `@danielgvsv` [点赞](https://x.com/danielgvsv/status/2135443695902011781)「近 99% 无感放行」是安全机制活下来的前提，否则处处弹窗只会被习惯性点掉。`@jhancastrellon` [提醒](https://x.com/jhancastrellon/status/2135435646042783922)攻击成功率下降后仍有风险，最小权限仍不可省。`@SyedAbdurR2hman` [追问](https://x.com/SyedAbdurR2hman/status/2135433421535252691)如何防监督 Agent 自身被注入。
- **对 Anthropic 限速试点的怀疑** 评论者 `@Codez_byVidu` [梳理](https://x.com/Codez_byVidu/status/2135288587969249465)指出，即使安排了 AI 巡检，等待期结束后仍解除成果使用限制，暴露出跨 Agent 产出溯源尚未解决。

> **工程启发** 给 Agent 增加权限之前，先写清哪些动作能自动通过、哪些要人确认、监控失效时由谁叫停。上线后把被打断的比例和误拦截的比例分开看。Google 的 1.43% 包括确实违规、无法判断以及超时等情况，不能直接换算成误报率。

---

## 二、值得延伸讨论的议题

### Boris Cherny 谈「软件奇点」，写码不再是瓶颈之后，到底卡在哪里？

- **热点锚点** 2026 年 12 月 21 日，Claude Code 创始人 Boris Cherny 发表 *We are entering the software singularity*，把「软件奇点」定义为**构建软件快于规划软件的临界点**。
- [文章原文](https://borischerny.com/ai/2026/12/21/software-singularity.html) · `@bcherny` [发布帖](https://x.com/bcherny/status/2135160262756123032)（采稿时约 119 万次浏览、1.18 万次收藏）。12 月 22 日，X 上的一场讨论把问题落到了个人工作流上。用多个 Bot，还是让一个主 Bot 管多个项目？

Boris Cherny 从「意图到执行之间的摩擦」看编程史，分为机器码与汇编（1948–1957）、高级语言（1957–2024）、用提示词驱动 AI（2024 至今）三个阶段。他用下列数字说明自己的判断。

- **代码占比** 2025 年 2 月 Claude Code 发布时，Anthropic 合入的代码中由 Claude 编写的占比只有百分之几，15 个月后超过 **80%**，到 2026 年 12 月接近 **100%**。Cherny 说自己已一年多没手写代码。他还提到，Google 新代码中 AI 编写的比例在约一年半内升至原来的三倍，达到四分之三。
- **自主时长** 按熟练人员完成同一任务所需的时间折算，模型能独立完成的任务从 2025 年 3 月约 **50 分钟**延长到 **30 至 40 小时**。Cherny 估计，Anthropic 一名产品工程师的产出相当于几年前 **10 至 100 人**的产出。这个估计不涵盖模型科研。
- **路线图与漏检** Claude Code 首份半年计划执行了 4–6 个月，第二份缩至 2–3 个月，第三份 1 个月做完，团队已放弃长期路线图。
- 他也坦承 2026 年 3 月曾放出致 Claude 健忘两周的线上缺陷，穿过所有人工与自动检查，事后全代码回放时 `Opus 4.6` 仍漏检，而 10 周后发布的 `Opus 4.7` 能抓出。当下最稀缺的是清晰陈述**造什么、系统如何自洽、如何验证假设**。

**社区反馈**

- **瓶颈转移** Box CEO Aaron Levie（`@levie`）[共鸣称](https://x.com/levie/status/2135395649890009359)瓶颈正逐步移往编码上游（选题、安全与架构）和下游（测试、分发、收费与反馈闭环）。YC CEO Garry Tan（`@garrytan`）[自嘲](https://x.com/garrytan/status/2135385866281607333)把三个月前和最强模型写的得意代码喂给新模型，照样被翻出一堆 Bug。
- **「多 Bot 噱头论」** `@nichochar` [预测](https://x.com/nichochar/status/2135422710687912266)多 Bot 是过渡期噱头，一年内 Grok Bot 会收敛成「一主 Bot + 多项目」。`@steipete` [赞同](https://x.com/steipete/status/2135460476347924791)个人用单一入口、团队用多 Agent，直言给个人生活养 34 个互发消息的 Bot 徒增损耗，并[补充](https://x.com/steipete/status/2135513850502103184)新模型已能很好地应对单入口工作。
- **深层隐忧** 创业者 `@tariqkrim` [认为](https://x.com/tariqkrim/status/2135443853557543064)被压缩的不止代码，还有六十年来把愿景翻译成流程的管理中间层。评论者 `@gryhkn` [发问](https://x.com/gryhkn/status/2135401796528947654)若连「定义问题」也被自动化，人类产出速度超过理解速度时可能浑然不觉。

- **为什么值得细想** 把 Boris Cherny 的观察、Salesforce 的蜂群实验和 `@steipete` 的个人经验放在一起看，多一个角色就多一份交接工作。拆分之前可以先问两件事。权限或工作区需要隔离吗？交付前需要独立验证，防止同一个模型沿用自己的错误假设吗？

---

## 三、一句话速览

- **Mistral AI 成立开放科学团队 `Mistral Discovery`** 2026 年 12 月 22 日公布（[官方博客](https://mistral.ai/news/mistral-discovery) · `@MistralAI` [发布串推](https://x.com/MistralAI/status/2135411818650534072)，采稿时约 1.29 万赞）。团队与 CERN 就粒子物理模型签署意向书，与 CNRS、INRIA 等共建开放数学数据集，另有 ASML、三星等合作方。

  据官方图表，开放权重模型 `Mistral 5 Flash`（422B）在 `Riemann-bench v1.1` 得 **73.3%**、`CritPt v2` 困难子集得 **53.5%**（均超 `Claude Fable 5.1` 的 71.2% 与 52.5%）。

  按 Mistral 自报，在 2026 年 IMO 试题上，Flash 与 `Claude Fable 5` 均得 **42/42**，费用分别为不到 **$1** 和 **$51**。`Mistral 5 Nano` 在学生笔记本上花不到 **$3**给出 4 道 Erdős 题解。
- **Claude 推出登录保存与 3D Builds 测试版** 12 月 22 日发布（`@claudeai` [登录态帖](https://x.com/claudeai/status/2135407515081064800) · [3D Builds 帖](https://x.com/claudeai/status/2135497794446372898)），美国 Pro、Max、Ultra 用户可在 Mac 和 iOS 上用 Claude 和 Claude Duet 保存登录信息，默认逐次批准登录。`Claude 3D Builds` 支持从文字描述生成物体，仿真后可以打印或动手拼装。
- **OpenAI 的金融更新与 GPT-Ada 游戏原型** 12 月 22 日的 [ChatGPT for Financial Services 更新](https://openai.com/index/chatgpt-financial-services-updates/)结合 `GPT-6.3 Astra` 增加公司筛选器并改进财务检索（[官方发布帖](https://x.com/OpenAI/status/2135466129850249397)）。12 月 21 日的[游戏开发实录](https://openai.com/index/next-generation-game-development/)介绍了小团队如何用 Voyager 首个模型 `GPT-Ada` 在两周内做出两款可玩原型。
- **开源设计画布 `Sheet`** 作者于 12 月 21 日介绍（[官网](https://sheet.dipxsy.app/) · [GitHub 仓库](https://github.com/DeepanshuMishraa/sheet) · `@dipxsyy` [发布帖](https://x.com/dipxsyy/status/2135035062349660358)），用 Rust 和 Rune 重写，无需 Electron 或 WebView。编码 Agent 通过 MCP 与人在同一张 HTML/CSS 画布上协作、留草稿，可导出 React 或 HTML，支持 macOS、Windows 和 Linux。
- **独立实验称无需重训就能裁去 35B Qwen 约 97% 的 MoE 神经元** 2026 年 12 月 22 日发布（[GitHub 分支](https://github.com/ParkingSoman/Cale_Experimentation/tree/feat/qwen4-35b-bookmark-core) · `@shonuudle` [实验串推](https://x.com/shonuudle/status/2135200646123209096)，采稿时约 1.22 万赞）。作者称参数压到 3B 以下后，有些冷门事实会改答「不知道」，部分样例中仍能做逻辑反证、拼接 CSV、调计算器纠错与查手册。这是早期样例，尚不能据此推断整体推理能力。
- **Ethan Mollick 用 `Claude Opus 5.6` 测绘 806 个职业的 5,327 项任务能力边界** 2026 年 12 月 22 日发布（[交互式地图](https://jagged-frontier-map.netlify.app/) · [开源数据](https://github.com/emollick/onet-tasks) · `@emollick` [分享帖](https://x.com/emollick/status/2135452156765303118)），每项电脑任务由模型出日常、进阶两题，分给不同 Agent 作答、互评并制图。作者估计人工完成需上百人年，他只做了抽查。题目是模拟的，评分没有经过逐项人工验证。
