"""
Data modifiers and post-processing functions
Ported from Project_SDG notebook Cells 9-11
"""
import pandas as pd
import numpy as np
from typing import Dict, Any

from .constants import GLOBAL_MERCHANTS


def rebalance_merchants(df: pd.DataFrame, merchant_mix: Dict[str, float]) -> pd.DataFrame:
    """
    Rebalance merchant distribution in dataset.
    Ported from Cell 9.
    
    Args:
        df: DataFrame with merchant_category column
        merchant_mix: Dict with target distribution
    
    Returns:
        DataFrame with rebalanced merchants
    """
    if "merchant_category" not in df.columns:
        return df
    
    cats = list(merchant_mix.keys())
    probs = np.array(list(merchant_mix.values()), dtype=float)
    probs /= probs.sum()
    
    df["merchant_category"] = np.random.choice(cats, size=len(df), p=probs)
    df["merchant"] = [np.random.choice(GLOBAL_MERCHANTS[c]) for c in df["merchant_category"]]
    
    return df


def apply_weekend_spike(df: pd.DataFrame, intensity: float = 1.7) -> pd.DataFrame:
    """
    Apply weekend spending spike modifier.
    Ported from Cell 10.
    
    Args:
        df: DataFrame with timestamp and amount columns
        intensity: Multiplier for weekend amounts
    
    Returns:
        DataFrame with weekend spike applied
    """
    if "timestamp" not in df.columns or "amount" not in df.columns:
        return df
    
    ts = pd.to_datetime(df["timestamp"])
    weekend_idx = ts.dt.dayofweek >= 5  # Saturday=5, Sunday=6
    
    df.loc[weekend_idx, "amount"] = (df.loc[weekend_idx, "amount"] * intensity).round(2)
    return df


def inject_fraud_patterns(
    df: pd.DataFrame,
    fraud_rate: float,
    seed: int = 42,
) -> pd.DataFrame:
    """Inject labelled, feature-backed fraud scenarios into transactions.

    This is a controllable synthetic scenario generator, not a model and not
    evidence that the generated patterns match real-world fraud prevalence.
    The requested fraud rate is exact up to integer rounding.
    """
    if not 0 <= fraud_rate <= 1:
        raise ValueError("fraud_rate must be between 0 and 1")

    result = df.copy()
    rng = np.random.default_rng(seed)
    n_rows = len(result)
    n_fraud = int(round(n_rows * fraud_rate))

    result["label_fraud"] = 0
    result["fraud_pattern"] = "legitimate"
    if n_fraud == 0 or n_rows == 0:
        return result

    fraud_indices = rng.choice(result.index.to_numpy(), size=n_fraud, replace=False)
    patterns = np.array([
        "high_amount", "night_activity", "risky_merchant",
        "card_not_present", "velocity_burst",
    ])
    # Keep scenarios reasonably balanced while preserving the exact fraud count.
    assigned_patterns = np.resize(patterns, n_fraud)
    rng.shuffle(assigned_patterns)

    risky_categories = [c for c in ("luxury", "electronics", "travel", "retail")
                        if c in GLOBAL_MERCHANTS]

    for pattern in patterns:
        idx = fraud_indices[assigned_patterns == pattern]
        if len(idx) == 0:
            continue

        if pattern == "high_amount" and "amount" in result.columns:
            result.loc[idx, "amount"] = (
                result.loc[idx, "amount"].astype(float)
                * rng.uniform(8.0, 15.0, size=len(idx))
            ).round(2)

        elif pattern == "night_activity" and "timestamp" in result.columns:
            ts = pd.to_datetime(result.loc[idx, "timestamp"])
            night_hours = rng.integers(0, 5, size=len(idx))
            result.loc[idx, "timestamp"] = [
                value.replace(hour=int(hour), minute=int(rng.integers(0, 60)), second=0)
                for value, hour in zip(ts, night_hours)
            ]

        elif pattern == "risky_merchant" and "merchant_category" in result.columns:
            if risky_categories:
                cats = rng.choice(risky_categories, size=len(idx))
                result.loc[idx, "merchant_category"] = cats
                if "merchant" in result.columns:
                    result.loc[idx, "merchant"] = [
                        rng.choice(GLOBAL_MERCHANTS.get(cat, ["Misc"])) for cat in cats
                    ]
            if "amount" in result.columns:
                result.loc[idx, "amount"] = np.maximum(
                    result.loc[idx, "amount"].astype(float),
                    rng.uniform(2500, 12000, size=len(idx)),
                ).round(2)

        elif pattern == "card_not_present":
            if "card_present_flag" in result.columns:
                result.loc[idx, "card_present_flag"] = 0
            if "device" in result.columns:
                result.loc[idx, "device"] = rng.choice(["mobile", "desktop"], size=len(idx))
            if "channel" in result.columns:
                result.loc[idx, "channel"] = "card"

        elif pattern == "velocity_burst":
            # Create short bursts for the same account. Grouping selected rows
            # makes velocity features learnable without changing the row count.
            if "user_id" in result.columns and "timestamp" in result.columns:
                chunks = np.array_split(idx, max(1, int(np.ceil(len(idx) / 3))))
                for chunk in chunks:
                    if len(chunk) < 2:
                        continue
                    account_id = result.loc[chunk[0], "user_id"]
                    base_time = pd.to_datetime(result.loc[chunk[0], "timestamp"])
                    result.loc[chunk, "user_id"] = account_id
                    result.loc[chunk, "timestamp"] = [
                        base_time + pd.Timedelta(seconds=int(offset))
                        for offset in rng.integers(0, 240, size=len(chunk))
                    ]
            if "amount" in result.columns:
                result.loc[idx, "amount"] = (
                    result.loc[idx, "amount"].astype(float)
                    * rng.uniform(2.0, 5.0, size=len(idx))
                ).round(2)

    result.loc[fraud_indices, "label_fraud"] = 1
    result.loc[fraud_indices, "fraud_pattern"] = assigned_patterns
    return result


def adjust_fraud_rate(df: pd.DataFrame, fraud_rate: float) -> pd.DataFrame:
    """Backward-compatible wrapper; new code should pass an explicit seed."""
    return inject_fraud_patterns(df, fraud_rate=fraud_rate, seed=42)
