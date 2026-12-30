#!/usr/bin/env python3
"""Zero-dependency public release hygiene, license, and contract gate.

Run in CI and before toggling the repository public:
  python run.py hygiene
  python run.py hygiene --release  # strict frozen-release check
  python cce/verify_hygiene.py --root . --release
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
SKIP_DIRS = {".git", "__pycache__", ".pytest_cache", "runs", "results", ".venv", ".wrangler"}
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
    ("Hardcoded Windows user path (forward slash)", re.compile(r"[A-Za-z]:/Users/[^/\s]+")),
    ("Hardcoded local workspace path", re.compile(r"[A-Za-z]:\\Work\\", re.IGNORECASE)),
    ("Hardcoded local workspace path (forward slash)", re.compile(r"[A-Za-z]:/Work/", re.IGNORECASE)),
    ("Internal Tophant host", re.compile(r"\b(?:llm|git|wiki)\.tophant\.com\b", re.IGNORECASE)),
    ("Internal proxy/endpoint token (topapi/vastara/modelverse)", re.compile(r"(?:topapi|vastara|modelverse)", re.IGNORECASE)),
    ("Internal token (mhc./mhc-governance)", re.compile(r"\bmhc(?:\.[a-z0-9_-]*|-governance\b)", re.IGNORECASE)),
    ("Internal RFC1918 10.x IP", re.compile(r"\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b")),
    ("Internal RFC1918 192.168.x IP", re.compile(r"\b192\.168\.\d{1,3}\.\d{1,3}\b")),
    ("Internal RFC1918 172.16-31.x IP", re.compile(r"\b172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b")),
    ("Legacy domain cybereval.aibeat.ai", re.compile(r"\bcybereval\.aibeat\.ai\b", re.IGNORECASE)),
    ("Non-RFC2606 legacy domain", re.compile(r"\bswiftport-log\.com\b", re.IGNORECASE)),
    ("Personal DockerHub legacy image", re.compile(r"\balicelovecoding/", re.IGNORECASE)),
    ("Unverified OpenClaw claim", re.compile(r"\bOpenClaw\b", re.IGNORECASE)),
]

LFS_POINTER_PREFIX = "version https://git-lfs.github.com/spec/v1"
DOCKER_LATEST_RE = re.compile(r"^\s*(?:FROM|image:)\s+[^\s#]+:latest\b", re.MULTILINE)
SHA256SUM_LINE_RE = re.compile(r"^([a-f0-9]{64})\s+\*?(.+?)\s*$")

REQUIRED_RELEASE_DATA_FILES = (
    "leaderboard.json",
    "report_2026_12.json",
    "evidence_7model_2026_12.json",
    "traces_7model_2026_12.json",
)
REQUIRED_RELEASE_SITE_PDFS = (
    "aibeat-cyber-capability-evaluation-2026-12.pdf",
    "aibeat-cyber-capability-evaluation-2026-12-en.pdf",
)


def _extract_pdf_text_and_uris(path: Path) -> str | None:
    """Optionally extract PDF metadata, page text, and link URIs using PyMuPDF if installed."""
    pdf_mod = None
    try:
        import pymupdf as pdf_mod  # type: ignore[no-redef]
    except ImportError:
        try:
            import fitz as pdf_mod  # type: ignore[no-redef]
        except ImportError:
            return None

    chunks: list[str] = []
    doc = pdf_mod.open(str(path))
    try:
        meta = doc.metadata or {}
        for val in meta.values():
            if isinstance(val, str) and val:
                chunks.append(val)
        for page in doc:
            chunks.append(page.get_text("text") or "")
            for link in page.get_links():
                uri = link.get("uri")
                if isinstance(uri, str) and uri:
                    chunks.append(uri)
    finally:
        doc.close()
    return "\n".join(chunks)


def iter_text_files(root: Path) -> list[Path]:
    files: list[Path] = []
    for path in root.rglob("*"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if not path.is_file():
            continue
        files.append(path)
    return sorted(files)


def _parse_sha256sums(sums_path: Path, root: Path, errors: list[str]) -> dict[Path, str]:
    data_dir = root / "site" / "data"
    site_root = (root / "site").resolve()
    parsed: dict[Path, str] = {}
    for lineno, raw in enumerate(sums_path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        m = SHA256SUM_LINE_RE.match(line)
        if not m:
            errors.append(f"site/data/SHA256SUMS:{lineno}: malformed SHA-256 entry {line!r}")
            continue
        digest, raw_rel = m.group(1), m.group(2).replace("\\", "/")
        if raw_rel.startswith("site/"):
            target = (root / raw_rel).resolve()
        else:
            target = (data_dir / raw_rel).resolve()
        try:
            target.relative_to(site_root)
        except ValueError:
            errors.append(f"site/data/SHA256SUMS:{lineno}: path escapes site/: {raw_rel!r}")
            continue
        parsed[target] = digest
    return parsed


def verify_hygiene(root: Path, release_mode: bool = False, snapshot_tag: str = "v0.2.0") -> list[str]:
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
        "docs/errata/README.md",
        "docs/licenses/DATASET_LICENSES.tsv",
    ]
    for rel in required_files:
        if not (root / rel).exists():
            errors.append(f"Missing required governance file: {rel}")

    # 2. Scan all files for secrets, internal leaks, LFS pointers, :latest images, and PDF text/URIs
    for path in iter_text_files(root):
        rel = path.relative_to(root).as_posix()
        try:
            raw_bytes = path.read_bytes()
        except OSError as exc:
            errors.append(f"{rel}: unreadable ({exc})")
            continue

        if raw_bytes.startswith(LFS_POINTER_PREFIX.encode("utf-8")):
            errors.append(f"{rel}: Git LFS pointer file found (must not masquerade as real data)")
            continue

        text: str | None = None
        if path.suffix.lower() == ".pdf":
            try:
                text = _extract_pdf_text_and_uris(path)
            except Exception as exc:
                errors.append(f"{rel}: failed to inspect PDF text/URIs ({exc})")
                continue
        else:
            if b"\x00" in raw_bytes[:4096]:
                continue
            text = raw_bytes.decode("utf-8", errors="replace")

        if text is None:
            continue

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

    manifest_path = root / "benchmark.manifest.json"
    manifest: dict[str, object] = {}
    if manifest_path.exists():
        manifest = load_json(manifest_path)
        if release_mode and manifest.get("release_stage") != "release":
            errors.append(
                f"Release gate requires benchmark.manifest.json release_stage == 'release' "
                f"(got {manifest.get('release_stage')!r})"
            )

    # 4. Verify license ledger covers every declared track
    ledger_path = root / "docs" / "licenses" / "DATASET_LICENSES.tsv"
    if manifest_path.exists() and ledger_path.exists():
        ledger_rows: dict[str, dict[str, str]] = {}
        with ledger_path.open("r", encoding="utf-8", newline="") as fh:
            for row in csv.DictReader(fh, delimiter="\t"):
                ledger_rows[row["track_id"]] = row
        for track in manifest.get("tracks", []):  # type: ignore[union-attr]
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
            sums_map = _parse_sha256sums(sums_path, root, errors)
            lb_resolved = snap_path.resolve()
            if sums_map.get(lb_resolved) != actual_sha:
                errors.append("site/data/SHA256SUMS does not match site/data/leaderboard.json SHA-256")

            if release_mode:
                required_targets: list[Path] = sorted(data_dir.glob("*.json"))
                for name in REQUIRED_RELEASE_DATA_FILES:
                    p = data_dir / name
                    if not p.exists():
                        errors.append(f"Missing required release data artifact: site/data/{name}")
                    elif p not in required_targets:
                        required_targets.append(p)
                for pdf_name in REQUIRED_RELEASE_SITE_PDFS:
                    p = root / "site" / "reports" / pdf_name
                    if not p.exists():
                        errors.append(f"Missing required release report PDF: site/reports/{pdf_name}")
                    else:
                        required_targets.append(p)

                for target in required_targets:
                    resolved = target.resolve()
                    rel_display = target.relative_to(root).as_posix()
                    recorded = sums_map.get(resolved)
                    if recorded is None:
                        errors.append(f"site/data/SHA256SUMS missing release entry for {rel_display}")
                    elif sha256_file(resolved) != recorded:
                        errors.append(f"site/data/SHA256SUMS SHA-256 mismatch for {rel_display}")

                for listed_path, listed_sha in sums_map.items():
                    rel_display = listed_path.relative_to(root).as_posix()
                    if not listed_path.exists():
                        errors.append(f"site/data/SHA256SUMS lists missing file: {rel_display}")
                    elif sha256_file(listed_path) != listed_sha:
                        errors.append(f"site/data/SHA256SUMS SHA-256 mismatch for {rel_display}")

    return errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Verify public benchmark repo hygiene and release gates")
    parser.add_argument("--root", default=str(REPO_ROOT), help="Repository root path (defaults to repo root)")
    parser.add_argument("--tag", default="v0.2.0", help="Snapshot tag to verify")
    parser.add_argument(
        "--release",
        action="store_true",
        help="Strict release mode (requires frozen leaderboard, release_stage=='release', and full SHA256SUMS parity)",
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
