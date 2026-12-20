# 下代 Opus 将默认拦截 LLM 预训练、INTELLECT-4 与 TinkerBench

阿砚剪报 · 第 8 期 · 2026-12-20 · [网页原文](https://ilouis.me/digest/2026-12-20/)

> **今日速览**：2026 年 12 月 18 至 19 日，Anthropic 宣布下代 Opus 将默认拦截外部 LLM 预训练请求引发争议；Prime Intellect 开源 INTELLECT-4，Thinking Machines 发 TinkerBench，QVAC 与 Capy 公开实测。

![2026 年 12 月 20 日阿砚剪报页头风景图：冬日清晨的静谧高山湖泊，覆雪松林与远山薄雾映出淡金晨光](/asset/digest/2026-12-20/header.webp)

---

## 一、硬核干货与论文

### 1. Prime Intellect 开源 284B 递归语言模型 `INTELLECT-4`（MIT 协议）：基于 `DeepSeek-V4-Flash-Base` 完整后训练，长程知识工作领跑同级

- **来源**：Prime Intellect 团队（官方博客标注 2026 年 12 月 18 日发表，`@PrimeIntellect` 12 月 19 日 UTC 推送）· [官方博客](https://www.primeintellect.ai/blog/intellect-4) · [技术报告 PDF](https://www.primeintellect.ai/papers/intellect-4.pdf) · [Hugging Face 权重](https://huggingface.co/PrimeIntellect/INTELLECT-4) · [prime-agent 仓库](https://github.com/PrimeIntellect-ai/prime-agent) · `@PrimeIntellect` [发布串推](https://x.com/PrimeIntellect/status/2134141352564969675)
- **标签**：`开源模型` `Agent 工作流` `模型实测`

Prime Intellect 于 2026 年 12 月 18 日以 MIT 开源 284B/13B 激活的递归语言模型 `INTELLECT-4`（100 万上下文），基于 `DeepSeek-V4-Flash-Base` 完整后训练，14 项等权均分 **54.3%**。

![Prime Intellect 公布的 INTELLECT-4 与同级开源权重模型在综合、编程与知识工作三大类上的平均基准得分及理论单轮推理成本帕累托前沿（来源：@PrimeIntellect / primeintellect.ai，2026-12-18）](/asset/digest/2026-12-20/intellect-4-pareto.webp)

`INTELLECT-4` 与开源编排框架 `Prime Agent` 协同设计为原生递归语言模型（RLM）：模型在持久化 Python 内核中写代码调工具、向子代理分派任务，并自主压缩历史上下文以跨过窗口上限。官方同时开源后训练栈 `prime-rl`、`verifiers` 与 `Prime Agent`，披露了三组关键数据：

- **全自研数据与大规模异步 RL**：团队用多 Agent 管线 `Data Factory` 造出 **520 万条** SFT 序列与约 **2.14 万道** RL 任务（覆盖编程、终端、企业知识工作与科学），在 `Model Factory` 上用 **456 张 NVIDIA B200** 跑 **9.5 天**、**1,130 步**异步 RL，累计超 **500 万次** rollout（单条最长 48 小时，microVM 峰值并发超 **60,000** 台）。单次运行同时训出三档推理强度：在 `DeepSWE` 上 `max` 档从 **38.0%** 升至 **56.6%**（末 5 个检查点均值），`low` 档终点亦超过训练前 `max` 起点且少用 **33%** token。
- **14 项长程基准综合与成本口径**：Prime Intellect 在配套 RLM Harness 下测 `INTELLECT-4`，其余对手在 Claude Code、Pi 或 DeepSeek Harness 下测，各基准取官方公布分与自测分中的较高者。在 14 项归一化等权平均中，`INTELLECT-4` 综合分达 **54.3%**，略高于 `Inkling 2 Small`（17B/594B，**54.0%**），高于 `GLM-5.3 Flash`（**49.3%**）与同底座 `DeepSeek-V4-Flash-0731`（**48.0%**）；其中在具备完整用量记录的 **10 项基准**上，理论单轮推理成本指标 `INTELLECT-4` 为 **0.84**，`Inkling 2 Small` 为 **1.62**。
- **知识工作与超长程编码领先，单题编码仍有差距**：知识工作大类均分 **62.0%** 居首（`APEX-Agents 1.1 pass@1` **64.3%**、`AutomationBench v1.0.6` **74.5%**、`HLE-Diamond` 纯文本 **68.3%**）；编程大类均分 **43.2%**，在超长程重题 `SWE-sweep`（**2.35**）与 `ProgramBench`（**16.5**）居首，但单题 `DeepSWE 1.1`（**58.0**，低于 `Inkling 2 Small` 72.1 与 `GLM-5.3 Flash` 63.7）及 `Terminal-Bench 2.1`（**81.0**）仍不及更大激活参数模型。

> **工程启发**：`DeepSeek-V4-Flash-0731` 与 `INTELLECT-4` 同底座、不同后训练与运行框架，14 项综合分分别为 **48.0%** 和 **54.3%**，说明中等开源基座配合定向后训练与专属运行时仍有可观上限。但测试前提不能忽略——`INTELLECT-4` 的成绩与持久化 Python 内核及自主压缩循环绑定，脱离配套 Harness 放进普通对话槽时须另行实测。

---

### 2. Thinking Machines 发布微调基准 `TinkerBench`、AA 独立跑榜：`GPT-6.3 Astra` 双口径领跑

- **来源**：Thinking Machines Lab（官方博客标注 2026 年 12 月 18 日发表）· [Thinking Machines 博客](https://thinkingmachines.ai/news/tinkerbench/) · [Artificial Analysis TinkerBench-AA 独立榜单](https://artificialanalysis.ai/evaluations/tinkerbench-aa) · `@ArtificialAnlys` [解读串推](https://x.com/ArtificialAnlys/status/2134054207741387171)
- **标签**：`Eval 评测` `模型实测` `Agent 工作流`

Thinking Machines 于 2026 年 12 月 18 日发微调基准 `TinkerBench`（20 题、每题每次 $250 Tinker 额度），`GPT-6.3 Astra` 在 `Codex` 获 **31.4**、在 AA `Stirrup` 获 **30.5** 分均居首。

![Artificial Analysis 公布的 TinkerBench-AA 14 款模型帕累托提升分排行榜及分数-总花费前沿（来源：@ArtificialAnlys / artificialanalysis.ai，2026-12-18）](/asset/digest/2026-12-20/tinkerbench-aa-leaderboard.webp)

`TinkerBench` 由 Thinking Machines 联合 Proximal 开发，含 10 道公开题与 10 道私有题，覆盖文档抽取、分类、时间序列预测与图像转 SVG，并交由 Artificial Analysis 独立托管全量榜单。每题每次运行配备 **250 美元 Tinker 训练与采样额度**（Agent 本身调用模型的 API 费用另计），在断网沙盒内由 Agent 自主选开源小模型、造数据、建评测、跑 SFT 或 RL 并提交权重；评分 **Pareto Lift Score**（0–100）度量成品相对未训起点在「质量 × 成本」前沿上的拓展幅度（100 表示满分质量且成本降至上限的千分之一）。两套独立榜单因 Harness 不同不可直接混比：

- **Thinking Machines 官方评测**（按表中不同框架运行，每题独立运行 3 次取均值）：官方汇总称，头部 Agent 平均可将小模型任务表现提升 **30%**，以闭源前沿模型约 **1%** 的推理成本（10–218 倍价差）逼近相近得分。代表模型成绩如下：

| 训练者与框架 | Pareto Lift（满分 100）、成品表现与单次平均开销 |
| :--- | :--- |
| `GPT-6.3 Astra` · `Codex 0.163.0` | **31.4** 分，质量 +28.2，推理降本 **29×**。Tinker $242，训练者 API $32，6.5 h |
| `Claude Fable 5.2` · `Claude Code 2.1.154` | **28.7** 分，质量 +27.9，推理降本 23×。Tinker $232，训练者 API $131，14.9 h |
| `Claude Opus 5.5` · `Claude Code 2.1.154` | **26.9** 分，质量 +25.5，推理降本 19×。Tinker $224，训练者 API $36，9.8 h |
| `Gemini 4 Neon` · `Antigravity 1.5.27` | **24.2** 分，质量 +23.5，推理降本 18×。Tinker $237，训练者 API $36，8.6 h |
| `Haiku 5.5` · `Claude Code 2.1.154` | **16.5** 分，质量 +11.2，推理降本 13×。Tinker $158，训练者 API $3，6.3 h |
| `Kimi K3.1 Pro` · `Kimi Code 2.10.0` | **12.4** 分，质量 +6.0，推理降本 12×。Tinker $108，训练者 API $21，3.4 h |
| `DeepSeek-V4.1-Flash-1214` · `OpenCode 2.5.1` | **11.1** 分，质量 +6.0，推理降本 15×。Tinker $97，训练者 API $1，6.3 h |

- **Artificial Analysis 独立评测 `TinkerBench-AA`**（统一 `Stirrup` Harness、每题 2 次、限时 22 小时）：`GPT-6.3 Astra`（max）以 **30.5** 领跑（平均产出模型比未训起点便宜约 **25×**、质量高约 **25 分**），其次 `Claude Fable 5.2`（max）**27.2**、`Claude Sonnet 5.5`（max）**24.5**、`Claude Opus 5.5`（max）**23.8**、`Gemini 4 Neon`（xhigh）**23.4**；开放权重最高为 `MiniMax-M4`（max）**18.3**，`DeepSeek-V4.1-Flash-1214`（max）得 **12.2** 且单题训练者 API 费最低（**$1.51**）。
- **行为分化：开放权重更常在质量与成本间妥协，多花预算未必高分**：在 `TinkerBench-AA` 中，前五强模型仅约 **10%** 的运行交出质量低于未训基线的检查点，而开放权重模型在 **40%** 的运行中交出了比未训起点质量更低、但运行更便宜的结果（其中 **88%** 仍借更低成本获得正分）。预算花费亦不等于结果：`GPT-6.3 Astra` 每题比 `Gemini 4 Neon` 少花约 **$63** Tinker 预算却高出 **7 分**；官方行为分析指出，高分 Agent 普遍将更多时间投入数据构建与评测。

> **工程启发**：应用团队过去少做微调，卡点常不在 GPU 费用，而在缺专职算法工程师洗数据、建评测与盯实验。对输入输出模式固定、调用量大的高频子任务（抽取、分类、路由），以表中 `GPT-6.3 Astra` 的单次平均开销（$242 Tinker 费 + $32 训练者 API 费）为例，让前沿 Agent 端到端训出专属小模型、把线上推理单价压低一两个数量级，这笔 ROI 账已值得重新核算。

---

### 3. QVAC 开源纯 C++ 推理引擎 `QVAC Grid`（Apache 2.0）：推理循环去 Python，`8×B300` 16K 单流跑 `DeepSeek-V4.1-Flash` 达 SGLang 2.6 倍

- **来源**：Tether QVAC 团队（官方工程博客标注 2026 年 12 月 18 日发表）· [技术长文](https://qvac.tether.io/blog/qvac-grid-under-the-hood) · [GitHub 仓库](https://github.com/tetherto/qvac-grid) · `@qvac` [发布串推](https://x.com/qvac/status/2133925491115704425)
- **标签**：`开源模型` `模型实测` `模型路由`

Tether 旗下 QVAC 于 2026 年 12 月 18 日以 Apache 2.0 开源纯 C++ 引擎 `QVAC Grid`；官方 `8×B300` 16K 输入跑 `DeepSeek-V4.1-Flash` 单流达 **509 tok/s**，为 SGLang 2.6 倍。

![QVAC 公布的 QVAC Grid、vLLM 0.35.0 与 SGLang nightly（12 月 8 日版）在 8×NVIDIA B300 上运行 DeepSeek-V4.1-Flash 的 Decode 与 Prefill 总吞吐对比（16K 输入、1,024 输出、关闭前缀缓存；来源：@qvac / qvac.tether.io，2026-12-18）](/asset/digest/2026-12-20/qvac-grid-8xb300.webp)

`QVAC Grid` 将 SGLang 的调度器、内存池、前缀缓存与投机解码完整移植为 C++20 / LibTorch 服务进程，仅按需编译内核时另起独立 Python 进程。团队固化了多型号 GPU 的最优内存比例与 CUDA graph 分桶默认值，并让 MTP 草稿头共享主模型 embedding 与 LM head 以释放 KV 显存。官方 2026 年 12 月自测口径为 16K 或 64K 提示词、1,024 输出、全用户同时启动、**关闭前缀缓存与机密计算**，对比 `vLLM 0.35.0` 与 `SGLang nightly 51d9f3de`（12 月 8 日版，三者均开 DSpark 投机解码），且两种卡采用的模型量化不同：

- **8×B300（FP8 权重 + NVFP4 专家）吞吐领先全并发档**：16K 提示词下，单流 Decode `QVAC Grid` 达 **509 tok/s**（vLLM 270、SGLang 195，分别为 1.9 倍与 2.6 倍）；64 并发总 Decode 达 **14,672 tok/s**（比 vLLM 高 **7%**、比 SGLang 高 **68%**），总 Prefill 达 **536,000 tok/s**（8 并发 **418,700 tok/s**，约为 vLLM 172,444 与 SGLang 170,858 的 **2.4 倍**）。
- **8×H100（FP8 权重 + MXFP4 专家）兼顾吞吐与显存余量**：64 并发 16K 提示词总 Decode 达 **7,568 tok/s**（比 vLLM 高 **24%**、比 SGLang 高 **39%**）；对齐相同 **3,928 万** token KV 池时，最忙单卡峰值显存仅 **66.4 GiB**（vLLM 75.4 GiB、SGLang 77.0–78.2 GiB），单卡显存差为 **9.0–11.8 GiB**。全部 16 组 `DeepSeek-V4.1-Flash` 生成测试胜出 15 组（仅 H100 单用户 64K 下 268 与 vLLM 274 持平），16 组 Prefill 全胜。
- **适用边界须先核清**：当前开箱仅支持 **5 款模型**（`DeepSeek-V4.1-Flash`、`GLM-5.3`、`GLM-5.3-Flash`、`Qwen3.8-Flash-Next`、`Qwen3.8-27B`）与 **4 类 NVIDIA GPU**（H100、B300、RTX 5090、DGX Spark）；且基准关闭了前缀缓存，多轮 Agent 强依赖 Prefix Cache 的线上收益需单独验证。

> **工程启发**：当 B300 单步算力拉高且 MoE 激活参数压到 13B–24B 时，步间 CPU 调度与 CPython GIL 正在变成单流与中小并发的真实瓶颈。`QVAC Grid` 验证了「原生 C++ 调度 + 预调默认参数」对延迟与显存的实打实压缩，但生产落地仍须按自身模型清单和前缀缓存命中场景复测。

---

### 4. Capy 披露 10.4 万次多 Agent 漏洞审计实战：`Capy Swarms` 靠沙盒代码模式、锁前缀与分路径存储把父代理单次读入上下文缩至 1/369

- **来源**：Capy 团队（官方工程博客标注 2026 年 12 月 17 日发表，`@capydotai` 12 月 18 日 UTC 发布）· [官方工程长文](https://capy.ai/blog/introducing-capy-swarms) · `@capydotai` [发布串推](https://x.com/capydotai/status/2133972355907309693)
- **标签**：`Agent 工作流` `Context Engineering` `Eval 评测`

Capy 团队于 2026 年 12 月 17 至 18 日公开 `Capy Swarms` 实战复盘：两支蜂群三周跑完 **104,397 次**会话审计 325 个开源仓，交付 **990 个**带 PoC 漏洞，已收到的维护者反馈中 **94.6%** 确认属实。

这份报告最具工程价值的是「第一周翻车」与「40 次控制变量消融」。首周平铺嵌套加自我打分时，蜂群写出 142 份草稿却 **0 份可用**，最宽 5 小时跑了 **34,491 个**子代理、烧掉 **$18,000 以上**只换回 2 个有效漏洞。切换为持久化协调者 Captain、版本化共享文件 `Capy Drive` 与独立盲验后，人工介入才降到每 **435 次**运行仅 1 次。核心运行时改造含四组实测：

- **默认沙盒代码模式**（`codemode`）：把多步并行工具调用与结果过滤写成 TypeScript 在服务端沙盒执行。跨 **1,679 次**线上 Captain 调用（4,427 次嵌套工具调用），模型轮次降 **62%**，**46%** 原始工具输出不进上下文；最宽 15 次扫描（单轮最多 55 次嵌套调用）剔除 **91%** 载荷（缩小 **11.1 倍**）。
- **锁死系统前缀保 Prompt Cache + 压缩父代理单次读入上下文**：运行时禁止修改系统提示词，动态变更改为短便签追加至历史尾部，叠加根线程 1 小时缓存，两支蜂群 **1,179 亿** token 中有 **1,137 亿**为缓存读取、仅 **42 亿**为新鲜 token（改前采用 5 分钟缓存、间隔 5–55 分钟恢复时失效率达 51%–98%）。父节点默认只读标题和最新 12 条消息，日志与截图以 Drive 路径交接，将父代理单次读入的上下文从 **849k** 降至 **2.3k token**（缩小 **369 倍**）。
- **合并非紧急唤醒 + 分路径存储替代 Git**：在 41,756 次完成事件中，**53.8%** 与兄弟任务合并唤醒 Captain，失败与审批则跳过等待（官网展示的一例失败节点跳过等待后 **8.6 秒**完成整轮）；`Capy Drive` 按路径独立提交，线上跨 1,118 台 VM 落地 **245,638 次**写入零未决冲突（单机无网络基准、16 并发写 82,127 文件下，发布 p95 为 54 ms、0 次拒绝，对比单共享 Git 分支 p95 22.6 s 且每次发布平均被拒 8.6 次；同伴可见 p95 为 78 ms，较单 worker 分支 3.8 s 快 **49 倍**）。
- **40 次 5 仓库控制变量消融**（每组每仓仅跑 1 次的定向对照；`Amazon Ergo` 为实付账单，`Claude Mythos 5.2` 为统一目录价；盲验在新 VM 上换第二模型家族独立复现）：

| 领队模型与拓扑 | 命中仓库、验证与花费（USD） |
| :--- | :--- |
| `Claude Mythos 5.2` 单 Agent 基线 | 命中 5/5 仓，已验证 PoC 19 项，未验证 0 项。花费 $31.80 |
| `Claude Mythos 5.2` 朴素 4-Worker | 命中 3/5 仓，已验证 PoC 41 项，未验证 11 项。花费 $93.54 |
| `Claude Mythos 5.2` 结构化 + Flash 探针 | 命中 5/5 仓，已验证 PoC 28 项，未验证 0 项。花费 $45.22 |
| `Amazon Ergo` 单 Agent | 命中 1/5 仓，已验证 PoC 9 项，未验证 0 项。花费 $17.53 |
| `Amazon Ergo` 朴素 4-Worker | 命中 1/5 仓，已验证 PoC 43 项，未验证 27 项。花费 $29.61 |
| **`Amazon Ergo` 结构化 + `DeepSeek-V4.1-Flash` 探针** | 命中 **5/5** 仓，已验证 PoC **27** 项，未验证 **0** 项。花费 **$14.44** |

> **工程启发**：这份定向对照与 2026 年 12 月 17 日[剑桥大学及 Google Cloud AI Research 论文](https://arxiv.org/abs/2612.28759)正好呼应——在 5 仓测试中，按目录拆分的朴素并行让 `Claude Mythos 5.2` 命中仓库数从 5/5 降至 3/5、花费近翻三倍还冒出 11 个未验证项；虽然每组每仓仅跑一次不宜外推为普遍召回率或通用结论，但「开源领队 + 廉价探针 + 异构盲验 + 锁前缀缓存」的成本对比已给出足够清晰的系统工程方向。

---

## 二、值得延伸讨论的议题

### Anthropic 宣布下代 Opus 将默认拦截 LLM 预训练请求，叠撞 Epoch AI 131 模型蒸馏报告：安全护栏还是「抽梯子」？

- **热点锚点**：2026 年 12 月 18 至 19 日，Anthropic 联创 Sam McCandlish 宣布下代 Opus 将对外部用户默认拦截 LLM 预训练请求（多数 RL 与内核工作暂不受限），同日 Epoch AI 发布 131 模型蒸馏指纹报告，迅速引发关于安全护栏与竞争封锁的正面交锋：
  - **Anthropic 拦截范围与自动回落机制**（2026 年 12 月 18 日发表，12 月 19 日 UTC 推送）：Sam McCandlish 发表 *Expanding our safeguards on AI research*（[官方公告](https://www.anthropic.com/news/expanding-safeguards-ai-research) · `@Sam_McCandlish` [原帖](https://x.com/Sam_McCandlish/status/2134118897267728668)），宣布自**下一代 Opus 模型**起，默认拦截全部外部用户在所有模型规模下的 LLM 预训练请求（覆盖数据、分词器、架构、优化器与缩放律）；拦截对用户可见，应用端自动回落旧版 Claude，API 可选开启回落。此外，自 11 月 `Claude Fable 5.2` 起已在训练阶段压低公开模型的 LLM 研发提速，目标将公开版能力锁在 **`Claude Opus 5.5`** 附近；日常编程、金融/推荐/反欺诈等非 LLM 机器学习及下代 Opus 上的多数 RL 与内核工作不在拦截目标内，但未来不排除扩展至 RL。
  - **内外双标与自设减速承诺**：McCandlish 坦言 Anthropic **内部研究模型不受上述限制**，理由是算力芯片可控、而算法上的「算力乘数」（compute multipliers）一旦经外部模型发现并扩散便无法召回，可能催生无护栏危险模型、导致进展超出人类控制，或让威权政府缩短与民主国家的差距；内部发现时公司可保密、测试并减速。Anthropic 同时称已将下次大型预训练推迟至少 **6 周**、试点 **14 天**内部能力等待期，并呼吁立法确立全行业 60–90 天等待期与政府叫停权。
  - **Epoch AI 同日发布 131 模型蒸馏指纹报告**（2026 年 12 月 18 日）：Samuel Prieto 与 Vanessa Bates Ramirez 发表 *Evidence of distillation in AI models’ outputs*（[完整报告](https://epoch.ai/publications/evidence-of-distillation) · `@EpochAIResearch` [串推](https://x.com/EpochAIResearch/status/2133993589546140079)），在科学、法律、小说、Python 四组任务上采集 **131 个**美、中、法实验室模型输出并训练四层类比语言模型（ALM）交叉预测。OpenAI、Anthropic、Google DeepMind 与字节跳动模型最像自家前代；`Kimi K3` 与 `GLM-5.3` 在四组任务均显著贴近 `Claude Fable 5`，`MiniMax M3.1 Flash` 贴近 `GPT-5.6` 系列，`Mistral Large 4` 散文贴近早先 Moonshot 模型，`DeepSeek-V4-Pro` 则按领域分近不同实验室。Epoch AI 明确声明：**文本统计相似度仅作线索，不能确证蒸馏发生，也无法量化能力转移幅度**。
  - **行业密集反弹直指「借安全锁死竞争」**：Hugging Face CEO Clément Delangue（`@ClementDelangue` [回应](https://x.com/ClementDelangue/status/2134178008927748568)）批评此举加速极端权力向极少数公司集中、伤及正当科研却拦不住恶意绕过；David Sacks（`@DavidSacks` [评论](https://x.com/DavidSacks/status/2134348402674766170)）指责 Anthropic 把竞争定义成安全问题，令反竞争动作天然披上保护外衣；Epic Games CEO Tim Sweeney（`@TimSweeneyEpic` [回应](https://x.com/TimSweeneyEpic/status/2134306571178139792)）将其类比为苹果通过削弱产品打压对手；Nathan Lambert（`@natolambert` [评论](https://x.com/natolambert/status/2134301548859559999)）反问「以威权式知识管控去阻止威权国家造 AI，是否成立」。

- **为什么值得细想**：撇开立场之争，这件事把一个常被低估的**供应商单点风险**摆到了台面——当头部闭源厂商开始按「是否涉及上游研发」对付费客户实施能力封顶、训练降能与带误伤的自动回落（McCandlish 亦承认会误拦正当科研与无关工作）时，把核心训练、评测或内核优化工作流绑死在单一闭源模型上，就存在随时被政策降智的连续性隐患。多供应商路由与可控的开源权重备选（如 2026 年 12 月 18 日同日开源的 `INTELLECT-4` 与 `Muse Glimmer 1.5`），已从成本优化变成了工程底线。

---

## 三、一句话速览

- **LangChain 发布《常驻后台 Agent 的 6 个构建模式》代码长文**：2026 年 12 月 19 日（UTC），Nathan Drezner 与 `@LangChain` 发布实战指南（`@ndrezn` [X 长文](https://x.com/ndrezn/status/2134335659980521886) · `@LangChain` [摘要帖](https://x.com/LangChain/status/2134340459669397504)），给出可直接复用的 6 套模式与代码——全频道监听叠加 `[quiet]` 静默阀（Watch mode）、目标文件 `/memories/user/goals/` 与完成判据（Goals）、可定时复用的 Skills、中间件自动挂载的每小时 Heartbeat 配「24 小时最多一次主动提议、未回静默 7 天」注意力预算、夜间将 `buffer.md` 整理进 `AGENTS.md` 的 Dreaming，以及带 `fork` 克隆与独立审查员的异步 Agent Swarms。
- **Anthropic 开源实验性形式化验证语言 `Rattle`**（Apache 2.0）：2026 年 12 月 17 日上线、12 月 18 日经 Armin Ronacher（`@mitsuhiko` [转发](https://x.com/mitsuhiko/status/2133968399378383258)）引发关注（[GitHub 仓库](https://github.com/anthropics/rattle)），定位面向「LLM 写主力代码时代」的类 Rust 依赖类型系统语言，配套证明助手 `AnTT` 与可执行 x86/Linux 形式化模型，目标将程序端到端验证到机器码字节、增量构建 `<100ms`；含已证 `zlib`（官方初步基准解压速度约为无验证 `libdeflate` 的 1.5 倍）、已证光线追踪器及在 x86 模型启动 4 核 Linux 的 Demo，标注研究预览、未安全审计、禁用于生产。
- **Vercel `Token Pass` 登陆 Hobby 档：$5/月享最高 $100 开源权重额度且零数据留存**：2026 年 12 月 18 日（UTC）发布（[官方变更日志](https://vercel.com/changelog/token-pass-now-starts-at-5-for-up-to-100-in-tokens) · `@vercel_dev` [原帖](https://x.com/vercel_dev/status/2134060885987471740)），通过 AI Gateway 统一提供 `Kimi K3.1 Pro`、`GLM-5.3-Flash`、`Amazon Ergo 1.0` 与 `DeepSeek-V4.1-Flash-1214` 钱包，适配任意 Coding Agent 且零数据留存；$5 档每 5 小时限耗 20% 额度，$20 Plus 档享最高 $200 且无 5 小时上限。
- **Philipp Schmid 梳理 Gemini 当前四线命名体系，取消 `Helium` 版本号「4」**：2026 年 12 月 19 日（UTC），Philipp Schmid 个人发文（`@_philschmid` [原帖](https://x.com/_philschmid/status/2134105894296444929)，获 Demis Hassabis 转发）梳理现役分工：`helium` 主打高速日常 Agent 与对话、`neon` 主打编程与复杂任务、`carbon` 主打深度长程排障、`titanium` 为受控网络攻防专模；`hydrogen` 与 `argon` 归为上一代，建议分别迁往 `helium` 与 `carbon`/`neon`。
- **OpenHack 开源本地渗透测试 Harness，支持直连自有 Claude Code / Codex 订阅**：2026 年 12 月 18 日（UTC）开源（[GitHub 仓库](https://github.com/openhackai/openhack) · [基准页](https://openhack.com/benchmarks) · `@openhack` [发布串推](https://x.com/openhack/status/2133924673519800465)），聚焦现代 Web 框架漏洞挖掘、利用链串联、可复现 PoC 验证与攻击路径图可视化，并支持接入本地自有模型订阅运行。
