"""
Database models
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, JSON, ForeignKey, Text, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum

from app.db.database import Base


class PlanType(str, enum.Enum):
    """Subscription plan types"""
    FREE = "free"
    PRO = "pro"
    BUSINESS = "business"
    ENTERPRISE = "enterprise"


class DatasetType(str, enum.Enum):
    """Dataset types available for generation"""
    BANK = "bank"
    CREDIT_CARD = "credit_card"
    NSE = "nse"
    SUPPORT = "support"
    COMPLAINTS = "complaints"
    EMAIL = "email"


class JobStatus(str, enum.Enum):
    """Status of dataset generation jobs"""
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class User(Base):
    """User model"""
    __tablename__ = "users"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Authentication
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    
    # Account status
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    is_admin = Column(Boolean, default=False)
    
    # Subscription
    plan = Column(SQLEnum(PlanType), default=PlanType.FREE)
    stripe_customer_id = Column(String(255), unique=True, nullable=True)
    stripe_subscription_id = Column(String(255), nullable=True)
    subscription_ends_at = Column(DateTime, nullable=True)
    
    # Usage tracking
    total_rows_generated = Column(Integer, default=0)
    monthly_rows_used = Column(Integer, default=0)
    last_reset_date = Column(DateTime, default=func.now())
    
    # Timestamps
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    datasets = relationship("Dataset", back_populates="owner", cascade="all, delete-orphan")
    api_keys = relationship("APIKey", back_populates="user", cascade="all, delete-orphan")
    usage_logs = relationship("UsageLog", back_populates="user", cascade="all, delete-orphan")


class Dataset(Base):
    """Dataset model"""
    __tablename__ = "datasets"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Basic info
    name = Column(String(255), index=True)
    dataset_type = Column(SQLEnum(DatasetType))
    
    # Specifications
    spec = Column(JSON)  # Full generation specification as JSON
    
    # Metadata
    rows = Column(Integer, nullable=True)
    fraud_rate = Column(Float, nullable=True)
    file_size = Column(Integer, nullable=True)  # Size in bytes
    file_path = Column(String(512), nullable=True)  # S3 key or file path
    format = Column(String(50))  # csv, parquet, jsonl, zip
    
    # Job status
    status = Column(SQLEnum(JobStatus), default=JobStatus.PENDING, index=True)
    job_id = Column(String(255), unique=True, nullable=True)
    error_message = Column(Text, nullable=True)
    progress = Column(Integer, default=0)  # 0-100 percentage
    
    # Quality metrics
    scorecard = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=func.now())
    completed_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Foreign key
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Relationships
    owner = relationship("User", back_populates="datasets")


class APIKey(Base):
    """API Key model for programmatic access"""
    __tablename__ = "api_keys"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Key info
    key = Column(String(255), unique=True, index=True, nullable=False)
    name = Column(String(255))
    is_active = Column(Boolean, default=True)
    last_used_at = Column(DateTime, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=func.now())
    expires_at = Column(DateTime, nullable=True)
    
    # Foreign key
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="api_keys")


class UsageLog(Base):
    """Usage log model for tracking user actions"""
    __tablename__ = "usage_logs"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Action info
    action = Column(String(100))  # generate, download, export
    rows_generated = Column(Integer, default=0)
    dataset_type = Column(String(50), nullable=True)
    
    # Timestamp
    timestamp = Column(DateTime, default=func.now(), index=True)
    
    # Foreign keys
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="usage_logs")

