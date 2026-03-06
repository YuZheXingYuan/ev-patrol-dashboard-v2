# 宝安区电动车视频 AI 巡查可视化平台 - 启动脚本 (Windows PowerShell)

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  宝安区电动车视频 AI 巡查可视化平台" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# 检测 Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ 错误：未找到 Python，请先安装 Python 3.9+" -ForegroundColor Red
    exit 1
}

# 检测 Node.js
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✅ Node.js 版本：$nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ 错误：未找到 Node.js，请先安装 Node.js 18+" -ForegroundColor Red
    exit 1
}

Write-Host ""

# 启动后端
Write-Host "🚀 启动后端服务..." -ForegroundColor Yellow
Set-Location ev-patrol-dashboard-backend

# 检查并安装 Python 依赖
Write-Host "📦 安装 Python 依赖..." -ForegroundColor Cyan
pip install -r requirements.txt

# 启动后端（新窗口）
Start-Process powershell -ArgumentList "-NoExit", "-Command", "uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
Write-Host "✅ 后端服务已启动" -ForegroundColor Green
Write-Host "📖 API 文档：http://localhost:8000/docs" -ForegroundColor Blue
Write-Host ""

Set-Location ..

# 启动前端
Write-Host "🚀 启动前端服务..." -ForegroundColor Yellow
Set-Location ev-patrol-dashboard-frontend

# 检查 node_modules
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 安装前端依赖（首次运行可能需要几分钟）..." -ForegroundColor Cyan
    npm install
}

# 启动前端（新窗口）
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"
Write-Host "✅ 前端服务已启动" -ForegroundColor Green
Write-Host "🌐 访问地址：http://localhost:5173" -ForegroundColor Blue
Write-Host ""

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  所有服务已启动！" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 提示：关闭这两个窗口即可停止服务" -ForegroundColor Yellow
Write-Host ""
