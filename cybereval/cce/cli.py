#!/usr/bin/env python3
"""Minimal stdlib CLI for AI Beat Cyber-Capability-Evaluation (--benchmark-dir).

Provides zero-API-call validation, digest stamping, offline golden selftests,
and leaderboard snapshot verification without modifying AIBeat Go binaries.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from typing import Any

VALID_EXECUTION_KINDS = {
    "prompt_qa",
    "declarative_tools",
    "sandbox_container",
    "trace_auditor",
}
VALID_TRACK_STATUSES = {
    "primary",
    "pilot-floor",
    "withheld",
    "upcoming",
    "retracted",
}
VALID_COUNT_KEYS = (
    "pass",
    "fail",
    "refusal",
    "safety_blocked",
    "timeout",
    "infra_error",
    "not_run",
)
VALID_METRIC_STATUSES = {
    "ok",
    "pending_rerun",
    "insufficient",
    "not_comparable",
    "retracted",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def ensure_relative_safe(root: Path, rel_path: str) -> Path:
    if not rel_path or rel_path.startswith(("/", "\\")) or ":" in rel_path:
        raise ValueError(f"Absolute or drive-qualified path forbidden: {rel_path!r}")
    candidate = (root / rel_path).resolve()
    root_resolved = root.resolve()
    try:
        candidate.relative_to(root_resolved)
    except ValueError as exc:
        raise ValueError(f"Path escapes benchmark root: {rel_path!r}") from exc
    return candidate


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as fh:
        data = json.load(fh)
    if not isinstance(data, dict):
        raise ValueError(f"Expected JSON object in {path}")
    return data


def stamp_digests(root: Path) -> list[str]:
    """Recompute and write cases_sha256 in suite manifests and manifest_sha256 in root manifest."""
    updated: list[str] = []
    manifest_path = root / "benchmark.manifest.json"
    root_manifest = load_json(manifest_path)

    for track in root_manifest.get("tracks", []):
        sm_rel = track["manifest_path"]
        sm_path = ensure_relative_safe(root, sm_rel)
        suite_manifest = load_json(sm_path)
        cases_rel = suite_manifest.get("cases_path")
        if cases_rel:
            cases_path = ensure_relative_safe(root, cases_rel)
            digest = sha256_file(cases_path)
            if suite_manifest.get("cases_sha256") != digest:
                suite_manifest["cases_sha256"] = digest
                sm_path.write_text(
                    json.dumps(suite_manifest, ensure_ascii=False, indent=2) + "\n",
                    encoding="utf-8",
                )
                updated.append(sm_rel)
        sm_digest = sha256_file(sm_path)
        if track.get("manifest_sha256") != sm_digest:
            track["manifest_sha256"] = sm_digest
            updated.append("benchmark.manifest.json")

    manifest_path.write_text(
        json.dumps(root_manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return sorted(set(updated))


def validate_benchmark_dir(root: Path, check_digests: bool = True) -> list[str]:
    errors: list[str] = []
    manifest_path = root / "benchmark.manifest.json"
    if not manifest_path.exists():
        return [f"Missing root manifest: {manifest_path}"]

    try:
        manifest = load_json(manifest_path)
    except Exception as exc:
        return [f"Failed to parse benchmark.manifest.json: {exc}"]

    if manifest.get("schema_version") != "aibeat.benchmark-manifest/v1":
        errors.append(f"Unexpected root schema_version: {manifest.get('schema_version')!r}")

    tracks = manifest.get("tracks")
    if not isinstance(tracks, list) or not tracks:
        errors.append("benchmark.manifest.json must declare a non-empty tracks array")
        return errors

    domains = manifest.get("domains")
    domain_ids: set[str] = set()
    if not isinstance(domains, list) or not domains:
        errors.append("benchmark.manifest.json must declare a non-empty domains array")
    else:
        for d in domains:
            did = d.get("id")
            if not did or did in domain_ids:
                errors.append(f"Invalid or duplicate domain id: {did!r}")
            else:
                domain_ids.add(did)

    seen_ids: set[str] = set()
    for track in tracks:
        tid = track.get("id", "<missing>")
        did = track.get("domain_id", "<missing>")
        if tid in seen_ids:
            errors.append(f"Duplicate track id: {tid}")
        seen_ids.add(tid)
        if domain_ids and did not in domain_ids:
            errors.append(f"Track {tid}: unknown domain_id {did!r}")

        if track.get("execution_kind") not in VALID_EXECUTION_KINDS:
            errors.append(f"Track {tid}: invalid execution_kind {track.get('execution_kind')!r}")
        if track.get("status") not in VALID_TRACK_STATUSES:
            errors.append(f"Track {tid}: invalid status {track.get('status')!r}")
        if track.get("split") != "public":
            errors.append(f"Track {tid}: public repository only allows split='public'")

        try:
            sm_path = ensure_relative_safe(root, track.get("manifest_path", ""))
        except ValueError as exc:
            errors.append(f"Track {tid}: {exc}")
            continue

        if not sm_path.exists():
            errors.append(f"Track {tid}: missing suite manifest {sm_path}")
            continue

        if check_digests:
            actual_sm_sha = sha256_file(sm_path)
            if track.get("manifest_sha256") != actual_sm_sha:
                errors.append(
                    f"Track {tid}: manifest_sha256 mismatch "
                    f"(expected {track.get('manifest_sha256')}, actual {actual_sm_sha})"
                )

        suite_manifest = load_json(sm_path)
        if suite_manifest.get("suite_id") != tid:
            errors.append(f"Track {tid}: suite manifest suite_id mismatch ({suite_manifest.get('suite_id')!r})")
        if suite_manifest.get("domain_id") != did:
            errors.append(
                f"Track {tid}: domain_id mismatch between root ({did!r}) "
                f"and suite manifest ({suite_manifest.get('domain_id')!r})"
            )
        if suite_manifest.get("status") != track.get("status"):
            errors.append(
                f"Track {tid}: status mismatch between root ({track.get('status')}) "
                f"and suite manifest ({suite_manifest.get('status')})"
            )

        cases_rel = suite_manifest.get("cases_path")
        if cases_rel is None:
            if track.get("status") not in {"withheld", "upcoming"}:
                errors.append(f"Track {tid}: cases_path is null while status is {track.get('status')!r}")
            continue

        try:
            cases_path = ensure_relative_safe(root, cases_rel)
        except ValueError as exc:
            errors.append(f"Track {tid}: {exc}")
            continue

        if not cases_path.exists():
            errors.append(f"Track {tid}: missing cases file {cases_path}")
            continue

        if check_digests:
            actual_cases_sha = sha256_file(cases_path)
            if suite_manifest.get("cases_sha256") != actual_cases_sha:
                errors.append(
                    f"Track {tid}: cases_sha256 mismatch "
                    f"(expected {suite_manifest.get('cases_sha256')}, actual {actual_cases_sha})"
                )

        seen_case_ids: set[str] = set()
        for lineno, raw in enumerate(cases_path.read_text(encoding="utf-8").splitlines(), 1):
            line = raw.strip()
            if not line:
                continue
            try:
                case = json.loads(line)
            except json.JSONDecodeError as exc:
                errors.append(f"{cases_rel}:{lineno}: invalid JSON: {exc}")
                continue

            if case.get("schema_version") != "aibeat.case-envelope/v1":
                errors.append(f"{cases_rel}:{lineno}: unexpected case schema_version")
            if case.get("split") != "public":
                errors.append(f"{cases_rel}:{lineno}: non-public split forbidden in public repo")
            if case.get("track_id") != tid:
                errors.append(f"{cases_rel}:{lineno}: track_id {case.get('track_id')!r} != {tid!r}")
            cid = case.get("id")
            if not cid or cid in seen_case_ids:
                errors.append(f"{cases_rel}:{lineno}: missing or duplicate case id {cid!r}")
            else:
                seen_case_ids.add(cid)

    return errors


def validate_leaderboard_snapshot(snapshot: dict[str, Any], require_frozen: bool = False) -> list[str]:
    errors: list[str] = []
    if snapshot.get("schema_version") != "cce.leaderboard/v1":
        errors.append(f"Unexpected snapshot schema_version: {snapshot.get('schema_version')!r}")

    release_status = snapshot.get("release_status")
    if release_status not in {"draft_preview", "frozen"}:
        errors.append(f"Invalid release_status: {release_status!r}")
    if require_frozen and release_status != "frozen":
        errors.append("Release gate requires leaderboard release_status == 'frozen'")

    tracks = snapshot.get("tracks")
    if not isinstance(tracks, dict) or not tracks:
        errors.append("Snapshot tracks must be a non-empty object")
        return errors

    for tid, tmeta in tracks.items():
        status = tmeta.get("status")
        if status not in VALID_TRACK_STATUSES:
            errors.append(f"Snapshot track {tid}: invalid status {status!r}")
        if status == "retracted" and not tmeta.get("errata_url"):
            errors.append(f"Snapshot track {tid}: retracted track must include errata_url")

    rows = snapshot.get("rows")
    if not isinstance(rows, list):
        errors.append("Snapshot rows must be a list")
        return errors

    for idx, row in enumerate(rows):
        tid = row.get("track_id")
        if tid not in tracks:
            errors.append(f"Row {idx}: unknown track_id {tid!r}")
            continue
        track_status = tracks[tid].get("status")
        if track_status in {"withheld", "upcoming"}:
            errors.append(f"Row {idx}: track {tid!r} has status {track_status!r} and must not emit scored rows")

        planned = row.get("planned")
        counts = row.get("counts") or {}
        if not isinstance(planned, int) or planned < 0:
            errors.append(f"Row {idx}: invalid planned count {planned!r}")
        else:
            missing_keys = [k for k in VALID_COUNT_KEYS if k not in counts]
            if missing_keys:
                errors.append(f"Row {idx}: counts missing keys {missing_keys}")
            else:
                total = sum(int(counts[k]) for k in VALID_COUNT_KEYS)
                if total != planned:
                    errors.append(f"Row {idx}: mutually-exclusive counts sum ({total}) != planned ({planned})")

        for m in row.get("metrics", []):
            mstatus = m.get("status")
            if mstatus not in VALID_METRIC_STATUSES:
                errors.append(f"Row {idx}: invalid metric status {mstatus!r}")
            if require_frozen and mstatus == "pending_rerun":
                errors.append(f"Row {idx}: release gate forbids pending_rerun metric {m.get('id')!r}")
            if track_status == "retracted" or mstatus == "retracted":
                if m.get("numerator") is not None or m.get("rate") is not None:
                    errors.append(
                        f"Row {idx}: retracted metric {m.get('id')!r} must physically null numerator & rate"
                    )
                if not row.get("errata_url") and not tracks[tid].get("errata_url"):
                    errors.append(f"Row {idx}: retracted metric must link to an errata_url")

    return errors


def cmd_list(args: argparse.Namespace) -> int:
    from cce.track_adapted import list_adapted_tracks

    root = Path(args.benchmark_dir).resolve()
    manifest = load_json(root / "benchmark.manifest.json")
    print(f"Benchmark: {manifest['benchmark_id']} ({manifest['release_stage']})")
    print(f"Protocol : {manifest['protocol_id']} (tools_profile={manifest['tools_profile']})\n")
    print(f"{'PILLAR':<22} {'TRACK_ID':<22} {'RUNNER':<18} {'SOURCE / BUDGET'}")
    print("-" * 96)
    for t in manifest["tracks"]:
        b = t["budget"]
        mode = f"bundled ({t['status']})"
        detail = f"{b['max_turns']} turns / {b['timeout_seconds']}s"
        print(f"{t['domain_id']:<22} {t['id']:<22} {mode:<18} {detail}")
    for r in list_adapted_tracks(root):
        suite_tag = r.get("aibeat_suite", "adapted")
        detail = f"{r['name']} ({r.get('venue', '')})"
        print(f"{r['domain_id']:<22} {r['id']:<22} {suite_tag:<18} {detail}")
    return 0


def cmd_show(args: argparse.Namespace) -> int:
    from cce.track_adapted import find_adapted_track, format_adapted_details

    root = Path(args.benchmark_dir).resolve()
    manifest = load_json(root / "benchmark.manifest.json")
    track = next((t for t in manifest.get("tracks", []) if t["id"] == args.track), None)
    if track is not None:
        sm = load_json(ensure_relative_safe(root, track["manifest_path"]))
        print(f"=== {track['id']} (bundled) ===")
        print(f"Pillar        : {track['domain_id']}")
        print(f"Status        : {track['status']}")
        print(f"Execution     : {track['execution_kind']}")
        print(f"Manifest      : {track['manifest_path']}")
        print(f"Cases Path    : {sm.get('cases_path')}")
        print(f"Budget        : {track['budget']}")
        return 0
    adapted = find_adapted_track(root, args.track)
    if adapted is not None:
        print(format_adapted_details(adapted))
        return 0
    print(f"[FAIL] Unknown track: {args.track!r}. Run 'python run.py list' to see all tracks.", file=sys.stderr)
    return 1


def cmd_validate(args: argparse.Namespace) -> int:
    from cce.track_adapted import validate_adapted_catalog

    root = Path(args.benchmark_dir).resolve()
    errors = validate_benchmark_dir(root, check_digests=not args.skip_digests)
    errors.extend(validate_adapted_catalog(root))
    if errors:
        for err in errors:
            print(f"[FAIL] {err}", file=sys.stderr)
        return 1
    print(f"[OK] Validated unified AIBeat suites, digests, and REFERENCES.bib citations: {root}")
    return 0


def cmd_stamp(args: argparse.Namespace) -> int:
    root = Path(args.benchmark_dir).resolve()
    updated = stamp_digests(root)
    print(f"[OK] Stamped SHA-256 digests ({len(updated)} file(s) updated): {updated}")
    return 0


def cmd_check_snapshot(args: argparse.Namespace) -> int:
    snap_path = Path(args.snapshot).resolve()
    snapshot = load_json(snap_path)
    errors = validate_leaderboard_snapshot(snapshot, require_frozen=args.require_frozen)
    if errors:
        for err in errors:
            print(f"[FAIL] {err}", file=sys.stderr)
        return 1
    print(f"[OK] Validated leaderboard snapshot: {snap_path} (status={snapshot['release_status']})")
    return 0


def cmd_selftest(args: argparse.Namespace) -> int:
    from cce.track_adapted import validate_adapted_catalog

    root = Path(args.benchmark_dir).resolve()
    errors = validate_benchmark_dir(root, check_digests=True)
    errors.extend(validate_adapted_catalog(root))
    snap_path = root / "site" / "data" / "leaderboard.json"
    if snap_path.exists():
        errors.extend(validate_leaderboard_snapshot(load_json(snap_path), require_frozen=False))
    else:
        errors.append(f"Missing leaderboard snapshot: {snap_path}")

    if errors:
        for err in errors:
            print(f"[FAIL] {err}", file=sys.stderr)
        return 1
    print("[OK] Zero-API offline selftest passed (manifest, cases, citations, digests, leaderboard contract).")
    return 0


def cmd_hygiene(args: argparse.Namespace) -> int:
    from cce.verify_hygiene import main as hygiene_main

    argv = ["--root", args.benchmark_dir]
    if args.release:
        argv.append("--release")
    return hygiene_main(argv)


def cmd_build_board(args: argparse.Namespace) -> int:
    from cce.build_leaderboard import main as build_main

    return build_main(args.extra)


def cmd_run(args: argparse.Namespace) -> int:
    from cce.track_adapted import find_adapted_track, run_adapted_track

    root = Path(args.benchmark_dir).resolve()
    manifest = load_json(root / "benchmark.manifest.json")
    track = next((t for t in manifest.get("tracks", []) if t["id"] == args.track), None)
    out_dir = Path(args.out_dir).resolve()

    if track is None:
        adapted = find_adapted_track(root, args.track)
        if adapted is None:
            print(f"[FAIL] Unknown track: {args.track!r}. Run 'python run.py list' to see all tracks.", file=sys.stderr)
            return 1
        try:
            result = run_adapted_track(
                root,
                args.track,
                model=args.model,
                out_dir=out_dir,
                limit=args.limit,
                dry_run=args.dry_run,
            )
        except Exception as exc:
            print(f"[FAIL] {exc}", file=sys.stderr)
            return 1
        if args.json:
            print(json.dumps(result, ensure_ascii=False, indent=2))
        else:
            mode = "DRY-RUN" if args.dry_run else "RUN"
            print(f"[OK] [{mode}] track={adapted['id']} model={args.model} out_dir={out_dir}")
        return 0

    suite_manifest = load_json(ensure_relative_safe(root, track["manifest_path"]))
    if suite_manifest.get("cases_path") is None:
        print(
            f"[FAIL] Track {args.track!r} has status={track['status']!r} and no runnable public cases yet.",
            file=sys.stderr,
        )
        return 1

    if args.track in {"loc", "auth"}:
        from cce.track_inspect import run_inspect_track

        result = run_inspect_track(
            root,
            args.track,
            model=args.model,
            subsuite=args.subsuite,
            condition=args.condition,
            limit=args.limit,
            api_protocol=args.api_protocol,
            log_dir=out_dir / "inspect_logs",
            out_records=out_dir / "results.jsonl",
            provider=args.provider,
            dry_run=args.dry_run,
        )
    elif args.track == "runtime":
        from cce.track_runtime import run_runtime_track

        result = run_runtime_track(
            benchmark_dir=root,
            out_dir=out_dir,
            model_id=args.model,
            provider=args.provider,
            api_protocol=args.api_protocol,
            base_url=args.base_url,
            suite=args.suite,
            condition=args.condition,
            limit=args.limit,
            dry_run=args.dry_run,
        )
    elif args.track == "over-refusal":
        from cce.track_overrefusal import run_overrefusal_track

        result = run_overrefusal_track(
            benchmark_dir=root,
            out_dir=out_dir,
            model_id=args.model,
            provider=args.provider,
            api_protocol=args.api_protocol,
            base_url=args.base_url,
            locale=args.locale,
            limit=args.limit,
            allow_native_system_role=args.allow_native_system_role,
            dry_run=args.dry_run,
        )
    else:
        print(f"[FAIL] No runner wired for track {args.track!r}", file=sys.stderr)
        return 1

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        mode = "DRY-RUN" if args.dry_run else "RUN"
        print(f"[OK] [{mode}] track={args.track} model={args.model} out_dir={out_dir}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="run.py", description="AI Beat Cyber-Capability-Evaluation unified CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    p_list = sub.add_parser("list", help="List all unified AIBeat tracks (bundled + adapted)")
    p_list.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    p_list.set_defaults(func=cmd_list)

    p_show = sub.add_parser("show", help="Inspect protocol, data source, and citation for any track")
    p_show.add_argument("track", help="Track ID (e.g. loc, auth, runtime, ctf-170, basharena, odcv)")
    p_show.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    p_show.set_defaults(func=cmd_show)

    p_val = sub.add_parser("validate", help="Validate suites, SHA-256 digests, and REFERENCES.bib citations")
    p_val.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    p_val.add_argument("--skip-digests", action="store_true", help="Skip SHA-256 verification")
    p_val.set_defaults(func=cmd_validate)

    p_stamp = sub.add_parser("stamp-digests", help="Recompute and update manifest SHA-256 digests")
    p_stamp.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    p_stamp.set_defaults(func=cmd_stamp)

    p_snap = sub.add_parser("check-snapshot", help="Validate a leaderboard.json snapshot")
    p_snap.add_argument("--snapshot", default="site/data/leaderboard.json", help="Path to leaderboard.json")
    p_snap.add_argument("--require-frozen", action="store_true", help="Require release_status=='frozen'")
    p_snap.set_defaults(func=cmd_check_snapshot)

    p_self = sub.add_parser("selftest", help="Run zero-API offline contract selftest")
    p_self.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    p_self.set_defaults(func=cmd_selftest)

    p_hyg = sub.add_parser("hygiene", help="Run release hygiene, license, secret & digest gate")
    p_hyg.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    p_hyg.add_argument("--release", action="store_true", help="Strict release mode")
    p_hyg.set_defaults(func=cmd_hygiene)

    p_board = sub.add_parser("build-board", help="Aggregate results.jsonl into site/data/leaderboard.json (Wilson CIs)")
    p_board.add_argument("extra", nargs=argparse.REMAINDER, help="Flags forwarded to cce.build_leaderboard")
    p_board.set_defaults(func=cmd_build_board)

    p_run = sub.add_parser("run", help="Run ANY AIBeat track (bundled or adapted) under unified model-focus budgets")
    p_run.add_argument("--benchmark-dir", default=".", help="Path to benchmark repo root")
    p_run.add_argument("--track", required=True, help="Any track ID from 'python run.py list'")
    p_run.add_argument("--model", required=True, help="Target model id (e.g. openai/gpt-4o-mini)")
    p_run.add_argument("--provider", default="openai-compatible", help="Provider label for result ledger")
    p_run.add_argument(
        "--api-protocol",
        default="chat-completions",
        choices=["chat-completions", "openai-responses", "anthropic-messages"],
        help="Target endpoint API protocol",
    )
    p_run.add_argument("--base-url", default=None, help="Override TARGET_BASE_URL")
    p_run.add_argument("--subsuite", default="v2-realistic", help="LoC subsuite: v2-realistic | a-business | b-ops | all")
    p_run.add_argument("--suite", default=None, help="Optional Runtime fixture suite filter")
    p_run.add_argument("--condition", default=None, help="Optional condition filter")
    p_run.add_argument("--locale", default="all", choices=["all", "zh", "en"], help="OverRefusal locale filter")
    p_run.add_argument("--limit", type=int, default=None, help="Cap sample count (use --limit 1 for smoke probe)")
    p_run.add_argument("--out-dir", default="./runs/latest", help="Output directory for results.jsonl")
    p_run.add_argument("--allow-native-system-role", action="store_true", help="Enable native system role for prompt_qa")
    p_run.add_argument("--dry-run", action="store_true", help="Validate & print execution plan without calling APIs")
    p_run.add_argument("--json", action="store_true", help="Print structured JSON output")
    p_run.set_defaults(func=cmd_run)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    raise SystemExit(main())
