/**
 * 地图组件 - 使用 Leaflet
 */
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import { useDashboardStore } from '../../stores/dashboardStore';
import type { Intersection } from '../../types';
import './Map.css';

const MapComponent: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.Layer | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  
  const { intersections, activeLayer, activeMetric, dateRange } = useDashboardStore();
  
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    
    const map = L.map(mapRef.current, {
      center: [22.55, 113.9],
      zoom: 12,
      zoomControl: true
    });
    
    L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
      subdomains: ['1', '2', '3', '4'],
      maxZoom: 18,
      attribution: '© 高德地图'
    }).addTo(map);
    
    mapInstanceRef.current = map;
    
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);
  
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    
    clearLayers();
    
    if (activeLayer === 'scatter') {
      renderScatterLayer();
    } else if (activeLayer === 'heatmap') {
      renderHeatmapLayer();
    }
  }, [intersections, activeLayer, activeMetric]);
  
  const clearLayers = () => {
    if (layerRef.current) {
      mapInstanceRef.current?.removeLayer(layerRef.current);
      layerRef.current = null;
    }
    markersRef.current.forEach(marker => {
      marker.remove();
    });
    markersRef.current = [];
  };
  
  const getMetricValue = (point: Intersection): number => {
    switch (activeMetric) {
      case 'totalVehicles':
        return point.identifiedVehicles;
      case 'totalViolationRate':
        return point.totalViolationRate || 0;
      case 'redLightRate':
        return point.redLightRate || 0;
      case 'noHelmetRate':
        return point.noHelmetRate || 0;
      default:
        return point.totalViolationRate || 0;
    }
  };
  
  const renderScatterLayer = () => {
    const map = mapInstanceRef.current;
    if (!map || intersections.length === 0) return;
    
    intersections.forEach(point => {
      const value = getMetricValue(point);
      const radius = Math.max(5, Math.min(20, value / 5));
      
      let color = '#52c41a';
      if (value > 25) color = '#f5222d';
      else if (value > 15) color = '#fa8c16';
      else if (value > 5) color = '#faad14';
      
      const marker = L.circleMarker([point.latitude, point.longitude], {
        radius,
        fillColor: color,
        color: '#fff',
        weight: 1,
        opacity: 1,
        fillOpacity: 0.8
      });
      
      marker.bindPopup(`
        <div style="min-width: 150px;">
          <h4 style="margin: 0 0 8px 0; font-size: 14px;">${point.intersectionName}</h4>
          <p style="margin: 0; color: #666; font-size: 12px;">街道: ${point.streetArea}</p>
          <p style="margin: 4px 0; font-size: 12px;">识别车辆: ${point.identifiedVehicles.toLocaleString()}</p>
          <p style="margin: 4px 0; font-size: 12px; color: #f5222d;">闯红灯: ${point.redLightViolations.toLocaleString()}</p>
          <p style="margin: 4px 0; font-size: 12px; color: #722ed1;">未戴头盔: ${point.noHelmetPersonCount.toLocaleString()}</p>
          <p style="margin: 4px 0; font-size: 12px; font-weight: bold;">违章率: ${point.totalViolationRate?.toFixed(2) || 0}%</p>
        </div>
      `);
      
      marker.addTo(map);
      markersRef.current.push(marker);
    });
  };
  
  const renderHeatmapLayer = () => {
    const map = mapInstanceRef.current;
    if (!map || intersections.length === 0) return;
    
    const maxValue = Math.max(...intersections.map(p => getMetricValue(p)));
    const normalizeValue = maxValue > 0 ? maxValue : 1;
    
    const heatData: Array<[number, number, number]> = intersections.map(point => {
      const value = getMetricValue(point);
      const intensity = value / normalizeValue;
      return [
        point.latitude,
        point.longitude,
        intensity
      ];
    });
    
    const heat = (L as any).heatLayer(heatData, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      max: 1,
      minOpacity: 0.3,
      gradient: {
        0.2: '#4169E1',
        0.4: '#32CD32',
        0.6: '#FFD700',
        0.8: '#FF8C00',
        1.0: '#DC143C'
      }
    });
    
    heat.addTo(map);
    layerRef.current = heat;
  };
  
  return (
    <div className="map-container">
      <div ref={mapRef} className="map" />
      <div className="map-legend">
        <div className="legend-title">违章率图例</div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#52c41a' }}></span>
          <span>0-5%</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#faad14' }}></span>
          <span>5-15%</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#fa8c16' }}></span>
          <span>15-25%</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#f5222d' }}></span>
          <span>&gt;25%</span>
        </div>
      </div>
    </div>
  );
};

export default MapComponent;
