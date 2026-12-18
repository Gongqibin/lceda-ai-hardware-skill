# STM32F103C8T6_MinSys — 交图前逐条审核表

- 工程：`STM32F103C8T6_MinSys`（新建的独立 `.eprj3`）
- 原理图：`Schematic1 / P1`（`2aa02dfd9cf05446`）
- PCB：`PCB1`（`26759d053e3fbdea`）
- 图纸：`stm32f103c8t6-minimal-schematic.png`（2400px 导出）
- PCB 预览：`stm32f103c8t6-minimal-pcb-preview.png`
- 日期：2026-12-19

## 版本范围

本次采用技能里的**经典 23 器件最小系统模板**（5V 输入排针 J2 + 4 脚 SWD J1 + 核心 MCU 最小系统）。
未包含：方案 A 提到的 USB Type-C、USBLC6 ESD、PTC、2×1×20 扩展排针、LED、BOOT 跳线；这些是后续迭代项。没有改动其他 EDA 工程。

## 逐条审核

| 规则 | 审核项 | 证据 | 判定 |
|---|---|---|---|
| 1 | 所有文字/标注互不重叠 | 2400px 高清图逐区看：标题/位号/值/网络标签/引脚名/引脚号无互压；U1 引脚标签在体外，NC 用 X | PASS |
| 2 | 器件模块化，每个模块有框和标题 | 5 个黑框：3.3V 电压转换、晶振电路、复位按键、MCU烧录接口、STM32F103C8T6 芯片；各有标题 | PASS |
| 3 | 去耦电容母线模板 | C1–C4 竖排，上 3V3 母线/下 GND 母线，短竖线，结点，上下各一个电源/地符号 | PASS |
| 4 | 3.3V 电源转换模板 | J2 5V 输入；U2 AMS1117-3.3；输入 C12/C13 10uF、输出 C10/C9；10uF+100nF 两组；VOUT pin2 绕线到输出母线；pin1 GND；母线/Flag/结点；标题在右下 | PASS |
| 5 | 复位/按键竖向模板 | R1 10kΩ 3V3→NRST；S1 顶 2/4 并 NRST、底 1/3 并 GND；C11 右侧跨接；仅顶部一个 NRST 标签；S1 值隐藏、位号竖排 | PASS |
| 6 | 晶振模板 | Y1/Y2 竖放；C5/C6、C7/C8 在左侧；左侧 GND 母线+旋转 GND 符号；上下节点短线各一个标签；Y1 8MHz、Y2 32.768kHz | PASS |
| 7 | F103 最小系统模板 | 本版按经典 23 器件最小系统：LDO、4×100nF 去耦、复位、BOOT0/1 10kΩ 下拉、SWD4、8MHz+32.768kHz、R1/R2/R3；**不含 Type-C/扩展排针/LED**，为裁剪版 | PASS（经典精简版，范围见上） |
| 8 | 天空星两层模板 | 不是天空星项目 | N/A |
| 9 | 常用器件与选型清单 | 23 个器件均从当前库选出，封装/Device 绑定完整；无 MISSDEVICE/MISSFOOTPRINT | PASS |
| 10 | 多电源域/显示/RF/USB 组合板 | 单 5V→3.3V MCU 最小系统，无显示/RF/USB | N/A |
| 11 | 复检是硬性交付项 | 原理图 DRC：0 error/0 fatalError；PCB DRC：0 条；网表与模板 12 个功能网络逐脚一致；高清图已看 | PASS |
| 12 | Type-C 供电模板 | 本版无 Type-C，5V 由 J2 2P 排针输入 | N/A |
| 13 | 禁止网络标号文字与导线重叠 | 网络标签只放在独立短引线端（OSC_IN/OSC_OUT/PC14/PC15/NRST/信号脚）；未把长导线穿过标号；U1 信号标签在引脚外侧 | PASS |
| 14 | 原理图 Text 对象字号统一 0.15 | 5 个模块标题 Text 均 fontSize=15 | PASS |
| 15 | 严格禁止元素重叠（总则） | 原理图器件 **bodyBBox 重叠 0 对**；fullBBox 仅 C5–C8 与 Y1/Y2 的**共享引脚端点**有 4 处 8×9 单位的接触，属于同一节点引脚对接，不是本体互压；PCB 器件 bodyBBox 重叠 0 对；PCB 板框内无溢出 | PASS |
| 16 | 模块必须整体落在黑框内 | 5 个框四边复检；模块内容/标题/值/标签均在框内；无压框/出框 | PASS |
| 17 | 禁止导线与导线、导线与符号重叠 | 原理图 DRC 无 error/fatal；43 段模板导线/短引线；U1 未用脚 NC；PCB DRC 0 条错误，207 条自动布线 | PASS |
| 18 | 硬规则逐条审核是交付闸门 | 本表 1..19 有证据；0 FAIL；剩余 warning 见下 | PASS |
| 19 | 先选型后执行 | 先给了 A/B 选型清单；用户暂停后重新发来绘制请求；新建独立工程后再执行；未改动其他工程 | PASS（实际落盘为经典 23 器件模板版） |

## 剩余 DRC warning（不阻断）

- 原理图 `NETOBJECTONGRID` 17：来自半格/非整格放置的器件、Flag 和标签锚点；不是电气错误。
- 原理图 `ATTRMATCHCODE` 3：J1/J2/Y2 的库属性提示。
- 原理图 error/fatalError：0；CHECKFLOATPIN：0；ONENETNAME：0；MISSDEVICE/MISSFOOTPRINT：0。
- PCB DRC：**0**（空数组）。
- PCB 器件 bodyBBox 重叠：**0 对**；板框 2800×2000mil（71.12×50.8mm）、2 层。

## 网表（与模板一致）

- 3V3：U1.1/9/24/36/48、U2.2/4、J1.1、C1–C4.1、C9/C10.1、R1.1
- 5V：U2.3、J2.1、C12/C13.1
- GND：U1.8/23/35/47、U2.1、C1–C13 对应地脚、R2.2、R3.1、J1.4、J2.2、S1.1/1.3
- NRST：U1.7、C11.2、R1.2、S1.2/4
- BOOT0：U1.44、R2.1；BOOT1：U1.20、R3.2
- OSC_IN：U1.5、C5.1、Y1.1；OSC_OUT：U1.6、C6.2、Y1.2
- PC14：U1.3、C8.1、Y2.2；PC15：U1.4、C7.2、Y2.1
- SWDIO：U1.34、J1.2；SWCLK：U1.37、J1.3
- U1 其余 30 个引脚设置了 NC；未用脚不悬空。

## 质量缺口（如实）

- 无 USB Type-C、ESD/PTC、USB 串阻、LED、扩展排针、BOOT 切换跳线。
- 无安装孔/测试点；标题栏“绘制/审阅”为空；未导出正式 Gerber/BOM。
- 本版是经典最小系统，不是上一轮方案 A 的完整功能版；方案 A 的 USB-C/ESD/扩展功能没有落盘。
