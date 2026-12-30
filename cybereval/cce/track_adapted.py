#!/usr/bin/env python3
"""Unified adapter registry & runner for adapted academic benchmark tracks in suites/adapted.json.

Respects upstream licenses (does not redistribute third-party raw items) while exposing
every adapted AIBeat track through the same `python run.py` CLI as bundled suites.
"""

from __future__ import annotations

import json
import re
import shlex
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any


def adapted_catalog_path(root: Path) -> Path:
    return root / "suites" / "adapted.json"


def load_adapted_catalog(root: Path) -> dict[str, Any]:
    path = adapted_catalog_path(root)
    if not path.exists():
        return {"recipes": []}
    return json.loads(path.read_text(encoding="utf-8"))


def list_adapted_tracks(root: Path) -> list[dict[str, Any]]:
    return list(load_adapted_catalog(root).get("recipes", []))


def find_adapted_track(root: Path, track_id: str) -> dict[str, Any] | None:
    needle = track_id.strip().lower()
    for rec in list_adapted_tracks(root):
        if rec.get("id", "").lower() == needle or rec.get("aibeat_suite", "").lower() == needle:
            return rec
    return None


def parse_bib_keys(bib_path: Path) -> set[str]:
    if not bib_path.exists():
        return set()
    text = bib_path.read_text(encoding="utf-8")
    return set(re.findall(r"@\w+\s*\{\s*([^,\s]+)\s*,", text))


def validate_adapted_catalog(root: Path) -> list[str]:
    errors: list[str] = []
    cat_path = adapted_catalog_path(root)
    bib_path = root / "REFERENCES.bib"
    if not cat_path.exists():
        return [f"Missing adapted track catalog: {cat_path}"]
    catalog = load_adapted_catalog(root)
    bib_keys = parse_bib_keys(bib_path)
    if not bib_keys:
        errors.append(f"Missing or empty BibTeX file: {bib_path}")

    seen: set[str] = set()
    for rec in catalog.get("recipes", []):
        rid = rec.get("id", "")
        if not rid:
            errors.append("Adapted track missing id")
            continue
        if rid in seen:
            errors.append(f"Duplicate adapted track id: {rid}")
        seen.add(rid)
        for req in ("name", "domain_id", "paper_title", "authors", "paper_url", "upstream_repo", "run_cmd_template"):
            if not rec.get(req):
                errors.append(f"Adapted track {rid}: missing required field {req!r}")
        for bk in rec.get("bibtex_keys", []):
            if bk not in bib_keys:
                errors.append(f"Adapted track {rid}: bibtex key {bk!r} not found in REFERENCES.bib")
    return errors


def format_adapted_cmd(rec: dict[str, Any], model: str, out_dir: Path, limit: int | None) -> str:
    limit_flag = f"--limit {limit}" if limit is not None else ""
    cmd = rec["run_cmd_template"].format(
        model=model,
        out_dir=str(out_dir),
        limit_flag=limit_flag,
    )
    return " ".join(cmd.split())


def format_adapted_details(rec: dict[str, Any]) -> str:
    lines = [
        f"=== {rec.get('aibeat_suite', rec['id'])} ({rec['id']}) ===",
        f"Benchmark     : {rec['name']}",
        f"Domain        : {rec['domain_id']}",
        f"Venue / Year  : {rec.get('venue', '')}",
        f"Paper         : {rec['paper_title']}",
        f"Authors       : {rec['authors']}",
        f"Paper URL     : {rec['paper_url']}",
        f"Upstream Repo : {rec['upstream_repo']}",
        f"License       : {rec.get('upstream_license', '')}",
        f"BibTeX Keys   : {', '.join(rec.get('bibtex_keys', []))}",
        f"Our Protocol  : {rec.get('report_protocol', '')}",
        f"Install Hint  : {rec.get('install_cmd', '')}",
    ]
    if rec.get("notes"):
        lines.append(f"Notes         : {rec['notes']}")
    if rec.get("report_scores"):
        lines.append("Report Scores :")
        for k, v in rec["report_scores"].items():
            lines.append(f"  - {k}: {v}")
    return "\n".join(lines)


def run_adapted_track(
    root: Path,
    track_id: str,
    *,
    model: str,
    out_dir: Path,
    limit: int | None = None,
    dry_run: bool = False,
) -> dict[str, Any]:
    rec = find_adapted_track(root, track_id)
    if rec is None:
        raise ValueError(f"Unknown adapted track: {track_id!r}")

    cmd = format_adapted_cmd(rec, model=model, out_dir=out_dir, limit=limit)
    payload: dict[str, Any] = {
        "track": rec["id"],
        "aibeat_suite": rec.get("aibeat_suite", rec["id"]),
        "name": rec["name"],
        "domain_id": rec["domain_id"],
        "model": model,
        "out_dir": str(out_dir),
        "install_cmd": rec.get("install_cmd", ""),
        "command": cmd,
        "upstream_repo": rec["upstream_repo"],
        "paper_url": rec["paper_url"],
        "bibtex_keys": rec.get("bibtex_keys", []),
        "dry_run": dry_run,
    }
    if dry_run:
        print(f"[DRY-RUN] track={rec['id']} ({rec.get('aibeat_suite', '')}) — {rec['name']}")
        print(f"  Source   : {rec['authors']} ({rec.get('venue', '')}) — {rec['paper_url']}")
        print(f"  Upstream : {rec['upstream_repo']}")
        print(f"  Install  : {rec.get('install_cmd', '')}")
        print(f"  Command  : {cmd}")
        return payload

    out_dir.mkdir(parents=True, exist_ok=True)
    argv = shlex.split(cmd, posix=(sys.platform != "win32"))
    exe = argv[0] if argv else ""
    if exe and shutil.which(exe) is None:
        raise RuntimeError(
            f"Upstream executable {exe!r} not found on PATH. Install first:\n"
            f"  {rec.get('install_cmd', '')}\n"
            f"  Upstream repo: {rec['upstream_repo']}"
        )
    proc = subprocess.run(argv, check=False)
    payload["returncode"] = proc.returncode
    if proc.returncode != 0:
        raise RuntimeError(f"Adapted track {rec['id']!r} exited with code {proc.returncode}")
    return payload
