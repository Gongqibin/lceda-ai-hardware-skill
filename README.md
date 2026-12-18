# 一创EDA · 规则驱动的原理图/PCB AI 设计 Skill

> 公开仓库：https://github.com/Gongqibin/lceda-ai-hardware-skill
> 参赛话题：`#嘉立创EDA AI生态热身赛`
> 目标赛事：[AI驱动硬件开发工具生态热身赛](https://oshwhub.com/activities/ai-hardware-tool-ecosystem)
> 当前状态：**真实开发中的初始公开快照**（2026-12-18 建立并推送）。

## 这是什么

一个面向 **DeepSeek Harness（DSH）** 的 Agent Skill / 插件，用来做嘉立创EDA专业版环境下的**原理图与 PCB 设计辅助**。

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
- 以前生成板卡的本地示例记录（不在本仓库中，避免混入私人工程）。

**尚未完成、不能直接提交赛事的硬材料：**
- 至少 3 个可运行、可复现的测试案例（输入 / 运行命令 / 预期结果）；
- 项目演示视频；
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

- DeepSeek Harness（DSH）；
- `easyeda-api`（或 `easyeda-cli`）技能与正在运行的嘉立创EDA专业版 / 桥接；
- 嘉立创EDA专业版客户端（本机调试版本为 4.1.128）；
- 模型/Agent 宿主通过 DSH 接入（当前开发环境为 DeepSeek Harness）。

插件本身不包含账号、API Key 或任何私人 EDA 工程。

## 怎么加载插件

本仓库根目录是**公开项目目录**；DSH 插件包在 `plugin/`。

1. 确认 DSH 已安装并启用 `easyeda-api`。
2. 将 `plugin/` 作为本地 DSH 插件加载/启用（具体入口以 DSH 插件管理 UI 为准）。
3. 打开 EasyEDA Pro 工程并确认桥接可用后，用自然语言发任务。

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

当前版本**还没有**把 3 个赛事测试案例整理成可运行脚本。计划：

- 案例 A：HLW8032 最小板；
- 案例 B：INA226 评估板（含高边 5mΩ/10A 功率与 Kelvin 核算）；
- 案例 C：异常用例（去掉去耦/制造标号重叠），验证审核能 FAIL 并指导返修。

等 `tests/` 和运行命令补齐后，会在这里给出结果；现在不伪造测试通过记录。

## 许可证与第三方内容

- 本仓库**原创代码与文档**采用 `LICENSE` 中的 MIT 许可证（Copyright 2026 Project Contributors）。
- 插件中的参考资料整理/摘要来自公开文章与嘉立创EDA Wiki，**不是全部原创**；来源和许可提示见 `NOTICE.md`。
- 不隶属于嘉立创EDA；EasyEDA/嘉立创EDA 名称与参考设计的权利归其各自权利人。

## 开发记录

- 2026-12-18：建立真实本地仓库并完成首笔公开快照提交。
- 2026-12-18：创建 GitHub 公开仓库 `Gongqibin/lceda-ai-hardware-skill` 并推送 `main`；设置仓库主题与真实作者身份。
- 后续 commit 记录实际功能、测试、修复与视频/发布材料。
