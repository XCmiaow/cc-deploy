# docx-js Quick Reference

## Setup & Imports

```javascript
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, LevelFormat,
  TableOfContents, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak
} = require("docx");
```

Run `npm install docx` in the target directory first.

## Document Assembly

```javascript
const doc = new Document({
  styles: { ... },
  numbering: { config: [...] },
  sections: [{ properties: {...}, headers: {...}, footers: {...}, children: [...] }],
});
Packer.toBuffer(doc).then(buffer => fs.writeFileSync("output.docx", buffer));
```

## Page Size (A4)

```javascript
page: {
  size: { width: 11906, height: 16838 },  // A4 in DXA
  margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }, // 1 inch
}
```

## Styles (Override Built-in Headings)

```javascript
styles: {
  default: { document: { run: { font: "Microsoft YaHei", size: 20, color: "333333" } } },
  paragraphStyles: [
    {
      id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 32, bold: true, font: "Microsoft YaHei", color: "1F4E79" },
      paragraph: { spacing: { before: 360, after: 240 }, outlineLevel: 0 },  // outlineLevel REQUIRED for TOC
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
}
```

## Headings

```javascript
new Paragraph({
  heading: HeadingLevel.HEADING_1,
  children: [new TextRun({ text: "Chapter Title", font: "Microsoft YaHei" })],
})
```

## Paragraphs

```javascript
// Simple paragraph
new Paragraph({
  spacing: { after: 120 },
  alignment: AlignmentType.JUSTIFIED,
  children: [new TextRun({ text: "Text here", font: "Microsoft YaHei", size: 20 })],
})

// Mixed formatting within paragraph
new Paragraph({
  children: [
    new TextRun({ text: "Bold part", bold: true }),
    new TextRun({ text: "Normal part" }),
  ],
})
```

## Tables

```javascript
const thinBorder = { style: BorderStyle.SINGLE, size: 1, color: "BBBBBB" };
const cellBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

// Header cell (colored background)
function headerCell(text, width) {
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    shading: { fill: "1F4E79", type: ShadingType.CLEAR },  // CLEAR, NOT SOLID!
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, bold: true, color: "FFFFFF", font: "Microsoft YaHei", size: 20 })]
    })]
  });
}

// Data cell
function dataCell(text, width) {
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, font: "Microsoft YaHei", size: 20 })]
    })]
  });
}

// Table usage
new Table({
  width: { size: 9360, type: WidthType.DXA },  // Sum of columnWidths
  columnWidths: [3120, 3120, 3120],             // Must sum to table width
  rows: [
    new TableRow({ children: [headerCell("Col1", 3120), headerCell("Col2", 3120), headerCell("Col3", 3120)] }),
    new TableRow({ children: [dataCell("A", 3120), dataCell("B", 3120), dataCell("C", 3120)] }),
  ],
})
```

**Table width formula:** Full page width = 11906 - 2×1440 (margins) = 9026 DXA.

## Lists (Bullets & Numbered)

```javascript
// Define in Document config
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
}

// Usage
new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  children: [new TextRun({ text: "Bullet item", font: "Microsoft YaHei", size: 20 })],
})

new Paragraph({
  numbering: { reference: "numbers", level: 0 },
  children: [new TextRun({ text: "First step", font: "Microsoft YaHei", size: 20 })],
})
```

**Important:** Never use unicode bullet character `•` directly in a TextRun. Use numbering config with LevelFormat.BULLET.

## Formulas

```javascript
new Paragraph({
  spacing: { before: 120, after: 120 },
  alignment: AlignmentType.CENTER,
  children: [
    new TextRun({ text: "Q = K · A · Δt_m", font: "Cambria Math", size: 22, italics: true }),
    new TextRun({ text: "    (2-8)", font: "Microsoft YaHei", size: 20 }),
  ],
})
```

## Table of Contents

```javascript
new TableOfContents("目录", { hyperlink: true, headingStyleRange: "1-3" })
```

## Headers & Footers

```javascript
headers: {
  default: new Header({
    children: [new Paragraph({
      alignment: AlignmentType.RIGHT,
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "1F4E79", space: 4 } },
      children: [new TextRun({ text: "Document Title", font: "Microsoft YaHei", size: 16, color: "666666", italics: true })],
    })],
  }),
},
footers: {
  default: new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC", space: 4 } },
      children: [
        new TextRun({ text: "— ", font: "Arial", size: 16, color: "666666" }),
        new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 16, color: "666666" }),
        new TextRun({ text: " —", font: "Arial", size: 16, color: "666666" }),
      ],
    })],
  }),
},
```

## Page Breaks

```javascript
// Page break must be inside a Paragraph
new Paragraph({ children: [new PageBreak()] })

// Or use pageBreakBefore
new Paragraph({ pageBreakBefore: true, children: [new TextRun("New page")] })
```

## Common Pitfalls

- `\n` in TextRun doesn't work — use separate Paragraph elements
- Table width must equal sum of columnWidths in DXA
- Each TableCell must have `width` matching the columnWidth
- Use `ShadingType.CLEAR` not SOLID for table cell shading
- TOC requires `outlineLevel` in paragraph styles (0=H1, 1=H2, 2=H3)
- `PageBreak` must be inside a Paragraph, never standalone
- `npm install docx` — the package is "docx", not "docx-js"
