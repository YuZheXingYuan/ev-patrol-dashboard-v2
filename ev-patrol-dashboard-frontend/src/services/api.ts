/**
 * API 服务 - 统一接口层
 */
import axios, { AxiosInstance, AxiosError } from 'axios';
import type { ApiResponse, Metrics, Intersection, StreetStats, TrendData, RankingItem, WeeklyTrendData } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

function transformMetrics(data: any): Metrics {
  return {
    totalVehicles: data.total_vehicles,
    totalViolations: data.total_violations,
    redLightViolations: data.red_light_violations,
    noHelmetViolations: data.no_helmet_violations,
    redLightRate: data.red_light_rate,
    noHelmetRate: data.no_helmet_rate,
    totalViolationRate: data.total_violation_rate,
  };
}

function transformIntersection(data: any): Intersection {
  return {
    id: data.id,
    streetArea: data.street_area,
    intersectionName: data.intersection_name,
    longitude: data.longitude,
    latitude: data.latitude,
    cameraTotal: data.camera_total,
    identifiedVehicles: data.identified_vehicles,
    redLightViolations: data.red_light_violations,
    noHelmetPersonCount: data.no_helmet_person_count,
    days: data.days,
    totalViolationRate: data.metrics?.total_violation_rate || 0,
    redLightRate: data.metrics?.red_light_violation_rate || 0,
    noHelmetRate: data.metrics?.no_helmet_violation_rate || 0,
  };
}

function transformStreetStats(data: any): StreetStats {
  return {
    streetArea: data.street,
    cameraTotal: data.camera_total || 0,
    identifiedVehicles: data.avg_vehicles || 0,
    redLightViolations: data.total_violations || 0,
    noHelmetPersonCount: data.total_no_helmet || 0,
    totalViolationRate: data.metrics?.total_violation_rate || 0,
    redLightRate: data.metrics?.red_light_violation_rate || 0,
    noHelmetRate: data.metrics?.no_helmet_violation_rate || 0,
  };
}

function transformRankingItem(data: any): RankingItem {
  return {
    rank: data.rank,
    name: data.name,
    value: data.value,
    trend: data.trend,
  };
}

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('API Error:', error.message);
        return Promise.reject(error);
      }
    );
  }

  async getMetrics(params?: { startDate?: string; endDate?: string }): Promise<ApiResponse<Metrics>> {
    const { data } = await this.client.get<ApiResponse<any>>('/metrics', { params });
    
    return {
      code: data.code,
      data: transformMetrics(data.data)
    };
  }

  async getIntersections(params?: {
    street?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<Intersection[]>> {
    const { data } = await this.client.get<ApiResponse<any[]>>('/intersections', { params });
    
    return {
      code: data.code,
      data: data.data.map(transformIntersection)
    };
  }

  async getStreetStats(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<StreetStats[]>> {
    const { data } = await this.client.get<ApiResponse<any[]>>('/streets/stats', { params });
    
    return {
      code: data.code,
      data: data.data.map(transformStreetStats)
    };
  }

  async getTrends(params: {
    startDate: string;
    endDate: string;
    groupBy?: string;
  }): Promise<ApiResponse<TrendData[]>> {
    const { data } = await this.client.get<ApiResponse<TrendData[]>>('/trends', { params });
    return data;
  }

  async getRankings(params?: {
    type?: string;
    metric?: string;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<RankingItem[]>> {
    const { data } = await this.client.get<ApiResponse<any[]>>('/rankings', { params });
    
    return {
      code: data.code,
      data: data.data.map(transformRankingItem)
    };
  }

  async getIntersectionTrends(params: {
    intersection_name: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<WeeklyTrendData[]>> {
    const { data } = await this.client.get<ApiResponse<WeeklyTrendData[]>>('/trends/intersection', { params });
    return data;
  }

  async getStreetTrends(params: {
    street_area: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<WeeklyTrendData[]>> {
    const { data } = await this.client.get<ApiResponse<WeeklyTrendData[]>>('/trends/street', { params });
    return data;
  }
}

export const apiService = new ApiService();
export default apiService;
