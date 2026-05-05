# Claude Code 基本工作流验证

部署完成后，执行以下步骤确认所有功能正常。

## 1. 基础对话

```bash
cd ~/claude-workspace
claude
```

看到交互界面后输入：
```
你好，请用一句话介绍你自己
```

预期：回复正常，无报错。

## 2. 文件编辑能力

在 Claude Code 中继续：
```
在当前目录创建一个 hello.txt，内容为 "Hello Claude Code!"
然后读取它。
```

预期：文件创建成功并可读取。

## 3. 代码编写

```
用 Python 写一个斐波那契数列函数，保存到 fib.py
```

预期：代码正确生成，可运行。

## 4. Word 文档生成

```
帮我生成一个简单的 Word 文档，标题为"测试文档"，内容为"这是一段测试文字。"
保存为 test.docx
```

预期：test.docx 生成成功，双击可用 Word 打开。

## 5. PPT 生成

```
帮我做一个 3 页的 PPT，主题是"自我介绍"
第1页：标题页
第2页：个人简介
第3页：兴趣爱好
保存为 intro.pptx
```

预期：intro.pptx 生成成功。

## 6. Excel 生成

```
帮我生成一个 Excel 表格，包含：
- 表头：姓名、年龄、城市
- 3 行示例数据
保存为 test.xlsx
```

预期：test.xlsx 生成成功。

## 7. PDF 处理

```
帮我生成一个 PDF 文件，内容为"Hello PDF World!"
保存为 test.pdf
```

预期：test.pdf 生成成功。

## 8. 联网搜索

```
搜索今天的人工智能新闻
```

预期：返回搜索结果。

## 9. B站学习（需要先配置 Cookie）

```
https://www.bilibili.com/video/BV1DgdhBGEq2
帮我总结这个视频的内容
```

预期：返回视频信息/字幕分析。

## 10. 学习笔记（LaTeX 模式需要安装 MiKTeX）

```
帮我整理 Python 列表推导式的学习笔记，docx 模式
```

预期：生成格式化的学习笔记文档。
