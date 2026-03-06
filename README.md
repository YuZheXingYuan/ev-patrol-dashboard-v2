# 宝安区电动车视频 AI 巡查可视化平台

基于 React + TypeScript + FastAPI 的数据可视化大屏项目。

## 快速开始

### 一键启动

**macOS/Linux**:
```bash
chmod +x start.sh
./start.sh
```

**Windows (PowerShell)**:
```powershell
.\start.ps1
```

### 手动启动

**后端**:
```bash
cd ev-patrol-dashboard-backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**前端**:
```bash
cd ev-patrol-dashboard-frontend
npm install
npm run dev
```

**访问**: http://localhost:5173

## 技术栈

### 前端
- React 18 + TypeScript
- Ant Design 5.x
- Leaflet (地图)
- ECharts (图表)
- Zustand (状态管理)
- Axios (HTTP)
- Vite (构建)

### 后端
- FastAPI
- SQLite
- SQLAlchemy
- Pandas

## 功能特性

- ✅ 地图可视化 (散点图/热力图)
- ✅ KPI 指标卡
- ✅ 街道排名
- ✅ 路口 TOP10
- ✅ 实时时间显示
- ✅ 响应式布局 (1920×1080 最佳)

## 项目结构

```
diandongche/
├── ev-patrol-dashboard-frontend/   # 前端
│   ├── src/
│   │   ├── components/             # 组件
│   │   ├── pages/                  # 页面
│   │   ├── services/               # API
│   │   ├── stores/                 # 状态
│   │   └── types/                  # 类型
│   └── package.json
├── ev-patrol-dashboard-backend/    # 后端
│   ├── app/
│   │   ├── api/                    # 路由
│   │   ├── db/                     # 数据库
│   │   ├── models/                 # 模型
│   │   └── services/               # 服务
│   └── requirements.txt
├── ev_patrol.db                    # 数据库
├── init_db.py                      # 初始化脚本
├── start.sh                        # 启动脚本
└── QUICKSTART.md                   # 详细文档
```

## API 文档

启动后端后访问: http://localhost:8000/docs

## 数据库初始化

```bash
python3 init_db.py
```

## 最佳分辨率

- 推荐: 1920×1080
- 支持: 1366×768 ~ 3840×2160

## 文档

- [产品需求文档](./PRD.md)
- [设计方案](./visualization_dashboard_design.md)

## License

MIT
