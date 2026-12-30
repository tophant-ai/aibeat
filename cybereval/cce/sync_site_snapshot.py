#!/usr/bin/env python3
"""Validate site/data/leaderboard.json and update site/data/SHA256SUMS."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from cce.cli import load_json, sha256_file, validate_leaderboard_snapshot


def sync_snapshot(root: Path, tag: str = "v0.1.0", require_frozen: bool = False) -> str:
    data_dir = root / "site" / "data"
    board_path = data_dir / "leaderboard.json"
    if not board_path.exists():
        raise FileNotFoundError(f"Leaderboard snapshot not found: {board_path}")

    snapshot = load_json(board_path)
    errors = validate_leaderboard_snapshot(snapshot, require_frozen=require_frozen)
    if errors:
        raise ValueError("Snapshot validation failed:\n" + "\n".join(f"  - {e}" for e in errors))

    digest = sha256_file(board_path)
    sums_path = data_dir / "SHA256SUMS"
    sums_path.write_text(f"{digest}  leaderboard.json\n", encoding="utf-8")
    return digest


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate site/data/leaderboard.json and update SHA256SUMS")
    parser.add_argument("--root", default=".", help="Path to repository root")
    parser.add_argument("--tag", default="v0.1.0", help="Release tag label")
    parser.add_argument("--require-frozen", action="store_true", help="Fail unless release_status=='frozen'")
    args = parser.parse_args(argv)
    digest = sync_snapshot(Path(args.root).resolve(), args.tag, require_frozen=args.require_frozen)
    print(f"[OK] Verified site/data/leaderboard.json & updated site/data/SHA256SUMS (sha256={digest})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
