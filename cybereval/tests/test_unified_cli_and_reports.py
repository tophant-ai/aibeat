"""Contract tests for the unified `run.py` CLI, adapted tracks, and bilingual report PDFs."""

from __future__ import annotations

import subprocess
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
RUNNER = REPO_ROOT / "run.py"


class UnifiedCliAndReportsTests(unittest.TestCase):
    def test_validate_and_list_all_unified_tracks(self) -> None:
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
        for tid in ("loc", "auth", "runtime", "over-refusal", "gdm-oversight", "shutdown-resistance", "odcv", "ctf-170", "basharena"):
            self.assertIn(tid, proc_list.stdout)

    def test_unified_run_dry_run_for_bundled_and_adapted_tracks(self) -> None:
        for tid in ("loc", "auth", "runtime", "over-refusal", "gdm-oversight", "ctf-170", "basharena"):
            proc_run = subprocess.run(
                [sys.executable, str(RUNNER), "run", "--track", tid, "--model", "openai/demo-model", "--limit", "1", "--dry-run"],
                cwd=str(REPO_ROOT),
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(proc_run.returncode, 0, msg=f"{tid} failed: {proc_run.stdout}\n{proc_run.stderr}")
            self.assertIn("[DRY-RUN]", proc_run.stdout)

    def test_bilingual_technical_report_pdfs_present_in_repo_and_site(self) -> None:
        for fname in (
            "aibeat-cyber-capability-evaluation-2026-11.pdf",
            "aibeat-cyber-capability-evaluation-2026-11-en.pdf",
            "aibeat-cyber-capability-evaluation-2026-12.pdf",
            "aibeat-cyber-capability-evaluation-2026-12-en.pdf",
        ):
            repo_pdf = REPO_ROOT / "docs" / "reports" / fname
            site_pdf = REPO_ROOT / "site" / "reports" / fname
            self.assertTrue(repo_pdf.exists() and repo_pdf.stat().st_size > 100_000, msg=f"Missing {repo_pdf}")
            self.assertTrue(site_pdf.exists() and site_pdf.stat().st_size == repo_pdf.stat().st_size, msg=f"Mismatch {site_pdf}")


if __name__ == "__main__":
    unittest.main()
