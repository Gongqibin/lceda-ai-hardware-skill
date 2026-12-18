---
name: lceda-schematic-layout
description: >-
  嘉立创EDA专业版原理图排版设计（一创EDA原理图排版设计）。当用户要求画某块电路板/原理图、按参考模板或分区模板
  重排原理图、绘制模块分区框与标题、整理最小系统原理图布局时使用。收到画板/原理图请求后先输出元器件使用清单
  和封装清单供用户选择，确认后才执行。需要 easyeda-api 技能与 EDA 桥接。
---

# EDA 原理图排版设计

把一张已经能工作的原理图，按参考模板（分区框 + 标题 + 分区布局）重新摆一遍，同时**保证网表连接一字不差**。适用于嘉立创EDA专业版（EasyEDA Pro），配合 `easyeda-api` 技能和桥接使用。

## 画图前必读

每次开始画/改原理图前，先读 `assets/schematic-design-reference.md`（用户提供的四篇规范文章总结），把其中的需求/选型、可读性、电气/接口和审核原则带进来；具体模板、硬规则 1..19、选型清单和逐条审核表仍然优先。参考文档中的工具/团队约定、特定器件条件和“不要照搬”清单不要当硬规则。

**器件基础**：涉及电阻、采样电阻、分压/限流/上拉功率时，再看 `assets/component-knowledge-resistor.md`（嘉立创EDA Wiki 学习整理）。重点：`R=U/I`、`R=ρL/A`、`P=I²R=U²/R`、温度系数、电阻与交流阻抗的区别、采样电阻的 Kelvin 接法；具体器件的耐压/功率/TCR 以数据手册为准。

**EDA 操作基础**：桥接不可用或需要人工界面兜底时，对照 `assets/lceda-pro-quick-start.md`（官方快速入门整理）：建库→建工程→原理图→DRC→更新/转换到 PCB→导入变更→设计规则/布局/布线/铺铜→PCB DRC→导出 BOM/PDF/坐标/Gerber/STEP/DXF。该文档是 UI 流程参考，本技能仍优先用 API 桥接，硬规则和逐条审核不变。

**PCB 设计参考**：做 PCB 布局/走线/模块时，先读 `assets/pcb-layout-routing-guide.md`（原理图规范、布局六步、走线六要素、常见错误）和 `assets/pcb-module-design-guide.md`（LDO、DC-DC、晶振、USB、SD、SIM、天线、以太网、HDMI 的布局/布线）。这些是官方 Wiki 的参考值，**不是硬规则**；线宽、间距、阻抗、长度和拓扑按板层、板厂工艺、器件/接口手册核对。不要改动用户现有工程，除非用户明确要求。

## 适用场景

- 用户提出画某块电路板或原理图——先做需求分析，输出元器件使用清单和封装清单，等用户选择后再执行
- 用户给了一张参考图/PDF/JSON 模板，要求把现有原理图「按这个调整」「排版」
- 要求画出模块分区框、模块标题、重排器件位置
- 要求保留原有电气连接，改完后网表必须与改前一致
- 最小系统板、模块化分区（电源/晶振/复位/烧录/主控）原理图整理

## 资源（本技能自带）

- `layout-template-n32g430.json` — 从 N32G430 参考 PDF 精确提取的 A4 模板：8 个分区框、9 个标题、42 个器件槽位
- `stm32-v2-layout-plan.json` — 完整落地示例（STM32F103C8T6_MinSys_v2）：21 个器件最终坐标 + 12 个网络预期结果
- `example-result.png` — 该示例的最终导出图
- `selection-gate-template.md` — 开工前选型闸门模板：需求分析、元器件使用清单、封装清单、用户确认表
- `schematic-design-reference.md` — **画图前必读**：四篇用户提供规范文章的总结（需求/选型、可读性、电气/接口、审核、不要照搬）
- `component-knowledge-resistor.md` — 电阻基础知识（嘉立创EDA Wiki 学习整理：欧姆定律、R=ρL/A、温度系数、功率、采样电阻/Kelvin、阻抗区别）
- `lceda-pro-quick-start.md` — 嘉立创EDA专业版快速入门整理：建库/建工程/原理图/转PCB/布局布线/铺铜/DRC/导出与 UI 路径对照
- `pcb-layout-routing-guide.md` — PCB 设计参考：原理图规范、布局六步、走线六要素、常见错误
- `pcb-module-design-guide.md` — PCB 模块参考：LDO/DC-DC/晶振/USB/SD/SIM/天线/以太网/HDMI
- `schematic-quality-checklist.md` — 详细的质量补充检查（非硬规则）
- `pre-delivery-audit-template.md` — 交图前硬规则 1..N 逐条审核表
- `hard-rule-audit.json` — 硬规则审核规则/模板索引

## 排版硬规则（不可违背）

1. **所有文字/标注互不重叠**：网络标号、元件位号、元件值（Name/Value）、自定义文本、图片（含符号图形）彼此不能重叠，也不能压到器件符号、引脚号或模块框线上。改完必须用 `eda.sch_Document.renderRegion(...)` 按分区高清渲染（width 900~1800）逐区目检；`getNetlist` 只证明电气连接，不证明版面没压字。
   - 常见修正：移开器件（例：C9 从 y=760 上移到 y=790，避开 J2 符号）；用 `sch_SourcePrimitiveComponent.updateAttribute({ ...identity, primitiveId, key: 'Designator', x, y })` 挪位号（例：S1 的位号贴住 1 脚脚号，挪到 835,650）；必要时把过长的 Name/Value 改短。
2. **器件尽量模块化**：所有器件都要归入功能模块，每个模块都要有框和标题；标题按核心器件/功能命名，例如主控区叫「STM32F103C8T6 芯片」而不是笼统的「MCU 主控芯片」。
3. **去耦电容统一用「母线 + 电源/地符号」模板**（图二）：多颗并联去耦电容排成一排，上方一条公共电源母线、下方一条公共地母线，每颗电容用短竖线接到两条母线；内部电容连接点和电源/地引出点要有结点；只在母线各放一个电源符号（3V3/VCC）和一个地符号（GND），不逐颗打网络标号；每颗电容右侧显示位号和值（如 `C1`/`100nF`）；母线只连到最外侧电容，两端不留悬空线头。以后所有去耦电容电路都按这个模板画。
4. **3.3V 电压转换电路统一按图一模板画**：`J2`（5V/GND 排针）在左；`U2 AMS1117-3.3` 居中；输入侧 `100nF + 10uF` 并联在 5V 与 GND 之间，输出侧 `10uF + 100nF` 并联在 3V3 与 GND 之间；输入/输出各一条公共母线、底部一条公共地母线并打结点；5V 电源符号在输入母线左端、3V3 在输出母线右端、GND 在底部公共地母线；U2 pin2 VOUT 用导线从左侧绕过芯片顶部连到输出母线（与 pin4 同网）；pin1 GND 单独用 GND 标号；每颗电容右侧显示位号和值；标题「3.3V 电压转换」放在右下方。母线要与相连电容的引脚齐平，或放在引脚上方；短竖线不得向上探出母线。以后 3.3V 转换电路都这么画。
5. **复位/按键电路统一按图一竖向模板画**：3V3 电源符号在顶部 → 上拉电阻竖放（位号/值在右）→ 节点（只放一个网络标号）→ 按键竖放到 GND 符号 → 电容竖放在右侧跨接节点与 GND；上下节点都要有结点；不要给按键每个脚分别挂标号。图一参考为 `3V3→R7 4.7K→PD7→KEY4→GND，C7 100NF`。实际工程按现有位号/值/网络复用，不盲目照抄冲突位号/网名；4 脚按键旋转 90° 时顶部 2/4 并为 NRST、底部 1/3 并为 GND。以后复位/按键电路都这么画。
6. **晶振电路统一按图二竖向结构画**：晶振竖放；两颗电容水平放在晶振左侧（上节点一颗、下节点一颗），右引脚接晶振节点、左引脚接左侧竖向 GND 母线；GND 母线中点用短横线挂一个朝左的 GND 符号；上下节点各打结点，并各向右拉一小段线放**一个**网络标号；电容不再单独挂 GND 标号。上电容位号/值在上方，下电容在下方；晶振位号在右，值在下或右。以后晶振电路都这么画。
7. **最小系统板模块电路按 F103 参考模板画**：Type-C 的 CC1/CC2 各 5.1kΩ 下拉到 GND、D+ 经 1.5kΩ 上拉到 3V3；LDO 输入/输出各 1uF+100nF（按 LDO 手册调整，AMS1117 用 10uF）、CE 接 VIN、NC 悬空；每个 VDD/VDDA 配一颗 100nF；复位用 10kΩ + 100nF + 按键；BOOT0/BOOT1 用 10kΩ 跳线（必须保证默认电平确定）；SWD 4 脚 + 100nF；8MHz/32.768k 晶振按 CL 配负载电容（参考 12pF，4 脚晶振外壳脚接地）；VBAT 无电池时接 3V3。新建最小系统板按此清单，已有工程保留并核对现状。完整模块规则、引脚表和注意事项见 `assets/f103-minimum-system-template.json`。
8. **天空星系列按「核心板 + 筑基学习板」两层模板画**：核心板只放 LQFP-100 多 MCU 兼容最小系统（USB Type-C + ESD/保险丝 + 5V→3.3V LDO、8MHz/32.768kHz 晶振、10uF + 6×100nF 去耦、复位/BOOT/唤醒/用户 LED、可选 TF/SPI FLASH、2x5 调试口、双 80pin 排针）；底板放电源入口保护/5V Buck/多路 3.3V 与 5V 限流/隔离 5V，以及通信、音频、电机、传感器等外设，经 H1/H2 排母 + P1/P2 排针连接；兼容多 MCU 时按 BOM 表选贴 R5/R6/R7/C8/C9。完整页面级规则见 `assets/sky-star/sky-star-family-template.json`。
9. **常用元器件与选型按基础清单查**：去耦 100nF/10uF、复位 10k+100nF、BOOT 10k+3 脚跳线、USB CC 5.1k×2+D+ 1.5k（按 MCU）+22Ω+ESD+500mA 保险丝、I2C 4.7k（长线/多器件 2.2k）、SPI CS 10k+22Ω、晶振 C0G 负载电容按 CL、ADC 100Ω/100nF+ESD（≤3.3V）、CAN/RS485 隔离 5V+120Ω 终端+ESD、电源入口 TVS+自恢复保险丝+LDO/Buck、接口 ESD+串阻+100nF；具体值和封装按器件手册/电流/耐压/散热选。完整表见 `assets/component-selection-guide.json`。
10. **多电源域/显示/RF/USB 组合板借鉴这些做法**：5-18V 输入→Buck 5V→Buck 3.3V/1.1V，核心/IO/PSRAM 各自去耦；显示屏单独升压/电荷泵产生 AVDD/VGH/VGL/VCOM，背光恒流/PWM，LVDS 100Ω 差分/RGB 分组可换，FPC 方向/可选 JTAG 标清；NOR/NAND 共用封装且 CS/WP/HOLD 上拉/50mil 等长；WiFi 50Ω 匹配/模块 BOM 选贴；摄像头 2.8V LDO/多电压核对；USB 可用 Hub 共享 Type-C + CH340 自动下载；复位 RC/ROSC/strapping/PSRAM 选贴按 MCU 手册。详见 `assets/additional-boards/additional-boards-strengths.json`。
11. **复检是硬性交付项**：每次生成/改图后必须按 `assets/recheck-checklist.json` 逐项打勾：复位/3.3V/Type-C/晶振/去耦模板、所有器件/位号/值/网络标号/标题/电源符号完全在黑框内、一个节点只放一个网络标号、网络标号/位号/值互不重叠、网表重新核对。模板没照做、标号重复、文字出框或压字，就不算完成，必须重做后再交。
12. **Type-C 供电必须按 F103 参考模板**：CC1/CC2 各 5.1kΩ 接 GND；D+ 1.5kΩ 上拉到 3V3；D+/D- 用标号接 PA12/PA11；GND、VBUS 用电源/地符号而不要逐脚网络标号；VBUS 两脚、GND 两脚和外壳都要接地；SBU1/SBU2 不接并画 **×（居中放在引脚上）**。**GND 与 +5V 符号不能紧贴/重叠；放不下就扩大 Type-C 框或移走可选模块，不能压缩到看图像短接。1.5kΩ 上拉下端必须直接用导线接到 D+ 节点，不能再额外挂一个 USB_D+ 标号当补丁。**参考图：`assets/f103-modules/01-type-c-usb.png`。
13. **禁止网络标号文字与导线重叠**：网络标号文字不能压在任何导线上，长导线也不能穿过标号文字。已经用导线连通的同网节点，不要为了“模板看起来完整”再在线上硬挂重复标号；需要标号时放在独立短引线的空白处，文字与导线留间距。D+ 这类长线尤其注意，别让标号贴在长线上或让长线穿过 DP1/DP2 标号。
14. **原理图文本对象字号统一 0.15**：模块标题等 Text 对象统一 `fontSize=15`（EasyEDA 的 0.15），不能一部分 20 一部分 15；改完要重新排版标题位置，放在各自黑框底部/空白处，不压器件、不压线、不出框。位号、值、网络标号各有自己的标注字号，不要和模块标题混在一起改。
15. **严格禁止元素重叠（总则）**：网络标号文字、普通文字不得压在任何导线上，也不得被导线穿过；元器件的位号（Designator）、值（Value）、名称（Name）、网络标号（NET）、引脚名/引脚号、标题、自定义文本、器件符号、电源符号和导线之间，任何两样都不能相互重叠。**不同元器件之间也不能重叠**：器件的符号本体/封装占地/焊盘/丝印/3D 本体都不能压到另一个器件，原理图和 PCB 都一样（PCB 尤其检查连接器、保险丝座、MOV、接线端子、排针和安装孔）。交图前按此逐区看高清渲染，并用封装边界/外框复核；发现压字/压线/器件互压，先挪文字、走线或整体移动器件，不能只靠网表或 DRC 判断。
16. **模块必须整体落在黑框内**：黑框线不能穿过器件本体、引脚、导线、网络标号或标题；所有内容（包括电源/地符号、引脚号、引脚名、位号、值）都要在所属黑框线以内。模块部分出框时，要把整个模块内容移到框内（必要时下移/调框线留边）并重新排版，不能只挪单个元件，也不能只改框的一边；移动后再查一遍四边和四角。
17. **禁止导线与导线、导线与符号重叠**：同一路径上不能叠两根导线或重复线段；不同网络不能重叠/交叉后误连；导线不得穿过器件本体、电源/地符号、引脚号和文字。连线要绕开符号，T 形/分支要落在真正的结点上。每次移动模块后，必须用实际引脚坐标重新核对 X 标记、电源符号和导线端点，不能沿用旧坐标。
18. **硬规则逐条审核是交付闸门**：每次交图前，必须把当时生效的**每一条硬规则（1 到 N，含新增规则）逐条审核**。使用 `assets/pre-delivery-audit-template.md` 生成一张本次图的逐条审核表：每条都要有规则号、审核对象、证据（坐标/网表/DRC/高清图）和 PASS/FAIL（N/A 要写原因），不能只写“已检查/无问题”，也不能用“复检清单看过了”代替逐条规则审核。审核必须在**最终高清图生成后**执行；改图后重跑 1..N，不能只补 FAIL 的那条。任何一条 FAIL、空白或未核，就不得交图；只有全部 PASS 才能交付。没有逐条审核表，最终回复不能声称完成。审核记录模板见 `assets/pre-delivery-audit-template.md` 和 `assets/hard-rule-audit.json`。
19. **先选型后执行（强制开工闸门）**：用户提出“画某块电路板/原理图”后，先做需求分析，输出《元器件使用清单》和《封装清单》给用户选择；**用户明确确认选型前，不得新建或修改 EDA 工程、不得放置元件、不得绑定器件/封装、不得开始画线。** 清单必须写清每个功能的推荐器件和备选、数量、关键参数、用途、封装、风险和需用户决定的选项。确认后再按第 0A 步执行。模板见 `assets/selection-gate-template.md`。

