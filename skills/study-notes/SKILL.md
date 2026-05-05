---
name: study-notes
description: Generate professional study notes as PDF with images and BibTeX-managed references. Two pipelines — LaTeX (recommended for science/engineering/formula-heavy subjects) or docx-js→Word→PDF (best for general text-heavy subjects). Supports four document modes: lecture notes, exam review, quick-reference cheatsheet, and literature review. Auto-generates practice exercises, inserts relevant images (web-sourced or tikz/pgfplots-generated), manages citations with BibTeX/BibLaTeX, draws chemical structures, and converts to multiple formats (PDF, HTML, Markdown, Anki cards). Use this skill whenever the user asks to create study notes, lecture notes, subject summaries, course material, or revision documents. Also use when the user mentions "笔记", "复习资料", "讲义", "整理知识点", "速查表", "文献综述", "考前突击", or wants to compile knowledge into a formatted document. Supports auto-generating content from a topic or formatting user-provided material.
---

# Study Notes Generator — Full Workflow

## Step 0: Choose Pipeline & Mode

### Pipeline Selection

| Criterion | LaTeX | docx-js |
|-----------|-------|---------|
| **Best for** | Math, chemistry, physics, CS, engineering | Text-heavy, business, humanities |
| **Output** | Typographic PDF, native math | Word → PDF via COM |
| **Dependencies** | TeX Live / MiKTeX (`xelatex`) | Node.js + MS Word |
| **Formulas** | Native LaTeX math | Cambria Math font (text only) |

**Rule:** > 5 formulas or chemical content → LaTeX. Otherwise ask user.

### Document Mode (Template Presets)

Ask the user which mode, or auto-detect from their phrasing:

| Mode | Trigger phrases | Style | Structure |
|------|----------------|-------|-----------|
| **lecture** (课堂笔记) | "笔记", "整理知识点", "讲义" | Full paragraphs, detailed explanations, tables | Cover → TOC → chapters with H2/H3 → references |
| **exam-review** (考前复习) | "复习", "考前", "总结" | Compact bullets, formula boxes, key points highlighted | Cover → TOC → formula-summary boxes → concise sections → practice exercises |
| **cheatsheet** (速查表) | "速查", "cheatsheet", "一张纸" | Multi-column, dense tables, minimal prose, small font | No cover → compact sections → dominated by tables |
| **literature-review** (文献综述) | "文献综述", "综述", "review" | Abstract, comparative tables, thematic analysis | Abstract → intro → methods comparison → thematic sections → extensive references |

Each mode has a ready-to-use LaTeX template in `references/templates/<mode>.tex`. Read the appropriate template before writing the document.

## Step 1: Clarify Scope

Ask the user (if not already specified):

1. **Topic & chapters** — Suggest chapters if user has none.
2. **Content source** — Auto-generate from domain knowledge, or user-provided material?
3. **Pipeline & mode** — Apply auto-detection rules above; confirm with user.

### When User Has Existing File: Incremental Editing

If the user says "第三章太浅了", "加一些内容", "改一下第二节", "删掉那个表格" — edit the existing `.tex` file directly instead of regenerating from scratch:

1. **Read** the existing `.tex` file
2. **Locate** the target section by `\section{...}` or `\subsection{...}` markers
3. **Surgically edit** — add/remove/replace text between the section heading and the next section heading
4. **For new sections:** Insert a new `\section{...}\label{sec:...}...\newpage` block before the next chapter
5. **For section removal:** Delete from `\section{...}` up to (but not including) the next `\section{...}`
6. **Recompile** twice with xelatex
7. Report: "已更新第三章第 2 节，PDF 已重新编译"

## Step 2: Plan & Confirm

Confirm this outline with the user before writing:

- Cover page (unless cheatsheet mode)
- Table of contents
- Chapter structure (H1 → H2 → H3)
- Tables needed
- Exercise count per chapter (for exam-review mode)
- References

## Content Quality Rules

- Complete paragraphs with substance — never one-sentence placeholders
- Each H2: 2-3 paragraphs minimum (except cheatsheet mode)
- Realistic data in all tables — no "TBD"
- Textbook depth and tone
- For unfamiliar topics: search the web before writing (see Web Enhancement below)

---

## LaTeX Pipeline

### Step L1: Check Environment & Template

