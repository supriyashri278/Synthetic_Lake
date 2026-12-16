"""
Bank Transaction Generator
Ported from Project_SDG notebook Cell 6
"""
import pandas as pd
import numpy as np
import time
from typing import Dict, Any

from .constants import GLOBAL_MERCHANTS


def generate_bank_transactions(spec: Dict[str, Any]) -> pd.DataFrame:
    """
    Generate synthetic bank transaction data.
    
    Args:
        spec: Configuration dictionary with:
            - rows: Number of transactions
            - start_date: Start date string
            - end_date: End date string
            - seed: Random seed
            - merchant_mix: Dict of merchant category distributions
            - channels: Dict of channel distributions
    
    Returns:
        DataFrame with bank transactions
    """
    np.random.seed(spec.get("seed", 42))
    
    rows = int(spec.get("rows", 50000))
    
    # Date range
    start_date = pd.to_datetime(spec.get("start_date", "2024-01-01"))
    end_date = pd.to_datetime(spec.get("end_date", "2024-12-31"))
    total_minutes = int((end_date - start_date).total_seconds() // 60) + 1
    
    # Generate timestamps
    timestamps = start_date + pd.to_timedelta(
        np.random.randint(0, total_minutes, size=rows), unit="m"
    )
    
    # Generate amounts (exponential distribution)
    amounts = np.random.exponential(scale=500, size=rows).round(2)
    
    # Merchant categories
    merchant_mix = spec.get("merchant_mix", {
        "food": 0.25,
        "groceries": 0.25,
        "utilities": 0.2,
        "rent": 0.1,
        "others": 0.2
    })
    cats = list(merchant_mix.keys())
    probs = np.array(list(merchant_mix.values()), dtype=float)
    probs = probs / probs.sum()
    
    merchant_cat = np.random.choice(cats, size=rows, p=probs)
    merchant = [np.random.choice(GLOBAL_MERCHANTS.get(c, ["Misc"])) for c in merchant_cat]
    
    # Payment channels
    channels = spec.get('channels', {"upi": 0.45, "card": 0.3, "neft": 0.25})
    ch_keys = list(channels.keys())
    ch_probs = np.array(list(channels.values()), dtype=float)
    ch_probs /= ch_probs.sum()
    
    channel = np.random.choice(ch_keys, size=rows, p=ch_probs)
    
    # Build DataFrame
    df = pd.DataFrame({
        "tx_id": [f"TX_{time.time_ns()}_{i}" for i in range(rows)],
        "user_id": np.random.randint(1000, 5000, size=rows),
        "timestamp": timestamps,
        "amount": amounts,
        "channel": channel,
        "merchant_category": merchant_cat,
        "merchant": merchant,
        "label_fraud": 0
    })
    
    return df