## 选型清单闸门（开工前，必须先做）

当用户提出画板/原理图时，先停手做下面五步，不能直接进 EDA 改图：

1. **需求分析**：电源、MCU、接口、通信、传感器、执行器、调试、指示灯、尺寸/层数/成本/供货约束，以及不确定项。
2. **列《元器件使用清单》**：按功能列位号或暂定位号、数量、推荐型号、备选型号、关键参数（电压/电流/精度/速度/接口/温度）、用途/理由、是否可选、需用户决定的风险。
3. **列《封装清单》**：每个器件的推荐封装和备选封装、引脚数/间距/尺寸、焊接方式（贴片/插件）、PCB 注意事项；封装必须与器件型号匹配。电阻/电容/电感按用户已定的“通用器件 + Value 决定值”原则：封装正确即可，不要为阻容值强行换料号。
4. **等用户选择**：把两个清单和“推荐方案 vs 备选方案”的取舍交给用户；不在用户选择前继续执行。
5. **确认后执行**：用户确认后，才进入快照、建/改工程、放器件、绑定 Device/Footprint、按模板画和复检。选型清单要保留为工程记录；后续若无用户同意，不私自更换清单里的器件/封装。

## 前置检查

> 开始画之前先读 `assets/schematic-design-reference.md`；再按硬规则 19 走选型闸门。

0. 收到画板/原理图请求后，先按硬规则 19 输出元器件使用清单和封装清单，等待用户选择；未确认不进入下面任何步骤。
1. 加载 `easyeda-api` 技能，确认桥接在运行（端口 49620-49629），`/health` 的 `edaConnected=true`
2. 用 `dmt_Project.getCurrentProjectInfo()` 确认当前活动窗口是**目标工程**（多窗口时尤其要核对工程名，别改错参考工程）
3. 备份磁盘上的 `<项目>/sch/<页>/P*.esch2`
4. 页面尺寸：A4 画布为 1179×836 单位；坐标单位 = 10 mil = 0.254 mm，**Y 轴向上**，100 mil 栅格 = 10 单位
5. 从 PDF 提取模板时：单位 = pt / 0.72；`y_up = (pageHeight_pt - y_pt) / 0.72`。参考 PDF 实际可能是 A4 而非 A3，务必按 PDF 实际页面尺寸换算

桥接调用方式（PowerShell）：

```powershell
$body = @{ code = $code } | ConvertTo-Json -Compress
Invoke-RestMethod -Uri 'http://127.0.0.1:49620/execute' -Method Post -Body $body -ContentType 'application/json'
```

## 标准流程（务必按顺序）

### 0A. 选型清单闸门（用户确认前不执行）
收到“画某块板/原理图”的请求后，先按硬规则 19 和 `assets/selection-gate-template.md` 输出：
- 需求分析与不确定项
- 《元器件使用清单》（推荐 + 备选、数量、关键参数、用途、封装、风险）
- 《封装清单》（封装、引脚/尺寸、贴片/插件、PCB 注意事项）

把清单交给用户选择并等待明确确认；确认前不打开/新建/修改目标工程，不放置或替换器件，不绑定 Device/Footprint，不画线。用户确认后才进入下面的快照流程，且按确认后的清单执行。

### 0. 快照：网表 + 引脚坐标 + 器件 ID

改之前先把「每个器件每个引脚属于哪个网络」存下来，这是之后唯一的重连依据。

```js
const proj = await eda.dmt_Project.getCurrentProjectInfo();
const schs = await eda.dmt_Schematic.getAllSchematicsInfo();
const identity = { projectId: proj.uuid, schematicName: schs[0].name, pageName: schs[0].page[0].name };
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
const j = JSON.parse(await eda.sch_Netlist.getNetlist('JLCEDA'));
const snap = {};
for (const k of Object.keys(j.components || {})) {
  const c = j.components[k], p = c.props || {};
  const g = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: p.Designator });
  if (!g || !g.ok) continue;
  snap[p.Designator] = {
    id: g.value.primitiveId, x: g.value.x, y: g.value.y, rot: g.value.rotation,
    pins: (g.value.pins || []).map(function (pin) {
      const info = (c.pinInfoMap || {})[String(pin.pinNumber)] || {};
      return { num: pin.pinNumber, x: pin.x, y: pin.y, net: info.net || '' };
    })
  };
}
// 把 snap 存到文件，后面校验网表一致时用
```

### 1. 计划坐标

- 从模板（或参考图）取分区矩形、标题位置、模块名称
- 把现有器件按功能归入分区：电源/晶振/复位/烧录/主控……
- 器件间距要留足（见「坑点 1」）
- 标题通常位于分区底部，底部 30~35 单位高度别放器件
- 模块标题按核心器件/功能命名（如「STM32F103C8T6 芯片」），主控区也要有模块框
- 摆放时预留「文字不重叠」的余量：标号桩 30 单位、位号/值文本约占 30~60 单位

### 2. 清掉旧的导线/标号

```js
const ws = await eda.sch_PrimitiveWire.getAll();
await eda.sch_PrimitiveWire.delete(ws.map(function (w) { return w.getState_PrimitiveId(); }));
```

注意：`getAll()` 拿到的每个对象用 `getState_PrimitiveId()` 取 ID；删除后网表暂时全空。

### 3. 移动器件

```js
// 先 get 拿 primitiveId，再 update；rotation 也要重设
const g = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: 'U1' });
await eda.sch_SourcePrimitiveComponent.update({
  ...identity, primitiveId: g.value.primitiveId, x: 210, y: 620, rotation: 0
});
```

移动/旋转后一定要 `waitForAllDocsConsistent()`，再重新 `get` 器件读新引脚坐标。

### 4. 重建网络标号（按快照的 pinNumber → net）

```js
for (const ref of Object.keys(snap)) {
  const g = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: ref });
  if (!g || !g.ok) continue;
  for (const pin of (g.value.pins || [])) {
    // 用快照里 引脚号 -> 网络 的映射（旋转后引脚号不变）
    const net = netMap[ref][String(pin.pinNumber)];
    if (!net) continue;
    const r = await eda.sch_SourcePrimitiveAttribute.addNetLabel({
      ...identity, net: net, x: pin.x, y: pin.y
    });
    if (!r || !r.ok) { /* 记录失败：ref.pin net r.error.code */ }
  }
}
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 90000 });
```

### 5. 网表校验（核心验收）

重新 `getNetlist('JLCEDA')`，把每个网络展开为 `元件号.引脚号` 集合，与快照**逐网络比对**；必须完全一致，才算排版完成。示例工程的预期结果见 `stm32-v2-layout-plan.json` 的 `verify.nets`。

### 6. 画分区框和标题（画布图元）

Source API 的文本/矩形没有样式参数；要颜色、字号、线宽，用 `sch_Primitive*`（要求对应图页已打开）：

```js
// 矩形：topLeftX, topLeftY, width, height, cornerRadius, rotation, color, fillColor, lineWidth, lineType, fillStyle
// Y 向上 → topLeftY = 底部 y + height
const rect = await eda.sch_PrimitiveRectangle.create(
  x, y + h, w, h, 0, 0, '#000000', null, 1, 0
);

// 文本：x, y, content, rotation, textColor, fontName, fontSize, bold, italic, underline, alignMode
// alignMode: 1=左上 2=左中 3=左下 4=中上 5=中心 6=中下 7=右上 8=右中 9=右下
// fontSize 单位 = 0.01 inch：A4 上 21.6pt 大字 ≈ 30
const t = await eda.sch_PrimitiveText.create(
  519.5, 693.3, '3.3V 电压转换', 0, '#000000', 'KaiTi', 30, false, false, false, 3
);
```

N32 模板的实测样式：**黑色细实线框（lineWidth 1、整线）**、黑色楷体大字标题（21.6pt ≈ 30）。不要默认套用「红虚线蓝标题」——以用户给的模板为准。

### 6.5 并联去耦电容组（图二模板）

多颗去耦电容（如 C1~C4 100nF）统一这样画：

1. **先让值显示出来**：部分器件的 `Name` 属性被固定成制造商料号且隐藏（如 C1~C4、C11），要先把组件属性 `Name` 改成 `={Value}`，再用 `updateAttribute({ key:'Name', valueVisible:true, x, y, rotation:0 })` 显示值；位号用同样方式摆到电容右侧。示例：`C1` 在上、`100nF` 在下，左对齐。
2. **电容排成一排**：统一旋转 270°（使 pin1=电源在上、pin2=GND 在下），例：x=110/190/270/350，y=200。
3. **两条公共母线**：上方电源母线 `yTop = y + 50`（例 250），下方地母线 `yBot = y - 50`（例 150）；母线只从最左电容 x 画到最右电容 x，不要向两边多伸（悬空线头会显示灰点）。
4. **画线顺序**（`eda.sch_PrimitiveWire.create`，每段单独一次调用）：
   - 先按结点位置分段画上、下母线（例 x 分段 110/190/215/270/350）；
   - 再从每颗电容的引脚竖直拉到母线（上 pin1→yTop，下 pin2→yBot）；
   - 最后从母线中间（例 x=215）各拉一根竖线到母线外：上端 `y=280`、下端 `y=120`，分别放 Power / Ground 网络符号。
