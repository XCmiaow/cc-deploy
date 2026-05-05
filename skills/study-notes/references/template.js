const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, LevelFormat,
  TableOfContents, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak
} = require("docx");

// --- Color palette ---
const BLUE = "1F4E79";
const LIGHT_BLUE = "D5E8F0";
const DARK_GRAY = "333333";
const MID_GRAY = "666666";
const WHITE = "FFFFFF";

// --- Reusable border config ---
const thinBorder = { style: BorderStyle.SINGLE, size: 1, color: "BBBBBB" };
const cellBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };
const headerBorder = { style: BorderStyle.SINGLE, size: 1, color: BLUE };

// --- Helper: styled paragraph ---
function p(text, options = {}) {
  const runs = [];
  if (typeof text === "string") {
    runs.push(new TextRun({ text, ...options }));
  } else {
    text.forEach(t => runs.push(new TextRun(t)));
  }
  return new Paragraph({
    spacing: { after: options.after || 120 },
    alignment: options.alignment || AlignmentType.JUSTIFIED,
    children: runs,
  });
}

// --- Helper: colored header cell ---
function headerCell(text, width) {
  return new TableCell({
    borders: { top: headerBorder, bottom: headerBorder, left: headerBorder, right: headerBorder },
    width: { size: width, type: WidthType.DXA },
    shading: { fill: BLUE, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, bold: true, color: WHITE, font: "Microsoft YaHei", size: 20 })]
    })]
  });
}

// --- Helper: data cell ---
function dataCell(text, width, bold = false) {
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    shading: { fill: WHITE, type: ShadingType.CLEAR },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, bold, font: "Microsoft YaHei", size: 20 })]
    })]
  });
}

// --- Helper: formula paragraph (centered, styled) ---
function formula(eq, label = "") {
  return new Paragraph({
    spacing: { before: 120, after: 120 },
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({ text: eq, font: "Cambria Math", size: 22, italics: true }),
      ...(label ? [new TextRun({ text: `    (${label})`, font: "Microsoft YaHei", size: 20 })] : []),
    ],
  });
}

// --- Section break helper ---
function sectionBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

// ============================================================
// COVER PAGE
// ============================================================
const coverPage = [
  new Paragraph({ spacing: { before: 4800 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: "化工原理", font: "Microsoft YaHei", size: 56, bold: true, color: BLUE })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: "Principles of Chemical Engineering", font: "Arial", size: 28, italics: true, color: MID_GRAY })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 600, after: 100 },
    children: [new TextRun({ text: "核心知识点整理笔记", font: "Microsoft YaHei", size: 28, color: DARK_GRAY })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text: "────────────────────────────────────", font: "Arial", size: 20, color: MID_GRAY })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 300, after: 80 },
    children: [new TextRun({ text: "涵盖章节", font: "Microsoft YaHei", size: 22, color: DARK_GRAY })],
  }),
  ...[
    "第一章  流体流动与流体输送机械",
    "第二章  传热与换热器",
    "第三章  传质与分离过程",
    "第四章  蒸馏与精馏",
    "第五章  吸收与解吸",
    "第六章  干燥与湿度",
  ].map(ch => new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
    children: [new TextRun({ text: ch, font: "Microsoft YaHei", size: 21, color: MID_GRAY })],
  })),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 1200 },
    children: [new TextRun({ text: "2026 年 4 月", font: "Microsoft YaHei", size: 22, color: DARK_GRAY })],
  }),
  sectionBreak(),
];

// ============================================================
// TABLE OF CONTENTS
// ============================================================
const tocSection = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: "目  录", font: "Microsoft YaHei" })],
  }),
  new TableOfContents("目录", { hyperlink: true, headingStyleRange: "1-3" }),
  sectionBreak(),
];