```bash
where xelatex   # Try PATH first
# If not found, try MiKTeX:
ls "C:\Users\<user>\AppData\Local\Programs\MiKTeX\miktex\bin\x64\xelatex.exe"
# Or TeX Live:
ls "C:\texlive\2026\bin\windows\xelatex.exe"
```

**Prefer MiKTeX** on Windows — it auto-installs missing packages on the fly.

Read the template: `references/templates/<mode>.tex` for the document structure.

### Step L2: Write the .tex File

Use `xelatex` with `ctex`. Core packages:

```latex
\documentclass[12pt,a4paper]{ctexart}
\usepackage[top=2.5cm, bottom=2.5cm, left=2.8cm, right=2.8cm]{geometry}
\usepackage{amsmath,amssymb}
\usepackage[version=4]{mhchem}       % \ce{H2O}, \ce{Fe^2+}
\usepackage{chemfig}                  % 2D structures: \chemfig{*6(-=-=-=)}
\usepackage{tikz,pgfplots}           % data plots
\usepackage{listings}                % SMILES/InChI code blocks
\usepackage{hyperref}
\usepackage{fancyhdr}
\usepackage{array,booktabs,multirow,makecell}
\usepackage[table,dvipsnames]{xcolor}
\usepackage{enumitem}
\usepackage{titlesec}
\usepackage{amsthm}                  % theorem/definition/exercise environments
```

**Color scheme (all modes):**
```latex
\definecolor{primary}{HTML}{1F4E79}
\definecolor{secondary}{HTML}{2E75B6}
\definecolor{accent}{HTML}{4A8BC2}
\definecolor{tableheader}{HTML}{1F4E79}
\definecolor{tablerow}{HTML}{F2F7FB}
\definecolor{exercisebg}{HTML}{F5F0E8}
```

### Step L3: Images, Diagrams & Figures

**Image availability checklist** — before writing each chapter, ask yourself:

| Context | Action |
|---------|--------|
| Anatomical structures, geography maps, experimental apparatus, instrument photos | Web-search for an image: `WebSearch("XXX diagram"), WebSearch("XXX 示意图")`, then download with `curl -o fig1.png <url>` |
| Data plots, bar/pie/line charts, scatter plots | Generate with **pgfplots** directly inline |
| Flowcharts, process diagrams, concept maps, architecture diagrams | Generate with **tikz** directly inline |
| Chemical structures (2D), reaction schemes | Generate with **chemfig** directly inline |
| Software screenshots, historical figures | Explain to user that screenshot is needed; embed as placeholder with `\fbox{\Large ?}` as fallback |

**Image placement rules:**
- Place image files in the same directory as the `.tex` file
- Use descriptive filenames: `fig_pubchem_growth.png`, not `image1.png`
- Always use `\begin{figure}[htbp]` (not `[H]` unless absolutely needed)
- Every figure MUST have a `\caption{...}` and `\label{fig:...}`
- Reference in text: `如图\ref{fig:xxx}所示`
- For web-downloaded images, prefer PNG format, keep under 500 KB