5. **放网络符号**：`eda.sch_SourcePrimitiveComponent.addNetFlag({ ...identity, type:'Power', net:'3V3', x:215, y:280, rotation:0 })` 和 `type:'Ground', net:'GND', x:215, y:120`。
   - **关键**：网络符号必须放在引出短线的端点，不能直接压在已合并的母线中段——实测直接放 (215,470) 不会连接，网表会出现 `$1N441/$1N442`；加短竖线引到 (215,280)/(215,120) 后才正确变成 `3V3`/`GND`。
6. **结点**自然生成：内部电容（x=190、270）和电源/地引出点（x=215）是 T 型分支 → 有结点；最外侧电容（x=110、350）是拐角 → 无结点，与图二一致。
7. **验收**：网表里 3V3 应包含 C1.1~C4.1，GND 应包含 C1.2~C4.2，且没有 `$1N...` 残留；再高清渲染确认 `100nF` 等文字不压线、不压器件。

### 6.6 3.3V 电压转换电路（图一模板）

以 STM32F103C8T6_MinSys_v2 的实测落地为例（A4，10mil 单位，Y 向上）：

- `J2` 5V/GND 排针放左侧 `(460,760)`，1 脚 5V、2 脚 GND 各用网络标号。
- `U2` AMS1117-3.3 锚点 `(660,780)`：pin1 `GND`（单独 GND 标号）、pin2 `VOUT`、pin3 `VIN`、pin4 `VOUT`；引脚位置 1@`(600,790)`、2@`(600,780)`、3@`(600,770)`、4@`(710,780)`。
- 输入侧：`C13` 100nF 在 `(525,755)`、`C12` 10uF 在 `(565,755)`，都 rot=270（pin1 在 y=775、pin2 在 y=735）；输入母线 `y=775` 从 `x=500` 到 `x=600`，与两颗电容上脚（y=775）直接齐平；U2 pin3 用 `(600,770)→(600,775)` 短线接母线；5V 电源符号放 `(500,775)` rot=90。
- 输出侧：`C10` 10uF 在 `(770,755)`、`C9` 100nF 在 `(810,755)`，rot=270；输出母线 `y=785` 从 `x=710` 到 `x=860`（pin4 经 5 单位短线引到母线，`(710,785)` 起）；3V3 电源符号放 `(860,785)` rot=270。
- VOUT 环路：pin2 `(600,780)` → `(545,780)` → `(545,813)` → `(790,813)` → `(790,785)`，即从左侧绕过芯片顶部接到输出母线（环路竖线在输入两颗电容之间，不碰 pin1 的 GND 标号）。
- 底部公共地母线 `y=730` 从 `x=525` 到 `x=810`，四颗电容下脚各用 5 单位短竖线接到母线；GND 符号经 `(670,730)→(670,727)` 短竖线挂在母线下方。
- 标题「3.3V 电压转换」放右下方 `(700,693.3)`，避开母线/GND 符号。
- 验收：5V 网含 C13.1、C12.1、J2.1、U2.3；3V3 网含 C9.1、C10.1……U2.2、U2.4；GND 网含 C13.2、C12.2、C10.2、C9.2 和 U2.1；且无 `$1N...` 残留。

要点：不能像旧版那样让 pin2/pin4 各自挂 3V3 标号、输入只有 10uF、输出只有 10uF；必须补齐输入 100nF、输出 100nF，并把两颗 VOUT 引脚用导线真正连起来（或至少保证与输出母线同一网络且可见连线）。

### 6.7 复位/按键电路（图一竖向模板）

参考图一：`3V3 → R7 4.7K → 节点 PD7 → KEY4 → GND`，`C7 100NF` 在右侧跨接节点与 GND；上下各一个结点，节点只标一个网络名。模板图保存为 `assets/reset-template.png`，参数模板为 `assets/reset-circuit-template.json`。

本工程实际落地（按用户选择保留 R1/C11/S1/NRST）：

- 3V3 电源符号 `(780,670)`；`R1 10kΩ` 竖放 `(780,640)` rot270（pin1 3V3 @`780,660`，pin2 NRST @`780,620`）。
- `S1 B3F-4055` rot90 `(780,585)`：顶部 pin2/pin4 @`760,615`/`800,615` 并为 NRST；底部 pin1/pin3 @`760,555`/`800,555` 并为 GND。
- `C11 100nF` 竖放 `(850,585)` rot90：pin2 NRST @`850,605`；pin1 GND @`850,565`，右侧跨接。
- 上节点 y=615：`760,615→800,615`，R1 `780,620→780,615`；再 `800,615→850,615→850,605`。
- 下节点 y=555：`760,555→800,555`，GND `780,555→780,550`；再 `800,555→850,555→850,565`。
- 网络标号只用 `NRST @820,615`（`createNetLabel` 返回 undefined 但能创建；需渲染确认并读网表）；不要逐脚挂标号。
- 位号/值：R1 Designator@`800,648` / 10kΩ@`800,633`；C11 Designator@`865,592` / 100nF@`865,578`；S1 Designator 竖排@`819,585`，值 `B3F-4055` 隐藏。
- 因 4 脚按键比图一 2 脚高，复位区框向下加高：`x=744.4, y=694.5, w=170, h=205`；标题「复位按键」下移到 `y=492`；其它区标题仍在 y=553.3。
- 验收：`NRST = C11.2 R1.2 S1.2 S1.4 U1.7`；GND 含 `C11.1 S1.1 S1.3`；3V3 含 `R1.1`；无 `$` 网络；高清渲染无重叠。

注意：图一的 `C7/PD7/KEY4/R7` 是参考模板；本工程 C7 已是晶振 10pF，复位网络为 NRST，不能直接照抄。保留现有器件时不要只接 4 脚按键的两个脚，否则原网表会变。

### 6.8 晶振电路（图二竖向结构）

参考图二：竖直晶振 `X3`，左侧上/下两颗水平电容 `C35/C32`（20pF），左侧竖向 GND 母线 + 中间旋转 GND 符号；上下节点各一个结点和右侧标号 `OSC_32_IN/OSC_32_OUT`；晶振值 `32.768k Hz`。模板图保存为 `assets/crystal-template.png`，参数模板为 `assets/crystal-circuit-template.json`。

本工程落地（两个晶振都按此风格，保留现状位号/值/网络）：

- `Y1 8MHz` @`(500,638)` rot90：pin1 上=OSC_IN@`500,658`，pin2 下=OSC_OUT@`500,618`。
  - 上电容 `C5 20pF` @`(480,658)` rot180（pin1 右@500,658，pin2 左@460,658）；下电容 `C6 20pF` @`(480,618)` rot0（pin1 左@460,618，pin2 右@500,618）。
  - GND 母线 x=460，y=618..658，中点 638；GND 符号 @`(445,638)` rot270（引脚在右、符号朝左），经 `460,638→445,638` 短横线接母线，母线中点打结点。
  - 节点向右短线 `500,658→525,658`、`500,618→525,618`，末端用 `createNetLabel` 放 `OSC_IN`/`OSC_OUT`。
- `Y2 32.768kHz` @`(660,638)` rot90：pin2 上=PC14@`660,658`，pin1 下=PC15@`660,618`。
  - 上电容 `C8 10pF` @`(645,658)` rot180（pin1 右@660,658，pin2 左@630,658）；下电容 `C7 10pF` @`(645,618)` rot0（pin1 左@630,618，pin2 右@660,618）。
  - GND 母线 x=630，y=618..658；GND 符号 @`(615,638)` rot270，经 `630,638→615,638` 接母线。
  - 节点短线 `660,658→685,658`、`660,618→685,618`，标号 `PC14`/`PC15`。
- 属性位置：C5/C8 位号 y=684、值 y=670；C6/C7 位号 y=604、值 y=590；Y1/Y2 位号 `(x+20,646)`、值 `(x+20,631)`。
- 验收：`OSC_IN = C5.1 U1.5 Y1.1`；`OSC_OUT = C6.2 U1.6 Y1.2`；`PC14 = C8.1 U1.3 Y2.2`；`PC15 = C7.2 U1.4 Y2.1`；GND 含 `C5.2 C6.1 C7.1 C8.2`；无 `$` 网络。
- GND 符号的 `Name` 默认隐藏；用 `updateAttribute({ key:'Name', valueVisible:true, x:flagX-30, y:flagY, rotation:90 })` 把 `GND` 竖排文字显示在符号左侧，才和图二一致（本工程 x=415/585，y=638）。

注意：图二的 `C35/C32/X3/OSC_32_IN/OSC_32_OUT` 和 20pF 只作参考；本工程保留 `Y1/Y2、C5~C8、PC14/PC15、OSC_IN/OSC_OUT` 以及 Y2 的 10pF。电容旋转后引脚可能对调（C5/C8 要 rot180 才能 GND 在左），必须重读引脚坐标再接线。

### 6.9 最小系统板模块电路规则（F103 参考）

参考来源：立创·地阔星 STM32F103C8T6 开发板（F103 / core，2024-06-13）。
- 原 PDF：`assets/f103-minimum-system-reference.pdf`
- 整页参考图：`assets/f103-minimum-system-reference.png`
- 模块放大图：`assets/f103-modules/`（`01-type-c-usb`、`02-ldo-5v-3v3`、`03-led`、`04-reset`、`05-boot`、`06-mcu-decoupling`、`07-mcu-core`、`08-expansion-headers`、`09-swd`、`10-crystal`）
- 结构化模板与 U1 引脚表：`assets/f103-minimum-system-template.json`

**模块电路规则**

