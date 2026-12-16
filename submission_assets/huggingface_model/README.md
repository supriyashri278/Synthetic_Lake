---
license: mit
tags:
- synthetic-data
- fraud-detection
- tabular-classification
library_name: scikit-learn
---
# SyntheticLake Fraud Detection Baseline

A Random Forest baseline trained on SyntheticLake-generated credit-card transaction data. This is a research demonstration using engineered synthetic fraud scenarios, not a validated real-world fraud detector.

## Intended use and limitations

- Demonstrates an ML workflow on generated transaction records.
- Does not establish performance on real financial fraud.
- Do not use for financial decisions, customer blocking, or production fraud operations.
- No formal privacy guarantee is claimed.

## Evaluation

See `evaluation_report.json` for the independent-seed test results, metrics, feature list and limitations. The report uses train seed 42 and test seed 2026. The target (`label_fraud`), scenario (`fraud_pattern`), transaction ID, user ID and merchant name are excluded from model features.

## Load the model

```python
import joblib
artifact = joblib.load("fraud_random_forest.joblib")
model = artifact["model"]
feature_columns = artifact["feature_columns"]
threshold = artifact["threshold"]
```

The model expects the engineered feature columns listed in the evaluation report. Use the project feature builder rather than passing raw CSV columns directly.
