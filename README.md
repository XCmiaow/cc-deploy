# Claude Code 一键部署包 v2 — Windows 通用场景

全程国内镜像，无需梯子。**一次性完成部署，零手动配置。**

## 包含能力

| 功能 | 说明 |
|------|------|
| Word/PPT/Excel/PDF | 办公文档全系列生成 |
| B站学习 | 抓取字幕/评论，结构化笔记 |
| 学习笔记 | LaTeX/docx 双模式 |
| 编程开发 | 代码编写、调试、重构、测试 |
| 图表绘制 | graphviz/vega/canvas/mindmap |
| 联网搜索 | 实时信息检索 |
| 设计辅助 | 前端设计、UI/UX、信息卡片 |

## 部署

**方式一：** 右键 `deploy.ps1` → **以管理员身份运行 PowerShell**
**方式二：** 右键 `deploy.bat` → **以管理员身份运行**

### 自动完成

| 步骤 | 内容 | 镜像源 |
|------|------|--------|
| 1 | Node.js v22 LTS 安装 | npmmirror.com |
| 2 | Claude Code 安装 | npm registry |
| 3 | settings.json / skills / CLAUDE.md 部署 | — |
| 4 | Git for Windows 安装（Git Bash） | GitHub / 清华镜像 |
| 5 | 环境变量配置（BASE_URL / MODEL / GIT_BASH_PATH） | — |
| 6 | pip 镜像 / Python 依赖 | tuna.tsinghua.edu.cn |

### 部署后

1. 编辑 `%USERPROFILE%\.claude\settings.json`，将 `${API_KEY}` 替换为真实 API Key
2. 关闭 cmd 重新打开
3. `cd %USERPROFILE%\claude-workspace`
4. `claude`

### 关键说明

- **区域限制**: 脚本已自动配置 `.claude.json` 的 `hasCompletedOnboarding: true`，绕过区域检测
- **API 代理**: 默认 DeepSeek 中转（`api.deepseek.com/anthropic`）
- **Git Bash**: 自动安装并配置为 Claude Code shell（解决 WSL 不继承 env 的问题）
- **免弹窗**: API Key 仅放 settings.json，不放系统环境变量

## B站功能

双击 `scripts\setup-bilibili-cookie.bat` → 按提示配置 B站登录态。

## 维护者

### 更新部署包

```bash
# 从本机收集 skills 并去个性化
python scripts/prepare-deploy-package.py
```

### 部署知识库

见 `.memory/deployment-knowledge.md` — 记录了所有踩坑和解决方案，方便下次一次性完成。

## 验证

参考 `verification/test-workflow.md` 逐项测试。
