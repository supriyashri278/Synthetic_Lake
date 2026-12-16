import pandas as pd
import pytest
from ML_RESEARCH.synthetic_data.sdv_pipeline import prepare_training_data, sample_synthetic_data


def test_prepare_drops_id_and_parses_timestamp():
    frame = pd.DataFrame({"tx_id": ["a", "b"],
                          "timestamp": ["2025-01-01 10:00:00", "2025-01-02 11:00:00"],
                          "amount": [100.0, 200.0], "label_fraud": [0, 1]})
    prepared, details = prepare_training_data(frame)
    assert "tx_id" not in prepared.columns
    assert pd.api.types.is_datetime64_any_dtype(prepared["timestamp"])
    assert details["removed_columns"] == ["tx_id"]


def test_prepare_rejects_empty_input():
    with pytest.raises(ValueError, match="at least one row"):
        prepare_training_data(pd.DataFrame())


def test_sample_rejects_non_positive_row_count():
    with pytest.raises(ValueError, match="greater than zero"):
        sample_synthetic_data("missing.pkl", "out.csv", 0)
