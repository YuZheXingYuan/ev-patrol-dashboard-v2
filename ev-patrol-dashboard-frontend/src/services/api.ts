/**
 * API 服务 - 统一接口层
 */
import axios, { AxiosInstance, AxiosError } from 'axios';
import type { ApiResponse, Metrics, Intersection, StreetStats, TrendData, RankingItem } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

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
    const { data } = await this.client.get<ApiResponse<Metrics>>('/metrics', { params });
    return data;
  }

  async getIntersections(params?: {
    street?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<Intersection[]>> {
    const { data } = await this.client.get<ApiResponse<Intersection[]>>('/intersections', { params });
    return data;
  }

  async getStreetStats(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<StreetStats[]>> {
    const { data } = await this.client.get<ApiResponse<StreetStats[]>>('/streets/stats', { params });
    return data;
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
  }): Promise<ApiResponse<RankingItem[]>> {
    const { data } = await this.client.get<ApiResponse<RankingItem[]>>('/rankings', { params });
    return data;
  }
}

export const apiService = new ApiService();
export default apiService;