1. **Type-C 供电/下载**：`USB1` 16 脚 Type-C。`CC1/CC2` 各经 `5.1kΩ` 到 GND（R10/R9）；`D+` 经 `1.5kΩ` 上拉到 3V3（R11）；`DP1+DP2` 并接 `USB_D+_PA12`、`DN1+DN2` 并接 `USB_D-_PA11`；`VBUS` 两脚接 `+5V`；`GND` 与 `SHELL` 接地；`SBU1/SBU2` 打叉不接。参考板没有 ESD/串阻，正式板建议加 USBLC6-2SC6 等。
2. **LDO 5V→3.3V**：`LDO1` 5 脚：`1 VIN`、`2 VSS`、`3 CE`、`4 NC`、`5 VOUT`。`VIN` 与 `CE` 并接 `+5V`（常开），`VSS` 接地，`NC` 悬空；输入 `C23 1uF` + `C15 100nF`，输出 `C16 100nF` + `C24 1uF`，1uF 在外侧、100nF 靠芯片；共 GND 轨，电源/地符号放在两端。参考 1uF 不是通用值，换 AMS1117 等按手册用 10uF。
3. **LED 指示**：`3V3→R12 1kΩ→LED1→GND`（电源灯）；`PC13→R13 1kΩ→LED2→GND`（PC13 高电平点亮）；LED 阴极接地，电阻在高侧。
4. **复位**：`3V3→R14 10kΩ→NRST`；`NRST→C17 100nF→GND`；`NRST→SW1→GND`；只有节点一个 `NRST` 标号。参考布局是 R14/C17 同列、SW1 在左，上下节点横线连接并打结点。
5. **BOOT 模式选择**：`H3/H4` 三脚排针：1 脚 3V3、2 脚中心、3 脚 GND；`H3.2→R16 10kΩ→BOOT0`、`H4.2→R15 10kΩ→BOOT1`。跳线 2-3 时经 10k 下拉到 GND，1-2 时经 10k 上拉到 3V3。**注意**：不插跳线时中心脚悬空，10k 只是串联电阻；新板建议 BOOT0/BOOT1 另加 10k 下拉到 GND，或保证默认插 2-3。
6. **主控电源滤波**：四颗 `100nF`（C18~C21）分别对应 `VDD_1/VDD_2/VDD_3/VDDA`，并联在 3V3 与 GND 之间；3V3 母线在上、GND 母线在下，内部结点可见。大容量 1uF 放在 LDO；主控离 LDO 远可再加 1uF。
7. **STM32F103C8T6 主控**：`U1` LQFP48。pin1 `VBAT`（参考板单独引出，**未接 3V3**）；pin2 `PC13`；pin3/4 `PC14/PC15 → OSC32_IN/OSC32_OUT`；pin5/6 `PD0/PD1 → OSC_IN/OSC_OUT`；pin7 `NRST`；pin8 `VSSA→GND`、pin9 `VDDA→3V3`；pin10~17 `PA0~PA7`；pin18 `PB0`、pin19 `PB1`、pin20 `BOOT1`、pin21 `PB10`、pin22 `PB11`；pin23 `VSS_1`、pin24 `VDD_1`；pin25~28 `PB12~PB15`；pin29 `PA8`；pin30 `PA9/USART1_TX`；pin31 `PA10/USART1_RX`；pin32 `USB_D-_PA11`；pin33 `USB_D+_PA12`；pin34 `PA13/SWDIO`；pin35 `VSS_2`；pin36 `VDD_2`；pin37 `PA14/SWCLK`；pin38 `PA15`；pin39~43 `PB3~PB7`；pin44 `BOOT0`；pin45 `PB8`、pin46 `PB9`；pin47 `VSS_3`、pin48 `VDD_3`。VDD/VSS 全部按引脚成对处理，GPIO 全部给功能网络名。
8. **SWD 下载接口**：`H1` 四脚：`1 GND、2 PA14/SWCLK、3 PA13/SWDIO、4 3V3`；`C22 100nF` 并在 3V3 与 GND 之间，靠近排针。参考板没有 NRST 脚，需要硬件复位下载时加第 5 脚或把 NRST 引到排针。
9. **晶振电路**：8MHz `X3` 为 4 脚晶振：pin1 `OSC_IN`、pin3 `OSC_OUT`、pin2/pin4 外壳接地；`C34 12pF`（OSC_IN→GND）、`C33 12pF`（OSC_OUT→GND）。32.768kHz `X5` 为 2 脚：左 `OSC32_IN`、右 `OSC32_OUT`；`C27/C28 12pF` 分别到 GND。负载电容按晶体 CL 计算，12pF 是参考值；本工程现用 Y1 8MHz 20pF、Y2 32.768k 10pF，不要盲改。
10. **扩展排针**：`H2/H5` 各 1x20 2.54mm；H2：`1 GND、2 GND、3 3V3、4 NRST、5 PB11、6 PB10、7 PB1、8 PB0、9 PA7、10 PA6、11 PA5、12 PA4、13 PA3、14 PA2、15 PA1、16 PA0、17 OSC32_OUT、18 OSC32_IN、19 PC13、20 VBAT`；H5：`1 3V3、2 GND、3 +5V、4 PB9、5 PB8、6 PB7、7 PB6、8 PB5、9 PB4、10 PB3、11 PA15、12 USB_D+_PA12、13 USB_D-_PA11、14 PA10/USART1_RX、15 PA9/USART1_TX、16 PA8、17 PB15、18 PB14、19 PB13、20 PB12`。

**网名与画法约定**
- 时钟用 `OSC_IN/OSC_OUT`、`OSC32_IN/OSC32_OUT`；复位 `NRST`；启动 `BOOT0/BOOT1`。
- USB 用 `USB_D+_PA12`、`USB_D-_PA11`；SWD 用 `PA13/SWDIO`、`PA14/SWCLK`；UART 用 `PA9/USART1_TX`、`PA10/USART1_RX`。
- 普通 GPIO 直接用 `PA0~PA15`、`PB0~PB15`、`PC13`；电源用 `+5V`、`3V3`、`GND`、`VBAT`。
- 模块各自就近放电源/地符号，靠功能网络名跨模块互连；模块框、标题、器件值按当前项目模板统一，不要和参考板绿色框混用。

**参考板需要修正/注意的点**
- `VBAT` 未接 3V3：不用备用电池时要把 VBAT 接到 3V3（0Ω/跳线/直连）；否则备份域可能无电。
- `BOOT0/BOOT1` 的 10k 在参考图里串在跳线中心脚上，跳线不插会浮空；新板要另加下拉或保证默认短接 2-3。
- USB 没有 ESD/串阻；正式板按场景加 ESD 和可选 22Ω。
- LDO 输出 1uF 只适用于参考 LDO；具体看数据手册（AMS1117 用 10uF）。
- 晶振 12pF 是参考值，按 CL 计算；4 脚晶振外壳脚必须接地。
- SWD 4 脚没有 NRST；需要硬件复位下载时补 NRST。
- 参考板用独立 GND 符号；若套用我们的母线模板，母线与电源/地符号的结点要重画。

**最小系统板验收清单**
- 3V3 包含 U1 的 VDD_1/VDD_2/VDD_3/VDDA 和 LDO VOUT；GND 包含 U1 所有 VSS/VSSA、Type-C 地/外壳、LDO VSS 和所有电容接地端。
- Type-C：CC1/CC2 各有 5.1k 到 GND，D+ 有 1.5k 到 3V3，D+/D- 到 PA12/PA11。
- LDO：VIN 与 CE 接 +5V，VSS 接地，NC 悬空；输入/输出各有 1uF+100nF。
- 复位：3V3-R14-NRST，NRST-C17-GND，NRST-SW1-GND。
- BOOT0/BOOT1 有确定的默认电平。
- 每个 VDD/VDDA 附近有 100nF；数量与电源引脚数匹配。
- OSC_IN/OSC_OUT、OSC32_IN/OSC32_OUT 各有负载电容到 GND；4 脚晶振外壳接地。
- SWD 4/5 脚顺序正确，3V3-GND 有 100nF。
- 扩展口 3V3/GND/+5V/NRST/VBAT 和 GPIO 分配与参考表一致。
- 没有 `$1N...` 临时网络、没有未命名电源脚、没有把 VBAT/BOOT 悬空。

### 6.10 天空星系列（核心板 + 筑基学习板）

参考来源：
- 核心板（9 页）：立创梁山派·天空星开发板，`assets/sky-star/reference/sky-star-core-board.pdf`，页面图 `assets/sky-star/pages/core/01..09.png`
- 学习板（20 页）：天空星·筑基学习板，`assets/sky-star/reference/sky-star-learning-board.pdf`，页面图 `assets/sky-star/pages/learning/01..20.png`
- 页面级电路规则：`assets/sky-star/sky-star-family-template.json`

**整体架构**
- 核心板 = LQFP-100 多 MCU 兼容最小系统：Type-C 供电/下载 + ESD/保险丝 + 5V→3V3 LDO + 双晶振 + 去耦 + 按钮/用户 LED + 可选 TF/SPI FLASH + 2x5 调试口 + 双 80pin 排针（P1/P2 两个 2x20）。
- 学习板 = 核心板底座：H1/H2 两个 2x20 排母插核心板，P1/P2 两个 2x20 排针引出；板载电源入口保护、5V Buck、多路 3.3V/5V 限流、USB 防倒灌、隔离 5V，以及以太网/CAN/RS485/SDIO/SPI/音频/I2C/电机/传感器等外设。
- 底板单独给核心板一路 `SKYSTAR_+3V3`（U2 MT9700-N + R2 1kΩ，约 747mA 限流），避免外设短路拖死核心板。

**核心板（9 页）要点**
1. 按钮/LED：复位 `+3V3→R24 10k→NRST`，`C25 100nF` 到 GND，SW1 4 脚按键；WKUP 和 DFU 都是 `10k 串联 + 10k 下拉 + 100nF + 按键接 +3V3`；用户 LED 在 `PB2(BOOT1)` 上，`LED2 + R29 2k→GND`，R30 10k 下拉。
2. 供电：Type-C `CC1/CC2 5.1k`、D+ `1.5k`（按 MCU 选贴）、数据 22Ω 串阻 + ESD D2 + F1 500mA；LDO U3 `SCJA1117B-XXX-A`，输入/输出各 10uF；LED1+R14 2k 电源灯；RTC 电池/外部基准默认 DNP。
3. TF/SPI FLASH：TF 47k 上拉 + CLK 22Ω + 10uF/100nF + 可选 ESD；SPI FLASH CS 10k 上拉、22Ω、100nF；两者都用 0Ω 排阻可选隔离；默认可不贴。
4. LQFP-100 兼容：支持 STM32F407/F103、GD32F470/F407/F103、AT32F403A/407、AT32F435/437；8MHz 4 脚晶振 20pF，32.768k 2 脚 12pF；按 BOM 表选贴 `R5/R6/R7/C8/C9`（STM32F407 要 C8/C9 2.2uF VCAP；AT32F435/437 全不贴）。
5. 电源/地去耦：C12 10uF + C13~C18 六颗 100nF；VDDA 经磁珠/0Ω；AGND 与 GND 用 R8 0Ω 单点；VBAT 用 D1 BAV70，R3 0Ω 默认接 3V3，外接电池时去掉 R3；C7 100nF。
6. 调试/接口：H1 2x5 排针（SWDIO/SWCLK/SWO/NRST/USART1_TX/RX/+3V3/+5V/GND）；P1/P2 双 80pin 与底板 H1/H2 对应；4 个 GND 安装孔。

**学习板（20 页）页面索引**
1. PIN_OUT：核心板接口 + 独立 3.3V/限流（U2 MT9700-N）；H1/H2 排母、P1/P2 排针。
2. MAIN POWER SUPPLY：8-24V 输入，TVS SMCJ26A + 30V/5A 自恢复保险丝；XL4015E1 Buck→5V（47uH/5A、SS1045、330uF、反馈 10k/3.3k，约 5.039V）；TL431+PNP+P-MOS 过压约 5.3V 关断；3.3V/5V LDO + MT9700 限流；USB 5V 防倒灌。
3. ISOLATED POWER SUPPLY：B0505S-1WR3 隔离 5V；4.7uF 输入/10uF 输出；220Ω 假负载（保证 20mA）；0Ω 旁路 + 跳线；IPS1/IPS2 独立地。
4. ETH：LAN8720A RMII；25MHz 晶振 20pF；100nF/10uF 去耦；220Ω@100MHz 磁珠；49.9Ω 端接；HR911105A RJ45（10pF/100nF）；LAN8742A 需 MODE 上拉。
5. CAN-RS485：CA-IS3722CHS 隔离器 + TJA1042T/SP485EEN；隔离 5V；120Ω 终端跳线；PESD2CAN/CDSOT23-SM712-ES ESD；RE/DE 10k 下拉。
6. EXT-SDIO-SPI-2xUART：六路模拟开关在核心板 TF 卡与外部 H6 间切换；100nF/颗；TF 插入时外部引脚不可用；H7 UART2。
7. SPI DEVICE：三路模拟开关在 ES8388(I2S) 与 SPI 间复用 PB10/PC3/PC2；SPI FLASH 10k CS 上拉、100nF；ICM-42688 用 100nF+2.2uF+10nF；H8 外扩 SPI；传感器坐标/挖槽。
8. AUDIO：ES8388（I2C 0x10）；DVDD/PVDD/HPVDD/AVDD 各 100nF+10uF；AVDD/HPVDD 加 10Ω + 100nF/10uF；AGND 经 R53 0Ω 单点；47uF 耳机耦合、1uF 线路输出；MIC 偏置 2k/680Ω/E SD。
9. POWER AMP：2× HT6872（5V）；1uF/100nF；12k 输入电阻；120Ω@100MHz 磁珠 + 100pF 吸收 + ESD；AGND 经 R60 0Ω 单点。
10. I2C DEVICE：多处上拉（2.2k/4.7k）；PCA9517 电平转换/缓冲；AT24C02 0x50、SD3078 0x32、INA226 0x40（15mΩ）、AHT20 0x38；RTC 电池与核心板电池不要同时装。
11. I2C GPIO EXP：PCA9555（0x20，5V 容忍 IO）；1uF+100nF；INT 10k 上拉；IO0 用于功能选择，IO1 驱动 2k LED/外引 H13。
12. INT_STEP_MOTOR_DRIVE：TMC2209；2×330uF/50V + 10uF/100nF；100mΩ 采样；VREF 分压；DIP 设 MS1/MS2/SPREAD；STEP/DIR/ENN 模拟开关；2A 实际/4A 走线；UART 杜邦线。
13. EXT_STEP_MOTOR_CONNECTOR：TLP2362（STEP，330Ω）+ EL357N（ENN/DIR，470Ω）光耦隔离；IPS2 5V；CN4 6pin 共阳；最高只能 5V，不能直接带大功率驱动器。
14. DC_MOTOR_DRIVE：2× AT8236；47uF/100nF；150mΩ 采样；VREF 0Ω + 10k 配置；2A 实际/4A 设计；PWM 20kHz；舵机/电机2 模拟开关。
15. ENCODER：CN6/CN7；100nF + ESD；U58/U59 在 EC11 与电机2 编码器间切换；四路编码器 IO 均 5V 容忍。
16. WS2812：SN74LVC1T45 电平转换（3.3→5V）；100nF；10k DIR 上拉；5V RGB 电源经 0Ω；外部数据只出数据不供电。
17. BEEP ADC SERVO DS18B20：蜂鸣器低侧 SI2302 + 510Ω + 10k 下拉 + 续流 + 100nF/10uF；ADC 电位器 100Ω/100nF + ESD，最大 3.3V；舵机 SS8050 + 1k/10k，5V；DS18B20 10k 上拉。
18. HX711：PD_SCK/DOUT 两路 SN74LVC1T45 电平转换；VSUP 5V；Q7 S8550 + 20k/8.2k 产生 AVDD≈4.2988V；10uF/100nF；1k/100nF 滤波；RATE 10k 下拉；不能直接在 3.3V AVDD 下用（需改 VFB）。
19. LED KEY EC11 RELAY LCD：LCD 背光 PB8 + JMP13；EC11 10k 上拉/ESD/1k/10k；继电器经 EL357N + SI2302 + 续流 + 100uF/100nF，IPS2 5V；KEY1~3 1k/10k/100nF/ESD；FPC1 18pin 0.5mm。
20. FUNCTION SELECTION：8 位拨码 SW7 + PCA9555 IO0_0~7；1k 串阻 + 10k 下拉；功能二选一（ADC/HX711、SPI/I2S、有源/无源蜂鸣器、舵机/电机2、EC11/编码器、板载/外置 RGB、内部/外部步进等）；1k 保护 I2C IO 且分压后约 3V。