**LaTeX image code:**
```latex
% Web-sourced image
\begin{figure}[htbp]
  \centering
  \includegraphics[width=0.75\textwidth]{fig_pubchem_growth.png}
  \caption{PubChem 化合物数量增长趋势。数据来源：PubChem Statistics (2025).}
  \label{fig:pubchem}
\end{figure}

% pgfplots — data plot
\begin{figure}[htbp]
  \centering
  \begin{tikzpicture}
  \begin{axis}[
    width=0.7\textwidth,
    xlabel={$\log P$}, ylabel={IC\textsubscript{50} (nM)},
    grid=major, grid style={dashed,gray!30}
  ]
  \addplot[only marks, mark=*, blue, mark size=1.5pt]
    coordinates {(2.1,45)(3.2,12)(4.1,3)(5.0,0.8)};
  \end{axis}
  \end{tikzpicture}
  \caption{化合物疏水性与生物活性的关系散点图。}
  \label{fig:logp_ic50}
\end{figure}

% tikz — flow diagram
\begin{figure}[htbp]
  \centering
  \begin{tikzpicture}[node distance=2.2cm, auto,
    block/.style={draw, fill=blue!8, rounded corners, minimum width=2.8cm, minimum height=0.8cm, align=center}]
    \node[block] (A) {分子结构\\SMILES输入};
    \node[block, right of=A] (B) {描述符计算\\RDKit/Mordred};
    \node[block, right of=B] (C) {模型预测\\RF/XGBoost/GNN};
    \node[block, below of=C] (D) {活性打分\\与排序};
    \draw[->, thick] (A) -- (B);
    \draw[->, thick] (B) -- (C);
    \draw[->, thick] (C) -- (D);
  \end{tikzpicture}
  \caption{QSAR 建模的标准工作流程。}
  \label{fig:qsar_workflow}
\end{figure}

% chemfig — 2D structure
\begin{figure}[htbp]
  \centering
  \chemfig{*6(=O-*6(-=-=-=)-(-[:30]O-[::-60](-[:30]O)=O)=O)}
  \caption{阿司匹林（乙酰水杨酸）的化学结构。}
  \label{fig:aspirin}
\end{figure}

% Multi-panel figure (subcaption)
\begin{figure}[htbp]
  \centering
  \begin{minipage}{0.48\textwidth}
    \centering
    \includegraphics[width=\textwidth]{fig_a.png}
    \subcaption{方法A的结果}
  \end{minipage}
  \hfill
  \begin{minipage}{0.48\textwidth}
    \centering
    \includegraphics[width=\textwidth]{fig_b.png}
    \subcaption{方法B的结果}
  \end{minipage}
  \caption{两种方法的性能对比。}
\end{figure}
```

**Required packages for images:**
```latex
\usepackage{graphicx}      % \includegraphics
\usepackage{tikz}          % flowcharts, diagrams
\usepackage{pgfplots}      % data plots (loads tikz)
\usepackage{chemfig}       % 2D chemical structures
\usepackage{subcaption}    % multi-panel figures
```

### Step L4: BibTeX / BibLaTeX Reference Management

**When to use BibTeX:** Always for literature-review mode. For lecture and exam-review modes, use BibLaTeX if there are ≥ 5 references. For cheatsheet mode, skip — inline references are sufficient.

#### Workflow

**1. Create a companion `.bib` file** in the same directory as the `.tex` file. Name it `<document>.bib` (e.g., `化学信息学笔记.bib`).

**2. Write `.bib` entries.** Use standard BibTeX format. Key entry types:

```bibtex
@article{rogers2010ecfp,
  author    = {Rogers, David and Hahn, Mathew},
  title     = {Extended-Connectivity Fingerprints},
  journal   = {Journal of Chemical Information and Modeling},
  year      = {2010},
  volume    = {50},
  number    = {5},
  pages     = {742--754},
  doi       = {10.1021/ci100050t},
}

@book{gasteiger2003,
  author    = {Gasteiger, Johann and Engel, Thomas},
  title     = {Chemoinformatics: A Textbook},
  publisher = {Wiley-VCH},
  year      = {2003},
  address   = {Weinheim},
}

@incollection{hansch1964,
  author    = {Hansch, Corwin and Fujita, Toshio},
  title     = {$\rho$-$\sigma$-$\pi$ Analysis},
  booktitle = {Journal of the American Chemical Society},
  year      = {1964},
  volume    = {86},
  pages     = {1616--1626},
}

@misc{rdkit2024,
  author    = {Landrum, Greg},
  title     = {RDKit: Open-Source Cheminformatics Software},
  year      = {2024},
  howpublished = {\url{https://www.rdkit.org/}},
}
```

**Citation key naming:** Use `authorYearKeyword` — e.g., `rogers2010ecfp`, `lipinski1997ro5`. No spaces, no special chars except `_` and `-`.

**3. Configure BibLaTeX in the `.tex` preamble:**
```latex
\usepackage[backend=biber, style=gb7714-2015, sorting=none]{biblatex}
\addbibresource{document.bib}
```

Style options:
| Style | Output format | Best for |
|-------|--------------|----------|
| `gb7714-2015` | [1] 作者. 标题[J]. 期刊, 年份. | Chinese academic conventions |
| `ieee` | [1] A. Author, "Title," *Journal*, year. | Engineering/CS |
| `apa` | Author, A. (Year). Title. *Journal*. | Psychology, social sciences |
| `nature` | 1. Author, A. *Journal* **Vol**, Pages (Year). | Natural sciences |
| `chem-acs` | (1) Author, A. *J. Am. Chem. Soc.* **Year**, *Vol*, Pages. | Chemistry |

