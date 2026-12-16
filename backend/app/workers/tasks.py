"""
Celery tasks for background dataset generation
"""
import logging
from pathlib import Path
from datetime import datetime
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker, Session

from app.workers.celery_app import celery_app
from app.generators.pipeline import generate_dataset, save_dataset
from app.services.storage import upload_file
from app.core.config import settings
from app.db.models import Dataset, User, JobStatus, UsageLog

logger = logging.getLogger(__name__)

# Create SYNCHRONOUS engine for Celery (workers run in different process)
DATABASE_URL = settings.DATABASE_URL
# Convert async URL to sync URL
if DATABASE_URL.startswith("postgresql+asyncpg://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://", 1)
elif DATABASE_URL.startswith("postgres+asyncpg://"):
    DATABASE_URL = DATABASE_URL.replace("postgres+asyncpg://", "postgres://", 1)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(engine, class_=Session, expire_on_commit=False)


@celery_app.task(bind=True, name="generate_dataset_task")
def generate_dataset_task(self, dataset_id: int, spec: dict):
    """
    Background task to generate dataset.
    
    Args:
        dataset_id: Database ID of dataset record
        spec: Generation specification dictionary
    """
    logger.info(f"Starting dataset generation: ID={dataset_id}")
    
    with SessionLocal() as session:
        try:
            # Get dataset record
            dataset = session.execute(
                select(Dataset).filter(Dataset.id == dataset_id)
            ).scalar_one_or_none()
            
            if not dataset:
                logger.error(f"Dataset {dataset_id} not found")
                return
            
            # Update status to processing
            dataset.status = JobStatus.PROCESSING
            dataset.progress = 5
            session.commit()
            
            # Progress callback
            def progress_callback(progress: int):
                self.update_state(
                    state="PROGRESS",
                    meta={"current": progress, "total": 100}
                )
            
            # Generate dataset
            df, scorecard = generate_dataset(spec, progress_callback=progress_callback)
            
            # Save to file
            output_dir = settings.OUTPUT_DIR / f"user_{dataset.user_id}"
            output_dir.mkdir(parents=True, exist_ok=True)
            
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            format_ext = spec.get("format", "csv")
            filename = f"dataset_{dataset_id}_{timestamp}.{format_ext}"
            file_path = output_dir / filename
            
            file_size = save_dataset(df, file_path, format=format_ext)
            logger.info(f"Saved dataset to {file_path} ({file_size} bytes)")
            
            # Upload to S3
            s3_key = f"datasets/user_{dataset.user_id}/{filename}"
            upload_file(file_path, s3_key)
            logger.info(f"Uploaded to S3: {s3_key}")
            
            # Update dataset record
            dataset.status = JobStatus.COMPLETED
            dataset.progress = 100
            dataset.rows = len(df)
            dataset.file_size = file_size
            dataset.file_path = s3_key
            dataset.scorecard = scorecard
            dataset.completed_at = datetime.utcnow()
            
            # Update user usage
            user = session.execute(
                select(User).filter(User.id == dataset.user_id)
            ).scalar_one_or_none()
            
            if user:
                user.total_rows_generated += len(df)
                user.monthly_rows_used += len(df)
            
            # Log usage
            usage_log = UsageLog(
                user_id=dataset.user_id,
                dataset_id=dataset.id,
                action="generate",
                rows_generated=len(df),
                dataset_type=spec.get("dataset_type")
            )
            session.add(usage_log)
            
            session.commit()
            
            logger.info(f"✓ Dataset generation complete: ID={dataset_id}")
            
            # Clean up local file
            file_path.unlink(missing_ok=True)
            
        except Exception as e:
            logger.error(f"Generation failed for dataset {dataset_id}: {str(e)}", exc_info=True)
            
            # Update dataset with error
            dataset = session.execute(
                select(Dataset).filter(Dataset.id == dataset_id)
            ).scalar_one_or_none()
            
            if dataset:
                dataset.status = JobStatus.FAILED
                dataset.error_message = str(e)
                session.commit()
            
            raise
    
    return {"dataset_id": dataset_id, "status": "completed"}
