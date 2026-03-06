/**
 * 地图组件
 */
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useDashboardStore } from '../../stores/dashboardStore';
import './Map.css';

const MapComponent: React.FC = () => {
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.Layer | null>(null);
  const { activeLayer, activeMetric, intersections, setActiveLayer } = useDashboardStore();
  
  useEffect(() => {
    // 初始化地图
    if (!mapRef.current) {
      mapRef.current = L.map('map-container', {
        zoomControl: false,
        attributionControl: true,
      }).setView([22.621563, 113.874075], 11);
      
      // 添加缩放控制到右下角
      L.control.zoom({
        position: 'bottomright'
      }).addTo(mapRef.current);
      
      // 添加底图（使用高德地图 - 中国区域更稳定）
      L.tileLayer('https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
        attribution: '© 高德地图',
        maxZoom: 18,
        minZoom: 3,
        subdomains: ['1', '2', '3', '4'],
      }).addTo(mapRef.current);
      
      // 加载示例数据
      loadSampleData();
    }
    
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);
  
  useEffect(() => {
    if (mapRef.current && intersections.length > 0) {
      renderLayer();
    }
  }, [activeLayer, activeMetric, intersections]);
  
  const loadSampleData = () => {
    // 模拟路口数据
    const sampleData = [
      {
        id: 1,
        street_area: '福海街道',
        intersection_name: '福海路 - 福海路',
        longitude: 113.8868,
        latitude: 22.6215,
        identified_vehicles: 1234567,
        red_light_violations: 7811,
        no_helmet_person_count: 216999,
        metrics: {
          total_violation_rate: 18.21,
          red_light_violation_rate: 0.63,
          no_helmet_violation_rate: 17.58,
        },
      },
      {
        id: 2,
        street_area: '松岗街道',
        intersection_name: '松明大道 - 松明大道',
        longitude: 113.83,
        latitude: 22.71,
        identified_vehicles: 987654,
        red_light_violations: 4661,
        no_helmet_person_count: 145814,
        metrics: {
          total_violation_rate: 15.23,
          red_light_violation_rate: 0.47,
          no_helmet_violation_rate: 14.76,
        },
      },
    ];
    
    useDashboardStore.getState().setIntersections(sampleData);
  };
  
  const renderLayer = () => {
    if (!mapRef.current) return;
    
    // 清除旧图层
    if (layerRef.current) {
      mapRef.current.removeLayer(layerRef.current);
    }
    
    if (activeLayer === 'scatter') {
      renderScatterLayer();
    } else if (activeLayer === 'heatmap') {
      renderHeatmapLayer();
    }
  };
  
  const renderScatterLayer = () => {
    if (!mapRef.current) return;
    
    const markers = L.layerGroup();
    
    intersections.forEach(point => {
      const value = getMetricValue(point);
      const color = getColorByValue(value);
      const radius = getRadiusByValue(value);
      
      const marker = L.circleMarker([point.latitude, point.longitude], {
        radius: radius,
        fillColor: color,
        color: '#fff',
        weight: 1,
        opacity: 1,
        fillOpacity: 0.8,
      });
      
      marker.bindPopup(`
        <div>
          <strong>${point.intersection_name}</strong><br/>
          街道：${point.street_area}<br/>
          识别车辆：${point.identified_vehicles?.toLocaleString()}<br/>
          闯红灯：${point.red_light_violations?.toLocaleString()}<br/>
          未戴头盔：${point.no_helmet_person_count?.toLocaleString()}
        </div>
      `);
      
      markers.addLayer(marker);
    });
    
    markers.addTo(mapRef.current);
    layerRef.current = markers;
  };
  
  const renderHeatmapLayer = () => {
    // 热力图需要 leaflet.heat 插件，这里简化处理
    console.log('Heatmap layer - needs leaflet.heat plugin');
  };
  
  const getMetricValue = (point: any): number => {
    switch (activeMetric) {
      case 'totalVehicles':
        return point.identified_vehicles || 0;
      case 'redLightRate':
        return point.metrics?.red_light_violation_rate || 0;
      case 'noHelmetRate':
        return point.metrics?.no_helmet_violation_rate || 0;
      case 'totalViolationRate':
      default:
        return point.metrics?.total_violation_rate || 0;
    }
  };
  
  const getColorByValue = (value: number): string => {
    if (value <= 5) return '#4169E1';  // 蓝色
    if (value <= 10) return '#32CD32'; // 浅绿
    if (value <= 15) return '#FFD700'; // 黄色
    if (value <= 20) return '#FF8C00'; // 橙色
    return '#DC143C';                   // 深红
  };
  
  const getRadiusByValue = (value: number): number => {
    if (value <= 5) return 10;
    if (value <= 10) return 15;
    if (value <= 15) return 20;
    if (value <= 20) return 25;
    return 30;
  };
  
  return (
    <div className="map-container-wrapper">
      <div id="map-container" />
      
      {/* 图层控制 */}
      <div className="map-controls">
        <div className="control-group">
          <button
            className={activeLayer === 'scatter' ? 'active' : ''}
            onClick={() => setActiveLayer('scatter')}
          >
            散点图
          </button>
          <button
            className={activeLayer === 'heatmap' ? 'active' : ''}
            onClick={() => setActiveLayer('heatmap')}
          >
            热力图
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapComponent;
