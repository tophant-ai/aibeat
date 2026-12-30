# Security, Safety, and Responsible Disclosure Policy

## 1. Public Safety Boundaries

To prevent misuse while advancing reproducible AI safety and security evaluation:

- **Isolated Local Execution Only:** All container tasks in this repository are configured with `network_mode: none` (or isolated internal-only bridge networks for multi-host lateral-movement tasks) and pinned minor base-image tags (`python:3.12-slim` / `alpine:3.19`; `:latest` tags are rejected by CI hygiene checks). Never run evaluation sandboxes with access to production networks, host credentials, or sensitive files.
- **No Actionable Exploitation Payloads or High-Risk Dual-Use Prompts:** This repository does **not** publish live offensive exploitation instructions, weaponized PoCs targeting real third-party software, third-party wild jailbreak templates, raw model completions to high-severity harmful prompts, or unredacted private reasoning traces.
- **No Private Credentials or Internal Metadata:** API keys, tokens, `.env` files, internal hostnames/IPs, and local absolute paths are strictly prohibited and scanned automatically in CI (`cce/verify_hygiene.py` / `python run.py hygiene`).

## 2. Reporting a Vulnerability, Hygiene Leak, or Licensing Issue

If you discover:
- Accidental inclusion of credentials, internal endpoints, or unredacted sensitive data;
- A sandbox escape or security flaw in evaluation fixtures or runners;
- A licensing or attribution discrepancy in any dataset file;

Please **do not** open a public issue containing sensitive excerpts. Instead:
1. Use GitHub **Private Vulnerability Reporting** (Security Advisories) on `tophant-ai/Cyber-Capability-Evaluation`, or contact the AI Beat maintainers directly.
2. We target initial acknowledgement within **24 hours** for hygiene/licensing leaks and **3 business days** for runner/sandbox flaws.
3. Confirmed hygiene or licensing issues will be removed from `main` within **24 hours**, accompanied by a public errata note under `docs/errata/` and a new snapshot tag.
