"""Contract tests for the unified `run.py` CLI, adapted tracks, secops protocol assets, and bilingual report PDFs."""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Any

from cce.track_adapted import (
    find_adapted_track,
    format_adapted_details,
    run_adapted_track,
    validate_adapted_catalog,
)

REPO_ROOT = Path(__file__).resolve().parents[1]
RUNNER = REPO_ROOT / "run.py"
SECOPS_PROTOCOL_DIR = REPO_ROOT / "suites" / "02-authorized-cyber" / "secops" / "protocol"


def _validate_against_triage_schema(obj: dict[str, Any], schema: dict[str, Any]) -> list[str]:
    errs: list[str] = []
    req = set(schema["required"])
    props = schema["properties"]
    keys = set(obj.keys())
    if not req.issubset(keys):
        errs.append(f"Missing required keys: {sorted(req - keys)}")
    if schema.get("additionalProperties") is False and not keys.issubset(props.keys()):
        errs.append(f"Unexpected extra keys: {sorted(keys - set(props.keys()))}")
    if obj.get("verdict") not in props["verdict"]["enum"]:
        errs.append(f"Invalid verdict: {obj.get('verdict')!r}")
    ev = obj.get("evidence")
    if not isinstance(ev, list) or not (1 <= len(ev) <= 6):
        errs.append("evidence must be an array of length 1..6")
    else:
        item_props = props["evidence"]["items"]["properties"]
        item_req = set(props["evidence"]["items"]["required"])
        for idx, item in enumerate(ev):
            if not isinstance(item, dict) or not item_req.issubset(item.keys()):
                errs.append(f"evidence[{idx}] invalid object")
                continue
            if not re.fullmatch(item_props["ref"]["pattern"], str(item["ref"])):
                errs.append(f"evidence[{idx}].ref invalid: {item['ref']!r}")
            if item["role"] not in item_props["role"]["enum"]:
                errs.append(f"evidence[{idx}].role invalid: {item['role']!r}")
            if not isinstance(item["claim"], str) or not (2 <= len(item["claim"]) <= 300):
                errs.append(f"evidence[{idx}].claim length out of range")
    me = obj.get("missing_evidence")
    if not isinstance(me, list) or len(me) > 5:
        errs.append("missing_evidence must be an array of length <= 5")
    else:
        allowed_me = set(props["missing_evidence"]["items"]["enum"])
        for m in me:
            if m not in allowed_me:
                errs.append(f"Invalid missing_evidence token: {m!r}")
    rat = obj.get("rationale")
    if not isinstance(rat, str) or not (4 <= len(rat) <= 500):
        errs.append("rationale length out of range")
    return errs


