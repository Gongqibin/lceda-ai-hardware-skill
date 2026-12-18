# STM32F103C8T6 经典最小系统板

这是本技能首次真实落盘的板级工程示例：在嘉立创EDA专业版中从零新建工程，完成 STM32F103C8T6 最小系统原理图与 2 层 PCB，按技能硬规则做原理图/PCB DRC、网表核对、器件重叠检查和逐条交图审核。

> 这是**经典 23 器件精简版**：5V 输入排针 + SWD + MCU 最小系统；不含 USB Type-C、ESD/PTC、扩展排针、LED、BOOT 跳线。不是完整功能开发板。

## 预览

![原理图](schematic.png)

![PCB 预览](pcb-preview.png)

## 录屏

[demo/stm32f103c8t6-build-2026-12-19.mp4](../../demo/stm32f103c8t6-build-2026-12-19.mp4)

- 大小：约 61.3 MB
- 来源：用户提供的桌面录屏 `Video_2026-12-19_001505.mp4`
- 用途：记录本次生成过程，供赛事演示和复核参考

## 工程目录

```text
project/
├── STM32F103C8T6_MinSys.eprj3   # 嘉立创EDA专业版工程入口
├── sch/Schematic1/P1.esch2      # 原理图页源码
├── pcb/PCB1.epcb2               # PCB 源码
├── panel/Panel1.epan2
└── eprj3-intro.md
```

打开方式：嘉立创EDA专业版 → 打开工程 → 选择 `project/STM32F103C8T6_MinSys.eprj3`。

## 设计内容

- **U1**：STM32F103C8T6，LQFP-48
- **U2**：AMS1117-3.3，SOT-223，5V → 3.3V
- **5V 输入**：J2，2.54mm 2P 排针（1=5V，2=GND）
- **SWD**：J1，4P 2.54mm（1=3V3，2=SWDIO，3=SWCLK，4=GND）
- **晶振**：Y1 8MHz（X49SM8MSD2SC）+ C5/C6 20pF；Y2 32.768kHz（Q13FC1350000400）+ C7/C8 10pF
- **复位**：R1 10kΩ 上拉 + C11 100nF + S1 B3F-4055；竖排模板
- **BOOT**：R2/R3 10kΩ 下拉到 GND（默认低，没有切换跳线）
- **去耦**：C1–C4 100nF，3V3/GND 母线模板
- **电源输入/输出电容**：C12/C13 10uF 输入侧；C10 10uF、C9 100nF 输出侧
- **J2 5V 输入**；未加 Type-C、USB 数据、LED、扩展排针

## 核对结果

- 器件：**23 个**
- 功能网络：**12 个**（3V3、5V、GND、NRST、BOOT0、BOOT1、OSC_IN、OSC_OUT、PC14、PC15、SWDIO、SWCLK），与 F103 模板逐脚一致
- U1 未使用的 30 个引脚设置为 NC
- 原理图 DRC：**0 error / 0 fatalError**
  - 剩余 warning：`NETOBJECTONGRID` 17、`ATTRMATCHCODE` 3
  - `CHECKFLOATPIN` 0、`ONENETNAME` 0、`MISSDEVICE` / `MISSFOOTPRINT` 0
- 原理图器件 **bodyBBox 重叠 0 对**；fullBBox 仅在 C5–C8 与 Y1/Y2 的共享引脚端点有 4 处接触（同一节点引脚对接）
- PCB：**2 层、2800×2000mil（71.12×50.8mm）**
- PCB DRC：**0 条错误**
- PCB 器件 bodyBBox 重叠：**0 对**
- PCB 自动布线：**12/12 网络成功，207 条线**

## 已知限制

- 本版没有 Type-C/ESD/PTC、LED、扩展排针、BOOT 切换跳线、安装孔、测试点。
- 标题栏“绘制/审阅”为空。
- 没有自动化单元测试脚本；目前是真实工程 + 录屏 + 人工/API 检查记录。
- 原理图剩余 warnings 不影响当前连通性，但交付前仍应解释。

完整审核：[pre-delivery-audit.md](pre-delivery-audit.md)
