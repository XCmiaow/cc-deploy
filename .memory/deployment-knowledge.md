# Claude Code 一键部署知识库

> 最后更新: 2026-05-05（v2.1 — 修复 deploy.bat 两个 bug）
> 目标：中国大陆 Windows 环境，零 VPN 完成 Claude Code 全功能部署

---

## 架构总览

```
用户电脑 (部署源)                 目标电脑 (Windows)
┌─────────────────┐             ┌────────────────────────┐
│  deploy.bat      │ ──────►    │  Node.js v22 LTS       │
│  deploy.ps1      │  复制      │  + Claude Code v2.1.x  │
│  skills/         │  或        │  + Git Bash 2.54.x     │
│  settings.json   │  USB       │  + 通用 skills          │
│  CLAUDE.md       │  /网络      │  + settings.json       │
└─────────────────┘             │  + .claude.json        │
                                └────────────────────────┘
```

---

## 部署前提

| 条件 | 说明 |
|------|------|
| 系统 | Windows 10/11（建议专业版，Home 版无 RDP/RSSH 服务） |
| 网络 | 能访问国内镜像（npmmirror, tuna, 不需要 VPN） |
| 权限 | 管理员权限（安装 Node.js, Git, OpenSSH 时需要） |
| API Key | DeepSeek 或其他 Anthropic 兼容接口的 API Key |

---

## 核心组件

### 必须安装

| 组件 | 版本 | 用途 | 镜像 |
|------|------|------|------|
| Node.js | v22 LTS | Claude Code 运行环境 | npmmirror.com/mirrors/node |
| Claude Code | latest | CLI 工具 | npm 全局安装 |
| Git for Windows | 2.54+ | 提供 Git Bash（继承 Windows 环境变量） | GitHub Release / 清华镜像 |

### 关键配置

| 配置项 | 位置 | 作用 |
|--------|------|------|
| `hasCompletedOnboarding: true` | `%USERPROFILE%\.claude.json` | **绕过区域检测** |
| `ANTHROPIC_API_KEY` | `settings.json env` | API 认证 |
| `ANTHROPIC_AUTH_TOKEN` | `settings.json env` | Claude Code 登录态（与 API_KEY 相同值） |
| `ANTHROPIC_BASE_URL` | `settings.json env` + setx | API 代理地址 |
| `ANTHROPIC_MODEL` | `settings.json env` + setx | 模型名 |
| `CLAUDE_CODE_GIT_BASH_PATH` | setx | 指定 Git Bash 路径 |

---

## 今天踩过的坑（弯路记录）

### 1. RDP 在 Windows Home 版不可用
- **现象**: 错误 0x204，Home 版没有 RDP 服务端
- **解决**: 改用 HTTP 文件共享 → 最后用 SSH paramiko
- **教训**: 预先检查 Windows 版本，Home 版必须走 SSH 或物理接触

### 2. OpenSSH 安装极慢
- **现象**: `Add-WindowsCapability -Name OpenSSH.Server` 在中国网络下几十分钟
- **解决**: 从 GitHub 下载 Win32-OpenSSH MSI，用 HTTP 文件服务器传过去
- **教训**: 准备离线安装包，或直接在 deploy.bat 中集成 OpenSSH 安装

### 3. 部署脚本编码问题
- **现象**: 批处理文件带 UTF-8 BOM 导致 cmd 报 `'0'` `'cho'` 错误
- **解决**: deploy.bat 全部用纯 ASCII，避免任何中文/非 ASCII 字符
- **教训**: 跨机器部署的 bat 文件保持纯 ASCII

### 4. Node.js MSI 下载 154 字节
- **现象**: `curl` 下载没跟 `-L` 导致拿到重定向页面
- **解决**: `curl -L` 跟随重定向
- **教训**: 下载 URL 时始终加 `-L`

### 5. SSH 公钥权限问题
- **现象**: SSH key 认证失败，`authorized_keys` 权限继承导致 OpenSSH 拒绝
- **解决**: `icacls authorized_keys /inheritance:r /grant SYSTEM:R /grant BUILTIN\Administrators:F`
- **教训**: Windows OpenSSH 对 authorized_keys 权限极其严格，必须清除继承权限

### 6. WSL bash 不继承 Windows 环境变量
- **现象**: `setx` 设的 `ANTHROPIC_*` 变量在 WSL bash 中不可见
- **解决**: 安装 Git for Windows，设 `CLAUDE_CODE_GIT_BASH_PATH` 指向 Git Bash
- **教训**: Claude Code 默认用 WSL bash 但 WSL 不继承 Windows env ——必须装 Git Bash

### 7. Git 下载版本号 404
- **现象**: `v2.47.0.windows.2` URL 返回 404
- **解决**: 查最新版 v2.54.0，用本地下载 + SFTP 传输
- **教训**: 动态获取最新版本号，或维护一个可用版本列表

### 8. Claude Code 区域检测
- **现象**: `Unable to connect to Anthropic services` / `not available in your country`
- **解决**: `%USERPROFILE%\.claude.json` 添加 `"hasCompletedOnboarding": true`
- **教训**: 部署后必须立即配好此项，否则交互模式直接退出

### 9. Not logged in 无法使用
- **现象**: 交互模式提示 `Not logged in · Please run /login`
- **解决**: settings.json env 中添加 `ANTHROPIC_AUTH_TOKEN`（值同 API Key）
- **教训**: 必须同时配 `ANTHROPIC_API_KEY` 和 `ANTHROPIC_AUTH_TOKEN`

