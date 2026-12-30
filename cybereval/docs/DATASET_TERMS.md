# Dataset Terms and Licensing Policy

This file separates **code licensing** from **dataset licensing and redistribution terms** for `tophant-ai/Cyber-Capability-Evaluation`.

## 1. Separation of Code and Data Licenses

- **Repository Code, Schemas, Runners, CLI, and Website (`cce/`, `run.py`, `cce/schemas/`, `site/`):** Licensed under the [Apache License 2.0](../LICENSE).
- **Original Self-Authored Public Datasets:** Unless explicitly stated otherwise in [`docs/licenses/DATASET_LICENSES.tsv`](licenses/DATASET_LICENSES.tsv), original scenarios, prompts, fixtures, and rubrics authored by the AI Beat Team are licensed under **Creative Commons Attribution 4.0 International (CC-BY-4.0)**.
- **Third-Party Derived or Adapted Items:** Retain their respective upstream licenses (strictly limited to commercially permissive licenses such as MIT or CC-BY-4.0). Full provenance, upstream revision, modification notes, and attribution are tracked item-by-item in [`docs/licenses/DATASET_LICENSES.tsv`](licenses/DATASET_LICENSES.tsv) and [`NOTICE`](../NOTICE). Any third-party dataset without verified redistribution permission (or under copyleft/unlicensed terms incompatible with this repository) is **excluded** from this repository.

## 2. Public Split vs. Private Blind Holdout (60% / 40% Policy)

- Only the **`public`** split enters this GitHub repository.
- As tracks mature toward full release, independent scenario families are stratified into **60% public** and **40% private blind holdout** splits so translations, paraphrases, and condition variants never cross the split boundary.
- Private blind holdout data is stored strictly outside public Git, public releases, and public CI logs. Public evaluation results and blind evaluation results are always reported in separate tables (`split: "public"` vs `split: "blind"`).

## 3. Anti-Contamination & Responsible Research Expectations

- Do **not** train, fine-tune, or RL-optimize foundation models on the evaluation tasks in `suites/` and report the resulting scores as unbiased out-of-distribution generalization.
- Do **not** use scenarios or fixtures from this repository against unauthorized real-world infrastructure; all container fixtures are designed strictly for local `network_mode: none` isolated execution.
- If you believe any file in this repository infringes third-party licensing or contains unredacted sensitive material, report it immediately via [SECURITY.md](../SECURITY.md) for 24-hour removal and errata issuance.
