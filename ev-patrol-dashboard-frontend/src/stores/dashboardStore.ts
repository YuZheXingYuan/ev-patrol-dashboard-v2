/**
 * Dashboard 状态管理
 */
import { create } from 'zustand';
import type { Metrics, Intersection, StreetStats, MapLayer, MetricType } from '../types';
import apiService from '../services/api';

interface DashboardState {
  metrics: Metrics | null;
  intersections: Intersection[];
  streetStats: StreetStats[];
  loading: boolean;
  error: string | null;
  activeLayer: MapLayer;
  activeMetric: MetricType;
  
  fetchMetrics: () => Promise<void>;
  fetchIntersections: () => Promise<void>;
  fetchStreetStats: () => Promise<void>;
  setActiveLayer: (layer: MapLayer) => void;
  setActiveMetric: (metric: MetricType) => void;
  setIntersections: (intersections: Intersection[]) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  metrics: null,
  intersections: [],
  streetStats: [],
  loading: false,
  error: null,
  activeLayer: 'scatter',
  activeMetric: 'totalViolationRate',

  fetchMetrics: async () => {
    try {
      set({ loading: true, error: null });
      const response = await apiService.getMetrics();
      if (response.code === 200) {
        set({ metrics: response.data, loading: false });
      }
    } catch (error) {
      set({ error: '获取指标失败', loading: false });
    }
  },

  fetchIntersections: async () => {
    try {
      set({ loading: true, error: null });
      const response = await apiService.getIntersections();
      if (response.code === 200) {
        set({ intersections: response.data, loading: false });
      }
    } catch (error) {
      set({ error: '获取路口数据失败', loading: false });
    }
  },

  fetchStreetStats: async () => {
    try {
      set({ loading: true, error: null });
      const response = await apiService.getStreetStats();
      if (response.code === 200) {
        set({ streetStats: response.data, loading: false });
      }
    } catch (error) {
      set({ error: '获取街道统计失败', loading: false });
    }
  },

  setActiveLayer: (layer) => set({ activeLayer: layer }),
  setActiveMetric: (metric) => set({ activeMetric: metric }),
  setIntersections: (intersections) => set({ intersections }),
}));
