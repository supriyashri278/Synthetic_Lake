"""
Main Generation Pipeline
Ported from Project_SDG notebook Cell 22
"""
import pandas as pd
import hashlib
import json
from pathlib import Path
from typing import Dict, Any, Tuple, Optional, Callable
import logging

from .bank import generate_bank_transactions
from .credit_card import generate_creditcard_transactions
from .nse import generate_nse_ohlcv
from .modifiers import inject_fraud_patterns, apply_weekend_spike, rebalance_merchants

logger = logging.getLogger(__name__)


def generate_dataset(
    spec: Dict[str, Any],
    progress_callback: Optional[Callable[[int], None]] = None
) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Main pipeline to generate synthetic datasets.
    
    Args:
        spec: Complete specification dictionary containing:
            - dataset_type: Type of dataset (bank, credit_card, nse)
            - rows: Number of rows to generate
            - fraud_rate: Fraud rate (0-1)
            - merchant_mix: Merchant distribution (optional)
            - anomalies: Anomaly flags (optional)
            - weekend_intensity: Weekend spike multiplier (optional)
        progress_callback: Optional callback function to report progress (0-100)
    
    Returns:
        Tuple of (DataFrame, scorecard_dict)
    """
    dataset_type = spec.get("dataset_type", "bank")
    rows = spec.get("rows", 50000)
    
    logger.info(f"Starting generation: {dataset_type} dataset with {rows} rows")
    
    # Report progress: Starting
    if progress_callback:
        progress_callback(10)
    
    # Step 1: Generate base data (40% progress)
    try:
        if dataset_type == "bank":
            df = generate_bank_transactions(spec)
        elif dataset_type == "credit_card":
            df = generate_creditcard_transactions(spec)
        elif dataset_type == "nse":
            df = generate_nse_ohlcv(spec)
        else:
            raise ValueError(f"Unknown dataset type: {dataset_type}")
        
        logger.info(f"Base generation complete: {len(df)} rows")
        if progress_callback:
            progress_callback(50)
    
    except Exception as e:
        logger.error(f"Generation failed: {str(e)}")
        raise
    
    # Step 2: Apply modifiers (for non-NSE datasets) (30% progress)
    if dataset_type != "nse":
        # Merchant rebalancing
        merchant_mix = spec.get("merchant_mix")
        if merchant_mix:
            df = rebalance_merchants(df, merchant_mix)
            logger.info("Applied merchant rebalancing")
        
        # Weekend spike
        if spec.get("anomalies", {}).get("weekend_spike", False):
            intensity = spec.get("weekend_intensity", 1.7)
            df = apply_weekend_spike(df, intensity)
            logger.info(f"Applied weekend spike (intensity={intensity})")
        
        if progress_callback:
            progress_callback(70)
        
        # Fraud injection
        fraud_rate = float(spec.get("fraud_rate", 0.0))
        if fraud_rate > 0:
            df = inject_fraud_patterns(
                df,
                fraud_rate=fraud_rate,
                seed=int(spec.get("seed", 42)),
            )
            logger.info(f"Injected feature-backed fraud scenarios at rate {fraud_rate:.2%}")
        else:
            # Keep the output schema stable when fraud injection is disabled.
            df["label_fraud"] = 0
            df["fraud_pattern"] = "legitimate"
    
    if progress_callback:
        progress_callback(85)
    
    # Step 3: Generate scorecard (15% progress)
    scorecard = generate_scorecard(df, spec)
    logger.info("Generated scorecard")
    
    if progress_callback:
        progress_callback(100)
    
    logger.info(f"✓ Generation complete: {len(df)} rows")
    
    return df, scorecard


def generate_scorecard(df: pd.DataFrame, spec: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generate quality scorecard for dataset.
    
    Args:
        df: Generated DataFrame
        spec: Generation specification
    
    Returns:
        Dictionary with quality metrics
    """
    scorecard = {
        "requested_rows": spec.get("rows"),
        "actual_rows": len(df),
        "columns": list(df.columns),
        "dataset_type": spec.get("dataset_type"),
    }
    
    # Fraud metrics
    if "label_fraud" in df.columns:
        actual_fraud = float(df["label_fraud"].mean())
        requested_fraud = spec.get("fraud_rate", 0.0)
        scorecard.update({
            "fraud_rate_actual": round(actual_fraud, 4),
            "fraud_rate_requested": round(float(requested_fraud), 4),
            "fraud_rows": int(df["label_fraud"].sum()),
            "fraud_pattern_distribution": {
                str(k): int(v) for k, v in df["fraud_pattern"].value_counts().to_dict().items()
            } if "fraud_pattern" in df.columns else {},
        })
    
    # Amount statistics
    if "amount" in df.columns:
        scorecard["amount_stats"] = {
            "mean": round(float(df["amount"].mean()), 2),
            "std": round(float(df["amount"].std()), 2),
            "min": round(float(df["amount"].min()), 2),
            "max": round(float(df["amount"].max()), 2),
            "median": round(float(df["amount"].median()), 2),
        }
    
    # Merchant distribution
    if "merchant_category" in df.columns:
        dist = df["merchant_category"].value_counts(normalize=True).to_dict()
        scorecard["merchant_distribution"] = {k: round(v, 3) for k, v in dist.items()}
    
    # Channel distribution
    if "channel" in df.columns:
        dist = df["channel"].value_counts(normalize=True).to_dict()
        scorecard["channel_distribution"] = {k: round(v, 3) for k, v in dist.items()}
    
    # Timestamps
    if "timestamp" in df.columns:
        try:
            ts = pd.to_datetime(df["timestamp"])
            scorecard["time_range"] = {
                "start": str(ts.min()),
                "end": str(ts.max()),
                "span_days": (ts.max() - ts.min()).days,
            }
        except Exception:
            pass
    
    # Status
    scorecard["status"] = "ok"
    scorecard["generated_at"] = pd.Timestamp.now().isoformat()
    
    # Integrity hash
    score_text = json.dumps({
        "rows": scorecard["actual_rows"],
        "fraud": scorecard.get("fraud_rate_actual", 0)
    }, sort_keys=True)
    scorecard["integrity_hash"] = hashlib.sha256(score_text.encode()).hexdigest()[:12]
    
    return scorecard


def save_dataset(
    df: pd.DataFrame,
    output_path: Path,
    format: str = "csv"
) -> int:
    """
    Save dataset to file.
    
    Args:
        df: DataFrame to save
        output_path: Path to save file
        format: Output format (csv, parquet, jsonl)
    
    Returns:
        File size in bytes
    """
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    if format == "csv":
        df.to_csv(output_path, index=False)
    elif format == "parquet":
        df.to_parquet(output_path, index=False)
    elif format == "jsonl":
        df.to_json(output_path, orient="records", lines=True)
    else:
        raise ValueError(f"Unsupported format: {format}")
    
    return output_path.stat().st_size

