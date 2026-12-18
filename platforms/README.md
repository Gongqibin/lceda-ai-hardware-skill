# 多平台安装与支持矩阵

同一个核心工作流（选型闸门 + 模板化设计 + 硬规则 1..19 + 逐条审核）按宿主能力分成四种入口。

| 平台/入口 | 位置 | 形式 | 能否实际改 EDA 工程 |
|---|---|---|---|
| DeepSeek Harness（DSH）原生插件 | `plugin/` | `package.json` + `index.js` + `cordis.patch.yml` + `assets/` | **能**，需 `easyeda-api` 技能和桥接 |
| 通用 Agent Skill（支持 `SKILL.md` 的宿主） | `platforms/agent-skill/lceda-schematic-layout/` | 根目录 `SKILL.md` + `assets/` | 看宿主是否提供 EDA/CLI/MCP/文件工具；没有就只能做知识模式 |
| 豆包技能 | `platforms/doubao-skill/lceda-schematic-layout/` | 根目录 `SKILL.md` + `assets/` | 纯技能模式只做流程/审查；要有本地电脑/连接器等工具能力才可尝试执行 |
| 豆包知识库流程版 | `platforms/doubao-knowledge-base/` | 纯 Markdown 知识文档，带推荐提示词 | **不能**；用于需求、选型、方案、评审和审核表 |
| 其他知识库/聊天 AI | 上传上面的知识库 Markdown | 同豆包知识库 | **不能**；纯知识模式 |

> 本仓库当前真正跑过真实 EDA 操作的是 **DSH 原生插件**。通用 Agent Skill、豆包技能、豆包知识库是按公开格式整理的安装包/流程包；未在豆包客户端实机逐项导入验证，导入入口/能力边界以你安装的版本为准。

## 1. DSH 原生插件

- 在 DSH 的 **插件（Plugins）→ 添加插件（Add plugin）** 选择 `plugin/` 文件夹。
- 另外安装 `easyeda-api` 技能（仓库外）：仓库首页有依赖说明。
- 插件版本 1.2.0；不需要重新构建客户端。

## 2. 通用 Agent Skill

- 复制 `platforms/agent-skill/lceda-schematic-layout/` 整个文件夹到支持 Agent Skills 的宿主的技能目录；文件夹名保持 `lceda-schematic-layout`。
- 例：部分 Claude Code 版本使用用户级 `~/.claude/skills/`；Codex/Cursor/其他宿主是否有 Skills 入口、目录在哪里，以当前版本官方文档/界面为准。
- 无 EDA 工具时自动按“知识模式”回答，不会声称改过工程。

## 3. 豆包技能

- 打开豆包桌面客户端的 **技能（Skills）→ 导入技能**。
- 选择文件夹 `platforms/doubao-skill/lceda-schematic-layout/`（根目录有 `SKILL.md`）。
- 若找不到该入口：使用下面的知识库流程版。
- 豆包技能本身不等于 DSH 插件，`index.js`、`cordis.patch.yml` 不会被豆包使用。

## 4. 豆包知识库流程版（重点）

- 打开豆包知识库/智能体知识设置，上传 `platforms/doubao-knowledge-base/` 下的 `00`—`11` Markdown 文件。
- 如果只接受单文件，上传 `合集/一创EDA-豆包知识库流程版-合集.md`。
- 把 `00-开始使用与总流程.md` 里的“推荐指令”粘贴到智能体/对话。
- 流程版能做选型、布局计划、网表和人工审核；**不能操作嘉立创EDA**。
- 同样的 Markdown 也可上传到其他支持知识库的 AI 平台使用。

## 真实验证边界

- DSH 原生插件在此仓库的前序提交中实际用于完成 STM32F103C8T6 最小系统板，有人工/API DRC、网表、导出图和审核表，见 `examples/stm32f103c8t6-minimal/`。
- 多平台打包的格式、路径和前端元数据按公开规范整理并做了本地文件/语法/压缩包一致性校验；未在豆包、Claude Code、Codex 等宿主上实际导入。不要把“已打包”理解成“已在每个平台实测”。
