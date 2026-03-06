#!/bin/bash

# 宝安区电动车视频 AI 巡查可视化平台 - 启动脚本 (macOS/Linux)

echo "======================================"
echo "  宝安区电动车视频 AI 巡查可视化平台"
echo "======================================"
echo ""

# 检测 Python
if ! command -v python3 &> /dev/null; then
    echo "❌ 错误：未找到 Python3，请先安装 Python 3.9+"
    exit 1
fi

echo "✅ Python 版本：$(python3 --version)"

# 检测 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未找到 Node.js，请先安装 Node.js 18+"
    exit 1
fi

echo "✅ Node.js 版本：$(node --version)"
echo ""

# 启动后端
echo "🚀 启动后端服务..."
cd ev-patrol-dashboard-backend

# 检查并安装 Python 依赖
if [ ! -d "venv" ]; then
    echo "📦 创建 Python 虚拟环境..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install -q -r requirements.txt

# 后台启动后端服务
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
echo "✅ 后端服务已启动 (PID: $BACKEND_PID)"
echo "📖 API 文档：http://localhost:8000/docs"
echo ""

cd ..

# 启动前端
echo "🚀 启动前端服务..."
cd ev-patrol-dashboard-frontend

# 检查 node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 安装前端依赖（首次运行可能需要几分钟）..."
    npm install
fi

# 启动前端
npm run dev &
FRONTEND_PID=$!
echo "✅ 前端服务已启动 (PID: $FRONTEND_PID)"
echo "🌐 访问地址：http://localhost:5173"
echo ""

echo "======================================"
echo "  所有服务已启动！"
echo "======================================"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# 等待用户中断
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo ''; echo '👋 所有服务已停止'; exit 0" INT

# 保持脚本运行
wait
