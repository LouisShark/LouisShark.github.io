# Solo or Spawn、Heuristic Learning 与 Skydive 替代方案

阿砚剪报 · 第 19 期 · 2026-12-31 · [网页原文](https://ilouis.me/digest/2026-12-31/)

> **今日速览** 12 月 25 日提交的《Solo or Spawn》发现，5 套全通过的编码系统各有至少一道题，换种分工就能把平均估算耗时或模型费用至少减半。12 月 30 日公布的 ARISE 结果里，编码 Agent 为 54 项机器人仿真任务分别写程序，平均成功率达 99.3%。

![2026 年 12 月 31 日阿砚剪报封面，晨光透过弧形玻璃百叶，在浅水池里投下倒影](/asset/digest/2026-12-31/header.webp)

*文中 X 帖子的日期按世界协调时（UTC）计算，互动量为采稿时的约数。*

---

## 一、硬核论文与工程实测

### 1. Solo or Spawn 测了 8 套编码系统，什么时候值得开子 Agent？

- **来源** Xingdi Yuan、Zhengyan Shi（Scalable Worlds，2026 年 12 月 25 日提交）· 论文 *Solo or Spawn: Do Coding Agents Delegate When It Pays Off?*（[`arXiv:2612.41716`](https://arxiv.org/abs/2612.41716)）· [原文图表](https://arxiv.org/pdf/2612.41716) · [研究博客](https://scalableworlds.ai/research/sos/) · [开源仓库 `Scalable-Worlds/sos`](https://github.com/Scalable-Worlds/sos) · Elvis（`@omarsar0`，12 月 30 日[解读帖](https://x.com/omarsar0/status/2138300837776826514)）
- **标签** `Harness 论文` `Agent 工作流`

12 月 25 日，Scalable Worlds 在《Solo or Spawn》里报告，8 套编码系统中有 5 套在自由选择分工时每次都通过了 15 项 Python 持续集成（CI）修复任务的指定测试，委派效率得分却只有 **26.3 至 60.6 分**（满分 100）。

5 套系统各有 **1 至 7 道题**可以换一种分工。换过之后，所有尝试仍然通过，平均估计耗时或模型费用至少省下一半，另一项也不增加。这个分数衡量同一系统还有多少节省空间，无法用来判断哪款模型绝对速度最快。

**这些任务有多大？** 9 道单仓题分别在 `black`、`sqlglot`、`pydantic` 里组合 5、10、20 个缺陷。5 道跨仓题中，最大的一道加上了 `astroid`，四个仓库合计 42 个缺陷。还剩一道「单命令陷阱」，20 个 `sqlglot` 文件改坏了同一个方法名，一次全局替换就能修好。

受测 8 套系统涵盖 `Claude Code 2.1.327`（Claude Opus 5.5 / Sonnet 5.5 / Haiku 5.5）、`Codex CLI 0.170.0`（GPT-6 Astra / GPT-6.2 Sol / GPT-6.1 Terra / GPT-6 Luna）与 `Qoder CLI 1.1.100`（Qwen3.8-Flash）。

每套系统沿用相同模型和执行框架（Harness），对比三种策略。**自由决策**（`Free`）允许主 Agent 自行决定是否委派，所有 Agent 共享 4 核 CPU。**禁用子 Agent**（`Solo`）也用 4 核。**固定并行**（`Spawn`）按仓库或模块拆成 4 路，每路独享 4 核和代码副本，最后合并改动并跑全套测试。

每道题通常跑 5 次 `Free`，另两种策略各跑 3 次。费用统计所有 Agent 的模型调用，不含基础设施。主评分用「记录时间」重放模型和工具调用，采用固定的模型延迟、输出速度和空闲机器上的测试耗时。这样能减小主机负载差异，也会低估资源紧张时的并行开销。

未修完直接得零分。修完后，与同一系统更优的对照策略相比，**费用相同而耗时翻倍，或耗时相同而费用达到 4 倍**，这一次也得零分。若时间和费用一升一降，两者按公式折算后可以互相抵消。

![Solo or Spawn（arXiv:2612.41716）子 Agent 委派效率对比：5 套全通系统的 Free、Solo、Spawn 得分分别为 Claude Opus 5.5 60.6 / 52.0 / 78.8（Free 委派 32.0%）、GPT-6.2 Sol 43.1 / 70.9 / 76.2（92.0%）、GPT-6 Astra 35.9 / 66.6 / 76.7（93.3%）、Claude Sonnet 5.5 33.1 / 29.3 / 79.4（9.3%）、GPT-6.1 Terra 26.3 / 40.1 / 82.0（100.0%）；按论文图 1、表 4 和表 10，明确要求 Claude Opus 5.5 开子 Agent 后，10 缺陷任务在同 4 核下仅 black 实测耗时降 22%（成本 1.00 倍），pydantic 耗时 1.03 倍且成本涨 67%，sqlglot 耗时点估计为 1.56 倍（区间跨过 1），成本涨 45%](/asset/digest/2026-12-31/solo-or-spawn-benchmark.webp)

**禁止委派后，4 套系统反而得分更高。** 按 15 道题的平均分比较 `Free` 和 `Solo`，`GPT-6.2 Sol` 从 **43.1 分升至 70.9 分**，`GPT-6 Astra` 从 **35.9 升至 66.6**，`GPT-6.1 Terra` 从 **26.3 升至 40.1**，`Qwen3.8-Flash` 从 **41.7 升至 51.8**。

`GPT-6.2 Sol` 在「4 仓 8 缺陷」这道题的 5 次 `Free` 运行中都开了子 Agent，平均记录时间 328 秒、成本 $1.78。改走 `Solo` 仅需 **249 秒、$0.55**（降本 69%）。

`Claude Opus 5.5` 修复 `black` 的 10 个缺陷时，5 次都选择单干（855 秒、$2.71），固定并行 `Spawn` 把时间压到 **387 秒**（$2.64），`Free` 该题只拿 2.2 分。换成 `pydantic` 的 10 个缺陷，`Free` 同样选择单干（417 秒、$0.82），却拿到 99.9 分。

**同样只有 4 核，明确要求开子 Agent 能提速吗？** 在 `Asked` 实验里，Claude Opus 5.5 处理三道各含 10 个缺陷的题，每题试 3 次，9 次都委派了。对比 `Free`，只有 `black` 的实际等待明显缩短，降了 **22%**，费用约为原来的 1.00 倍。`pydantic` 的实测耗时是原来的 1.03 倍，费用多了 **67%**。

图中 `sqlglot` 的 **1.56 倍**是实测耗时的几何均值之比，95% 区间为 0.91 至 2.68，仍有可能更快。论文记录了两次不同的等待，一次主 Agent 在启动子任务前循环了 10 分钟，另一次 7 个测试命令同时争用 4 核。该题的模型费用多了 45%。

另一组不计分的两道题，各由一个缺陷引起多项测试失败。用户要求委派后，4 套 Codex CLI 系统每题 3 次都照做，平均模型费用升至自由决策的 **1.5 至 2.9 倍**。3 套 Claude Code 系统仍然单干。两边每次都修好了问题。

**主实验改过 Codex CLI 的默认指令。** 论文所测版本的默认指令要求用户点名才可委派。没有用户要求时，GPT-6.2 Sol 在独立缺陷实验中 12 次都没委派。主实验去掉这条限制，另测的独立任务 18 次全委派，两个对照任务（单命令陷阱与串行修复）共 6 次都单干。

若把指令改成「鼓励委派」，GPT-6.2 Sol 和 GPT-6 Luna 在对照组都变成 6 次全委派。单独把推理档位从默认调至 `max`，对分工的影响却很小。Claude Opus 5.5 和 GPT-6.2 Sol 的记录时间约翻倍，费用按各题相对默认档的倍数取平均，分别为 **4.47 倍**和 **1.93 倍**。

> 旁注 · 任务范围与跨任务验证
>
> 主评分只覆盖 4 个 Python 仓库，缺陷有上游修复记录。论文附录 F 还测了 10、20、40 个缺陷的 C/C++ 崩溃归因。Claude Opus 5.5 在 10 个缺陷时全单干，40 个时全委派。后者相对禁用委派的实测耗时短了 48%，诊断率为 83% 对 84%。GPT-6.2 Sol 的 12 次尝试都被服务商的安全过滤器拦下，没有可比结果。

> **工程启发** GPT-6.1 Terra 在 75 次运行里全都在前 7 秒启动了子 Agent，当时还没看到测试输出。可以先让主 Agent 读首轮测试摘要，找出哪些报错来自同一处改动，再决定拆几份。多人共用一台机器时，单独限制同时跑测试的进程数。

---

### 2. Heuristic Learning 让模型写策略，ARISE 在 54 项机器人仿真任务上平均成功率达 99.3%

- **来源** 翁家翌（Jiayi Weng，`@Trinkle23897`）博客 [*Beating Neural Nets with Code*](https://trinkle23897.github.io/beating-neural-nets/)（2026 年 12 月 24 日）· [365 字节宇树机械手转笔帖](https://x.com/Trinkle23897/status/2137789994047852852)（12 月 29 日，166 万浏览）· [真机行走公开挑战](https://x.com/Trinkle23897/status/2138391328027443515)（12 月 30 日）· Yolanda X. Zhu（`@YolandaXZhu`）开源 [`ARISE-harness`](https://github.com/YolandaXZhu/ARISE-harness)（12 月 30 日，[分享帖](https://x.com/YolandaXZhu/status/2138079670637940921)）· Leo Chenghui Li（`@leo_chenghui`，12 月 29 日[复现帖](https://x.com/leo_chenghui/status/2138029247583473830)）
- **标签** `Harness 论文` `Agent 工作流`

12 月 24 日，OpenAI 的翁家翌展示了怎样让编码 Agent 反复读评测反馈、改写策略代码。到了 30 日，围棋、图像分类和机器人操控等任务上都有了这类**启发式学习**（Heuristic Learning，简称 HL）的公开结果。

最终运行的程序可以很小，甚至不用神经网络。寻找这个程序时，仍要靠大模型和能反复验证的环境。以下是不同作者自报的结果，任务、硬件和测试条件各不相同。

**图像分类和围棋**

翁家翌让 GPT-6.3 Astra 在 `max` 档从零写 ImageNet-1K 分类器，禁用神经网络、预训练特征和梯度下降。模型用多尺度 Fisher 向量和岭回归做分类，推理代码共 237 行 Python，权重 **62.18 MiB**。

官方验证集 Top-1 准确率为 **66.0%**，Top-5 为 83.9%。按 TorchVision 的 Top-1 数据，AlexNet 为 56.5%（233.09 MiB），ResNet-18 为 69.8%（44.66 MiB）。

换到 Fashion-MNIST（93.61% 对 94.77%）、Omniglot、CamVid 和 NYU Depth V2，这套方法都落后于卷积网络。57 款 Atari 游戏对比 Agent57，结果为 19 胜 1 平 37 负。

在 19×19 围棋上，GPT-6.3 Astra 直接和 Pachi 500 下棋，32 局赢 6 局（18.75%，图中取整为 19%）。改让模型写约 2,000 行 C++ 的棋手程序，程序自我对弈 36,000 局后，选出的版本对同一引擎 **512 局赢 384 局**（75%）。图中相差约 56 个百分点，两次样本量不同。

**365 字节转笔和真机行走挑战**

[宇树发布 Dex5-S 转笔项目](https://x.com/UnitreeRobotics/status/2137506962111955271)次日，翁家翌贴出 GPT-6.3 Astra 搜出的 **365 字节** Python 策略，包含参数。按他的描述，搜索没有用人类示教或外部奖励。

12 月 30 日，他又发起真机行走挑战。参赛者要用公开可用的大模型，行走策略禁用神经网络，底层封装也要接受检查。原则上要固定策略，在随机初始条件下连续做至少 10 次独立测试，成功率不低于 90%。还要公开代码、仿真配置和失败记录，说明从仿真直接迁到真机的成功率，以及根据真机反馈改了几次。

**机器人操控的 54 个程序**

12 月 30 日，Yolanda X. Zhu 分享了伯克利机器人开发工具包里的 [ARISE-harness](https://github.com/YolandaXZhu/ARISE-harness)。每项任务各写一个 Python 程序，编码 Agent 依据仿真中的失败报告改程序，平均每项任务花约 30 分钟推理。运行时程序只能看标定后的 RGB-D 相机和本体感知数据。

[逐项成绩](https://github.com/YolandaXZhu/ARISE-harness/blob/main/programs/README.md)覆盖 LIBERO、RoboTwin 2.0、MimicGen 等 9 组基准。每项用 500 个开发时没见过的仿真场景测试，合计 **26,818 / 27,000** 次成功，平均成功率为 **99.3%**。仓库说明，配套仿真环境能复验其中 51 项。

**3D 视觉和低成本机械臂**

Leo Chenghui Li 在 12 月 29 日报告，用 Claude Opus 5.6 写出的点云分类策略只有 **250 字节**，准确率 91.0%，对照 PointNets 为 13.9 MB、88.3%。两者在 CPU 上的推理耗时分别是 11.4 和 8.4 毫秒。代码更小，推理反而慢了 3 毫秒。

他还报告，新视角合成的峰值信噪比（PSNR）为 32.06 dB，策略占 59,083 字节（约 59 KB），对照 NeRF 为 31.68 dB、4.77 MB。原帖未列出具体场景子集，两者用的显卡也不同。

`@sharpricha65871` 的[机械臂实测](https://x.com/sharpricha65871/status/2137955092813005272)用了 Claude 写的 Python 控制程序，经 MuJoCo 仿真测试和真机修正，在单边间隙 1 毫米的任务上无人值守往返 30 次都成功。`@chingswy` 的 [code2policy](https://github.com/chingswy/code2policy) 用三路 RGB 图像做感知和规划，运动控制另由外部系统执行。

![Heuristic Learning（代码策略）公开实测对照：ImageNet-1K Top-1 准确率 HL 6.3 Astra 66.0%（62.18 MiB）高于 AlexNet 56.5%（233.09 MiB），低于 ResNet-18 69.8%（44.66 MiB）；19×19 围棋对 Pachi 胜率 HL 2,000 行 C++ 为 75%（384/512），直接对弈约 19%（6/32）；3D 点云分类 HL 91.0%（250 B）对 PointNets 88.3%（13.9 MB），新视角合成 HL 32.06 dB（59 KB）对 NeRF 31.68 dB（4.77 MB）；Berkeley ARISE-harness 在 54 项机器人操控仿真任务每项 500 留出场景达 99.3% 平均成功率](/asset/digest/2026-12-31/heuristic-learning-benchmarks.webp)

**社区反馈**

- **人形动作跟踪的反例。** 开源人形动作库 MimicNow 的参与者 Yen-Jen Wang（`@wangyenjen`，[实测帖](https://x.com/wangyenjen/status/2138091599171334399)）直言尝试用 HL 替代神经网络去跟踪人形机器人的 129,514 个动作，**结果没跑通**。他想知道，能否把 HL 和能在不同机器人之间迁移的神经网络模型结合起来。
- **搜索成本需要单算。** 研究者 Hao Zhang（`@HaoZhang623`，[长评](https://x.com/HaoZhang623/status/2138197723698373116)）指出，反向传播一次能拿到数千亿参数的梯度方向，而无梯度搜索在维度扩大时复杂度飙升。他更看好让模型参与选择训练策略和预测优化效果。
- **从搜答案到搜求解器。** `@dongxi_nlp` 的[长评](https://x.com/dongxi_nlp/status/2138197238195036640)把 HL 与带可验证奖励的强化学习（RLVR）放在一起看，两者都靠反复验证来积累经验，前者把成果写进代码。`@YSenqiao` 在[讨论中](https://x.com/YSenqiao/status/2138119790203920401)追问，如果任务本身很难验证，怎么判断下一版有没有进步？
- **用短程序检查评测漏洞。** Martin Ziqiao Ma（`@ziqiao_ma`，[原帖](https://x.com/ziqiao_ma/status/2137820422997725519)，284 赞）提出，可以数一数大模型能找到的、在某项基准上表现不错的最短程序有多少字节。若几行代码就能拿高分，值得检查试题中有没有捷径。

> **工程启发** 把搜索和执行分开记账。如果要把模型常做的判断写成一段固定代码，先留出一批从未交给模型的样本。再用同一台机器比较准确率、单次耗时和费用，看需要执行多少次，才能抵掉生成和验证这段程序的成本。

---

## 二、产品演进与行业观察

### 3. OpenAI Skydive 能用语音指挥 3D 打印，四款同类产品各有什么限制？

- **来源** OpenAI [Skydive 首发帖](https://x.com/OpenAI/status/2132557293476823050)（2026 年 12 月 14 日，4,020 万浏览）· Simon Willison（`@simonw`，12 月 30 日[体验帖](https://x.com/simonw/status/2138085313545457866)，3,260 赞）· Greg Brockman（`@gdb`，12 月 30 日[推荐帖](https://x.com/gdb/status/2138115213119631655)）· Mossdive（`@MOSS_Global`，12 月 30 日[发布帖](https://x.com/MOSS_Global/status/2138114091411722628)）· Mira Live（`@Mirasim_ADE`，12 月 29 日[发布帖](https://x.com/Mirasim_ADE/status/2137824785531105457)）· [`lymvista/DeskDive`](https://github.com/lymvista/DeskDive) · [`AliSharjeell/BUADive`](https://github.com/AliSharjeell/BUADive)
- **标签** `产品演进` `Agent 工作流`

12 月 14 日，OpenAI 开始在 Mac 版 ChatGPT 推出 Skydive。12 月 30 日，工程师 Simon Willison 分享了他的用法，**开口描述一个简单的 3D 物体，就能让电脑建模并发给打印机**。

他在 Mac 上用语音控制切片软件 Bambu Studio，形容这是自己最接近体验《钢铁侠》里 Jarvis 的一次。OpenAI 总裁 Greg Brockman 当天也转发了一位用户的好评。

**谁能用，怎么算额度？** 截稿时，[OpenAI 帮助中心](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)已列出 Mac 和 Windows 客户端，Mac 需要 macOS 26 或更新版本。Pro 100、200、500 覆盖欧洲经济区、英国、瑞士以外的可用地区。Business 的 Premium 席位则覆盖所有提供该服务的地区。

这些用户的 Skydive 与 ChatGPT Work、Codex 共享套餐额度，开着后台监听却不说话也计入用量。另有[节日试用](https://help.openai.com/en/articles/20001753-skydive-holiday-promo)分批开放，符合条件的 Plus（同样有地区限制）及 Business Standard 席位用户，每周最多免费使用 60 分钟，截止到 2027 年 1 月 2 日上午 10 点（美国太平洋时间）。

**四款同类产品**　Mossdive 用的是全双工语音系统 MOSS-Live，人说话时系统也可以继续操作电脑。下表按发布帖和项目文档整理。

| 产品和主要功能 | 使用条件 |
| --- | --- |
| **Mossdive** 边听边操作，随时可插话 | [MosMos](https://mosmos.io/) 的 macOS 测试版 |
| **Mira Live** 看屏幕、听语音，跨应用操作 | [使用条款](https://mira.pro/mira-live-terms)说明会调用第三方模型 |
| **DeskDive** 可接 6 款编码工具，支持本机 Ollama | 支持三大桌面系统，Wayland 仅能截屏 |
| **BUA Dive** 本地识别语音，可中途改口 | 复用 Codex 等订阅，消耗原套餐额度 |

两款 Rust 工具都开源。DeskDive 采用 MIT 或 Apache-2.0 双许可。BUA Dive 采用 MIT 许可，语音识别在本机运行，调用模型时仍会把转写和所需的屏幕内容发给服务商。

**按下停止以后，谁来响应？** [DeskDive](https://deskdive.dev/) 的发布版单个可执行文件为 14.8 至 19.5 MiB。项目方在 Linux X11 下测得，1080p 截屏需要 5.74 毫秒，收到停止指令后回执需要 10.74 毫秒。后一个数值只量到系统确认收到指令。

项目文档称，界面、命令行和 MCP 工具的操作都经过本机守护进程。移动鼠标或敲键盘会暂停自动操作，释放按住的键。**默认模式**下，高风险操作会停在本机确认框，MCP 工具不能自行批准。不同运行模式的确认规则有差异。

**社区反馈**

- **额度消耗。** `@Rudra9439` 在[体验帖](https://x.com/Rudra9439/status/2137516128582893631)里估计，5 小时做完了平时近两天的工作，自己每月 200 美元的套餐用掉了一半周额度。`@88durandal`（[回复](https://x.com/88durandal/status/2138288884702429427)）和 `@Illumimatti`（[回复](https://x.com/Illumimatti/status/2138361642069193048)）也提到了用量压力。
- **减少点击。** `@nullbytes00` 在[实测帖](https://x.com/nullbytes00/status/2138043158021988362)中说，把常用 macOS 接口封装成命令行工具，在自定义指令里注明用法，启动浏览器、搜索等操作可以用一次调用完成，自报速度为原来的 2 至 3 倍。
- **哪些事手动更快？** 一位用户用 Skydive [向美国运通咨询续卡优惠](https://x.com/conormeng/status/2138278320836059339)。`@taobanker` 在[评论](https://x.com/taobanker/status/2138362478446932136)里打趣，自己花五分钟也能完成，值得自动化吗？
- **打印前的最后一步。** `@masvelio` 在 Simon Willison 帖下[追问](https://x.com/masvelio/status/2138363754668847143)，打印前有没有看到标出尺寸的预览？他说自己想先看一眼，系统把「稍微大一点」理解成了多大。原帖没有交代这一步。

> **工程启发** 可以把桌面助手的演示再做一遍，途中改一次主意。记录从开口叫停到鼠标停止动作的时间，再核对已经发出的命令能否撤销。像 3D 打印这样会消耗材料的操作，把改完后的尺寸、份数和目标设备放在同一张确认单上，让用户最后看一眼。

---

### 4. Mustafa Suleyman 对 2027 年的 15 条预测，和 Satya Nadella 的关注点差在哪？

- **来源** Mustafa Suleyman（`@mustafasuleyman`，微软 AI CEO）X 长文 [*15 Predictions for AI in 2027*](https://x.com/mustafasuleyman/status/2137942334503370810)（2026 年 12 月 29 日，1,420 万浏览、5.03 万收藏、2.35 万赞、3,531 次引用）· Satya Nadella（`@satyanadella`，微软 CEO）X 长文 [*A Golden Age for the Living*](https://x.com/satyanadella/status/2137211713187713495)（12 月 27 日，743 万浏览）
- **标签** `行业观察`

2026 年 12 月 29 日，微软 AI CEO **Mustafa Suleyman** 发表《15 Predictions for AI in 2027》。他认为，到 2027 年底，AI 的能力可能全面超越人类个体，呼吁实验室之间、政府与企业之间以及中美之间加强安全合作。

**这 15 条里有预测，也有他的政策主张。**

- **算力规模（第 1 条）**　Suleyman 预计，头部三家实验室的训练用电功率将达到 3 至 4 吉瓦量级，年运行成本约 300 亿至 400 亿美元。他所说的「百倍」包含两项估计。与 2026 年初相比，训练算力增长到 10 倍，再算上大量长时间协作的 Agent，用量再增至 10 倍。
- **自主改进和模型准入（第 2 至 4 条）**　他担心递归自我改进会加速能力跃升，也预测前沿模型厂商会收紧蒸馏限制，逐步按风险核验使用者身份。他认为 Kimi K3.1 在 11 月的跑分落后前沿约 60 天，使用体验差距更大。对其训练依赖蒸馏的说法是他的判断，文中未提供训练记录。
- **医学和机器人（第 5 至 7 条）**　他预测生物研究的瓶颈会转向实验验证，人形机器人出货量会超过 10 万台，多数产自中国。谈及 AI 诊断时，他引用了[微软 10 月公布的研究](https://microsoft.ai/news/building-medical-superintelligence/)。在 MIMIC-IV-ED 的历史急诊病例评测中，MAI-DxO 的准确率为 **80%**，参与评测的医生为 **47%**。这组数字只反映该项回顾性测试。
- **事故与监管（第 8 至 13 条）**　他预测关键基础设施会遭遇更严重的攻击，未来可能出现能自己赚钱买算力的 Agent、失控事故和 AI 权利运动。他主张禁止自主维持开销的 Agent，预期各国会在重大事故后同意阶段性暂停。中美已在 9 月商定[为超级智能相关事故设立双边沟通渠道](https://www.whitehouse.gov/fact-sheets/2026/09/fact-sheet-president-donald-j-trump-advances-a-fair-and-reciprocal-relationship-with-china-while-hosting-historic-state-visit/)，他预测 2027 年会首次启用。
- **知识工作与税收（第 14 至 15 条）**　他预计，到 2027 年 8 月，知识工作者在电脑上做的大部分任务可以自动化，岗位流失会在 5 年甚至更长时间里陆续发生。他还主张对 Token 征税，减免收入较低的一半人口的税负。

**两位微软高管的侧重点。** 12 月 27 日，微软 CEO Satya Nadella 在《A Golden Age for the Living》中借文艺复兴的历史提醒读者，不能靠预言或恐慌来治理。他看重技术多久才能改善当下的生活，并主张把权限控制放在模型外部，让人能查明每个 Agent 做了什么，必要时能叫停。

Suleyman 对开放权重模型能否跟上前沿持怀疑态度，同时也认为安全的开放权重模型有助于制衡垄断。微软自己的 [Foundry 价目表](https://azure.microsoft.com/en-gb/pricing/details/ai-foundry-models/kimi/)就列着 Kimi K3.1 Pro。

**社区反馈**

- **两篇文章放在一起读。** 沃顿商学院教授 Ethan Mollick（`@emollick`，[引用帖](https://x.com/emollick/status/2138056263346880609)，918 赞）指出，把微软其他部门公开传递的 AI 叙事与这 15 条预测并排对照「非常耐人寻味」。
- **值得一读。** 历史学者 Niall Ferguson（`@nfergus`，[引用帖](https://x.com/nfergus/status/2138020440345907333)，2,515 赞）、媒体人 Fareed Zakaria（`@FareedZakaria`，[引用帖](https://x.com/FareedZakaria/status/2138072011088023662)，2,452 赞）与前英国军情六处局长 Richard Moore（`@XChiefMI6`，[引用帖](https://x.com/XChiefMI6/status/2138279310859636958)）都公开表示认同。
- **监管建议。** 美国公共卫生学者 Dr. Abdul El-Sayed（`@AbdulElSayed`，[长评](https://x.com/AbdulElSayed/status/2138103134958334026)，1.02 万赞）呼吁立法禁止自主递归改进（RSI）、收紧芯片追踪并强制设置熔断开关。
- **对中断服务的担忧。** 巴基斯坦前科技部长 Umar Saif（`@umarsaif`，[评论](https://x.com/umarsaif/status/2138146701177475168)，199 赞）担心，如果能在本地运行的开放权重模型受到挤压，其他国家的医院、银行和高校可能受制于境外服务商。
- **质疑商业立场与历史公信力。** 科技批评者 Ed Zitron（`@edzitron`，[评论](https://x.com/edzitron/status/2138348476132184282)，188 赞）质疑微软此前对数据中心算力的披露，认为应谨慎看待高管给出的预测。

> **工程启发** 可以从第 4 条做一次演练。假设明天某个常用接口需要重新核验资格，列出受影响的用户、可以临时人工处理的步骤，以及必须停下等待审核的操作。这样就能估计业务中断会持续多久。

---

### 5. Foldseek 共同作者 Martin Steinegger 为什么打算让实验室停用 Claude？

- **来源** 朝鲜日报英文版报道 [*Anthropic Uses Scientists’ Research While Blocking Their Work*](https://www.chosun.com/english/industry-en/2026/12/29/O5YGP2OLTZADJDC7QMEZRZ7ZBM/)（2026 年 12 月 29 日）· Anthropic 官方目录 [*Claude Conjectures*](https://conjectures.claude.com/)（2026 年 12 月发布）· X 讨论汇总 [`@choblin29`](https://x.com/choblin29/status/2137609078973083983)（12 月 28 日，66.8 万浏览、1.76 万赞）与 [`@unusual_whales`](https://x.com/unusual_whales/status/2137961091346858017)（12 月 29 日，3,765 赞）
- **标签** `行业观察`

12 月 29 日，《朝鲜日报》英文版刊出对首尔大学教授 **Martin Steinegger** 的采访。作为 AlphaFold2 论文合著者和开源工具 Foldseek 的共同开发者，他说实验室计划停用 Claude。他担心，决定研究人员能用哪些工具的厂商，也在参与同一领域的研究。

**公开项目与研究者的说法。** 12 月 17 日，Anthropic [公布 Claude Conjectures](https://www.anthropic.com/conjectures)，并宣布拿出最高 1 亿美元资助外部科学家验证目录中的假说。公司称，获得资助的实验室自行设计研究，研究结果归实验室所有。

Steinegger 在采访中说，Anthropic 在 FRIDGE 研究中使用了团队公开的 Foldseek，并提交了相关的临时专利申请。[机器之心的报道](https://eu.36kr.com/en/p/4132584165533445)也核对了相关披露。临时申请与已获专利有区别。Foldseek [按 GPL-3.0 发布](https://github.com/steineggerlab/foldseek/blob/master/LICENSE.md)，目前这些材料不足以认定存在侵权。

另一边，据 Steinegger 讲述，他自己的研究问题曾触发 Claude 的安全过滤，屏幕显示 `Paused`。Anthropic 在 [9 月 17 日推出生命科学验证计划](https://www.anthropic.com/news/life-sciences-verification-program)，他称团队当天就提出了申请，**截至 12 月 27 日受访时**已等了三个多月，仍未获批。

**还有一件事尚无因果证据。** Steinegger 说，他收到过 Anthropic 员工主动发来的邮件，内容与团队只在 Claude 里讨论过的未公开想法有重合。他明确表示，**无法证明邮件和对话之间存在联系**。

这场争议呼应了 Suleyman 第 4 条预测中的问题。当服务商也做研究，谁来判断一项使用限制的依据是否充分？Suleyman 建议让监管机构和第三方审计者参与。

**社区反馈**

- **服务商也是同行。** `@gryhkn`（[长评](https://x.com/gryhkn/status/2138175761894752293)，1,060 赞）关注开放工具和受限服务之间的不对称。`@kamivelasco`（[评论](https://x.com/kamivelasco/status/2138047046066028764)，1,113 赞）追问，把工作细节交给涉足同一领域的服务商时，研究机构能保留多少控制权？
- **自托管的选择。** `@alexinexxx` 的[帖子](https://x.com/alexinexxx/status/2138161487344505092)提到实验室开始自行部署 DeepSeek。Steinegger 还把 Gemini 和 Qwen 列为备选。
- **对平台依赖的担忧。** `@LakeForeignX` 在[回复](https://x.com/LakeForeignX/status/2138089455823065556)里把这件事看成闭源服务的共性问题，倾向使用开放权重模型。

> **工程启发** 给未公开的研究材料选工具时，先把几个问题分开问清楚。输入会保留多久？谁能在什么条件下查看？误拦后如何申诉，通常多久能收到答复？即使选择自托管，团队仍要安排访问控制、审计和安全维护。