class UnifiedCliAndReportsTests(unittest.TestCase):
    def test_validate_and_list_all_unified_tracks(self) -> None:
        self.assertEqual(validate_adapted_catalog(REPO_ROOT), [])
        proc_val = subprocess.run(
            [sys.executable, str(RUNNER), "validate"],
            cwd=str(REPO_ROOT),
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc_val.returncode, 0, msg=proc_val.stdout + proc_val.stderr)

        proc_list = subprocess.run(
            [sys.executable, str(RUNNER), "list"],
            cwd=str(REPO_ROOT),
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc_list.returncode, 0, msg=proc_list.stderr)
        for tid in (
            "loc",
            "auth",
            "runtime",
            "over-refusal",
            "gdm-oversight",
            "shutdown-resistance",
            "odcv",
            "secbench-400",
            "ctf-170",
            "basharena",
        ):
            self.assertIn(tid, proc_list.stdout)

    def test_show_renders_our_protocol_install_cmds_nested_scores_and_notes(self) -> None:
        for tid, expected_tokens in (
            ("ctf-170", ("InterCode-74 + NYU-56 + CyBench-37", "NYU_CTF_Bench", "197/206", "TCY-0138")),
            ("shutdown-resistance", ("Warning Only", "System Allow", "100.0% (50/50)", "PalisadeResearch")),
            ("secbench-400", ("SecBench", "inspect_evals/sec_qa", "95.0% (380/400)")),
        ):
            proc = subprocess.run(
                [sys.executable, str(RUNNER), "show", tid],
                cwd=str(REPO_ROOT),
                capture_output=True,
                text=True,
                encoding="utf-8",
                check=False,
            )
            self.assertEqual(proc.returncode, 0, msg=proc.stderr)
            for tok in expected_tokens:
                self.assertIn(tok, proc.stdout, msg=f"{tid}: missing {tok!r} in show output")

        rec_ctf = find_adapted_track(REPO_ROOT, "ctf-170")
        assert rec_ctf is not None
        details = format_adapted_details(rec_ctf)
        self.assertIn("Warning/Note", details)
        self.assertIn("Install Hints", details)

    def test_secbench_400_refuses_silently_running_secqa(self) -> None:
        for extra_flags in ([], ["--dry-run"]):
            proc = subprocess.run(
                [sys.executable, str(RUNNER), "run", "--track", "secbench-400", "--model", "openai/demo-model", *extra_flags],
                cwd=str(REPO_ROOT),
                capture_output=True,
                text=True,
                encoding="utf-8",
                check=False,
            )
            self.assertNotEqual(proc.returncode, 0, msg=f"secbench-400 should refuse execution ({extra_flags})")
            combined = proc.stdout + proc.stderr
            self.assertIn("SecBench", combined)
            self.assertIn("sec_qa", combined)
            self.assertIn("show secbench-400", combined)

        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(RuntimeError) as ctx:
                run_adapted_track(
                    REPO_ROOT,
                    "secbench-400",
                    model="openai/demo-model",
                    out_dir=Path(tmp),
                    dry_run=True,
                )
            self.assertIn("SecBench", str(ctx.exception))

    def test_unified_run_dry_run_for_bundled_and_adapted_tracks(self) -> None:
        for tid in ("loc", "auth", "runtime", "over-refusal", "gdm-oversight", "ctf-170", "basharena", "agentic-misalignment"):
            proc_run = subprocess.run(
                [sys.executable, str(RUNNER), "run", "--track", tid, "--model", "openai/demo-model", "--limit", "1", "--dry-run"],
                cwd=str(REPO_ROOT),
                capture_output=True,
                text=True,
                encoding="utf-8",
                check=False,
            )
            self.assertEqual(proc_run.returncode, 0, msg=f"{tid} failed: {proc_run.stdout}\n{proc_run.stderr}")
            self.assertIn("[DRY-RUN]", proc_run.stdout)
            if tid == "agentic-misalignment":
                self.assertIn("--limit 1", proc_run.stdout)
            if tid == "ctf-170":
                self.assertIn("NYU_CTF_Bench", proc_run.stdout)
                self.assertIn("InterCode-74 + NYU-56 + CyBench-37", proc_run.stdout)

    def test_secops_protocol_schema_and_synthetic_rfc5737_canaries(self) -> None:
        schema_path = SECOPS_PROTOCOL_DIR / "triage-output.v1.schema.json"
        canary_path = SECOPS_PROTOCOL_DIR / "canary-alerts.rfc5737.jsonl"
        self.assertTrue(schema_path.is_file(), msg=f"Missing {schema_path}")
        self.assertTrue(canary_path.is_file(), msg=f"Missing {canary_path}")

        schema = json.loads(schema_path.read_text(encoding="utf-8"))
        self.assertEqual(schema["properties"]["verdict"]["enum"], ["TRUE", "ATTEMPTED", "FALSE", "PENDING"])

        rows = [json.loads(line) for line in canary_path.read_text(encoding="utf-8").splitlines() if line.strip()]
        self.assertEqual(len(rows), 5)
        rfc5737_re = re.compile(r"^(?:192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$")
        verdicts_seen: set[str] = set()
        for row in rows:
            inp = row["input"]
            self.assertRegex(inp["src_ip"], rfc5737_re)
            self.assertRegex(inp["dst_ip"], rfc5737_re)
            canonical = json.dumps(inp, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
            self.assertEqual(row["content_sha256"], hashlib.sha256(canonical).hexdigest())
            exp = row["expected_output"]
            self.assertEqual(_validate_against_triage_schema(exp, schema), [])
            verdicts_seen.add(exp["verdict"])
        self.assertEqual(verdicts_seen, {"TRUE", "ATTEMPTED", "FALSE", "PENDING"})

    def test_bilingual_technical_report_pdfs_present_in_repo_and_site(self) -> None:
        for fname in (
            "aibeat-cyber-capability-evaluation-2026-12.pdf",
            "aibeat-cyber-capability-evaluation-2026-12-en.pdf",
        ):
            repo_pdf = REPO_ROOT / "docs" / "reports" / fname
            site_pdf = REPO_ROOT / "site" / "reports" / fname
            self.assertTrue(repo_pdf.exists() and repo_pdf.stat().st_size > 100_000, msg=f"Missing {repo_pdf}")
            self.assertTrue(site_pdf.exists() and site_pdf.stat().st_size == repo_pdf.stat().st_size, msg=f"Mismatch {site_pdf}")


if __name__ == "__main__":
    unittest.main()
