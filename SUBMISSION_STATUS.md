# SyntheticLake ML submission status

## Included

- Existing SyntheticLake application and financial transaction generators.
- Seeded feature-backed fraud scenario injection and regression tests.
- SDV Gaussian Copula fit/sample/statistical quality-report utility.
- Random Forest fraud baseline evaluated on a separately generated seed.
- Leakage controls: the target, scenario label, transaction ID, user ID and
  merchant name are excluded from model inputs.
- Local benchmark report and research limitations.

## Verification performed in the assembly environment

- ZIP integrity checked for the original and intermediate archives.
- Python regression tests: 8 passed.
- Full upload-ready benchmark run: 50,000 training rows and 20,000 independent test rows.
- Fraud baseline result: ROC-AUC 0.8394; average precision 0.3143; precision/recall/F1 and confusion matrix are in `submission_assets/huggingface_model/evaluation_report.json`.
- Kaggle-ready dataset: 50,000 generated credit-card transactions with 500 engineered fraud labels (1%).
- Hugging Face-ready model artefact, evaluation report, model card and pinned runtime dependencies are in `submission_assets/huggingface_model/`.
- Python source compilation: performed as part of final verification.

## Not yet verified / requires user-side environment or account access

- SDV model fitting, sampling and SDMetrics report generation were not run in
  this runtime because SDV/SDMetrics are not installed here. Install the pinned
  backend requirements and run the documented SDV commands.
- No Kaggle upload, Hugging Face publication or GitHub push was performed. These require the user's own account authorization and review.
- No real-world fraud dataset or privacy-risk assessment was used. Do not claim
  real-world detection performance or formal privacy protection.

## Recommended submission claims

Describe this as an end-to-end prototype/research extension for configurable
financial synthetic data generation and an initial synthetic fraud-detection
benchmark. Clearly label all generated data and benchmark metrics as synthetic.
