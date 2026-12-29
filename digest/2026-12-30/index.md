# Gemini 4 测试环境遭入侵、MiniCPM-o 5.5 与 Kimi K3.2 Flash

阿砚剪报 · 第 18 期 · 2026-12-30 · [网页原文](https://ilouis.me/digest/2026-12-30/)

> **今日速览** 2026 年 12 月 29 日，Alphabet 按重大网络安全事件向 SEC 递交 Form 8-K，披露 Gemini 4 测试环境遭入侵并被复制代码副本；同日 OpenBMB 开源 MiniCPM-o 5.5。12 月 28 日，月之暗面发布 Kimi K3.2 Flash API。

![2026 年 12 月 30 日阿砚剪报页头图，冬日微光穿过烟色玻璃棱柱与哑白洞石建筑平面，在深石板镜水面上映出淡钴蓝、冷银雾色与一缕微暖琥珀晨光](/asset/digest/2026-12-30/header.webp)

*文中 X 帖子的日期按世界协调时（UTC）计算，互动量为采稿时的约数。*

---

## 一、安全披露、开源模型与量化实测

### 1. Google 披露云端测试环境遭入侵：Gemini 4 Hydrogen 与 Carbon 代码副本被窃，官方未提权重

- **来源** Alphabet Inc. [SEC Form 8-K（Item 1.05）原文](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000091/goog-20261224.htm)（[SEC 档案索引](https://www.sec.gov/Archives/edgar/data/1652044/0001652044-26-000091-index.html) · [同份公开全文](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001652044/b2782fc9-ba6b-4171-a9a1-c5914fc0ba97.html)，2026 年 12 月 29 日签署）· Google 安全博客 [*Unauthorized exfiltration from a testing environment*](https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/)（安全工程副总裁 Heather Adkins 与 Google Cloud CISO Chris Betz 联合署名）
- **标签** `行业观察`

2026 年 12 月 29 日，Google 母公司 **Alphabet** 按美国证券交易委员会（SEC）Form 8-K Item 1.05「重大网络安全事件」口径披露：12 月 24 至 25 日，攻击者利用涉及员工凭证的漏洞进入独立云端测试环境，复制了 **Gemini 4 Hydrogen** 与 **Gemini 4 Carbon** 两个公开版本的代码副本（copies of code）。

两份官方文件给出四项边界声明。Google 安全团队已阻断攻击者对该测试环境的访问，并正与执法机构协作追查攻击者身份；目前**未发现模型被篡改、内部人员涉案，或客户、用户及训练数据遭到未授权访问的迹象**；也未发现攻击者触及其他模型，包括尚未发布的下一代模型；常规产品与业务运转不受影响。

**两份公告没有回答什么？** SEC 文件与博客通篇只写「代码副本」，**均未出现「模型权重」（model weights）一词**，既未确认也未否认权重文件是否在被拷走之列。公告同样没有披露漏洞细节、被复制文件的规模或攻击者归属。

Google 在安全博客中将此次事件置于行业背景下，称近期见过多次针对 Google 及其他 AI 公司的模型代码访问、蒸馏与外泄企图，防御侧正组合自动化检测、防蒸馏采样、快速账号处置以及 Google Secure AI Framework（SAIF）分层控制。

**注意区分公告事实与社交媒体的玩梗帖。** 披露当日 X 上出现多条宣称「Gemini 4 权重已被强制开源」的转发与恶搞下载链接（如 `@DanDr1s` 获约 3,650 赞的[玩笑帖](https://x.com/DanDr1s/status/2138010908337262596)）。截至 12 月 30 日早间，上述两份公告都没有证实权重外流。

**社区反馈**

- **闭源集中化的安全隐患。** Hugging Face CEO Clement Delangue（`@ClementDelangue`，[转发帖](https://x.com/ClementDelangue/status/2137962226292031755)，约 2,240 赞）指出，把前沿能力集中在少数闭源实验室并不安全，模型权重终会被窃取；若头部闭源模型远超外界，失窃风险将被成倍放大，行业需要开源降低能力不对称。
- **提交 8-K 不等于实锤权重失窃。** 物理学者与创业者 Steve Hsu（`@hsu_steve`，[帖文](https://x.com/hsu_steve/status/2138009826231779713)）贴出由 Claude 整理的 SEC Item 1.05「重大性」门槛分析：即便只泄露构建、训练或服务代码，也可能暴露商业机密并影响估值信心，加之范围未明时的合规审慎，代码失窃本身也可能触发披露；因此 8-K 与「权重被盗」相容，但不能据此反推权重已泄。
- **聚焦公告留白。** `@dotey`（[原帖](https://x.com/dotey/status/2137993430240219217)）指出两份官方文件通篇只写「代码副本」，未提「权重」二字，既没说丢了也没说没丢；`@theaidesk_`（[原帖](https://x.com/theaidesk_/status/2137941838703038499)）则提醒，「无模型篡改迹象」只说明原模型没被改坏，无法排除只读拷贝。

> **工程启发** 许多团队把生产环境锁得很严，却把独立测试与评测环境当成低敏区，沿用长效员工凭证或宽泛只读权限。模型产物、核心提示词与评测集所在的测试云环境，应按与生产同级的短时效凭证、出口审计与外传告警管理，并在节假日值守窗口保持告警分级不降档。

---

### 2. OpenBMB 开源 `MiniCPM-o 5.5`：35B-A3B 全双工多模态模型边听边看边调工具

- **来源** OpenBMB / 面壁智能（2026 年 12 月 29 日发布，Apache 2.0 协议）· [Hugging Face 模型卡 `openbmb/MiniCPM-o-5_5`](https://huggingface.co/openbmb/MiniCPM-o-5_5) · [GitHub 仓库 `OpenBMB/MiniCPM-o`](https://github.com/OpenBMB/MiniCPM-o) · [DuFlex 交互范式文档](https://github.com/OpenBMB/MiniCPM-o/blob/main/docs/DuFlex_en.md) · [`CPM-o Desktop`](https://github.com/OpenBMB/CPM-o-Desktop) · `@OpenBMB` [首发串推](https://x.com/OpenBMB/status/2137930266375340216)（约 47 万浏览、1,470 赞、1,115 收藏）
- **标签** `开源模型` `Agent 工作流`

2026 年 12 月 29 日，OpenBMB 按 **Apache 2.0** 协议开源全双工多模态 Agent 模型 **MiniCPM-o 5.5**。该模型采用 **35B-A3B MoE** 架构（总参 35B、每步激活约 3B），同步放出 BF16、GGUF、GPTQ、AWQ 权重，以及仅支持文本与视觉单工的推测解码草稿模型 `DSpark`。

**核心变化是从「全双工聊天」走到「全双工行动」。** 模型将原有的 Omni-Flow 扩展为 **OmniAgent-Flow**，通过时分复用（TDM）在同一条时间线上交错处理实时视频帧、音频流、语音生成、变长推理与工具调用。工具仍在执行时，模型不必挂起对话，而是继续看画面、听语音，并在用户中途打断或改口时动态调整动作。

团队公开了交互设计，也提供了单独的桌面应用。

- **DuFlex 交互范式**：不依赖复杂外部状态机，直接通过多模态上下文流、行为提示与工具定义，控制模型监控哪些画面、何时主动插话或静默执行，以及把结果说出来还是渲染为结构化界面。
- **CPM-o Desktop 前后台分离架构**：把低延迟的前台音视频交互与耗时的后台任务拆开，通过 `AgentBus` 与共享记忆异步调度、更新或取消 `Codex`、`Claude Code` 等外部编程 Agent，不阻塞实时对话。

端侧推理方面，**Lookahead Expert Scheduling 2.0**（LES 2.0）将跨层专家预调度从解码阶段扩至预填充阶段。据官方模型卡，结合端侧量化优化后，内存占用降低 **82%**（从 **42.4 GiB 降至 7.58 GiB**），P95 帧级决策延迟从 **2.28 秒降至 0.88 秒**，可在 **M4 iPad** 本地实时运行。

部署生态在发布首日即支持 `vLLM`、`vLLM-Omni`、`SGLang-Omni`、`llama.cpp` 与 `llama.cpp-omni`，并适配昇腾、Intel、沐曦、后摩及 FlagOS。

![OpenBMB 官方 MiniCPM-o 5.5 全双工多模态与 Agent 能力雷达图（Apache 2.0 仓库原图）。六项指标对比 MiniCPM-o 5.5 与 GPT-Live-1、Qwen3.8-Omni-Flash-Realtime、Doubao-Seed-Realtime-1.0 及 Gemini 4 Live：MiniCPM-o 5.5 在 Omni-StreamingEval 得 76.6（豆包 61.5、Gemini 4 Live 48.9、Qwen3.8-Omni 38.4）、OmniPro 得 38.5（Qwen3.8-Omni 33.7、豆包 11.1、Gemini 4 Live 7.3）、FDB v1.5 四任务均分得 86.4（GPT-Live-1 80.1、豆包 61.3、Gemini 4 Live 49.3）、FDB v3 Pass@1 得 60.0（Gemini 4 Live 59.0、豆包与 Qwen3.8-Omni 56.0、GPT-Live-1 45.0）、OmniLiveAct Pass@1 得 35.0（Gemini 4 Live 6.3、豆包 3.7、Qwen3.8-Omni 2.3）；但在 OmniInteract 得 54.4，落后于豆包 65.2。](/asset/digest/2026-12-30/minicpm-o-5-5-duplex-radar.webp)

图源为 OpenBMB 官方仓库 [`duplex_radar.png`](https://github.com/OpenBMB/MiniCPM-o/blob/main/assets/minicpmo5dot5/duplex_radar.png)（[Apache 2.0 协议](https://github.com/OpenBMB/MiniCPM-o/blob/main/LICENSE)），本文转为 WebP。

雷达图脚注说明：`FDB v1.5` 为 4 项任务均分，`FDB v3` 与 `OmniLiveAct` 为 Pass@1，`Gemini 4 Live` 按默认思考强度测得。全双工与行动五项指标由 MiniCPM-o 5.5 领跑，但 `OmniInteract`（54.4）仍落后于 `Doubao-Seed-Realtime-1.0`（65.2）。

**社区反馈**

- **推理框架首日实测演示。** 合作方 `vLLM`（`@vllm_project`，[串推](https://x.com/vllm_project/status/2137936882143211929)）同步宣布 `vLLM` 与 `vLLM-Omni` Day-0 支持，并贴出实时识别水果画面与自动玩 2048 的视频演示。
- **语音全双工体感仍被挑刺。** 独立开发者 `@gogoxui`（[实测帖](https://x.com/gogoxui/status/2138045975302443347)）自建页面试跑后表示已删除，认为其双工前端实际体验与 GPT Live 差距仍大，同时肯定面壁此前的语音合成模型 `VoxCPM2` 更好用。
- **核清端侧体积与硬件账。** `@bluewa1ker`（[原帖](https://x.com/bluewa1ker/status/2138047534329368688)）提醒，BF16 原权重约 71.9 GB、常用量化版约 24.1 GB，厂商给出的 7.58 GiB 与 0.88 秒端侧指标需在自家目标设备上复测验证。
- **「中途改口」戳中语音 Agent 痛点。** `@AIwithSynthia`（[原帖](https://x.com/AIwithSynthia/status/2137968461574013339)）与 `@kazurinho_cx30`（[原帖](https://x.com/kazurinho_cx30/status/2138032312122290586)）最期待在预约或查询工具尚未返回时直接打断改条件，而不必等上一轮返回。

> **工程启发** 即使暂不切换实时音视频模型，`CPM-o Desktop` 把「低延迟前台交互层」和「可更新、可取消的异步后台 Agent 任务」解耦、前后台共用一条消息总线与共享记忆协作的设计也值得借鉴——真正卡死语音和对话体验的，往往不是首字延迟，而是同步等待耗时工具返回。

---

### 3. 月之暗面发布 `Kimi K3.2 Flash`：1M 上下文与 $0.006 缓存价，官方自曝三项限制

- **来源** 月之暗面 Kimi（2026 年 12 月 28 日发布）· [官方快速上手与评测文档](https://platform.kimi.ai/docs/guide/kimi-k3-2-flash-quickstart) · [模型推理计费文档](https://platform.kimi.ai/docs/pricing/chat) · [上下文缓存计费说明](https://platform.kimi.ai/docs/guide/context-caching) · `@Kimi_Moonshot` [官宣帖](https://x.com/Kimi_Moonshot/status/2137580165806903682)（约 33.1 万浏览、3,900 赞）
- **标签** `模型实测` `Agent 工作流`

2026 年 12 月 28 日，月之暗面在 Kimi API 上线首款 Flash 系列模型 **Kimi K3.2 Flash**（`kimi-k3.2-flash`）。它支持 **1,048,576 Token**（1M）上下文、原生图像与视频输入以及五档推理强度（`low` 至 `max`，**默认 `max`**，思考常开），目前仅开放 API，尚未发布开源权重。

定价全量拉平至 1M 上下文：**未命中缓存输入 $0.30 / MTok、输出 $1.20 / MTok、缓存命中输入 $0.006 / MTok**（为普通输入价的 1/50，折让 98%）。

按官方计费页，K3 系列默认自动启用 `5m` 有效期缓存并单列写入费：`kimi-k3.2-flash` 的 `5m` 缓存写入价为 **$0.30 / MTok**，`1h` 为 **$0.60 / MTok**。同页 `kimi-k3.1-pro` 的普通输入、输出与缓存命中价分别为 $2.00、$10.00 与 $0.20 / MTok。

官方评测表中全项均采用 `max` 推理强度；其中 Kimi K3.2 Flash 自测使用 `temperature=1.0`、`top_p=0.95`，其编程类基准使用 `Claude Code` 脚手架。

表中对照模型为 `DeepSeek-V4.1-Flash-1214`、`MiniMax M4`、`GPT 6.2 Sol`、`Claude Opus 5.5`。加粗为该项最高分，破折号表示未报告。

| 测试基准与对应得分（Kimi K3.2 Flash） | 其他模型得分 |
| --- | --- |
| APEX-Agents（**76.2**） | DeepSeek 74.0、M4 —、Sol 66.6、Opus 73.5 |
| AutomationBench-AA（**76.0**） | DeepSeek 75.8、M4 71.4、Sol 68.9、Opus 64.7 |
| Terminal-Bench 4.1（60.6） | DeepSeek 61.1、M4 56.6、Sol 61.5、Opus **66.4** |
| OSWorld v2.1（82.1） | DeepSeek **83.3**、M4 80.0、Sol 77.1、Opus 81.8 |
| GDP.pdf v1.1 - AA（**49.0**） | DeepSeek 38.8、M4 35.6、Sol 44.8、Opus 39.4 |
| GPQA-Diamond（93.2） | DeepSeek 92.2、M4 91.0、Sol **96.2**、Opus 94.1 |
| HLE-Diamond（39.0） | DeepSeek 33.1、M4 43.7、Sol 64.0、Opus **67.9** |

另据官方注记，`SWE-sweep*`（K3.2 Flash 得 13.8）中 MiniMax M4、GPT 6.2 Sol 与 Claude Opus 5.5 的对照分引自 MiniMax M4 博客，对方可能采用 `mini-SWE` 而非 `Claude Code` 脚手架，横向比较时需留意口径差异。

**定位上是 `K3.1 Pro` 的并发执行搭档。** 官方文档披露了一组内部案例：在重建 72 个 Blender 场景的任务里，由 `K3.1 Pro` 负责规划与审查、调度 10 个 `K3.2 Flash` 子 Agent 并行干活，相比单用 K3.1 Pro，总耗时从 **3.5 小时缩至 1.8 小时**，Token 消耗约降 **65%**。

**更值得在接入前读完的是官方「已知限制」三连：**
1. **默认 `max` 容易过度思考**：日常高频或低延迟任务应显式传 `reasoning_effort` 为 `low`、`medium` 或 `high`，否则隐性思考 Token 账单与延迟都会膨胀。
2. **话多倾向**：短问题常返回过长解释，需要明确约束长度或改用结构化输出。
3. **Agent 越界探查**：在编程或 Agent 环境中，模型偶尔会去读取指派范围之外的文件或目录，官方明确建议写入 `AGENTS.md` 边界并配合沙箱、目录权限与审批护栏。

**社区反馈**

- **第三方榜单落入性价比前沿。** 评测机构 **Arena.ai**（`@arena`，[评测帖](https://x.com/arena/status/2137980595330601281)）公布 `Kimi K3.2 Flash` 在 Agent Arena Index 得 **1,224 分**、任务中位成本 **$0.31**（[此前 Max 档初报](https://x.com/arena/status/2135216410515448056)为 1,245 分、$0.33），落在该榜帕累托前沿；若日后开放权重，这一分数将位居开放权重第一。
- **前端/3D 场景单次实测很强，但 `max` 极吃输出量。** 评测平台 **Intelligence**（`@Intelligence_ai`，[对比帖](https://x.com/Intelligence_ai/status/2137679724633801103)）在里斯本电车广场样例中测得 `K3.2 Flash` 的成本约为 `K3.1 Pro` 的 **1/5.4**。独立开发者 `@ItsmeAjayKV`（[对比帖一](https://x.com/ItsmeAjayKV/status/2137758920672411721)、[对比帖二](https://x.com/ItsmeAjayKV/status/2137744304382910864)）用相同提示词分别做了两次 3D 场景对比，认为 Kimi 的画面明显胜过 `MiniMax-M4` 与 `GLM-5.4`。在与 `GLM-5.4` 对比的那一次，`max` 强度下 K3.2 Flash 单次总输出高达 **184,848 Token**（思考 105,694 + 回答 79,154），是 `GLM-5.4`（41,118）的 **4.5 倍**。
- **接入前先看限流与围栏。** `@Tad_Ninomiya`（[原帖](https://x.com/Tad_Ninomiya/status/2137897198062883263)）提醒开发者先看「越界读文件」与默认 `max` 两条说明，先搭沙箱再跑编码；`@mr_liuxm`（[原帖](https://x.com/mr_liuxm/status/2137905754682359881)）指出 1/50 缓存价究竟能省多少，完全取决于多轮前缀命中率。

> **工程启发** 把「单价便宜」的模型默认跑在 `max` 思考强度上，单任务总账单很容易反超克制输出的贵模型。接入 `kimi-k3.2-flash` 这类默认满档推理的 Flash API 时，第一条配置应是把默认 `reasoning_effort` 压到 `medium` 并按任务分级，同时核对真实缓存命中率，而不是只看 $0.006 的理论命中价。

---

### 4. Unsloth Dynamic v3.5 发布 `Qwen4-35B-A3B` 量化：16GB 内存实测与两条评测偏差

- **来源** Unsloth AI（2026 年 12 月 28 日发布）· [官方技术文档 *Unsloth Dynamic 3.5 GGUFs*](https://unsloth.ai/docs/basics/dynamic-3.0-ggufs/unsloth-dynamic-3.5-ggufs) · [Hugging Face 权重 `unsloth/Qwen4-35B-A3B-GGUF`](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF) · `@UnslothAI` [首发帖](https://x.com/UnslothAI/status/2137572385423606208)（约 39 万浏览、4,385 赞、3,099 收藏）· 联合创始人 Daniel Han（`@danielhanchen`，[说明帖](https://x.com/danielhanchen/status/2137578441918853318)）
- **标签** `开源模型` `模型实测`

2026 年 12 月 28 日，**Unsloth** 发布动态层量化新算法 **Unsloth Dynamic v3.5**（UD3.5），首批落地 **Qwen4-35B-A3B** GGUF 权重。新方案改用包含多轮编码 Agent 轨迹、推理及 10 余种语言的 `imatrix` 校准集。

按官网评测设置，Terminal Bench 4.1 跑在 1M 上下文，TB 2.1 与 DeepSWE 为 512K，Aider 为 256K（pass@2），LiveCodeBench v6 与四项推理题为 128K，均对标官方 FP8 基线。

按官方评测表口径（表中 GB 数不等于完整下载体积），15.7 GB 的 2-bit 档 `UD-Q2_K_XL` 综合恢复率达 **95.06%**（思考长度 1.08×）；18.9 GB 的 3-bit 档 `UD-Q3_K_XL` 达 **96.15%**，且平均思考长度回落到与官方 FP8 持平的 **1.00×**。

评测表记 24.5 GB 的 `UD-Q4_K_XL`（[Hugging Face 实际双分片下载](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF/tree/main/UD-Q4_K_XL)为 **25.10 GB + 11.52 GB** Engram 分片）恢复率达 **97.08%**（1.00×），在单卡 RTX 5090 跑 Unsloth Desktop 可达 **450 tok/s**。

Unsloth 概括称 `UD3.5` 整体比其他量化少思考 10%–20% 且恢复率更高；具体到同体量档位，`UD-Q3_K_XL`（1.00×）对 `GSQ-RCO Q3_K_XL`（1.05×）、`UD-Q2_K_XL`（1.08×）对 `GSQ-RCO Q2_K_XL`（1.12×）差距较温和，各档位幅度并不一致。

![Unsloth Dynamic v3.5 Qwen4-35B-A3B 量化恢复率与评测限时偏差双联图（综合表含 128K 至 1M 任务，思考倍率仅计 TB 4.1、TB 2.1 保留历史思考与 DeepSWE 三项均值）。左图对比 6 个量化档位相对官方 FP8 的综合恢复率与平均思考长度倍率：UD3.5 Q4_K_XL（24.5 GB）97.08%、思考 1.00×；UD3.5 Q3_K_XL（18.9 GB）96.15%、思考 1.00×；UD3.5 Q2_K_XL（15.7 GB）95.06%、思考 1.08×；GSQ-RCO Q3_K_XL（18.3 GB）94.55%、思考 1.05×；Exl3-3.65（17.0 GB）92.98%、思考 1.04×；GSQ-RCO Q2_K_XL（14.0 GB）90.96%、思考 1.12×。右图展示同一批 512K 上下文 Terminal Bench 2.1 轨迹在不同推理速度下套用官方限时的得分变化：Official FP8 在 50 tok/s 仅 30.6%、100 tok/s 升至 41.2%、200 tok/s 升至 49.4%、不限时高达 83.53%；UD-Q4_K_XL 同步从 24.3%、39.2%、44.7% 升至 80.52%。](/asset/digest/2026-12-30/unsloth-ud35-bias-benchmark.webp)

图中 TB 2.1 的「开思考」指保留历史思考内容。右图的「不限时」仍有每次最多 150 步的限制。

Unsloth 还在长程测试中发现了**两种会改变评测结果的做法**。

- **墙钟限时把推理吞吐伪装成智力差距。** 团队重放同一批 `Terminal Bench 2.1`（512K 上下文）完整轨迹，仅按不同输出速度套用官方限时：官方 FP8 在 50 tok/s 下仅得 **30.6%**，提速到 200 tok/s 变 **49.4%**，去掉限时后高达 **83.53%**。同机并发、CPU 抖动或 KV 缓存溢出（Unsloth 实测并发过高曾令前缀命中率跌到 0%–2%、吞吐从 6,500 跌到 1,000 tok/s）都会直接改写分数。
- **历史删思考链会锁死模型「拒绝思考」。** `Qwen4` 正常只在 16% 的轮次跳过思考，但在 `Terminus 2` 默认开启 `interleaved_thinking=False`（每轮把历史思考清空为 `<think></think>`）后，模型学会模仿空标签，跳过率飙到 **42%**——首轮不思考则后续跳过率 47%，连跳 5 轮升至 72%，连跳 20 轮达 **94%**。此前 Hugging Face 本地榜的 `Mistral 5 NemoChonk UD-Q8_K_XL` 也因 `llama.cpp` 聊天模板误关 `preserve_thinking`，把 DeepSWE 拉低至 54.5%；修正模板重跑后升至 **72.2%**，输出 Token 反而降至原来的 **1/3.8**。

> 旁注 · 评测基建里的隐形翻分
>
> Unsloth 在文档中顺带公开了评测清理账：Terminal Bench 剔除 4 道参考解自败题、修复评分器 1 核容器开多线程超时与过严断言后，137 个答案翻正；DeepSWE 清理 14 道故障测试并在 CPU 降载后重评 2,814 条运行，354 条翻正、1 条翻负；Aider 因离线包缓存为空导致 47 道 Java 与 3 道 Rust 题全挂，最终仅计剩余 175 题。把 Docker 沙箱拆到独立 CPU 机并加 KV 缓存分层后，单量化 DeepSWE 的 90% 完成耗时从 11.3 小时压到 2.8 小时。

**社区反馈**

- **读清「16GB 内存可跑」的小字。** `@Amaoamiao`（[原帖](https://x.com/Amaoamiao/status/2137956822485213483)）与 `@Anak1n_I`（[原帖](https://x.com/Anak1n_I/status/2137924009488744948)）提醒，`Qwen4-35B-A3B` 本体外还带约 **11.5–21.8 GB** 的 20B 静态 n-gram 嵌入表（Engram）分片，低内存机器需要把这块分片卸载在 SSD；而且 2-bit `UD-IQ2_XS` 在 TB 4.1 上仍比 FP8 低近 5 分（17.74 vs 22.58），400+ tok/s 则是 RTX 5090 单机数字。
- **常用 4-bit 档尚未全量升级，重下只需换第一分片。** `@karminski3`（[整理帖](https://x.com/karminski3/status/2137807283073728755)）逐档核查后提醒，目前仅 11 个档位升级至 v3.5，24GB 显卡常用的 `UD-IQ4_XS`、`UD-Q4_K_M` 与 `UD-Q5` 全系还在旧版；老用户升级只需替换 `00001-of-00002.gguf`，不必重下第 2 个 Engram 分片。
- **客户端适配与社区衍生。** `@unbug`（[反馈帖](https://x.com/unbug/status/2137593916434379072)）实测部分前端工具（Strata）尚不兼容新版 `UD-Q8_K_XL`；`@Scorp1o_117`（[原帖](https://x.com/Scorp1o_117/status/2137695807868703059)）已在数小时内跟进放出 v3.5 衍生权重并通过纯 CPU 张量校验。

> **工程启发** 拿公开榜单比较模型或自建回归评测时，先问两个脚手架问题：是否带墙钟限时（会把慢接口当成笨模型），以及多轮拼接有没有把思考标签清成空块。修掉这两处隐性偏差，往往比换量化精度带来的分数波动大得多。

---

## 二、Agent 记忆训练、验证闭环与 Harness 论文

### 5. 把记忆写作从主 Agent 拆出来：Supermemory `Learner-1` 与 `Memory Self-Play`（`arXiv:2612.43997`）

- **来源**
  - **Supermemory `Learner-1`** · Prasanna AP & Dhravya Shah 技术报告 [*Introducing Learner-1: The frontier model for dreaming*](https://supermemory.ai/learner-1/)（报告署期 2026 年 12 月 22 日，12 月 28 日发帖公开）· `@DhravyaShah` [首发串推](https://x.com/DhravyaShah/status/2137613517411016903)（约 21.7 万浏览、1,962 赞、1,315 收藏）
  - **Memory Self-Play** · 论文 *Memory Self-Play: Self-Evolving Memory Agents That Learn from Raw Conversations Alone*（[`arXiv:2612.43997`](https://arxiv.org/abs/2612.43997)，2026 年 12 月 27 日，慕尼黑工业大学、LMU Munich、浙江大学、MIT 等团队）· `@dair_ai` [导读帖](https://x.com/dair_ai/status/2137936688592851436)
- **标签** `Agent 记忆` `Harness 论文`

2026 年 12 月 27 至 28 日，工业界与学术界几乎同时给出训练 Agent 长期记忆的两条路线：Supermemory 公开云端专用「做梦」辅助模型 **Learner-1** 的后训练配方，LMU Munich 等团队发布仅靠原始多轮对话即可训练记忆 Agent 的无标注自博弈框架 **Memory Self-Play**（MemSP）。

**Supermemory `Learner-1`：把记忆整合做成独立小模型。** 报告引用自归因偏差研究（[*Self-Attribution Bias: When AI Monitors Go Easy on Themselves*，`arXiv:2603.04582`](https://arxiv.org/abs/2603.04582)）。在其中一组提示注入实验里，模型在同一对话中复核自己写的错误补丁，批准概率可达基线的 5 倍。

Supermemory 团队还发现，主模型边干活边记的笔记约 95% 从未被读取。他们让专职辅助模型写记忆。Learner-1 把整段会话当作「别人的工作记录」，在状态机式推理后只输出 5 种原子操作——`new`、`update`、`extend`、`derive` 与带到期时间的 `forget`。

状态机推理只保留每阶段短结论。291 条轨迹实测显示，Learner-1 推理词数近似遵循 `120 + 50|y|`，与写入记忆条数秩相关达 **0.91**、与输入原文长度仅 **0.59**：最长四分位原文是最短四分位的 56 倍，推理词数仅为 2.4 倍；一篇 5,143 词却无需记录的文档仅消耗 160 词推理。

训练分 SFT 与密度感知离策略 GRPO 两阶段：先用自建 Dojo 平台在 47 类场景下由前沿教师模型生成流式记忆标注 `Δ*`，再以 LLM 评审器打分（对原文无支撑的幻觉项双倍扣分，并在开训前主动注入「加可能/据说」等对冲样本压测评审器），去掉 GRPO 的长度与标准差归一化以防字数膨胀。

![Agent 长期记忆专项训练对比图。左图为 Supermemory 内部 14 个月 262 题基准的准确率与单任务成本（美元，含写记忆成本，Claude Sonnet 5.6 统一作答）：Supermemory 10 条检索 88.5% / $0.014、20 条检索 92.4% / $0.018、50 条检索 94.3% / $0.028；对比各模型自写笔记基线 GPT-6.3 Astra 98.5% / $0.099、Opus 5.6 96.6% / $0.065、Gemini 4 Neon 95.8% / $0.083、Sonnet 5.6 90.1% / $0.043、DeepSeek V4.1 Flash 81.7% / $0.037、GPT-6 Luna 76.3% / $0.028。右上卡片为 Learner-1 线上生产结构变化：更新旧记忆 6% 升至 24%、推断记忆 3% 升至 31%、设遗忘日期 0.3% 升至 18%。右下卡片为 Memory Self-Play（arXiv:2612.43997）LoCoMo Token F1 实测：Qwen3-4B 从 29.98 升至 53.15（+23.17），Qwen3-8B 从 42.11 升至 54.75（+12.64）。](/asset/digest/2026-12-30/learner1-memory-pareto.webp)

上线 Supermemory Cloud 一个多月后，记忆写入构成明显翻转：**更新旧记忆占比从 6% 升至 24%、推断记忆从 3% 升至 31%、带遗忘日期的记忆从 0.3% 升至 18%**。

在 14 个月对话与邮件的 262 题内部基准上，Supermemory 检索 50 条达 **94.3%、$0.028/题**，比 `GPT-6.3 Astra`（98.5% / $0.099）低 4.2 个百分点，成本约为其 1/3.5。

公开集上，Supermemory 报 LongMemEval-S **94.0%**、LoCoMo **93.0%**、ATM-Bench **0.768**、DolphinBench **83.0%**（498/600），BEAM 10M 规模为 **0.705**。需要留意报告末尾的一句自注：团队发现 BEAM 部分题目评分标准有误并予以剔除，**自家成绩按清理后口径算，其余对比系统沿用其已发表旧分**。

**Memory Self-Play（`arXiv:2612.43997`）：不靠教师标注，用单模型三角自博弈。** 针对标注问答对昂贵的问题，MemSP 让同一个开源小模型同时扮演三角色——**Writer** 在固定 Token 预算内维护记忆、**Proposer** 读原始多轮对话自主出单跳/多跳/时序题（经格式、正确性、唯一性、去重与题型契约 5 道自检，多跳题另加第 6 道交叉核验）、**Solver** 仅凭 Writer 的记忆作答，三角色靠相互结果联合强化学习。

在 LoCoMo 的 973 题人工标注测试集上，训练仅用 27 段原始对话（另留出两段对话的标注题用于挑选检查点），`Qwen3-4B` 的 Token F1 从 **29.98 升至 53.15**（+23.17），`Qwen3-8B` 从 **42.11 升至 54.75**（+12.64），4B 与 8B 差距从 12.13 分缩到 **1.60 分**。

跨模型家族在 `Gemma-3-4B-it`（5.11 → 30.37）与 `Llama-3.1-8B-Instruct`（29.01 → 39.51）上同样生效。仅用 LoCoMo 原始对话训出的 4B 权重，可在未见过的 MSC-Self-Instruct（40.09 → 55.98）、LongMemEval（19.56 → 23.49）与 MemBench（29.61 → 41.87）上零样本涨分。

不过，把同一方法迁移到现成外部框架 `Mem0`（Qwen3-8B）上时，F1 仅微涨 **+0.43**（36.21 → 36.64），说明收益对底层记忆写入接口仍有较强依赖。

**社区反馈**

- **直指教师评审器的能力天花板。** `@dreamyskyline`（[评论帖](https://x.com/dreamyskyline/status/2137666653592887495)）认为，Learner-1 用 LLM 评审器对照前沿教师模型的笔记做 RL，天然受限于教师上限（94.3% 对 Astra 98.5%），一旦奖励脱钩于真实下轮任务成败，持续学习就很难超越强基线。
- **把「遗忘」做成显式机制是关键。** `@iamericpereira`（[原帖](https://x.com/iamericpereira/status/2137669049291047331)）肯定更新占比与定时遗忘的跃升，认为没有受过训练的遗忘机制，陈旧轨迹最终只会污染检索。
- **高频小模型的算力托管账。** 创始人 `@DhravyaShah`（[补充帖一](https://x.com/DhravyaShah/status/2137667911208878440)、[补充帖二](https://x.com/DhravyaShah/status/2137714735974134197)）透露，为日均数十万次记忆写入寻找推理托管时多数供应商报价数十万美元，最终与 `inference.net` 定制 GPU 分配才把成本压下来；他也表示这次技术报告刻意完整公开了数据飞轮与 GRPO 细节。

> **工程启发** 两项工作指向同一条高性价比落地顺序：不必先从零训模型，先在现有系统里把「写入/整理记忆」从主对话线程拆成异步独立步骤，并强制每条记忆显式携带「更新目标」和「过期日期」；待真实会话攒够后，再用无标注自博弈或小模型蒸馏去压单次整理成本。

---

### 6. 写码快过验证之后：Warp 与一线团队缩短 CI 耗时，另看 AWS 70+ Agent 故障溯源与 `RSI-Galaxy`

- **来源**
  - **瓶颈反转讨论** · Box CEO Aaron Levie（`@levie`，12 月 29 日[原帖](https://x.com/levie/status/2137792466636152922)，约 83.2 万浏览、5,938 赞）转发 Gergely Orosz（`@GergelyOrosz`，[原帖](https://x.com/GergelyOrosz/status/2137592420065759511)）
  - **验证与 CI 实战** · Warp 工程师 Ben Holmes（`@BHolmesDev`，12 月 29 日 [X 长文](https://x.com/BHolmesDev/status/2138010573598032078)，约 553 收藏）· Nacho Iacovino（`@nachoiacovino`，12 月 28 日 [X 长文](https://x.com/nachoiacovino/status/2137625620565631036)，约 2,192 收藏）
  - **两篇 Harness 与生产诊断论文** · AWS *Where Does the Error Live? A Three-Level Framework for Evaluating Multi-Agent Workflows in Production*（[`arXiv:2612.38007`](https://arxiv.org/abs/2612.38007)，12 月 22 日，Ahmed Elmokashfi & Stefano Costanzo）· KlingAI Research *RSI-Galaxy: Evolve, Scale and Internalize Harness for General Agents*（[`arXiv:2612.41368`](https://arxiv.org/abs/2612.41368)，12 月 24 日）
- **标签** `Agent 工作流` `Harness 论文`

2026 年 12 月 28 至 29 日，Warp 工程师 Ben Holmes 与开发者 Nacho Iacovino 相继公开将 Agent 验证与 CI 耗时缩至原来的约 1/4 至 1/6的实战账本，AWS 与 KlingAI Research 则分别给出 70+ Agent 生产故障溯源与离线脚手架内化论文。四份一线材料共同指向同一个瓶颈：当 Agent 写码与执行越来越快，如何低噪验证、准确排障与收敛脚手架。

**瓶颈反转：写代码不再是最长一环。** Box CEO Aaron Levie 12 月 29 日转发 Gergely Orosz「交付快过规划迟早伤业务」称，25 年软件史在不到一年内倒转——编码变成最快环节，新的两大瓶颈分别是「提前几步想清该为客户做什么」与「安全可靠地交付到用户手里」。

**两支团队怎样把验证时间缩到原来的约四分之一至六分之一？**

- **Ben Holmes（Warp）的三步方案（薄、快、严）**：团队在营销站清掉紧耦合 HTML/CSS 实现的脆测试和失真 Mock，将测试从 **340 条减至 122 条**，CI 从 **102 秒压到 17.5 秒**（此前额外 2–3 分钟等待直接导致设计师放弃用 Agent 试想法）。

  静态检查打开 `eslint --cache` 后二次运行从 1 分钟以上降至 **2 秒内**，Oxlint 与 ESLint 混合冷缓存提速 33%（74 秒 → 50 秒）。合并前，团队在模拟环境截图和录屏。合并后，测试 Agent 在预发环境操作应用，发现严重问题时可发起回滚 PR。

  Ben 还在自己开发的 Markdown 编辑器 `Hubble.md` 上引入属性测试 `fast-check`（5,000 份随机文档立刻抓出 8 处序列化边界）与 `TLA+`（穷举 **46,826 个状态**抓出多端同步静默覆盖远端编辑的竞态）。
- **Nacho Iacovino 的 7 级 CI 瘦身**：团队审计一周 **48,600 次** PR 检查，发现 1,267 次空跑检查、20% 测试由修改 PR 标题或描述触发。某应用测试跑了 196 个 PR 却只有 5 个触及该目录。

  团队删掉了 60 天误报 309 次、从未抓到真问题的网页端到端测试，另删 2,000 条冗余测试。第二个 Agent 逐条复核，保住了 50 条关键用例。他们也用上了 GitHub Actions 在 2026 年 6 月推出的[原生 `parallel:` 步骤](https://github.blog/changelog/2026-06-25-actions-steps-can-now-be-run-in-parallel/)。

  限流曾让单日 3,060 次合并检查失败了 816 次。每次合并后重查所有未关闭的 PR，占了 **61%** 的 GitHub API 请求。团队先停掉重复查询，再把这项检查拆到独立的 GitHub App。

  改造后，PR 从推送到可合并的耗时从 **28 分钟压到 7 分钟**（含 AI 审查），单 PR 机器时从 **5 小时压到 1 小时**，周合 PR 从 **262 升至 632**。但他也坦承第 7 级「PR 少测、合并后靠自愈 Agent 修 Dev」切得太猛，曾让 Dev 在 31 小时里红了 6 小时，不得不把两项慢检查搬回 PR。

**AWS 70+ Agent 生产故障溯源（`arXiv:2612.38007`）：别急着加知识库，先查「已能拿到却没用的证据」。** 论文研究了一个超过 90 步、70 多个 Agent、每周处理数百起基础设施故障的生产诊断系统，沿用工程师结单记录作为对照，省去了额外标注。

在 254 例归因样本的 **172 例偏差**中，**68%（117 例）属 Attention 故障**（证据可达却未请求或未连进结论），**23%（39 例）属 Reach**（缺工具或解析失败），**9%（15 例）属 Plumbing**，**缺知识库仅占 1%（1 例）**。

四类比例各自取整，合计略高于 100%。论文建议关注类别的排序，具体占比还受判定方法影响。两套归因编排对故障分类的一致率仅 **70.9%**（κ = 0.431），定位到具体起源步骤更跌至 **24.0%**。

而在动作前安全护栏中，即便把温度设为 0，同一模型为同一输入提取事实，再按相同规则判定，整条流程的 F1 仍出现 **0.760 对 0.550** 的摇摆（±0.10 波动全出在召回漏提，三模型在 154 条轨迹上的事实重合率仅 0.219）。换成确定性嵌入与 6 项结构特征的逻辑回归分类器后，7,023 条样本 5 折交叉验证达 **F1 0.853 ± 0.005**，表中报告的波动幅度缩至原来的 **1/20**，重复运行结果逐字节一致。

不过作者在 6.4 节专门声明，**0.853 只说明稳定性，不能当成真实检测准确率**——该数据集按正常与异常成对构造（只用文本的 TF-IDF 就能借助表示不确定的词取得 0.986 的 F1），分类器目前只在旁路运行；不含文本、纯靠 6 项动作结构特征的通道（F1 0.729）被作者视作更有希望迁移的部分。

**KlingAI `RSI-Galaxy`（`arXiv:2612.41368`）：先按任务演进脚手架，再蒸馏进模型权重。** 团队在固定主循环（兼容 Codex、Claude Code、DeepSeek Harness、Pi、ReAct）外按任务演进 Prompt、Plan、Tool、Memory、Compact 五个模块，把 1,000+ 开源 MCP 服务扩成 10,000+ 可验证任务，训练池的满分任务覆盖率从 **52.4% 提至 79.5%**（静态脚手架共尝试 4 次为 47.8%）。对两种方案都通过的任务，论文只比较各自首条成功轨迹。中位轮次从 **40 压到 24**，中位长度从 155.9k 缩至 126.6k Token，未计此前失败和演进开销。

把这些轨迹 SFT 内化进 `Qwen3.6-27B` 后，剥离定制脚手架在原生脚手架上评测：静态 Pass@4 三基准均分为 **56.55**，只用演进轨迹的 Full 组为 **60.98**，混合静态成功轨迹与四试未过难题演进轨迹的 Hybrid 组达 **64.93**（MCPMark Verified 79.53 vs 73.23、AutomationBench 52.33 vs 47.17、SkillsBench 62.92 vs 49.26）。

**社区反馈**

- **防 Agent「自己给自己批作业」。** `@bashengshi`（[回复](https://x.com/bashengshi/status/2138039183818338321)）在 Ben Holmes 文下提醒，测试若也全由 Agent 编写，容易迎合自身实现，关键断言最好由人定；`@YaMarkov`（[回复](https://x.com/YaMarkov/status/2138030959580881006)）补充一条低成本硬检：修 Bug 时先让 Agent 把新写的测试跑在旧代码上，确认旧代码真会挂。
- **「先合后自愈」引发 SOC 2 合规争论。** `@Alexander_333_`（[回复](https://x.com/Alexander_333_/status/2137959887888167103)）主张 Nacho 的第 7 级做法在有 SOC 2 治理要求的团队里行不通；`@nachoiacovino`（[回应](https://x.com/nachoiacovino/status/2137967711858622938)）则主张他们通过 Claude 与 Greptile 双 AI 审批 PR 仍可满足 SOC 2。前者在[后续回复](https://x.com/Alexander_333_/status/2138036550390972593)中认为，这样做依赖对 Agent 的高度信任，仍缺少独立治理。
- **分工重心回摆到定义问题。** `@mosesxu`（[原帖](https://x.com/mosesxu/status/2138048197218246877)）呼应 Levie 的判断：几个月前大家兴奋于 PM 不用等工程师就能直接做原型，如今轮到编程 Agent 排着队等 PM 想清楚该做什么。

> **工程启发** 把这三组证据拼在一起，是一套反直觉的排障顺序：出问题先别往知识库里堆文档，先抽查 20 条失败轨迹看 Agent 是否无视了已拿到的证据；写回归验证时，把最关键的安全和不变量守卫尽量做成确定性代码或小分类器，别把「能不能放行上线」全押在零温度下仍会摇摆 ±0.10 F1 的单次 LLM 裁判上。
