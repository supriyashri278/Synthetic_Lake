"""Dataset schemas"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime
from app.db.models import DatasetType, JobStatus


class DatasetCreate(BaseModel):
    """Schema for creating a dataset generation job"""
    dataset_type: DatasetType
    spec: Dict[str, Any] = Field(..., description="Generation specification")
    name: Optional[str] = None
    format: str = Field(default="csv", pattern="^(csv|parquet|jsonl|zip)$")


class DatasetResponse(BaseModel):
    """Schema for dataset response"""
    id: int
    name: Optional[str]
    dataset_type: DatasetType
    status: JobStatus
    progress: int
    rows: Optional[int]
    file_size: Optional[int]
    fraud_rate: Optional[float]
    scorecard: Optional[Dict[str, Any]]
    format: Optional[str]
    created_at: datetime
    completed_at: Optional[datetime]
    error_message: Optional[str]
    
    class Config:
        from_attributes = True


class DatasetList(BaseModel):
    """Schema for paginated dataset list"""
    total: int
    datasets: list[DatasetResponse]
    page: int
    page_size: int


class DatasetStatus(BaseModel):
    """Schema for dataset generation status"""
    id: int
    status: JobStatus
    progress: int
    error_message: Optional[str]


class DownloadURL(BaseModel):
    """Schema for download URL response"""
    url: str
    expires_in: int = 3600

