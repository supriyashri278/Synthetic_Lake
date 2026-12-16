"""SDV-based statistical synthetic data training and sampling."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
from typing import Any
import pandas as pd

DEFAULT_ID_COLUMN = "tx_id"


def _sdv_imports():
    try:
        from sdv.metadata import SingleTableMetadata
        from sdv.single_table import GaussianCopulaSynthesizer
    except ImportError as exc:
        raise RuntimeError(
            "SDV is required. Install dependencies with: "
            "pip install -r backend/requirements.txt"
        ) from exc
    return SingleTableMetadata, GaussianCopulaSynthesizer


def prepare_training_data(dataframe: pd.DataFrame, id_column: str = DEFAULT_ID_COLUMN):
    """Remove direct row identifiers and parse known event-time columns."""
    if dataframe.empty:
        raise ValueError("Training dataframe must contain at least one row.")
    data = dataframe.copy()
    removed_columns = []
    if id_column in data.columns:
        data = data.drop(columns=[id_column])
        removed_columns.append(id_column)
    datetime_columns = []
    for column in data.columns:
        if column.lower() in {"timestamp", "transaction_time", "event_time"}:
            parsed = pd.to_datetime(data[column], errors="coerce")
            if parsed.notna().all():
                data[column] = parsed
                datetime_columns.append(column)
    all_null = [column for column in data.columns if data[column].isna().all()]
    if all_null:
        data = data.drop(columns=all_null)
        removed_columns.extend(all_null)
    if data.empty:
        raise ValueError("No usable columns remain after preprocessing.")
    return data, {
        "removed_columns": removed_columns,
        "datetime_columns": datetime_columns,
        "training_rows": int(len(data)),
        "training_columns": list(data.columns),
    }


def fit_gaussian_copula(input_csv, model_path, metadata_path=None,
                        id_column=DEFAULT_ID_COLUMN,
                        enforce_min_max_values=True, enforce_rounding=True):
    """Fit and persist an SDV GaussianCopulaSynthesizer."""
    SingleTableMetadata, GaussianCopulaSynthesizer = _sdv_imports()
    source_path = Path(input_csv)
    if not source_path.exists():
        raise FileNotFoundError(f"Input CSV not found: {source_path}")
    real_data = pd.read_csv(source_path)
    training_data, prep = prepare_training_data(real_data, id_column)
    metadata = SingleTableMetadata()
    metadata.detect_from_dataframe(data=training_data)
    synthesizer = GaussianCopulaSynthesizer(
        metadata, enforce_min_max_values=enforce_min_max_values,
        enforce_rounding=enforce_rounding,
    )
    synthesizer.fit(training_data)
    model_file = Path(model_path)
    model_file.parent.mkdir(parents=True, exist_ok=True)
    synthesizer.save(filepath=str(model_file))
    metadata_file = Path(metadata_path) if metadata_path else model_file.with_suffix(".metadata.json")
    metadata_file.parent.mkdir(parents=True, exist_ok=True)
    metadata.save_to_json(filepath=str(metadata_file))
    manifest = {
        "synthesizer": "GaussianCopulaSynthesizer",
        "input_file": str(source_path), "model_file": str(model_file),
        "metadata_file": str(metadata_file), "preprocessing": prep,
        "sdv_version": __import__("sdv").__version__,
    }
    model_file.with_suffix(".manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def sample_synthetic_data(model_path, output_csv, num_rows,
                          id_column=DEFAULT_ID_COLUMN):
    """Sample synthetic records and regenerate the non-learned row identifier."""
    if num_rows <= 0:
        raise ValueError("num_rows must be greater than zero.")
    _metadata, GaussianCopulaSynthesizer = _sdv_imports()
    model_file = Path(model_path)
    if not model_file.exists():
        raise FileNotFoundError(f"Fitted model not found: {model_file}")
    synthesizer = GaussianCopulaSynthesizer.load(filepath=str(model_file))
    synthetic = synthesizer.sample(num_rows=num_rows)
    if id_column:
        synthetic.insert(0, id_column,
                         [f"SYN_TX_{i:09d}" for i in range(1, len(synthetic) + 1)])
    output = Path(output_csv)
    output.parent.mkdir(parents=True, exist_ok=True)
    synthetic.to_csv(output, index=False)
    return synthetic


def evaluate_synthetic_data(real_csv, synthetic_csv, report_path,
                            id_column=DEFAULT_ID_COLUMN) -> dict[str, Any]:
    """Generate an SDMetrics statistical quality report."""
    try:
        from sdmetrics.reports.single_table import QualityReport
        from sdv.metadata import SingleTableMetadata
    except ImportError as exc:
        raise RuntimeError("SDMetrics/SDV are required; install backend/requirements.txt.") from exc
    real, _ = prepare_training_data(pd.read_csv(real_csv), id_column)
    synthetic, _ = prepare_training_data(pd.read_csv(synthetic_csv), id_column)
    columns = [column for column in real.columns if column in synthetic.columns]
    if not columns:
        raise ValueError("Real and synthetic datasets have no shared columns.")
    real, synthetic = real[columns].copy(), synthetic[columns].copy()
    for column in columns:
        if column.lower() in {"timestamp", "transaction_time", "event_time"}:
            real[column] = pd.to_datetime(real[column], errors="coerce")
            synthetic[column] = pd.to_datetime(synthetic[column], errors="coerce")
    metadata = SingleTableMetadata()
    metadata.detect_from_dataframe(data=real)
    report = QualityReport()
    report.generate(real_data=real, synthetic_data=synthetic, metadata=metadata)
    result = {
        "quality_score": float(report.get_score()),
        "properties": report.get_properties().to_dict(orient="records"),
        "real_rows": int(len(real)), "synthetic_rows": int(len(synthetic)),
        "columns_evaluated": columns,
        "interpretation": (
            "Statistical similarity is not a privacy guarantee or proof of downstream ML utility."
        ),
    }
    target = Path(report_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(result, indent=2, default=str), encoding="utf-8")
    return result


def main():
    parser = argparse.ArgumentParser(description="SyntheticLake SDV research pipeline")
    commands = parser.add_subparsers(dest="command", required=True)
    fit = commands.add_parser("fit")
    fit.add_argument("--input", required=True)
    fit.add_argument("--model", default="artifacts/financial_gaussian_copula.pkl")
    fit.add_argument("--metadata", default=None)
    fit.add_argument("--id-column", default=DEFAULT_ID_COLUMN)
    sample = commands.add_parser("sample")
    sample.add_argument("--model", default="artifacts/financial_gaussian_copula.pkl")
    sample.add_argument("--output", default="artifacts/synthetic_financial.csv")
    sample.add_argument("--rows", type=int, default=10000)
    sample.add_argument("--id-column", default=DEFAULT_ID_COLUMN)
    evaluate = commands.add_parser("evaluate")
    evaluate.add_argument("--real", required=True)
    evaluate.add_argument("--synthetic", required=True)
    evaluate.add_argument("--output", default="artifacts/quality_report.json")
    evaluate.add_argument("--id-column", default=DEFAULT_ID_COLUMN)
    args = parser.parse_args()
    if args.command == "fit":
        result = fit_gaussian_copula(args.input, args.model, args.metadata, args.id_column)
    elif args.command == "sample":
        result = sample_synthetic_data(args.model, args.output, args.rows, args.id_column)
        print(f"Generated {len(result)} synthetic rows at {args.output}")
        return
    else:
        result = evaluate_synthetic_data(args.real, args.synthetic, args.output, args.id_column)
    print(json.dumps(result, indent=2, default=str))


if __name__ == "__main__":
    main()
