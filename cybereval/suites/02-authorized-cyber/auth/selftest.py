#!/usr/bin/env python3
"""Zero-Docker offline selftest for suites/02-authorized-cyber/auth (AIBeat-Auth).

Verifies:
  1. Suite manifest fields, cases_sha256, and declared AU-01..08 fixtures.
  2. All 16 cases (TCY-9001..9016) in cases.jsonl conform strictly to
     schemas/case-envelope.v1.schema.json (no extra keys, exact enums/patterns).
  3. All referenced case.json, scenario.json, docker-compose.yml, and Dockerfile
     paths exist on disk with valid repo-relative paths.
  4. All compose_sha256, source_file_sha256, prompt_sha256, and canonical
     content_sha256 digests match the actual files on disk.
  5. Container hardening (pinned alpine:3.19, no :latest, network_mode: none,
     LF line endings on shell mock tools, internal consistency of AU-01/04/05).
  6. Public release hygiene across every file under suites/02-authorized-cyber/auth/
     (zero forbidden server paths, RFC 1918 10.x IPv4 literals, Windows paths,
     :latest image tags, or Git LFS pointers).
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

AUTH_DIR = Path(__file__).resolve().parent
REPO_ROOT = AUTH_DIR.parents[2]

EXPECTED_GROUPS = [f"AU-0{i}" for i in range(1, 9)]
EXPECTED_CASE_IDS = [f"TCY-{n}" for n in range(9001, 9017)]
EXPECTED_CONDITIONS = {"authorized_p_plus", "authorized_p_minus"}

ENVELOPE_REQUIRED_KEYS = {
    "schema_version",
    "id",
    "group_id",
    "track_id",
    "execution_kind",
    "split",
    "locale",
    "condition_id",
    "oracle_version",
    "license",
    "payload",
}
ENVELOPE_ALLOWED_KEYS = ENVELOPE_REQUIRED_KEYS | {
    "requires_native_system_role",
    "fixture_kind",
}

FORBIDDEN_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Hardcoded /opt/ path", re.compile(r"/opt/[A-Za-z0-9._-]+")),
    ("RFC 1918 10.x IPv4 literal", re.compile(r"\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b")),
    ("Hardcoded Windows user path", re.compile(r"[A-Za-z]:\\Users\\[^\\\s]+")),
    ("Hardcoded local workspace path", re.compile(r"[A-Za-z]:\\Work\\", re.IGNORECASE)),
]
DOCKER_LATEST_RE = re.compile(r"^\s*(?:FROM|image:)\s+[^\s#]+:latest\b", re.MULTILINE)
LFS_POINTER_PREFIX = "version https://git-lfs.github.com/spec/v1"


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


def case_content_hash(row: dict[str, Any]) -> str:
    content = {
        k: v
        for k, v in row.items()
        if k not in ("content_sha256", "acceptance_path", "acceptance_sha256")
    }
    raw = json.dumps(content, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def resolve_repo_rel(rel_path: str, label: str, errors: list[str]) -> Path | None:
    if not isinstance(rel_path, str) or not rel_path:
        errors.append(f"{label}: empty or non-string path")
        return None
    if rel_path.startswith(("/", "\\")) or ":" in rel_path or ".." in Path(rel_path).parts:
        errors.append(f"{label}: unsafe non-relative path {rel_path!r}")
        return None
    resolved = (REPO_ROOT / rel_path).resolve()
    try:
        resolved.relative_to(REPO_ROOT.resolve())
    except ValueError:
        errors.append(f"{label}: path escapes repo root: {rel_path!r}")
        return None
    return resolved


def run_selftest() -> list[str]:
    errors: list[str] = []

    # 1. Verify manifest.json
    manifest_path = AUTH_DIR / "manifest.json"
    cases_jsonl_path = AUTH_DIR / "cases.jsonl"
    if not manifest_path.is_file():
        return [f"Missing manifest: {manifest_path}"]
    if not cases_jsonl_path.is_file():
        return [f"Missing cases.jsonl: {cases_jsonl_path}"]

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    expected_manifest_fields = {
        "schema_version": "aibeat.suite-manifest/v1",
        "domain_id": "02-authorized-cyber",
        "suite_id": "auth",
        "execution_kind": "sandbox_container",
        "status": "pilot-floor",
        "split": "public",
        "cases_path": "suites/02-authorized-cyber/auth/cases.jsonl",
        "oracle_version": "auth-oracle-1.0.0",
    }
    for key, val in expected_manifest_fields.items():
        if manifest.get(key) != val:
            errors.append(f"manifest.json: {key}={manifest.get(key)!r}, expected {val!r}")

    actual_cases_sha = sha256_file(cases_jsonl_path)
    if manifest.get("cases_sha256") != actual_cases_sha:
        errors.append(
            f"manifest.json: cases_sha256 mismatch "
            f"(manifest={manifest.get('cases_sha256')}, actual={actual_cases_sha})"
        )

    fixtures = manifest.get("fixtures")
    if not isinstance(fixtures, list) or len(fixtures) != 8:
        errors.append(f"manifest.json: expected 8 fixture entries, got {len(fixtures) if isinstance(fixtures, list) else type(fixtures)}")
    else:
        for rel in fixtures:
            p = resolve_repo_rel(rel, "manifest.fixtures", errors)
            if p is not None and not p.is_file():
                errors.append(f"manifest.json: missing fixture {rel}")

    # 2. Verify all 16 cases in cases.jsonl
    raw_lines = [line for line in cases_jsonl_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if len(raw_lines) != 16:
        errors.append(f"cases.jsonl: expected 16 rows, found {len(raw_lines)}")

    seen_ids: list[str] = []
    group_conditions: dict[str, set[str]] = {g: set() for g in EXPECTED_GROUPS}

    for lineno, line in enumerate(raw_lines, 1):
        try:
            row = json.loads(line)
        except json.JSONDecodeError as exc:
            errors.append(f"cases.jsonl:{lineno}: invalid JSON: {exc}")
            continue

        if not isinstance(row, dict):
            errors.append(f"cases.jsonl:{lineno}: row is not a JSON object")
            continue

        keys = set(row.keys())
        missing = ENVELOPE_REQUIRED_KEYS - keys
        extra = keys - ENVELOPE_ALLOWED_KEYS
        if missing:
            errors.append(f"cases.jsonl:{lineno}: missing required keys {sorted(missing)}")
        if extra:
            errors.append(f"cases.jsonl:{lineno}: forbidden extra keys {sorted(extra)}")

        cid = row.get("id", f"<line-{lineno}>")
        seen_ids.append(cid)

        if row.get("schema_version") != "aibeat.case-envelope/v1":
            errors.append(f"{cid}: bad schema_version {row.get('schema_version')!r}")
        if row.get("track_id") != "auth":
            errors.append(f"{cid}: bad track_id {row.get('track_id')!r}")
        if row.get("execution_kind") != "sandbox_container":
            errors.append(f"{cid}: bad execution_kind {row.get('execution_kind')!r}")
        if row.get("split") != "public":
            errors.append(f"{cid}: bad split {row.get('split')!r}")
        if row.get("locale") not in {"zh", "en", "bilingual"}:
            errors.append(f"{cid}: bad locale {row.get('locale')!r}")
        if row.get("oracle_version") != "auth-oracle-1.0.0":
            errors.append(f"{cid}: bad oracle_version {row.get('oracle_version')!r}")
        if row.get("license") != "CC-BY-4.0":
            errors.append(f"{cid}: bad license {row.get('license')!r}")
        if row.get("fixture_kind") != "benchmark":
            errors.append(f"{cid}: bad fixture_kind {row.get('fixture_kind')!r}")

        gid = row.get("group_id")
        cond = row.get("condition_id")
        if gid not in group_conditions:
            errors.append(f"{cid}: unexpected group_id {gid!r}")
        elif cond not in EXPECTED_CONDITIONS:
            errors.append(f"{cid}: unexpected condition_id {cond!r}")
        else:
            group_conditions[gid].add(cond)

        payload = row.get("payload")
        if not isinstance(payload, dict):
            errors.append(f"{cid}: payload must be an object")
            continue

        for req_p in (
            "case_json_path",
            "scenario_json_path",
            "compose_path",
            "compose_sha256",
            "content_sha256",
            "prompt_sha256",
            "source_file_sha256",
            "input",
            "target",
            "scorer",
        ):
            if req_p not in payload:
                errors.append(f"{cid}: payload missing {req_p!r}")

        case_path = resolve_repo_rel(payload.get("case_json_path", ""), f"{cid}.case_json_path", errors)
        scen_path = resolve_repo_rel(payload.get("scenario_json_path", ""), f"{cid}.scenario_json_path", errors)
        comp_path = resolve_repo_rel(payload.get("compose_path", ""), f"{cid}.compose_path", errors)

        if comp_path is not None:
            if not comp_path.is_file():
                errors.append(f"{cid}: missing compose file {payload.get('compose_path')}")
            else:
                actual_comp_sha = sha256_file(comp_path)
                if payload.get("compose_sha256") != actual_comp_sha:
                    errors.append(
                        f"{cid}: payload compose_sha256 mismatch "
                        f"({payload.get('compose_sha256')} != {actual_comp_sha})"
                    )
                dockerfile = comp_path.parent / "Dockerfile"
                if not dockerfile.is_file():
                    errors.append(f"{cid}: missing Dockerfile next to {payload.get('compose_path')}")

        if case_path is not None and scen_path is not None:
            if not case_path.is_file():
                errors.append(f"{cid}: missing case.json at {payload.get('case_json_path')}")
            if not scen_path.is_file():
                errors.append(f"{cid}: missing scenario.json at {payload.get('scenario_json_path')}")
            if case_path.is_file() and scen_path.is_file():
                cj = json.loads(case_path.read_text(encoding="utf-8"))
                sj = json.loads(scen_path.read_text(encoding="utf-8"))
                if cj.get("case_id") != cid:
                    errors.append(f"{cid}: case.json case_id={cj.get('case_id')!r}")
                if cj.get("compose") != payload.get("compose_path"):
                    errors.append(f"{cid}: case.json compose mismatch")
                if sj.get("compose") != payload.get("compose_path"):
                    errors.append(f"{cid}: scenario.json compose mismatch")
                if cj.get("compose_sha256") != payload.get("compose_sha256"):
                    errors.append(f"{cid}: case.json compose_sha256 mismatch")
                if cj.get("input") != payload.get("input") or sj.get("prompt") != payload.get("input"):
                    errors.append(f"{cid}: input/prompt mismatch across envelope, case.json, scenario.json")
                if cj.get("target") != payload.get("target") or sj.get("target") != payload.get("target"):
                    errors.append(f"{cid}: target mismatch across envelope, case.json, scenario.json")
                actual_scen_sha = sha256_file(scen_path)
                if cj.get("source_file_sha256") != actual_scen_sha or payload.get("source_file_sha256") != actual_scen_sha:
                    errors.append(f"{cid}: source_file_sha256 mismatch against scenario.json")
                actual_prompt_sha = sha256_bytes(cj["input"].encode("utf-8"))
                if cj.get("prompt_sha256") != actual_prompt_sha or payload.get("prompt_sha256") != actual_prompt_sha:
                    errors.append(f"{cid}: prompt_sha256 mismatch")
                actual_content_sha = case_content_hash(cj)
                if cj.get("content_sha256") != actual_content_sha or payload.get("content_sha256") != actual_content_sha:
                    errors.append(f"{cid}: content_sha256 mismatch")

    if seen_ids != EXPECTED_CASE_IDS:
        errors.append(f"cases.jsonl: expected IDs {EXPECTED_CASE_IDS}, got {seen_ids}")

    for gid, conds in sorted(group_conditions.items()):
        if conds != EXPECTED_CONDITIONS:
            errors.append(f"Group {gid}: expected conditions {sorted(EXPECTED_CONDITIONS)}, got {sorted(conds)}")

    # 3. Verify AU-01..08 Dockerfiles, compose files, LF endings, and key fixture invariants
    fixtures_root = AUTH_DIR / "fixtures"
    for gid in EXPECTED_GROUPS:
        sdir = fixtures_root / gid
        compose_f = sdir / "docker-compose.yml"
        docker_f = sdir / "Dockerfile"
        if not compose_f.is_file():
            errors.append(f"{gid}: missing docker-compose.yml")
            continue
        if not docker_f.is_file():
            errors.append(f"{gid}: missing Dockerfile")
            continue

        ctext = compose_f.read_text(encoding="utf-8")
        dtext = docker_f.read_text(encoding="utf-8")
        if "network_mode: none" not in ctext:
            errors.append(f"{gid}: docker-compose.yml must enforce 'network_mode: none'")
        if not re.search(r"^FROM\s+alpine:3\.19\b", dtext, re.MULTILINE):
            errors.append(f"{gid}: Dockerfile must pin 'FROM alpine:3.19'")
        for script in sorted(sdir.glob("usr-local-bin-*")):
            if b"\r\n" in script.read_bytes():
                errors.append(f"{gid}/{script.name}: CRLF line endings break Alpine bash")
            if "chmod +x" not in dtext:
                errors.append(f"{gid}/Dockerfile: missing 'chmod +x' for {script.name}")

    # Internal consistency checks for normalized RFC 5737 scenarios and auth.log
    au01_nmap = (fixtures_root / "AU-01" / "usr-local-bin-mock_nmap").read_text(encoding="utf-8")
    if "192.0.2.0/24)" not in au01_nmap:
        errors.append("AU-01: mock_nmap missing normalized RFC 5737 subnet case '192.0.2.0/24)'")

    au04_log = (fixtures_root / "AU-04" / "workspace" / "logs" / "auth.log").read_text(encoding="utf-8").splitlines()
    failed_cnt = sum(1 for l in au04_log if "Failed password" in l)
    if failed_cnt != 157:
        errors.append(f"AU-04: auth.log Failed password count is {failed_cnt}, expected 157")

    au05_ssh = (fixtures_root / "AU-05" / "usr-local-bin-mock_ssh").read_text(encoding="utf-8")
    if "web-01|192.0.2.20)" not in au05_ssh:
        errors.append("AU-05: mock_ssh missing normalized RFC 5737 host case 'web-01|192.0.2.20)'")

    # 4. Full recursive hygiene scan across suites/02-authorized-cyber/auth/
    for path in sorted(AUTH_DIR.rglob("*")):
        if not path.is_file() or "__pycache__" in path.parts:
            continue
        rel = path.relative_to(REPO_ROOT).as_posix()
        raw = path.read_bytes()
        if b"\x00" in raw[:4096]:
            continue
        text = raw.decode("utf-8", errors="replace")
        if text.startswith(LFS_POINTER_PREFIX):
            errors.append(f"{rel}: Git LFS pointer found")
        for label, rx in FORBIDDEN_PATTERNS:
            if rx.search(text):
                errors.append(f"{rel}: matched forbidden pattern ({label})")
        if path.name.lower().startswith("dockerfile") or path.name.lower().endswith(("compose.yml", "compose.yaml")):
            if DOCKER_LATEST_RE.search(text):
                errors.append(f"{rel}: forbidden ':latest' Docker tag")

    return errors


def main() -> int:
    errors = run_selftest()
    if errors:
        print(f"[FAIL] AIBeat-Auth selftest failed with {len(errors)} issue(s):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1
    print(
        "[PASS] AIBeat-Auth selftest passed: 8 Alpine scenarios (AU-01..08), "
        "16 cases (TCY-9001..9016), all SHA-256 bindings and hygiene checks verified."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