**重要注意**
- 核心板不是 STM32F103C8T6 专用：多 MCU 兼容必须按 BOM 表选贴 R5/R6/R7/C8/C9；不能全部照贴。
- VBAT 外接电池时去掉 R3，否则会与 +3V3 倒灌；RTC 电池不要和核心板电池同时装。
- TF/SPI FLASH 用 0Ω 排阻可选隔离；默认不贴时不是故障。
- USB 5V 防倒灌、隔离 5V 假负载、继电器高压安规、HX711 5V AVDD、WS2812 5V 数据、I2C 多路并联上拉，都是这套板子里容易照抄错的地方。
- 两块板大量使用模拟开关做引脚复用，原理图和丝印要标清同一时间只能使用哪个功能。

### 6.11 常用元器件与选型指南

依据：STM32F103C8T6_MinSys_v2、F103 参考板、天空星核心板、天空星·筑基学习板。完整表见 `assets/component-selection-guide.json`。

**选型总原则**
- 先定功能/电压/电流/速度/接口，再定封装、耐压、精度、功率余量和散热；不要只看参考图的值。
- 去耦/滤波用 X7R/X5R；晶振、定时、高频吸收用 C0G/NP0。
- 上拉/下拉/去抖普通 5% 即可；电流采样、反馈/基准、终端用 1%。
- 0Ω/NC/DNP 是隔离/兼容/选贴，必须在 BOM 和默认装配里写清。

**电阻常用值**
| 值 | 典型用途 | 参考例子 |
|---|---|---|
| 0Ω | 隔离/跳线/兼容选贴/地连接 | R3（VBAT）、R5/R6/R7、RN1-RN3 |
| 5.1kΩ | USB Type-C CC1/CC2 下拉到 GND | F103 R9/R10；天空星核心板 R10/R11 |
| 1.5kΩ | USB D+ 上拉到 3V3（按 MCU 选贴） | F103 R11；核心板 R13 |
| 22Ω | USB 数据、SDIO/SPI 时钟串阻 | R9/R12、R21、R23 |
| 49.9Ω | 以太网 TX/RX 端接 | LAN8720A R26-R29 |
| 10kΩ | 复位/BOOT/按键上下拉、CS/RATE、栅极下拉 | R14、R16/R15、R24、R46/R47 |
| 4.7kΩ / 2.2kΩ | I2C 上拉；长线/多器件用 2.2k | F103 R66/R67；天空星 R178-R181 |
| 1kΩ / 2kΩ | LED 限流、三极管/MOS 串阻 | R12/R13、R29、R83-R90 |
| 510Ω / 330Ω / 470Ω | 蜂鸣器栅极、光耦 LED 串阻 | R118/R119、R104、R105/R106 |
| 47kΩ | SDIO CMD/D0-D3、卡检测上拉 | R15-R20 |
| 12kΩ | 音频输入、功放输入、RBIAS | R57/R58、HT6872、LAN8720A R25 |
| 100Ω / 75Ω | ADC 输入串阻、I2C 外引串阻 | R122/R124/R125、R176/R177 |
| 120Ω 1% 1206 | CAN/RS485 终端（跳线可选） | R38/R40 |
| 100mΩ/150mΩ 1206 1W | 电机/步进电流采样 | R94/R95、R110/R114 |
| 20k/8.2k/1.1Ω 1% | HX711 分压、TMC2209 采样/基准 | R135/R136、R91 |

**电容常用值**
| 值/介质 | 封装/耐压 | 用途 |
|---|---|---|
| 100nF X7R | 0402/0603，16/50V | 每个 VDD/VDDA 和模块就近去耦、按键去抖 |
| 1uF X5R/X7R | 0402/0603/0805/1206，10/25/50V | 局部储能、音频耦合、LDO/功放 |
| 2.2uF X5R/X7R | 0603/0805，10V | VCAP、IMU 电源 |
| 4.7uF X7R | 0603/0805，16/25V | 隔离 DC-DC 输入 |
| 10uF X5R/X7R | 0805/1206，10/25V | LDO 输入/输出、MCU 储能、USB/模块 |
| 47uF/100uF/220uF/330uF | 1206/贴片电解/插件，10/35/50V | 音频耦合、电机、电源入口、Buck、步进 |
| 10/12/20pF C0G | 0402/0603，50V | 晶振负载、高频/音频滤波 |
| 100pF C0G | 0603，50V | 功放输出吸收、接口滤波 |

**晶振、磁性件、保护/分立**
- 8MHz：SMD3225-4P 4 脚，外壳接地；负载电容参考 20pF（天空星）/12pF（F103），按 CL 计算。
- 32.768kHz：SMD3215-2P 2 脚，负载电容参考 12pF；参考板注释要求低速晶振 CL≤7pF，选型前核对手册。
- 磁珠：220Ω@100MHz 用于以太网/电源隔离，120Ω@100MHz 用于音频/WS2812/接口；按额定电流、DCR、目标频段阻抗选。
- 功率电感：XL4015E1 用 47uH 5A；注意饱和电流和温升。
- ESD：USB 用 USBLC6-2SC6 类阵列；CAN 用 PESD2CAN；RS485 用 CDSOT23-SM712-ES；通用 3.3V 用 PESD3V3L1BA-N/LESD5D5.0CT1G；高速线选低电容。
- 电源保护：SMCJ26A 单向 TVS；自恢复保险丝 500mA（USB）/30V 5A（电源入口）；BAV70 双二极管做 VBAT OR；SS1045 做 Buck 续流。
- 开关/驱动：SI2302（蜂鸣器/继电器低侧）、SS8050（舵机/大电流三极管）、4 脚轻触开关、EC11 编码器、8 位拨码开关；感性负载加续流二极管，栅极/基极加 10k 下拉和串阻。
- 光耦：TLP2362（高速 step）、EL357N（EN/DIR/继电器）；按 CTR/隔离电压/IF 选，串阻 330Ω/470Ω。
- 连接器：USB Type-C 16pin、2.54mm 排针/排母（2x5 SWD、2x20/1x20 扩展、3 脚 BOOT）、3.81mm 端子、MX1.25 2P、FPC 0.5mm 18P、测试点/GND 安装孔；按电流、耐压、间距、插拔/防呆选。

**功能 IC 选型示例**
- LDO：SCJA1117B-XXX-A / AMS1117-3.3；LDO 输入/输出电容按厂家手册（AMS1117 常用 10uF；参考板上有的用 1uF+100nF）；注意压差、电流、热耗散。
- Buck：XL4015E1（8-24V→5V，5A）；电感/二极管/输出电容按手册；反馈用 1%。
- 隔离：B0505S-1WR3 5V→5V 1W；输入 4.7uF/输出 10uF，加 220Ω 假负载。
- 限流开关：MT9700-N（Rset 1k≈747mA，3.4k≈2A）；用于核心板独立 3.3V、USB 防倒灌、5V 限流。
- MCU：STM32F103C8T6（LQFP48）；LQFP100 兼容 STM32F407/F103、GD32F470/F407/F103、AT32F403A/407、AT32F435/437；多 MCU 按 BOM 表。
- 接口：LAN8720A（RMII，25MHz，49.9Ω 端接，RJ45 HR911105A 集成变压器；LAN8742A 需 MODE 上拉）、TJA1042T/3/1J、SP485EEN、CA-IS3722CHS 隔离器、PCA9517（I2C 缓冲/电平转换）、SN74LVC1T45（单路电平转换）、PCA9555（I2C GPIO，5V 容忍 IO）。
- 音频：ES8388（I2S/I2C codec）、HT6872（3.85W@4Ω 功放，5V，120Ω@100MHz 磁珠）；AGND 单点。
- 电机：TMC2209（步进，100mΩ 采样，UART，细分 DIP）、AT8236（直流，150mΩ 采样，PWM 20kHz）；光耦隔离外部步进用 TLP2362/EL357N。
- 存储/传感器：W25Q128JVSIQ、AT24C02C（I2C 0x50）、SD3078（RTC 0x32）、AHT20-F（0x38）、INA226（0x40，15mΩ）、HX711、DS18B20/DHT11、ICM-42688-P、WS2812B-B/T；注意 I2C 地址、供电、电平、CL/量程。

**封装/额定**
- 0402：高密度小信号/100nF/电阻；0603：通用电阻/100nF/1uF/磁珠/LED；0805/1206：10uF/功率电阻/终端；1210：1uF/2.2uF/高压；电解：330uF/220uF/100uF 大容量。
- 电容耐压留 1.5~2 倍（电解更高）；电阻功率留 2 倍；电流采样用 1W/1206 或更大；LDO/驱动注意封装热阻和散热。
- 精密/反馈/终端/采样用 1%；普通上下拉 5%；晶振/定时用 C0G；去耦用 X7R/X5R。

**常用组合**
- MCU：每 VDD/VDDA 一颗 100nF + 10uF 总储能；复位 10k+100nF+按键；BOOT 10k+3 脚跳线；SWD 2x5 或 4 脚 + 100nF。
- USB：CC 5.1k×2 + D+ 1.5k（按 MCU）+22Ω×2 + ESD + 500mA 保险丝 + LDO 10uF。
- I2C：4.7k 默认/2.2k 长线 + PCA9517 + 每器件 100nF；SPI：CS 10k + 时钟 22Ω + 100nF。
- ADC：100Ω+100nF+ESD，最大 3.3V；HX711：5V+PNP/20k/8.2k AVDD + 1T45 电平转换；WS2812：3.3→5V 电平转换+100nF。
- CAN/RS485：隔离 5V + 120Ω 终端跳线 + ESD + 10k RE/DE 下拉。
- 电源入口：TVS + 自恢复保险丝 + 开关 + Bulk；LDO/Buck 按 datasheet；多路限流/隔离 220Ω 假负载。

**选型常见坑**
- LDO 输出电容、晶振负载电容、USB D+ 1.5k 是否贴、BOOT 默认电平、I2C 多处上拉并联、TVS/保险丝额定、0Ω/DNP 默认装配、光耦 IF/CTR、继电器安规距离、HX711 5V AVDD、WS2812 5V 数据、ADC 3.3V 上限。
- 0402 不是所有场景都能用：功率/耐压/大容量/手焊按需放大封装；电感/磁珠看电流和饱和。
- 参考板的值是例子；选型最终以器件手册、电流/热计算和实际采购/库存为准。

### 6.12 更多参考板可借鉴的优点（MSPM0 / 恒山派 / ESP32-S3）

