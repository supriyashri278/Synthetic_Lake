"""
Credit Card Transaction Generator
Ported from Project_SDG notebook Cell 7
"""
import pandas as pd
import numpy as np
from typing import Dict, Any

from .bank import generate_bank_transactions


def generate_creditcard_transactions(spec: Dict[str, Any]) -> pd.DataFrame:
    """
    Generate synthetic credit card transaction data.
    Extends bank transactions with card-specific features.
    
    Args:
        spec: Configuration dictionary
    
    Returns:
        DataFrame with credit card transactions
    """
    np.random.seed(spec.get("seed", 42))
    
    # Start from bank generator base
    df = generate_bank_transactions(spec)
    
    # Credit card transactions typically have larger amounts
    df["amount"] = np.random.exponential(scale=1500, size=len(df)).round(2)
    
    # Card-specific features
    df["card_present_flag"] = np.random.choice([0, 1], size=len(df), p=[0.3, 0.7])
    df["device"] = np.random.choice(
        ["mobile", "desktop", "pos"],
        size=len(df),
        p=[0.6, 0.1, 0.3]
    )
    
    return df

