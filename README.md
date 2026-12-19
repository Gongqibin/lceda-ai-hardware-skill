# 立创EDA · 规则驱动的原理图/PCB AI 设计 Skill

> 公开仓库：https://github.com/Gongqibin/lceda-ai-hardware-skill
> 参赛话题：`#嘉立创EDA AI生态热身赛`
> 目标赛事：[AI驱动硬件开发工具生态热身赛](https://oshwhub.com/activities/ai-hardware-tool-ecosystem)
> 当前状态：**真实开发中、支持多平台打包**（2026-12-18 建立并推送；2026-12-19 加入首个完整工程示例、录屏和通用/豆包入口）。

## 最新交付（2026-12-19）

- [STM32F103C8T6 经典最小系统工程](examples/stm32f103c8t6-minimal/)：原理图 + 2 层 PCB 源码、PNG 预览、交图前逐条审核表
- [本项目生成过程录屏](demo/stm32f103c8t6-build-2026-12-19.mp4)：约 61.3 MB，原始桌面录屏
- [多平台入口说明](platforms/README.md)：DSH 原生插件 + 通用 Agent Skill + 豆包技能 + **豆包知识库流程版**
- [豆包知识库流程版](platforms/doubao-knowledge-base/)：12 份 Markdown 分册、单文件合集、推荐提示词和任务模板
- [交图前逐条审核表](examples/stm32f103c8t6-minimal/pre-delivery-audit.md)：19 条逐条记录 PASS/N/A + 剩余 warning 和限制

## 支持哪些平台

| 平台 | 入口 | 能做什么 |
|---|---|---|
| DeepSeek Harness 原生插件 | `plugin/` | **可实际调用 EDA**（需 `easyeda-api` + 桥接） |
| 通用 Agent Skill（支持 `SKILL.md` 的宿主） | `platforms/agent-skill/lceda-schematic-layout/` | 取决于宿主是否提供 EDA/CLI/文件工具；无工具自动进入知识模式 |
| 豆包技能 | `platforms/doubao-skill/lceda-schematic-layout/` | 可导入的纯技能流程/审查版；不包含 DSH 插件代码 |
| 豆包知识库流程版 | `platforms/doubao-knowledge-base/` | 上传 Markdown 到豆包知识库，做选型、方案、评审、逐条审核；**不能直接改 EDA** |

豆包、Claude Code、Codex 等第三方宿主的包已按公开格式整理，但**未在当前机器实机导入这些第三方客户端**；DSH 原生插件是实际跑过完整工程的那条路径。

## 这是什么

一个规则驱动的原理图/PCB设计 Skill 与插件：**DSH 原生插件 + 多平台打包**。用来做嘉立创EDA专业版环境下的**原理图与 PCB 设计辅助**，也可以把纯知识/流程部分上传到豆包知识库等平台。

核心不是“直接生成一张看起来像电路图的图片”，而是：

1. **先选型**：需求分析 → 元器件使用清单 → 封装清单 → 等用户确认，未确认不动工程。
2. **再绘制**：依模板/功能模块布局，原理图、PCB、网络标号、封装和走线有明确规则。
3. **交付前逐条审核**：硬规则 1..N 每条写 PASS/FAIL + 证据；任何 FAIL/空白/未核就返修重审。
4. **规则驱动**：把官方 Wiki、优秀参考规范、器件基础、布局/走线/模块指南整理进技能，画图时按需引用。

它不是单纯的“提示词合集”：仓库包含真实 DSH 插件入口 `plugin/index.js`、`package.json`、`assets/` 和可安装的技能资源。

## 当前完成度（不虚报）

已存在：
- DSH 插件结构与技能注册；
- 选型闸门、原理图排版、逐条审核、质量补充等流程；
- 原理图/PCB 布局/走线/常用模块的参考资料；
- **1 个真实完整示例**：STM32F103C8T6 经典最小系统（工程源码、原理图、PCB、审核表）；
- **1 段真实录屏**：本次生成过程的桌面录像（`demo/`）；
- **多平台入口**：通用 Agent Skill、豆包技能包、豆包知识库流程版（Markdown 分册 + 单文件合集 + 提示词）。

**尚未完成、不能直接提交赛事的硬材料：**
- 至少 3 个可运行、可复现的测试案例（输入 / 运行命令 / 预期结果）；目前只有 1 个真实工程示例和录屏，还不是完整的自动化测试集；
- 多家模型的实测兼容记录；
- 赛事正式版验收表与最终发布说明。

后续会在本仓库用真实 commit 逐步补齐，不补造历史。开发计划见 `docs/COMPETITION.md`。

## 仓库结构

```text
.
├── README.md
├── LICENSE
├── NOTICE.md
├── docs/
│   └── COMPETITION.md
├── examples/
│   └── stm32f103c8t6-minimal/
│       ├── README.md
│       ├── project/        # 嘉立创EDA .eprj3 工程源码
│       ├── schematic.png
│       ├── pcb-preview.png
│       └── pre-delivery-audit.md
├── demo/
│   └── stm32f103c8t6-build-2026-12-19.mp4
├── platforms/
│   ├── README.md                       # 多平台安装矩阵
│   ├── agent-skill/lceda-schematic-layout/   # 通用 SKILL.md 技能包
│   ├── doubao-skill/lceda-schematic-layout/  # 豆包技能包（根 SKILL.md）
│   └── doubao-knowledge-base/          # 豆包知识库流程版（00—11 + 合集）
└── plugin/                 # DSH 插件根目录（package.json 在这里）
    ├── index.js
    ├── package.json
    ├── README.md
    ├── cordis.patch.yml
    ├── icon.svg
    ├── locale/
    └── assets/
        ├── SKILL.md
        ├── schematic-design-reference.md
        ├── schematic-quality-checklist.md
        ├── pre-delivery-audit-template.md
        ├── pcb-layout-routing-guide.md
        ├── pcb-module-design-guide.md
        ├── component-knowledge-resistor.md
        ├── lceda-pro-quick-start.md
        └── ...
```

## 前置依赖

**DSH 原生插件（工具模式）：**
- DeepSeek Harness（DSH）；
- `easyeda-api`（或 `easyeda-cli`）技能与正在运行的嘉立创EDA专业版 / 桥接；
- 嘉立创EDA专业版客户端（本机调试版本为 4.1.128）。

**通用 Agent Skill / 豆包技能：**
- 支持 Skills 的宿主，或能导入 `SKILL.md` 的豆包桌面客户端（以实际版本入口为准）；
- 需要真正改 EDA 时，宿主还得能调用 EDA 桥接/CLI/MCP 等工具；否则只进入知识模式。

**豆包知识库流程版：**
- 豆包知识库/智能体，或任何支持上传 Markdown 的知识库平台；
- 不需要安装 DSH，也**不能直接操作 EDA**。

插件本身不包含账号、API Key 或任何私人 EDA 工程。

## 怎么加载 / 导入

本仓库根目录是**公开项目目录**；不同平台的选择方式：

1. **DSH 原生插件**：确认 DSH 已安装并启用 `easyeda-api`，在 **插件（Plugins）→ 添加插件（Add plugin）** 选择 `plugin/` 文件夹并启用。
2. **通用 Agent Skill**：把 `platforms/agent-skill/lceda-schematic-layout/` 放到宿主的技能目录（例如部分 Claude Code 版本的 `~/.claude/skills/`；其他宿主以实际界面/文档为准）。
3. **豆包技能**：豆包桌面端 **技能 → 导入技能**，选择 `platforms/doubao-skill/lceda-schematic-layout/` 文件夹。
4. **豆包知识库流程版**：在豆包知识库上传 `platforms/doubao-knowledge-base/` 的 `00`—`11` 文档，或上传 `合集/立创EDA-豆包知识库流程版-合集.md`，然后粘贴 `00-开始使用与总流程.md` 中的推荐指令。

各平台的能力边界和安装细节见 [platforms/README.md](platforms/README.md)。

触发示例：

```text
请用规则驱动的原理图/PCB Skill 帮我画一块 INA226 评估板。
先给元器件使用清单和封装清单，等我确认后再进 EDA。
```

## 技能现在会怎么工作

1. **画图前**先读 `assets/schematic-design-reference.md`；
2. **选型前**按 `assets/selection-gate-template.md` 出清单，等用户确认（硬规则 19）；
3. 画原理图/PCB 时参考布局、走线、模块指南；
4. 交图前填写 `assets/pre-delivery-audit-template.md`，按硬规则 1..N 逐条审核；
5. 任何 FAIL/空白/未核 → 返修 → 从规则 1 重新全审。

硬规则与参考值的边界：硬规则必须 PASS；Wiki/规范里的布局线宽、阻抗、长度等是**参考值**，按板层、板厂、器件/接口手册调整。

## 测试与可复现性

当前已有 **1 个真实工程示例 + 录屏**：`examples/stm32f103c8t6-minimal/`。它展示的是从需求到原理图/PCB/DRC/逐条审核的实际结果，但**还不是**可一键运行的自动化测试脚本。

仍需补齐 3 个赛事测试案例：

- 案例 A：HLW8032 最小板；
- 案例 B：INA226 评估板（含高边 5mΩ/10A 功率与 Kelvin 核算）；
- 案例 C：异常用例（去掉去耦/制造标号重叠），验证审核能 FAIL 并指导返修。

等 `tests/` 和运行命令补齐后，会在这里给出结果；现在不伪造测试通过记录。

多平台包（通用 Agent Skill、豆包技能、豆包知识库流程版）完成了路径/元数据/压缩包一致性校验，但**没有在豆包、Claude Code、Codex 客户端上实机导入**。豆包知识库流程版是纯知识模式，不能替代 DSH 原生插件的 EDA 自动化。

## 许可证与第三方内容

- 本仓库**原创代码与文档**采用 `LICENSE` 中的 MIT 许可证（Copyright 2026 Project Contributors）。
- 插件中的参考资料整理/摘要来自公开文章与嘉立创EDA Wiki，**不是全部原创**；来源和许可提示见 `NOTICE.md`。
- 不隶属于嘉立创EDA；EasyEDA/嘉立创EDA 名称与参考设计的权利归其各自权利人。

## 开发记录

- 2026-12-18：建立真实本地仓库并完成首笔公开快照提交。
- 2026-12-18：创建 GitHub 公开仓库 `Gongqibin/lceda-ai-hardware-skill` 并推送 `main`；设置仓库主题与真实作者身份。
- 2026-12-19：加入 STM32F103C8T6 经典最小系统的 `.eprj3` 源码、原理图、PCB 预览、逐条审核表和本次生成过程录屏。
- 2026-12-19：加入多平台支持：通用 Agent Skill、豆包技能、豆包知识库流程版（12 份 Markdown 分册 + 单文件合集 + 提示词）；DSH 插件版本升到 1.2.0。
- 2026-12-19：把插件显示名统一为“立创EDA原理图排版设计”，英文名改为“LCEDA schematic layout”，版本 1.2.1。
- 后续 commit 记录实际功能、测试、修复与最终发布材料。
