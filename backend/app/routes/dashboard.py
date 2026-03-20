from fastapi import APIRouter, HTTPException, Query, Depends
from typing import List
from datetime import datetime, timedelta
from app.database import mongo_client
from app.utils.auth import get_db_name_from_token
from pydantic import BaseModel

router = APIRouter()

# Modelos de respuesta
class SummaryStats(BaseModel):
    total: int
    approved: int
    pending: int
    rejected: int
    approved_percentage: float
    pending_percentage: float
    rejected_percentage: float

class StatusTrend(BaseModel):
    date: str
    approved: int
    pending: int
    rejected: int
    total: int

class TopQuestion(BaseModel):
    question: str
    count: int

class UsagePoint(BaseModel):
    date: str
    usage: int

class TopSource(BaseModel):
    source: str
    count: int
    percentage: float

class DashboardResponse(BaseModel):
    summary: SummaryStats
    status_trends: List[StatusTrend]
    top_questions: List[TopQuestion]
    usage_over_time: List[UsagePoint]
    top_sources: List[TopSource]

async def fetch_aggregation(collection, pipeline):
    cursor = await collection.aggregate(pipeline)
    return [doc async for doc in cursor]

@router.get("/top-questions")
async def get_top_questions(
    days: int = Query(30, ge=1, le=365),
    limit: int = Query(5, ge=1, le=20),
    db_name: str = Depends(get_db_name_from_token),
):
    try:
        collection = mongo_client[db_name]["learning"]
        start_date = datetime.now() - timedelta(days=days)
        pipeline = [
            {"$match": {"metadata.date": {"$gte": start_date.strftime("%Y-%m-%d")}}},
            {"$group": {
                "_id": "$metadata.question",
                "count": {"$sum": "$metadata.usage_count"}
            }},
            {"$sort": {"count": -1}},
            {"$limit": limit},
            {"$project": {
                "_id": 0,
                "question": "$_id",
                "count": 1
            }}
        ]
        return await fetch_aggregation(collection, pipeline)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving top questions: {str(e)}")

@router.get("/usage-trends")
async def get_usage_trends(
    days: int = Query(30, ge=1, le=365),
    db_name: str = Depends(get_db_name_from_token),
):
    try:
        collection = mongo_client[db_name]["learning"]
        start_date = datetime.now() - timedelta(days=days)
        pipeline = [
            {"$match": {"metadata.date": {"$gte": start_date.strftime("%Y-%m-%d")}}},
            {"$group": {
                "_id": "$metadata.date",
                "usage": {"$sum": "$metadata.usage_count"}
            }},
            {"$sort": {"_id": 1}},
            {"$project": {
                "_id": 0,
                "date": "$_id",
                "usage": 1
            }}
        ]
        return await fetch_aggregation(collection, pipeline)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving usage trends: {str(e)}")

@router.get("/top-sources")
async def get_top_sources(
    days: int = Query(30, ge=1, le=365),
    limit: int = Query(5, ge=1, le=20),
    db_name: str = Depends(get_db_name_from_token),
):
    try:
        collection = mongo_client[db_name]["learning"]
        start_date = datetime.now() - timedelta(days=days)
        pipeline = [
            {"$match": {"metadata.date": {"$gte": start_date.strftime("%Y-%m-%d")}}},
            {"$group": {
                "_id": "$metadata.source",
                "count": {"$sum": "$metadata.usage_count"}
            }},
            {"$sort": {"count": -1}},
            {"$limit": limit}
        ]
        result = await fetch_aggregation(collection, pipeline)
        total_usage = sum(item["count"] for item in result)
        return [
            {
                "source": item["_id"],
                "count": item["count"],
                "percentage": round((item["count"] / total_usage) * 100, 1) if total_usage else 0
            }
            for item in result
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving top sources: {str(e)}")

@router.get("/status-trends")
async def get_status_trends(
    days: int = Query(30, ge=1, le=365, description="Number of days to look back"),
    db_name: str = Depends(get_db_name_from_token),
):
    """
    Get trend of approved, pending, and rejected statuses over time
    """
    try:
        collection = mongo_client[db_name]["learning"]
        start_date = datetime.now() - timedelta(days=days)

        pipeline = [
            {"$match": {"metadata.date": {"$gte": start_date.strftime("%Y-%m-%d")}}},
            {"$group": {
                "_id": "$metadata.date",
                "approved": {"$sum": {"$cond": [{"$eq": ["$metadata.status", "approved"]}, 1, 0]}},
                "pending": {"$sum": {"$cond": [{"$eq": ["$metadata.status", "pending"]}, 1, 0]}},
                "rejected": {"$sum": {"$cond": [{"$eq": ["$metadata.status", "rejected"]}, 1, 0]}},
                "total": {"$sum": 1}
            }},
            {"$sort": {"_id": 1}},
            {"$project": {
                "_id": 0,
                "date": "$_id",
                "approved": 1,
                "pending": 1,
                "rejected": 1,
                "total": 1
            }}
        ]

        return await fetch_aggregation(collection, pipeline)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving status trends: {str(e)}")
