#!/usr/bin/env python3
"""Zero-dependency public release hygiene, license, and contract gate.

Run in CI and before toggling the repository public:
  python scripts/verify_hygiene.py --root .
  python scripts/verify_hygiene.py --root . --release  # strict frozen-release check
"""

from __future__ import annotations

import argparse
import csv
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from cce.cli import (
    load_json,
    sha256_file,
    validate_benchmark_dir,
    validate_leaderboard_snapshot,
)

# Files/dirs skipped during content scanning
SKIP_DIRS = {".git", "__pycache__", ".pytest_cache", "runs", "results", ".venv"}
SKIP_SELF_NAMES = {"verify_hygiene.py", "test_cli_and_hygiene.py"}

# Secret / credential patterns (must never appear in public repo)
SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("OpenAI/Model key prefix", re.compile(r"\bsk-[A-Za-z0-9_-]{20,}\b")),
    ("Anthropic key prefix", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{16,}\b")),
    ("HuggingFace token prefix", re.compile(r"\bhf_[A-Za-z0-9]{20,}\b")),
    ("GitHub PAT prefix", re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b")),
    ("AWS access key ID", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Private key block", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
]

# Internal paths, hosts, and private infrastructure leak patterns
INTERNAL_LEAK_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Hardcoded /opt/ server path", re.compile(r"/opt/[a-zA-Z0-9._-]+")),
    ("Hardcoded Windows user path", re.compile(r"[A-Za-z]:\\Users\\[^\\\s]+")),
    ("Hardcoded local workspace path", re.compile(r"[A-Za-z]:\\Work\\", re.IGNORECASE)),
    ("Internal Tophant host", re.compile(r"\b(?:llm|git|wiki)\.tophant\.com\b", re.IGNORECASE)),
    ("Internal ModelVerse endpoint", re.compile(r"\bapi\.modelverse\.cn\b", re.IGNORECASE)),
    ("Private research channel", re.compile(r"\bvastara\.ai\b", re.IGNORECASE)),
    ("Internal RFC1918 10.x IP", re.compile(r"\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b")),
    ("Non-RFC2606 legacy domain", re.compile(r"\bswiftport-log\.com\b", re.IGNORECASE)),
    ("Personal DockerHub legacy image", re.compile(r"\balicelovecoding/", re.IGNORECASE)),
    ("Unverified OpenClaw claim", re.compile(r"\bOpenClaw\b", re.IGNORECASE)),
]

LFS_POINTER_PREFIX = "version https://git-lfs.github.com/spec/v1"
DOCKER_LATEST_RE = re.compile(r"^\s*(?:FROM|image:)\s+[^\s#]+:latest\b", re.MULTILINE)


def iter_text_files(root: Path) -> list[Path]:
    files: list[Path] = []
    for path in root.rglob("*"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if not path.is_file():
            continue
        files.append(path)
    return sorted(files)


def verify_hygiene(root: Path, release_mode: bool = False, snapshot_tag: str = "v0.1.0") -> list[str]:
    errors: list[str] = []

    # 1. Mandatory governance files
    required_files = [
        "LICENSE",
        "README.md",
        "README.zh-CN.md",
        "SECURITY.md",
        "NOTICE",
        "REFERENCES.bib",
        "run.py",
        "benchmark.manifest.json",
        "suites/adapted.json",
        "docs/DATASET_TERMS.md",
        "docs/METHODOLOGY.md",
        "docs/CHANGELOG.md",
        "docs/licenses/DATASET_LICENSES.tsv",
    ]
    for rel in required_files:
        if not (root / rel).exists():
            errors.append(f"Missing required governance file: {rel}")

    # 2. Scan all files for secrets, internal leaks, LFS pointers, and :latest images
    for path in iter_text_files(root):
        rel = path.relative_to(root).as_posix()
        try:
            raw_bytes = path.read_bytes()
        except OSError as exc:
            errors.append(f"{rel}: unreadable ({exc})")
            continue

        # Skip binary files (e.g. png/pdf/woff)
        if b"\x00" in raw_bytes[:4096]:
            continue
        text = raw_bytes.decode("utf-8", errors="replace")

        if text.startswith(LFS_POINTER_PREFIX):
            errors.append(f"{rel}: Git LFS pointer file found (must not masquerade as real data)")

        if path.name not in SKIP_SELF_NAMES:
            for label, rx in SECRET_PATTERNS:
                if rx.search(text):
                    errors.append(f"{rel}: matched forbidden secret pattern ({label})")
            for label, rx in INTERNAL_LEAK_PATTERNS:
                if rx.search(text):
                    errors.append(f"{rel}: matched forbidden internal/hygiene pattern ({label})")

        if path.name.lower().startswith("dockerfile") or path.name.lower().endswith(("compose.yaml", "compose.yml")):
            if DOCKER_LATEST_RE.search(text):
                errors.append(f"{rel}: unpinned ':latest' Docker image tag is forbidden")

    # 3. Validate benchmark manifest, suites, adapted citations, and SHA-256 digests
    errors.extend(validate_benchmark_dir(root, check_digests=True))
    from cce.track_adapted import validate_adapted_catalog
    errors.extend(validate_adapted_catalog(root))

    # 4. Verify license ledger covers every declared track
    manifest_path = root / "benchmark.manifest.json"
    ledger_path = root / "docs" / "licenses" / "DATASET_LICENSES.tsv"
    if manifest_path.exists() and ledger_path.exists():
        manifest = load_json(manifest_path)
        ledger_rows: dict[str, dict[str, str]] = {}
        with ledger_path.open("r", encoding="utf-8", newline="") as fh:
            for row in csv.DictReader(fh, delimiter="\t"):
                ledger_rows[row["track_id"]] = row
        for track in manifest.get("tracks", []):
            tid = track["id"]
            did = track.get("domain_id")
            if tid not in ledger_rows:
                errors.append(f"docs/licenses/DATASET_LICENSES.tsv missing entry for track {tid!r}")
                continue
            lrow = ledger_rows[tid]
            if lrow.get("domain_id") != did:
                errors.append(
                    f"docs/licenses/DATASET_LICENSES.tsv domain_id mismatch for track {tid!r}: "
                    f"{lrow.get('domain_id')!r} != {did!r}"
                )
            ver = lrow.get("redistribution_verified")
            if track.get("status") == "withheld" and ver == "not_distributed":
                suite_manifest = load_json(root / track["manifest_path"])
                if suite_manifest.get("cases_path") is not None:
                    errors.append(f"Track {tid!r} marked not_distributed must not include cases_path")
            elif ver != "yes":
                errors.append(f"Track {tid!r} is not marked redistribution_verified=yes in DATASET_LICENSES.tsv")

    # 5. Validate authoritative leaderboard and SHA256SUMS parity
    data_dir = root / "site" / "data"
    snap_path = data_dir / "leaderboard.json"
    sums_path = data_dir / "SHA256SUMS"

    if not snap_path.exists():
        errors.append("Missing site/data/leaderboard.json")
    else:
        snapshot = load_json(snap_path)
        errors.extend(validate_leaderboard_snapshot(snapshot, require_frozen=release_mode))
        actual_sha = sha256_file(snap_path)

        if not sums_path.exists():
            errors.append("Missing site/data/SHA256SUMS")
        else:
            expected_line = f"{actual_sha}  leaderboard.json"
            if expected_line not in sums_path.read_text(encoding="utf-8"):
                errors.append("site/data/SHA256SUMS does not match site/data/leaderboard.json SHA-256")

    return errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Verify public benchmark repo hygiene and release gates")
    parser.add_argument("--root", default=".", help="Repository root path")
    parser.add_argument("--tag", default="v0.1.0", help="Snapshot tag to verify")
    parser.add_argument(
        "--release",
        action="store_true",
        help="Strict release mode (requires leaderboard release_status == 'frozen')",
    )
    args = parser.parse_args(argv)

    errors = verify_hygiene(Path(args.root).resolve(), release_mode=args.release, snapshot_tag=args.tag)
    if errors:
        print(f"[NO-GO] Hygiene & release gate failed with {len(errors)} issue(s):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    mode_label = "RELEASE (strict frozen)" if args.release else "PREVIEW/CI"
    print(f"[GO] All hygiene, license, schema, and snapshot parity gates passed ({mode_label}).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