**4. Use `\cite{}` in the text:**
```latex
根据 Rogers 和 Hahn 的研究\cite{rogers2010ecfp}，ECFP指纹在...
Lipinski 五规则\cite{lipinski1997ro5}是药物设计中最重要的经验规则之一。
```

**5. Print the bibliography at the end:**
```latex
\printbibliography[heading=bibintoc, title={参考文献}]
```

**6. Compile sequence** (BibLaTeX requires an extra pass):
```bash
xelatex document.tex      # Pass 1: generate .bcf
biber document             # Process BibLaTeX data
xelatex document.tex      # Pass 2: incorporate citations
xelatex document.tex      # Pass 3: resolve cross-refs
```

Check `where biber` first. If not found, MiKTeX auto-installs it. If `biber` fails, fall back to traditional BibTeX:
```latex
\usepackage[numbers,sort&compress]{natbib}
```
```bash
bibtex document
```

**7. Error recovery for BibTeX:**
- `Citation 'xxx' undefined` → Check the cite key matches exactly with the .bib entry key
- `I couldn't open database file` → Verify the .bib file is in the same directory, check filename spelling in `\bibliography{}`
- Missing author names → Check `.bib` syntax: `author` field must use `and` between names

#### When NOT to use BibTeX

For documents with < 5 references, skip BibTeX — use a simple `\begin{enumerate}` at the end. The overhead isn't worth it for a handful of citations.

### Step L5: Exercises (exam-review mode)

After each chapter in exam-review mode, add an exercise block:

```latex
\subsection*{思考题}
\begin{enumerate}[leftmargin=*,itemsep=6pt]
  \item 解释为什么Morgan指纹比MACCS指纹更适用于QSAR建模？请从可解释性和覆盖度的角度分析。
  \item 给定分子的SMILES为 \smiles{CC(C)C(=O)NC(C)C}，请计算：(a) 氢键供体数量；(b) 氢键受体数量；(c) 判断是否符合Lipinski五规则。
  \item 在设计虚拟筛选流程时，如何在命中率和假阳性率之间取得平衡？请列举至少三种实践策略。
\end{enumerate}
```

**Exercise quality rules:**
- Mix types: conceptual explanation, calculation, design/analysis, comparison
- 3-5 questions per chapter for exam-review; 1-2 for lecture mode (optional)
- Include SMILES strings with questions where relevant for chemistry subjects
- Use \texttt{\textbackslash smile} command (defined in template) for inline code

### Step L6: Web-Enhanced Content

When the topic or chapter involves content beyond reliable recall (recent advances, specific numerical data, latest database sizes, recent papers):

1. **Before writing that section**, search the web: `WebSearch(query)`
2. **Incorporate findings** — cite the source URL naturally in the text, e.g., "根据 2025 年 PubChem 官方数据，化合物数量已超过..."
3. **Focus searches on:**
   - Current statistics (database sizes, adoption trends)
   - Recent breakthroughs (new methods, landmark papers from last 2 years)
   - Version-specific details (RDKit 2024.09 新增功能等)
4. **Do NOT search for:** basic theory, well-established formulas, textbook-level explanations

Suggested search queries per topic — run 2-3 searches before writing content-heavy chapters.

### Step L7: Compile & Self-Repair

**Choose the compilation sequence based on whether BibTeX/BibLaTeX is used:**

**Without BibTeX (simple 2-pass):**
```bash
xelatex -interaction=nonstopmode document.tex   # Pass 1
xelatex -interaction=nonstopmode document.tex   # Pass 2: TOC + cross-refs
```

**With BibLaTeX (4-pass):**
```bash
xelatex -interaction=nonstopmode document.tex   # Pass 1: generate .bcf
biber document                                   # Process BibLaTeX data
xelatex -interaction=nonstopmode document.tex   # Pass 2: incorporate citations
xelatex -interaction=nonstopmode document.tex   # Pass 3: resolve final cross-refs
```

**With Traditional BibTeX (4-pass):** Substitute `bibtex document` for `biber document`.

**If compilation fails** (exit code ≠ 0), analyze the log. Common errors and fixes:

