/**
 * KPI 指标卡组件
 */
import React from 'react';
import { Card, Statistic, Row, Col } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

interface KPICardProps {
  title: string;
  value: number;
  suffix?: string;
  trend?: number;
  icon?: React.ReactNode;
  color?: string;
  onClick?: () => void;
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  suffix,
  trend,
  icon,
  color = '#1890FF',
  onClick,
}) => {
  return (
    <Card 
      hoverable 
      onClick={onClick}
      style={{ 
        cursor: onClick ? 'pointer' : 'default',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        height: '100%',
      }}
    >
      <Statistic
        title={<span style={{ fontSize: '13px', color: '#666', fontWeight: 500 }}>{title}</span>}
        value={value}
        suffix={suffix}
        precision={0}
        valueStyle={{ 
          color,
          fontSize: '28px',
          fontWeight: 'bold',
        }}
        prefix={icon}
      />
      {trend !== undefined && (
        <div style={{ marginTop: '6px', fontSize: '11px', color: trend >= 0 ? '#3f8600' : '#cf1322', display: 'flex', alignItems: 'center' }}>
          {trend >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          <span style={{ marginLeft: '3px' }}>{Math.abs(trend)}% 较上周</span>
        </div>
      )}
    </Card>
  );
};

export default KPICard;
