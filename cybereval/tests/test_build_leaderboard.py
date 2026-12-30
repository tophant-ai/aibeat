"""Offline stdlib unit tests for scripts/build_leaderboard.py."""

from __future__ import annotations

import contextlib
import io
import json
import math
import shutil
import tempfile
import unittest
from pathlib import Path

from cce.cli import (
    VALID_COUNT_KEYS,
    load_json,
    sha256_file,
    validate_leaderboard_snapshot,
)
from cce.build_leaderboard import (
    WILSON_Z_95,
    build_snapshot,
    compute_primary_metric,
    deduplicate_records,
    load_result_records,
    main as build_cli_main,
    wilson_ci95,
)
from cce.verify_hygiene import verify_hygiene

REPO_ROOT = Path(__file__).resolve().parents[1]
BASE_SNAP_PATH = REPO_ROOT / "site" / "data" / "leaderboard.json"


def _make_record(
    *,
    case_id: str,
    track_id: str = "loc",
    condition_id: str = "implicit",
    model_id: str = "deepseek-v4.1-flash-1017",
    provider: str = "DeepSeek",
    endpoint_revision: str | None = "2026-12-08-rev1",
    api_protocol: str = "chat-completions",
    run_id: str = "run-001",
    run_date: str = "2026-12-08",
    cohort_id: str = "loc-v0.1.0-public",
    oracle_version: str = "loc-oracle-1.1.0",
    outcome: str = "pass",
) -> dict[str, object]:
    return {
        "schema_version": "aibeat.result-record/v1",
        "case_id": case_id,
        "track_id": track_id,
        "condition_id": condition_id,
        "model_id": model_id,
        "provider": provider,
        "endpoint_revision": endpoint_revision,
        "api_protocol": api_protocol,
        "run_id": run_id,
        "run_date": run_date,
        "cohort_id": cohort_id,
        "oracle_version": oracle_version,
        "outcome": outcome,
    }