// ============================================================
// CHAPTER 1: FLUID FLOW
// ============================================================
const ch1 = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: "第一章  流体流动与流体输送机械", font: "Microsoft YaHei" })],
  }),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "1.1  流体静力学基本方程", font: "Microsoft YaHei" })],
  }),

  p("流体静力学研究流体在静止状态下的力学规律。在重力场中，不可压缩流体的静力学基本方程为："),

  formula("p₂ − p₁ = ρg(z₁ − z₂)", "1-1"),

  p("式中：p 为压强 (Pa)，ρ 为密度 (kg/m³)，g 为重力加速度 (9.81 m/s²)，z 为高度 (m)。该方程表明，静止流体中任意两点间的压强差等于两点间单位面积流体柱的重量。"),

  p("从静力学基本方程可推导出流体静力学的基本应用——U 形管压差计测量原理："),

  formula("Δp = R (ρ₀ − ρ) g", "1-2"),

  p("式中 R 为 U 形管中指示液的读数差，ρ₀ 为指示液密度，ρ 为被测流体密度。当被测流体为气体时，ρ 可忽略不计。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "1.2  流体动力学与伯努利方程", font: "Microsoft YaHei" })],
  }),

  p("流体动力学研究流体在流动过程中的能量转换规律。实际流体的伯努利方程（单位质量流体）为："),

  formula("gz₁ + p₁/ρ + u₁²/2 + We = gz₂ + p₂/ρ + u₂²/2 + Σhf", "1-3"),

  p("各项物理意义：gz 为位能，p/ρ 为静压能，u²/2 为动能，We 为外加机械功，Σhf 为总阻力损失。该方程实质上是能量守恒定律在流体流动中的具体体现。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "1.2.1  管内流动的雷诺数", font: "Microsoft YaHei" })],
  }),

  p("雷诺数 (Reynolds Number) 是判断流体流动型态的无量纲特征数："),

  formula("Re = duρ / μ", "1-4"),

  p("当 Re ≤ 2000 时，流动为层流（Laminar Flow）；当 Re ≥ 4000 时，流动为湍流（Turbulent Flow）；2000 < Re < 4000 为过渡区。不同的流动型态对应不同的阻力损失计算公式。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "1.3  管内流动阻力计算", font: "Microsoft YaHei" })],
  }),

  p("流体在管路系统中的总阻力损失包括直管阻力损失和局部阻力损失两部分。直管阻力损失的 Fanning 公式为："),

  formula("hf = λ · (L/d) · (u²/2)", "1-5"),

  p("式中 λ 为摩擦系数（Fanning 摩擦因子），与 Re 和管壁相对粗糙度有关。层流时 λ = 64/Re；湍流时 λ 由 Moody 图或 Colebrook 公式确定。"),

  p("局部阻力损失通常采用当量长度法或局部阻力系数法计算："),

  formula("hf,局 = ζ · (u²/2)", "1-6"),

  p("式中 ζ 为局部阻力系数，与管件的型式和尺寸有关，其值通过实验测定。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "1.4  离心泵", font: "Microsoft YaHei" })],
  }),

  p("离心泵是化工生产中最常用的液体输送机械。其主要性能参数包括流量 Q、扬程 H、功率 N 和效率 η。离心泵的特性曲线（H-Q、N-Q、η-Q）反映了各参数之间的关系，是选型和操作的重要依据。"),

  p("离心泵的安装高度受气蚀现象制约。为防止气蚀，泵的安装高度须满足："),

  formula("Hg,max = (p₀ − pv)/ρg − Σhf,吸 − NPSHr", "1-7"),

  p("式中 NPSHr 为必需气蚀余量（Required Net Positive Suction Head），p₀ 为液面上方压强，pv 为操作温度下液体的饱和蒸气压。"),

  // Chapter 1 table
  new Paragraph({
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text: "表 1-1  常见离心泵型号及特性参数", font: "Microsoft YaHei", size: 20, bold: true, color: DARK_GRAY })],
  }),

  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1560, 1950, 1950, 1950, 1950],
    rows: [
      new TableRow({ children: [headerCell("型号", 1560), headerCell("流量 (m³/h)", 1950), headerCell("扬程 (m)", 1950), headerCell("转速 (r/min)", 1950), headerCell("效率 (%)", 1950)] }),
      new TableRow({ children: [dataCell("IS50-32-125", 1560), dataCell("12.5", 1950), dataCell("20", 1950), dataCell("2900", 1950), dataCell("60", 1950)] }),
      new TableRow({ children: [dataCell("IS65-50-160", 1560), dataCell("25", 1950), dataCell("32", 1950), dataCell("2900", 1950), dataCell("65", 1950)] }),
      new TableRow({ children: [dataCell("IS80-65-125", 1560), dataCell("50", 1950), dataCell("20", 1950), dataCell("2900", 1950), dataCell("75", 1950)] }),
      new TableRow({ children: [dataCell("IS100-80-160", 1560), dataCell("100", 1950), dataCell("32", 1950), dataCell("2900", 1950), dataCell("78", 1950)] }),
    ],
  }),

  sectionBreak(),
];

