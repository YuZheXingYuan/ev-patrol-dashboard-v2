"""
API 路由定义
"""
from fastapi import APIRouter, Query, Depends
from sqlalchemy.orm import Session
from typing import Optional
from ..db.database import get_db
from ..services.data_service import DataService

router = APIRouter()


@router.get("/intersections")
def get_intersections(
    street: Optional[str] = Query(None, description="街道筛选"),
    startDate: Optional[str] = Query(None, description="开始日期"),
    endDate: Optional[str] = Query(None, description="结束日期"),
    db: Session = Depends(get_db)
):
    """获取路口数据"""
    service = DataService(db)
    data = service.get_intersections(
        street=street,
        start_date=startDate,
        end_date=endDate
    )
    return {
        'code': 200,
        'data': data
    }


@router.get("/streets/stats")
def get_street_stats(
    startDate: Optional[str] = Query(None, description="开始日期"),
    endDate: Optional[str] = Query(None, description="结束日期"),
    db: Session = Depends(get_db)
):
    """获取街道统计数据"""
    service = DataService(db)
    data = service.get_street_stats(
        start_date=startDate,
        end_date=endDate
    )
    return {
        'code': 200,
        'data': data
    }


@router.get("/trends")
def get_trends(
    startDate: str = Query(..., description="开始日期"),
    endDate: str = Query(..., description="结束日期"),
    groupBy: str = Query('day', description="分组方式：day/week/month"),
    db: Session = Depends(get_db)
):
    """获取时间趋势数据"""
    service = DataService(db)
    data = service.get_trends(
        start_date=startDate,
        end_date=endDate,
        group_by=groupBy
    )
    return {
        'code': 200,
        'data': data
    }


@router.get("/rankings")
def get_rankings(
    type: str = Query('street', description="类型：street/intersection"),
    metric: str = Query('total', description="指标：red_light/no_helmet/total"),
    limit: int = Query(10, description="返回数量"),
    startDate: Optional[str] = Query(None, description="开始日期"),
    endDate: Optional[str] = Query(None, description="结束日期"),
    db: Session = Depends(get_db)
):
    """获取排名数据"""
    service = DataService(db)
    data = service.get_rankings(
        ranking_type=type,
        metric=metric,
        limit=limit,
        start_date=startDate,
        end_date=endDate
    )
    return {
        'code': 200,
        'data': data
    }


@router.get("/metrics")
def get_metrics(
    startDate: Optional[str] = Query(None, description="开始日期"),
    endDate: Optional[str] = Query(None, description="结束日期"),
    db: Session = Depends(get_db)
):
    """获取核心指标"""
    service = DataService(db)
    data = service.get_metrics(
        start_date=startDate,
        end_date=endDate
    )
    return {
        'code': 200,
        'data': data
    }


@router.get("/trends/intersection")
def get_intersection_trends(
    intersection_name: str = Query(..., description="路口名称"),
    startDate: Optional[str] = Query(None, description="开始日期"),
    endDate: Optional[str] = Query(None, description="结束日期"),
    db: Session = Depends(get_db)
):
    """获取路口周趋势数据"""
    service = DataService(db)
    data = service.get_intersection_weekly_trends(
        intersection_name=intersection_name,
        start_date=startDate,
        end_date=endDate
    )
    return {
        'code': 200,
        'data': data
    }


@router.get("/trends/street")
def get_street_trends(
    street_area: str = Query(..., description="街道区域"),
    startDate: Optional[str] = Query(None, description="开始日期"),
    endDate: Optional[str] = Query(None, description="结束日期"),
    db: Session = Depends(get_db)
):
    """获取街道周趋势数据"""
    service = DataService(db)
    data = service.get_street_weekly_trends(
        street_area=street_area,
        start_date=startDate,
        end_date=endDate
    )
    return {
        'code': 200,
        'data': data
    }
