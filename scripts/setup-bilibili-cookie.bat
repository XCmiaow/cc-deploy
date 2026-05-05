@echo off
chcp 65001 >nul
title B站 Cookie 中转服务

echo ============================================
echo   B站 Cookie 中转服务
echo ============================================
echo.
echo 在浏览器登录 B站后，把 Cookie 传给 Claude Code。
echo.
echo 使用方法：
echo   Step 1: 用 Edge/Chrome 打开 bilibili.com 并登录
echo   Step 2: F12 → 控制台 → 粘贴下面代码回车：
echo.
echo   fetch('http://127.0.0.1:34567/update',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cookie:document.cookie})})
echo.
echo ============================================
echo.

:: 检查 Node.js
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo [!!] 未安装 Node.js，请先运行 deploy.bat
    pause
    exit /b 1
)

:: 启动中转服务
set SCRIPT_DIR=%~dp0
start /B /MIN "" node "%SCRIPT_DIR%bilibili-cookie-server.js"
timeout /t 2 /nobreak >nul

:: 检查服务状态
node -e "http.get('http://127.0.0.1:34567/status',r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>{try{let j=JSON.parse(d);console.log(j.running?'[OK] 服务已启动':'[!!] 异常')}catch(e){console.log('[OK] 服务已启动')}})}).on('error',()=>console.log('[!!] 启动失败'))" 2>nul

echo.
echo 服务已在后台运行，关闭此窗口不影响。
echo 停止方法：任务管理器结束 node.exe
echo.
pause
