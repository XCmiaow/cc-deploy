@echo off
chcp 65001 >nul
echo [..] 配置 pip 国内镜像（清华）...
pip config set global.index-url https://pypi.tuna.tsinghua.edu.cn/simple >nul 2>&1
if %errorLevel% neq 0 (
    python -m pip config set global.index-url https://pypi.tuna.tsinghua.edu.cn/simple >nul 2>&1
)
echo [..] 安装 B站学习脚本依赖（国内镜像）...
pip install -r "%~dp0requirements.txt" >nul 2>&1
if %errorLevel% neq 0 (
    python -m pip install -r "%~dp0requirements.txt" >nul 2>&1
    if %errorLevel% neq 0 (
        echo [!!] 安装失败，请手动执行: pip install requests
        pause
        exit /b 1
    )
)
echo [OK] Python 依赖已安装
pause