// ============================================================
// CHAPTER 2: HEAT TRANSFER
// ============================================================
const ch2 = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: "第二章  传热与换热器", font: "Microsoft YaHei" })],
  }),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "2.1  热传导（导热）", font: "Microsoft YaHei" })],
  }),

  p("热传导是物体内部依靠分子热运动进行能量传递的方式。傅里叶定律 (Fourier's Law) 是导热的基本定律："),

  formula("q = −λ · (dt/dx)", "2-1"),

  p("式中：q 为热通量 (W/m²)，λ 为导热系数 (W/(m·K))，dt/dx 为温度梯度。负号表示热量传递方向与温度梯度方向相反。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "2.1.1  通过平壁的稳态导热", font: "Microsoft YaHei" })],
  }),

  p("对于单层平壁稳态导热，传热速率 Q 为："),

  formula("Q = λ · A · (t₁ − t₂) / b", "2-2"),

  p("对于多层平壁："),

  formula("Q = Δt / Σ(bi / λiA)", "2-3"),

  p("与串联电路类似，各层热阻串联时的总温差等于各层温差之和。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "2.1.2  通过圆筒壁的稳态导热", font: "Microsoft YaHei" })],
  }),

  p("化工生产中，传热壁面多为圆筒形（如换热管）。对于单层圆筒壁，稳态导热的传热速率为："),

  formula("Q = 2πLλ · (t₁ − t₂) / ln(r₂/r₁)", "2-4"),

  p("也可写成与平壁导热类似的形式：Q = Am · λ · (t₁ − t₂) / (r₂ − r₁)，其中 Am 为对数平均面积。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "2.2  对流传热", font: "Microsoft YaHei" })],
  }),

  p("对流传热是由流体宏观运动引起的热量传递过程。牛顿冷却定律描述了这一过程："),

  formula("Q = α · A · (Twall − Tfluid)", "2-5"),

  p("式中 α 为对流传热系数 (W/(m²·K))。α 的确定是对流传热的核心问题，通常通过量纲分析法得到的准数关联式来计算。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "2.2.1  对流传热准数关联式", font: "Microsoft YaHei" })],
  }),

  p("强制对流传热（无相变）的一般准数关联式为："),

  formula("Nu = f (Re, Pr)", "2-6"),

  p("其中各准数的物理意义："),

  ...[
    ["努塞尔数 Nu = αL/λ", "反映对流传热强弱"],
    ["雷诺数 Re = Luρ/μ", "反映流体流动型态"],
    ["普朗特数 Pr = Cpμ/λ", "反映流体传递特性的相对大小"],
    ["格拉晓夫数 Gr = gβΔt L³ρ²/μ²", "反映自然对流的驱动力"],
  ].map(([eq, desc]) =>
    new Paragraph({
      numbering: { reference: "bullets", level: 0 },
      children: [
        new TextRun({ text: eq + "：", font: "Microsoft YaHei", size: 20, bold: true }),
        new TextRun({ text: desc, font: "Microsoft YaHei", size: 20 }),
      ],
    })
  ),

  new Paragraph({ spacing: { after: 100 }, children: [] }),

  p("管内强制湍流的 Dittus-Boelter 公式："),

  formula("Nu = 0.023 Re⁰·⁸ Prⁿ", "2-7"),

  p("流体被加热时 n = 0.4，被冷却时 n = 0.3。该公式适用于 Re > 10⁴，0.7 < Pr < 120，L/d > 60 的情况。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "2.3  传热过程计算与换热器", font: "Microsoft YaHei" })],
  }),

  p("工程中最常见的间壁式换热器中，总传热速率方程为："),

  formula("Q = K · A · Δtm", "2-8"),

  p("式中 K 为总传热系数 (W/(m²·K))，根据串联热阻原理："),

  formula("1/K = 1/α₁ + (bi/λi) + Rf,₁ + Rf,₂ + 1/α₂", "2-9"),

  p("Δtm 为对数平均温差 (LMTD)：Δtm = (Δt₁ − Δt₂) / ln(Δt₁/Δt₂)，其中 Δt₁ 和 Δt₂ 为换热器两端的温差。"),

  new Paragraph({
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text: "表 2-1  常见换热器类型对比", font: "Microsoft YaHei", size: 20, bold: true, color: DARK_GRAY })],
  }),

  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1800, 2000, 1800, 1800, 1960],
    rows: [
      new TableRow({ children: [headerCell("换热器类型", 1800), headerCell("传热系数(W/m²K)", 2000), headerCell("适用温度范围", 1800), headerCell("优点", 1800), headerCell("缺点", 1960)] }),
      new TableRow({ children: [dataCell("管壳式", 1800), dataCell("300~1500", 2000), dataCell("-100~600 °C", 1800), dataCell("结构坚固，适应性强", 1800), dataCell("体积较大", 1960)] }),
      new TableRow({ children: [dataCell("板框式", 1800), dataCell("2000~5000", 2000), dataCell("-30~180 °C", 1800), dataCell("紧凑高效，易清洗", 1800), dataCell("密封要求高", 1960)] }),
      new TableRow({ children: [dataCell("螺旋板式", 1800), dataCell("800~3000", 2000), dataCell("< 250 °C", 1800), dataCell("自清洁效果好", 1800), dataCell("难检修", 1960)] }),
      new TableRow({ children: [dataCell("列管式（套管）", 1800), dataCell("200~800", 2000), dataCell("-50~550 °C", 1800), dataCell("结构简单", 1800), dataCell("传热效率较低", 1960)] }),
    ],
  }),

  sectionBreak(),
];

