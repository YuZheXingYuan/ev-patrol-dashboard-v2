/**
 * 街道排名榜单组件
 */
import React, { useEffect, useState } from 'react';
import { Card, List, Select, Progress } from 'antd';
import { TrophyOutlined } from '@ant-design/icons';
import { useDashboardStore } from '../../stores/dashboardStore';
import apiService from '../../services/api';
import type { MetricType, RankingItem } from '../../types';

const { Option } = Select;

interface RankingItem {
  rank: number;
  name: string;
  value: number | string;
  trend?: string;
}

const StreetRanking: React.FC = () => {
  const { setSelectedStreet, setActiveMetric } = useDashboardStore();
  const [rankings, setRankings] = useState<RankingItem[]>([]);
  const [metric, setMetric] = useState<MetricType>('totalViolationRate');
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    loadRankings();
  }, [metric]);
  
  const loadRankings = async () => {
    setLoading(true);
    try {
      const metricMap: Record<MetricType, string> = {
        totalVehicles: 'total',
        totalViolationRate: 'total',
        redLightRate: 'red_light',
        noHelmetRate: 'no_helmet',
      };
      
      const response = await apiService.getRankings({
        type: 'street',
        metric: metricMap[metric],
        limit: 10,
      });
      
      if (response.code === 200) {
        setRankings(response.data);
      }
    } catch (error) {
      console.error('加载排名数据失败:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleStreetClick = (streetName: string) => {
    setSelectedStreet(streetName);
  };
  
  const getColorByRank = (rank: number) => {
    if (rank === 1) return '#8B0000';
    if (rank <= 3) return '#FF4500';
    if (rank <= 6) return '#FF8C00';
    if (rank <= 8) return '#FFD700';
    return '#FFFFE0';
  };
  
  const getMaxValue = () => {
    if (rankings.length === 0) return 100;
    return Math.max(...rankings.map(r => Number(r.value) || 0));
  };
  
  return (
    <Card
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '14px', fontWeight: 600 }}><TrophyOutlined /> 街道违法排名</span>
          <Select
            value={metric}
            onChange={(value) => setMetric(value)}
            style={{ width: 100 }}
            size="small"
            variant="borderless"
          >
            <Option value="totalViolationRate">总违章率</Option>
            <Option value="redLightRate">闯红灯</Option>
            <Option value="noHelmetRate">未戴头盔</Option>
          </Select>
        </div>
      }
      size="small"
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      styles={{ body: { flex: 1, overflow: 'auto', padding: '8px' } }}
    >
      <List
        dataSource={rankings}
        loading={loading}
        renderItem={(item) => (
          <List.Item
            onClick={() => handleStreetClick(item.name)}
            style={{
              cursor: 'pointer',
              backgroundColor: getColorByRank(item.rank),
              color: item.rank <= 3 ? '#fff' : '#333',
              padding: '8px 12px',
              borderRadius: '4px',
              marginBottom: '4px',
            }}
          >
            <List.Item.Meta
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <span style={{ 
                      fontWeight: 'bold',
                      marginRight: '8px',
                      fontSize: item.rank <= 3 ? '16px' : '14px'
                    }}>
                      {item.rank === 1 ? '🥇' : item.rank === 2 ? '🥈' : item.rank === 3 ? '🥉' : `#${item.rank}`}
                    </span>
                    {item.name}
                  </span>
                  <span style={{ fontWeight: 'bold' }}>
                    {typeof item.value === 'number' ? item.value.toFixed(2) : item.value}
                  </span>
                </div>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
};

export default StreetRanking;
