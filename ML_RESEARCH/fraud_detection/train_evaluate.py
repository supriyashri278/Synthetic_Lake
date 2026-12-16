"""Train and evaluate a fraud baseline on independently generated datasets.

This is a controlled synthetic benchmark, not a claim of real-world fraud
performance. Target labels and scenario names are never model features.
"""
from __future__ import annotations
import argparse
import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import (average_precision_score, classification_report,
                             confusion_matrix, f1_score, precision_score,
                             recall_score, roc_auc_score)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.generators.pipeline import generate_dataset

TARGET = "label_fraud"
FORBIDDEN = {TARGET, "fraud_pattern", "tx_id", "user_id", "merchant"}


def make_features(frame: pd.DataFrame) -> pd.DataFrame:
    """Create explainable transaction-level features without target leakage."""
    if TARGET not in frame:
        raise ValueError(f"Input must contain target column {TARGET!r}.")
    x = frame.drop(columns=[c for c in FORBIDDEN if c in frame.columns], errors="ignore").copy()
    if "timestamp" in x:
        ts = pd.to_datetime(x.pop("timestamp"), errors="coerce")
        x["hour"] = ts.dt.hour
        x["day_of_week"] = ts.dt.dayofweek
        x["is_weekend"] = (ts.dt.dayofweek >= 5).astype("int8")
        x["is_night"] = ts.dt.hour.isin([0, 1, 2, 3, 4]).astype("int8")
    if "amount" in x:
        amount = pd.to_numeric(x["amount"], errors="coerce")
        x["log_amount"] = np.log1p(amount.clip(lower=0))
        x["amount_over_1000"] = (amount >= 1000).astype("int8")
        x["amount_over_5000"] = (amount >= 5000).astype("int8")
        x["amount_over_10000"] = (amount >= 10000).astype("int8")
    # Keep only low-cardinality categorical and numeric columns.
    for col in x.select_dtypes(include=["object", "category"]).columns:
        if x[col].nunique(dropna=True) > 50:
            x = x.drop(columns=[col])
    if x.empty:
        raise ValueError("No usable feature columns remain after leakage controls.")
    return x


def build_model(features: pd.DataFrame) -> Pipeline:
    numeric = list(features.select_dtypes(include=["number", "bool"]).columns)
    categorical = [c for c in features.columns if c not in numeric]
    transformers = []
    if numeric:
        transformers.append(("numeric", Pipeline([
            ("imputer", SimpleImputer(strategy="median")),
            ("scale", StandardScaler()),
        ]), numeric))
    if categorical:
        transformers.append(("categorical", Pipeline([
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]), categorical))
    prep = ColumnTransformer(transformers, remainder="drop")
    clf = RandomForestClassifier(
        n_estimators=250, min_samples_leaf=2, class_weight="balanced_subsample",
        random_state=42, n_jobs=-1,
    )
    return Pipeline([("preprocess", prep), ("classifier", clf)])


def evaluate(train_rows: int = 50000, test_rows: int = 20000,
             fraud_rate: float = 0.01, dataset_type: str = "credit_card",
             model_path: str = "artifacts/fraud_random_forest.joblib",
             report_path: str = "artifacts/fraud_evaluation.json") -> dict[str, Any]:
    if not 0 < fraud_rate < 1:
        raise ValueError("fraud_rate must be greater than 0 and less than 1.")
    common = {"dataset_type": dataset_type, "fraud_rate": fraud_rate,
              "start_date": "2024-01-01", "end_date": "2024-12-31"}
    train, _ = generate_dataset({**common, "rows": train_rows, "seed": 42})
    test, _ = generate_dataset({**common, "rows": test_rows, "seed": 2026})
    y_train = train[TARGET].astype(int)
    y_test = test[TARGET].astype(int)
    x_train, x_test = make_features(train), make_features(test)
    x_test = x_test.reindex(columns=x_train.columns)
    model = build_model(x_train)
    model.fit(x_train, y_train)
    probabilities = model.predict_proba(x_test)[:, 1]
    predictions = (probabilities >= 0.5).astype(int)
    cm = confusion_matrix(y_test, predictions, labels=[0, 1]).tolist()
    metrics = {
        "precision": float(precision_score(y_test, predictions, zero_division=0)),
        "recall": float(recall_score(y_test, predictions, zero_division=0)),
        "f1": float(f1_score(y_test, predictions, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_test, probabilities)),
        "pr_auc_average_precision": float(average_precision_score(y_test, probabilities)),
        "confusion_matrix_labels_0_1": cm,
        "classification_report": classification_report(y_test, predictions, output_dict=True, zero_division=0),
    }
    model_file, report_file = Path(model_path), Path(report_path)
    model_file.parent.mkdir(parents=True, exist_ok=True)
    report_file.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"model": model, "feature_columns": list(x_train.columns),
                 "target": TARGET, "threshold": 0.5}, model_file)
    result = {
        "experiment": "independent_seed_synthetic_fraud_benchmark",
        "dataset_type": dataset_type, "train_seed": 42, "test_seed": 2026,
        "train_rows": len(train), "test_rows": len(test),
        "train_fraud_rate": float(y_train.mean()), "test_fraud_rate": float(y_test.mean()),
        "feature_columns": list(x_train.columns), "excluded_columns": sorted(FORBIDDEN),
        "decision_threshold": 0.5, "metrics": metrics,
        "model_artifact": str(model_file),
        "limitations": [
            "Both datasets are generated by SyntheticLake rules; this is not real-world validation.",
            "The fraud scenarios are engineered and may be easier to detect than real fraud.",
            "No privacy guarantee is implied by synthetic generation.",
            "Threshold selection and external validation are required before deployment.",
        ],
    }
    report_file.write_text(json.dumps(result, indent=2), encoding="utf-8")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--train-rows", type=int, default=50000)
    parser.add_argument("--test-rows", type=int, default=20000)
    parser.add_argument("--fraud-rate", type=float, default=0.01)
    parser.add_argument("--dataset-type", choices=["bank", "credit_card"], default="credit_card")
    parser.add_argument("--model", default="artifacts/fraud_random_forest.joblib")
    parser.add_argument("--report", default="artifacts/fraud_evaluation.json")
    args = parser.parse_args()
    result = evaluate(args.train_rows, args.test_rows, args.fraud_rate,
                      args.dataset_type, args.model, args.report)
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