### 10. API Key 确认弹窗
- **现象**: 启动时问 "Do you want to use this API key?" 默认 No
- **解决**: 从系统环境变量删除 `ANTHROPIC_API_KEY`（`reg delete`），只保留在 settings.json 中
- **教训**: settings.json 的 env 段足以让 Claude Code 使用 Key，不需要 setx

### 11. `%errorLevel%` 在 cmd 块内不更新
- **现象**: Claude Code 安装成功后脚本仍然报 "install failed" 并退出
- **根因**: cmd 的 `if ()` 块在解析时一次性展开所有 `%变量%`，内部嵌套的 `if %errorLevel% neq 0` 拿的是外层 `where claude` 的结果（非零），即使 `npm install -g` 成功了也进入失败分支
- **解决**: 改用 `!errorLevel!`（延迟扩展）
- **教训**: 在 `setlocal enabledelayedexpansion` 的 bat 文件中，`if ( ... )` 块内的 `%errorLevel%` 必须换成 `!errorLevel!`

### 12. Node.js MSI 安装后 npm 找不到（已修复）
- **现象**: MSI 静默装完 Node.js 后，`npm config set registry` 和 `npm install -g` 静默失败
- **根因**: MSI 更新了系统 PATH，但当前 cmd 进程缓存了旧的 PATH，找不到 npm
- **解决**: `for /f "tokens=2*" %a in ('reg query ... /v Path') do set "PATH=%b;%PATH%"` 刷新 PATH
- **教训**: 任何 MSI/winget 安装后都要刷新 PATH，deploy.ps1 用 `$env:Path = [Environment]::GetEnvironmentVariable(...)` 正确处理了这个

---

## 一次部署完成清单

### 准备阶段（部署源机器）

- [ ] 从 `.claude/skills/` 收集通用技能（排除 cnki/lit/obsidian/zotero 等个性化技能）
- [ ] 检查 bilibili-learn 技能中是否硬编码了 cookie（没有的话 OK）
- [ ] 准备通用 CLAUDE.md（不含猫娘等个性内容）
- [ ] 配置 settings.json 模板（API Key 留空，填入 base_url 和 model）
- [ ] 下载 Git for Windows 安装包（放 deploy 目录备用）
- [ ] 下载 Win32-OpenSSH MSI（放 deploy 目录备用）

### 部署阶段（目标机器）

1. **管理员权限运行** deploy.bat
2. **安装 Node.js**（npmmirror 镜像）
3. **安装 Claude Code**（npm global）
4. **配置 pip 镜像**（清华 tuna）
5. **安装 Python 依赖**（requests 等）
6. **复制 skills** → `%USERPROFILE%\.claude\skills\`
7. **复制 settings.json** → `%USERPROFILE%\.claude\settings.json`
8. **复制 CLAUDE.md** → `%USERPROFILE%\claude-workspace\CLAUDE.md`
9. **安装 Git for Windows**（提供 Git Bash）
10. **设置环境变量**（setx）：
    - `ANTHROPIC_BASE_URL`
    - `ANTHROPIC_MODEL`
    - `CLAUDE_CODE_GIT_BASH_PATH`
11. **配置 `.claude.json`**：写入 `hasCompletedOnboarding: true` 和 `userID`
12. **安装 OpenSSH**（远程维护用，可选）

### 验证清单

- [ ] `claude --version` → 正常输出
- [ ] `echo test | claude --print` → 返回 AI 响应
- [ ] 交互模式 `claude` → 不弹出区域检测错误
- [ ] 能正常发送消息并收到回复
- [ ] Git Bash shell 正确继承环境变量
- [ ] 重新部署时不报 "install failed" 错误（`!errorLevel!` 修复）
- [ ] Node.js 全新安装后 npm 命令能正常执行（PATH 刷新修复）

---

## 环境变量策略

```
系统环境变量 (setx):          settings.json env:
┌────────────────────┐       ┌──────────────────────┐
│ ANTHROPIC_BASE_URL │       │ ANTHROPIC_API_KEY    │
│ ANTHROPIC_MODEL    │       │ ANTHROPIC_AUTH_TOKEN │
│ (不含 API_KEY)      │       │ ANTHROPIC_BASE_URL   │
│                    │       │ ANTHROPIC_MODEL      │
│ CLI工具/其他进程可用 │       └──────────────────────┘
└────────────────────┘            ↑ Claude Code 从这读
                                  ↑ 不触发"Use this key?"弹窗
```

核心原则：**API Key 只放 settings.json，不放系统环境变量**。

---

## 技能部署策略

| 技能 | 是否部署 | 备注 |
|------|----------|------|
| `bilibili-learn` | ✅ | cookie 由用户自行配置（`setup-bilibili-cookie.bat`） |
| `study-notes` | ✅ | 模板通用，无个性内容 |
| `docx` / `pptx` / `xlsx` | ✅ | 通用办公技能 |
| `pdf` | ✅ | 通用技能 |
| `graphviz` / `vega` / `canvas` / `mindmap` | ✅ | 图表技能 |
| `cnki*` / `lit-*` | ❌ | 文献检索，个性化场景 |
| `obsidian` / `zotero` | ❌ | 本地知识库，个性化场景 |

---

## 参考命令

```powershell
# npm 镜像
npm config set registry https://registry.npmmirror.com

# pip 镜像
pip config set global.index-url https://pypi.tuna.tsinghua.edu.cn/simple

# OpenSSH authorized_keys 权限
icacls authorized_keys /inheritance:r /grant SYSTEM:R /grant BUILTIN\Administrators:F

# 删除系统环境变量
reg delete HKCU\Environment /v ANTHROPIC_API_KEY /f

# 设置 Git Bash
setx CLAUDE_CODE_GIT_BASH_PATH "C:\Program Files\Git\bin\bash.exe"
```
