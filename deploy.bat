@echo off
setlocal enabledelayedexpansion
title Claude Code Deploy Tool v2

:: ============================================
:: Claude Code - One Click Deploy (China mirrors)
:: v2 - All fixes incorporated (2026-05-05)
:: ============================================

:: Check admin
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [!!] Please run as Administrator
    pause
    exit /b 1
)

:: Config
set GIT_VER=2.54.0
set "GIT_EXE=Git-%GIT_VER%-64-bit.exe"
set "GIT_URL=https://github.com/git-for-windows/git/releases/download/v%GIT_VER%.windows.1/%GIT_EXE%"
set "GIT_MIRROR=https://mirrors.tuna.tsinghua.edu.cn/github-release/git-for-windows/git/v%GIT_VER%.windows.1/%GIT_EXE%"
set "NODE_VER=v22.14.0"
set "NODE_URL=https://npmmirror.com/mirrors/node/%NODE_VER%/node-%NODE_VER%-x64.msi"
set "NODE_MIRROR=https://cdn.npmmirror.com/binaries/node/%NODE_VER%/node-%NODE_VER%-x64.msi"
set "NPM_REGISTRY=https://registry.npmmirror.com"
set "PYPI_MIRROR=https://pypi.tuna.tsinghua.edu.cn/simple"
set "API_BASE_URL=https://api.deepseek.com/anthropic"
set "API_MODEL=deepseek-v4-flash"

echo ============================================
echo   Claude Code - One Click Deploy v2
echo   (All China mirrors, zero VPN)
echo ============================================
echo.

:: Step 1: Node.js
echo [1/6] Checking Node.js ...
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo [..] Trying winget install (fastest)...
    winget install OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements >nul 2>&1
    if !errorLevel! neq 0 (
        echo [..] winget unavailable, downloading Node.js %NODE_VER% ...
        curl -L -o "%TEMP%\node-install.msi" "%NODE_URL%"
        if !errorLevel! neq 0 (
            echo [..] NPMMirror failed, trying CDN mirror ...
            curl -L -o "%TEMP%\node-install.msi" "%NODE_MIRROR%"
        )
        if not exist "%TEMP%\node-install.msi" (
            echo [!!] Node.js download failed
            pause
            exit /b 1
        )
        echo [..] Installing Node.js (silent) ...
        msiexec /i "%TEMP%\node-install.msi" /qn
        :: Refresh PATH so npm is available in this session
        for /f "tokens=2*" %%a in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v Path 2^>nul') do set "PATH=%%b;%PATH%"
    )
    call npm config set registry %NPM_REGISTRY%
    echo [OK] Node.js installed, npm mirror configured
) else (
    for /f "tokens=*" %%i in ('node -v') do echo [OK] Node.js %%i
    call npm config set registry %NPM_REGISTRY% >nul 2>&1
)

:: Step 2: Claude Code
echo [2/6] Installing Claude Code ...
where claude >nul 2>&1
if %errorLevel% neq 0 (
    call npm install -g @anthropic-ai/claude-code
    if !errorLevel! neq 0 (
        echo [!!] Claude Code install failed
        pause
        exit /b 1
    )
    echo [OK] Claude Code installed
) else (
    for /f "tokens=*" %%i in ('claude --version 2^>nul') do echo [OK] Claude Code %%i
)

:: Step 3: Configure Claude Code
echo [3/6] Configuring Claude Code ...

:: .claude dir
if not exist "%USERPROFILE%\.claude" mkdir "%USERPROFILE%\.claude"

:: settings.json (from deploy package)
if exist "%~dp0settings.json" copy /Y "%~dp0settings.json" "%USERPROFILE%\.claude\settings.json" >nul
echo [OK] settings.json deployed

:: .claude.json - CRITICAL: bypass region check
if not exist "%USERPROFILE%\.claude.json" (
    echo {"hasCompletedOnboarding": true, "userID": "deploy-%RANDOM%"} > "%USERPROFILE%\.claude.json"
) else (
    :: Add hasCompletedOnboarding if not present (using find to check)
    find "hasCompletedOnboarding" "%USERPROFILE%\.claude.json" >nul 2>&1
    if !errorLevel! neq 0 (
        for /f "tokens=*" %%a in ('type "%USERPROFILE%\.claude.json"') do set CLAUDE_JSON=%%a
        set "CLAUDE_JSON=!CLAUDE_JSON:~0,-1!, \"hasCompletedOnboarding\": true}"
        echo !CLAUDE_JSON! > "%USERPROFILE%\.claude.json"
    )
)
echo [OK] .claude.json configured (region check bypassed)

