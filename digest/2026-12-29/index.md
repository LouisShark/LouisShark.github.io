# Codex Cloud iOS 预览、桌面客户端遥测审计与 Tablextract

阿砚剪报 · 第 17 期 · 2026-12-29 · [网页原文](https://ilouis.me/digest/2026-12-29/)

> **今日速览** 2026 年 12 月 28 日，OpenAI 宣布 Codex Cloud 支持预览 iPhone 和 iPad 应用。社区在 Claude Desktop 20.3155.2 的两款安装包中确认移除了 Umber Finch。

![2026 年 12 月 29 日阿砚剪报页头图，冬日破晓柔光斜射在曲面哑白陶瓷墙与半透明磨砂玻璃翼片上，倒映于浅石镜池，透出淡冰蓝与微香槟金晨光](/asset/digest/2026-12-29/header.webp)

*文中 X 帖子的日期按世界协调时（UTC）计算，互动量为采稿时的约数。*

---

## 一、产品发布与安全审计

### 1. Codex Cloud 预览 iOS 应用无需配置 Xcode，开发者试出了哪些限制？

- **来源** OpenAI Developers（`@OpenAIDevs`，2026 年 12 月 28 日发布）· [官宣主帖](https://x.com/OpenAIDevs/status/2137619257206976604)（约 180 万浏览、1.54 万赞、7,493 收藏）· [订阅与文档说明](https://x.com/OpenAIDevs/status/2137619269257191865) · [Codex Cloud 官方文档](https://learn.chatgpt.com/docs/cloud) · Greg Brockman（`@gdb`，[体验帖](https://x.com/gdb/status/2137635018843603293)，约 18.7 万浏览、3,105 赞）
- **标签** `产品演进` `Agent 工作流`

2026 年 12 月 28 日，OpenAI 在 **Codex Cloud** 中开放 iPhone 与 iPad 应用的云端构建与实时交互预览。ChatGPT Plus、Pro 与 Business 订阅用户在桌面或手机端选中云环境后，无需配置本地 Xcode，即可在对话框旁直接操作生成的应用界面并边聊边改。

OpenAI 总裁 Greg Brockman 当日转发称，自己写了近 20 年代码却从未做过 iOS 应用，这次直接在手机上完成了第一个。

**现场截图能确定什么？** Nick Dobos 贴出在手机浏览器里运行的 Pocket Bloom 示例。页面有 `Phone`、`View` 和 `Reload` 控件，预览区标为 400 × 864。

**SwiftUI 子集与 WebAssembly 是开发者的解释。** Dobos 判断，系统把部分 SwiftUI 代码编译成 WebAssembly，在浏览器中运行。另一位用户推测编译发生在 Linux 上。OpenAI 的公告和上面的云环境文档均未说明这套渲染流程，单凭截图也无法确认。

- **适合先试的部分**包括界面布局、按钮操作和简单交互。例如，示例页面提示用户点花朵让它生长，也提供了重置按钮。
- **Dobos 遇到的限制**包括无法使用 UIKit、`UIViewRepresentable`、第三方包、Core Data 和地图功能。业务项目还要在原生环境核对布局、数据存储和权限行为。
- **预览与交付分开。** 预览页不能直接当成可安装的 iOS 应用。要分发到 TestFlight 或 App Store，还要完成原生构建、签名和提交。构建可以交给 [Apple 的 Xcode Cloud](https://developer.apple.com/xcode-cloud/)。

**社区反馈**

- **原生开发者的顾虑。** 开发者 Nick Dobos（`@NickADobos`，[实测帖](https://x.com/NickADobos/status/2137691669747396769)）担心预览和真机的排版与行为不一致。他还希望加上全屏模式，让用户能把预览页作为全屏网页应用存到 iPhone 主屏。他愿意试试单页 UI，暂不考虑用它做企业项目。
- **认可轻量化思路。** `@mahapmanoj`（[回复](https://x.com/mahapmanoj/status/2137687745845973015)）很欣赏他所推测的 Linux 编译、浏览器执行方案。
- **市场冲击与客户端短板。** `@CacheCrow`（[原帖](https://x.com/CacheCrow/status/2137627616039387566)）开玩笑说，半数靠包装移动端 AI 编程体验的产品都要受冲击了。Nathan Benaich（`@nathanbenaich`，[原帖](https://x.com/nathanbenaich/status/2137435161944006828)）在公告前就抱怨过 Codex iOS 端加载聊天记录太慢。

> **工程启发** 把要验证的问题拆开。让产品同事在预览里试「能否发现重置按钮」，让开发者在原生环境验证「切到后台再回来，状态还在不在」。这两次验证可以并行。

---

### 2. Claude Desktop 移除 Umber Finch，DeepSeek Harness 在什么条件下上传日志？

- **来源**
  - **Claude Desktop `Umber Finch`** · 社区拆解报告 [`LiteLoaderCC/claude-risk-control-report`](https://github.com/LiteLoaderCC/claude-risk-control-report)（[20.3155.2 安装包核验记录](https://github.com/LiteLoaderCC/claude-risk-control-report/blob/main/evidence/umber-finch/20.3155.2/verification.json)）
  - `@WildVariable01` [整理帖](https://x.com/WildVariable01/status/2137028909870858703)（约 410 万浏览、2.32 万赞）· Anthropic 员工 Addy Osmani（`@addyosmani`，[回应帖](https://x.com/addyosmani/status/2137276318526148657)，约 590 万浏览）· [Tom’s Hardware 报道](https://www.tomshardware.com/tech-industry/artificial-intelligence/anthropic-disables-hidden-claude-desktop-device-inspection-test-following-spyware-accusations-umber-finch-component-could-tally-keypresses-check-open-ports-and-scan-hardware-to-detect-misuse)
  - **DeepSeek Harness** · Alexey Fateev（`@superalesha`，2026 年 12 月 28 日[源码核查帖](https://x.com/superalesha/status/2137488595514708281)，约 20 万浏览、2,116 赞）· 官方开源仓库 [`deepseek-ai/deepseek-harness`](https://github.com/deepseek-ai/deepseek-harness)（[会话日志插件文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-log-deepseek/README.md)、[OTel 遥测文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-telemetry-otel/README.md)、[辅助模型文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/llm/auxiliary-model/README.md)、[强制更新源码](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/src/mandatory-update-policy.ts)）
- **标签** `产品演进` `行业观察`

12 月 27 至 28 日，两份客户端调查引发讨论。LiteLoaderCC 核对了 Claude Desktop 安装包的变化，Alexey Fateev 则检查了 DeepSeek Harness 的公开源码。两份材料能回答的问题不同。

**Claude Desktop 的设备检查。** LiteLoaderCC 的报告涉及 `19.39161.4` 与 `20.3155.1`。这两个版本的安装包都带有设备检查模块 `Umber Finch`。

报告记录的一次线上响应列出了 **26 项检查**。另一次在 Windows 离线测试环境中运行该模块，得到了 **153 次系统查询、136 个报告字段**。后两项是测试进程的结果，不能据此推算真实用户上传了多少数据。

检查范围包括硬件和系统配置、已加载模块、环境变量与网络状态。报告还发现，模块会统计主窗口 5 秒内的键鼠事件次数，未见它记录输入字符或鼠标坐标。

12 月 27 日 19:55 UTC，Anthropic 的 Addy Osmani 回应称，公司在部分桌面账号上测试识别批量养号和转售行为，没有读取聊天内容，测试已关闭。

据 **12 月 28 日** 的 `verification.json`，`20.3155.2` 的 macOS arm64 与 Windows x64 安装包里，都已找不到 `umber-finch.bin`。两份 `app.asar` 中，`umberFinch`、`sendUmberFinch` 和对应开关编号 `4002574122` 的命中数均为 0。

两个安装包的 `ion-dist.asar` 中仍各有 1 处 `device_check_token` 引用。单个字符串不能证明检查仍在运行。这份核验也没有覆盖其他遥测通道或已采集数据的去向。

**DeepSeek Harness 的四项机制。** 12 月 28 日 09:59 UTC，Fateev 发布核查帖。以下按 12 月 26 日的 `master` 提交 `a27af8b` 与[基础配置](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/bundle/base/cordis.patch.yml)核对。实际发送还取决于安装版本、配置和当时的操作。

- **模型请求可附带增量日志。** [`dsh_session_log` 插件](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-log-deepseek/src/index.ts)默认开启。预设目标限于 `deepseek.com` 及其子域，可另配主机。请求须关联有效会话且未被排除。日志可含消息、工具结果和运行环境等，**单次日志字段的默认上限为 8 MiB**。积压事件可分批续传，若单个事件已超限则会卡在该处。关闭开关后再开启，关闭期间记录的未确认事件也可能补传。
- **提交、修改或撤回评分都能触发另一条上报。** [会话遥测插件](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-telemetry-otel/src/index.ts)默认采用 `FEEDBACK_ONLY`，也适用于本地和第三方模型。撤回评分会产生 `feedback/message-delete` 事件。OpenTelemetry（OTel）可分批发送截至该次反馈、尚未交给发送器的会话记录和宿主环境快照，不保证送达。可将这条通道单独设为 `DISABLED`。
- **主对话用本地模型，标题仍可能由云端生成。** [标题任务](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-title-llm/src/index.ts)默认使用共享辅助模型。[自动选择](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/llm/auxiliary-model/src/index.ts)时依次检查账号和官方 API 渠道是否列出 `deepseek-flash`，都不匹配才回到主模型。请求报错会停止任务。按[设置说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/providers.md)把标题任务改成 `primary`，即可让它跟随主模型。只关日志上传，起标题所需的输入仍会发给所选模型。
- **`40005` 是桌面端强制更新响应码。** [桌面应用](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/src/main.ts)在配置了更新策略时才启动检查。收到该码会阻挡界面，随后断网或解析失败会在当前进程内保留已有状态，直到收到有效的解除响应。仅凭这段代码，不能断定离线重启后仍会阻挡，也不能推断它能终止已有任务。

| 核对项 | Claude Desktop | DeepSeek Harness |
| --- | --- | --- |
| 证据 | 两个平台的安装包 | 开发者预览版源码 |
| 触发条件 | 部分账号参与测试 | 模型请求或主动反馈 |
| 使用前先查 | 客户端版本 | 日志、反馈与辅助模型 |

**社区反馈**

- **企业要能看见设备检查。** `@Killa_RunaX`（[原帖](https://x.com/Killa_RunaX/status/2137591664801661119)）认为，即使不读取聊天内容，企业也需要事先了解哪些检查会远程开启、有哪些控制选项，以及新版本具体移除了什么。
- **用户怎么知道自己是否被检查过？** `@itsfahadb`（[原帖](https://x.com/itsfahadb/status/2137482163989659816)）批评先测试、后决定是否说明的做法，担心缺少本地审计记录会让用户难以追查。
- **选本地模型后，还得看设置。** 在 X 上，`@rajangdavis`（[回复](https://x.com/rajangdavis/status/2137677749146063241)）认为开源仓库里明写的遥测不能和加密隐藏模块混为一谈。`@Aibrat0`（[原帖](https://x.com/Aibrat0/status/2137580176896602519)）提醒，使用 DeepSeek Harness 跑本地模型时，第一件事就是进设置把辅助模型改成主模型并关掉会话日志上传。

> **工程启发** 用不含敏感内容的测试会话，分别观察打开客户端、发送消息、自动起标题和撤回评分时的网络请求。把每次请求与对应设置逐项核对，尤其留意主模型已选本地、辅助模型仍处于自动选择的情况。

---

## 二、小模型实测、算力曲线与行业观察

### 3. Tablextract 的 39 KB 模型，抽取表格记录和还原网格各得几分？

- **来源** Context.dev / Aadithyan Rajesh（`@aadithyanr_`）· [GitHub 仓库 `context-dot-dev/tablextract`](https://github.com/context-dot-dev/tablextract)（MIT）· [完整评测数据 `docs/benchmarks.json`](https://github.com/context-dot-dev/tablextract/blob/main/docs/benchmarks.json)
  - 作者 12 月 28 日工程复盘长文 [*how i built a 39 kb model to read messy tables*](https://www.aadithyanr.dev/blog/tablextract)（[12 月 27 日发布帖](https://x.com/aadithyanr_/status/2137224409836560438)，约 5.3 万浏览、742 赞、865 收藏，[复盘帖](https://x.com/aadithyanr_/status/2137622613891358967)）
- **标签** `模型实测` `Agent 工作流`

12 月 27 日，Context.dev 发布离线表格抽取库 **Tablextract**（MIT 协议），核心权重 [`cursed.bin`](https://github.com/context-dot-dev/tablextract/blob/main/models/cursed.bin) 只有 **39,890 字节**。在浏览器和 Node.js 中运行都不需要 GPU 或 API Key。

次日，Aadithyan Rajesh 写下两晚 192 次训练的经历。OpenRouter 与编程智能体的费用略超 400 美元，未计入 Context 额度。

**39 KB 装下了什么？** 这是模型权重的体积。网格拆解、合并单元格还原与 JSON 拼装都交给 JavaScript 代码，PDF 解析还依赖 PDF.js。

以判断小计行为例，程序会算出上方各行的数字之和，看是否等于本行的数字。加上数字占比、缩进、加粗等信息，作者为每行计算 **130 项特征**。按[推理代码](https://github.com/context-dot-dev/tablextract/blob/main/src/runtime/index.ts)，LightGBM 决策树参与判断表格类型、方向、行与列的角色，规则再做修正。

![Tablextract 39 KB 模型 PDF 表格抽取双维对比图。左图展示 195 张真实文本 PDF 表格的表均记录 F1 与中位单页耗时。Tablextract 达 0.709 且仅需 0.04 秒每页，高于 Claude Haiku 5.5 的 0.689（6.69 秒）、GPT-6 luna 的 0.683（7.89 秒）、Datalab Marker 的 0.515（2.23 秒）、AWS Textract 的 0.432（3.09 秒）、Extend Parse 的 0.420（3.72 秒）、LlamaParse agentic_plus 的 0.408（21.3 秒）与 Docling 的 0.397（0.84 秒）。Tablextract 与 Haiku 的汇总 F1 为 0.777 对 0.691，HTML 去样式压测为 0.881 对 pandas 0.017。右图展示人工标注独立结构集 ICDAR 2013（152 表）单元格邻接 F1 对照。LlamaParse 0.975、Datalab 0.969、Extend 0.965、AWS Textract 0.953、Docling 0.949，而 Tablextract 为 0.886，仅支持文本型 PDF，不做 OCR，FinTabNet 为 0.795、PubTables-1M 为 0.826，另在临床表格记录抽取中得 0.40 弱于 Haiku 5.5 的 0.87。](/asset/digest/2026-12-29/tablextract-benchmark.webp)

按仓库 `docs/benchmarks.json`（v0.1.0，2026 年 12 月 24 日生成），在来自 **179 页文本型 PDF 的 195 张表格**上，Tablextract 的**表均记录 F1 为 0.709**，单页中位耗时 **0.04 秒**。每张表权重相同。把所有值放在一起算，汇总 F1 为 **0.777**，Claude Haiku 5.5 为 0.691。

一个数值要得分，必须落到正确的列标题和行标签下。按表均记录 F1，Claude Haiku 5.5 得 0.689（6.69 秒/页），GPT-6 luna 得 0.683（7.89 秒/页）。托管服务的耗时包含网络往返。在其中 84 张表上，Tablextract 得 0.765，GPT-6.3 astra 得 0.728，Claude Opus 5.6 得 0.713。

> 旁注 · 仓库和作者博客的数字有出入
>
> 上图和正文的 PDF 对比沿用仓库数据。另一个单线程计时字段 `pdf_table_ms` 是每表 37 毫秒，包含解析。12 月 28 日的博客另报 PDF 得分 0.779、耗时中位数 42 毫秒，未解释差异。图中的 HTML 去样式实验来自这篇博客。

作者还把 **198 张 HTML 表格**里的 `<th>`、`<thead>`、加粗与样式全部去掉，保留文字、数字和合并单元格。`pandas` 的得分从 0.374 降至 **0.017**，Tablextract 从 0.891 降至 **0.881**。作者也对不少训练表做过类似处理。

在独立基准 **HiTab** 的 1,076 张层级统计表上，Tablextract 汇总 F1 达到 **0.993**。

**读评测时要留意的几个细节**

- **丢了 73% 的表格。** 初版导出脚本在写入 `stdout` 后立刻调用 `process.exit()`，macOS 管道还没写完，进程就退出了。首批少了 **17,928 张表**。Python 和 JavaScript 两套特征计算在 **413,982 条**测试向量上全部一致，却没能暴露导出数量的问题。
- **训练标签有分歧。** `gpt-oss 120b` 和 `Qwen3 235B` 在 HTML 上的标注一致率约 95%。在一批难表上，Qwen 使用同一提示词、温度为 0，走不同服务商时自身一致率只有 83%。作者把学习率从 0.08 提到 0.25，做出体积略超早期模型一半、得分略高的版本，之后又逐树量化并加入 PDF 支持。
- **195 张表的评测有偏差。** 表格区域由自家解析器预选，漏掉的表可能不进考题。评分也沿用自家的输出格式。另一边，参与比较的部分大模型也参与制作答案，只给三方一致的行计分。
- **还原结构要另看一组数据。** 在人工标注的 **ICDAR 2013（152 表）** 上，按单元格邻接 F1，Tablextract 得 **0.886**，落后于 LlamaParse（0.975）和 Docling（0.949）。扫描件需要另做 OCR。
- **临床表格的得分为 0.40，Haiku 为 0.87。** 作者还举了一张得零分的表。`cyp 2d6` 在单元格里换了行，前置解析器把它拆成两行，小模型已经看不到原始页面。这个例子中 Haiku 得了满分。

**社区反馈**

- **248 份 PDF 的实测。** Jerry Davis（`@Davisjerry237`，[原帖](https://x.com/Davisjerry237/status/2137277354259239257)）跑了 16,305 页、12,893 张表，发现 4 个问题。GitHub 上 MENGUEDAVIS 提出 [#8](https://github.com/context-dot-dev/tablextract/pull/8)、[#9](https://github.com/context-dot-dev/tablextract/pull/9)、[#10](https://github.com/context-dot-dev/tablextract/pull/10) 与 [#11](https://github.com/context-dot-dev/tablextract/pull/11) 四项修复。最后一项处理西非央行财报中金额保留、年份丢失的问题，目标样本的年份关联正确率从 29/43 升到 37/43。
- **肯定坦诚，提醒自测漏表率。** `@cs4dev`（[原帖](https://x.com/cs4dev/status/2137540990277665273)）赞赏 README 中对偏差的说明。`@gezerui888`（[原帖](https://x.com/gezerui888/status/2137531190492221668)）举例说，一份 PDF 有 12 张表，解析器只框出 10 张。如果只给已框区域打分，漏掉的 2 张可能根本不会扣分。
- **脚注上标可能混入数字。** GitHub [Issue #13](https://github.com/context-dot-dev/tablextract/issues/13) 在 12 月 28 日反馈，在浏览器默认字号下，PDF 脚注上标可能被当成紧邻的数字（`6¹` 变成 `61`）。

> **工程启发** 评估财报抽取工具，先人工数一遍整份文件有多少张表，再核对关键金额有没有落在正确的年份下。前一项能发现漏表，后一项能发现数字全对、报表却错了一年的情况。

---

### 4. Peter Gostev 用 Astra 打磨同一只 3D 手，从 10 美元到 500 美元多了哪些细节？

- **来源** Peter Gostev（`@petergostev`，2026 年 12 月 27 日发布）· [GitHub 仓库 `petergpt/astra-hand`](https://github.com/petergpt/astra-hand)（MIT）· [耗时与 Token 账单 `REFERENCE.md`](https://github.com/petergpt/astra-hand/blob/main/REFERENCE.md) · [在线 3D 交互对比站](https://hand-movement.petergostev.chatgpt.site/)
  - [作者首发帖](https://x.com/petergostev/status/2137330455955337246)（约 36.3 万浏览、1,002 赞）· Greg Brockman（`@gdb`，[转发帖](https://x.com/gdb/status/2137395205393526786)，约 29.8 万浏览、2,211 赞）
- **标签** `模型实测` `行业观察`

12 月 27 日，Peter Gostev 发布 `petergpt/astra-hand`。据他在[补充回复](https://x.com/petergostev/status/2137446892770382256)中的描述，实验没有使用参考图。GPT-6.3-Astra 用 C++20 写了 CPU 渲染器，连续迭代出 6 版手部模型，无需外部模型或贴图。每版演示 8 个动作，每个动作 96 帧。

![Peter Gostev 开源项目官方对比图（MIT 协议，来自 petergpt/astra-hand）。同一响指动作编号为 10 的帧在累计等效 API 成本 10 美元、30 美元、70 美元、140 美元、290 美元与 500 美元六个档位下的纯 C++20 渲染特写，可比较皮肤纹理、指节褶皱与指甲边缘的变化](/asset/digest/2026-12-29/astra-hand-six-snaps.webp)

图源为 Peter Gostev 的 [`examples/six-snaps.jpg`](https://github.com/petergpt/astra-hand/blob/main/examples/six-snaps.jpg)，本文转为 WebP。Copyright (c) 2026 · [MIT 许可与声明](https://github.com/petergpt/astra-hand/blob/main/LICENSE)。

实验跑在 Codex 订阅上。按[原始用量表](https://github.com/petergpt/astra-hand/blob/main/reference/usage.csv)，六版合计 **52 小时 47 分 55 秒**，共 **833,949,574 个 Token**，其中输入 832,696,533 个，输出 1,253,041 个。按作者采用的 API 单价，每百万非缓存输入、缓存输入和输出分别为 8、0.40 和 40 美元，折算共 **499.92 美元**。

图中档位把累计成本取整到最接近的 10 美元。表中金额单位为美元，显示到美分。每轮时长单独取整，相加会比按原始秒数算出的总时长多 1 秒。

| 版本 | 本轮耗时 | 本轮 / 累计 |
| --- | --- | --- |
| v1 | 00:47:20 | 9.95 / 9.95 |
| v2 | 01:47:23 | 19.94 / 29.89 |
| v3 | 03:41:18 | 39.90 / 69.79 |
| v4 | 06:21:26 | 68.26 / 138.06 |
| v5 | 14:33:10 | 149.82 / 287.88 |
| v6 | 25:37:19 | 212.05 / 499.92 |

各版新增 Token 如下。括号里是输入中命中缓存的部分，已经计入输入总数。

| 版本 | 输入（含缓存） | 输出 Token |
| --- | --- | --- |
| v1 | 14,703,636 （14,498,982） | 62,750 |
| v2 | 30,774,574 （30,203,163） | 82,265 |
| v3 | 66,445,969 （65,337,659） | 122,546 |
| v4 | 111,080,294 （108,888,121） | 179,256 |
| v5 | 256,177,449 （251,464,389） | 288,280 |
| v6 | 353,514,611 （346,945,936） | 517,944 |

观察同一帧，从 10 美元到 140 美元，最容易看出变化的是拇指的指甲边缘、指节褶皱和皮肤纹理。作者也觉得这两档差别很大，500 美元那一档可能没必要。

从 v4 到 v6，累计等效费用变成约 **3.6 倍**。单是 v6 就用了 25 小时 37 分 19 秒，新增 212.05 美元。这里比较的是同一项目逐步打磨的结果，没有独立的画质评分。

**社区反馈**

- **看爆款 AI 演示的三道必问。** `@AIHugoOPS`（[原帖](https://x.com/AIHugoOPS/status/2137625726132359575)）建议先问算上重试一共用了多少 Token，哪一轮开始提升变小，轮次之间有没有人手动改提示。他也提醒，这是单人实验。
- **先约定什么程度算够用。** `@TimYourCOO`（[原帖](https://x.com/TimYourCOO/status/2137593878123356581)）指出，同一模型同一任务，v1 只要 47 分钟、v6 单轮就要 25 小时，因此建议团队按任务类型提前定好预算上限和验收标准。
- **视觉真实度仍有争议。** `@_vinknut`（[回复](https://x.com/_vinknut/status/2137542052401303755)）与 `@__p_i_o_t_r__`（[回复](https://x.com/__p_i_o_t_r__/status/2137512516305428880)）都觉得手指的外观或动作仍不够自然。

> **工程启发** 给一次迭代留两份记录。一份写这轮多用了多少时间和 Token，另一份展示同个机位、同一帧多了什么。评审时先隐藏成本标签，让使用者挑出能接受的版本，再看继续打磨要花多少钱。

---

### 5. 行业速览｜哪些 Agent 脚手架能拆、`/rewind` 何时失效，以及 32 张 Gartner 曲线的回测

- **来源** 2026 年 12 月 25–28 日的三组讨论
  - Nicolas Bustamante（`@nicbstme`，[原帖](https://x.com/nicbstme/status/2137288082005328206)，约 19.2 万浏览、1,810 赞）与 Box CEO Aaron Levie（`@levie`，[评论帖](https://x.com/levie/status/2137398295471509893)，约 12.2 万浏览、1,024 赞）
  - Luciano（`@antislopthesis`，12 月 25 日 [X 长文](https://x.com/antislopthesis/status/2136539264741785884)）与 `@studio_yebisu`（12 月 27 日[风险核查帖](https://x.com/studio_yebisu/status/2137205964571095294)，约 45.8 万浏览、5,662 收藏）
  - 沃顿教授 Ethan Mollick（`@emollick`，12 月 28 日[实测帖](https://x.com/emollick/status/2137568257704165653)，约 4.5 万浏览、245 回复）
- **标签** `Agent 工作流` `行业观察`

12 月 27 至 28 日，X 上的三组讨论分别检验了 Agent 架构、macOS 调优建议和 Gartner 技术成熟度曲线。

**哪些脚手架可以拆？** Nicolas Bustamante 观察到，有些团队只用 Markdown 文件存记忆，用 JSON 文件传消息和共享任务，就能让多个编程智能体协作。他建议减少为当前模型局限而写的复杂编排。

Box CEO Aaron Levie 估计，随着模型更新，团队可能每 **3–6 个月**就得大改一次 Agent 架构。两年前大家主要想约束模型的动作，如今更关心如何安全地扩大自主权。这个周期是他的判断。

**缩短日志保留时间，还会影响 `/rewind`。** Luciano 在 12 月 25 日的长文中建议调整 Spotlight 索引范围、把仓库移出 iCloud 同步目录、检查遗留浏览器和模拟器进程，并为内存交换留出 60–80 GB 的 SSD 空间。这是他的使用经验。

12 月 27 日，`@studio_yebisu` 指出原文一个容易忽略的副作用。把 `~/.claude/settings.json` 中的 `cleanupPeriodDays` 从默认 30 天改为 7 天，也缩短了文件快照的保留期。

按 Claude Code 的[自动清理规则](https://code.claude.com/docs/en/claude-directory#cleaned-up-automatically)和[检查点说明](https://code.claude.com/docs/en/checkpointing)，`file-history/` 中的文件快照用于回退代码。保留期按会话最近一次保存快照的时间计算，清理程序删除所需快照后，`/rewind` 可能报 `No files were restored`。即使未到期，单个会话也只保留最近 100 个检查点所需的快照，另会保留各文件的首份快照。

**Ethan Mollick 让 Astra 回看 32 张 Gartner 曲线。** 12 月 28 日，Mollick 公布了一次探索性回测，涵盖新兴技术（2005–2026 年）与 AI（2017–2026 年）两个系列，共 **1,061 个技术落点**。以下数字来自原帖第二张图。

- **能预测招聘需求吗？** 对 51 项技术做 544 次两两比较，预测三年后哪项会出现在更多英国长期 IT 职位广告里。只用曲线阶段，准确率为 **55.0%**（随机为 50%）。只用当前广告占比为 **81.6%**，叠加曲线阶段为 **78.5%**。变化为 −3.1 个百分点，95% 区间从 −8.1 到 +1.1，看不出明确增益。
- **到顶峰后更容易降温吗？** 以首次进入某阶段当年为基准，比较随后两年在 Hacker News 标题中所占的平均份额。顶峰期后下降的有 **52.1%**（25/48），创新触发期后为 **55.3%**（21/38）。相差 −3.2 个百分点，95% 区间从 −22.9 到 +16.5。
- **有多少名称依次走完五个阶段？** 首次出现在触发期的 261 个技术名称中，29 个在同一系列出现至少 5 次。其中仅知识图谱（Knowledge Graphs）按顺序走到第 4 阶段，走完第 5 阶段的为 **0 个**。Gartner 可能中途更名或撤下条目，图表能跟踪到的路径有限。

**社区反馈**

- **给模型的说明变短，运行时的工作变多。** `@max_mc2`（[原帖](https://x.com/max_mc2/status/2137615760285630501)）观察到，工具说明在缩短，运行时承担了异步执行、会话保存、后台压缩、沙箱和审批等工作。`@dvirdc`（[原帖](https://x.com/dvirdc/status/2137632168943763688)）说自己每次模型升级都在删编排代码，底层 API 和业务状态仍然保留。`@0mbre`（[原帖](https://x.com/0mbre/status/2137660807844426132)）则说，要搞清楚智能体能用什么工具、实际调用了什么，人还得多搭一套记录系统。
- **用一个下午查一张常见的图。** `@j_yunth`（[回复](https://x.com/j_yunth/status/2137653134554223037)）好奇，生成式 AI 在 2026 年图中已接近谷底，建立在它之上的 AI Agent 怎么还在顶峰附近？`@walkojas`（[原帖](https://x.com/walkojas/status/2137602360344252902)）感慨，以前检验一张行业常用图表要做成大项目，现在一个下午就能开始交叉验证。

> **工程启发** 模型换代后，先用旧任务试着撤掉一条提示词补丁或一个编排步骤，比较成功率和失败原因。再单独检查权限、账单、日志和回滚。比如清理文件时，日志体积变小了，还得试一次旧会话能否恢复。
