# 一创EDA原理图排版设计（lceda-schematic-layout）

一个 DeepSeek Harness 插件：注册 `lceda-schematic-layout` 技能，教 Agent 用 `easyeda-api` 桥接把嘉立创EDA专业版（EasyEDA Pro）原理图按参考模板重新排版。

> 多平台入口：仓库根 `platforms/` 另有通用 Agent Skill、豆包技能、豆包知识库流程版。本 README 只说明 DSH 原生插件；其他平台见仓库的 `platforms/README.md`。

## 它能做什么

- **画图前参考总则**：每次画/改原理图前先读 `assets/schematic-design-reference.md`，把四篇规范文章中的需求/选型、可读性、电气/接口和审核原则带进本次绘制
- **开工前选型闸门**：用户提出画板/原理图后，先分析需求，输出《元器件使用清单》和《封装清单》（推荐+备选、参数、封装、风险）供用户选择；确认前不修改 EDA 工程
- **交图前逐条审核闸门**：最终高清图生成后，按 `assets/pre-delivery-audit-template.md` 把当前生效的硬规则 1..N 逐条写 PASS/FAIL+证据、保存审核表；没有审核表不得交图；DRC 0 不能代替文字/标号重叠检查
- 从参考图/PDF/JSON 提取分区框、标题、槽位，换算成 EDA 坐标（10 mil 单位，Y 向上）
- 重排器件、旋转、清掉旧标号并按快照网表重建网络标号
- 画分区矩形框和模块大标题（画布图元，可设颜色/字号/线型）
- 逐网络比对网表，确保重排前后连接一字不差
- 导出整页 PNG 做视觉核对
- 按用户给的目标图/PDF 沉淀模块电路模板：去耦电容、3.3V 转换、复位/按键、晶振、最小系统板模块

## 技能名

- Skill：`lceda-schematic-layout`
- 插件显示名：**一创EDA原理图排版设计**

安装并启用后，Agent 的可用技能里会出现 `lceda-schematic-layout`，也可以在对话里说“按这个模板排版原理图”来触发。

## 依赖与前提

- `easyeda-api` 技能已安装
- 嘉立创EDA专业版已打开目标工程，且 EDA 桥接在运行（端口 49620-49629）
- 用户已有可用的原理图工程
- 画新板/新原理图时，先等用户确认元器件使用清单和封装清单，再操作 EDA

## 内容清单

- `assets/SKILL.md` — 技能正文（步骤、代码片段、坑点）
- `assets/layout-template-n32g430.json` — 从参考 PDF 精确提取的 A4 布局模板
- `assets/stm32-v2-layout-plan.json` — STM32F103C8T6_MinSys_v2 的完整落地示例（坐标 + 预期网表）
- `assets/example-result.png` — 示例最终导出图
- `assets/3v3-power-template.json`、`assets/reset-circuit-template.json`、`assets/crystal-circuit-template.json` — 3.3V / 复位 / 晶振电路模板
- `assets/reset-template.png`、`assets/crystal-template.png` — 复位/晶振目标参考图
- `assets/f103-minimum-system-template.json` — F103 最小系统板模块电路规则（Type-C、LDO、去耦、复位、BOOT、SWD、晶振、LED、扩展排针、U1 引脚表）
- `assets/f103-minimum-system-reference.pdf` / `.png`、`assets/f103-modules/*.png` — 参考板整页与各模块放大图
- `assets/sky-star/sky-star-family-template.json` — 天空星核心板 + 筑基学习板的页面级模块电路规则、BOM 兼容表、外设模块与注意事项
- `assets/sky-star/reference/*.pdf`、`assets/sky-star/pages/{core,learning}/*.png` — 天空星核心板（9 页）与筑基学习板（20 页）参考 PDF 和页面图
- `assets/component-selection-guide.json` — 常用元器件（电阻/电容/晶振/磁珠/保护器件/连接器/功能 IC）与选型、封装、额定和常见组合；含 additionalBoards 补充
- `assets/selection-gate-template.md` — 画板/原理图开工前的选型清单模板（需求分析、元器件使用清单、封装清单、用户确认）
- `assets/recheck-checklist.json` — 复检清单（复位/3.3V/Type-C/晶振模板、黑框内检查、文字/标号不重叠、单节点单标号、网表复检）与本次事故记录
- `assets/pre-delivery-audit-template.md` — **交图前逐条审核表模板**：最终高清图生成后，硬规则 1..N 逐条写证据/PASS/FAIL；空白或未核即不交付
- `assets/schematic-design-reference.md` — **画图前参考总则**：用户提供的四篇原理图规范文章总结，按“画图前/画图中/交图前/不要照搬”整理；每次开始画原理图前先读
- `assets/component-knowledge-resistor.md` — **电阻基础知识**：嘉立创EDA Wiki 电阻篇整理（R=U/I、R=ρL/A、P=I²R、温度系数、阻抗区别、采样电阻/Kelvin、功率核算）
- `assets/lceda-pro-quick-start.md` — **官方快速入门操作参考**：建库/建工程/原理图/DRC/转 PCB/布局布线/铺铜/制造文件导出，与本插件 API 流程对照
- `assets/pcb-layout-routing-guide.md` — **PCB 布局/走线参考**：原理图规范、布局六步、走线六要素/要点/常见错误
- `assets/pcb-module-design-guide.md` — **PCB 模块设计参考**：LDO、DC-DC、晶振、USB、SD、SIM、天线、以太网、HDMI
- `assets/schematic-quality-checklist.md` — **优秀原理图设计规范补充检查**：分模块、关键参数、元件注释、测试点、NC/NF、版本、连接器/防呆、BOM 与评审闭环；明确不照搬工具绑定的有争议条目
- `assets/hard-rule-audit.json` — 硬规则逐条审核规则：1..N 每条 PASS/FAIL+证据，任一 FAIL 返修后从第 1 条重新全量审核；强制引用逐条审核表模板
- `assets/additional-boards/additional-boards-strengths.json` — MSPM0G3507、衡山派 D133EBS、ESP32-S3R8N8 的优点提炼与补充规则
- `assets/additional-boards/reference/*.pdf`、`assets/additional-boards/pages/{mspm0g3507,hengshan-d133ebs,esp32s3r8n8}/*.png` — 这三块参考板的 PDF/页面图

## 局限

- 主要是排版和分区分组；用户明确要求按模板新增/改电路时也会改拓扑，但会重新读网表核对
- 模板里的器件值（LDO 电容、晶振负载电容、USB 防护等）只是参考，具体项目要按器件手册/晶体 CL 核对
- 画布图元需要对应原理图页处于打开状态
- 必须按用户的模板/参考图样式来（比如 N32 模板是黑色细实线框 + 黑色楷体大标题）
- 依赖 EDA 客户端与桥接，不能离线纯文本完成
