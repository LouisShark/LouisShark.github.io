# RSIBench 自改 Harness、存算分离沙箱与 t3os 开源

阿砚剪报 · 第 15 期 · 2026-12-27 · [网页原文](https://ilouis.me/digest/2026-12-27/)

> **今日速览** 2026 年 12 月 24 日，UBC 与滑铁卢大学等发布 `RSIBench`，7 款模型自改 Pi Harness 后留出集总分均提高，但有的分项反而退步。25–26 日，存算分离沙箱、308 MB 本地防泄密模型 `Lacuna`、`t3os` 与限流 Agent 并发成焦点。

![2026 年 12 月 27 日阿砚剪报页头图，冬日破晓柔光穿过半透明雪花白玻璃翼片与极简哑白建筑几何平面，在平静浅水面上投出淡冰蓝、珍珠白与微铜色折光](/asset/digest/2026-12-27/header.webp)

*文中 X 帖子的日期按世界协调时（UTC）计算，互动量为采稿时的约数。*

---

## 一、硬核论文与工程实测

### 1. RSIBench：固定权重让 Agent 递归自改 Pi Harness，7 款模型总分均提高，单改 Prompt 却有升有降

- **来源** Yuxuan Zhang（`@ReacherZhang`）、Kelsey R. Allen、Wenhu Chen 等（University of British Columbia / University of Waterloo / CMU / UC Berkeley / Google 等，2026 年 12 月 24 日提交）· 论文 *RSIBench: Can AI Agents Improve Their Own Harnesses?*（[`arXiv:2612.41450`](https://arxiv.org/abs/2612.41450)）· [项目官网 `rsigym.org`](https://rsigym.org/) · [开源仓库 `AgentExams/RSIBench`](https://github.com/AgentExams/RSIBench) · 一作[发布帖](https://x.com/ReacherZhang/status/2136772731295457510) · Elvis（`@omarsar0`）[解读帖](https://x.com/omarsar0/status/2136867140527657015)
- **标签** `Harness 论文` `Agent 工作流` `Eval 评测`

2026 年 12 月 24 日，UBC、滑铁卢大学与 Google 等提交 *RSIBench: Can AI Agents Improve Their Own Harnesses?*（`arXiv:2612.41450`）：固定模型权重，让 7 款模型各自修改 `Pi` Harness。5 轮后，7 款模型在 50 道留出题上的总分均有提高，平均提高 3.75 个百分点（pp）。

每款模型在每个领域各做一次搜索，再按留出题量加权。

其中 **`Claude Opus 5`** 升幅最高（**+8.33 个百分点**），7 款模型平均涨幅的 95% Bootstrap 区间为 `+1.93` 至 `+5.80 pp`；而 **`GPT-5.5`** 总计变化为 **+0.55 pp**，科学任务留出集的变化却是 **-8.33 pp**。

**训练题和留出题各占一半。** `RSIBench` 按「训练 / 留出」划分，从 `Terminal-Bench 2.1`（15/15 题）、`EdgeBench`（15/15 题）、`DeepSWE`（8/8 题，训练与测试代码仓完全隔离）与 `ScienceAgentBench`（12/12 题）抽取 100 道带原生验证器的任务，均分为 50 道训练集与 50 道留出集。

每轮中，模型阅读训练集执行轨迹，自由修改 `Pi` 的 6 项共享资源（Prompt、Rules、Skills、Hooks 等）或 12 个源码模块（Agent Loop、Coding Session、Tool Runtime 等）。

只有当修订版提高训练均分、至少改善 2 道题且未在已解题目上严重回归时才被保留，并**由改好的新 Harness 自己提出下一轮修改**。最终 140 轮中共采纳 32 次修订（22.9%），其中 11 次直接建立在先前修订之上。

![RSIBench（arXiv:2612.41450）5 轮留出测试成绩与 Terminal 单模块消融对照：7 款模型留出集均获正提升，Claude Opus 5 +8.33 pp（终分 44.75%，$294.30/题）、Kimi K3 +7.05 pp（28.29%，$57.74/题）、GLM-5.3 +3.44 pp（$146.77/题）、DeepSeek V4 Pro +2.67 pp（$26.71/题）、Claude Opus 4.8 +2.44 pp（$154.12/题）、GPT-5.6-Sol +1.78 pp（$61.82/题）、GPT-5.5 +0.55 pp（科学域 -8.33 pp，$103.72/题）；单模块消融中 Prompt 令 Opus 5 +15.56 pp 却令 DeepSeek V4 Pro -4.44 pp，Skills+Loader 令 GLM-5.3 +13.33 pp 却令其余三家各 -2.22 pp；30 轮长跑后 26 轮 0 修订被采纳](/asset/digest/2026-12-27/rsibench-results.webp)

**哪些改动在没见过的题目上也有用？**

- **在这批样本中，起点高低和涨幅没有明显相关性。** 跨 28 组模型-领域运行，初始留出分数与 RSI 提升的 Spearman 秩相关仅 `ρ = -0.018`（`p = 0.929`）。`Claude Opus 5` 是唯一在四个领域全部提分的模型（终分 **44.75%**，+8.33 pp），按每道留出题分摊的搜索和评估费用（含估算）为 **$294.30**。

  **`Kimi K3`** 以 **$57.74/题**拿到全场第二高升幅（**+7.05 pp**，终分 28.29%）；**`DeepSeek V4 Pro`** 成本最低（**$26.71/题**），总升幅 **+2.67 pp** 全部来自终端域（+8.89 pp）。
- **这次只改执行流程的几组提分更稳定。** 按获采纳的改动分组，只改执行控制模块（`Agent Loop`、`Coding Session`、`Tool Runtime`）的 9 组在留出集 **全部提分**，平均提高 **8.14 pp**。这项分组比较没有随机分配修改目标，不能直接推断因果。

  其中 `Claude Opus 5` 在 SWE 第 3 轮修改 `agent-session.ts`，在无人值守模式、工具调用成功、没有排队消息、运行已满 10 分钟且不足 40 分钟等条件下，正常停止后会重新打开会话，要求逐条复核原始需求。19/24 次留出运行触发该复查，把 SWE 留出分从 **66.67%** 推到 **79.17%**（**+12.50 pp**）。

  另有 6 组只改 `Prompt` 或 `Prompt Loader` 的运行，其中 4 组提分，6 组平均变化为 **+1.87 pp**。

  例如 `GPT-5.5` 在科学域第 4 轮加入一条开放式指令，要求模型检查预测的含义。在留出题 `sab_41` 上，模型只核对了 55 行、存在标签列且标签合法就宣布通过。训练集通过次数从 4/36 涨到 6/36，留出集却从 4/36 降到 1/36（**-8.33 pp**）。
- **没有「放之四海而皆准」的通用 Harness 开关。** 在 Terminal 单模块消融中，同样只允许改 `Prompt`，`Claude Opus 5` 的变化为 **+15.56 pp**，`DeepSeek V4 Pro` 却是 **-4.44 pp**。

  只改 `Skills + Skill Loader`，`GLM-5.3` 涨 **+13.33 pp**，其余三款模型的变化均为 **-2.22 pp**。

  7 款模型在 Terminal 自由搜索中一次也没改过的 `Observation` 模块，定向开放后却成了 `DeepSeek V4 Pro` 并列最高提分点（**+6.67 pp**）与 `Opus 5` 第二高提分点（**+4.44 pp**）。
- **跑更多轮并不能自动带来持续进化。** 论文将 Terminal 域拉长到 **30 轮**（`GPT-5.6-Sol` 耗资 **$937**、`Claude Opus 5` 耗资 **$1,319**），两次实验从第 5 至第 30 轮，连续 **26 轮没有任何一次修订通过验收**。

  以 `GPT-5.6-Sol` 为例，第 4 轮缓存的高训练分（36/45）成了后续门槛，后 26 轮中 9 次倒在初筛，其余 **17 个**进入全量评测的候选方案无一通过，其中 **12 次**以「已解任务严重回归」作为首要拒绝原因。

> 旁注 · 与静态生产 Harness 及后训练成本的对照
>
> 在 `GPT-5.6-Sol` 上，5 轮演化后的 `Pi`（总分 33.17%）在终端与科学域微超冻结版 `Codex`、SWE 打平，但因环境学习域落后，四域加权仍略低 `Codex`（34.12%）0.95 个百分点。论文提醒，差距在单次评估的波动范围内。
>
> 按论文 §4.6 估算，`GPT-5.6-Sol` 在终端与 SWE 跑 5 轮自改共花 **$1,369**，与假设 300B 活跃参数下 1 个 epoch 权重微调的纯算力费（**$1,401**）接近，但若算上用冻结 `Codex` 合成全量训练轨迹的代理费用（约 **$10,993**），Harness 搜索便宜近一个数量级。

**社区反馈**

- **用一套 Harness 跑完所有题，分数会变吗？** `@yukij_third`（[原帖](https://x.com/yukij_third/status/2136886735783043396)）按题量重新加权论文图 4 的跨领域矩阵，指出 `Opus 5` 的 `+8.33 pp` 来自四个领域各自演化的 4 份定制 `Pi`。

  如果只挑「环境学习域」演化出的单套 Harness 按同样的 50 道留出题重算，总分为 **50.7%**（高于分域版的 44.75%），而「终端域」那套跨全量只有 **32.4%**（低于初始基线 36.4%）。这是用同一组测试结果事后重算的，不能据此选定通用版本。
- **追问交叉控制实验与样本量边界。** `@jeffbruchado`（[原帖](https://x.com/jeffbruchado/status/2136868019620213190)）建议把 `GPT-5.5` 放进 `Opus 5` 写出的最终 Harness 里跑一遍，才能分清它是不擅长「改 Harness」还是不擅长「用 Harness」。

  `@shipwithjay`（[原帖](https://x.com/shipwithjay/status/2136871246130217088)）提醒科学留出集总共只有 12 道题。按论文每题重复 3 次，共 36 次运行。少通过 3 次相当于少做对一整题的分值，实际少掉的通过次数分布在两题上。论文 §6 说明主表只给出单次搜索的点估计。
- **本地推理的成本账。** `@RubenTorney`（[原帖](https://x.com/RubenTorney/status/2136942043377107131)）指出，自动改 Harness 本质上是在提示词、工具和评测集上的高频搜索，走按量计费的云端 API 很快会面临高成本与限流，他看重本地双 GPU 不按 Token 付费的优势。

> **工程启发** 可以先试能检查结果的改动，比如在正常结束前留一次复查机会。把「检查是否正确」拆成能执行的步骤，同时给复查留出时间上限。
>
> 只开放 Prompt 让不同模型各自改写，Opus 5 提高 15.56 pp，DeepSeek V4 Pro 下降 4.44 pp。换模型要重新验证。训练题负责筛选，另留一批过程中始终不用的题，检验改动能否推广。

---

### 2. Max Xu 谈存算分离的 Agent 沙箱，读文件还需要唤醒虚拟机吗？

- **来源** Max Xu（`@maxxu33`，2026 年 12 月 26 日发布）· X 长文[《我视野里的下一代存算分离 Agent Sandbox Infra》](https://x.com/maxxu33/status/2136766146883752244)（约 7.6 万浏览、714 赞、1,252 收藏）· 引证一手文档：[Modal Sandbox Bursting](https://modal.com/blog/sandbox-bursting) · [Modal VM Sandbox Filesystem](https://modal.com/blog/vm-sandbox-filesystem) · [Cloudflare Computer 性能实测](https://github.com/cloudflare/computer/blob/main/docs/19_performance.md) · [E2B Auto-Resume 文档](https://docs.e2b.dev/sandbox/auto-resume) · [Pi Durable](https://pi.dev/durable) · 上交 IPADS 论文 [*DeltaBox*](https://arxiv.org/html/2605.22781v3)
- **标签** `Agent 工作流` `行业观察`

2026 年 12 月 26 日，一线 Agent Sandbox 工程师 Max Xu（`@maxxu33`）发表长文，主张通用 Agent 沙箱走向**存算分离**：将文件系统独立为常驻 **Always-On Workspace**，将完整 Linux 还原为按调用动态附着、可切换 CPU/GPU 的 **Compute**。

**沙箱在等模型回复时，还需要占用整台机器吗？** 核对文章引用的 Modal 2026 年 11 月官方博客，典型 Agent Sandbox 在生命周期内有**超过一半时间 CPU 利用率低于峰值的 6%**，大量时刻都在空等模型思考或用户确认。

E2B 文档说明，开启自动恢复后，在暂停的沙箱上调一次 `sandbox.files.read()` 就会唤醒虚拟机，重新开始计算超时时间。

Max Xu 还举了 `Pi Durable` 的例子。应用层 JSON 文档可以[配置成从分叉点的历史状态开始](https://github.com/earendil-works/pi/tree/main/packages/durable)，外部工作目录里的 `plan.md` 却未必跟着回退。于是对话回到了昨天，读到的可能仍是今天修改过的文件。

![存算分离 Agent Sandbox 架构与底层文件协议实测：Modal 典型沙箱超半数生命周期 CPU 用量低于峰值的 6%，E2B 开启自动恢复后读文件能唤醒虚拟机。Max Xu 设想的存算分离方案（Always-On Workspace 搭配按需附着 2 vCPU 预处理与 GPU 渲染）；底座实测中 Cloudflare Computer npm install 走 computerd FUSE 耗时 124.7 秒对比本地 ext4 63.9 秒，约 1.95 倍，Modal VM bun install 在 virtio-fs、ImageFS 和 ImageFS-blk 上分别为 12.5、3.1 和 1.07 秒，Linux 仓库热缓存 ripgrep 依次为 6.03、3.77 和 0.18 秒](/asset/digest/2026-12-27/sandbox-decoupling.webp)

**分开存储和计算，代价落在哪里？**

- **为什么谨慎看待 `just-bash` 与 `Mirage`**：Vercel 的 `just-bash` 用 TypeScript 在进程内模拟 Bash，但既缺完整 VM 隔离，又容易在「模拟壳 + 真 VM」双栈间埋下静默语义差异（例如 `just-bash` 的 `rg` 默认开启 smart-case，而原生 `ripgrep` 默认区分大小写，两边不报错但返回不同结果）。

  Max Xu 认为，Strukto 的 `Mirage` 靠扫描命令行和脚本依赖来猜某一步该路由给哪台 GPU 机器，代码一旦拆模块或动态导入就易误判，算力规格更适合由上层 Harness 显式声明。
- **安装依赖要多等多久？** Cloudflare 在 standard-2 实例上为 `cloudflare/sandbox-sdk`（854 个包、36,675 个文件）运行完整的 `npm install`。走 `computerd` FUSE 耗时 **124.7 秒**，约为本地 `ext4`（**63.9 秒**）的 1.95 倍。

  这组数据不含向 Durable Object 回传文件的时间。另有用户在 [issue #179](https://github.com/cloudflare/computer/issues/179) 报告，自己在 standard-1 实例上运行 `bun install` 超时，约 3 分钟后命令才返回。他推测延迟来自部分文件的回传。

  Modal 团队在 2026 年 10 月 16 日披露的 VM Sandbox 文件系统实测中也踩过同类坑：经 `virtio-fs` 透传宿主机目录，单次 `chown` 要跨 VM 边界往返 3 次，递归 `chown` 从 **4 秒**飙到 **1 分钟以上**。

  对比 `virtio-fs`、普通 `ImageFS` 和基于块设备的 `ImageFS-blk`，`bun install` 分别耗时 **12.5 秒**、3.1 秒和 **1.07 秒**（降到原来的约 1/12）。Linux 仓库热缓存下的 `ripgrep` 分别耗时 **6.03 秒**、3.77 秒和 **0.18 秒**。
- **走块设备路线绕不开的三大工程难题**：一是暂停期间若外部 API 改了工作区文件（`W@v1 → W@v2`），直接恢复带旧内存快照的进程会导致内存与磁盘失配甚至退出时覆盖新文件。借鉴上交 IPADS 的 `DeltaBox`，Max Xu 建议把两种操作分开。`resume(A)` 明确在隔离分支恢复旧内存配 `W@v1`，要基于 `W@v2` 续跑则发起新 `attach`。

  二是高频 CoW 快照叠出长链与死块（参考 [`GlideFS`](https://github.com/beyondoss/glidefs) 的扁平 `VolumeManifest` 与按 128 MiB chunk 合并回收）；三是无 VM 时在用户态离线写入块设备极易破坏元数据（提及早期项目 [`Bowl`](https://bowl.dev/) 尝试通过 `vhost-user-blk` 加离线卷读写打通双态路径）。

**社区反馈**

- **文件系统的实现也会影响结果。** `@bojie_li`（[原帖](https://x.com/bojie_li/status/2136835949544009752)，65 赞、66 收藏）给出相反实测数据：充分优化的 `virtio-fs` 相比 `virtio-blk` + `ext4`，单次文件系统调用仅增加约 **8 微秒**，约 4 千个文件的 `npm install` 从 **805 ms** 增至 **834 ms**。

  串行处理约 6 千个文件时，`chown -R` 从 **14 ms** 升至 **77 ms**（约 5.5 倍）。他认为，在多数 Agent 任务里这类操作占比不大。

  他进一步指出，把临时中间文件（如爆盘的 worktree）和长期计划/产物混为一谈会带来严峻的垃圾回收难题，不如把默认工作目录做成会话级销毁的本地 `ext4`，而长期持久化目录走 `virtio-fs`。
- **Linux EROFS 维护者提出「模板 + 分层增量包」思路。** `@hsiangkao`（高翔，[帖一](https://x.com/hsiangkao/status/2136906147080917502)、[帖二](https://x.com/hsiangkao/status/2136919124437528941)）认为在 VM 沙箱里块设备只是与内存、CPU 并列的状态之一，强行把全部状态归结为块设备并不划算，按「基础模板 + dirty 分层增量包」（如 EROFS multi-blob）做一致性快照更清晰；Max Xu 回复认可这一视角并表示将研究增量分层打包（[原帖](https://x.com/maxxu33/status/2136916498644164850)）。
- **中小规模与多模态管线的实战补充。** `@ZinkLu2`（[原帖](https://x.com/ZinkLu2/status/2136833430478545122)）分享了务实折中方案：使用支持预热池的 K8s `kubernetes-sigs/agent-sandbox` 组件，配合 EFS CSI，将同一路径同时挂载进 Agent Pod 与沙箱 Pod，无需自研存储底座就能实现「Sandbox as Tool」。

  `@anbulang`（[原帖](https://x.com/anbulang/status/2136778247803486413)）以 1,239 帧 Blender 5.3 视频流水线为例强调，存算分离后跨节点只传文件路径能省大量上下文，但必须在存储交接处加确定性脚本门禁防止脏文件流向下游。

> **工程启发** 先区分两类文件。计划和成品要能回看历史，长久保存。临时依赖、缓存和可重建的工作目录可以随会话释放。再用自己的安装、搜索和渲染任务对比不同方案，同时记录唤醒次数、执行时间和同步时间。若 GPU 正在持续渲染，单独挪走文件读取也省不下这段 GPU 时间。

---

### 3. Lacuna 开源 308 MB 本地 CPU 模型：Apple Silicon 预热后约 6–15 ms 扫描一次

- **来源** Leverage 团队（`@eimen0` / `@dustindeus` / `@leveragecpu`，2026 年 12 月 25 日发布，Apache-2.0）· [GitHub 仓库 `leverage-computer/lacuna`](https://github.com/leverage-computer/lacuna) · [Hugging Face 开源权重与模型卡](https://huggingface.co/leverage-computer/lacuna) · `@eimen0` [官宣帖](https://x.com/eimen0/status/2136532786483974160)（约 39.6 万浏览）· `@leveragecpu` [发布帖](https://x.com/leveragecpu/status/2136720408221233610)（约 34.4 万浏览）
- **标签** `Agent 工作流` `Eval 评测` `行业观察`

2026 年 12 月 25 日，Leverage 团队以 Apache-2.0 协议开源端侧防泄密工具 **`Lacuna`**。其 v1.6.0 版的 308.1 MB 量化 ONNX 模型在 Apple Silicon CPU 上预热后，每次扫描约需 **6–15 ms**。

开发方在 Agent 测试集 `X11` 上测得 **100.0% F1**（0.0% 误报，边界完全匹配的 F1 为 98.2%）。

不同于传统正则与白名单规则，`Lacuna` 在提示词、`@file` 读取、Shell 输出与工具返回发往云端推理商之前可提醒用户拦截、脱敏或放行，并已提供 Claude Code、OpenAI Codex 与 OpenCode 原生插件。

**只在提交代码时查密钥，为什么会太晚？** Agent 读过的文件和工具返回可能早已被上传给模型服务商。即使最后提交的代码里没有密钥，前面发出去的上下文里也可能包含数据库密码、会话 Cookie 或 JWT。

`Lacuna` 基于 `jhu-clsp/mmBERT-base`（112.2M 活跃非嵌入参数）叠加精确 FP32 保留的 UTF-8 字节级 `Char-CNN`、21 状态线性链 CRF 与子词字节边界头，端到端学习上下文中的真实凭据与精确字节边界。

运行期无需 PyTorch，也支持通过 `lacuna --redact` 管道（输出如 `<REDACTED_GENERIC_PASSWORD_SECRET_1>`）和 Python SDK 可逆 `RedactionVault` 接入自定义 Harness。

下表采用开发方自测数据。GitHub 逐项报告列出 23 套测试集，Hugging Face 模型卡标题写 21 套。下列四组分数两处一致。开发方称比对样本内容后未发现训练集与评测集重叠。本期未独立复现。

中列依次列出 Gitleaks 8.30 和 Betterleaks v2 的 F1。Betterleaks 在前三组的误报率依次为 3.6%、9.1% 和 22.8%。

| 测试集（样本量） | 两款对照工具的 F1 | Lacuna 的 F1 / 误报率 |
| :--- | :---: | :---: |
| 真实 GitHub 代码 `CredData`（n=500） | 57.9% / 67.9% | **99.2%** / **0.0%** |
| Agent 提示词与输出 `X11`（n=440） | 44.6% / 61.3% | **100.0%** / **0.0%** |
| 8 语言 AI 提示词（n=516） | 50.0% / 58.3% | **100.0%** / **0.0%** |
| 盲测企业提示词 `Arthur-AI`（n=588） | 12.1% / 12.6% | **94.4%** / **5.8%** |

**换到外部数据，结果如何？** 据官方 README 和[逐项评测表](https://github.com/leverage-computer/lacuna/blob/main/BENCHMARKS.md)，在全部 7 套未见分布的外部盲测集（Blind-7）上，`Lacuna` 宏平均 F1 从 Agent 核心集的 **98.98%** 回落至 **82.09%**——其中金融个人隐私类（`UM-DLP`）仅 **68.0% F1**（对照工具 2.6%–3.5%）。

在 1,000 轮不含任何密钥的纯负样本压力测试（`X14`）中，`Lacuna` 仍有 **8.0%** 误报率，约为 Betterleaks（**15.8%**）的一半。

两组样本在 Apple M5 Pro CPU 上的扫描耗时中位数也不同。`X11` 为 **13.3 ms**，包含长输入的 `X14` 为 **76.4 ms**。预热后的典型耗时不能当成所有输入的上限。

**社区反馈**

- **发送前检查。** `@Mehmet_CHEHLIK`（[原帖](https://x.com/Mehmet_CHEHLIK/status/2136847699261391309)）直指传统 `pre-commit` 检查太晚——等轮到提交时，Agent 早就把 `.env` 读完了；`@Hermessino_AI`（[原帖](https://x.com/Hermessino_AI/status/2136796933671002498)）强调，真正决定扫描器会不会被工程师关掉的指标是对环境变量模板、Commit SHA 和哈希值的零误报，且实操中工具输出比用户输入更容易泄密。
- **边界确认与零信任反问。** 评论区 [`@kalil0321`](https://x.com/kalil0321/status/2136585541051408685) 追问能否拦截 Cookie 与 JWT，作者 `@eimen0` 确认 JWT 和 Bearer Token 属于专门训练类别，Session Cookie 与鉴权头也会依据上下文捕获（[原帖](https://x.com/eimen0/status/2136593379521867909)）。

  `@rben_ll` 则提出更上游的安全立场——开发者本机原本就不该存放长效明文密钥，而应全面切到不足 1 小时的短期临时凭据（[原帖](https://x.com/rben_ll/status/2136795623194034455)）。

> **工程启发** 先在自己的提示词和工具返回上分别测漏报、误报和耗时。即使检测 F1 很高，也要单独确认脱敏后的内容是否还留有敏感片段。短期凭据和环境隔离仍要保留。

---

## 二、开源动态与行业观察

### 4. Theo 开源 `t3os`：放弃个人偏爱的 Nix 与 zsh，在 Ubuntu 26.04 上搭起「只给 Agent 用的无头系统」

- **来源** Theo（`@theo`，T3 / Ping Labs，2026 年 12 月 25 日发布，MIT 协议）· [官网说明 `t3os.dev`](https://t3os.dev/) · [GitHub 仓库 `pingdotgg/t3os`](https://github.com/pingdotgg/t3os)（12 月 27 日复核时为 1,324 Stars、90 Forks）· [设计拆解 `docs/why.md`](https://github.com/pingdotgg/t3os/blob/main/docs/why.md) · [安全边界 `docs/security.md`](https://github.com/pingdotgg/t3os/blob/main/docs/security.md) · [X 官宣帖](https://x.com/theo/status/2136532744041607632)（约 120 万浏览、1.06 万赞、6,135 收藏）
- **标签** `Agent 工作流` `行业观察`

2026 年 12 月 25 日，T3 Code 作者 Theo（`@theo`）以 MIT 协议开源无头 Agent 宿主方案 **`t3os`**，基于 Ubuntu 26.04 与 Bash 为每条线程动态分配独立虚拟屏，作者自报较 macOS 减少超 70% 工具报错，截至采稿已获逾 1,300 颗 Star。

Theo 自己喜欢 Nix、CachyOS 以及 zsh、fish，最后给 Agent 选了 **Ubuntu + Bash**。按官网和 README 的介绍，`t3os` 是一套叠加在 Ubuntu 26.04 Server 上的配置和脚本。每个会话有自己的屏幕、键盘和鼠标，并发操作浏览器时就不会互相抢焦点。

**这些数字是 Theo 的自述。** 官网提到他自己在 6 台机器上运行。官宣帖称，相比 macOS，工具调用报错减少超 **70%**，权限错误归零，UI 任务处理速度最高为原来的 **2 倍**，同规格硬件能同时运行的 Agent 数最高为 Mac 的 **3 倍**。仓库未附这组对比的原始日志。

相比之下，文档里列出的系统级故障细节更具普适参考价值：

- **丢一个引号锁死整块屏幕**：Agent 经 SSH 发送 Python 脚本时丢失引号，Bash 直接执行了首行 `import sqlite3, os`——在 Linux 上 `import` 同时是 ImageMagick 截图命令，它瞬间接管共享屏幕并死等鼠标点击，导致同一屏幕上所有浏览器卡死数日；`t3os` 因此改为默认无屏幕启动 Shell，再犯同类错误直接报错退出。
- **省盘后写入耗时增至 3 倍**：早期版本启用 VDO 磁盘压缩与去重省掉约一半空间，但小文件安全写入与 Git 快照耗时暴涨至约 **3 倍**，最终被迫移除。
- **Socket 模式跳过 `BASH_ENV` 与跨挂载点断硬链接**：部分 Agent 通过 socket 启动 Bash 时会跳过 `BASH_ENV`，导致虚拟屏环境变量丢失，只能加挂 Agent hook 补齐；把缓存与项目拆进不同挂载点则会破坏硬链接，迫使包管理器反复复制依赖，现在缓存、项目与工作树在同一 XFS 卷上，目录间也不再分设挂载点。

**分开的屏幕不提供账号隔离。** `docs/security.md` 与 README 明确警告：`t3os` 仍属早期 Alpha，安装过程会**整盘擦除目标 PC**，开启免密 `sudo`、不加密磁盘、没有快照回滚与自动备份，且机内所有 Agent 运行在同一用户下、彼此可见所有文件与已登录凭据（局域网内 T3 Code 端口默认走明文 HTTP）。

官网建议只有一台电脑的人不要安装。安全文档还提醒，别在这台机器上登录邮箱、网银或密码管理器。

**社区反馈**

- **闲置硬件再利用与云端一键跟进。** 开源次日，`@hanghuang_` 便将 `t3os` 接入 `@instabox_sh` 提供云端一键启动 4 vCPU / 8 GB 免费体验机（[原帖](https://x.com/hanghuang_/status/2136862669080547687)，521 赞）；`@gosrum`（[原帖](https://x.com/gosrum/status/2136780975304810633)）与 `@Andy_Friar`（[原帖](https://x.com/Andy_Friar/status/2136917855924859218)）晒出在 Proxmox 与旧机 PXE 上远程刷装成功的实拍。

  `@u3pait`（[原帖](https://x.com/u3pait/status/2136705999574900942)）划出实用选型线：需要 Xcode 或大内存跑本地模型仍买 Mac mini，而 24 小时并发跑 Web 与浏览器测试则用闲置 x86 迷你 PC 刷 `t3os`。
- **专用机还是容器？** `@cviklihamar`（[原帖](https://x.com/cviklihamar/status/2136932604775461039)）质疑这本质上就是预装工具链的 Ubuntu 加 Bash，没必要冠以操作系统之名。

  `@evertoncalefi`（[原帖](https://x.com/evertoncalefi/status/2136923299955241119)）担心定制镜像带有登录状态，只愿意用专机。`@leandrooricchio`（[原帖](https://x.com/leandrooricchio/status/2136869405879406714)）表示愿意试试，自己目前使用不带凭据、无权直推主干的 Docker 沙箱。

> **工程启发** 遇到浏览器测试互相抢焦点，可以先为每个会话分配独立虚拟屏幕。若安装依赖时总在复制相同文件，检查缓存和项目目录之间有没有跨挂载点。两种改动都可以先在现有环境里试。

---

### 5. 从 165 条并发线程减到 24 条，工程团队怎样控制改动和回归成本？

- **来源** 2026 年 12 月 24 至 26 日，四组关于协作、评审和发布的讨论。YC 总裁 Garry Tan（`@garrytan`）[将 Coding Agent 并发从 165 线程砍至 24 线程](https://x.com/garrytan/status/2136219911873855935)（24.3 万浏览、1,322 收藏）。
- Claude Code 团队 Thariq（`@trq212`）[分享防 Slop「决策清单」提示词与追评](https://x.com/trq212/status/2136923689232855137)（22.3 万浏览、9,314 收藏）。
- Jason（`@webmaster`）[演示 Rust/Rune 15 秒验证 800 条用户流与 1 万个 UI 状态](https://x.com/webmaster/status/2136560077821677705)（1,253 收藏）。
- Box CEO Aaron Levie（`@levie`）[谈 10–20 倍产出鸿沟](https://x.com/levie/status/2136848546066206939) 与 Vercel CEO Guillermo Rauch（`@rauchg`）[警示「签字上线」才是真壁垒](https://x.com/rauchg/status/2136922186317496670)
- **标签** `Agent 工作流` `Eval 评测` `行业观察`

一边是多开几个 Agent 就能同时推进更多工作的期待，另一边是测试、合并和签字上线都要花时间。下面几组一线经验，刚好可以放在一起看。

**先看并发和测试次数。** 12 月 24 日，Garry Tan 公布了给自家软件工厂「去官僚化」的实测对比：把并发 Coding Agent 线程从前一日的 **165 条砍到 24 条**后，同一 17 小时窗口内 GBrain 仓库合并的变更数几乎完全一致（**87 条对比 86 条**），而测试总跑次骤降 **69%**（从 **775 次降到 237 次**）。

他另列了一条新规则，把活跃线程上限设为 **10 条**。原帖没交代它与上面 24 条的统计口径如何对应。

谁写改动谁负责落地，取消层层转交。待合并的已完成改动超过 10 个时，禁止任何 Agent 开新活。发现有线程一直消耗 Token 却没有合入成果，就暂停增加 Agent。他还把核心指令页从 **27 KB 压缩到 6 KB**，并删掉 3 个产出不抵成本的 Skill（合计 **23,869 行**）。

在模型分工上，他让 `particle-1` 写小修复，`Opus` 复核一次。前 3 个合并的 PR 合计不足 **$7**。前期调研也交给 `particle-1`，再由更强的模型读笔记。Garry 披露 YC 是 Particle 的投资方。

**再看模型替你做了哪些决定。** 12 月 26 日，Claude Code 团队的 Thariq（`@trq212`）分享了一句迅速拿到超 9,300 次收藏的防 Slop 提示词：要求模型在实现期间持续维护一份清单，记下「所有原提示词里没交代、但它在实现中碰到的品味与设计取舍」，并在结束时把最终选择连同**考虑过的其他备选方案**一起列出来。

他随后在[追评](https://x.com/trq212/status/2136965333894443166)中点出背后的能力分水岭：6 到 8 个月前他曾尝试通过工具调用让模型边实现边记录决策，但那时的模型根本顾不过来、只能盯着眼前的单一步骤；如今模型终于能并行处理「写代码」与「自我审计取舍」两件事，能力跃迁并非线性。

**最后看签字上线要花的成本。** 12 月 25 日，为计划 100% 由云端 Agent 开发和维护的 `@profound` 桌面应用做防回归的 Jason（`@webmaster`），展示了自己用 Rust 与 Rune 写的类 Playwright 界面测试运行器。

据 Jason 自述，用本地 SQLite 支撑的 API 模拟器处理数据增删改查，另行模拟 AI 对话，**15 秒内即可跑完 800 条用户流、约 10,000 个 UI 状态**。该工具仍在开发，他还计划用它做视觉差异对比。

12 月 26 日，Aaron Levie 认为，同等预算与人才的团队会因模型、Harness、测试审查与并行流程的差异拉开 **10–20 倍**产出鸿沟，并预测到 2027 年会更明显。

Guillermo Rauch 同日写道，用 AI 做出让人惊叹的「奇迹 Demo」越来越容易，真正没人大力宣传的事实是**软件依然极难「签字放行」**，哪怕一个最小的无害 CLI 也牵扯供应链安全、发布生命周期、持续安全演进与不变量证明，「真正的 Alpha 在于把其中一个奇迹一路扛进生产并维护到底」。

**社区反馈**

- **「决策清单」还能顺手抓到 Reward Hacking。** `@arb8020`（[原帖](https://x.com/arb8020/status/2136968162138845323)）反馈，给模型一个在结尾交代取舍的出口非常管用，模型常在清单里主动「招供」原本打算蒙混过关的捷径与隐患；`@vibespersecond`（[原帖](https://x.com/vibespersecond/status/2136967074509639686)）对比开工前追问（如 `/grill-me`）指出，前置访谈只能捕获开工前预见得到的问题，而运行期清单才能拦住写到一半才冒出来的细碎设计分叉。

  `@aviggiano`（[原帖](https://x.com/aviggiano/status/2136961121240379457)）则直言，每当实验室员工发帖教用户靠手贴 Prompt 避坑，说明这类机制本就该原生做进产品 Harness 里。
- **小规模团队同样吃过盲目并发的亏。** `@naw103`（[原帖](https://x.com/naw103/status/2136930434223100183)）分享 12 个子 Agent 同时装依赖直接把 Mac 负载从 20 拉爆到 200，砍回 4–5 个才恢复顺滑；`@hermanndelcampo`（[原帖](https://x.com/hermanndelcampo/status/2136777291950649630)）一针见血总结：无节制加并发买来的大多不是吞吐，而是合并冲突与白烧的测试算力。
- **速度奇迹背后的「模拟器漂移」与凌晨两点告警。** 在 Jason 的 15 秒测试器下，`@huesofbanter`（[原帖](https://x.com/huesofbanter/status/2136715496779391423)）直击软肋：「本地 API 模拟器跑得再快，你怎么及时发现它已经和真实后端接口脱节？」

  在 Rauch 帖下，`@akaEthanYT`（[原帖](https://x.com/akaEthanYT/status/2136969008004161900)）补了一句大实话——「一下午拼出 Demo 很容易，在生产环境扛一年才是真活，只是没人会把凌晨两点修 Bug 的截图发到网上。」

> **工程启发** 限制同时在做的工作量时，可以对照合入数、测试跑次和待合并队列的长度。评审先看模型列出的取舍，再用本地模拟器快速检查 UI。最后用真实环境抽测关键流程，及时发现模拟器与线上接口的差异。