参考资产：
- 地猛星 MSPM0G3507（2 页）：`assets/additional-boards/reference/mspm0g3507.pdf`、`assets/additional-boards/pages/mspm0g3507/`
- 衡山派 D133EBS（8 页，A3）：`assets/additional-boards/reference/hengshan-d133ebs.pdf`、`assets/additional-boards/pages/hengshan-d133ebs/`
- ESP32-S3R8N8（1 页）：`assets/additional-boards/reference/esp32s3r8n8.pdf`、`assets/additional-boards/pages/esp32s3r8n8/`
- 提炼与补充：`assets/additional-boards/additional-boards-strengths.json`（已同步进 `component-selection-guide.json` 的 `additionalBoards`）
- `stm32f103c8t6.pdf` 与已收录 F103 参考板相同，不重复建模板。

**地猛星 MSPM0G3507 的可借鉴点**
- CH340E 做 USB-UART：MCU 没有原生 USB 也能串口下载/调试；USB D+/D- 直接进 CH340E，UART 侧接 BSL（PA10/PA11）。
- 2x4 调试排针同时给出 SWD（PA20/SWCLK、PA19/SWDIO）、UART/BSL（PA10/PA11）、5V/3.3V/GND；一根排线兼顾调试和下载。
- ROSC 用 100kΩ、0.1% 精密电阻到 GND；需要精确内部时钟时，精度电阻不能省。
- 开漏 IO 上拉网络：PA0/PA1 先串 270Ω，再用 4.7kΩ 上拉到 3.3V；另留 0Ω 到 3.3V、NC 到 +5V 的选项，可切换上拉电源。
- 复位 4.7kΩ + 10nF + 按键（与 10k+100nF 不同）；复位 RC 要按 MCU 手册选。
- 40MHz 晶振 15pF、32.768k 晶振 12pF；Type-C CC 5.1kΩ×2；LDO CJ1117B-3.3 输入/输出 10uF+100nF；SPI FLASH 的 CS 4.7kΩ 上拉；主控 VCORE 用 470nF+1uF+100nF；用户 LED 用 15kΩ（低电流）。
- BSL/功能按键 PA18 经 47Ω 到 3V3；2x20 排针 H3/H5 引出。

**衡山派 D133EBS 的可借鉴点**
- 多电源域：5-18V 输入先 SY8113BADC Buck 到 5V（0.6*(1+453k/61k)≈5.05V），再用 SY8089AAC 分别 Buck 出 3.3V（约 3.38V）和 1.1V 内核；每路独立电感 2.2uH/10uH、10uF/1uF/100nF 和 1% 反馈电阻；核心/IO/PSRAM 分开去耦；CPU 底部 GND 多打过孔。
- 24MHz 晶振 18pF、32.768k 晶振 12pF；RTC 用 VCOIN 电池；复位用内部上拉、外部 NC；强制升级按键 PA0 下降沿；调试 UART0 用 1kΩ + BSN20 做接口保护。
- 显示屏供电独立模块：+9.6V AVDD、+18V VGH、-6V VGL、3.3V VCOM；RY3730 升压 + 二极管电荷泵，R1/R2 可改输出电压；原理图列出各电源名称/最大电压/电流表，要求按屏规格改分压。
- LVDS 40pin 的 5 组差分对按 100Ω、等长处理，可互换；RGB565 40pin 标注 R/G/B 可整组互换；FPC 方向（上接/下接）要按屏确认。
- 背光独立升压 RY3730，LED± 9V，电流由 R41/R42/R43 设定；PWM 可调亮度或只控制亮灭；7/4.3 寸屏的电压/电流注释写在原理图上。
- NOR/NAND 共用封装：CS/WP/HOLD 全部 10kΩ 上拉，100nF；QSPI D3-D0/CMD/CLK 要求 50mil 内等长；TF 卡加 ESD（D11-D16）+100nF + 检测 10kΩ 上拉。
- WiFi 用 SDC0，50Ω 匹配；兼容 RTL8189FTV / AP6212，0Ω/NC BOM 选贴；射频前端 2.2uH/12pF、U.FL 天线，RF 布局按 50Ω。
- 摄像头 XC6206P282MR LDO 供 AVDD_2V8（1uF 输入/输出），I2C 2kΩ 上拉；OV2640/OV5640 的 AVDD/DVDD/DOVDD 范围不同，需按模块核对；DVP 24pin FPC。
- 可选 JTAG（0Ω/NC）与触摸共用引脚：用 JTAG 时关闭 CTP 并拔触摸排线；原理图标注了 0Ω 选项和互斥关系。
- 40pin 2x20 扩展排针 + 15pin 接口（+12V/5V/3.3V、JTAG、UART、VCOIN、RESET、PA0）；4 个 GND 安装孔。
- 图纸直接写布局约束（差分 100Ω、长度 50mil 内、RF 50Ω、CPU 底部过孔、FPC 上接/下接、模块兼容/NC），值得把约束写在原理图上。

**ESP32-S3R8N8 的可借鉴点**
- 一个 Type-C 通过 CH334F USB Hub 同时接 ESP32-S3 原生 USB 和 CH340K UART：原生 USB 与串口下载/日志都能用。
- CH340K 的 DTR/RTS 经 Q1/Q2 三极管、4.7kΩ 接 GPIO0/CHIP_PU，自动下载；同时保留 BOOT/RESET 按键。
- 主晶振 40MHz、10pF；CH340K 单独 12MHz、10pF；UART 侧 100nF 去耦。
- 电源 U6 ME6217C33M5G（3.3V/500mA）：+5V 输入 10uF+100nF，输出 1uF+100nF；PWR 灯 4.7kΩ。
- ESP32-S3 供电脚 1uF+100nF（C19/C20/C21/C22/C23）；外部 PSRAM/SPI FLASH 留封装，按 ESP32-S3R8 内部 PSRAM/外部器件 BOM 选贴（R8 内部 PSRAM 使用/外部 PSRAM 兼容，避免重复贴）。
- Type-C CC 5.1kΩ×2；USB 90Ω 差分；Hub/CH340 各自 100nF/10uF；BOOT/RESET 4.7kΩ+1uF；GPIO48 用 15kΩ 低电流 LED；2x10 排针引出 GPIO/电源/CHIP_PU，注意 strapping 脚不要被外设占用。

**新增到选型表的关键器件**
- CH340E/CH340K（USB-UART）、CH334F（USB Hub）、ME6217C33M5G（3.3V/500mA LDO）、CJ1117B-3.3（LDO）、SY8113BADC（5-18V→5V Buck）、SY8089AAC（5V→3.3V/1.1V Buck）、XC6206P282MR（2.8V LDO）、RY3730（显示升压/背光）、D133EBS、MSPM0G3507、ESP32-S3R8N8、RTL8189FTV/AP6212、OV2640/OV5640、ESP-PSRAM64H、BY25Q64ASSIG(T)。
- 晶振：40MHz（10~15pF）、24MHz（18pF）、12MHz（10pF）、8MHz（12~20pF）、32.768k（12pF）；全部 C0G/NP0、按 CL 计算。
- 特殊阻容：ROSC 100kΩ 0.1%；4.7kΩ+10nF（MSPM0 复位）；4.7kΩ+1uF（ESP32-S3 复位/BOOT）；270Ω+4.7kΩ+0Ω/NC（开漏 IO 上拉）；15kΩ（低电流 LED）；2.2uH（RF/小功率电感）；1uF+100nF（LDO/模块）；10uF+100nF（输入/输出）。
- USB 自动下载/桥接：CH340E/K、DTR/RTS 三极管、4.7kΩ、按键 4.7k+1uF；USB Hub 需额外 10uF/100nF。
- 显示/摄像/RF：LVDS 100Ω、RGB 分组可换、RY3730、FPC 0.5mm、XC6206P282MR、2kΩ I2C 上拉、2.2uH/12pF/50Ω RF、U.FL。

**补充坑点**
- 复位 RC 按 MCU：MSPM0 4.7k+10nF、ESP32-S3 4.7k+1uF、F103/天空星 10k+100nF；不能互抄。
- ROSC/时钟校准电阻 0.1% 不能省；晶振 C0G + CL 计算；开漏上拉电源 3.3V/5V 用 0Ω/NC 选择。
- 多电源域每路独立 Buck/LDO、反馈 1%、输出电容/电感按手册；CPU 底部 GND 过孔；显示偏压/背光电流按屏规格；FPC 方向、JTAG/CTP 互斥。
- NOR/NAND 共用封装 CS/WP/HOLD 必须上拉、QSPI/TF 等长；TF 卡 ESD；WiFi 50Ω/RF 模块 BOM 选贴/天线地；摄像头多电压和模组内部 LDO 核对。
- ESP32-S3 的 Hub/自动下载/strapping/外部 PSRAM 选贴；CH340K 12MHz 晶振、ESP32 40MHz 晶振不能混用。
- 参考图大量 0Ω/NC/DNP 是兼容/选贴，不是全部贴；写清默认 BOM。

### 7. 导出全图 + 持久化

```js
// 导出整页 PNG：getPngFile() 返回 File 对象，用 FileReader 转 base64 返回
const f = await eda.sch_ManufactureData.getPngFile();
const dataUrl = await new Promise(function (resolve, reject) {
  const fr = new FileReader();
  fr.onload = function () { resolve(fr.result); };
  fr.onerror = function () { reject(new Error('read fail')); };
  fr.readAsDataURL(f);
});
```

拿到 `data:image/png;base64,...` 后落盘用 `read_image` 检查（或 `office_render`）。最后：

```js
try { await eda.sch_SourceDocument.waitForPersistReady(); } catch (e) {}
try { await eda.sch_Document.save(); } catch (e) {}
```

## 坑点与规则（血泪版）

