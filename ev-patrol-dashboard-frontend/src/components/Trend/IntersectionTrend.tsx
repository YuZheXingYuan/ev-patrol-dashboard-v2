/**
 * 路口趋势组件
 */
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Card, Select, Empty, Spin } from 'antd';
import { LineChartOutlined } from '@ant-design/icons';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { useDashboardStore } from '../../stores/dashboardStore';
import apiService from '../../services/api';
import type { WeeklyTrendData } from '../../types';

const { Option } = Select;

const IntersectionTrend: React.FC = () => {
  const { intersections, dateRange } = useDashboardStore();
  const [selectedIntersection, setSelectedIntersection] = useState<string | null>(null);
  const [trendData, setTrendData] = useState<WeeklyTrendData[]>([]);
  const [loading, setLoading] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  
  const uniqueIntersections = useMemo(() => {
    const seen = new Set<string>();
    return intersections.filter(item => {
      if (seen.has(item.intersectionName)) {
        return false;
      }
      seen.add(item.intersectionName);
      return true;
    });
  }, [intersections]);
  
  useEffect(() => {
    if (uniqueIntersections.length > 0 && !selectedIntersection) {
      setSelectedIntersection(uniqueIntersections[0].intersectionName);
    }
  }, [uniqueIntersections, selectedIntersection]);
  
  useEffect(() => {
    if (selectedIntersection) {
      loadTrendData();
    }
  }, [selectedIntersection, dateRange]);
  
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
    if (!selectedIntersection) return;
    
    setLoading(true);
    try {
      const response = await apiService.getIntersectionTrends({
        intersection_name: selectedIntersection,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
      
      if (response.code === 200) {
        setTrendData(response.data);
      }
    } catch (error) {
      console.error('加载路口趋势数据失败:', error);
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
          <LineChartOutlined /> 路口趋势分析
        </span>
      }
      size="small"
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      styles={{ body: { flex: 1, overflow: 'hidden', padding: '8px', display: 'flex', flexDirection: 'column' } }}
    >
      <Select
        placeholder="选择路口"
        value={selectedIntersection}
        onChange={setSelectedIntersection}
        style={{ width: '100%', marginBottom: 8 }}
        size="small"
        showSearch
        optionFilterProp="children"
      >
        {uniqueIntersections.map(intersection => (
          <Option key={intersection.intersectionName} value={intersection.intersectionName}>
            {intersection.intersectionName} ({intersection.streetArea})
          </Option>
        ))}
      </Select>
      
      <div style={{ flex: 1, position: 'relative' }}>
        {loading ? (
          <Spin style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
        ) : trendData.length > 0 ? (
          <div ref={chartRef} style={{ width: '100%', height: '100%' }} />
        ) : (
          <Empty description="请选择路口查看趋势" style={{ marginTop: 40 }} />
        )}
      </div>
    </Card>
  );
};

export default IntersectionTrend;
