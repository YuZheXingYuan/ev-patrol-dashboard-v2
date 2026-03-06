"""
数据库模型定义
"""
from sqlalchemy import Column, Integer, String, Float, Text
from datetime import datetime
from ..models.base import Base


class PatrolStatistics(Base):
    """电动车巡查统计表"""
    __tablename__ = 'ev_patrol_statistics'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    serial_number = Column(Integer, comment='序号')
    street_area = Column(String(100), nullable=False, comment='街道/片区')
    intersection_name = Column(String(200), nullable=False, comment='路口名称')
    longitude = Column(Float, comment='路口经度')
    latitude = Column(Float, comment='路口纬度')
    camera_total = Column(Integer, default=0, comment='摄像头总数')
    identified_vehicles = Column(Integer, default=0, comment='识别车辆数')
    red_light_traffic = Column(Integer, default=0, comment='闯红灯车流量')
    red_light_violations = Column(Integer, default=0, comment='闯红灯发生数')
    no_helmet_total = Column(Integer, default=0, comment='未戴头盔总数')
    no_helmet_person_count = Column(Integer, default=0, comment='未戴头盔人数')
    statistics_date = Column(String(50), nullable=False, comment='统计日期')
    statistics_time_range = Column(String(50), comment='统计时段')
    created_at = Column(String(50), default=datetime.now().isoformat(), comment='创建时间')
    updated_at = Column(String(50), default=datetime.now().isoformat(), comment='更新时间')
    
    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'serial_number': self.serial_number,
            'street_area': self.street_area,
            'intersection_name': self.intersection_name,
            'longitude': self.longitude,
            'latitude': self.latitude,
            'camera_total': self.camera_total,
            'identified_vehicles': self.identified_vehicles,
            'red_light_traffic': self.red_light_traffic,
            'red_light_violations': self.red_light_violations,
            'no_helmet_total': self.no_helmet_total,
            'no_helmet_person_count': self.no_helmet_person_count,
            'statistics_date': self.statistics_date,
            'statistics_time_range': self.statistics_time_range,
        }
