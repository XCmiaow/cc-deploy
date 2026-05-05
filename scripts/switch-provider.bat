@echo off
setlocal enabledelayedexpansion
title Claude Code - Switch API Provider

set "SETTINGS=%USERPROFILE%\.claude\settings.json"
if not exist "%SETTINGS%" (
    echo [!!] settings.json not found
    pause
    exit /b 1
)

:menu
cls
echo ============================================
echo   Claude Code - API Provider Switcher
echo ============================================
echo.
echo   Select API provider:
echo.
echo    1. DeepSeek          (deepseek-v4-flash)
echo    2. Zhipu GLM         (glm-4.7)
echo    3. MiniMax           (MiniMax-M2.7)
echo    4. SiliconFlow       (Qwen2.5-Coder-32B)
echo    5. Moonshot/Kimi     (kimi-k2-turbo-preview)
echo    6. Volcengine Coding (minimax-latest)
echo    7. Custom (manual)
echo.
echo    0. Exit
echo.
set /p CHOICE="Enter number (0-7): "
if "%CHOICE%"=="" goto menu
if "%CHOICE%"=="0" exit /b 0

set "PROVIDER="
if "%CHOICE%"=="1" set "PROVIDER=DeepSeek" & set "BASE_URL=https://api.deepseek.com/anthropic" & set "MODEL=deepseek-v4-flash"
if "%CHOICE%"=="2" set "PROVIDER=Zhipu GLM" & set "BASE_URL=https://open.bigmodel.cn/api/anthropic" & set "MODEL=glm-4.7"
if "%CHOICE%"=="3" set "PROVIDER=MiniMax" & set "BASE_URL=https://api.minimax.io/anthropic" & set "MODEL=MiniMax-M2.7"
if "%CHOICE%"=="4" set "PROVIDER=SiliconFlow" & set "BASE_URL=https://api.siliconflow.cn" & set "MODEL=Qwen2.5-Coder-32B"
if "%CHOICE%"=="5" set "PROVIDER=Moonshot/Kimi" & set "BASE_URL=https://api.moonshot.cn/anthropic" & set "MODEL=kimi-k2-turbo-preview"
if "%CHOICE%"=="6" set "PROVIDER=Volcengine" & set "BASE_URL=https://ark.cn-beijing.volces.com/api/coding" & set "MODEL=minimax-latest"
if "%CHOICE%"=="7" goto custom
if "!PROVIDER!"=="" goto menu
goto keyinput

:custom
cls
echo ============================================
echo   Custom Provider
echo ============================================
set /p "BASE_URL=Enter ANTHROPIC_BASE_URL: "
if "!BASE_URL!"=="" goto custom
set /p "MODEL=Enter model name: "
if "!MODEL!"=="" set "MODEL=claude-sonnet-4-20250514"
set "PROVIDER=Custom"

:keyinput
cls
echo ============================================
echo   Provider: %PROVIDER%
echo ============================================
echo   Base URL: %BASE_URL%
echo   Model:    %MODEL%
echo.
echo   Enter your API Key:
set /p "API_KEY=API Key: "
if "!API_KEY!"=="" goto keyinput

:: Write settings.json via Python (best cross-platform json tool)
python -c "
import json
c = {
    'theme': 'dark',
    'model': '%MODEL%',
    'env': {
        'ANTHROPIC_API_KEY': '%API_KEY%',
        'ANTHROPIC_AUTH_TOKEN': '%API_KEY%',
        'ANTHROPIC_BASE_URL': '%BASE_URL%',
        'ANTHROPIC_MODEL': '%MODEL%'
    }
}
with open('%SETTINGS%', 'w', encoding='utf-8') as f:
    json.dump(c, f, indent=2, ensure_ascii=False)
print('OK')
"

:: System env vars (no API_KEY - avoid startup prompt)
setx ANTHROPIC_BASE_URL "%BASE_URL%" >nul
setx ANTHROPIC_MODEL "%MODEL%" >nul

echo.
echo [OK] settings.json updated for %PROVIDER%
echo [OK] System env: BASE_URL + MODEL (API_KEY in settings.json only)
echo.
echo   Next: Close cmd, reopen, then:
echo     cd %%%%USERPROFILE%%%%\claude-workspace
echo     claude
echo.
pause
endlocal