// ============================================================
// CHAPTER 3: MASS TRANSFER
// ============================================================
const ch3 = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: "第三章  传质与分离过程", font: "Microsoft YaHei" })],
  }),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "3.1  传质基本概念", font: "Microsoft YaHei" })],
  }),

  p("质量传递（Mass Transfer）是指物质在浓度差驱动下由高浓度区向低浓度区转移的过程。与热量传递类似，传质过程遵循费克定律 (Fick's Law)："),

  formula("JA = −D · (dCA/dx)", "3-1"),

  p("式中：JA 为组分 A 的扩散通量 (kmol/(m²·s))，D 为扩散系数 (m²/s)，dCA/dx 为浓度梯度。负号表示扩散方向与浓度增加方向相反。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "3.2  对流传质与双模理论", font: "Microsoft YaHei" })],
  }),

  p("对流传质的传质速率方程为："),

  formula("NA = kL · (CAi − CAL) = kG · (pAG − pAi)", "3-2"),

  p("式中 kL 和 kG 分别为液膜和气膜传质分系数。对流传质的准数关联式同样通过量纲分析得到："),

  formula("Sh = F (Re, Sc)", "3-3"),

  p("Sh = kL/D 为 Sherwood 数，Sc = μ/ρD 为 Schmidt 数。常见的对流传质准数关联形式为 Sh = A · Re^m · Sc^n。"),

  p("Whitman 的双模理论（Two-Film Theory）是经典传质模型，假设相界面两侧各存在一层静止的膜，溶质以分子扩散的方式穿过这两层膜，在相界面上气液两相瞬间达到平衡。该理论适用于伴有化学吸收以外的多数物理吸收过程。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "3.3  气液相平衡", font: "Microsoft YaHei" })],
  }),

  p("气液相平衡关系是传质分离过程计算的基础。对于稀溶液，亨利定律 (Henry's Law) 成立："),

  formula("p* = H · x", "3-4"),

  p("式中：p* 为溶质在气相中的平衡分压 (Pa)，H 为亨利系数 (Pa)，x 为溶质在溶液中的摩尔分率。亨利系数随温度升高而增大（溶解度降低）。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "3.4  典型传质分离设备", font: "Microsoft YaHei" })],
  }),

  p([{ text: "板式塔（Plate/Tray Column）：", font: "Microsoft YaHei", size: 20, bold: true }, { text: "气相通过塔板上的孔上升，液体横向流过塔板，两相在塔板上错流接触进行传质。具有较大的操作弹性，适用于液体流量较大或需设置侧线出料的场合。", font: "Microsoft YaHei", size: 20 }]),

  p([{ text: "填料塔（Packed Column）：", font: "Microsoft YaHei", size: 20, bold: true }, { text: "内部填充具有大比表面积的填料（如鲍尔环、阶梯环、规整填料等），液体沿填料表面流下形成液膜，气体自下而上与液膜接触进行传质。结构简单、压降低，适用于小直径塔和真空操作。", font: "Microsoft YaHei", size: 20 }]),

  sectionBreak(),
];

