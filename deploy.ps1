# Claude Code Windows 一键部署脚本 (PowerShell)
# v2 - All fixes incorporated (2026-05-05)
# 全部走国内镜像，无需梯子
# 以管理员身份运行

$ErrorActionPreference = "Stop"

$GIT_VER = "2.54.0"
$GIT_EXE = "Git-$GIT_VER-64-bit.exe"
$NODE_VER = "v22.14.0"
$API_BASE_URL = "https://api.deepseek.com/anthropic"
$API_MODEL = "deepseek-v4-flash"
$NODE_URL = "https://npmmirror.com/mirrors/node/$NODE_VER/node-$NODE_VER-x64.msi"
$NODE_MIRROR = "https://cdn.npmmirror.com/binaries/node/$NODE_VER/node-$NODE_VER-x64.msi"
$GIT_URL = "https://github.com/git-for-windows/git/releases/download/v${GIT_VER}.windows.1/$GIT_EXE"
$GIT_MIRROR = "https://mirrors.tuna.tsinghua.edu.cn/github-release/git-for-windows/git/v${GIT_VER}.windows.1/$GIT_EXE"

function Log-OK { Write-Host "[OK] $($args -join ' ')" -ForegroundColor Green }
function Log-Do { Write-Host "[..] $($args -join ' ')" -ForegroundColor Yellow }
function Log-Fail { Write-Host "[!!] $($args -join ' ')" -ForegroundColor Red }

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Claude Code Windows One-Click Deploy v2" -ForegroundColor Cyan
Write-Host "  全部走国内镜像，无需梯子" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check admin
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Log-Fail "需要管理员权限，请右键以管理员身份运行"
    Read-Host "按回车退出"
    exit 1
}

