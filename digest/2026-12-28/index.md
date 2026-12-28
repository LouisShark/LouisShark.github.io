# 京都大学用 DeepSeek 移植流体仿真代码、KVBits 压缩与强 BSD 预印本

阿砚剪报 · 第 16 期 · 2026-12-28 · [网页原文](https://ilouis.me/digest/2026-12-28/)

> **今日速览** 2026 年 12 月 18 日，京都大学报告，DeepSeek 移植的流体仿真代码在小网格上跑了 1,000 步，输出仍逐位一致。换网格和进程数，25 步后就出现偏差。24–27 日，KVBits 和 HorizonKV 展示了压缩和卸载缓存的代价。

![2026 年 12 月 28 日阿砚剪报页头图，冬日破晓柔光洒在曲面磨砂玻璃连廊与哑白石灰岩建筑平面上，倒映于平静浅水镜池，透出淡冰蓝与微香槟金折光](/asset/digest/2026-12-28/header.webp)

*文中 X 帖子的日期按世界协调时（UTC）计算，互动量为采稿时的约数。*

---

## 一、硬核论文与工程实测

### 1. 京都大学用 DeepSeek 移植流体仿真代码，扩大测试才发现 5 类缺陷

- **来源** Kengo Suzuki、Takeshi Iwashita、Kenya Kitada、Ryoichi Kurose（京都大学，2026 年 12 月 18 日提交）· 论文 *Porting a Production CFD Code from Fortran to C++ Using a Self-Hosted LLM with Bitwise Validation*（[`arXiv:2612.30539`](https://arxiv.org/abs/2612.30539)）· X 热议转述 [`@thesupermannx`](https://x.com/thesupermannx/status/2136868108380029080)（约 9.6 万浏览、1,447 赞）
- **标签** `Harness 论文` `Agent 工作流`

2026 年 12 月 18 日，京都大学团队报告，用自托管 `DeepSeek-V4-Flash-0731` 配合 `OpenCode 2.0.27`，把约 11 万行 Fortran 源码中指定仿真配置能执行的部分迁至 C++。移植期间，人没有直接编写、修改或审阅源码和测试脚本。

研究共进行了 18 个活跃日，消耗约 **72 亿 Token**，其中约 70 亿来自缓存。

**11 万行、零人工改码、一个减法错误。** 只看这几个词，很容易误判实验的规模和人的作用。论文第 3、4 节交代了三个关键细节。

- **11 万行是整棵源码树的规模。** 这套气液两相流仿真程序采用 SMAC 方法，仓库里还有开发中和已弃用的代码。研究者交出整仓，由 Agent 找出指定配置可达的例程，用 `ISO_C_BINDING` 让 C++ 先调用原来的 Fortran 例程，再逐步替换。论文没给出实际移植的行数。
- **人发出了 865 条指令。** 研究者用日语分三阶段下达目标，处理推理服务崩溃、孤立子任务等问题，要求把难以连续生成的大例程拆成每个约 100 行的函数，最后再扩大验证范围。

  京都大学超算单节点的 4 张 NVIDIA A100 80GB SXM 运行打过补丁的 SGLang 0.5.16，生成速度约 **93 tok/s**。Agent 跑在 MacBook Air M4 的容器里，使用 GCC 13.3.0 和 Open MPI 4.1.6，自选 `-O1` 优化级别。
- **首轮自测漏了 5 类缺陷。** Agent 选了 `16³` 网格、20 个时间步、8 个 MPI 进程。两版程序输出逐位一致，Agent 随即报告完成。只把步数加到 1,000，结果依然一致。

  换成 `32³` 网格和 12 个 MPI 进程后，**跑过 25 步就出现偏差**。这是论文列举的一组失配条件。扩大测试后，Agent 陆续定位并修正了 5 类问题，包括多余括号改变浮点求值顺序、数组索引错误、`switch/case` 漏掉 `break`、减法操作数颠倒，以及进程间缺少相邻网格的边界数据交换（halo 通信）。

**一个减法写反了，误差能有多小？** 论文 §4.2 里，这个错误只影响极小的数。初测时它没有出现在被比较的输出里，扩测几十步后，差距也只有约一个末位单位（ULP）。按常规容差很可能放过它。要求输出逐位一致，才让 Agent 追到了这处错误。

修复后，研究者在 AArch64 上人工独立验证。受测配置包括 `16³`、`32³`、`64³` 网格和 8、64、128 个进程。各次仿真都跑了 **超过 10,000 步**，受检物理量逐位一致。

换到 x86_64，Fortran 的 `MATMUL` 使用了不同的归约顺序。Agent 没能在可接受的时间里用 C++ 复现这个顺序，直接调用 `libgfortran` 的 `_gfortran_matmul_r8` 后才对齐。

尽管模型配了百万上下文，实操中上下文涨到约 **25 万 Token** 就开始出现不稳定，必须定期压缩。单次连续编辑超过约 **100 行**也易失真。推理服务在这 18 个活跃日内多次崩溃。

> 旁注 · 论文未覆盖的验收维度
>
> 论文 §5.4 指出，研究只覆盖一个 Fortran 仓库，活跃子集很少使用 `EQUIVALENCE` 和 `COMMON` 等旧语法。受检的是程序通过 MPI-IO 写出的物理量。没执行的路径、没反映在输出里的中间误差都可能漏掉。论文也没有给出两种语言的运行速度对比。

**社区反馈**

- **移植范围。** `@eikoung`（[原帖](https://x.com/eikoung/status/2137172328719220792)）对照 `arXiv:2612.30539` 第 4 节拆解热帖，指出 11 万行是总仓规模而非全量移植、扩测抓出 5 类而非 1 个 Bug，并总结工程师的新职责是设计能让错误暴露出来的测试条件。
- **验收与维护。** `@mnroyjrmal`（[原帖](https://x.com/mnroyjrmal/status/2137219425493266771)）提醒，大多数软件工程师很少能拿到如此精确的验收条件。

  `@Naehfix`（[原帖](https://x.com/Naehfix/status/2137209795451228530)）与 `@RamzankaD`（[原帖](https://x.com/RamzankaD/status/2137217193188200666)）都在问，把没人看得懂的 Fortran 换成同样没人审过的 C++，真的更好维护吗？

  `@jhbiffle`（[原帖](https://x.com/jhbiffle/status/2137223658594844806)）则追问两版程序跑起来谁更快。

> **工程启发** 首轮过关后，值得先问一次，下一组测试会执行哪些不同的代码？这次只把运行时间延长 50 倍，依然没看到差异。换网格、换并行度才找出问题。重写旧系统时，可以让独立于编码 Agent 的人设计这些对照。碰到依赖硬件优化的底层库，先保留原调用，再单独验证替换方案。

---

### 2. KVBits 和 HorizonKV 如何省显存？先看并发批量，再看刷新频率

- **来源**
  - **KVBits** · Lucian Bicsi（Hashgrid / 布加勒斯特大学，2026 年 12 月 24 日提交）· 论文 *The 2KB Token: Attending Directly to a Shared Cross-Layer KV Cache*（[`arXiv:2612.40502`](https://arxiv.org/abs/2612.40502)）· [GitHub 仓库 `hashgrid-labs/kvbits`](https://github.com/hashgrid-labs/kvbits)（[MITNC-1.0 许可原文](https://github.com/hashgrid-labs/kvbits/blob/main/LICENSE)）· 作者[发布帖](https://x.com/lucianbicsi/status/2136786610452943214)（约 12.9 万浏览）
  - **HorizonKV（HKV）** · Ash Hart（`@ashxhart`，2026 年 12 月 26 日开源，MIT 协议）· [GitHub 仓库 `ashhart/HKV`](https://github.com/ashhart/HKV)（[v0.3.0 实测表](https://github.com/ashhart/HKV/blob/v0.3.0/README.md)，复核时已更新至 [v0.7.0](https://github.com/ashhart/HKV/blob/v0.7.0/README.md)）· [官宣帖](https://x.com/ashxhart/status/2136782187806560262)（约 21.9 万浏览、1,941 赞、2,192 收藏）
- **标签** `Harness 论文` `Context Engineering`

12 月 24 日提交论文的 KVBits 和 26 日发布的 HorizonKV 都冻结了原模型权重。KVBits 把多层的键和值压进同一份编码，在显存里直接算注意力。HorizonKV 把较少用到的缓存块移到 NVMe 固态硬盘，需要时再读回。

单张 24 GB L4 上，KVBits 仓库报告的 Llama-3.1-8B **峰值总吞吐为基线的 7.84 倍**。一台 M5 Max 上，HorizonKV 把 Qwen4-35B-A3B 百万上下文的**活跃全注意力 GPU KV** 从 25.00 GiB 降到 51.83 MiB。前者量的是一批请求合计的速度，后者只量了内存的一部分。

![左图为单张 24 GB L4、32K 上下文的批量解码吞吐。Qwen3-4B 论文 bf16 在 B=3 达 33.1 tok/s，KVBits 论文 B=64 达 66.6，仓库 B=96 达 97.9。Llama-3.1-8B 依次为 B=1 的 13.0、B=32 的 68.2、B=75 的 102.0 tok/s。论文 LongBench 保留率 99.3% 和 98.8%，编码直算较逐层解包快 7.9–9.0 倍。右图为 M5 Max 128 GiB 上 Qwen4-35B-A3B 百万上下文。HorizonKV v0.3.0 每层间隔 32 个 token，同步集中、同步错峰、异步错峰的单步解码 p99 分别为 82.96、21.97、15.60 ms。活跃全注意力 KV 51.83 MiB，线性状态 61.55 MiB，SSD 10.71 GiB。预填充 436.4 tok/s。每步同步刷新 12.7 tok/s 来自 v0.2.1。](/asset/digest/2026-12-28/kv-cache-dual-routes.webp)

**路线 A，直接对压缩后的编码算注意力。** KVBits 把线性解码矩阵折叠到查询和输出侧。每个已编码的 token 用一份跨层共享的 2 KB `int4` 编码（2,048 字节），解码时无需逐层还原 `bf16` 的键和值。

每层用 256 个全局维度和 1,280 个环形局部维度，一趟读取 768 字节。算分数、算加权值各读一次，共 1,536 字节，约为原来 4,096 字节的 37.5%。

代价是要按模型离线训练编解码器。论文用含重复片段和位置跳跃的数据做自蒸馏。单张 L4 上，Qwen3-4B 花了 6.4 小时，Llama-3.1-8B 花了 3.9 小时。两套编解码器各占 453.8 MB 和 403.4 MB，论文估算缓存约 3,100 个 token 后，节省的空间才抵消这笔固定开销。

- **论文 v1 的结果。** Qwen3-4B 每个已编码 token 压缩 72 倍，算上 132 个保留原精度的 token，32K 整段缓存从 4.72 GB 降到 84.7 MB，约缩小 56 倍。

  8 项 LongBench 均分 **56.92 对 57.31**，保留 99.32%。叠加 50% SnapKV，折合 1 KB/token（144 倍），均分 56.95，保留 99.37%。32K RULER 为 85.0% 对 87.5%。

  在 24 GB L4 上测 32K 并发解码，`B` 代表同批请求数。Qwen3-4B 的 `bf16` 上限是 `B=3`，共 33.1 tok/s，第四路就超出显存。KVBits 在 `B=64` 时缓存约 205 万个 token，合计 **66.6 tok/s**，为基线峰值的 2.01 倍。同样用 2 KB 编码，直接计算比逐层解包快 8.77–9.04 倍。

  Meta-Llama-3.1-8B-Instruct 每个已编码 token 压缩 64 倍。LongBench 为 58.39 对 59.08，保留 98.83%。批量从 `B=1` 的 13.0 tok/s 扩至 `B=32` 的 **68.2 tok/s**，峰值为基线的 5.25 倍。
- **仓库版把峰值和容量分开报。** 作者把解码核升级为融合在线 Softmax 的 CUDA 实现，省去分数矩阵。仓库表中，Qwen3-4B 的 LongBench 均分为 56.91（99.30%），`bf16` 吞吐基线为 33.0 tok/s。图中灰柱与 LongBench 卡片采用论文值。

  同一规格 L4 上，Qwen3-4B 在 **96 路**达到峰值 **97.9 tok/s**（2.96 倍），增到 169 路时为 95.9。Llama-3.1-8B 在 **75 路**达到 **102.0 tok/s**（7.84 倍），增到 79 路时为 100.8。这里测的是缓存已填好的稳态解码，同时预填充还会占用额外显存。

  仓库还补测了 64 层 Qwen3-32B（128 倍压缩）。LongBench 为 49.62 对 49.33（100.59%），32K RULER 两边都是 100%。在 96 GiB Blackwell 上，320 路达到峰值 **160.3 tok/s**（2.87 倍），336 路时为 149.9 tok/s。

  **许可也有条件。** KVBits 使用 `MITNC-1.0`（MIT + NO CLAUDE）。条文允许排除范围外的使用者按条件修改和商用，要求再分发保留声明与限制，并排除 Anthropic 及其相关产品和服务，禁止第三方向这些服务提供仓库内容。

**路线 B，把冷数据卸到硬盘。** HorizonKV 可以直接挂载到已有模型上。以 Apple Silicon 的 MLX 为例，它通过 `F_NOCACHE` 把冷 `int8` 缓存块写入 NVMe SSD，GPU 保留热窗口和解码工作集。仓库另有实验性 CUDA 与 vLLM 适配器，可选用 AES-256-GCM 加密冷数据。

12 月 26 日首发帖中的 10 MiB 和 60.4 tok/s 都能在[首版记录](https://github.com/ashhart/HKV/blob/2cef2c7a1019070f5b498ab75566572eb8b85f57/reports/phase8_qwen4_35b_1m_receipt.json)里找到。那次 8 个检索目标只答对 6 个，10 MiB 也没包括解码工作集。再看 M5 Max 128 GiB 上 `Qwen4-35B-A3B-4bit-text` 的[原生基线](https://github.com/ashhart/HKV/blob/v0.3.0/reports/phase8_qwen4_35b_stock_1m_receipt.json)和 [v0.3.0 记录](https://github.com/ashhart/HKV/blob/v0.3.0/reports/phase10_v030_1m_receipt.json)，上下文同为 1,048,576 个 token。

- **内存。** 10 层全注意力的活跃 GPU KV 从 25.00 GiB 降到 **51.83 MiB**，约缩小 494 倍。另有 30 层线性注意力状态 61.55 MiB，合计 113.38 MiB。SSD 占用 10.71 GiB。计入权重等开销，MLX 报告的 GPU 内存峰值从约 57.6 GiB 降至约 32.2 GiB，降幅约 44%。
- **时间。** 预填充耗时 **40 分 03 秒**，速度 **436.4 tok/s**，为原生 554.3 tok/s 的 78.7%。已有会话另算，保存用时 8.81 秒，按测试条件重新打开到首个 token 只需 874.1 毫秒。

  v0.3.0 连续生成 256 个 token 时，每层间隔 32 个 token 错峰异步刷新，10 层共刷新 80 次，达到 **82.98 tok/s**，单步延迟的第 99 百分位（p99）为 **15.60 毫秒**。原生基线每步刷新，速度 36.4 tok/s。

  若要比较每步刷新，实测表引用的是 [v0.2.1 的同步读盘试验](https://github.com/ashhart/HKV/blob/d710a7cc35360f8bf12a35a313c41e9d834de11a/reports/phase8_qwen4_35b_1m_receipt.json)。该次生成 64 个 token，速度为 **12.7 tok/s**。不能据此推算 v0.3.0 在相同条件下的速度。
- **质量。** 百万上下文里埋入 8 条信息，v0.3.0 和原生都答对了 8 条。另一次 [64K 多文件检索](https://github.com/ashhart/HKV/blob/v0.3.0/reports/phase9_coding_agent_qwen4_64k_receipt.json)里，HorizonKV 答对 9/12，原生 10/12。这项测试只要求找出代码里的信息，没有让模型改代码。

  另一款模型 Qwen3-30B-A3B 在 256K 下的「5.1 倍」来自纯 GPU 路径，58.6 对 11.5 tok/s。首发帖把 100% 召回明确标在 128K，那一轮是 10/10。

  同样开 NVMe、同样是 256K，[流式预填充](https://github.com/ashhart/HKV/blob/v0.3.0/reports/phase8_qwen3_30b_moe_receipt.json)测得 26.5 tok/s、**0/8**，[逐层预填充](https://github.com/ashhart/HKV/blob/v0.3.0/reports/phase9_groundbreaking_receipt.json)则为 24.1 tok/s、**8/8**。后者的解码只测了 15 个 token，期间没有触发刷新。

**社区反馈**

- **不同版本的数字不能拼在一起。** `@colinchen4`（[原帖](https://x.com/colinchen4/status/2137163580042862795)）表示自己查过 `HorizonKV` 4 个公开提交与 JSON 收据，没重跑 35B 百万上下文实验。他指出，热传的 10 MiB、60.4 tok/s 和 8/8 没在同一次测试里出现过。
- **错峰贡献了多少？** `@milhouscc`（[原帖](https://x.com/milhouscc/status/2137035227394687280)）指出，单会话中，单步解码 p99 从 **82.96 ms** 降到 **21.97 ms** 时，系统只是把刷新错开到每步最多一层。再开启异步预取才降至 **15.60 ms**。按首尾相减，约九成降幅来自错峰。相比集中刷新，最终的单步中位数从 10.75 ms 升至 11.60 ms。
- **多会话共用一块硬盘会怎样？** `@IamNotTheDoer`（[帖一](https://x.com/IamNotTheDoer/status/2137238060823683450)、[帖二](https://x.com/IamNotTheDoer/status/2137239087819977139)）追问 256K 指标口径与多会话共享 SSD 争抢。`@ashxhart`（[回一](https://x.com/ashxhart/status/2137243266147811482)、[回二](https://x.com/ashxhart/status/2137243265636180080)）确认 256K 流式测试为 0/8。作者还说，15.60 ms 衡量的是单步解码延迟，单次刷新延迟、连续生成一千多个 token 及多会话争用同一硬盘的表现仍要另测。

  `@joemc1470`（[回复](https://x.com/joemc1470/status/2137312560227459581)、[实测](https://x.com/joemc1470/status/2137308773580460261)、[补充](https://x.com/joemc1470/status/2137309002467799387)）受此启发，走了另一条路。他用改过的 `llama.cpp` 在 11 GB 的 GTX 1080 Ti 上运行 T-Qwen4-35B-A3B，上下文 989,496 个 token，解码平均 39 tok/s，首次读入花了 94 分钟。他明确说这次没有用 HorizonKV。

> **工程启发** 估算一张卡能同时服务多少用户，先看 KVBits 在目标批量下的总吞吐、单路速度和预填充峰值，还要算训练和许可成本。打算在本机反复打开超长会话，则可用 HorizonKV 的首次读入、冷恢复、每步刷新速度和业务检索命中率来做取舍。

---

### 3. Le Don 拆解持久化 Agent 的 36 项机制，谁来验收模型的提议？

- **来源** Le Don（`@LeDonTizi`，2026 年 12 月 26 日发布）· X 长文 [*The whole design of a persistent agent like Claude Duet, Dots or Muse*](https://x.com/LeDonTizi/status/2136875705434530143)（约 9.9 万浏览、708 赞、2,108 收藏）· 配套免费公开课 [`melboucierayane.com/courses/persistent-agents`](https://melboucierayane.com/courses/persistent-agents)
- **标签** `Harness 论文` `Agent 工作流` `Context Engineering`

2026 年 12 月 26 日，独立开发者 Le Don（`@LeDonTizi`）发表长文，将「关掉 App 后仍持续运转的持久化 Agent」拆解为 **8 大层面、36 项底层机制**。

作者开篇明言不掌握 Claude Duet、Dots 或 Muse 内部源码，这是基于数据库、操作系统与分布式系统原语搭建的参考架构。它假设一台机器、一位主人。机器关机后，外部监控只能发出警报。

![持久化 Agent 参考架构图。用户消息触发与定时心跳触发两条入口汇入确定性 Harness 守门层（含 1 进程外状态、2 原子落盘与锁、3 跨会话游标、4 崩溃即恢复、5 独立子 Agent、6 权限与防投毒、7 自主与预算、8 灰度放行门槛共 8 大工程防线），右侧无状态 LLM 模型仅生成不可信结构化提议，底部由 POSIX 原子文件系统、Outbox 外部幂等接口与死人开关外部监控托底](/asset/digest/2026-12-28/persistent-agent-harness.webp)

**模型负责提议，确定性程序（Harness）负责校验、提交和执行。** Le Don 假设进程可能随时被中断，写入要等磁盘确认才算持久，消息可能重发或丢回执，多个进程可能同时写入，模型输出也可能有误。以下六处设计体现了这些假设。

- **短周期运行与原子替换。** 用短任务处理事件，状态留在进程外。先把新状态写入同目录的临时文件，刷盘（`fsync`，macOS 用 `F_FULLFSYNC`），再原子替换并刷新目录。用 `flock` 把读取、修改、写回包进同一把锁。调用模型时释放锁，避免其他任务一直等。
- **跨会话游标与带理由的压缩。** 用类似 Kafka 消费者位点的游标记录会话读到的日志偏移量，且**在调模型前记下终点 `E`，成功答复后才推进到 `E`**（避免漏掉调用期间新进来的消息）。上下文压缩前须先抽取「决策、理由、试过什么、观察到什么」单独保存，免得新会话再走一遍已否决的路。
- **「启动即恢复」与 `SIGKILL` 混沌测试。** 不写依赖优雅退出的清理钩子，每次启动先扫描未答问题、未落账请求和孤儿 Worker。验证时须用外部测试进程在两次落盘之间发真 `SIGKILL`，让进程来不及执行 `finally`，再故意删掉锁或幂等键确认测试本身确实会挂。
- **由代码核对实际读过什么。** 子 Agent 报告「未发现问题」时，Harness 在模型之外统计打开过的文件、行号和错误，与任务要求逐项对照。有漏读就标为不完整。进程持有的独占锁只能证明它还活着，要识别卡死还需要心跳或超时。
- **防记忆投毒与凭据隔离。** 按这套设计，外部网页、文件与工具返回只能用来回答当轮问题，**不能写入长期规则**——任何持久记忆必须引用用户亲口发过的原句并由代码校验来源。API 密钥留在钥匙串里，模型只能调用带固定域名与窄权限的命名操作，绝不把凭据塞进上下文。
- **定时检查与上线条件。** 先用零 Token 成本的代码判断目标谓词，仅在由真转假时才调模型诊断。只搜报错日志会在任务没跑时误报正常，必须要求带截止时间的正面产物证据并配外部死人开关。

  统计上，按「三法则」（Rule of Three），同一配置下 `n` 次独立运行零故障，失败率的单侧 95% 置信上限约为 **`3/n`**。连续 30 晚零事故，上限仍约为 10%。300 次才降至约 1%。换模型、改提示词或改工具后，要对新配置重新计数。

图里的「24 小时」限制的是滑动窗口内无人值守的**运行次数**。单次成本还要另设上限。作者建议先设预算，再让系统无人值守运行。开放写权限前，先让审批绑定到人看过的具体内容。

**社区反馈**

- **反驳「几天就能搭出来」的发布帖说法。** `@MrKingLollipop`（[原帖](https://x.com/MrKingLollipop/status/2136947356687900864)）直言哪怕基于 OpenCode 也不可能在几天内做出接近完整体验的持久化 Agent。`@LeDonTizi`（[回复](https://x.com/LeDonTizi/status/2136950120059183182)）解释，自己从零摸索也花了近两个月，所谓「几天」是指吃透蓝图后复用模板出初版。
- **审批还能不能沿用？** `@ResetTor`（[原帖](https://x.com/ResetTor/status/2136994941029294467)）指出商业化常驻产品最难啃的往往是独立外发审核层（如独立安全分类器或 Sentinel 监控），自建最易漏掉这一环。

  `@098uyiubgvgcss`（[原帖](https://x.com/098uyiubgvgcss/status/2137101120380272848)）追问，如果审批引用的原始记录后来被删改、只剩一条 Agent 摘要，原审批还应不应该有效？
- **把上一次失败的原因留下来。** `@Dexen_Liu`（[原帖](https://x.com/Dexen_Liu/status/2136981305309159579)）说，目睹两个 Agent 一下午反复互相撤销对方的重试逻辑后，他现在强制每条决策备注必须写明「上次具体坏在哪儿」，否则后面的会话只会把它当成可选建议。

> **工程启发** 拿这份清单做自检，可以先选一个每天都会跑的任务。故意让它漏跑一次，看看系统能否在约定时间发现缺失的产物。再让一个子任务跳过必读文件，看看总报告能否指出缺口。最后关掉进程再重启，确认已经发出的通知没有重复发送。

---

## 二、开源动态与行业观察

### 4. OpenAI 发布 8 篇强 BSD 相关预印本，11 项 Lean 声明覆盖了什么？

- **来源** OpenAI 公开数学仓库 [`openai/math` 2026 年 12 月 25 日更新日志](https://github.com/openai/math/blob/main/history.md#december-25-2026) · [Family 387 目录与摘要](https://github.com/openai/math/blob/main/CONTENTS.md#family-387) · [11 项 Lean Comparator 范围说明](https://github.com/openai/math/blob/main/lean/docs/387.md) · Dan Roberts（`@danintheory`，[官宣帖](https://x.com/danintheory/status/2137083755848438014)，约 74.3 万浏览、3,250 赞）· Greg Brockman（`@gdb`，[转发帖](https://x.com/gdb/status/2137109245749575957)，约 16.0 万浏览、2,891 赞）
- **标签** `行业观察`

OpenAI 在 2026 年 12 月 25 日的更新日志中列出 **Family 387 的 8 篇预印本**，声称给出任意数域上阿贝尔簇的 Birch–Swinnerton-Dyer（BSD）完整公式。12 月 27 日，研究员 Dan Roberts 和总裁 Greg Brockman 在 X 上介绍了这批成果。

**比上一批多了什么？** 12 月 19 日的 Family 386 共 4 篇。就有理数域上的椭圆曲线而言，作者报告了秩猜想的证明，一般情形的首项系数仍未确定。那批论文还涉及椭圆曲线及其对称幂的黎曼猜想、数域上阿贝尔簇的 Tate–Shafarevich 群有限性，以及整体函数域上的完整 BSD 公式。

12 月 25 日的 8 篇包括 *Synthetic arithmetic cohomology I–IV* 四部曲，以及关于 Artin 全纯性、有理数域强 BSD、数域上阿贝尔簇的 BSD 和 Artin 扭转等变 BSD 的 4 篇。

通俗地说，前一个问题是 `L` 函数在 `s=1` 处有几阶零点，后一个问题是泰勒展开中第一个非零系数究竟是多少。这次作者声称，用合成算术上同调中的体积比较确定消失阶和首项系数的绝对值，再证明未扭转情形的首项系数为正。一般扭转情形的相位公式和整系数等变 Tamagawa 数猜想仍开放。

仓库同日还给 12 月 19 日的 Tate–Shafarevich 群有限性论文第 479 页命题 18.3 的生成元计数补了一句勘误（声明定理结论不变）。

**形式化的范围。** [Lean 说明](https://github.com/openai/math/blob/main/lean/docs/387.md)列出 **11 项 Comparator 声明**。这些是供核对的目标命题。比如 [NumberFieldBSD](https://github.com/openai/math/blob/main/lean/ComparatorChallenges/NumberFieldBSD.lean#L626-L631) 同时写出了消失阶和首项系数，[Artin 扭转一项](https://github.com/openai/math/blob/main/lean/ComparatorChallenges/EquivariantBSDRank.lean#L180-L189)只给出消失阶。

有理数域上的椭圆曲线另有两个版本，采用最小方程的 StrongBSD 和以有理点群有限生成为假设的 [FCStrongBSD](https://github.com/openai/math/blob/main/lean/ComparatorChallenges/FCStrongBSD.lean#L223)。清单还包括 Sato–Tate 等分布等结果。

[最后一项](https://github.com/openai/math/blob/main/lean/ComparatorChallenges/KatoMainConjecture.lean#L761-L774)涉及有理数域椭圆曲线的 zeta 类，给出在不含 2 的高度一素理想处的长度公式。仓库说明，要把由周期刻画的类与 Kato 的原始类认作同一对象，仍需 **Lean 之外的比较结果**。

OpenAI 在 [README](https://github.com/openai/math/blob/main/README.md) 中把这些文稿称为**原始研究数据**。约 4,000 道题、每项结果平均约 3 小时 ChatGPT Pro 思考算力，描述的是未公开模型的整批评估。仓库没有单列这 8 篇的耗时。

这里核对的是仓库列出的命题与范围，未独立运行 Lean 或审定证明。[克雷数学研究所的规则](https://www.claymath.org/millennium-problems/rules/)要求，解答须在符合条件的出版物上发表，发表后至少经过两年，并获全球数学界普遍认可，研究所才会考虑授奖。

**社区反馈**

- **对新概念的质疑。** 数学教授 Alvaro Lozano-Robledo（`@mathandcobb`，[帖一](https://x.com/mathandcobb/status/2137287779046641682)、[帖二](https://x.com/mathandcobb/status/2137290013981475247)）质疑「合成算术上同调」到底是不是上同调。他担心，让 `H¹` 的长度对应零点个数，可能只是把 Weil 显式公式重新包装，并将其与 Weil 正定性和 Connes–Consani 的研究路线相提并论。这是他的初步评价。
- **也有人准备细读。** 法国数论学家 Pierre Colmez（`@ColmezPierre`，[原帖](https://x.com/ColmezPierre/status/2137115701173538855)）看到标题时感叹「也许 AI 真的开始懂点什么了」。

  日本数学家梅崎直也（`@unaoya`，[帖一](https://x.com/unaoya/status/2137170793675346164)、[帖二](https://x.com/unaoya/status/2137160836523409905)）将其比作「格罗滕迪克式的节日」，并已排定 12 月 28 日起连续两天直播研读。
- **AI 社区吐槽「作业量反向暴涨」。** `@cloneofsimo`（[原帖](https://x.com/cloneofsimo/status/2137221508863013073)）感叹每部数百页的系列论文正在动摇「AI 不会做严肃理论建构」的旧说法。

  `@zjasper`（[原帖](https://x.com/zjasper/status/2137118438791479573)）打趣「本以为 AI 是替人写作业的，现在反过来给数学家布置 8 篇圣诞作业」。`@beffjezos`（[原帖](https://x.com/beffjezos/status/2137325997716394243)）则调侃 OpenAI 连篇正式博客都懒得写，只在 GitHub 随手推个提交。

> **工程启发** 看一份形式化结果，可以先抄下待证命题，再圈出假设，对照论文摘要逐项核查。这里「扭转后的消失阶」和「扭转后的首项系数」只差几个字，却需要不同的论证。读软件测试报告时也可以这样做，先看断言到底检查了什么，再看它过没过。

---

### 5. Armin Ronacher 年终反思，写得快了，验证能跟上吗？

- **来源** 2026 年 12 月 26–27 日的四组文章与讨论
  - Armin Ronacher（`@mitsuhiko`，Flask 创建者、Pi 项目参与者）[年终博客《Endings and Beginnings》](https://lucumr.pocoo.org/2026/12/27/endings-and-beginnings/)与 [X 发布帖](https://x.com/mitsuhiko/status/2137142424019615982)（约 13.1 万浏览、1,457 赞、1,400 收藏）
  - Claude Code 负责人 Boris Cherny（`@bcherny`）[老代码库隔夜补 CI 护栏提示词](https://x.com/bcherny/status/2136982002243101156)（引用其[原回复](https://x.com/bcherny/status/2136639215517786301)，合计超 67 万浏览、8,400 收藏）
  - Theo（`@theo`）[支持「原厂配置」发帖](https://x.com/theo/status/2136900444899205232)（约 26.3 万浏览、3,916 赞）引用 OpenCode 核心开发者 Dax（`@thdxr`）[原帖](https://x.com/thdxr/status/2136838792271282384)
  - Google AI Studio 团队成员 Logan Kilpatrick（`@OfficialLoganK`）[预告从外部 Coding Agent 免费部署](https://x.com/OfficialLoganK/status/2137237622418530322)（约 33.9 万浏览、7,050 赞）
- **标签** `Agent 工作流` `行业观察`

12 月 27 日，Armin Ronacher 在年终博客中修正了自己年初的判断。随着人逐渐退出一部分执行环节，他越来越常看到开发者在等编译和测试。他希望以毫秒计的验证，现实中往往得等几分钟。

**今年做出了什么？** 1 月，他还认为模型能力已经见顶。到年末，他列出了自己在过去三个月里完成的项目，包括 Python 和 JavaScript 的新实现、路由器定制固件和自研操作系统。他还让旧 iPhone 跑起了 Linux，用自己做的软件替代了一些原本付费使用的工具，包括 Photoshop 和 Premiere。

他和孩子们一起做了几款 3D 游戏。但当一个周末就能做出一款像样的游戏，他开始重新思考哪些成果值得投入。很多项目他甚至没传到 GitHub。他觉得这一年最有分量的，仍是自己在 **Pi 和 Roam** 上投入的时间。

他举了两个例子。新语言 Blood 用两个月写出约 150 万行代码。一些为 Agent 设计的新语言，编译器输出和文档也越来越精简，人反倒难读。对不愿或无法使用 Agent 的开发者，这会成为门槛。

另一边，Rust 等依赖人工精审与 RFC 共识的经典开源社区正面临两难。他呼吁选择旁观的开源老友重新入场——别让算力巨头垄断关于开放权重、公共品保护与下一代数字教育的讨论（该文在社区 Lobsters 的讨论帖随后被版主删除，[Armin 追评](https://x.com/mitsuhiko/status/2137231904504156254)）。

**Boris Cherny 用历史故障检验新规则。** 他建议让 Claude 遍历旧代码库里的缺陷和回归记录，优先用类型检查和 Lint 规则把防线加进持续集成（CI）。目标是拦下 90% 的历史故障。据他自述，在 Claude Code 仓库里跑一晚，做出的检查能覆盖约 **30%–40%**。这项回顾没测未来故障会减少多少。

**默认配置能用到什么程度？** Dax 说，团队用默认配置的 OpenCode 交付产品。Theo 也说，自己用原版 Claude Code、Codex 和 Antigravity，加约 6 个固定工作流技能，由 T3 Code 统一调度。他观察到，身边一些热衷深度定制的人很少交付成品。

**Google AI Studio 正在测试免费部署。** 12 月 27 日，Logan Kilpatrick 预告，开发者将能从 Antigravity、Codex、Claude Code 和 OpenCode 等工具免费部署应用到 Google AI Studio。发帖时功能处于早期测试，帖中没有说明免费额度、支持的技术栈和自定义域名条件。

**社区反馈**

- **赞同「拉老友入场」，但反对「不再看代码」。** 资深游戏引擎程序员 Forrest Smith（`@ForrestTheWoods`，[帖一](https://x.com/ForrestTheWoods/status/2137256417069510723)、[帖二](https://x.com/ForrestTheWoods/status/2137256867160342608)）力挺 Armin 劝说拒绝 AI 的老工程师尽快试水，但明确反对「不看代码」。他说自己每次看了代码，都能给出让 Agent 大幅改进的建议。

  `@tryncharles`（[原帖](https://x.com/tryncharles/status/2137300583212273836)）则警示离开 AI 就解释不清自家架构的「认知债务」。
- **从哪里找历史缺陷？** 针对 Boris 的隔夜提示词，`@sandislonjsak`（[原帖](https://x.com/sandislonjsak/status/2137138753890079036)）指出十年老仓一半提交信息都叫 `fix` 和 `fix final`，拿已关闭的缺陷单（closed tickets）当输入比只翻 Git 提交日志靠谱得多。

  `@nicomanzaneque_`（[原帖](https://x.com/nicomanzaneque_/status/2137103308196130846)）提醒 AI 补出的测试容易隐式依赖当前系统日期，必须把时间锁死在测试里。
- **什么时候值得定制？** 在相关讨论中，`@LedianBuilds`（[原帖](https://x.com/LedianBuilds/status/2137285761363738639)）想试一个办法，同一件事先手动做三次，再决定要不要写技能，接下来三次再看能否省时。`@agzans`（[原帖](https://x.com/agzans/status/2137077080949137503)）认为模型一升级，很多精心调过的技巧就会失效。

  谈到免费部署，`@rubenssoto_ai`（[原帖](https://x.com/rubenssoto_ai/status/2137331052259525057)）评价 Google 借托管层打了一手漂亮的木马计。`@rickcuri`（[原帖](https://x.com/rickcuri/status/2137328113910751689)）提醒，应用上线第二天，鉴权、密钥、自定义域名和回滚才是考验。

> **工程启发** 先挑一张已经关闭的缺陷单，把出错前后的提交各跑一遍。新检查能拦住旧错，又能放过修正版，才算补上了一道有用的检查。再量一次它让每轮验证多等了多久。