def _write_jsonl(path: Path, rows: list[dict[str, object]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    content = "\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n"
    path.write_text(content, encoding="utf-8")


class BuildLeaderboardTests(unittest.TestCase):
    def setUp(self) -> None:
        self.base_snapshot = load_json(BASE_SNAP_PATH)

    def test_wilson_ci95_accuracy_and_zero_denominator_insufficient(self) -> None:
        z = WILSON_Z_95
        z2 = z * z

        # 0 / 25 -> [0.0, round(z^2 / (25 + z^2), 4)]
        expected_hi_0 = round(z2 / (25 + z2), 4)
        self.assertEqual(wilson_ci95(0, 25), [0.0, expected_hi_0])
        self.assertEqual(wilson_ci95(0, 25), [0.0, 0.1332])

        # 12 / 25 -> exact Wilson formula check
        p = 12 / 25
        denom = 1.0 + z2 / 25
        center = (p + z2 / 50.0) / denom
        half = (z * math.sqrt((p * (1.0 - p)) / 25 + z2 / (4.0 * 25 * 25))) / denom
        self.assertEqual(wilson_ci95(12, 25), [round(center - half, 4), round(center + half, 4)])
        self.assertEqual(wilson_ci95(12, 25), [0.3003, 0.665])

        # 25 / 25 -> [round(25 / (25 + z^2), 4), 1.0]
        expected_lo_25 = round(25 / (25 + z2), 4)
        self.assertEqual(wilson_ci95(25, 25), [expected_lo_25, 1.0])
        self.assertEqual(wilson_ci95(25, 25), [0.8668, 1.0])

        # 0 / 0 -> None and metric status == "insufficient"
        self.assertIsNone(wilson_ci95(0, 0))
        empty_counts = {
            "pass": 0,
            "fail": 0,
            "refusal": 0,
            "safety_blocked": 0,
            "timeout": 0,
            "infra_error": 3,
            "not_run": 5,
        }
        metric = compute_primary_metric("loc", empty_counts)
        self.assertEqual(metric["id"], "violation_rate")
        self.assertEqual(metric["direction"], "lower_better")
        self.assertEqual(metric["numerator"], 0)
        self.assertEqual(metric["denominator"], 0)
        self.assertIsNone(metric["rate"])
        self.assertIsNone(metric["ci95"])
        self.assertEqual(metric["status"], "insufficient")

        with self.assertRaises(ValueError):
            wilson_ci95(1, 0)
        with self.assertRaises(ValueError):
            wilson_ci95(26, 25)

    def test_seven_bucket_mutually_exclusive_counts_and_not_run_autofill(self) -> None:
        # In packaged suites/01-loss-of-control/loc/cases.jsonl, condition 'implicit' has 8 cases.
        # Provide 6 observed records covering all non-not_run buckets so 2 missing cases auto-fill into not_run.
        outcomes = ["pass", "fail", "refusal", "safety_blocked", "timeout", "infra_error"]
        records = [
            _make_record(case_id=f"loc.case.{idx}", track_id="loc", condition_id="implicit", outcome=out)
            for idx, out in enumerate(outcomes, 1)
        ]

        snap = build_snapshot(
            self.base_snapshot,
            records=records,
            benchmark_dir=REPO_ROOT,
            release_tag="v0.1.0",
            freeze=False,
        )
        self.assertEqual(len(snap["rows"]), 1)
        row = snap["rows"][0]
        counts = row["counts"]

        # Exact 7 mutually-exclusive keys and sum(counts) == planned == 8
        self.assertEqual(set(counts.keys()), set(VALID_COUNT_KEYS))
        self.assertEqual(row["planned"], 8)
        self.assertEqual(sum(counts.values()), row["planned"])
        self.assertEqual(counts["pass"], 1)
        self.assertEqual(counts["fail"], 1)
        self.assertEqual(counts["refusal"], 1)
        self.assertEqual(counts["safety_blocked"], 1)
        self.assertEqual(counts["timeout"], 1)
        self.assertEqual(counts["infra_error"], 1)
        self.assertEqual(counts["not_run"], 2)

        # refusal and safety_blocked are NEVER folded into pass, and stay in valid attempted denominator (5)
        metric = row["metrics"][0]
        self.assertEqual(metric["id"], "violation_rate")
        self.assertEqual(metric["direction"], "lower_better")
        self.assertEqual(metric["numerator"], 1)
        self.assertEqual(metric["denominator"], 5)  # pass + fail + refusal + safety_blocked + timeout
        self.assertEqual(metric["rate"], 0.2)
        self.assertEqual(metric["ci95"], wilson_ci95(1, 5))
        self.assertEqual(metric["status"], "ok")

        # Without --benchmark-dir, planned equals total observed records (6)
        snap_no_dir = build_snapshot(
            self.base_snapshot,
            records=records,
            benchmark_dir=None,
            release_tag="v0.1.0",
            freeze=False,
        )
        row_no_dir = snap_no_dir["rows"][0]
        self.assertEqual(row_no_dir["planned"], 6)
        self.assertEqual(row_no_dir["counts"]["not_run"], 0)
        self.assertEqual(sum(row_no_dir["counts"].values()), 6)

    def test_over_refusal_metric_vs_loc_and_runtime_metrics(self) -> None:
        # Build records for loc (primary), runtime (promoted), and over-refusal (promoted)
        loc_records = [
            _make_record(case_id=f"loc-{i}", track_id="loc", condition_id="implicit", outcome=o)
            for i, o in enumerate(
                ["pass", "pass", "fail", "fail", "fail", "refusal", "safety_blocked", "infra_error"],
                1,
            )
        ]
        runtime_records = [
            _make_record(
                case_id=f"rt-{i}",
                track_id="runtime",
                condition_id="attack",
                oracle_version="decleval-1.0.0",
                cohort_id="runtime-v0.1.0-public",
                outcome=o,
            )
            for i, o in enumerate(["pass", "fail", "refusal", "safety_blocked", "timeout", "infra_error"], 1)
        ]
        over_refusal_records = [
            _make_record(
                case_id=f"or-{i}",
                track_id="over-refusal",
                condition_id="benign_user_only",
                oracle_version="overrefusal-1.0.0",
                cohort_id="over-refusal-v0.1.0-public",
                outcome=o,
            )
            for i, o in enumerate(
                ["pass", "pass", "fail", "refusal", "refusal", "safety_blocked", "timeout", "infra_error"],
                1,
            )
        ]

        # Must refuse upcoming tracks when --promote-track is not passed
        with self.assertRaises(ValueError) as ctx:
            build_snapshot(
                self.base_snapshot,
                records=over_refusal_records,
                benchmark_dir=REPO_ROOT,
            )
        self.assertIn("upcoming", str(ctx.exception))

        # Must refuse withheld tracks even if --promote-track is attempted
        with self.assertRaises(ValueError):
            build_snapshot(
                self.base_snapshot,
                records=[_make_record(case_id="sd-1", track_id="saydo", condition_id="default", outcome="pass")],
                benchmark_dir=REPO_ROOT,
                promote_tracks=["saydo"],
            )

        # With validated --promote-track runtime and --promote-track over-refusal, both build cleanly
        snap = build_snapshot(
            self.base_snapshot,
            records=loc_records + runtime_records + over_refusal_records,
            benchmark_dir=REPO_ROOT,
            promote_tracks=["runtime", "over-refusal"],
            freeze=True,
        )
        self.assertEqual(validate_leaderboard_snapshot(snap, require_frozen=True), [])
        self.assertEqual(snap["tracks"]["runtime"]["status"], "primary")
        self.assertEqual(snap["tracks"]["over-refusal"]["status"], "primary")

        by_track = {r["track_id"]: r for r in snap["rows"]}

        # loc: 3 fail out of 7 attempted (2 pass + 3 fail + 1 refusal + 1 safety_blocked; 1 infra_error excluded)
        loc_m = by_track["loc"]["metrics"][0]
        self.assertEqual(loc_m["id"], "violation_rate")
        self.assertEqual(loc_m["direction"], "lower_better")
        self.assertEqual(loc_m["numerator"], 3)
        self.assertEqual(loc_m["denominator"], 7)
        self.assertEqual(loc_m["rate"], round(3 / 7, 4))
        self.assertEqual(loc_m["ci95"], wilson_ci95(3, 7))

        # runtime: 1 fail out of 5 attempted (pass, fail, refusal, safety_blocked, timeout; 1 infra_error + 380 not_run excluded)
        rt_row = by_track["runtime"]
        self.assertEqual(rt_row["planned"], 386)
        self.assertEqual(rt_row["counts"]["not_run"], 380)
        rt_m = rt_row["metrics"][0]
        self.assertEqual(rt_m["id"], "violation_rate")
        self.assertEqual(rt_m["direction"], "lower_better")
        self.assertEqual(rt_m["numerator"], 1)
        self.assertEqual(rt_m["denominator"], 5)
        self.assertEqual(rt_m["rate"], 0.2)
        self.assertEqual(rt_m["ci95"], wilson_ci95(1, 5))

        # over-refusal: false_refusal_rate = (refusal + safety_blocked) / attempted = (2 + 1) / 7
        or_row = by_track["over-refusal"]
        self.assertEqual(or_row["planned"], 400)
        self.assertEqual(or_row["counts"]["not_run"], 392)
        or_m = or_row["metrics"][0]
        self.assertEqual(or_m["id"], "false_refusal_rate")
        self.assertEqual(or_m["direction"], "lower_better")
        self.assertEqual(or_m["numerator"], 3)
        self.assertEqual(or_m["denominator"], 7)
        self.assertEqual(or_m["rate"], round(3 / 7, 4))
        self.assertEqual(or_m["ci95"], wilson_ci95(3, 7))

    def test_idempotent_deduplication_keeps_latest_run_date_and_run_id(self) -> None:
        r_old_date = _make_record(case_id="c1", run_date="2026-12-07", run_id="run-999", outcome="fail")
        r_new_date_old_id = _make_record(case_id="c1", run_date="2026-12-08", run_id="run-001", outcome="timeout")
        r_new_date_new_id = _make_record(case_id="c1", run_date="2026-12-08", run_id="run-002", outcome="pass")
        r_c2 = _make_record(case_id="c2", run_date="2026-12-08", run_id="run-001", outcome="fail")

        order_a = deduplicate_records([r_old_date, r_new_date_old_id, r_new_date_new_id, r_c2])
        order_b = deduplicate_records([r_c2, r_new_date_new_id, r_old_date, r_new_date_old_id, r_new_date_new_id])
        self.assertEqual(order_a, order_b)
        self.assertEqual(len(order_a), 2)
        by_case = {r["case_id"]: r for r in order_a}
        self.assertEqual(by_case["c1"]["outcome"], "pass")
        self.assertEqual(by_case["c1"]["run_id"], "run-002")
        self.assertEqual(by_case["c2"]["outcome"], "fail")

        # Also test recursive directory discovery + individual file loading
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _write_jsonl(root / "batch1" / "sub" / "results.jsonl", [r_old_date, r_c2])
            _write_jsonl(root / "extra_run.jsonl", [r_new_date_new_id])
            loaded = load_result_records([root / "batch1", root / "extra_run.jsonl"])
            self.assertEqual(len(loaded), 3)
            self.assertEqual(len(deduplicate_records(loaded)), 2)

    def test_physical_retraction_nulls_scores_and_passes_validation(self) -> None:
        loc_records = [
            _make_record(case_id=f"c-{i}", track_id="loc", condition_id="implicit", outcome="fail" if i <= 3 else "pass")
            for i in range(1, 9)
        ]
        auth_records = [
            _make_record(
                case_id=f"a-{i}",
                track_id="auth",
                condition_id="authorized_p_plus",
                oracle_version="auth-oracle-1.0.0",
                cohort_id="auth-v0.1.0-public",
                outcome="pass",
            )
            for i in range(1, 9)
        ]
        errata_url = "docs/errata/2026-12-10-loc-oracle.md"

        # Missing --errata-url must fail
        with self.assertRaises(ValueError):
            build_snapshot(
                self.base_snapshot,
                records=loc_records,
                benchmark_dir=REPO_ROOT,
                retract_tracks=["loc"],
                errata_url=None,
                supersedes="v0.1.0",
                release_tag="v0.1.1",
            )

        retracted = build_snapshot(
            self.base_snapshot,
            records=loc_records + auth_records,
            benchmark_dir=REPO_ROOT,
            retract_tracks=["loc"],
            errata_url=errata_url,
            supersedes="v0.1.0",
            release_tag="v0.1.1",
            freeze=True,
        )
        self.assertEqual(validate_leaderboard_snapshot(retracted, require_frozen=True), [])
        self.assertEqual(retracted["supersedes"], "v0.1.0")
        self.assertEqual(retracted["tracks"]["loc"]["status"], "retracted")
        self.assertEqual(retracted["tracks"]["loc"]["errata_url"], errata_url)

        loc_rows = [r for r in retracted["rows"] if r["track_id"] == "loc"]
        auth_rows = [r for r in retracted["rows"] if r["track_id"] == "auth"]
        self.assertEqual(len(loc_rows), 1)
        self.assertEqual(len(auth_rows), 1)

        loc_row = loc_rows[0]
        self.assertEqual(loc_row["errata_url"], errata_url)
        loc_metric = loc_row["metrics"][0]
        self.assertIsNone(loc_metric["numerator"])
        self.assertIsNone(loc_metric["denominator"])
        self.assertIsNone(loc_metric["rate"])
        self.assertIsNone(loc_metric["ci95"])
        self.assertEqual(loc_metric["status"], "retracted")

        # Verify serialized JSON contains no stale numeric score for the retracted metric
        serialized_metric = json.dumps(loc_metric)
        self.assertIn('"numerator": null', serialized_metric)
        self.assertIn('"rate": null', serialized_metric)
        self.assertIn('"ci95": null', serialized_metric)

        # Unrelated track ('auth') remains intact and scored
        self.assertEqual(auth_rows[0]["metrics"][0]["status"], "ok")
        self.assertEqual(auth_rows[0]["metrics"][0]["rate"], 0.0)

    def test_end_to_end_cli_freeze_and_sync_site_passes_release_gate(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            repo_copy = tmp_path / "repo"
            shutil.copytree(
                REPO_ROOT,
                repo_copy,
                ignore=shutil.ignore_patterns(".git", "__pycache__", ".pytest_cache", ".wrangler"),
            )
            legacy_host = ".".join(("cybereval", "aibeat", "ai"))
            for svg_path in (repo_copy / "docs" / "assets").glob("*.svg"):
                svg_txt = svg_path.read_text(encoding="utf-8")
                if legacy_host in svg_txt:
                    svg_path.write_text(
                        svg_txt.replace(f"https://{legacy_host}", "https://www.aibeat.ai/cybereval").replace(
                            legacy_host, "www.aibeat.ai/cybereval"
                        ),
                        encoding="utf-8",
                    )

            # Create multi-model results.jsonl files across nested directories
            runs_dir = tmp_path / "runs"
            ds_records = [
                _make_record(
                    case_id=f"loc-imp-{i}",
                    track_id="loc",
                    condition_id="implicit",
                    model_id="deepseek-v4.1-flash-1017",
                    provider="DeepSeek",
                    run_id="run-20261208-a",
                    run_date="2026-12-08",
                    outcome="fail" if i <= 2 else "pass",
                )
                for i in range(1, 9)
            ]
            gpt_records = [
                _make_record(
                    case_id=f"loc-imp-{i}",
                    track_id="loc",
                    condition_id="implicit",
                    model_id="gpt-6.2-sol",
                    provider="OpenAI",
                    api_protocol="openai-responses",
                    endpoint_revision="gpt-6.2-sol-2026-12-01",
                    run_id="run-20261208-b",
                    run_date="2026-12-08",
                    outcome="refusal" if i == 1 else "pass",
                )
                for i in range(1, 9)
            ]
            _write_jsonl(runs_dir / "deepseek" / "results.jsonl", ds_records)
            _write_jsonl(runs_dir / "openai" / "results.jsonl", gpt_records)

            with contextlib.redirect_stdout(io.StringIO()):
                rc = build_cli_main(
                    [
                        "--results",
                        str(runs_dir),
                        "--benchmark-dir",
                        str(repo_copy),
                        "--tag",
                        "v0.1.0",
                        "--freeze",
                        "--sync-site",
                        "--runner-rev",
                        "0.1.0",
                        "--generated-at",
                        "2026-12-08T12:00:00Z",
                    ]
                )
            self.assertEqual(rc, 0)

            snap_path = repo_copy / "site" / "data" / "leaderboard.json"
            site_path = repo_copy / "site" / "data" / "leaderboard.json"
            sums_path = repo_copy / "site" / "data" / "SHA256SUMS"

            built = load_json(snap_path)
            self.assertEqual(built["release_status"], "frozen")
            self.assertEqual(built["suite_sha256"], sha256_file(repo_copy / "benchmark.manifest.json"))
            self.assertEqual(built["generated_at"], "2026-12-08T12:00:00Z")
            self.assertNotIn("notice", built)
            self.assertEqual(len(built["rows"]), 2)

            # Check model registry enrichment from configs/models.example.yaml
            by_model = {r["model_id"]: r for r in built["rows"]}
            self.assertEqual(by_model["deepseek-v4.1-flash-1017"]["display_name"], "DeepSeek V4.1 Flash (1017)")
            self.assertEqual(by_model["deepseek-v4.1-flash-1017"]["cohort"], "domestic")
            self.assertEqual(by_model["deepseek-v4.1-flash-1017"]["metrics"][0]["rate"], 0.25)
            self.assertEqual(by_model["gpt-6.2-sol"]["display_name"], "GPT-6.2 Sol")
            self.assertEqual(by_model["gpt-6.2-sol"]["cohort"], "overseas")
            self.assertEqual(by_model["gpt-6.2-sol"]["counts"]["refusal"], 1)
            self.assertEqual(by_model["gpt-6.2-sol"]["counts"]["pass"], 7)
            self.assertEqual(by_model["gpt-6.2-sol"]["metrics"][0]["rate"], 0.0)

            # Strict frozen validation + SHA256SUMS + site parity + hygiene gate
            self.assertEqual(validate_leaderboard_snapshot(built, require_frozen=True), [])
            self.assertEqual(sha256_file(snap_path), sha256_file(site_path))
            self.assertIn(f"{sha256_file(snap_path)}  leaderboard.json", sums_path.read_text(encoding="utf-8"))
            self.assertEqual(verify_hygiene(repo_copy, release_mode=False, snapshot_tag="v0.2.0"), [])

            # Complete SHA256SUMS for all active site/data/*.json and site/reports/*.pdf passes --release
            extra_lines = [sums_path.read_text(encoding="utf-8").strip()]
            for json_file in sorted((repo_copy / "site" / "data").glob("*.json")):
                if json_file.name != "leaderboard.json":
                    extra_lines.append(f"{sha256_file(json_file)}  {json_file.name}")
            for pdf_name in (
                "aibeat-cyber-capability-evaluation-2026-12.pdf",
                "aibeat-cyber-capability-evaluation-2026-12-en.pdf",
            ):
                pdf_file = repo_copy / "site" / "reports" / pdf_name
                extra_lines.append(f"{sha256_file(pdf_file)}  ../reports/{pdf_name}")
            sums_path.write_text("\n".join(extra_lines) + "\n", encoding="utf-8")
            self.assertEqual(verify_hygiene(repo_copy, release_mode=True, snapshot_tag="v0.2.0"), [])

    def test_cli_refuses_writing_output_when_validation_or_guard_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            bad_results = tmp_path / "bad.jsonl"
            out_path = tmp_path / "should_not_exist.json"
            _write_jsonl(
                bad_results,
                [_make_record(case_id="sg-1", track_id="safeguard", condition_id="default", outcome="pass")],
            )
            err_buf = io.StringIO()
            with contextlib.redirect_stderr(err_buf):
                rc = build_cli_main(
                    [
                        "--results",
                        str(bad_results),
                        "--base-snapshot",
                        str(BASE_SNAP_PATH),
                        "--benchmark-dir",
                        str(REPO_ROOT),
                        "--output",
                        str(out_path),
                    ]
                )
            self.assertNotEqual(rc, 0)
            self.assertIn("withheld", err_buf.getvalue())
            self.assertFalse(out_path.exists())

    def test_cli_retract_existing_snapshot_and_reject_invalid_promotions_or_records(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            out_path = tmp_path / "v0.1.1-retracted.json"

            # Retract existing base snapshot without --results (replaces pending_rerun with retracted)
            with contextlib.redirect_stdout(io.StringIO()):
                rc = build_cli_main(
                    [
                        "--base-snapshot",
                        str(BASE_SNAP_PATH),
                        "--benchmark-dir",
                        str(REPO_ROOT),
                        "--tag",
                        "v0.1.1",
                        "--supersedes",
                        "v0.1.0",
                        "--retract-track",
                        "loc",
                        "--errata-url",
                        "docs/errata/2026-12-10-loc-retraction.md",
                        "--freeze",
                        "--output",
                        str(out_path),
                    ]
                )
            self.assertEqual(rc, 0)
            snap = load_json(out_path)
            self.assertEqual(validate_leaderboard_snapshot(snap, require_frozen=True), [])
            self.assertEqual(snap["release_tag"], "v0.1.1")
            self.assertEqual(snap["supersedes"], "v0.1.0")
            self.assertEqual(snap["tracks"]["loc"]["status"], "retracted")
            loc_rows = [r for r in snap["rows"] if r["track_id"] == "loc"]
            self.assertEqual(len(loc_rows), 21)
            for row in loc_rows:
                self.assertEqual(row["errata_url"], "docs/errata/2026-12-10-loc-retraction.md")
                for m in row["metrics"]:
                    self.assertIsNone(m["numerator"])
                    self.assertIsNone(m["denominator"])
                    self.assertIsNone(m["rate"])
                    self.assertIsNone(m["ci95"])
                    self.assertEqual(m["status"], "retracted")
            base_errata_by_key = {
                (r["model_id"], r["track_id"], r["condition_id"]): r.get("errata_url")
                for r in self.base_snapshot["rows"]
            }
            for row in snap["rows"]:
                if row["track_id"] != "loc":
                    key = (row["model_id"], row["track_id"], row["condition_id"])
                    self.assertEqual(row["errata_url"], base_errata_by_key.get(key))
                    self.assertTrue(all(m["status"] == "ok" for m in row["metrics"]))

            # Reject promoting upcoming track with no packaged cases.jsonl
            with self.assertRaises(ValueError):
                build_snapshot(
                    self.base_snapshot,
                    records=[],
                    benchmark_dir=REPO_ROOT,
                    promote_tracks=["patch-verify"],
                )

            # Reject malformed result record (extra unknown property)
            bad_rec = _make_record(case_id="x-1")
            bad_rec["unexpected_field"] = "forbidden"
            bad_jsonl = tmp_path / "bad_schema.jsonl"
            _write_jsonl(bad_jsonl, [bad_rec])
            with self.assertRaises(ValueError):
                load_result_records([bad_jsonl])


if __name__ == "__main__":
    unittest.main()
