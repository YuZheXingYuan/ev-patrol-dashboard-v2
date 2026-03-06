/**
 * KPI 指标卡容器
 */
import React, { useEffect } from 'react';
import { Row, Col } from 'antd';
import { CarOutlined, WarningOutlined, RedEnvelopeOutlined, SafetyOutlined } from '@ant-design/icons';
import KPICard from './KPICard';
import { useDashboardStore } from '../../stores/dashboardStore';
import apiService from '../../services/api';
import type { MetricType } from '../../types';

const KPIContainer: React.FC = () => {
  const { metrics, setActiveMetric, setActiveLayer, fetchMetrics } = useDashboardStore();
  
  useEffect(() => {
    fetchMetrics();
  }, []);
  
  const handleCardClick = (metric: MetricType, layer: 'scatter' | 'heatmap') => {
    setActiveMetric(metric);
    setActiveLayer(layer);
  };
  
  if (!metrics) {
    return <div>加载中...</div>;
  }
  
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} md={6}>
        <KPICard
          title="今日监测车辆"
          value={metrics.totalVehicles}
          suffix="辆"
          trend={12}
          icon={<CarOutlined />}
          color="#1890FF"
          onClick={() => handleCardClick('totalVehicles', 'scatter')}
        />
      </Col>
      <Col xs={24} sm={12} md={6}>
        <KPICard
          title="违法总数"
          value={metrics.totalViolations}
          suffix="次"
          trend={8}
          icon={<WarningOutlined />}
          color="#FA8C16"
          onClick={() => handleCardClick('totalViolationRate', 'scatter')}
        />
      </Col>
      <Col xs={24} sm={12} md={6}>
        <KPICard
          title="闯红灯"
          value={metrics.redLightViolations}
          suffix="次"
          trend={-5}
          icon={<RedEnvelopeOutlined />}
          color="#F5222D"
          onClick={() => handleCardClick('redLightRate', 'scatter')}
        />
      </Col>
      <Col xs={24} sm={12} md={6}>
        <KPICard
          title="未戴头盔"
          value={metrics.noHelmetViolations}
          suffix="人次"
          trend={15}
          icon={<SafetyOutlined />}
          color="#722ED1"
          onClick={() => handleCardClick('noHelmetRate', 'scatter')}
        />
      </Col>
    </Row>
  );
};

export default KPIContainer;
