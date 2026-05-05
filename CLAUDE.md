# Claude Code 通用工作区

_适用于文档处理、编程、数据分析、学习辅助等通用场景。_

## 可用能力

- **文档处理**: docx (Word)、pptx (PPT)、xlsx (Excel)、pdf (PDF)
- **学习笔记**: study-notes 技能（LaTeX 公式/Markdown/代码）
- **B站学习**: bilibili-learn 技能（需自行配置 B站 cookie）
- **绘图图表**: graphviz、vega、canvas、mindmap
- **编程开发**: 代码编写、调试、重构、测试
- **联网搜索**: 联网搜索与网页抓取
- **设计辅助**: 前端设计、UI/UX、图表、信息卡片

## 使用提示

1. 需要联网搜索时：直接提问即可
2. 需要文档生成时：说"帮我写一个 Word 文档/PPT/Excel"
3. 需要学习笔记时：说"帮我整理 XXX 的学习笔记"
4. 需要 B站学习时：发 B站视频链接（首次需配置 cookie）
5. 需要绘图时：说"画一个流程图/架构图/思维导图"

## 首次使用

1. 编辑 `%USERPROFILE%\.claude\settings.json`，将 `${API_KEY}` 替换为你的 API Key
2. 关闭终端重新打开，运行 `claude`
3. 如需 B站功能，双击运行 `scripts/setup-bilibili-cookie.bat`

<!-- MEMORY:START -->
# cc-deploy

_Last updated: 2026-05-05 | 0 active memories, 0 total_

_For deeper context, use memory_search, memory_related, or memory_ask tools._
<!-- MEMORY:END -->
