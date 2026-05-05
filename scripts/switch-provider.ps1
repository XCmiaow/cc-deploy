# Claude Code - API Provider Switcher
# One-click switch between DeepSeek, GLM, MiniMax, etc.

$settingsPath = "$env:USERPROFILE\.claude\settings.json"

if (-not (Test-Path $settingsPath)) {
    Write-Host "[!!] settings.json not found at $settingsPath" -ForegroundColor Red
    Write-Host "[!!] Run deploy.ps1 first"
    Read-Host "Press Enter to exit"
    exit 1
}

$providers = @(
    @{ Name = "DeepSeek";         BaseURL = "https://api.deepseek.com/anthropic";          Model = "deepseek-v4-flash" }
    @{ Name = "Zhipu GLM";        BaseURL = "https://open.bigmodel.cn/api/anthropic";       Model = "glm-4.7" }
    @{ Name = "MiniMax";          BaseURL = "https://api.minimax.io/anthropic";             Model = "MiniMax-M2.7" }
    @{ Name = "SiliconFlow";      BaseURL = "https://api.siliconflow.cn";                   Model = "Qwen2.5-Coder-32B" }
    @{ Name = "Moonshot/Kimi";    BaseURL = "https://api.moonshot.cn/anthropic";            Model = "kimi-k2-turbo-preview" }
    @{ Name = "Volcengine Coding"; BaseURL = "https://ark.cn-beijing.volces.com/api/coding"; Model = "minimax-latest" }
)

function Show-Menu {
    Clear-Host
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host "  Claude Code - API Provider Switcher" -ForegroundColor Cyan
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Select API provider:" -ForegroundColor Yellow
    Write-Host ""
    for ($i = 0; $i -lt $providers.Count; $i++) {
        Write-Host "  $($i+1). $($providers[$i].Name)`t`t($($providers[$i].Model))"
    }
    Write-Host "  $($providers.Count+1). Custom (manual)"
    Write-Host ""
    Write-Host "  0. Exit"
    Write-Host ""
}

function Write-Config {
    param($provider, $baseUrl, $model, $apiKey)

    $config = @{
        theme = "dark"
        model = $model
        env = @{
            ANTHROPIC_API_KEY    = $apiKey
            ANTHROPIC_AUTH_TOKEN = $apiKey
            ANTHROPIC_BASE_URL   = $baseUrl
            ANTHROPIC_MODEL      = $model
        }
    }

    $config | ConvertTo-Json | Set-Content $settingsPath -Encoding UTF8

    # System env vars (only BASE_URL and MODEL, not API_KEY)
    [Environment]::SetEnvironmentVariable("ANTHROPIC_BASE_URL", $baseUrl, "User")
    [Environment]::SetEnvironmentVariable("ANTHROPIC_MODEL", $model, "User")

    Write-Host ""
    Write-Host "[OK] settings.json updated for $provider" -ForegroundColor Green
    Write-Host "[OK] System env: BASE_URL + MODEL" -ForegroundColor Green
    Write-Host "[OK] API Key saved to settings.json only (no startup prompt)" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Next: Close this window, reopen terminal, then:" -ForegroundColor Yellow
    Write-Host "    cd ~/claude-workspace" -ForegroundColor White
    Write-Host "    claude" -ForegroundColor White
}

# Main loop
while ($true) {
    Show-Menu
    $choice = Read-Host "Enter number (0-$($providers.Count+1))"

    if ($choice -eq "0") { exit }

    if ($choice -ge 1 -and $choice -le $providers.Count) {
        $p = $providers[$choice - 1]
        $provider = $p.Name
        $baseUrl = $p.BaseURL
        $model = $p.Model
    }
    elseif ($choice -eq ($providers.Count + 1)) {
        Clear-Host
        Write-Host "Custom Provider Configuration" -ForegroundColor Cyan
        $baseUrl = Read-Host "Enter ANTHROPIC_BASE_URL"
        if ([string]::IsNullOrWhiteSpace($baseUrl)) { continue }
        $model = Read-Host "Enter model name"
        if ([string]::IsNullOrWhiteSpace($model)) { $model = "claude-sonnet-4-20250514" }
        $provider = "Custom"
    }
    else {
        continue
    }

    # Get API Key
    Clear-Host
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host "  Provider: $provider" -ForegroundColor Yellow
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host "  Base URL: $baseUrl"
    Write-Host "  Model:    $model"
    Write-Host ""
    Write-Host "  Enter your API Key (input hidden):" -ForegroundColor Yellow
    $secureKey = Read-Host -AsSecureString "API Key"

    if ($secureKey.Length -eq 0) {
        Write-Host "[!!] API Key cannot be empty" -ForegroundColor Red
        Read-Host "Press Enter to continue"
        continue
    }

    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
    $apiKey = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

    Write-Config $provider $baseUrl $model $apiKey
    Read-Host "`nPress Enter to exit"
    exit
}
