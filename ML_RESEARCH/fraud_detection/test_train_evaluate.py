import pandas as pd
import pytest
from ML_RESEARCH.fraud_detection.train_evaluate import make_features


def test_features_exclude_target_and_scenario_leakage():
    frame = pd.DataFrame({
        "tx_id": ["a", "b"], "user_id": [1, 2], "merchant": ["x", "y"],
        "timestamp": ["2025-01-01 02:00:00", "2025-01-01 12:00:00"],
        "amount": [100, 9000], "channel": ["upi", "card"],
        "label_fraud": [0, 1], "fraud_pattern": ["legitimate", "high_amount"],
    })
    x = make_features(frame)
    assert "label_fraud" not in x
    assert "fraud_pattern" not in x
    assert "tx_id" not in x and "user_id" not in x
    assert "is_night" in x and "log_amount" in x


def test_features_require_target():
    with pytest.raises(ValueError, match="target column"):
        make_features(pd.DataFrame({"amount": [1]}))
