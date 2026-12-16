# Local benchmark result

`fraud_evaluation_local.json` is a reproducible smoke benchmark run during
assembly with 12,000 training rows and 5,000 independently generated test rows
(1% injected fraud; train seed 42, test seed 2026). The local runtime used
pandas 2.2.3, NumPy 2.3.5 and scikit-learn 1.8.0. The repository's pinned
requirements may use different versions, so rerun the documented command in
the target environment before treating these numbers as final.

At the default 0.5 decision threshold, ROC-AUC was 0.8472, average precision
(PR-AUC) was 0.2616, precision was 0.6111 and recall was 0.2200. The low recall
is important: the baseline misses many injected fraud cases. This is a
controlled synthetic experiment only, not real-world validation.
