/**
 * 主页面 - PC 端 1920×1080 优化版
 */
import React, { useState, useEffect } from 'react';
import { Layout, Radio } from 'antd';
import { DashboardOutlined, LineChartOutlined } from '@ant-design/icons';
import KPIContainer from '../../components/KPI';
import StreetRanking from '../../components/Ranking/StreetRanking';
import IntersectionRanking from '../../components/Ranking/IntersectionRanking';
import MapComponent from '../../components/Map/MapComponent';
import DateFilter from '../../components/DateFilter';
import StreetTrend from '../../components/Trend/StreetTrend';
import IntersectionTrend from '../../components/Trend/IntersectionTrend';
import { useDashboardStore } from '../../stores/dashboardStore';
import './Dashboard.css';

const { Header, Content } = Layout;

const Dashboard: React.FC = () => {
  const [currentTime, setCurrentTime] = useState('');
  const { fetchAllData, viewMode, setViewMode } = useDashboardStore();

  useEffect(() => {
    fetchAllData();
    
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
  }, [fetchAllData]);

  return (
    <Layout className="dashboard-layout">
      <Header className="dashboard-header">
        <h1 className="header-title">宝安区电动车视频 AI 巡查可视化平台</h1>
        <div className="header-right">
          <Radio.Group
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
            buttonStyle="solid"
            size="small"
            className="view-mode-switch"
          >
            <Radio.Button value="dashboard">
              <DashboardOutlined /> 数据看板
            </Radio.Button>
            <Radio.Button value="trend">
              <LineChartOutlined /> 趋势分析
            </Radio.Button>
          </Radio.Group>
          <DateFilter />
          <div className="header-time">{currentTime}</div>
        </div>
      </Header>
      
      <Content className="dashboard-content">
        <div className="kpi-section">
          <KPIContainer />
        </div>
        
        <div className="main-section">
          <div className="left-panel">
            {viewMode === 'dashboard' ? <StreetRanking /> : <StreetTrend />}
          </div>
          
          <div className="map-panel">
            <MapComponent />
          </div>
          
          <div className="right-panel">
            {viewMode === 'dashboard' ? <IntersectionRanking /> : <IntersectionTrend />}
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default Dashboard;
