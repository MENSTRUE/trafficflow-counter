# Dataset Card & Provenance — TrafficFlow Counter (TRANCOS v3)

## 1. Identity, Official Sources & License
- **Dataset:** **TRANCOS v3** (*TRaffic ANd COngestionS* — Guerrero-Gómez-Olmedo et al., IbPRIA 2015).
- **Official Links:**
  - Dataset portal: [GRAM UAH — TRANCOS Dataset](https://gram.web.uah.es/data/datasets/trancos/index.html)
  - Data & code archive: [TRANCOS Dataset & Source Code (GRAM UAH)](http://agamenon.tsc.uah.es/Personales/rlopez/data/trancos)
  - Paper: [Extremely Overlapping Vehicle Counting (IbPRIA 2015)](https://gram.web.uah.es/data/publications/ibpria2015-guerrero.pdf)
- **License & Attribution:** Images come from public traffic surveillance cameras (*Dirección General de Tráfico* / DGT Spain) for scientific research. Cite Guerrero-Gómez-Olmedo et al. (IbPRIA 2015) and verify redistribution terms on the official source page (*derivative redistribution license not independently verified outside notebook/manifest notes*).

## 2. Integrity Audit, Official Split & Scene/Leakage Caveats
- From [`../../reports/dataset_audit.json`](../../reports/dataset_audit.json) and [`../../reports/split_summary.csv`](../../reports/split_summary.csv): `1,244` images (`640x480`), `1,244` `dots.png` files (`46,715` total points; `46,710` inside ROI `mask.mat`), official split `train` (`403` images, `13,535` vehicles), `val` (`420` images, `16,523` vehicles), and `test` (`421` images, `16,652` vehicles).
- `traffic_counts_datasd.csv` (`2,670` rows) is recorded in [`../../reports/auxiliary_csv_audit.json`](../../reports/auxiliary_csv_audit.json) as an unrelated auxiliary CSV and is **not** used in training or evaluation.
- From [`../../reports/leakage_audit.json`](../../reports/leakage_audit.json): filenames lack camera IDs and each image has a unique `roi_id` (`1,244`), so scene overlap cannot be inferred from ROI; literature notes shared scenes can appear across `train` and `test`, so cross-camera generalization is not claimed.

## 3. Storage & Re-Acquisition
- Raw datasets are excluded from Git (`datasets/` is forbidden at the root).
- Download from [GRAM UAH — TRANCOS Dataset](https://gram.web.uah.es/data/datasets/trancos/index.html) or use the input archive referenced in [`../../notebooks/day59_trafficflow_counter.ipynb`](../../notebooks/day59_trafficflow_counter.ipynb).
