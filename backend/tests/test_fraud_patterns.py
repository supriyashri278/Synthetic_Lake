import pandas as pd

from app.generators.modifiers import inject_fraud_patterns


def sample_transactions(n=1000):
    return pd.DataFrame({
        "tx_id": [f"tx-{i}" for i in range(n)],
        "user_id": [1000 + (i % 50) for i in range(n)],
        "timestamp": pd.date_range("2025-01-01", periods=n, freq="h"),
        "amount": [100.0 + (i % 100) for i in range(n)],
        "channel": ["upi"] * n,
        "merchant_category": ["food"] * n,
        "merchant": ["CafeX"] * n,
        "label_fraud": [0] * n,
    })


def test_requested_fraud_rate_and_patterns_are_present():
    result = inject_fraud_patterns(sample_transactions(), 0.10, seed=17)
    assert int(result["label_fraud"].sum()) == 100
    assert result.loc[result.label_fraud.eq(0), "fraud_pattern"].eq("legitimate").all()
    assert result.loc[result.label_fraud.eq(1), "fraud_pattern"].ne("legitimate").all()
    assert result["fraud_pattern"].nunique() > 1


def test_generation_is_reproducible():
    source = sample_transactions()
    first = inject_fraud_patterns(source, 0.08, seed=123)
    second = inject_fraud_patterns(source, 0.08, seed=123)
    pd.testing.assert_frame_equal(first, second)


def test_invalid_fraud_rate_is_rejected():
    try:
        inject_fraud_patterns(sample_transactions(10), 1.5, seed=1)
    except ValueError as exc:
        assert "between 0 and 1" in str(exc)
    else:
        raise AssertionError("Expected ValueError for invalid fraud rate")