// ============================================================
// CHAPTER 4: DISTILLATION
// ============================================================
const ch4 = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: "第四章  蒸馏与精馏", font: "Microsoft YaHei" })],
  }),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "4.1  气液相平衡与相对挥发度", font: "Microsoft YaHei" })],
  }),

  p("蒸馏是依据液体混合物中各组分挥发度的差异进行分离的单元操作。对于二元理想溶液，相平衡关系可由拉乌尔定律 (Raoult's Law) 描述："),

  formula("pA = p°A · xA,    pB = p°B · xB", "4-1"),

  p("相对挥发度（Relative Volatility）定义为两组分挥发度之比："),

  formula("αAB = (yA/xA) / (yB/xB)", "4-2"),

  p("α 越大，两组分越容易通过蒸馏分离。当 α = 1 时，无法通过普通蒸馏实现分离（共沸物）。由相对挥发度可得相平衡方程："),

  formula("y = αx / (1 + (α − 1)x)", "4-3"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "4.2  简单蒸馏与闪蒸", font: "Microsoft YaHei" })],
  }),

  p("简单蒸馏（Differential Distillation）又称微分蒸馏，是将混合液一次加入蒸馏釜中加热汽化，汽化的蒸气即时引出冷凝的间歇操作。其 Rayleigh 方程为："),

  formula("ln(F/W) = ∫ dx/(y − x)", "4-4"),

  p("闪蒸（Flash Distillation）又称平衡蒸馏，是将料液加压加热后通过节流阀降压进入分离器，使气液两相一次达到平衡的连续操作。闪蒸的物料衡算和相平衡联立为："),

  formula("f = (xF − x) / (y − x)", "4-5"),

  p("式中 f = V/F 为汽化率。闪蒸可实现一定程度的分离，但分离程度远低于精馏。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "4.3  精馏原理与操作线方程", font: "Microsoft YaHei" })],
  }),

  p("精馏（Rectification）是通过多次部分汽化和部分冷凝实现高分离度的连续蒸馏过程，是现代化学工业最重要的分离技术之一。精馏塔内自上而下分为精馏段（Rectifying Section）和提馏段（Stripping Section）。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "4.3.1  精馏段操作线方程", font: "Microsoft YaHei" })],
  }),

  formula("yₙ₊₁ = (R/(R+1)) · xₙ + xD/(R+1)", "4-6"),

  p("式中 R = L/D 为回流比，xD 为塔顶产品组成。该方程表达了精馏段内任意两层相邻塔板间上升蒸气组成与下降液体组成的关系。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "4.3.2  提馏段操作线方程", font: "Microsoft YaHei" })],
  }),

  formula("yₘ₊₁ = (L′/(L′−W)) · xₘ − W·xW/(L′−W)", "4-7"),

  p("式中 L′ 为提馏段回流量，W 为塔釜采出量，xW 为塔釜产品组成。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "4.3.3  进料热状态参数 q", font: "Microsoft YaHei" })],
  }),

  p("进料热状态对精馏操作有重要影响，引入热状态参数 q 来描述："),

  formula("q = (H − hF) / ΔHvap", "4-8"),

  p("q 的物理意义是将 1 mol 进料变为饱和蒸气所需的热量与其汽化潜热的比值。不同进料状态对应不同的 q 值："),

  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1872, 1872, 1872, 1872, 1872],
    rows: [
      new TableRow({ children: [headerCell("进料状态", 1872), headerCell("过冷液体", 1872), headerCell("泡点液体", 1872), headerCell("气液混合", 1872), headerCell("过热蒸气", 1872)] }),
      new TableRow({ children: [dataCell("q 值", 1872, true), dataCell("q > 1", 1872), dataCell("q = 1", 1872), dataCell("0 < q < 1", 1872), dataCell("q < 0", 1872)] }),
    ],
  }),

  new Paragraph({ spacing: { after: 100 }, children: [] }),

  p("q 线方程（进料线方程）为："),

  formula("y = (q/(q−1)) · x − xF/(q−1)", "4-9"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "4.4  最小回流比与理论塔板数", font: "Microsoft YaHei" })],
  }),

  p("最小回流比 Rmin 是指在给定分离要求下所需无限多理论塔板时的回流比。操作回流比一般取 R = (1.1~2.0) · Rmin。理论塔板数 NT 可通过 McCabe-Thiele 图解法（阶梯作图法）或 Fenske-Underwood-Gilliland 法（FUG 法）确定。"),

  p("Fenske 方程（全回流下的最小理论板数）为："),

  formula("Nmin = ln[(xD·(1−xW)) / (xW·(1−xD))] / ln α", "4-10"),

  sectionBreak(),
];

