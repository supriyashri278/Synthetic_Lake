"""
NSE OHLCV Market Data Generator
Ported from Project_SDG notebook Cell 8
"""
import pandas as pd
import numpy as np
import math
from typing import Dict, Any


def generate_nse_ohlcv(spec: Dict[str, Any]) -> pd.DataFrame:
    """
    Generate synthetic NSE stock market minute-level OHLCV data
    using Geometric Brownian Motion.
    
    Args:
        spec: Configuration dictionary with:
            - rows: Number of minute bars
            - start_date: Start date
            - symbol: Stock symbol
            - start_price: Initial price
            - volatility: Volatility parameter
            - seed: Random seed
    
    Returns:
        DataFrame with OHLCV data
    """
    np.random.seed(spec.get("seed", 7))
    
    rows = int(spec.get("rows", 98000))
    start_price = float(spec.get("start_price", 100.0))
    vol = float(spec.get("volatility", 0.015))
    
    # Time step for minute-level data (252 trading days * 6.5 hours * 60 minutes)
    dt = 1 / (252 * 6.5 * 60)
    
    # Generate price path using Geometric Brownian Motion
    prices = np.zeros(rows)
    prices[0] = start_price
    
    for i in range(1, rows):
        z = np.random.normal()
        prices[i] = prices[i-1] * math.exp(
            (0 - 0.5 * vol**2) * dt + vol * np.sqrt(dt) * z
        )
    
    # Build OHLCV DataFrame
    df = pd.DataFrame()
    df["close"] = prices
    df["open"] = df["close"].shift(1).fillna(df["close"])
    df["high"] = df[["open", "close"]].max(axis=1) * (1 + np.random.rand(rows) * 0.002)
    df["low"] = df[["open", "close"]].min(axis=1) * (1 - np.random.rand(rows) * 0.002)
    df["volume"] = np.random.poisson(lam=200, size=rows)
    
    # Add timestamps
    start = pd.to_datetime(spec.get("start_date", "2024-01-01"))
    df["timestamp"] = pd.date_range(start=start, periods=rows, freq="T")
    df["symbol"] = spec.get("symbol", "SYNX")
    
    return df[["timestamp", "symbol", "open", "high", "low", "close", "volume"]]

