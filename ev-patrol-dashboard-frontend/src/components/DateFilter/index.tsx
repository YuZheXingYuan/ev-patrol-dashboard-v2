/**
 * 时间筛选组件
 */
import React, { useState } from 'react';
import { Radio, DatePicker, Space } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useDashboardStore } from '../../stores/dashboardStore';
import type { QuickDateOption, DateRange } from '../../types';

const { RangePicker } = DatePicker;

const DateFilter: React.FC = () => {
  const { dateRange, setDateRange } = useDashboardStore();
  const [quickOption, setQuickOption] = useState<QuickDateOption>('30days');
  
  const handleQuickOptionChange = (option: QuickDateOption) => {
    setQuickOption(option);
    
    const end = new Date();
    const start = new Date();
    
    if (option === '7days') {
      start.setDate(start.getDate() - 7);
    } else if (option === '30days') {
      start.setDate(start.getDate() - 30);
    }
    
    if (option !== 'custom') {
      setDateRange({
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0]
      });
    }
  };
  
  const handleRangeChange = (dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      setQuickOption('custom');
      setDateRange({
        startDate: dates[0].format('YYYY-MM-DD'),
        endDate: dates[1].format('YYYY-MM-DD')
      });
    }
  };
  
  return (
    <Space size="middle" style={{ color: 'white' }}>
      <CalendarOutlined style={{ fontSize: '16px' }} />
      <Radio.Group
        value={quickOption}
        onChange={(e) => handleQuickOptionChange(e.target.value)}
        buttonStyle="solid"
        size="small"
      >
        <Radio.Button value="7days">近7天</Radio.Button>
        <Radio.Button value="30days">近30天</Radio.Button>
        <Radio.Button value="custom">自定义</Radio.Button>
      </Radio.Group>
      
      {quickOption === 'custom' && (
        <RangePicker
          value={[dayjs(dateRange.startDate), dayjs(dateRange.endDate)]}
          onChange={handleRangeChange}
          size="small"
          style={{ width: 240 }}
          allowClear={false}
        />
      )}
      
      <span style={{ fontSize: '13px', opacity: 0.8 }}>
        {dateRange.startDate} ~ {dateRange.endDate}
      </span>
    </Space>
  );
};

export default DateFilter;
