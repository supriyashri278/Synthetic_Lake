"""
Analytics endpoints
"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta

from app.core.security import get_current_user
from app.db.database import get_db
from app.db.models import User, Dataset, UsageLog, JobStatus

router = APIRouter()


@router.get("/overview")
async def get_overview(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get analytics overview"""
    # Total datasets
    total_datasets_result = await db.execute(
        select(func.count()).select_from(Dataset).filter(
            Dataset.user_id == current_user.id
        )
    )
    total_datasets = total_datasets_result.scalar()
    
    # Completed datasets
    completed_result = await db.execute(
        select(func.count()).select_from(Dataset).filter(
            Dataset.user_id == current_user.id,
            Dataset.status == JobStatus.COMPLETED
        )
    )
    completed_datasets = completed_result.scalar()
    
    # Average fraud rate
    fraud_result = await db.execute(
        select(func.avg(Dataset.fraud_rate)).select_from(Dataset).filter(
            Dataset.user_id == current_user.id,
            Dataset.status == JobStatus.COMPLETED,
            Dataset.fraud_rate.isnot(None)
        )
    )
    avg_fraud_rate = fraud_result.scalar() or 0
    
    return {
        "total_rows_generated": current_user.total_rows_generated,
        "monthly_rows_used": current_user.monthly_rows_used,
        "total_datasets": total_datasets,
        "completed_datasets": completed_datasets,
        "avg_fraud_rate": round(float(avg_fraud_rate), 4) if avg_fraud_rate else 0
    }


@router.get("/usage-history")
async def get_usage_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get usage history for the last 30 days"""
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    result = await db.execute(
        select(
            func.date(UsageLog.timestamp).label("date"),
            func.sum(UsageLog.rows_generated).label("rows")
        ).filter(
            UsageLog.user_id == current_user.id,
            UsageLog.timestamp >= thirty_days_ago
        ).group_by(
            func.date(UsageLog.timestamp)
        ).order_by(
            func.date(UsageLog.timestamp)
        )
    )
    
    history = [{"date": str(row.date), "rows": int(row.rows)} for row in result]
    
    return {"history": history}

