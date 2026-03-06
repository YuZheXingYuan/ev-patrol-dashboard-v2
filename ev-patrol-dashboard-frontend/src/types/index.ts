/**
 * 统一类型定义
 */

// API 响应类型
export interface ApiResponse<T = any> {
  code: number;
  message?: string;
  data: T;
}

// 核心指标类型
export interface Metrics {
  totalVehicles: number;
  totalViolations: number;
  redLightViolations: number;
  noHelmetViolations: number;
  redLightRate: number;
  noHelmetRate: number;
  totalViolationRate: number;
}

// 路口数据类型
export interface Intersection {
  id: number;
  streetArea: string;
  intersectionName: string;
  longitude: number;
  latitude: number;
  cameraTotal: number;
  identifiedVehicles: number;
  redLightViolations: number;
  noHelmetPersonCount: number;
  days: number;
}

// 街道统计类型
export interface StreetStats {
  streetArea: string;
  cameraTotal: number;
  identifiedVehicles: number;
  redLightViolations: number;
  noHelmetPersonCount: number;
  totalViolationRate: number;
  redLightRate: number;
  noHelmetRate: number;
}

// 排名数据类型
export interface RankingItem {
  rank: number;
  name: string;
  value: number;
  rate?: number;
}

// 时间趋势类型
export interface TrendData {
  date: string;
  totalVehicles: number;
  redLightViolations: number;
  noHelmetViolations: number;
}

// 地图图层类型
export type MapLayer = 'scatter' | 'heatmap';

// 指标类型
export type MetricType = 'totalVehicles' | 'redLightRate' | 'noHelmetRate' | 'totalViolationRate';

// 排名指标类型
export type RankingMetric = 'totalViolationRate' | 'redLightRate' | 'noHelmetRate';

// 路口排名指标类型
export type IntersectionMetric = 'total' | 'red_light' | 'no_helmet';
