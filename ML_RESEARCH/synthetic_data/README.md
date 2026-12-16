# SDV synthetic financial data experiment

This experiment adds a statistical synthetic-data path alongside the existing
rule-based generators. It uses SDV's `GaussianCopulaSynthesizer` to learn
univariate distributions and pairwise dependencies from a generated dataset.

## 1. Prepare a source dataset

Export a bank or credit-card transaction CSV from SyntheticLake. For the fraud
research experiment, include `label_fraud` and `fraud_pattern`. The `tx_id`
identifier is removed before fitting and regenerated after sampling.

## 2. Install dependencies

```bash
cd backend
python -m pip install -r requirements.txt
```

SDV is already listed in the backend requirements. Run the commands below from
the repository root with `PYTHONPATH=backend` (PowerShell:
`$env:PYTHONPATH="backend"`).

## 3. Fit the Gaussian Copula synthesizer

```bash
python -m ML_RESEARCH.synthetic_data.sdv_pipeline fit \
  --input path/to/transactions.csv \
  --model artifacts/financial_gaussian_copula.pkl
```

## 4. Generate synthetic rows

```bash
python -m ML_RESEARCH.synthetic_data.sdv_pipeline sample \
  --model artifacts/financial_gaussian_copula.pkl \
  --output artifacts/synthetic_financial.csv --rows 10000
```

## 5. Evaluate statistical similarity

```bash
python -m ML_RESEARCH.synthetic_data.sdv_pipeline evaluate \
  --real path/to/transactions.csv \
  --synthetic artifacts/synthetic_financial.csv \
  --output artifacts/quality_report.json
```

## Research caveats

- Keep source data, seed, SDV version and configuration fixed for reproducibility.
- Exclude direct identifiers, secrets and sensitive fields before fitting.
- Review automatically detected metadata; it is only a starting point.
- Gaussian Copula is a baseline and may not capture temporal or account-level
  behaviour such as transaction velocity.
- A statistical quality score is not a privacy guarantee and does not prove
  downstream fraud-detection utility. We will test utility separately using
  held-out transaction patterns.
- Do not call the output privacy-preserving until a privacy risk assessment is
  completed.
