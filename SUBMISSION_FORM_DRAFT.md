# Build & Final Submission — form draft

## Project title
SyntheticLake: Configurable Financial Data Synthesis & Fraud Detection

## Briefly describe your idea
SyntheticLake is a modular platform for generating configurable synthetic financial transaction datasets and experimenting with fraud detection. It combines rule-based transaction generation with an SDV Gaussian Copula research workflow for learning statistical relationships in tabular data. Its fraud research extension injects labelled, feature-backed scenarios (such as unusually large transactions, night-time activity, risky merchant categories, card-not-present activity and transaction bursts), then trains a Random Forest baseline using features that exclude target labels and scenario names. The evaluation is performed on a separately generated seed and reports precision, recall, F1, ROC-AUC, average precision and a confusion matrix. The goal is to provide reproducible, privacy-conscious research data workflows and a transparent baseline for experimentation—not to claim that synthetic metrics represent real-world fraud performance.

## Project repository
https://github.com/elilkumaran1110-lgtm/SyntheticLake

## Kaggle dataset link
[ADD AFTER UPLOADING `submission_assets/kaggle_dataset/`]

## Hugging Face model link
[ADD AFTER UPLOADING `submission_assets/huggingface_model/`]

## Supporting resources
- `README.md` — application overview and setup.
- `ML_RESEARCH/synthetic_data/README.md` — SDV fit/sample/quality workflow.
- `ML_RESEARCH/fraud_detection/` — reproducible fraud training and evaluation code.
- `SUBMISSION_STATUS.md` — validation performed and known limitations.
- `submission_assets/` — upload-ready Kaggle dataset and Hugging Face model artefacts.

## Important disclosure
All published transaction records are generated synthetic examples. Fraud labels are engineered scenario labels. The reported metrics are from a controlled synthetic benchmark and are not evidence of real-world financial fraud detection performance or a formal privacy guarantee.