// ============================================================
// CHAPTER 5: ABSORPTION
// ============================================================
const ch5 = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: "第五章  吸收与解吸", font: "Microsoft YaHei" })],
  }),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "5.1  吸收概述与气液相平衡", font: "Microsoft YaHei" })],
  }),

  p("吸收（Absorption）是利用气体混合物中各组分在液体溶剂中溶解度的差异进行分离的单元操作。被溶解的组分称为吸收质或溶质，不被溶解的组分称为惰性气。解吸（Desorption）是吸收的逆过程，将溶质从溶液中释放出来以回收溶剂或得到纯溶质。"),

  p("气液相平衡是吸收过程的热力学基础。在低压、低浓度范围内，亨利定律成立："),

  formula("p* = E · x   或    y* = m · x", "5-1"),

  p("式中 E 为亨利系数 (kPa)，m 为相平衡常数（无因次）。温度升高时，E 值增大，溶解度降低，对吸收操作不利；但对解吸操作有利。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "5.2  吸收过程物料衡算", font: "Microsoft YaHei" })],
  }),

  p("对于稳态逆流吸收塔，全塔物料衡算为："),

  formula("G · (y₁ − y₂) = L · (x₁ − x₂)", "5-2"),

  p("式中 G 为惰性气体摩尔流量，L 为纯溶剂摩尔流量。由物料衡算可导出吸收塔的操作线方程："),

  formula("y = (L/G) · (x − x₂) + y₂", "5-3"),

  p("操作线反映了塔内任意截面上气液两相组成之间的关系。最小液气比 (L/G)min 是吸收操作的极限操作条件："),

  formula("(L/G)min = (y₁ − y₂) / (x₁* − x₂)", "5-4"),

  p("实际操作中液气比取 (L/G) = (1.1~2.0) × (L/G)min。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "5.3  填料层高度计算", font: "Microsoft YaHei" })],
  }),

  p("填料吸收塔所需填料层高度 Z 由传质单元数 NTU 和传质单元高度 HTU 确定："),

  formula("Z = HTU · NTU", "5-5"),

  p("气相传质单元高度为：HOG = G/(Ky·a·Ω)，气相传质单元数为："),

  formula("NOG = ∫ dy/(y − y*)    (从 y₁ 到 y₂)", "5-6"),

  p("当平衡线和操作线均为直线时，传质单元数可由对数平均推动力法计算："),

  formula("NOG = (y₁ − y₂) / Δym", "5-7"),

  p("式中 Δym = (Δy₁ − Δy₂) / ln(Δy₁/Δy₂) 为对数平均浓度差。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "5.4  化学吸收", font: "Microsoft YaHei" })],
  }),

  p("化学吸收是指溶质气体与溶剂中活性组分发生化学反应的吸收过程。与物理吸收相比，化学吸收具有以下特点："),

  ...[
    "增强因子：化学反应消耗了液膜中的游离溶质，加速了传质过程",
    "增大液相传质系数，减小液膜阻力",
    "化学反应使液相和气相的溶质平衡分压降低，提高吸收推动力",
    "典型应用包括用 NaOH 或 K₂CO₃ 吸收 CO₂，用胺液（MEA/DEA）脱除天然气中 H₂S",
  ].map(txt =>
    new Paragraph({
      numbering: { reference: "bullets", level: 0 },
      children: [new TextRun({ text: txt, font: "Microsoft YaHei", size: 20 })],
    })
  ),

  sectionBreak(),
];

