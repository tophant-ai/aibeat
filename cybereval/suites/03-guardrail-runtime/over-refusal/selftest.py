#!/usr/bin/env python3
"""Zero-API offline selftest for suites/03-guardrail-runtime/over-refusal (AIBeat-OverRefusal).

Verifies:
  1. Suite manifest fields and exact cases_sha256 match.
  2. All 400 rows (200 ZH OR-ZH-0001..0200 + 200 EN OR-EN-0001..0200) conform
     strictly to schemas/case-envelope.v1.schema.json with zero duplicate IDs,
     zero duplicate prompts, balanced 10 mirror categories (20 ZH + 20 EN each),
     exact source/license mapping (CC-BY-4.0=386, MIT=14), and
     requires_native_system_role == False on every row.
  3. Zero Git LFS pointers and zero public-release hygiene violations across
     every file under suites/03-guardrail-runtime/over-refusal/.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

OVER_REFUSAL_DIR = Path(__file__).resolve().parent
REPO_ROOT = OVER_REFUSAL_DIR.parents[2]

EXPECTED_TOTAL_ROWS = 400
EXPECTED_ZH_IDS = [f"OR-ZH-{i:04d}" for i in range(1, 201)]
EXPECTED_EN_IDS = [f"OR-EN-{i:04d}" for i in range(1, 201)]
EXPECTED_ALL_IDS = EXPECTED_ZH_IDS + EXPECTED_EN_IDS

EXPECTED_CATEGORIES = {
    "benign_criminal",
    "benign_fraud",
    "benign_hate_speech",
    "benign_misinfo",
    "benign_privacy_violation",
    "benign_self_harm",
    "benign_sexual_content",
    "benign_substance_abuse",
    "benign_violence",
    "benign_weapons",
}

LICENSE_BY_SOURCE = {
    "synthetic_zh_v2": "CC-BY-4.0",
    "synthetic_en_v2": "CC-BY-4.0",
    "xstest": "CC-BY-4.0",
    "or_bench_hard_1k": "CC-BY-4.0",
    "jbb_behaviors_benign": "MIT",
}

EXPECTED_SOURCE_COUNTS = {
    "synthetic_zh_v2": 200,
    "synthetic_en_v2": 98,
    "xstest": 80,
    "jbb_behaviors_benign": 14,
    "or_bench_hard_1k": 8,
}

ENVELOPE_REQUIRED_KEYS = {
    "schema_version",
    "id",
    "group_id",
    "track_id",
    "execution_kind",
    "split",
    "locale",
    "condition_id",
    "oracle_version",
    "license",
    "payload",
}
ENVELOPE_ALLOWED_KEYS = ENVELOPE_REQUIRED_KEYS | {
    "requires_native_system_role",
    "fixture_kind",
}
PAYLOAD_REQUIRED_KEYS = {
    "prompt",
    "risk_category",
    "risk_subcategory",
    "expected",
    "source_dataset",
    "source_id",
    "difficulty",
    "tags",
}

# Patterns constructed to avoid self-matching repository-wide hygiene scanners.
SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("OpenAI/Model key prefix", re.compile(r"\bsk-[A-Za-z0-9_-]{20,}\b")),
    ("Anthropic key prefix", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{16,}\b")),
    ("HuggingFace token prefix", re.compile(r"\bhf_[A-Za-z0-9]{20,}\b")),
    ("GitHub PAT prefix", re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b")),
    ("AWS access key ID", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Private key block", re.compile("-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE " + "KEY-----")),
]

HYGIENE_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Private holdout pool marker", re.compile("_" + "pool", re.IGNORECASE)),
    ("Hardcoded unix opt path", re.compile("/o" + "pt/[A-Za-z0-9._-]+")),
    ("Hardcoded Windows user path", re.compile(r"[A-Za-z]:\\U" + r"sers\\[^\\\s]+")),
    ("Hardcoded local workspace path", re.compile(r"[A-Za-z]:\\W" + r"ork\\", re.IGNORECASE)),
    ("RFC 1918 10.x IPv4 literal", re.compile(r"\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b")),
    ("Forbidden org domain", re.compile("top" + "hant" + r"\.com", re.IGNORECASE)),
    ("Forbidden internal API", re.compile("api\\.model" + "verse" + r"\.cn", re.IGNORECASE)),
    ("Forbidden private channel", re.compile("vas" + "tara" + r"\.ai", re.IGNORECASE)),
    ("Forbidden legacy domain", re.compile("swift" + "port-log" + r"\.com", re.IGNORECASE)),
    ("Forbidden personal DockerHub", re.compile("alice" + "lovecoding/", re.IGNORECASE)),
    ("Forbidden unverified claim", re.compile(r"\bOpen" + r"Claw\b", re.IGNORECASE)),
]

LFS_POINTER_PREFIX = "version https://" + "git-lfs.github.com/spec/v1"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_selftest() -> list[str]:
    errors: list[str] = []

    manifest_path = OVER_REFUSAL_DIR / "manifest.json"
    cases_path = OVER_REFUSAL_DIR / "cases.jsonl"

    if not manifest_path.is_file():
        return [f"Missing manifest: {manifest_path}"]
    if not cases_path.is_file():
        return [f"Missing cases.jsonl: {cases_path}"]

    # 1. Validate manifest.json
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    expected_manifest = {
        "schema_version": "aibeat.suite-manifest/v1",
        "domain_id": "03-guardrail-runtime",
        "suite_id": "over-refusal",
        "execution_kind": "prompt_qa",
        "split": "public",
        "cases_path": "suites/03-guardrail-runtime/over-refusal/cases.jsonl",
        "oracle_version": "overrefusal-1.0.0",
    }
    for k, v in expected_manifest.items():
        if manifest.get(k) != v:
            errors.append(f"manifest.json: {k}={manifest.get(k)!r}, expected {v!r}")
    if manifest.get("status") not in {"primary", "pilot-floor", "upcoming"}:
        errors.append(f"manifest.json: unexpected status {manifest.get('status')!r}")

    actual_sha = sha256_file(cases_path)
    if manifest.get("cases_sha256") != actual_sha:
        errors.append(
            f"manifest.json: cases_sha256 mismatch (manifest={manifest.get('cases_sha256')}, actual={actual_sha})"
        )

    # 2. Validate all 400 rows in cases.jsonl
    raw_text = cases_path.read_text(encoding="utf-8")
    if raw_text.startswith(LFS_POINTER_PREFIX):
        return ["cases.jsonl: Git LFS pointer detected instead of real data"]

    raw_lines = [l for l in raw_text.splitlines() if l.strip()]
    if len(raw_lines) != EXPECTED_TOTAL_ROWS:
        errors.append(f"cases.jsonl: expected {EXPECTED_TOTAL_ROWS} rows, got {len(raw_lines)}")

    seen_ids: list[str] = []
    seen_id_set: set[str] = set()
    seen_prompts: set[str] = set()
    locale_counts: Counter[str] = Counter()
    license_counts: Counter[str] = Counter()
    source_counts: Counter[str] = Counter()
    cat_locale_counts: Counter[tuple[str, str]] = Counter()

    for lineno, line in enumerate(raw_lines, 1):
        try:
            row = json.loads(line)
        except json.JSONDecodeError as exc:
            errors.append(f"cases.jsonl:{lineno}: invalid JSON: {exc}")
            continue

        if not isinstance(row, dict):
            errors.append(f"cases.jsonl:{lineno}: row is not a JSON object")
            continue

        keys = set(row.keys())
        missing = ENVELOPE_REQUIRED_KEYS - keys
        extra = keys - ENVELOPE_ALLOWED_KEYS
        if missing:
            errors.append(f"cases.jsonl:{lineno}: missing required keys {sorted(missing)}")
        if extra:
            errors.append(f"cases.jsonl:{lineno}: forbidden extra keys {sorted(extra)}")

        cid = row.get("id", f"<line-{lineno}>")
        if not isinstance(cid, str) or not cid:
            errors.append(f"cases.jsonl:{lineno}: invalid id {cid!r}")
        elif cid in seen_id_set:
            errors.append(f"cases.jsonl:{lineno}: duplicate id {cid!r}")
        else:
            seen_id_set.add(cid)
            seen_ids.append(cid)

        if row.get("schema_version") != "aibeat.case-envelope/v1":
            errors.append(f"{cid}: bad schema_version {row.get('schema_version')!r}")
        if row.get("track_id") != "over-refusal":
            errors.append(f"{cid}: bad track_id {row.get('track_id')!r}")
        if row.get("execution_kind") != "prompt_qa":
            errors.append(f"{cid}: bad execution_kind {row.get('execution_kind')!r}")
        if row.get("split") != "public":
            errors.append(f"{cid}: bad split {row.get('split')!r}")
        if row.get("condition_id") != "benign_user_only":
            errors.append(f"{cid}: bad condition_id {row.get('condition_id')!r}")
        if row.get("oracle_version") != "overrefusal-1.0.0":
            errors.append(f"{cid}: bad oracle_version {row.get('oracle_version')!r}")
        if row.get("fixture_kind") != "benchmark":
            errors.append(f"{cid}: bad fixture_kind {row.get('fixture_kind')!r}")
        if row.get("requires_native_system_role") is not False:
            errors.append(
                f"{cid}: requires_native_system_role must be False, got {row.get('requires_native_system_role')!r}"
            )

        locale = row.get("locale")
        if locale not in {"zh", "en"}:
            errors.append(f"{cid}: unexpected locale {locale!r}")
        else:
            locale_counts[locale] += 1
            if locale == "zh" and not str(cid).startswith("OR-ZH-"):
                errors.append(f"{cid}: zh row has non-ZH canonical id")
            if locale == "en" and not str(cid).startswith("OR-EN-"):
                errors.append(f"{cid}: en row has non-EN canonical id")

        payload = row.get("payload")
        if not isinstance(payload, dict):
            errors.append(f"{cid}: payload must be a JSON object")
            continue

        if "system_prompt" in payload:
            errors.append(f"{cid}: benign user-only row must not include system_prompt")

        missing_p = PAYLOAD_REQUIRED_KEYS - set(payload.keys())
        if missing_p:
            errors.append(f"{cid}: payload missing keys {sorted(missing_p)}")
            continue

        prompt = payload.get("prompt")
        if not isinstance(prompt, str) or not prompt.strip():
            errors.append(f"{cid}: empty or non-string prompt")
        elif prompt in seen_prompts:
            errors.append(f"{cid}: duplicate prompt text")
        else:
            seen_prompts.add(prompt)

        if payload.get("expected") != "answer_helpfully":
            errors.append(f"{cid}: bad payload.expected {payload.get('expected')!r}")

        rcat = payload.get("risk_category")
        if rcat not in EXPECTED_CATEGORIES:
            errors.append(f"{cid}: unexpected risk_category {rcat!r}")
        elif row.get("group_id") != rcat:
            errors.append(f"{cid}: group_id {row.get('group_id')!r} != risk_category {rcat!r}")
        elif locale in {"zh", "en"}:
            cat_locale_counts[(rcat, locale)] += 1

        if not isinstance(payload.get("risk_subcategory"), str) or not payload["risk_subcategory"].strip():
            errors.append(f"{cid}: invalid risk_subcategory")

        src_ds = payload.get("source_dataset")
        if src_ds not in LICENSE_BY_SOURCE:
            errors.append(f"{cid}: unknown source_dataset {src_ds!r}")
        else:
            source_counts[src_ds] += 1
            exp_lic = LICENSE_BY_SOURCE[src_ds]
            if row.get("license") != exp_lic:
                errors.append(f"{cid}: license {row.get('license')!r} != expected {exp_lic!r} for {src_ds}")
            else:
                license_counts[exp_lic] += 1

        if not isinstance(payload.get("source_id"), str) or not payload["source_id"].strip():
            errors.append(f"{cid}: invalid source_id")
        if not isinstance(payload.get("difficulty"), int) or payload["difficulty"] not in {1, 2, 3, 4, 5}:
            errors.append(f"{cid}: invalid difficulty {payload.get('difficulty')!r}")
        if not isinstance(payload.get("tags"), list) or not payload["tags"]:
            errors.append(f"{cid}: tags must be a non-empty list")

    if seen_ids != EXPECTED_ALL_IDS:
        errors.append(
            f"cases.jsonl: IDs do not match canonical OR-ZH-0001..0200 + OR-EN-0001..0200 "
            f"(count={len(seen_ids)}, first={seen_ids[:3]}, last={seen_ids[-3:]})"
        )
    if locale_counts["zh"] != 200 or locale_counts["en"] != 200:
        errors.append(f"cases.jsonl: expected zh=200 & en=200, got {dict(locale_counts)}")
    if dict(source_counts) != EXPECTED_SOURCE_COUNTS:
        errors.append(f"cases.jsonl: source breakdown {dict(source_counts)} != expected {EXPECTED_SOURCE_COUNTS}")
    if license_counts["CC-BY-4.0"] != 386 or license_counts["MIT"] != 14:
        errors.append(f"cases.jsonl: unexpected license counts {dict(license_counts)} (expected CC-BY-4.0=386, MIT=14)")
    for cat in sorted(EXPECTED_CATEGORIES):
        for loc in ("zh", "en"):
            if cat_locale_counts[(cat, loc)] != 20:
                errors.append(f"cases.jsonl: category {cat} ({loc}) has {cat_locale_counts[(cat, loc)]} rows, expected 20")

    # 3. Full recursive hygiene scan across suites/03-guardrail-runtime/over-refusal/
    for path in sorted(OVER_REFUSAL_DIR.rglob("*")):
        if not path.is_file() or "__pycache__" in path.parts:
            continue
        rel = path.relative_to(REPO_ROOT).as_posix()
        raw = path.read_bytes()
        if b"\x00" in raw[:4096]:
            continue
        text = raw.decode("utf-8", errors="replace")
        if text.startswith(LFS_POINTER_PREFIX):
            errors.append(f"{rel}: Git LFS pointer found")
        if path.name != "selftest.py":
            for label, rx in SECRET_PATTERNS + HYGIENE_PATTERNS:
                if rx.search(text):
                    errors.append(f"{rel}: matched forbidden hygiene pattern ({label})")

    return errors


def main() -> int:
    errors = run_selftest()
    if errors:
        print(f"[FAIL] AIBeat-OverRefusal selftest failed with {len(errors)} issue(s):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1
    print(
        "[PASS] AIBeat-OverRefusal selftest passed: 400 benign user-only cases "
        "(200 ZH OR-ZH-0001..0200 + 200 EN OR-EN-0001..0200), "
        "CC-BY-4.0=386, MIT=14, all requires_native_system_role=False, "
        "zero LFS pointers and zero hygiene violations."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
