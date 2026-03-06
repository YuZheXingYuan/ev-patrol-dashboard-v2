/**
 * 路口 TOP10 榜单组件
 */
import React, { useEffect, useState } from 'react';
import { Card, List, Select } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
import { useDashboardStore } from '../../stores/dashboardStore';
import apiService from '../../services/api';
import type { RankingItem } from '../../types';

const { Option } = Select;

interface IntersectionRankingItem {
  rank: number;
  name: string;
  street: string;
  value: number | string;
  red_light: number;
  no_helmet: number;
}

const IntersectionRanking: React.FC = () => {
  const { setSelectedStreet, setSelectedIntersection } = useDashboardStore();
  const [rankings, setRankings] = useState<IntersectionRankingItem[]>([]);
  const [metric, setMetric] = useState<string>('total');
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    loadRankings();
  }, [metric]);
  
  const loadRankings = async () => {
    setLoading(true);
    try {
      const response = await apiService.getRankings({
        type: 'intersection',
        metric: metric,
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
  
  const handleIntersectionClick = (item: IntersectionRankingItem) => {
    setSelectedStreet(item.street);
    // 这里应该传递 intersection id，但当前数据结构没有，暂时用 rank 代替
    setSelectedIntersection(item.rank);
  };
  
  return (
    <Card
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '14px', fontWeight: 600 }}><WarningOutlined /> 违法高发路口 TOP10</span>
          <Select
            value={metric}
            onChange={setMetric}
            style={{ width: 90 }}
            size="small"
            variant="borderless"
          >
            <Option value="total">总违法</Option>
            <Option value="red_light">闯红灯</Option>
            <Option value="no_helmet">未戴头盔</Option>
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
            onClick={() => handleIntersectionClick(item)}
            style={{
              cursor: 'pointer',
              padding: '8px 12px',
              borderBottom: '1px solid #f0f0f0',
              ':hover': {
                backgroundColor: '#f5f5f5',
              },
            }}
          >
            <List.Item.Meta
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    <span style={{ 
                      color: item.rank <= 3 ? '#FF4500' : '#666',
                      fontWeight: 'bold',
                      marginRight: '8px'
                    }}>
                      #{item.rank}
                    </span>
                    {item.name}
                    <span style={{ color: '#999', marginLeft: '8px', fontSize: '12px' }}>
                      ({item.street})
                    </span>
                  </span>
                  <span style={{ fontWeight: 'bold', color: '#1890FF' }}>
                    {typeof item.value === 'number' ? item.value.toLocaleString() : item.value}
                  </span>
                </div>
              }
              description={
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  闯红灯：{item.red_light?.toLocaleString() || 0} | 
                  未戴头盔：{item.no_helmet?.toLocaleString() || 0}
                </div>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
};

export default IntersectionRanking;
