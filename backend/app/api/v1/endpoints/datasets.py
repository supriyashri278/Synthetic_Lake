"""Dataset endpoints"""
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import StreamingResponse
from starlette.background import BackgroundTask
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, delete

from app.core.security import get_current_user
from app.db.database import get_db
from app.db.models import User, Dataset, JobStatus, PlanType, UsageLog
from app.schemas.dataset import (
    DatasetCreate,
    DatasetResponse,
    DatasetList,
    DatasetStatus,
)
from app.workers.tasks import generate_dataset_task
from app.services.storage import download_file_stream
from app.core.config import settings

router = APIRouter()


def check_user_limits(user: User, requested_rows: int) -> bool:
    """Check if user has sufficient quota"""
    # Check monthly limit
    if user.plan == PlanType.FREE:
        monthly_limit = settings.FREE_PLAN_LIMIT
        per_dataset_limit = settings.FREE_MAX_ROWS_PER_DATASET
    elif user.plan == PlanType.PRO:
        monthly_limit = settings.PRO_PLAN_LIMIT
        per_dataset_limit = settings.PRO_MAX_ROWS_PER_DATASET
    elif user.plan == PlanType.BUSINESS:
        monthly_limit = settings.BUSINESS_PLAN_LIMIT
        per_dataset_limit = settings.BUSINESS_MAX_ROWS_PER_DATASET
    else:  # ENTERPRISE
        return True  # Unlimited
    
    # Check monthly usage
    if user.monthly_rows_used + requested_rows > monthly_limit:
        return False
    
    # Check per-dataset limit
    if requested_rows > per_dataset_limit:
        return False
    
    return True


@router.post("/generate", response_model=DatasetResponse, status_code=status.HTTP_202_ACCEPTED)
async def create_dataset_generation(
    request: DatasetCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a dataset generation job.
    Returns immediately with job info, actual generation happens in background.
    """
    # Validate spec
    spec = request.spec
    requested_rows = spec.get("rows", 50000)
    
    # Check user limits
    if not check_user_limits(current_user, requested_rows):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Insufficient quota. Plan: {current_user.plan.value}, "
                   f"Monthly used: {current_user.monthly_rows_used}, "
                   f"Requested: {requested_rows}"
        )
    
    # Add dataset_type to spec if not present
    spec["dataset_type"] = request.dataset_type.value
    spec["format"] = request.format
    
    # Create dataset record
    dataset = Dataset(
        user_id=current_user.id,
        name=request.name or f"{request.dataset_type.value}_dataset",
        dataset_type=request.dataset_type,
        spec=spec,
        status=JobStatus.PENDING,
        format=request.format,
        progress=0
    )
    
    db.add(dataset)
    await db.commit()
    await db.refresh(dataset)
    
    # Queue background task
    task = generate_dataset_task.delay(dataset.id, spec)
    dataset.job_id = task.id
    await db.commit()
    
    return dataset


@router.get("", response_model=DatasetList)
async def list_datasets(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[JobStatus] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's datasets with pagination"""
    # Build query
    query = select(Dataset).filter(Dataset.user_id == current_user.id)
    
    if status_filter:
        query = query.filter(Dataset.status == status_filter)
    
    # Get total count
    count_query = select(func.count()).select_from(Dataset).filter(
        Dataset.user_id == current_user.id
    )
    if status_filter:
        count_query = count_query.filter(Dataset.status == status_filter)
    
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Get paginated results
    query = query.order_by(desc(Dataset.created_at))
    query = query.offset((page - 1) * page_size).limit(page_size)
    
    result = await db.execute(query)
    datasets = result.scalars().all()
    
    return {
        "total": total,
        "datasets": datasets,
        "page": page,
        "page_size": page_size
    }


@router.get("/{dataset_id}", response_model=DatasetResponse)
async def get_dataset(
    dataset_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get dataset details"""
    result = await db.execute(
        select(Dataset).filter(
            Dataset.id == dataset_id,
            Dataset.user_id == current_user.id
        )
    )
    dataset = result.scalar_one_or_none()
    
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
    
    return dataset


@router.get("/{dataset_id}/status", response_model=DatasetStatus)
async def get_dataset_status(
    dataset_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get dataset generation status"""
    result = await db.execute(
        select(Dataset).filter(
            Dataset.id == dataset_id,
            Dataset.user_id == current_user.id
        )
    )
    dataset = result.scalar_one_or_none()
    
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
    
    return {
        "id": dataset.id,
        "status": dataset.status,
        "progress": dataset.progress,
        "error_message": dataset.error_message
    }


@router.get("/{dataset_id}/download")
async def download_dataset_file(
    dataset_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Stream dataset download through the API"""
    result = await db.execute(
        select(Dataset).filter(
            Dataset.id == dataset_id,
            Dataset.user_id == current_user.id
        )
    )
    dataset = result.scalar_one_or_none()
    
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
    
    if dataset.status != JobStatus.COMPLETED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Dataset not ready. Current status: {dataset.status.value}"
        )
    
    if not dataset.file_path:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="File path not found"
        )
    
    stream = download_file_stream(dataset.file_path)
    filename = dataset.name or Path(dataset.file_path).name

    def file_iterator():
        try:
            for chunk in stream.stream(32 * 1024):
                yield chunk
        finally:
            stream.close()

    return StreamingResponse(
        file_iterator(),
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        },
        background=BackgroundTask(stream.close)
    )


@router.delete("/{dataset_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_dataset(
    dataset_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a dataset"""
    result = await db.execute(
        select(Dataset).filter(
            Dataset.id == dataset_id,
            Dataset.user_id == current_user.id
        )
    )
    dataset = result.scalar_one_or_none()
    
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
    
    await db.execute(
        delete(UsageLog).where(UsageLog.dataset_id == dataset.id)
    )
    await db.delete(dataset)
    await db.commit()
    
    return None