1. **标号桩长 30 单位，会撞邻居**：`addNetLabel` 在引脚上生成一根 30 单位的短线桩。两颗水平电容若间距 70（引脚间隙 30），C1 右脚桩正好顶到 C2 左脚桩，GND 被并进 3V3——而且 API 返回 `ok` 不报错。**规则：相对朝向的两个引脚之间要留 >60 单位；放不下就把电容旋转 90° 竖放**（旋转后引脚号不变，标号桩变竖向）。
2. **每次动完器件/标号，都要重新读网表校验**；不要相信几何看起来对。
3. **`addNetLabel` 返回 `PARAM_INVALID`**：多半是目标点被已有的桩/wire 占据。挪开器件或旋转，再试；必要时用一根短线 + 端点标号。
4. **改了 rotation 要重新读引脚坐标**再贴标号，不要复用旧坐标。
5. `sch_SourcePrimitiveText` **没有样式参数**；要字号/颜色/字体用画布图元，且图页必须打开。
6. **中文变 `????`**：代码字符串经 PowerShell 传递时中文可能丢失。用 Unicode 转义（如 `\u7535\u538b`）或经 JSON 文件传递；终端显示乱码不一定代表数据错，可以用 `getState_Content()` 打码点（`codePointAt(0).toString(16)`）核实。
7. 画布矩形坐标是 **topLeftX/topLeftY**，Y 向上，所以传 `y + height`；画完导出图核实，别只盯 API 返回值。
8. **导出用 API，不靠截屏**：EDA 窗口可能被浏览器抢焦点；`getPngFile()` 或 `getCurrentRenderedAreaImage()` 不依赖焦点。
9. **区框数量只画有电路的模块**：模板里 OLED/按键/LED 区在该板没有对应电路时，不要画空框（除非用户要求预留）。
10. 模板可能来自 PDF：`get_drawings()` 取大矩形（分区框，可查 color/width/dashes），`get_text('dict')` 取大字号 span（标题）与位号（槽位）；坐标按 `pt/0.72` 换算并翻转 Y。
11. 页面尺寸先查清：参考文档和规范可能一个 A3 一个 A4，模板坐标以实际 PDF/工程为准。
12. 改前备份 `.esch2`；改后核对磁盘文件时间/大小，确认已落盘。
13. 多窗口时先确认当前活动窗口的工程名；桥接 `/health` 的 `activeWindowId` 与 `dmt_Project.getCurrentProjectInfo()` 结果都要对得上。
14. **只看网表不够**：排版必须高分区域渲染目检。本次踩过的：C9 的 5V 标号桩伸进 J2 符号、S1 位号贴 1 脚脚号、复位标题压 S1、晶振区 C8 值贴标题——都已通过移动器件/`updateAttribute` 挪属性/调间距修掉。
15. **挪属性**：`sch_SourcePrimitiveComponent.updateAttribute({ ...identity, primitiveId, key: 'Designator', x, y })` 只改这一条属性（支持 `key` 为 `Designator`／`Value`／`Name`），不会重新自动排布器件。
16. **并联去耦电容不要逐颗挂网络标号**：按图二模板使用母线 + 单个电源/地符号；母线只是画布几何，真正给网络命名要靠落在端点上的网络符号。网络符号如果直接落在已合并的横向长线中段，网表不会连上（见 6.5 的实测）。
17. **3.3V 电路不要省掉 100nF 旁路**：输入 100nF+10uF、输出 10uF+100nF 都要有；U2 的 pin2/pin4 两颗 VOUT 要用导线绕顶部连起来，不能只靠各自挂标号。VOUT 环路竖线放在输入两颗电容之间（例如 x=545），这样不会撞到 pin1 的 GND 标号或输入电容上脚。
18. **并发编辑检查**：操作前先 `getCurrentProjectInfo()` 确认工程，并注意别人/别的会话可能在改同一个 .esch2；发现元件位置/数字异常（如多出 C12/C13、矩形框数量和坐标变化）先核实再继续，避免覆盖工作。
19. **母线别被短桩“戳穿”**：如果电容上脚比母线高（例：C13/C12 在 y=775、输入母线在 y=770），连接短竖线会从母线上方冒出一截绿头，看起来超过了母线；把母线抬到与引脚齐平（y=775）或放在引脚上方即可。输出侧母线在引脚上方（y=785）时，短竖线从引脚向上接到母线是正常的，不会冒头。
20. **4 脚按键竖排要并脚**：`S1 B3F-4055` 旋转 90° 后顶部是 2/4、底部是 1/3；顶部用横线并成 NRST、底部用横线并成 GND，再各自接到节点/GND。只接其中两个脚会改变原网表、留下悬空脚；4 脚旋转后上下各有两个引脚结点，外观会和图一的 2 脚 KEY4 不同，这是器件差异不是连线错。
21. **照抄模板前先查位号/网名冲突**：图一的 `C7` 在本工程已是晶振 10pF、`PD7` 也不是复位网络；套用前先确认现有位号/网络，保留本工程的 `C11/R1/S1/NRST`。需要完全照抄时先解决冲突（改晶振 C7 位号、改复位网络）并征得同意。
22. **画布网络标号**：`eda.sch_PrimitiveAttribute.createNetLabel(x, y, net)` 可以把标号直接放在导线上，不额外生成 30 单位桩；返回值可能是 undefined，要在渲染图里确认标号出现，并用网表确认网络名。适合图一这种“节点上只有一个横标号”的复位/按键模板。
23. **晶振/电容的 GND 引脚方向**：图二把 GND 母线放左侧，电容左引脚必须是 GND、右引脚接晶振节点。若原电容是“左信号/右 GND”（如 C5、C8），要旋转 180°，否则会把信号接到 GND 母线；旋转后必须重读引脚坐标再接线。本工程：C5/C8 rot180，C6/C7 rot0。
24. **晶振区竖向 GND 母线**：母线分成上下两段（如 y=618..638、638..658），中间用短横线接 GND 符号，旋转符号朝左（rotation 270）；中点三通产生结点，母线两端电容左引脚处是拐角/端点，不额外加结点。上下节点用短横线向右引出标号，节点处因“电容右引脚+晶振引脚+引出线”自动生成结点。
25. **VBAT 不能悬空**：F103 参考板把 VBAT 单独引到 H2 pin20，没有接 3V3；无备用电池时画最小板必须把 VBAT 接到 3V3（0Ω/跳线/直连），否则备份域可能无电。
26. **BOOT 跳线中心脚会浮空**：F103 参考图的 10kΩ 是串在跳线中心脚与 BOOT0/BOOT1 之间的，不插跳线时中心脚悬空。新板建议把 10kΩ 下拉直接放 BOOT 网络到 GND，再用跳线短接到 3V3；或明确保证默认插 2-3。
27. **Type-C 的 CC/D+ 电阻别漏**：CC1/CC2 各 5.1kΩ 到 GND，D+ 1.5kΩ 到 3V3；漏了会不识别/不能受电。参考板没有 ESD/串阻，正式板按场景加 USB ESD 和可选 22Ω。
28. **LDO 的 CE/NC/输出电容**：CE 接 VIN 常开，NC 悬空，VSS 接 GND；输出电容按具体 LDO 手册，参考图的 1uF 不能直接套到 AMS1117（通常要 10uF）。
29. **晶振负载电容按 CL 算**：F103 参考 12pF；4 脚晶振外壳脚接地；不要直接套现有工程的 20pF/10pF，也不要盲改现有值。
30. **SWD 4 脚没有 NRST**：需要硬件复位下载时加第 5 脚或从排针引 NRST；3V3-GND 配 100nF。扩展排针 H2/H5 的电源脚和 GPIO 分配要逐脚对表，避免 3V3/GND 反接。
31. **多 MCU 兼容 BOM**：天空星核心板的 R5/R6/R7/C8/C9 是 LQFP-100 多芯片兼容选贴件，STM32F407 要 C8/C9 2.2uF VCAP，AT32F435/437 全不贴，GD32/STM32F103 用 R6/R7；不能全部照贴或全不贴。
32. **VBAT 与 RTC 电池**：核心板 VBAT 默认经 R3 0Ω 接 3V3，使用外部电池时去掉 R3，由 D1 BAV70 接入；底板 RTC 电池和核心板电池不要同时装，避免倒灌/漏电。
33. **TF/SPI FLASH 0Ω 隔离**：核心板 TF 卡和 SPI FLASH 用 0Ω 排阻可选接入；不贴时信号被隔离，默认不贴不是故障；TF 卡还会占用 PC8-PC12/PD2，底板的模拟开关复用要同步。
34. **USB 5V 防倒灌与隔离电源**：底板 USB 5V 用 MT9700-N 做方向控制，核心板可给底板供电，底板不能倒灌核心板 5V；隔离 5V 的 B0505S-1WR3 要加 220Ω 假负载保证最小 20mA，隔离地独立，不隔离时按 0Ω/3.3V 器件改。
35. **外设复用和电平**：I2C 多器件上拉会并联，需 PCA9517 缓冲/电平转换；模拟开关复用的 SDIO/SPI/I2S/UART/ADC/编码器/RGB 同一时间只能用一路；WS2812 要 3.3→5V 电平转换，HX711 AVDD 约 4.3V 不能直接当 3.3V 用，继电器触点按安规留爬电距离。
36. **复位 RC 不能跨 MCU 互抄**：MSPM0 参考 4.7kΩ+10nF，ESP32-S3 参考 4.7kΩ+1uF，F103/天空星参考 10kΩ+100nF；ROSC 用 100kΩ 0.1% 精密电阻；开漏 IO 上拉用 270Ω 串阻 + 4.7kΩ 上拉，3.3V/5V 用 0Ω/NC 选择。
37. **多电源域与显示板**：5-18V 输入→Buck 5V→Buck 3.3V + Buck 1.1V，每路独立电感/反馈/去耦；CPU 底部 GND 多过孔；LVDS 100Ω 差分/等长、RGB 分组可换；屏偏压 AVDD/VGH/VGL/VCOM 和背光电流按屏规格改分压/取样电阻，FPC 上接/下接、JTAG/触摸互斥要标注。
38. **高速/存储/射频/摄像头**：NOR/NAND 共用封装时 CS/WP/HOLD 必须上拉，QSPI/TF 等长，TF 加 ESD；WiFi 50Ω 阻抗匹配、2.2uH/12pF、模块 BOM 选贴、天线/地过孔；摄像头 AVDD/DVDD/DOVDD 按模组核对并配 2.8V LDO；ESP32-S3 用 USB Hub 共享 Type-C、CH340K 自动下载、40MHz/12MHz 双晶振、内部/外部 PSRAM 按 BOM 选贴；这些 0Ω/NC/DNP 必须写清默认装配。
39. **复位电路不按模板**：复位必须竖向 3V3→R→节点→按键→GND，电容在右侧跨接；节点只放一个 NRST 标号，不能给按键每个脚挂标号；4 脚按键 2/4 顶、1/3 底；这是 2026-12-17 STM32F103C8T6_MinSystem 复检发现的错误，后面所有复位都按 `reset-circuit-template.json` 复查。
40. **3.3V 电源不按模板**：U2 居中、输入 100nF+10uF、输出 10uF+100nF 竖放，输入/输出/地三条母线，U2 pin2/pin4 两颗 VOUT 都要接输出（pin2 绕线）；5V/3V3/GND 各一个符号；不要用逐脚网络标号代替母线；这是本次同类复检错误。
41. **网络标号/位号/Value 压字或出黑框**：网络标号、位号、值、标题、电源符号和文字必须全部完整落在所属黑框内，不压框、不出框；不要只检查器件锚点，要逐区高清渲染检查文字边界。
42. **同节点重复标号/旧标号残留**：同一节点只放一个网络标号，多脚同网先用导线合并；换模板/移器件后必须删除旧标号和旧导线，不能用新标号覆盖了事；每次重新读网表确认。
43. **Type-C 供电不用参考模板**：不要给 Type-C 的每个 GND/VBUS 引脚挂 GND/+5V 网络标号；按 F103 模板用 GND/+5V 符号、两个 5.1kΩ CC 电阻、D+ 1.5kΩ 上拉、D+/D- 标号和 SBU 的 X。STM32F103C8T6_MinSystem 第四次复检就是这个问题。
44. **为电阻临时补 D+ 标号**：R11/R7（1.5kΩ 上拉）的下端如果没接到 D+，不要用“再挂一个 USB_D+ 标号”当补丁；这种重复标号会变成模板之外的额外文字，还容易跑出框。要像模板那样用导线接到 D+ 节点（DP1/DP2）。用户看到的那个多出来的蓝色 USB_D+ 标号就是这个补丁；删除后把网表重新对回 D+（曾短暂出现 $1N 自动网，必须查出来消掉）。
45. **Type-C 的 GND/+5V 符号太挤，看起来像短接**：GND 引脚和 VBUS 引脚相邻，若把两个符号放在同一 x、只差 10 单位，符号本体叠在一起，用户会直接判定 GND 与 5V 相连。必须把 GND 和 +5V 的符号本体拉开（或扩大 Type-C 框）；不能只检查网表没短就算过。MinSystem 这次就是因此被指出“GND 与五伏相连”。
46. **SBU 的 × 画偏了**：× 是文字对象，必须用 alignMode=5 在 SBU 引脚端点居中；之前放在引脚右侧 14 单位，看起来像悬空标记，不像 no-connect。Type-C 还要把 USB1 位号放在框内空白处，不能压引脚。
47. **网络标号与导线重叠**：Type-C 的 D+ 长导线从 DP1 的 USB_D+_PA12 标号上穿过，就是典型错误；不能为了“DP1/DP2 都标”而让标号压线。已改为去掉 DP1 那个重复标号，用导线把 R7 下端接到 DP1；D+ 标识放在 DP2 和一个独立短引线标号上，导线与标号文字分开。检查时用高清渲染逐段看，尤其是 D+/D- 标签、R7 上拉导线、CC 电阻和 BOOT/RESET 的标号。
48. **模块标题字号不一致**：用户要求“文本文字 0.15”，当时 Type-C 标题已是 0.15，其余模块标题仍是 0.20（20），看起来大小不一。已把所有模块标题/Text 对象统一为 15 并重新对齐到框底；以后不要把 Text 对象和 Designator/Value/NET 的标注字号混在一起改。
49. **扩展排针 J2/J3 的网络标号压到引脚号**：J2/J3 的 20 个引脚上，网络标号原来放在引脚左侧 30 单位处，文字向右延伸到橙色引脚号/黑色引脚名上，看起来是网络标号与引脚号重叠。修法是每根引脚线向左加长，标号锚点移到 x=610（J2）和 x=800（J3），让文字结束在引脚号左侧；不能只把标号往左挪一点点，必须按最长标号（如 PA10/USART1_RX、OSC32_OUT）留够距离。U1 自身的长标号（PA14/SWCLK、USB_D+/D-）也要用同样方法检查。
50. **移动模块后没更新 X 和电源符号坐标**：Type-C 整体下移 15 后，X 标记还停在旧的 y=710/770，SBU 实际引脚已是 y=695/755；+5V 符号也被放到 SBU 行（y=755/695），看起来 X 落在 CC 引脚上、+5V 压到 SBU 引脚。必须用当前 pin 的实际坐标重算 X、电源符号和导线端点，不能沿用移动前的坐标。这个错误犯了两次，已写入硬规则 17。
51. **INA226 U1 标签与 R3/C3 标签同坐标**：U1 右端 VIN_FP/VIN_FN/+3V3 的短引线端点在 (710,720)/(710,680)，R3 左端 IN_N 和 C3 左端 VIN_FP 的标签也在同坐标，两对不同网络的标号和引线叠在一起；DRC 只报 ATTRMATCHCODE，没有报文字重叠，所以只看 DRC 会漏。已把 U1 左移 50、删除并重建 U1 的 10 个标签/短引线；同类错误必须在**最终高清图**上逐区看，并按硬规则 15/18 用 `assets/pre-delivery-audit-template.md` 逐条审核，不能只靠 DRC。

