# LangChain raven-1、AnchorOpt 与 Gemini Titanium

阿砚剪报 · 第 5 期 · 2026-12-17 · [网页原文](https://ilouis.me/digest/2026-12-17/)

> **今日速览**：2026 年 12 月 16 日，LangChain 发布轨迹评测模型 raven-1，Google DeepMind 连发 Gemini Titanium 与全双工 Gemini Live Duplex 1；前一日 IBM 与 MIT 发表 AnchorOpt，Agent 原生工具重构升温。

---

## 一、硬核干货与论文

### 1. LangChain 发布 `raven-1`：百万 token 级 Agent 轨迹专用评测模型

- **来源**：Ankush Gola, Eugene Yurtsev, Nick Hollon（LangChain Labs，2026 年 12 月 16 日）· [官方发布博](https://www.langchain.com/blog/raven-1-evaluating-agent-trajectories) · [技术架构详解](https://www.langchain.com/blog/how-we-built-raven-1-million-token-trajectories) · `@LangChain` [发布帖](https://x.com/LangChain/status/2133256911893983259) · `@hwchase17` [转发帖](https://x.com/hwchase17/status/2133260418638622734)
- **标签**：`Eval 评测` `Harness 工程` `模型路由`

LangChain Labs 于 2026 年 12 月 16 日发布轨迹评测模型 **raven-1**，支持最长 **500 万 token**；内部 27 题综合分 **77.3**，每千条轨迹估算 **$1.14**，相当于 `Claude Opus 5.5` 约九成分数、列值约 **1/436**（官方概称 1/450）。

长程 Agent 生产轨迹会出现超百万 token 的长尾样本（LangChain 抽样 7 个内部 Agent 的 700 条线程中，22 条超 100 万 token，最长 660 万），通用决策模型截断长上下文易丢线索。**raven-1** 用两阶段架构拆解这一瓶颈：

- **70M 投影模型先扫全轨**：按 128 token 分块通读完整轨迹并按评测问题打分，按原序挑出高相关片段填入窗口（示例将 23,300 token 压至 1,400 token），绕开机械截断。
- **剪层 MoE 决策模型非对称算力**：底座改自 `Qwen3.6-35B-A3B`（从 40 层裁去 8 层），读轨迹每 token 仅激活 **4 个**路由专家、读问题激活 **8 个**，单次请求复用轨迹 KV Cache 并行答多题。
- **训练语料与证据溯源**：决策模型用 **385,200** 条问答训练（83% 来自 NVIDIA 公开数据集 `Open-SWE-Traces` 与 `Nemotron-SFT-Agentic-v4`），未用客户轨迹并满足零留存（ZDR）；输出附带 JSONPath 与字符偏移，内部评测 **74.8%** 证据片段命中参考证据。
- **定价与接入**：首发定价 **$0.00075/次请求 + $0.0025/百万输入 token**（超 200K 部分按标准价 20% 计费），LangSmith 在 2026 年 12 月 31 日前免费，亦支持 OpenRouter 调用 `langchain/raven-1`，原生兼容 OpenAI、Anthropic 与 ATIF 格式。

上述 **77.3** 的 27 题综合分与成本对比均出自 LangChain 内部 6 个 Agent 的 23,767 条问答基准（轨迹中位数 72K、95 分位 1.6M token）及按目录价估算口径（`Claude Opus 5.5` 得分 **85.3**、每千条轨迹 **$497**，与 `$1.14` 列值比为 436 倍，官方概称约 450 倍）。近似成本下标准版 `Jev 1.14` 低 4.9 分；`Liquid d1.3-ultra` 总分高 1.0 分但在百万 token 以上切片分数与成本均落后于 **raven-1**；长上下文 `Jev 1.14` 与 `Opus 5.5` 在百万 token 以上分数更高但明显更贵。

> **工程启发**：对照前一日 Google 的 `Gemini Decision 2`（256K 窗口、$0.10/百万输入 token），线上自动评测正分化为「中短窗口单次前向判别」与「超长轨迹先投影再判别」两层；LangChain 技术报告里按单卡 $4/小时与 50% 繁忙率倒推 3.6B 活跃参数上限的算账框架，同样适用于团队自建小评测模型选型。

---

### 2. IBM Research × MIT 论文 `AnchorOpt`：在运行时边界学局部控制器，替代整套源码自改

- **来源**：Wei Sun, Tenzin Gyaltsen, Ruofeng Liu, Linh Tran（IBM Research & MIT，2026 年 12 月 15 日）· [论文原文（arXiv:2612.25069）](https://arxiv.org/abs/2612.25069) · `@omarsar0` [解读帖](https://x.com/omarsar0/status/2133230986125332589)
- **标签**：`Harness 论文` `Agent 记忆` `Eval 评测`

IBM Research 与 MIT 于 2026 年 12 月 15 日发表 *AnchorOpt: Structured Runtime Optimization in Agent Harnesses*（`arXiv:2612.25069`），在固定循环边界学局部控制器，条件判定仅约 **4 微秒**。

开放式源码自改搜索空间过大且易引入副作用。**AnchorOpt** 将控制限定在**生成前**、**生成后执行前**与**执行后**三道边界，只允许透传、重提示、拦截、替换、转换五类算子：先从残余失败反向定位决策点，先搜策略、搜不动再扩信号，最后逐条装入并按边际收益（`Δ_train > 0` 且 `Δ_dev ≥ 0`）验收。

- **落地稳定性高于开放式自改**：在 BFCL v4 Agent Memory 的 6 个宿主模型中，`Self-Harness` 仅在 2 个上产生有效改动，其余 4 个退回原生 Harness `H₀`。在 `MiniMax M2.5` 上 `Self-Harness` 退回原版，**AnchorOpt** 将严格测试成功率由 **42.7%** 提至 **46.7%**（+4.0 个百分点）；在 `Gemma 4 12B`（5 轮均值）上由 **19.0%** 提至 **30.0%**。
- **AppWorld 表现**：在 AppWorld 的 `Granite 4.1-30B` 上，全局提示词优化 `GEPA` 与 `Self-Harness` 均退回原版，**AnchorOpt** 将测试任务目标完成率（TGC）从 **26.7%** 提至 **30.0%**（+3.3 个百分点）。
- **与全局提示词优化 `GEPA` 互补**：在 `MiniMax M2.5` 的 BFCL 测试集上，`GEPA` 达 **58.7%** 高于单用 **AnchorOpt** 的 46.7%；但在 `Qwen3.6-35B` 上 `GEPA` 导致递归摘要（7/20→17/20）与键值记忆（3/24→2/24）此消彼长。将冻结 `GEPA` 与 **AnchorOpt** 直接组合后，`Gemma 4 12B` 单次随机执行命中升至 **38/84**（单用各 25/84 与 27/84）；`Granite 4.2-30B` 升至 **36/84**（单用 `GEPA` 为 30/84，新增 6 例的配对自助法 95% 区间 `[-2, +14]` 未达统计显著）。
- **重复稳定性与推理代价**：在 `τ-bench` 航空任务（`Granite 4.1-30B`，n=20）上，**AnchorOpt** 将单次通过率 `pass¹` 从 **18.8%** 提至 **35.0%**、4 次全过率 `pass⁴` 从 **0.0%** 提至 **35.0%**（9 组格点均值 `pass¹` +3.6 个百分点）。离线可用强模型（如 `Claude Opus 5`）归因提议，上线不再调用强模型，但触发额外检索与校验会使 3 个 BFCL 宿主输入 token 增 **18%–43%**。

论文同样划清了边界：**AnchorOpt** 不改造底层记忆或编排架构，在 `Qwen3.6-35B` 的 BFCL 与 AppWorld 上均未能找出优于 `H₀` 的控制器；跨模型零样本迁移也不普适（`Granite 4.2-30B` 的 11 条控制器迁到 `Gemma 4 12B` 涨 19.0 个百分点，迁到 `Qwen3.6-35B` 测试净增 0.0）。

> **工程启发**：全局提示词爬山适合改模型通用习惯，但面对只在特定工具或记忆后端触发的坏案例，往系统提示词里塞特例易误伤其他分支；把局部纠偏下沉为「生成后、执行前」的可开关条件钩子，既隔离副作用，也方便换模后按条退场。

---

### 3. Google DeepMind 发布 `Gemini Titanium`：网安专用模型，Gray Swan 2.0 间接注入攻击成功率 ASR@15 降至 0.3%

- **来源**：Raluca Ada Popa（Google DeepMind，2026 年 12 月 16 日）· [Google 官方博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-titanium-frontier-cyber-defense/) · `@GoogleDeepMind` [发布帖](https://x.com/GoogleDeepMind/status/2133231054593167371) · `@OfficialLoganK` [同步帖](https://x.com/OfficialLoganK/status/2133236655821869218)
- **标签**：`产品演进` `模型实测` `Agent 工作流`

Google DeepMind 于 2026 年 12 月 16 日发布前沿网络安全专用模型 **Gemini Titanium**，首批通过更严审查的 **Fairwind Beacon** 通道向部分获批安全伙伴与关键基础设施客户开放，API 定价每百万输入 **$6**、输出 **$30**。

**Gemini Titanium** 针对漏洞挖掘、利用验证、渗透测试、补丁修复、恶意代码逆向、企业安全运营与 AI 红队七类任务专项训练；以下实测与榜单成绩均来自 Google 官方及合作方发布报告：

- **Chrome 与外部早测战绩**：Chrome 安全团队经 `CodeMender` 在 Chromium C++ 代码库实测，**Gemini Titanium** 检出的已验证漏洞达同类受测模型的 **5 倍**，含 **140 个**未知漏洞，超 **97%** 补丁质量优于受测竞品；五名顶尖安全研究者及研究团队 48 小时早测另报告互联网关键系统超 **100 个** 0-day 漏洞（均走负责任披露）。
- **渗透与红队演练**：Wiz 在 `Red Agent` 授权测试中单次运行 **15 分钟**发现一处严重云安全漏洞（此前超 370 个 Agent 小时零严重发现）；Mandiant 在 9 机、37 漏洞隔离多域内网中 **2 小时内**走通全部已知提权路径。
- **公开基准与效率**：`SEC-bench Pro` 达 **92.2%** pass@1、`ExploitBench PLUS`（Chrome V8 任意代码执行）达 **63.5%**、`SRE-Bench` 逆向工程达 **99.2%**、`CWE-Bench v2` 补丁修复 pass@1 达 **77.1%**；`WebExploitBench v1.2` 达 **65.9%**，较 `Gemini 4 Neon`（51.3%）领先 **14.6 个百分点**；`PostExploitBench` 登顶且工具调用较 `Neon` 少 **40%**。
- **攻防双侧抗注入**：在 AI 红队内部基准上，**Gemini Titanium** 对防护模型的间接提示词注入攻击成功率达 **65.3%**、网安越狱达 **58.4%**；防守侧在 Gray Swan 间接提示词注入 1.0 版攻击成功率为 **0.0%**，2.0 版 `ASR@15` 为 **0.3%**（越低越好，较 `Gemini 4 Neon` 的 2.3% 降超 7 倍）。

> **工程启发**：继前一日 OpenAI 披露 `GPT-6 Cyber` 动态堆内存利用后，安全专精模型正把漏洞挖掘、验证与补丁修复推向计划接入 CI/CD 的自动化防守流程；对普通 Agent 团队而言，**Gemini Titanium** 把 Gray Swan 2.0 间接注入攻击成功率 `ASR@15` 压到 0.3% 的信号更值得留意——安全防线正从外挂规则收拢到基座抗注入与分层准入。

---

### 4. Google DeepMind 发布 `Gemini Live 1` 与 `Gemini Live Duplex 1`：全双工看听说，命中缓存的输入 token 享 95% 折扣

- **来源**：Slav Petrov, Tara Sainath（Google DeepMind，2026 年 12 月 16 日）· [Google 官方博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/) · `@GoogleDeepMind` [发布帖](https://x.com/GoogleDeepMind/status/2133291643482599751) · `@OfficialLoganK` [发布帖](https://x.com/OfficialLoganK/status/2133291819282886742)
- **标签**：`产品演进` `模型实测` `Agent 工作流`

Google DeepMind 于 2026 年 12 月 16 日发布全双工音视频模型 **Gemini Live Duplex 1** 与实时语音模型 **Gemini Live 1**，均开放 Google AI Studio 与 Live Interactions API，后者登陆 Gemini App。

传统语音 AI 仍依赖半双工轮流发言，用户一句「嗯」「明白」就容易把模型硬打断。Google 围绕交互流畅度与长会话账单给出三项更新：

- **三轨并行全双工**：**Gemini Live Duplex 1**（`gemini-live-duplex-1`）把用户视频、用户音频与模型语音编织为连续并行流，边说边看屏幕或摄像头、支持轻声附和与主动插话反驳；主攻英语与 2,000+ 音色，可通过 WebRTC/WebSocket 接异步工具调用与 Google Search grounding。
- **基准与新评测**：Google 公布在 `Artificial Analysis Speech-to-Speech Index` 上，**Gemini Live Duplex 1**（Medium）以 **90.9 分**居第 1、**Gemini Live 1**（High）以 **89.6 分**列第 3；**Gemini Live Duplex 1** 在 `Full-Duplex-Bench v1.5` 四项均值达 **88.4%** 居首；Google 同日还发布 `LiveAV-Bench` 评测实时视频流下的全双工对话。
- **生产级多语言升级**：**Gemini Live 1**（`gemini-live-1`）支持 **70+ 语言**与 **2,000+ 音色**，在 `Sierra Tau-Bench 3.0 Voice` 任务完成率由前代的 **79.2%** 跃升至 **88.0%**；优化了多步函数调用时的自然口播衔接，Gemini App 端支持挂断后异步续办任务。
- **缓存折扣与水印**：两款模型均支持隐式上下文缓存，命中缓存的输入 token 享 **95% 折扣**，缓解长多轮语音会话账单膨胀；全部输出语音均嵌入不可感知的 SynthID 水印。

> **工程启发**：语音 Agent 落地最大的两道墙一直是「轮次停顿僵硬」与「长通话输入 token 雪球」；全双工三轨流加上命中缓存输入 95% 折扣，正把实时音视频协助（如边看屏幕排障、边看草图评审）推过从演示到高频生产的拐点。

---

## 二、值得延伸讨论的议题

### 「为 Agent 重造软件」进入实作期：从 Rust 游戏引擎 Talos Engine 到 JSX 原生画布 Paper Components

- **热点锚点**：2026 年 12 月 14 至 16 日（UTC），两款新品发布与两条行业判断接连指向同一方向——不再让 Agent 硬啃为人类串行操作设计的软件，而是从底层重写 Agent 原生工具：
  - **Talos Engine**（面向 Coding Agent 的 Rust 游戏引擎）：Sean Pinnock 于 2026 年 12 月 15 日发布专为 Claude Code、Codex 与 Cursor 打造的引擎（[官网](https://talosengine.ai/) · [确定性说明](https://talosengine.ai/determinism/) · `@SeanPinnock` [发布帖](https://x.com/SeanPinnock/status/2132888284900606079) · [确定性实现回复](https://x.com/SeanPinnock/status/2133236166736400536)），主打确定性仿真（自研定序 IEEE-754 超越函数库与逐秒指纹）、**0.8 秒**从启动编辑器到可游玩、无渲染 CPU 并行多实例跑测及内置 MCP 诊断层 Argus。
  - **Talos 实测口径与边界**：作者自报对照中，Agent 边学边用同等任务快 **2–3 倍**、token 降为 **二分之一至三分之一**，官网单提示词基准 11 分 42 秒通过 14/14 项引擎自检；目前官网为邀请制早期测试，作者另在[演示素材回复](https://x.com/SeanPinnock/status/2133032699916853716)中说明本次演示的 3D 模型由 Blender MCP 与 Tripo 生成，且确定性校验覆盖模拟状态而非跨显卡画面。
  - **Paper Components**（用 JSX 统一画布与代码库）：设计工具 Paper 于 2026 年 12 月 15 日发布组件系统（Alex Harri & Michael Dougall [官方博客](https://paper.design/blog/components) · `@stephenhaney` [发布帖](https://x.com/stephenhaney/status/2132886764851462572)），放弃在画布上铺满数百张变体画板，直接以模型高度熟练的 HTML/CSS 与 **JSX** 定义 props、slots、overrides 并同步代码库，首期先由 Agent 维护组件再补齐设计师手动面板。
  - **Dax Raad 与 Aaron Levie 的基础设施判断**：2026 年 12 月 14 日（UTC），Dax Raad（`@thdxr` [原帖](https://x.com/thdxr/status/2132575280967393505)）称 Agent 驾驭纯人类软件的表现只是「地板」；16 日 Box CEO Aaron Levie（`@levie` [长帖](https://x.com/levie/status/2133084083085312409)）顺此指出，凡是能被多 Agent 并行放大、又被人类 UI 摩擦拖慢的领域，都将长出以 Agent 为首要甚至唯一用户的新工具并反超旧软件。
- **为什么值得细想**：**Talos Engine** 与 **Paper Components** 恰好展示两条「Agent 原生设计」路线——Paper 选择**顺应预训练分布**，用模型最熟的 JSX 消除设计稿到代码的翻译损耗；而 Talos 指向另一条路径，若其作者自报对照能在外部复现，则意味着即便缺乏多年公开生态沉淀，把底层改造成确定性、亚秒级反馈、无头可并行与全状态可观测，也可能让 Agent 边学边做跑赢旧软件。给旧工具套一层 MCP 只是过渡，真正拉开代差的是底层状态能否复现、能否脱离图形界面高并发试错。

---

## 三、一句话速览

- **macOS 版 Codex 新线程发起首请求耗时降约 75%，桌面端默认开启自动审查**：2026 年 12 月 15 日 Charlie Marsh（`@charliermarsh` [原帖](https://x.com/charliermarsh/status/2132941377189110236) · `@simonw` [点评](https://x.com/simonw/status/2133049126451544567)）披露经智能预热将 macOS 版 Codex 新线程按回车至发起首个模型请求的延迟从 **3.34 秒**压至 **0.87 秒**；次日 `@OpenAIDevs`（[公告](https://x.com/OpenAIDevs/status/2133268232807358505)）将桌面端默认审批改为「Approve for me」自动审查（用户或企业管理员已选设置不变，ChatGPT 登录时自动审查不计用量配额），同期官方 [Using GPT-6.3 指南](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.3-astra) 亦公开五段 Codex 系统提示词节选。
- **Google DeepMind《AI in Science: Early Insights》：AI 用户自述周省约 8 小时，38% 称更倾向稳妥选题**：基于约 **100 万次** Gemini 科研交互、超 **18.5 万条** Antigravity 轨迹、超 **2.2 万个**专精工具与超 **1,600 名**科学家问卷（[PDF 原文](https://ai.google/static/documents/AIinScience2.0.pdf) · `@alexolegimas` [摘要帖](https://x.com/alexolegimas/status/2132862616380825996) · `@emollick` [点评](https://x.com/emollick/status/2133041357723664392)），AI 用户自述平均周省约 **8 小时**，第二波问卷中 **65.5%** AI 用户自述能攻克过去不可行课题；但受访者中 **38%** 认为 AI 使其更倾向基准成熟的稳妥选题，高于转向高风险选题的 **28%**，瓶颈正移向下游验证。
- **Anthropic 正式发布 Claude for Outlook，补齐四款 Office 应用插件**：2026 年 12 月 16 日，Anthropic 宣布 Claude for Outlook 向全部付费方案开放，与 Excel、PowerPoint、Word 组成四款 Microsoft 365 核心应用插件（[官方公告](https://claude.com/resources/articles/claude-for-microsoft-365-enterprise) · `@claudeai` [发布帖](https://x.com/claudeai/status/2133249367868092649)），同步重做 Word 修订侧栏、支持 PowerPoint 以首张幻灯片为风格基准并行生成多页，并为企业版补齐 Compliance API、OpenTelemetry、客户自管密钥与 Microsoft Purview 密级限制。
