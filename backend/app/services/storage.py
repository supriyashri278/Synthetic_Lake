"""
S3/MinIO Storage Service
"""
from minio import Minio
from minio.error import S3Error
from pathlib import Path
import logging
from typing import Optional, BinaryIO

from app.core.config import settings

logger = logging.getLogger(__name__)

# Global MinIO client
minio_client: Optional[Minio] = None


def get_storage_client() -> Minio:
    """Get or create MinIO client"""
    global minio_client
    
    if minio_client is None:
        # Parse endpoint to get host and port
        endpoint = settings.S3_ENDPOINT.replace("http://", "").replace("https://", "")
        
        minio_client = Minio(
            endpoint,
            access_key=settings.S3_ACCESS_KEY,
            secret_key=settings.S3_SECRET_KEY,
            secure=settings.S3_USE_SSL
        )
        logger.info(f"✓ MinIO client initialized: {endpoint}")
    
    return minio_client


async def init_storage():
    """Initialize storage bucket"""
    try:
        client = get_storage_client()
        
        # Check if bucket exists, create if not
        if not client.bucket_exists(settings.S3_BUCKET):
            client.make_bucket(settings.S3_BUCKET)
            logger.info(f"✓ Created bucket: {settings.S3_BUCKET}")
        else:
            logger.info(f"✓ Bucket exists: {settings.S3_BUCKET}")
    
    except S3Error as e:
        logger.error(f"Storage initialization error: {e}")
        raise


def upload_file(file_path: Path, object_name: str) -> str:
    """
    Upload file to S3/MinIO.
    
    Args:
        file_path: Path to local file
        object_name: S3 object key
    
    Returns:
        S3 key of uploaded file
    """
    try:
        client = get_storage_client()
        
        client.fput_object(
            settings.S3_BUCKET,
            object_name,
            str(file_path)
        )
        
        logger.info(f"✓ Uploaded: {object_name}")
        return object_name
    
    except S3Error as e:
        logger.error(f"Upload failed: {e}")
        raise


def generate_presigned_url(object_name: str, expiry_seconds: int = 3600) -> str:
    """
    Generate presigned URL for download.
    
    Args:
        object_name: S3 object key
        expiry_seconds: URL expiry time in seconds (default 1 hour)
    
    Returns:
        Presigned URL
    """
    try:
        client = get_storage_client()
        
        url = client.presigned_get_object(
            settings.S3_BUCKET,
            object_name,
            expires=expiry_seconds
        )
        
        return url
    
    except S3Error as e:
        logger.error(f"Failed to generate presigned URL: {e}")
        raise


def delete_file(object_name: str):
    """
    Delete file from S3/MinIO.
    
    Args:
        object_name: S3 object key
    """
    try:
        client = get_storage_client()
        
        client.remove_object(settings.S3_BUCKET, object_name)
        logger.info(f"✓ Deleted: {object_name}")
    
    except S3Error as e:
        logger.error(f"Delete failed: {e}")
        raise


def file_exists(object_name: str) -> bool:
    """
    Check if file exists in S3/MinIO.
    
    Args:
        object_name: S3 object key
    
    Returns:
        True if file exists
    """
    try:
        client = get_storage_client()
        client.stat_object(settings.S3_BUCKET, object_name)
        return True
    except S3Error:
        return False


def download_file_stream(object_name: str) -> BinaryIO:
    """
    Stream file from S3/MinIO. Caller is responsible for closing the response.
    """
    client = get_storage_client()
    return client.get_object(settings.S3_BUCKET, object_name)