| Error pattern | Fix |
|--------------|-----|
| `File 'xxx.sty' not found` | Remove `\usepackage{xxx}` if non-essential; or tell user to install via MiKTeX console |
| `Missing \begin{document}` | Check for stray characters before `\begin{document}` |
| `Undefined control sequence` | Typo in command name — grep the line number, fix spelling |
| `There were undefined references` | Normal — run xelatex again (the 2nd pass resolves this) |
| `LaTeX Error: ...` | Read the specific error, fix the .tex, recompile |
| `! Emergency stop` | Usually missing package or fatal syntax error — fix root cause, retry |

**Self-repair loop:** If compilation fails, read the error, fix the .tex file, and re-run. Do this up to 3 times. If still failing after 3 fixes, report the error to the user and ask for guidance.

Second pass for cross-references:

```bash
xelatex -interaction=nonstopmode document.tex   # 2nd pass
```

### Step L8: Clean Up & Multi-Format

```bash
rm -f *.aux *.log *.out *.toc *.bcf *.bbl *.blg *.run.xml
```
(If not using BibTeX, the `.bcf`/`.bbl`/`.blg`/`.run.xml` files won't exist — the `-f` flag suppresses the error.)

**Keep the .tex file** — it's the source for future incremental edits.

**Multi-format conversion (offer to user):**

| Format | Command | Use case |
|--------|---------|----------|
| PDF | Already generated | Print, share, annotate |
| HTML | `pandoc document.tex -o document.html --standalone --mathjax` | Phone reading, web hosting |
| Markdown | `pandoc document.tex -o document.md` | Import to Obsidian/Notion |
| Anki cards | Extract definitions and Q&A pairs from the .tex into a CSV for Anki import | Spaced repetition |

If the user wants alternative formats, run the pandoc command. First check `where pandoc`. If not installed, offer to install: `choco install pandoc` (Windows) or tell the user.

**Anki card generation:** Extract key definitions and Q&A pairs from the document into `anki_export.csv`:

```csv
Front,Back,Tags
"什么是Tanimoto系数？","衡量两个二进制指纹相似度的指标，T(A,B)=c/(a+b-c)，取值范围[0,1]",化学信息学::分子指纹
"SMILES的全称是什么？","Simplified Molecular Input Line Entry System",化学信息学::化学结构
```

Offer this at the end: "需要导出 Anki 记忆卡片吗？我提取了文中 XX 个关键定义。"

---

## docx-js Pipeline (Alternative)

### Step D1: Install & Generate

```bash
npm install docx   # NOT docx-js
```

Follow patterns in `references/template.js` and `references/docx-cheatsheet.md`.

Key rules:
- A4: `width: 11906, height: 16838`, margins: `1440` DXA
- Tables: dual widths + `ShadingType.CLEAR`
- Lists: `numbering` config, never unicode bullets
- `PageBreak()` in a `Paragraph`
- TOC: `new TableOfContents("目录", { hyperlink: true, headingStyleRange: "1-3" })`
- Headings: `outlineLevel` 0=H1, 1=H2, 2=H3

### Step D2: Convert to PDF

**Windows:**
```vbscript
On Error Resume Next
Dim word, doc
Set word = CreateObject("Word.Application")
word.Visible = False : word.DisplayAlerts = 0
Set doc = word.Documents.Open("C:\path\to\doc.docx", False, True)
doc.ExportAsFixedFormat "C:\path\to\doc.pdf", 17, False
doc.Close False : word.Quit False
```
`cscript //Nologo convert.vbs`

**macOS/Linux:** `soffice --headless --convert-to pdf document.docx`

### Step D3: Report

Report file paths and sizes. For Word: "Open Word, right-click TOC → Update Field."

---

## Bundled Resources

| File | Purpose |
|------|---------|
| `references/templates/lecture.tex` | 课堂笔记 — full paragraphs, detailed structure |
| `references/templates/exam-review.tex` | 考前复习 — compact, exercises, formula boxes |
| `references/templates/cheatsheet.tex` | 速查表 — multi-column, table-dense, minimal prose |
| `references/templates/literature-review.tex` | 文献综述 — abstract, comparative analysis, extensive refs |
| `references/templates/references.bib` | BibTeX/BibLaTeX template with all entry types |
| `references/latex-template.tex` | Generic LaTeX template (original fallback) |
| `references/template.js` | Full docx-js working example |
| `references/docx-cheatsheet.md` | docx-js API quick reference |
