/**
 * 主页面 - PC 端 1920×1080 优化版
 */
import React, { useState, useEffect } from 'react';
import { Layout } from 'antd';
import KPIContainer from '../../components/KPI';
import StreetRanking from '../../components/Ranking/StreetRanking';
import IntersectionRanking from '../../components/Ranking/IntersectionRanking';
import MapComponent from '../../components/Map/MapComponent';
import './Dashboard.css';

const { Header, Content } = Layout;

const Dashboard: React.FC = () => {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    // 更新实时时间
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }));
    };
    
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Layout className="dashboard-layout">
      <Header className="dashboard-header">
        <h1 className="header-title">宝安区电动车视频 AI 巡查可视化平台</h1>
        <div className="header-time">{currentTime}</div>
      </Header>
      
      <Content className="dashboard-content">
        {/* KPI 指标卡 */}
        <div className="kpi-section">
          <KPIContainer />
        </div>
        
        {/* 主内容区：三栏布局 */}
        <div className="main-section">
          {/* 左侧：街道排名 */}
          <div className="left-panel">
            <StreetRanking />
          </div>
          
          {/* 中间：地图 */}
          <div className="map-panel">
            <MapComponent />
          </div>
          
          {/* 右侧：路口 TOP10 */}
          <div className="right-panel">
            <IntersectionRanking />
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default Dashboard;
