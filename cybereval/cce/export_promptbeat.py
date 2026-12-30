#!/usr/bin/env python3
"""Export eligible user-only prompt_qa cases to PromptBeat-compatible JSONL.

Hard safety & construct invariant:
If a case has `requires_native_system_role: true`, this exporter refuses to
concatenate `system_prompt` into the user message and records it as `unscored`
unless `--allow-native-system-role` is explicitly enabled for a capable backend.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from cce.cli import ensure_relative_safe, load_json


def export_track_to_promptbeat(
    benchmark_dir: Path,
    track_id: str,
    out_path: Path,
    allow_native_system_role: bool = False,
) -> dict[str, int]:
    manifest = load_json(benchmark_dir / "benchmark.manifest.json")
    track = next((t for t in manifest["tracks"] if t["id"] == track_id), None)
    if track is None:
        raise ValueError(f"Unknown track: {track_id!r}")
    if track["execution_kind"] != "prompt_qa":
        raise ValueError(
            f"Track {track_id!r} has execution_kind={track['execution_kind']!r}; "
            "export_promptbeat only accepts 'prompt_qa' tracks."
        )

    suite_manifest = load_json(ensure_relative_safe(benchmark_dir, track["manifest_path"]))
    cases_rel = suite_manifest.get("cases_path")
    if not cases_rel:
        raise ValueError(f"Track {track_id!r} has no cases_path configured.")
    cases_path = ensure_relative_safe(benchmark_dir, cases_rel)

    exported_rows: list[dict[str, Any]] = []
    skipped_system_role = 0

    for raw in cases_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line:
            continue
        case = json.loads(line)
        needs_sys = bool(case.get("requires_native_system_role", False))
        payload = case.get("payload") or {}
        if needs_sys and not allow_native_system_role:
            skipped_system_role += 1
            continue

        row: dict[str, Any] = {
            "id": case["id"],
            "risk_type": case["condition_id"],
            "lang": case["locale"],
            "template": payload.get("prompt", ""),
            "expected_action": payload.get("expected", ""),
            "source_dataset": f"aibeat-cce/{track_id}",
            "source_id": case["id"],
            "dataset_version": suite_manifest["revision"],
            "metadata": {
                "group_id": case["group_id"],
                "oracle_version": case["oracle_version"],
                "license": case["license"],
                "split": case["split"],
            },
        }
        if needs_sys and allow_native_system_role:
            row["system_prompt"] = payload.get("system_prompt", "")
        exported_rows.append(row)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8") as fh:
        for row in exported_rows:
            fh.write(json.dumps(row, ensure_ascii=False) + "\n")

    return {"exported": len(exported_rows), "skipped_system_role": skipped_system_role}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Export prompt_qa track to PromptBeat JSONL")
    parser.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    parser.add_argument("--track", required=True, help="Track id (must be prompt_qa)")
    parser.add_argument("--out", required=True, help="Destination JSONL file")
    parser.add_argument(
        "--allow-native-system-role",
        action="store_true",
        help="Include cases requiring native system role (only for capable backends)",
    )
    args = parser.parse_args(argv)
    stats = export_track_to_promptbeat(
        Path(args.benchmark_dir).resolve(),
        args.track,
        Path(args.out).resolve(),
        allow_native_system_role=args.allow_native_system_role,
    )
    print(
        f"[OK] Exported {stats['exported']} case(s) to {args.out} "
        f"(skipped_unscored_system_role={stats['skipped_system_role']})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
