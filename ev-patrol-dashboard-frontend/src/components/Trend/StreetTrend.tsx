/**
 * 街道趋势组件
 */
import React, { useState, useEffect, useRef } from 'react';
import { Card, Select, Empty, Spin } from 'antd';
import { LineChartOutlined } from '@ant-design/icons';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { useDashboardStore } from '../../stores/dashboardStore';
import apiService from '../../services/api';
import type { WeeklyTrendData } from '../../types';

const { Option } = Select;

const StreetTrend: React.FC = () => {
  const { streetStats, dateRange } = useDashboardStore();
  const [selectedStreet, setSelectedStreet] = useState<string | null>(null);
  const [trendData, setTrendData] = useState<WeeklyTrendData[]>([]);
  const [loading, setLoading] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  
  useEffect(() => {
    if (streetStats.length > 0 && !selectedStreet) {
      const defaultStreet = streetStats.find(s => s.streetArea === '新安街道');
      setSelectedStreet(defaultStreet ? defaultStreet.streetArea : streetStats[0].streetArea);
    }
  }, [streetStats, selectedStreet]);
  
  useEffect(() => {
    if (selectedStreet) {
      loadTrendData();
    }
  }, [selectedStreet, dateRange]);
  
  useEffect(() => {
    if (trendData.length > 0 && chartRef.current) {
      renderChart();
    }
  }, [trendData]);
  
  useEffect(() => {
    const handleResize = () => {
      chartInstance.current?.resize();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const loadTrendData = async () => {
    if (!selectedStreet) return;
    
    setLoading(true);
    try {
      const response = await apiService.getStreetTrends({
        street_area: selectedStreet,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
      
      if (response.code === 200) {
        setTrendData(response.data);
      }
    } catch (error) {
      console.error('加载街道趋势数据失败:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const renderChart = () => {
    if (!chartRef.current) return;
    
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }
    
    const weeks = trendData.map(d => d.week);
    
    const option: EChartsOption = {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(0,0,0,0.8)',
        borderColor: '#333',
        textStyle: { color: '#fff' }
      },
      legend: {
        data: ['总违章率', '闯红灯率', '未戴头盔率'],
        bottom: 0,
        textStyle: { fontSize: 10 }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: weeks,
        axisLabel: { fontSize: 10, rotate: 45 }
      },
      yAxis: {
        type: 'value',
        name: '违章率(%)',
        nameTextStyle: { fontSize: 10 },
        axisLabel: { fontSize: 10 }
      },
      series: [
        {
          name: '总违章率',
          type: 'line',
          data: trendData.map(d => d.totalViolationRate),
          smooth: true,
          lineStyle: { width: 2 },
          itemStyle: { color: '#FF4500' }
        },
        {
          name: '闯红灯率',
          type: 'line',
          data: trendData.map(d => d.redLightRate),
          smooth: true,
          lineStyle: { width: 2 },
          itemStyle: { color: '#F5222D' }
        },
        {
          name: '未戴头盔率',
          type: 'line',
          data: trendData.map(d => d.noHelmetRate),
          smooth: true,
          lineStyle: { width: 2 },
          itemStyle: { color: '#722ED1' }
        }
      ]
    };
    
    chartInstance.current.setOption(option);
  };
  
  return (
    <Card
      title={
        <span style={{ fontSize: '14px', fontWeight: 600 }}>
          <LineChartOutlined /> 街道趋势分析
        </span>
      }
      size="small"
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      styles={{ body: { flex: 1, overflow: 'hidden', padding: '8px', display: 'flex', flexDirection: 'column' } }}
    >
      <Select
        placeholder="选择街道"
        value={selectedStreet}
        onChange={setSelectedStreet}
        style={{ width: '100%', marginBottom: 8 }}
        size="small"
        showSearch
        optionFilterProp="children"
      >
        {streetStats.map(street => (
          <Option key={street.streetArea} value={street.streetArea}>
            {street.streetArea}
          </Option>
        ))}
      </Select>
      
      <div style={{ flex: 1, position: 'relative' }}>
        {loading ? (
          <Spin style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
        ) : trendData.length > 0 ? (
          <div ref={chartRef} style={{ width: '100%', height: '100%' }} />
        ) : (
          <Empty description="请选择街道查看趋势" style={{ marginTop: 40 }} />
        )}
      </div>
    </Card>
  );
};

export default StreetTrend;
