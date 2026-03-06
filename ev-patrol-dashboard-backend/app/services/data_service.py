"""
数据服务层
"""
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from ..models.patrol_statistics import PatrolStatistics
from typing import List, Dict, Optional


class DataService:
    """数据服务类"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_intersections(
        self, 
        street: Optional[str] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
    ) -> List[Dict]:
        """获取路口数据（聚合）"""
        query = self.db.query(
            PatrolStatistics.id,
            PatrolStatistics.street_area,
            PatrolStatistics.intersection_name,
            PatrolStatistics.longitude,
            PatrolStatistics.latitude,
            func.sum(PatrolStatistics.camera_total).label('camera_total'),
            func.sum(PatrolStatistics.identified_vehicles).label('identified_vehicles'),
            func.sum(PatrolStatistics.red_light_violations).label('red_light_violations'),
            func.sum(PatrolStatistics.no_helmet_person_count).label('no_helmet_person_count'),
            func.count(PatrolStatistics.id).label('days')
        )
        
        # 筛选条件
        if street:
            query = query.filter(PatrolStatistics.street_area == street)
        if start_date and end_date:
            query = query.filter(
                and_(
                    PatrolStatistics.statistics_date >= start_date,
                    PatrolStatistics.statistics_date <= end_date
                )
            )
        
        # 按路口分组
        query = query.group_by(
            PatrolStatistics.street_area,
            PatrolStatistics.intersection_name,
            PatrolStatistics.longitude,
            PatrolStatistics.latitude,
            PatrolStatistics.id
        )
        
        results = []
        for row in query.all():
            # 计算违章率
            total_vehicles = row.identified_vehicles or 1
            total_violations = row.red_light_violations + row.no_helmet_person_count
            
            results.append({
                'id': row.id,
                'street_area': row.street_area,
                'intersection_name': row.intersection_name,
                'longitude': row.longitude,
                'latitude': row.latitude,
                'camera_total': row.camera_total,
                'identified_vehicles': row.identified_vehicles,
                'red_light_violations': row.red_light_violations,
                'no_helmet_person_count': row.no_helmet_person_count,
                'days': row.days,
                'metrics': {
                    'total_violation_rate': round(total_violations / total_vehicles * 100, 2),
                    'red_light_violation_rate': round(row.red_light_violations / total_vehicles * 100, 2),
                    'no_helmet_violation_rate': round(row.no_helmet_person_count / total_vehicles * 100, 2)
                }
            })
        
        return results
    
    def get_street_stats(self, start_date: Optional[str] = None, end_date: Optional[str] = None) -> List[Dict]:
        """获取街道统计数据"""
        query = self.db.query(
            PatrolStatistics.street_area,
            func.count(PatrolStatistics.id).label('record_count'),
            func.sum(PatrolStatistics.red_light_violations).label('total_violations'),
            func.sum(PatrolStatistics.no_helmet_person_count).label('total_no_helmet'),
            func.avg(PatrolStatistics.identified_vehicles).label('avg_vehicles'),
            func.count(func.distinct(PatrolStatistics.intersection_name)).label('intersection_count')
        )
        
        if start_date and end_date:
            query = query.filter(
                and_(
                    PatrolStatistics.statistics_date >= start_date,
                    PatrolStatistics.statistics_date <= end_date
                )
            )
        
        query = query.group_by(PatrolStatistics.street_area)
        
        results = []
        for row in query.all():
            total_vehicles = sum([r.identified_vehicles for r in self.db.query(PatrolStatistics).filter(
                PatrolStatistics.street_area == row.street_area
            ).all()]) or 1
            total_viol = row.total_violations + row.total_no_helmet
            
            results.append({
                'street': row.street_area,
                'record_count': row.record_count,
                'total_violations': row.total_violations,
                'total_no_helmet': row.total_no_helmet,
                'avg_vehicles': int(row.avg_vehicles),
                'intersection_count': row.intersection_count,
                'metrics': {
                    'total_violation_rate': round(total_viol / total_vehicles * 100, 2),
                    'red_light_violation_rate': round(row.total_violations / total_vehicles * 100, 2),
                    'no_helmet_violation_rate': round(row.total_no_helmet / total_vehicles * 100, 2)
                }
            })
        
        return results
    
    def get_trends(self, start_date: str, end_date: str, group_by: str = 'day') -> Dict:
        """获取时间趋势数据"""
        query = self.db.query(
            PatrolStatistics.statistics_date,
            func.sum(PatrolStatistics.red_light_violations).label('violations'),
            func.sum(PatrolStatistics.no_helmet_person_count).label('no_helmet'),
            func.sum(PatrolStatistics.identified_vehicles).label('vehicles')
        ).filter(
            and_(
                PatrolStatistics.statistics_date >= start_date,
                PatrolStatistics.statistics_date <= end_date
            )
        ).group_by(PatrolStatistics.statistics_date).order_by(PatrolStatistics.statistics_date)
        
        dates = []
        values_violations = []
        values_no_helmet = []
        values_vehicles = []
        
        for row in query.all():
            dates.append(row.statistics_date)
            values_violations.append(row.violations)
            values_no_helmet.append(row.no_helmet)
            values_vehicles.append(row.vehicles)
        
        return {
            'dates': dates,
            'violations': values_violations,
            'no_helmet': values_no_helmet,
            'vehicles': values_vehicles
        }
    
    def get_rankings(
        self, 
        ranking_type: str = 'street', 
        metric: str = 'total', 
        limit: int = 10,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
    ) -> List[Dict]:
        """获取排名数据"""
        if ranking_type == 'street':
            stats = self.get_street_stats(start_date=start_date, end_date=end_date)
            
            # 根据指标排序
            if metric == 'red_light':
                stats.sort(key=lambda x: x['total_violations'], reverse=True)
            elif metric == 'no_helmet':
                stats.sort(key=lambda x: x['total_no_helmet'], reverse=True)
            elif metric == 'total':
                stats.sort(key=lambda x: x['metrics']['total_violation_rate'], reverse=True)
            
            return [
                {
                    'rank': i + 1,
                    'name': item['street'],
                    'value': item['total_violations'] if metric == 'red_light' else (
                        item['total_no_helmet'] if metric == 'no_helmet' else 
                        item['metrics']['total_violation_rate']
                    ),
                    'trend': '+0%'
                }
                for i, item in enumerate(stats[:limit])
            ]
        
        elif ranking_type == 'intersection':
            intersections = self.get_intersections(start_date=start_date, end_date=end_date)
            
            if metric == 'red_light':
                intersections.sort(key=lambda x: x['red_light_violations'], reverse=True)
            elif metric == 'no_helmet':
                intersections.sort(key=lambda x: x['no_helmet_person_count'], reverse=True)
            else:
                intersections.sort(key=lambda x: x['metrics']['total_violation_rate'], reverse=True)
            
            return [
                {
                    'rank': i + 1,
                    'name': item['intersection_name'],
                    'street': item['street_area'],
                    'value': item['red_light_violations'] if metric == 'red_light' else (
                        item['no_helmet_person_count'] if metric == 'no_helmet' else
                        item['metrics']['total_violation_rate']
                    ),
                    'red_light': item['red_light_violations'],
                    'no_helmet': item['no_helmet_person_count']
                }
                for i, item in enumerate(intersections[:limit])
            ]
        
        return []
    
    def get_metrics(self, start_date: Optional[str] = None, end_date: Optional[str] = None) -> Dict:
        """获取核心指标"""
        query = self.db.query(
            func.sum(PatrolStatistics.identified_vehicles).label('total_vehicles'),
            func.sum(PatrolStatistics.red_light_violations).label('red_light'),
            func.sum(PatrolStatistics.no_helmet_person_count).label('no_helmet')
        )
        
        if start_date and end_date:
            query = query.filter(
                and_(
                    PatrolStatistics.statistics_date >= start_date,
                    PatrolStatistics.statistics_date <= end_date
                )
            )
        
        result = query.first()
        
        total_vehicles = result.total_vehicles or 1
        total_violations = (result.red_light or 0) + (result.no_helmet or 0)
        
        return {
            'total_vehicles': result.total_vehicles or 0,
            'total_violations': total_violations,
            'red_light_violations': result.red_light or 0,
            'no_helmet_violations': result.no_helmet or 0,
            'red_light_rate': round((result.red_light or 0) / total_vehicles * 100, 2),
            'no_helmet_rate': round((result.no_helmet or 0) / total_vehicles * 100, 2),
            'total_violation_rate': round(total_violations / total_vehicles * 100, 2)
        }
    
    def get_intersection_weekly_trends(
        self,
        intersection_name: str,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
    ) -> List[Dict]:
        """获取路口周趋势数据"""
        from datetime import datetime, timedelta
        
        query = self.db.query(
            PatrolStatistics.statistics_date,
            PatrolStatistics.identified_vehicles,
            PatrolStatistics.red_light_violations,
            PatrolStatistics.no_helmet_person_count
        ).filter(
            PatrolStatistics.intersection_name == intersection_name
        )
        
        if start_date and end_date:
            query = query.filter(
                and_(
                    PatrolStatistics.statistics_date >= start_date,
                    PatrolStatistics.statistics_date <= end_date
                )
            )
        
        query = query.order_by(PatrolStatistics.statistics_date)
        
        results = query.all()
        
        weekly_data = {}
        for row in results:
            date = datetime.strptime(row.statistics_date, '%Y-%m-%d') if isinstance(row.statistics_date, str) else row.statistics_date
            iso_calendar = date.isocalendar()
            week_key = f"{iso_calendar[0]}-W{iso_calendar[1]:02d}"
            
            if week_key not in weekly_data:
                week_start = date - timedelta(days=date.weekday())
                week_end = week_start + timedelta(days=6)
                weekly_data[week_key] = {
                    'week': week_key,
                    'startDate': week_start.strftime('%Y-%m-%d'),
                    'endDate': week_end.strftime('%Y-%m-%d'),
                    'totalVehicles': 0,
                    'redLightViolations': 0,
                    'noHelmetCount': 0
                }
            
            weekly_data[week_key]['totalVehicles'] += row.identified_vehicles or 0
            weekly_data[week_key]['redLightViolations'] += row.red_light_violations or 0
            weekly_data[week_key]['noHelmetCount'] += row.no_helmet_person_count or 0
        
        trends = []
        for week_key in sorted(weekly_data.keys()):
            data = weekly_data[week_key]
            vehicles = data['totalVehicles'] or 1
            trends.append({
                'week': data['week'],
                'startDate': data['startDate'],
                'endDate': data['endDate'],
                'totalVehicles': data['totalVehicles'],
                'totalViolationRate': round((data['redLightViolations'] + data['noHelmetCount']) / vehicles * 100, 2),
                'redLightRate': round(data['redLightViolations'] / vehicles * 100, 2),
                'noHelmetRate': round(data['noHelmetCount'] / vehicles * 100, 2)
            })
        
        return trends
    
    def get_street_weekly_trends(
        self,
        street_area: str,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
    ) -> List[Dict]:
        """获取街道周趋势数据"""
        from datetime import datetime, timedelta
        
        query = self.db.query(
            PatrolStatistics.statistics_date,
            PatrolStatistics.identified_vehicles,
            PatrolStatistics.red_light_violations,
            PatrolStatistics.no_helmet_person_count
        ).filter(
            PatrolStatistics.street_area == street_area
        )
        
        if start_date and end_date:
            query = query.filter(
                and_(
                    PatrolStatistics.statistics_date >= start_date,
                    PatrolStatistics.statistics_date <= end_date
                )
            )
        
        query = query.order_by(PatrolStatistics.statistics_date)
        
        results = query.all()
        
        weekly_data = {}
        for row in results:
            date = datetime.strptime(row.statistics_date, '%Y-%m-%d') if isinstance(row.statistics_date, str) else row.statistics_date
            iso_calendar = date.isocalendar()
            week_key = f"{iso_calendar[0]}-W{iso_calendar[1]:02d}"
            
            if week_key not in weekly_data:
                week_start = date - timedelta(days=date.weekday())
                week_end = week_start + timedelta(days=6)
                weekly_data[week_key] = {
                    'week': week_key,
                    'startDate': week_start.strftime('%Y-%m-%d'),
                    'endDate': week_end.strftime('%Y-%m-%d'),
                    'totalVehicles': 0,
                    'redLightViolations': 0,
                    'noHelmetCount': 0
                }
            
            weekly_data[week_key]['totalVehicles'] += row.identified_vehicles or 0
            weekly_data[week_key]['redLightViolations'] += row.red_light_violations or 0
            weekly_data[week_key]['noHelmetCount'] += row.no_helmet_person_count or 0
        
        trends = []
        for week_key in sorted(weekly_data.keys()):
            data = weekly_data[week_key]
            vehicles = data['totalVehicles'] or 1
            trends.append({
                'week': data['week'],
                'startDate': data['startDate'],
                'endDate': data['endDate'],
                'totalVehicles': data['totalVehicles'],
                'totalViolationRate': round((data['redLightViolations'] + data['noHelmetCount']) / vehicles * 100, 2),
                'redLightRate': round(data['redLightViolations'] / vehicles * 100, 2),
                'noHelmetRate': round(data['noHelmetCount'] / vehicles * 100, 2)
            })
        
        return trends
