/**
 * Dashboard 状态管理
 */
import { create } from 'zustand';
import type { Metrics, Intersection, StreetStats, MapLayer, MetricType, DateRange, ViewMode } from '../types';
import apiService from '../services/api';

interface DashboardState {
  metrics: Metrics | null;
  intersections: Intersection[];
  streetStats: StreetStats[];
  loading: boolean;
  error: string | null;
  activeLayer: MapLayer;
  activeMetric: MetricType;
  dateRange: DateRange;
  selectedStreet: string | null;
  selectedIntersection: number | null;
  viewMode: ViewMode;
  
  fetchMetrics: (dateRange?: DateRange) => Promise<void>;
  fetchIntersections: (dateRange?: DateRange) => Promise<void>;
  fetchStreetStats: (dateRange?: DateRange) => Promise<void>;
  fetchAllData: (dateRange?: DateRange) => Promise<void>;
  setActiveLayer: (layer: MapLayer) => void;
  setActiveMetric: (metric: MetricType) => void;
  setIntersections: (intersections: Intersection[]) => void;
  setDateRange: (dateRange: DateRange) => void;
  setSelectedStreet: (street: string | null) => void;
  setSelectedIntersection: (id: number | null) => void;
  setViewMode: (mode: ViewMode) => void;
}

const getDateRangeForDays = (days: number): DateRange => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0]
  };
};

export const useDashboardStore = create<DashboardState>((set, get) => ({
  metrics: null,
  intersections: [],
  streetStats: [],
  loading: false,
  error: null,
  activeLayer: 'scatter',
  activeMetric: 'totalViolationRate',
  dateRange: getDateRangeForDays(30),
  selectedStreet: null,
  selectedIntersection: null,
  viewMode: 'dashboard',

  fetchMetrics: async (dateRange?: DateRange) => {
    const range = dateRange || get().dateRange;
    try {
      set({ loading: true, error: null });
      const response = await apiService.getMetrics({
        startDate: range.startDate,
        endDate: range.endDate
      });
      if (response.code === 200) {
        set({ metrics: response.data, loading: false });
      }
    } catch (error) {
      set({ error: '获取指标失败', loading: false });
    }
  },

  fetchIntersections: async (dateRange?: DateRange) => {
    const range = dateRange || get().dateRange;
    try {
      set({ loading: true, error: null });
      const response = await apiService.getIntersections({
        startDate: range.startDate,
        endDate: range.endDate
      });
      if (response.code === 200) {
        set({ intersections: response.data, loading: false });
      }
    } catch (error) {
      set({ error: '获取路口数据失败', loading: false });
    }
  },

  fetchStreetStats: async (dateRange?: DateRange) => {
    const range = dateRange || get().dateRange;
    try {
      set({ loading: true, error: null });
      const response = await apiService.getStreetStats({
        startDate: range.startDate,
        endDate: range.endDate
      });
      if (response.code === 200) {
        set({ streetStats: response.data, loading: false });
      }
    } catch (error) {
      set({ error: '获取街道统计失败', loading: false });
    }
  },

  fetchAllData: async (dateRange?: DateRange) => {
    const range = dateRange || get().dateRange;
    set({ loading: true });
    
    try {
      const [metricsRes, intersectionsRes, streetStatsRes] = await Promise.all([
        apiService.getMetrics({ startDate: range.startDate, endDate: range.endDate }),
        apiService.getIntersections({ startDate: range.startDate, endDate: range.endDate }),
        apiService.getStreetStats({ startDate: range.startDate, endDate: range.endDate })
      ]);
      
      set({
        metrics: metricsRes.code === 200 ? metricsRes.data : null,
        intersections: intersectionsRes.code === 200 ? intersectionsRes.data : [],
        streetStats: streetStatsRes.code === 200 ? streetStatsRes.data : [],
        loading: false,
        error: null
      });
    } catch (error) {
      set({ error: '获取数据失败', loading: false });
    }
  },

  setActiveLayer: (layer) => set({ activeLayer: layer }),
  setActiveMetric: (metric) => set({ activeMetric: metric }),
  setIntersections: (intersections) => set({ intersections }),
  setDateRange: (dateRange) => {
    set({ dateRange });
    get().fetchAllData(dateRange);
  },
  setSelectedStreet: (street) => set({ selectedStreet: street }),
  setSelectedIntersection: (id) => set({ selectedIntersection: id }),
  setViewMode: (mode) => set({ viewMode: mode }),
}));