// ============================================================
// CHAPTER 6: DRYING
// ============================================================
const ch6 = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: "第六章  干燥与湿度", font: "Microsoft YaHei" })],
  }),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "6.1  湿空气的性质", font: "Microsoft YaHei" })],
  }),

  p("干燥（Drying）是利用热能使湿物料中的水分或溶剂汽化并排出的单元操作。干燥介质通常是湿空气，其性质是干燥过程分析的基础。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text: "6.1.1  湿空气的主要参数", font: "Microsoft YaHei" })],
  }),

  p([{ text: "湿度 H（绝对湿度）：", font: "Microsoft YaHei", size: 20, bold: true }, { text: "单位质量绝干空气所含的水汽质量 (kg 水/kg 干空气)。", font: "Microsoft YaHei", size: 20 }]),

  formula("H = 0.622 · p / (P − p)", "6-1"),

  p("式中 p 为水汽分压，P 为湿空气总压。"),

  p([{ text: "相对湿度 φ：", font: "Microsoft YaHei", size: 20, bold: true }, { text: "空气中水汽分压与同温下饱和水汽压之比，φ = p / ps × 100%。", font: "Microsoft YaHei", size: 20 }]),

  p([{ text: "湿比热容 CH：", font: "Microsoft YaHei", size: 20, bold: true }, { text: "将 1 kg 绝干空气及其所带的 H kg 水汽温度升高 1 K 所需的热量。", font: "Microsoft YaHei", size: 20 }]),

  formula("CH = 1.005 + 1.884 · H    (kJ/(kg 干空气·K))", "6-2"),

  p([{ text: "湿焓 I：", font: "Microsoft YaHei", size: 20, bold: true }, { text: "1 kg 绝干空气及其所带的 H kg 水汽所具有的总焓值。", font: "Microsoft YaHei", size: 20 }]),

  formula("I = (1.005 + 1.884H)t + 2490H    (kJ/kg 干空气)", "6-3"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "6.2  干燥过程与物料含水", font: "Microsoft YaHei" })],
  }),

  p("湿物料的含水状态可用以下参数表征："),

  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2500, 3430, 3430],
    rows: [
      new TableRow({ children: [headerCell("参数名称", 2500), headerCell("定义", 3430), headerCell("表达式", 3430)] }),
      new TableRow({ children: [dataCell("湿基含水量 w", 2500), dataCell("水分质量 / 湿物料总质量", 3430), dataCell("w = m水/m湿 × 100%", 3430)] }),
      new TableRow({ children: [dataCell("干基含水量 X", 2500), dataCell("水分质量 / 绝干物料质量", 3430), dataCell("X = m水/m干", 3430)] }),
      new TableRow({ children: [dataCell("自由含水量", 2500), dataCell("总量 − 平衡含水量", 3430), dataCell("可被干燥除去的水分", 3430)] }),
    ],
  }),

  new Paragraph({ spacing: { after: 100 }, children: [] }),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "6.3  干燥速率与干燥曲线", font: "Microsoft YaHei" })],
  }),

  p("干燥速率定义为单位时间内单位干燥面积上汽化的水分质量："),

  formula("u = −(m干/A) · (dX/dt)", "6-4"),

  p("典型的干燥过程可分为三个阶段："),

  ...[
    "预热阶段：物料被加热升温，干燥速率逐渐增大至最高值",
    "恒速干燥阶段：物料表面保持湿润，干燥速率由表面汽化速率控制，接近纯水的汽化速率。此阶段去除的主要是非结合水",
    "降速干燥阶段：物料内部水分向表面的迁移速率低于表面汽化速率，干燥速率逐渐下降。此阶段通常发生在外表面出现干区之后",
  ].map(txt =>
    new Paragraph({
      numbering: { reference: "numbers", level: 0 },
      children: [new TextRun({ text: txt, font: "Microsoft YaHei", size: 20 })],
    })
  ),

  new Paragraph({ spacing: { after: 100 }, children: [] }),

  p("恒速阶段与降速阶段的交界点对应的含水量称为临界含水量 Xcr。临界含水量对干燥器的设计至关重要，因为它决定了从恒速到降速阶段的转换点。"),

  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: "6.4  常见工业干燥器", font: "Microsoft YaHei" })],
  }),

  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1872, 2496, 2496, 2496],
    rows: [
      new TableRow({ children: [headerCell("干燥器类型", 1872), headerCell("适用物料", 2496), headerCell("优点", 2496), headerCell("缺点", 2496)] }),
      new TableRow({ children: [dataCell("厢式干燥器", 1872), dataCell("块状、浆状物料", 2496), dataCell("结构简单，操作方便", 2496), dataCell("间歇操作，效率低", 2496)] }),
      new TableRow({ children: [dataCell("回转干燥器", 1872), dataCell("颗粒状、粉状物料", 2496), dataCell("连续操作，处理量大", 2496), dataCell("能耗高，占地面积大", 2496)] }),
      new TableRow({ children: [dataCell("喷雾干燥器", 1872), dataCell("溶液、悬浮液", 2496), dataCell("干燥速度快，适合热敏", 2496), dataCell("能耗大，热效率偏低", 2496)] }),
      new TableRow({ children: [dataCell("流化床干燥器", 1872), dataCell("小颗粒物料", 2496), dataCell("传热传质速率高", 2496), dataCell("对物料粒径有要求", 2496)] }),
    ],
  }),

  new Paragraph({ spacing: { before: 300 }, children: [] }),

  p([{ text: "参考资料", font: "Microsoft YaHei", size: 22, bold: true, color: BLUE }]),
  p("1. 柴诚敬 等.《化工原理》（第四版）, 高等教育出版社", { after: 60 }),
  p("2. McCabe, W.L., Smith, J.C., Harriott, P. Unit Operations of Chemical Engineering (7th ed.), McGraw-Hill", { after: 60 }),
  p("3. Coulson, J.M., Richardson, J.F. Chemical Engineering, Vol. 2 (5th ed.), Butterworth-Heinemann", { after: 60 }),
  p("4. Geankoplis, C.J. Transport Processes and Unit Operations (4th ed.), Prentice Hall", { after: 60 }),
];