:: Copy skills
if exist "%~dp0skills" (
    if not exist "%USERPROFILE%\.claude\skills" mkdir "%USERPROFILE%\.claude\skills"
    xcopy /E /I /Y "%~dp0skills\*" "%USERPROFILE%\.claude\skills\" >nul
    echo [OK] Skills deployed
)

:: pip mirror
echo [..] Configuring Python mirrors ...
pip config set global.index-url %PYPI_MIRROR% >nul 2>&1
if %errorLevel% neq 0 ( python -m pip config set global.index-url %PYPI_MIRROR% >nul 2>&1 )
pip install requests -q >nul 2>&1 || python -m pip install requests -q >nul 2>&1

:: Workspace
if not exist "%USERPROFILE%\claude-workspace" mkdir "%USERPROFILE%\claude-workspace"
if exist "%~dp0CLAUDE.md" copy /Y "%~dp0CLAUDE.md" "%USERPROFILE%\claude-workspace\CLAUDE.md" >nul
echo [OK] Workspace CLAUDE.md deployed

:: Step 4: Install Git for Windows (IMPORTANT: WSL bash doesn't inherit env vars)
echo [4/6] Checking Git for Windows ...
where git >nul 2>&1
if %errorLevel% neq 0 (
    echo [..] Trying winget install (fastest)...
    winget install Git.Git --accept-source-agreements --accept-package-agreements >nul 2>&1
    where git >nul 2>&1
    if !errorLevel! neq 0 (
        echo [..] winget unavailable, downloading Git %GIT_VER% ...
        curl -L -o "%TEMP%\%GIT_EXE%" "%GIT_URL%"
        if !errorLevel! neq 0 (
            echo [..] GitHub download failed, trying Tsinghua mirror ...
            curl -L -o "%TEMP%\%GIT_EXE%" "%GIT_MIRROR%"
        )
        if not exist "%TEMP%\%GIT_EXE%" (
            echo [!!] Git download failed
            echo [!!] Install Git manually: https://git-scm.com/download/win
            pause
            exit /b 1
        )
        echo [..] Installing Git (silent) ...
        "%TEMP%\%GIT_EXE%" /VERYSILENT /NORESTART /SUPPRESSMSGBOXES
    )
    echo [OK] Git for Windows installed
) else (
    for /f "tokens=*" %%i in ('git --version') do echo [OK] %%i
)

:: Step 5: Environment variables
echo [5/6] Setting environment variables ...

:: Set API_BASE_URL and MODEL as system vars (helpful for other tools)
setx ANTHROPIC_BASE_URL "%API_BASE_URL%" >nul
setx ANTHROPIC_MODEL "%API_MODEL%" >nul

:: CRITICAL: Set Git Bash path so Claude Code uses it instead of WSL
setx CLAUDE_CODE_GIT_BASH_PATH "C:\Program Files\Git\bin\bash.exe" >nul

:: IMPORTANT: Do NOT set ANTHROPIC_API_KEY as system env var!
:: Keeping it only in settings.json avoids the "Use this API key?" startup prompt.
echo [OK] Environment vars set (API_KEY kept in settings.json only)

:: Step 6: Verify
echo [6/6] Verifying installation ...
claude --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [!!] Verify failed
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('claude --version 2^>nul') do echo [OK] %%i ready

echo.
echo ============================================
echo   Deploy Complete!
echo.
echo   Before first run:
echo   1. Open settings.json and replace ${API_KEY} with your real key:
echo      notepad "%USERPROFILE%\.claude\settings.json"
echo.
echo   2. Close this cmd, reopen a new one, then:
echo      cd %%USERPROFILE%%\claude-workspace
echo      claude
echo.
echo   If using DeepSeek relay, the API proxy is already configured.
echo   For other providers, edit ANTHROPIC_BASE_URL in:
echo      %%USERPROFILE%%\.claude\settings.json
echo.
echo   [B站 Cookie]
echo   双击 scripts\setup-bilibili-cookie.bat 配置B站登录态
echo.
echo   Troubleshooting:
echo   - Region block? -> Check .claude.json has "hasCompletedOnboarding": true
echo   - Not logged in? -> Check settings.json has ANTHROPIC_AUTH_TOKEN
echo   - API not working? -> Check ANTHROPIC_BASE_URL is reachable
echo ============================================
echo.

set /p START_NOW=Launch Claude Code now? (Y/N):
if /I "!START_NOW!"=="Y" (
    start cmd /k "cd /d %USERPROFILE%\claude-workspace && claude"
)

pause
endlocal