## 优秀原理图设计规范（补充检查，非硬规则）

交图前除硬规则 1..N 外，按 `assets/schematic-quality-checklist.md` 做质量补充（可读性/可测试性/可维修性/协作）。它**不改变**硬规则 1..N 和逐条审核闸门，只是建议性检查。重点：分模块、关键参数、元件精度/耐压、测试点、NC/NF、版本变更、连接器防呆、信号流向、PCB 走线建议；PCB 相关建议不要只埋在口头说明里。第三篇补充的是设计方法/选型：需求先行、对照参考设计与手册/勘误、未用输入按手册处理、I²C 地址等资源冲突、可调元件标识、功耗散热、自审后他人复核；其中数模分地/机壳接地/“一版成功”等条文依赖安规、EMC 和管理制度，不能机械照搬。第四篇补充的是电气/接口检查：符号与封装、重复上下拉、OD/OC 上拉、高速串阻预留、电平匹配、CMOS 未用输入、电源余量/磁珠 DCR/LDO 热/电感饱和、时钟/复位时序、PHY 地址、连接器防呆与测试地孔；像“所有复位只短脉冲”“LVPECL 固定 150Ω”“所有 MGT RX 接地”等属于特定器件条件，不可一刀切。

来源文章里与具体 EDA 工具绑定的条目（如强制 IEC 符号、网络名 16 字符、`PWR_`/`GND_` 命名、电源引脚改名、所有地拆开等）不要直接当通用硬规则；是否采用由项目/EDA 库决定。第二篇标题写“133 条”，但正文并未给出完整 133 条，只举例二十多条；本技能只吸收其中的通用检查项，不把“133 条”当成已完整落地的规范。

## 交图前逐条审核（交付闸门，强制）

每次改图、移动器件或改网络标号后，在交图前执行这 7 步；不能只跑 DRC 或只看网表：

1. **先保存、重开图页、生成最终高清 PNG**；审核用的必须是最终版，不是修改前的截图。
2. **建立本次逐条审核表**：复制 `assets/pre-delivery-audit-template.md`，把当前生效的全部硬规则 1..N 逐条填满；新增规则在末尾追加。每行写证据，不能写“已检查”。
3. **逐条证据**：
   - 文字/标号：用高清图逐区看，并记录坐标；**DRC 不检查文字互锁，不能代替**。
   - 器件互压：用封装 `bodyBBox/fullBBox` 旋转后做重叠检查，并看高清图；原理图和 PCB 都要查。
   - 网表：改后重新读网表，核对每个网络引脚；不能只看“没有报错”。
   - DRC：写清 0 error/0 fatalError 和剩余 warning 的类型/原因。
   - 标号/导线：标签文字不压导线、引脚号/引脚名、器件和框；导线不穿过标签文字；两个不同网络的短引线不能相撞。
4. **重点查硬规则 15**：网络标号同坐标叠字、同 y 行的左右标号、标号短引线相撞、器件本体互压；U1/IC 左右网络标号与相邻电阻/电容的标签尤其要看。
5. **任何 FAIL/空白/未核 = 不合格**：立即返修；修完从规则 1 重新全量审核，不能只补出问题那一行。N/A 必须写原因，不能拿 N/A 掩盖问题。
6. **保存审核记录**：把填好的审核表存到工程/项目记录中，文件名带日期/对象（例如 `ina226-pre-delivery-audit.md`）。没有这张记录就不交图。
7. **最终回复必须带审核摘要**：逐条 1..N 结果、剩余 warning 和未做项（如 Gerber 未导出）。没有逐条审核表时，不能回复“已完成”。

> 交图前不要只做“复检清单打勾”；复检清单是快速检查，逐条审核表才是交付闸门。两者都要做。

## 复检（每次生成/修改后必做）

完整可勾选清单见 `assets/recheck-checklist.json`；下面 6 项每次交图前必须复查：

1. **复位模板复检**：3V3 顶部 → R1 竖放 → NRST 节点 → 按键 → GND 底部；C9 竖放右侧跨接节点与 GND；节点只放一个 NRST 标号；不要给按键每个脚分别挂标号；4 脚按键顶部 2/4 接 NRST、底部 1/3 接 GND；R/C 位号和值在右侧，按键位号竖排、值隐藏。
2. **3.3V 模板复检**：U2 居中；输入 100nF+10uF、输出 10uF+100nF 都竖放；输入/输出/地三条母线连续；U2 的 pin2/pin4 两颗 VOUT 都要接输出（pin4 到母线，pin2 按模板绕线）；5V/3V3/GND 各一个符号；U2.1 单独 GND 标号；不要用逐脚网络标号代替母线。
3. **框内检查**：所有器件、位号、值、网络标号、标题、电源/地符号、文字都必须在对应黑框内，不压框、不出框；框与框留间隙。不能只检查器件锚点，还要检查文字的左右/上下边界。
4. **文字/标号不重叠**：网络标号、Designator、Value、标题、引脚号互不压字，不压器件符号和框线；重点查复位节点/按键、U2/电容、BOOT 的 H1/H2 与 R2/R3、LED 的 R4/R8 与 LED1/LED2、晶振 X1/X2 与负载电容；用高清 renderRegion 逐区目检。
5. **一个节点只放一个网络标号**：同一节点不重复挂标号；多脚同网引脚先用导线合并；不要给按键、排针的每个脚分别打标号；旧重复标号必须删掉，不能只加新的。
6. **网表复检**：改完模板后重新读网表，核对复位/3.3V/晶振/BOOT/SWD/USB/LED 网络；不得有 `$1N...` 残留或意外未连接；故意空脚（如 Type-C SBU1/SBU2）要能说明。模板替换后还要确认旧位号/旧网络没有残留。
7. **Type-C 供电模板复检**：CC1/CC2 各用 5.1kΩ 接地；D+ 用 1.5kΩ 上拉到 3V3 并用导线接到 D+ 节点；D+/D- 用标号接 PA12/PA11（DP1/DP2、DN1/DN2 四脚都标）；VBUS 两脚接 +5V，GND 两脚和外壳接地，用电源/地符号而不是逐脚网络标号；**GND 与 +5V 符号本体必须拉开，不能贴在一起**；SBU1/SBU2 不接并画 **居中在引脚上的 ×（alignMode=5）**；USB1 位号不压引脚；参考 `assets/f103-modules/01-type-c-usb.png`。
8. **DRC 复检**：调用 `sch_Drc.check(true,false,true)`；清掉 SHOWFLOATING / 旧位置悬空线；只允许故意空脚（SBU 打 ×）对应的 CHECKFLOATPIN；对 ONENETNAME、OBJECTOUTSIDESHEET 逐个解释或修复。DRC 通过后再读一遍网表。
9. **严格无重叠复检**：网络标号文字和普通文字不得压在任何导线上，导线也不得穿过文字；元器件的位号、值、名称、网络标号、引脚名/号、标题、自定义文本、器件符号、电源符号之间不得相互重叠。所有类型混在一起逐区看高清图，尤其注意位号/值贴器件、值压导线、标号压引脚号、标题压器件。
10. **黑框线内外复检**：黑框线不得穿过任何器件/引脚/导线/标号/标题；模块顶边、底边、左右边四边都要看。发现模块顶部或底部出框，把整个模块内容移进框内（框线和标题按需要配合调整），不能只移动一个元件；Type-C 这次就是顶端贴着/越过框线，整块内容下移 15。
11. **导线/符号重叠复检**：查同一路径重叠/重复的导线、不同网络交叉、导线穿过器件符号/电源符号/引脚号/文字；T 形分支要有结点。移动模块后要按实际引脚坐标重新核 X 标记和电源符号位置：Type-C 这次 X 文字还留在 y=710/770，而 SBU 引脚已移到 y=695/755；+5V 符号也误放到 SBU 行，就是漏了这一步。
12. **硬规则逐条审核（交付闸门）**：按 `assets/hard-rule-audit.json`，从硬规则 1 到 N 逐条审核，每条给出 PASS/FAIL 和证据；任何一条 FAIL 立即返修，修完从第 1 条重新审核全部规则。不能用复检清单概括，不能跳过任何规则；没有逐条记录就不交付。

> 本次事故（STM32F103C8T6_MinSystem）：复位电路未按竖向模板、3.3V 未按 3v3 模板、旧网络标号/位号/值重叠、部分内容跑出黑框。已按模板重建，并把这类问题加入上述复检项。

## 验收清单

- [ ] 网表逐网络与快照一致（引脚归属不变）
- [ ] 硬规则 1：所有文字/标号/位号/值/图片互不重叠，也不压器件符号、引脚号、模块框线（高清 renderRegion 逐区目检）
- [ ] 硬规则 2：每个模块都有框和标题，标题按核心器件/功能命名（如 STM32F103C8T6 芯片）
- [ ] 器件全部落在对应分区内，没有压框、压标题
- [ ] 标题清晰、无重叠（重点检查分区底部区域）
- [ ] 标号文字无互相污染（标号桩不撞邻件）
- [ ] 复位、3.3V、Type-C、晶振、去耦按各自模板复检通过（见 `recheck-checklist.json`）
- [ ] 所有器件/位号/值/网络标号/标题/电源符号都在所属黑框内，无出框/压框
- [ ] 一个节点只有一个网络标号；无同节点重复标号/旧标号残留
- [ ] 网络标号文字不压任何导线；长导线不穿过标号文字
- [ ] 严格无重叠：位号、值、名称、网络标号、引脚名/号、标题、文本、器件符号、电源符号、导线之间互不重叠
- [ ] 模块整体在所属黑框线内：框线不穿过器件/引脚/导线/标号/标题；出框时整块移动后再查四边
- [ ] 导线之间无重叠/重复/误交叉；导线不穿过器件、电源符号、引脚号或文字；X 标记落在当前实际空脚坐标上
- [ ] 已按 hard-rule-audit.json 从硬规则 1 到 N 逐条审核，每条 PASS，并有证据
- [ ] 已填写 `assets/pre-delivery-audit-template.md` 的《交图前逐条审核表》并保存到项目记录；最终回复带逐条审核摘要
- [ ] 模块标题等 Text 对象字号统一为 0.15，并完成标题重排
- [ ] 复位、3.3V、BOOT、SWD、LED、晶振网表复检通过
- [ ] 导出 PNG 检查整体效果
- [ ] `waitForPersistReady` + 磁盘文件已更新
- [ ] 备份文件仍在

## 示例：N32 模板 → STM32 最小系统

`layout-template-n32g430.json` 的 4 个分区直接复用在 STM32F103C8T6_MinSys_v2 上：

| 分区 | 框坐标 (x,y,w,h) | 放入器件 |
|---|---|---|
| 3.3V 电压转换 | 404.4, 694.5, 510, 125 | J2、C9、U2、C10 |
| 晶振电路 | 404.4, 549.5, 340, 145 | Y1、C5、C6、Y2、C7、C8 |
| 复位按键 | 744.4, 549.5, 170, 145 | S1、R1、C11 |
| MCU烧录接口 | 914.4, 354.5, 250, 195 | J1 |
| STM32F103C8T6 芯片（主控） | 35, 25, 365, 770 | U1、C1~C4（旋转 90° 竖放）、R2/R3 |

主控区底部标题用 `STM32F103C8T6 芯片`（x=60,y=38.3），C9 放在 y=790 避开 J2 符号。完整坐标与预期网表见 `stm32-v2-layout-plan.json`。