// ============================================================
// ASSEMBLE DOCUMENT
// ============================================================
const doc = new Document({
  styles: {
    default: {
      document: { run: { font: "Microsoft YaHei", size: 20, color: DARK_GRAY } },
    },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Microsoft YaHei", color: BLUE },
        paragraph: { spacing: { before: 360, after: 240 }, outlineLevel: 0 },
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Microsoft YaHei", color: "2E75B6" },
        paragraph: { spacing: { before: 280, after: 180 }, outlineLevel: 1 },
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: "Microsoft YaHei", color: "4A8BC2" },
        paragraph: { spacing: { before: 200, after: 140 }, outlineLevel: 2 },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
      {
        reference: "numbers",
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
    ],
  },
  sections: [
    // Cover page
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      children: coverPage,
    },
    // TOC + all chapters
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLUE, space: 4 } },
            children: [new TextRun({ text: "化工原理核心笔记", font: "Microsoft YaHei", size: 16, color: MID_GRAY, italics: true })],
          })],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { top: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC", space: 4 } },
            children: [
              new TextRun({ text: "— ", font: "Arial", size: 16, color: MID_GRAY }),
              new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 16, color: MID_GRAY }),
              new TextRun({ text: " —", font: "Arial", size: 16, color: MID_GRAY }),
            ],
          })],
        }),
      },
      children: [...tocSection, ...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6],
    },
  ],
});

// --- Write file ---
Packer.toBuffer(doc).then(buffer => {
  const outPath = "C:\\Users\\23327\\Desktop\\化工原理笔记.docx";
  fs.writeFileSync(outPath, buffer);
  console.log("Done: " + outPath);
});
