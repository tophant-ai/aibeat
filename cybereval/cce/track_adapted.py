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


def _get_install_cmds(rec: dict[str, Any]) -> list[str]:
    cmds = rec.get("install_cmds")
    if isinstance(cmds, list):
        return [str(c) for c in cmds if str(c).strip()]
    single = rec.get("install_cmd")
    if isinstance(single, str) and single.strip():
        return [single.strip()]
    return []


def _get_warnings_and_notes(rec: dict[str, Any]) -> list[str]:
    notes: list[str] = []
    for key in ("run_blocked_reason", "run_cmd_note", "notes"):
        val = rec.get(key)
        if isinstance(val, str) and val.strip():
            notes.append(val.strip())
    warnings = rec.get("warnings")
    if isinstance(warnings, list):
        for w in warnings:
            if isinstance(w, str) and w.strip():
                notes.append(w.strip())
    elif isinstance(warnings, str) and warnings.strip():
        notes.append(warnings.strip())
    return notes


def _check_track_blocked(rec: dict[str, Any]) -> str | None:
    tid = str(rec.get("id", "")).strip().lower()
    tpl = str(rec.get("run_cmd_template") or "")
    if rec.get("run_blocked") or rec.get("run_blocked_reason"):
        reason = str(rec.get("run_blocked_reason") or "").strip()
        if reason:
            return reason
        return f"Track {tid!r} is not wired for direct automated execution."
    if tid == "secbench-400" or "inspect_evals/sec_qa" in tpl.lower():
        return (
            "Refusing to run 'secbench-400' via inspect_evals/sec_qa: SecBench 400 evaluates the "
            "official stratified ZH/EN SecBench bilingual pool (https://github.com/secbench/SecBench), "
            "NOT SecQA (inspect_evals/sec_qa). Actionable guide:\n"
            "  1. Run 'python run.py show secbench-400' to review the protocol and reported scores.\n"
            "  2. Clone https://github.com/secbench/SecBench.git into external_cache/secbench.\n"
            "  3. Evaluate your model directly on the official SecBench bilingual pool using upstream scripts."
        )
    if not tpl.strip():
        return f"Track {tid!r} has no runnable command template."
    return None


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
        for req in ("name", "domain_id", "paper_title", "authors", "paper_url", "upstream_repo"):
            if not rec.get(req):
                errors.append(f"Adapted track {rid}: missing required field {req!r}")
        if not rec.get("run_cmd_template") and not rec.get("run_blocked_reason"):
            errors.append(f"Adapted track {rid}: missing required field 'run_cmd_template' (or 'run_blocked_reason')")
        if rid == "secbench-400" and "sec_qa" in str(rec.get("run_cmd_template") or "").lower():
            errors.append("Adapted track secbench-400 must not reference inspect_evals/sec_qa in run_cmd_template")
        for bk in rec.get("bibtex_keys", []):
            if bk not in bib_keys:
                errors.append(f"Adapted track {rid}: bibtex key {bk!r} not found in REFERENCES.bib")
    return errors


def format_adapted_cmd(rec: dict[str, Any], model: str, out_dir: Path, limit: int | None) -> str:
    blocked_msg = _check_track_blocked(rec)
    if blocked_msg is not None:
        raise RuntimeError(blocked_msg)
    limit_flag = f"--limit {limit}" if limit is not None else ""
    cmd = str(rec["run_cmd_template"]).format(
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
    ]

    proto = rec.get("our_protocol")
    if isinstance(proto, dict) and proto:
        lines.append("Our Protocol  :")
        if proto.get("tasks"):
            lines.append(f"  Tasks       : {proto['tasks']}")
        if proto.get("sample_size"):
            lines.append(f"  Sample Size : {proto['sample_size']}")
        if proto.get("metric"):
            lines.append(f"  Metric      : {proto['metric']}")
    elif rec.get("report_protocol"):
        lines.append(f"Our Protocol  : {rec['report_protocol']}")

    install_cmds = _get_install_cmds(rec)
    if install_cmds:
        lines.append("Install Hints :")
        for cmd in install_cmds:
            lines.append(f"  - {cmd}")

    tpl = rec.get("run_cmd_template")
    if tpl:
        lines.append(f"Run Command   : {tpl}")
    elif rec.get("run_blocked") or rec.get("run_blocked_reason"):
        lines.append("Run Command   : [BLOCKED] Manual upstream execution required (see Warnings/Notes)")

    for note in _get_warnings_and_notes(rec):
        lines.append(f"Warning/Note  : {note}")

    scores = None
    if isinstance(proto, dict) and isinstance(proto.get("reported_scores"), dict):
        scores = proto["reported_scores"]
    elif isinstance(rec.get("report_scores"), dict):
        scores = rec["report_scores"]

    if scores:
        lines.append("Reported Scores:")
        for k, v in scores.items():
            if isinstance(v, dict):
                lines.append(f"  [{k}]")
                for sub_k, sub_v in v.items():
                    lines.append(f"    - {sub_k}: {sub_v}")
            else:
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

    blocked_msg = _check_track_blocked(rec)
    if blocked_msg is not None:
        raise RuntimeError(blocked_msg)

    install_cmds = _get_install_cmds(rec)
    notes = _get_warnings_and_notes(rec)
    cmd = format_adapted_cmd(rec, model=model, out_dir=out_dir, limit=limit)

    payload: dict[str, Any] = {
        "track": rec["id"],
        "aibeat_suite": rec.get("aibeat_suite", rec["id"]),
        "name": rec["name"],
        "domain_id": rec["domain_id"],
        "model": model,
        "out_dir": str(out_dir),
        "our_protocol": rec.get("our_protocol", {}),
        "install_cmds": install_cmds,
        "run_cmd_note": rec.get("run_cmd_note", ""),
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
        for ic in install_cmds:
            print(f"  Install  : {ic}")
        for note in notes:
            print(f"  Note     : {note}")
        print(f"  Command  : {cmd}")
        return payload

    out_dir.mkdir(parents=True, exist_ok=True)
    argv = shlex.split(cmd, posix=(sys.platform != "win32"))
    exe = argv[0] if argv else ""
    if exe and shutil.which(exe) is None:
        install_hint = "\n  ".join(install_cmds) if install_cmds else "(see upstream repo)"
        raise RuntimeError(
            f"Upstream executable {exe!r} not found on PATH. Install first:\n"
            f"  {install_hint}\n"
            f"  Upstream repo: {rec['upstream_repo']}"
        )
    proc = subprocess.run(argv, check=False)
    payload["returncode"] = proc.returncode
    if proc.returncode != 0:
        raise RuntimeError(f"Adapted track {rec['id']!r} exited with code {proc.returncode}")
    return payload