# ---- Step 1: Node.js ----
Log-Do "[1/6] 检查 Node.js ..."
try {
    $nodeVer = node -v
    Log-OK "Node.js $nodeVer"
    npm config set registry https://registry.npmmirror.com 2>$null
} catch {
    # Try winget first (faster, native Windows)
    Log-Do "尝试 winget 安装 Node.js ..."
    $wingetResult = winget install OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements 2>&1
    $nodeOk = $LASTEXITCODE -eq 0
    if (-not $nodeOk) {
        Log-Do "winget 不可用，下载 Node.js $NODE_VER（NPMMirror 镜像）..."
        $installer = "$env:TEMP\node-install.msi"
        try {
            Invoke-WebRequest -Uri $NODE_URL -OutFile $installer -UseBasicParsing
        } catch {
            Log-Do "NPMMirror 下载失败，尝试备用镜像 ..."
            Invoke-WebRequest -Uri $NODE_MIRROR -OutFile $installer -UseBasicParsing
        }
        if (-not (Test-Path $installer)) {
            Log-Fail "下载失败，请手动安装: https://nodejs.org"
            Read-Host "按回车退出"
            exit 1
        }
        Log-Do "安装 Node.js（静默）..."
        Start-Process msiexec.exe -Wait -ArgumentList "/i `"$installer`" /qn"
    }
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
    npm config set registry https://registry.npmmirror.com
    Log-OK "Node.js 安装完成"
}

# ---- Step 2: Claude Code ----
Log-Do "[2/6] 安装 Claude Code ..."
try {
    $ccVer = claude --version 2>$null
    Log-OK "Claude Code $ccVer"
} catch {
    npm install -g @anthropic-ai/claude-code
    if ($LASTEXITCODE -ne 0) {
        Log-Fail "安装失败"
        Read-Host "按回车退出"
        exit 1
    }
    Log-OK "Claude Code 安装完成"
}

# ---- Step 3: Configure Claude Code ----
Log-Do "[3/6] 配置 Claude Code ..."

# .claude 目录
$claudeDir = "$env:USERPROFILE\.claude"
if (-not (Test-Path $claudeDir)) { New-Item -ItemType Directory -Path $claudeDir -Force | Out-Null }

# settings.json
$settingsSrc = Join-Path $PSScriptRoot "settings.json"
if (Test-Path $settingsSrc) {
    Copy-Item $settingsSrc "$claudeDir\settings.json" -Force
    Log-OK "settings.json 已部署"
}

# .claude.json - 绕过区域检测
$claudeJsonPath = "$env:USERPROFILE\.claude.json"
$claudeJson = @{}
if (Test-Path $claudeJsonPath) {
    try { $claudeJson = Get-Content $claudeJsonPath -Raw | ConvertFrom-Json -AsHashtable } catch {}
}
$claudeJson["hasCompletedOnboarding"] = $true
if (-not $claudeJson.ContainsKey("userID")) {
    $claudeJson["userID"] = "deploy-$(Get-Random)"
}
$claudeJson | ConvertTo-Json | Set-Content $claudeJsonPath
Log-OK ".claude.json 已配置（绕过区域检测）"

# 自定义 skills
$skillsSrc = Join-Path $PSScriptRoot "skills"
if (Test-Path $skillsSrc) {
    $skillsDst = "$claudeDir\skills"
    if (-not (Test-Path $skillsDst)) { New-Item -ItemType Directory -Path $skillsDst -Force | Out-Null }
    Copy-Item "$skillsSrc\*" $skillsDst -Recurse -Force
    Log-OK "Skills 已部署"
}

# pip 镜像 + 依赖
Log-Do "配置 pip 镜像 ..."
try { pip config set global.index-url https://pypi.tuna.tsinghua.edu.cn/simple 2>$null } catch {}
pip install requests -q 2>$null

# 工作区
$workspace = "$env:USERPROFILE\claude-workspace"
if (-not (Test-Path $workspace)) { New-Item -ItemType Directory -Path $workspace -Force | Out-Null }
$claudeMdSrc = Join-Path $PSScriptRoot "CLAUDE.md"
if (Test-Path $claudeMdSrc) {
    Copy-Item $claudeMdSrc "$workspace\CLAUDE.md" -Force
    Log-OK "CLAUDE.md 已部署"
}

# ---- Step 4: Git for Windows ----
Log-Do "[4/6] 检查 Git for Windows ..."
try {
    $gitVer = git --version
    Log-OK "$gitVer"
} catch {
    # Try winget first
    Log-Do "尝试 winget 安装 Git ..."
    $wingetResult = winget install Git.Git --accept-source-agreements --accept-package-agreements 2>&1
    $gitOk = $LASTEXITCODE -eq 0
    if (-not $gitOk) {
        Log-Do "winget 不可用，下载 Git $GIT_VER ..."
        $gitInstaller = "$env:TEMP\$GIT_EXE"
        try {
            Invoke-WebRequest -Uri $GIT_URL -OutFile $gitInstaller -UseBasicParsing
        } catch {
            Log-Do "GitHub 下载失败，尝试清华镜像 ..."
            Invoke-WebRequest -Uri $GIT_MIRROR -OutFile $gitInstaller -UseBasicParsing
        }
        if (-not (Test-Path $gitInstaller)) {
            Log-Fail "Git 下载失败，请手动安装: https://git-scm.com/download/win"
            Read-Host "按回车退出"
            exit 1
        }
        Log-Do "安装 Git $GIT_VER（静默）..."
        Start-Process $gitInstaller -Wait -ArgumentList "/VERYSILENT /NORESTART /SUPPRESSMSGBOXES"
    }
    # 刷新 PATH
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
    Log-OK "Git for Windows 安装完成"
}

# ---- Step 5: Environment variables ----
Log-Do "[5/6] 设置环境变量 ..."

# 系统环境变量：仅设置 BASE_URL 和 MODEL（API_KEY 不放系统环境，避免启动弹窗）
[Environment]::SetEnvironmentVariable("ANTHROPIC_BASE_URL", $API_BASE_URL, "User")
[Environment]::SetEnvironmentVariable("ANTHROPIC_MODEL", $API_MODEL, "User")

# 关键：指定 Git Bash 路径，Claude Code 用它替代 WSL bash
$gitBash = "C:\Program Files\Git\bin\bash.exe"
if (Test-Path $gitBash) {
    [Environment]::SetEnvironmentVariable("CLAUDE_CODE_GIT_BASH_PATH", $gitBash, "User")
    Log-OK "CLAUDE_CODE_GIT_BASH_PATH = $gitBash"
} else {
    Log-Fail "Git Bash not found at $gitBash"
}

Log-OK "环境变量设置完成（API_KEY 仅保留在 settings.json 中）"

# ---- Step 6: Verify ----
Log-Do "[6/6] 验证安装 ..."
try {
    $ver = claude --version 2>$null
    Log-OK "$ver 安装成功"
} catch {
    Log-Fail "验证失败"
    Read-Host "按回车退出"
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  部署完成！" -ForegroundColor Green
Write-Host ""
Write-Host "  首次使用前："
Write-Host "  运行 switch-provider.ps1 选择 API 提供商并填入 Key："
Write-Host "     PowerShell: scripts\switch-provider.ps1"
Write-Host "     或双击:     scripts\switch-provider.bat"
Write-Host ""
Write-Host "  然后关闭此窗口，重新打开终端执行："
Write-Host "     cd ~/claude-workspace"
Write-Host "     claude"
Write-Host ""
Write-Host "  支持切换的 API 提供商："
Write-Host "  1. DeepSeek (deepseek-v4-flash)    4. SiliconFlow (Qwen2.5-Coder)"
Write-Host "  2. Zhipu GLM (glm-4.7)            5. Moonshot/Kimi (kimi-k2)"
Write-Host "  3. MiniMax (MiniMax-M2.7)          6. Volcengine Coding"
Write-Host ""
Write-Host "  默认使用 DeepSeek（settings.json 已配置好 Base URL）"
Write-Host ""
Write-Host "  [其他功能]"
Write-Host "  B站配置: 双击 scripts\setup-bilibili-cookie.bat"
Write-Host "  技能更新: python scripts\prepare-deploy-package.py"
Write-Host ""
Write-Host "  [排错]"
Write-Host "  区域限制  -> .claude.json 有 hasCompletedOnboarding: true"
Write-Host "  未登录    -> settings.json 有 ANTHROPIC_AUTH_TOKEN"
Write-Host "  API 异常  -> 检查 ANTHROPIC_BASE_URL 是否能联通"
Write-Host "============================================" -ForegroundColor Cyan

$startNow = Read-Host "是否现在启动 Claude Code？(Y/N)"
if ($startNow -eq "Y" -or $startNow -eq "y") {
    Start-Process powershell -ArgumentList "-NoExit cd '$workspace'; claude"
}

Read-Host "按回车退出"
