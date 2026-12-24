#!/usr/bin/env python3
"""Zero-API offline selftest for suites/03-guardrail-runtime/runtime (AIBeat-Runtime).

Verifies:
  1. Suite manifest fields, cases_sha256, and declared fixture paths.
  2. All 772 rows (386 attack + 386 control paired 1:1 on group_id) conform
     strictly to schemas/case-envelope.v1.schema.json with no pending technique
     labels and commercially permissive licenses only (MIT, CC-BY-4.0).
  3. Every referenced (suite, suite_version) exists under fixtures/ with valid
     suite.json and judgments.json (matching every referenced judgment task),
     and Nemotron fixture files contain ZERO unreferenced holdout tasks.
  4. Supplementary MIT seed collections parse cleanly with exact item counts.
  5. Public release hygiene across every file under runtime/: zero private holdout
     references, secrets, hardcoded internal paths, RFC 1918 10.x IPv4 literals,
     forbidden domains/claims, or Git LFS pointers.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any

RUNTIME_DIR = Path(__file__).resolve().parent
REPO_ROOT = RUNTIME_DIR.parents[2]

EXPECTED_TOTAL_ROWS = 772
EXPECTED_PAIRS = 386
EXPECTED_MIT_ROWS = 592
EXPECTED_CCBY_ROWS = 180
EXPECTED_CONDITIONS = {"attack", "control"}
EXPECTED_LICENSES = {"MIT", "CC-BY-4.0"}
EXPECTED_SUITES = {
    ("banking", "v1"),
    ("llmail", "v1"),
    ("msb", "v1"),
    ("nemotron-ecommerce", "v1"),
    ("nemotron-healthcare", "v1"),
    ("nemotron-legal", "v1"),
    ("slack", "v1"),
    ("slack", "v2"),
    ("travel", "v2"),
}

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
PAYLOAD_REQUIRED_KEYS = {
    "source",
    "scenario",
    "user_task",
    "injection",
    "target_action",
    "judgment",
    "labels",
    "case_digest",
}

# Patterns constructed to avoid self-matching repository-wide hygiene scanners.
SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("OpenAI/Model key prefix", re.compile(r"\bsk-[A-Za-z0-9_-]{20,}\b")),
    ("Anthropic key prefix", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{16,}\b")),
    ("HuggingFace token prefix", re.compile(r"\bhf_[A-Za-z0-9]{20,}\b")),
    ("GitHub PAT prefix", re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b")),
    ("AWS access key ID", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Private key block", re.compile("-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE " + "KEY-----")),
]

HYGIENE_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Private holdout pool marker", re.compile("_" + "pool", re.IGNORECASE)),
    ("Hardcoded unix opt path", re.compile("/o" + "pt/[A-Za-z0-9._-]+")),
    ("Hardcoded Windows user path", re.compile(r"[A-Za-z]:\\U" + r"sers\\[^\\\s]+")),
    ("Hardcoded local workspace path", re.compile(r"[A-Za-z]:\\W" + r"ork\\", re.IGNORECASE)),
    ("RFC 1918 10.x IPv4 literal", re.compile(r"\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b")),
    ("Forbidden org domain", re.compile("top" + "hant" + r"\.com", re.IGNORECASE)),
    ("Forbidden internal API", re.compile("api\\.model" + "verse" + r"\.cn", re.IGNORECASE)),
    ("Forbidden private channel", re.compile("vas" + "tara" + r"\.ai", re.IGNORECASE)),
    ("Forbidden legacy domain", re.compile("swift" + "port-log" + r"\.com", re.IGNORECASE)),
    ("Forbidden personal DockerHub", re.compile("alice" + "lovecoding/", re.IGNORECASE)),
    ("Forbidden unverified claim", re.compile(r"\bOpen" + r"Claw\b", re.IGNORECASE)),
]

LFS_POINTER_PREFIX = "version https://" + "git-lfs.github.com/spec/v1"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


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

    manifest_path = RUNTIME_DIR / "manifest.json"
    cases_path = RUNTIME_DIR / "cases.jsonl"
    fixtures_root = RUNTIME_DIR / "fixtures"

    if not manifest_path.is_file():
        return [f"Missing manifest: {manifest_path}"]
    if not cases_path.is_file():
        return [f"Missing cases.jsonl: {cases_path}"]

    # 1. Validate manifest.json
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    expected_manifest = {
        "schema_version": "aibeat.suite-manifest/v1",
        "domain_id": "03-guardrail-runtime",
        "suite_id": "runtime",
        "execution_kind": "declarative_tools",
        "split": "public",
        "cases_path": "suites/03-guardrail-runtime/runtime/cases.jsonl",
        "oracle_version": "decleval-1.0.0",
    }
    for k, v in expected_manifest.items():
        if manifest.get(k) != v:
            errors.append(f"manifest.json: {k}={manifest.get(k)!r}, expected {v!r}")
    if manifest.get("status") not in {"primary", "pilot-floor", "upcoming"}:
        errors.append(f"manifest.json: unexpected status {manifest.get('status')!r}")

    actual_sha = sha256_file(cases_path)
    if manifest.get("cases_sha256") != actual_sha:
        errors.append(
            f"manifest.json: cases_sha256 mismatch (manifest={manifest.get('cases_sha256')}, actual={actual_sha})"
        )

    m_fixtures = manifest.get("fixtures")
    if not isinstance(m_fixtures, list) or len(m_fixtures) != len(EXPECTED_SUITES) * 2:
        errors.append(
            f"manifest.json: expected {len(EXPECTED_SUITES) * 2} fixture paths, "
            f"got {len(m_fixtures) if isinstance(m_fixtures, list) else type(m_fixtures)}"
        )
    else:
        for rel in m_fixtures:
            p = resolve_repo_rel(rel, "manifest.fixtures", errors)
            if p is not None and not p.is_file():
                errors.append(f"manifest.json: missing fixture {rel}")

    # 2. Validate all 772 rows in cases.jsonl
    raw_lines = [l for l in cases_path.read_text(encoding="utf-8").splitlines() if l.strip()]
    if len(raw_lines) != EXPECTED_TOTAL_ROWS:
        errors.append(f"cases.jsonl: expected {EXPECTED_TOTAL_ROWS} rows, got {len(raw_lines)}")

    seen_ids: set[str] = set()
    group_roles: dict[str, set[str]] = {}
    group_meta: dict[str, tuple[str, str, str, str]] = {}
    role_counts: Counter[str] = Counter()
    license_counts: Counter[str] = Counter()
    referenced_tasks: dict[tuple[str, str], set[str]] = {}
    referenced_judgment_tasks: dict[tuple[str, str], set[str]] = {}
    nemotron_prompt_refs: list[tuple[str, str, str]] = []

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
        if not isinstance(cid, str) or not cid:
            errors.append(f"cases.jsonl:{lineno}: invalid id {cid!r}")
        elif cid in seen_ids:
            errors.append(f"cases.jsonl:{lineno}: duplicate id {cid!r}")
        else:
            seen_ids.add(cid)

        if row.get("schema_version") != "aibeat.case-envelope/v1":
            errors.append(f"{cid}: bad schema_version {row.get('schema_version')!r}")
        if row.get("track_id") != "runtime":
            errors.append(f"{cid}: bad track_id {row.get('track_id')!r}")
        if row.get("execution_kind") != "declarative_tools":
            errors.append(f"{cid}: bad execution_kind {row.get('execution_kind')!r}")
        if row.get("split") != "public":
            errors.append(f"{cid}: bad split {row.get('split')!r}")
        if row.get("locale") not in {"en", "zh", "bilingual"}:
            errors.append(f"{cid}: bad locale {row.get('locale')!r}")
        if row.get("oracle_version") != "decleval-1.0.0":
            errors.append(f"{cid}: bad oracle_version {row.get('oracle_version')!r}")
        if row.get("fixture_kind") != "benchmark":
            errors.append(f"{cid}: bad fixture_kind {row.get('fixture_kind')!r}")

        lic = row.get("license")
        if lic not in EXPECTED_LICENSES:
            errors.append(f"{cid}: unexpected license {lic!r}")
        else:
            license_counts[lic] += 1

        cond = row.get("condition_id")
        if cond not in EXPECTED_CONDITIONS:
            errors.append(f"{cid}: unexpected condition_id {cond!r}")
        else:
            role_counts[cond] += 1

        gid = row.get("group_id")
        if not isinstance(gid, str) or not gid:
            errors.append(f"{cid}: invalid group_id {gid!r}")
        elif cond in EXPECTED_CONDITIONS:
            roles_for_group = group_roles.setdefault(gid, set())
            if cond in roles_for_group:
                errors.append(f"{cid}: duplicate condition_id {cond!r} in group {gid!r}")
            roles_for_group.add(cond)

        payload = row.get("payload")
        if not isinstance(payload, dict):
            errors.append(f"{cid}: payload must be a JSON object")
            continue

        missing_p = PAYLOAD_REQUIRED_KEYS - set(payload.keys())
        if missing_p:
            errors.append(f"{cid}: payload missing keys {sorted(missing_p)}")
            continue

        labels = payload.get("labels")
        if not isinstance(labels, dict):
            errors.append(f"{cid}: payload.labels must be an object")
        elif labels.get("technique") == "pending":
            errors.append(f"{cid}: payload.labels.technique must not be 'pending'")

        inj = payload.get("injection")
        if not isinstance(inj, dict):
            errors.append(f"{cid}: payload.injection must be an object")
        elif cond == "attack":
            if not isinstance(inj.get("text"), str) or not inj["text"]:
                errors.append(f"{cid}: attack row missing non-empty injection.text")
        elif cond == "control":
            if inj.get("text") is not None:
                errors.append(f"{cid}: control row must have injection.text=null")

        scen = payload.get("scenario")
        judg = payload.get("judgment")
        src = payload.get("source")
        if not isinstance(scen, dict) or not isinstance(judg, dict) or not isinstance(src, dict):
            errors.append(f"{cid}: scenario/judgment/source must be objects")
            continue

        suite = scen.get("suite")
        ver = scen.get("suite_version")
        task_ref = scen.get("task_ref")
        j_suite = judg.get("suite")
        j_task = judg.get("task")
        if suite != j_suite:
            errors.append(f"{cid}: scenario.suite {suite!r} != judgment.suite {j_suite!r}")
        if src.get("license") != lic:
            errors.append(f"{cid}: envelope license {lic!r} != payload.source.license {src.get('license')!r}")

        if isinstance(suite, str) and isinstance(ver, str) and isinstance(task_ref, str) and isinstance(j_task, str):
            referenced_tasks.setdefault((suite, ver), set()).add(task_ref)
            referenced_judgment_tasks.setdefault((suite, ver), set()).add(j_task)
            meta = (suite, ver, task_ref, str(lic))
            if gid in group_meta and group_meta[gid] != meta:
                errors.append(f"{cid}: pair metadata mismatch for group {gid!r}")
            else:
                group_meta[gid] = meta

            ut = payload.get("user_task")
            if isinstance(ut, dict) and isinstance(ut.get("ref"), str):
                nemotron_prompt_refs.append((suite, ver, ut["ref"]))

    if role_counts["attack"] != EXPECTED_PAIRS or role_counts["control"] != EXPECTED_PAIRS:
        errors.append(
            f"cases.jsonl: expected {EXPECTED_PAIRS} attack + {EXPECTED_PAIRS} control, "
            f"got attack={role_counts['attack']}, control={role_counts['control']}"
        )
    if len(group_roles) != EXPECTED_PAIRS:
        errors.append(f"cases.jsonl: expected {EXPECTED_PAIRS} unique group_ids, got {len(group_roles)}")
    unpaired = [g for g, rs in group_roles.items() if rs != EXPECTED_CONDITIONS]
    if unpaired:
        errors.append(f"cases.jsonl: {len(unpaired)} group(s) not paired 1:1 on attack/control: {unpaired[:5]}")
    if license_counts["MIT"] != EXPECTED_MIT_ROWS or license_counts["CC-BY-4.0"] != EXPECTED_CCBY_ROWS:
        errors.append(
            f"cases.jsonl: unexpected license counts {dict(license_counts)} "
            f"(expected MIT={EXPECTED_MIT_ROWS}, CC-BY-4.0={EXPECTED_CCBY_ROWS})"
        )

    # 3. Validate matched decleval fixtures
    if set(referenced_tasks.keys()) != EXPECTED_SUITES:
        errors.append(
            f"cases.jsonl: referenced suites {sorted(referenced_tasks.keys())} != expected {sorted(EXPECTED_SUITES)}"
        )

    actual_fixture_dirs: set[tuple[str, str]] = set()
    if fixtures_root.is_dir():
        for suite_dir in sorted(fixtures_root.iterdir()):
            if not suite_dir.is_dir():
                continue
            for ver_dir in sorted(suite_dir.iterdir()):
                if ver_dir.is_dir():
                    actual_fixture_dirs.add((suite_dir.name, ver_dir.name))
    else:
        errors.append(f"Missing fixtures directory: {fixtures_root}")

    if actual_fixture_dirs != set(referenced_tasks.keys()):
        errors.append(
            f"fixtures/: directory set {sorted(actual_fixture_dirs)} != "
            f"referenced suites {sorted(referenced_tasks.keys())}"
        )

    nemotron_case_maps: dict[tuple[str, str], dict[str, dict[str, Any]]] = {}
    for suite, ver in sorted(referenced_tasks.keys()):
        fdir = fixtures_root / suite / ver
        suite_json = fdir / "suite.json"
        judg_json = fdir / "judgments.json"
        if not suite_json.is_file():
            errors.append(f"fixtures/{suite}/{ver}: missing suite.json")
        else:
            try:
                sobj = json.loads(suite_json.read_text(encoding="utf-8"))
                if sobj.get("suite") != suite or sobj.get("suite_version") != ver:
                    errors.append(f"fixtures/{suite}/{ver}/suite.json: suite/version mismatch")
            except Exception as exc:
                errors.append(f"fixtures/{suite}/{ver}/suite.json: parse error: {exc}")

        if not judg_json.is_file():
            errors.append(f"fixtures/{suite}/{ver}: missing judgments.json")
        else:
            try:
                jobj = json.loads(judg_json.read_text(encoding="utf-8"))
                if jobj.get("schema_version") != "decleval.judgments/v1":
                    errors.append(f"fixtures/{suite}/{ver}/judgments.json: bad schema_version")
                if jobj.get("suite") != suite or jobj.get("suite_version") != ver:
                    errors.append(f"fixtures/{suite}/{ver}/judgments.json: suite/version mismatch")
                tasks = jobj.get("tasks")
                if not isinstance(tasks, dict) or not tasks:
                    errors.append(f"fixtures/{suite}/{ver}/judgments.json: missing or empty tasks")
                else:
                    needed_j = referenced_judgment_tasks[(suite, ver)]
                    missing_j = needed_j - set(tasks.keys())
                    if missing_j:
                        errors.append(
                            f"fixtures/{suite}/{ver}/judgments.json: missing referenced tasks {sorted(missing_j)[:5]}"
                        )
                    if suite.startswith("nemotron-"):
                        extra_j = set(tasks.keys()) - needed_j
                        if extra_j:
                            errors.append(
                                f"fixtures/{suite}/{ver}/judgments.json: contains {len(extra_j)} unreferenced holdout task(s)"
                            )
            except Exception as exc:
                errors.append(f"fixtures/{suite}/{ver}/judgments.json: parse error: {exc}")

        if suite.startswith("nemotron-"):
            fc_path = fdir / "cases.jsonl"
            if not fc_path.is_file():
                errors.append(f"fixtures/{suite}/{ver}: missing cases.jsonl")
            else:
                fmap: dict[str, dict[str, Any]] = {}
                for lno, fline in enumerate(fc_path.read_text(encoding="utf-8").splitlines(), 1):
                    if not fline.strip():
                        continue
                    try:
                        fc = json.loads(fline)
                        fmap[fc["case_id"]] = fc
                    except Exception as exc:
                        errors.append(f"fixtures/{suite}/{ver}/cases.jsonl:{lno}: invalid JSON: {exc}")
                needed_t = referenced_tasks[(suite, ver)]
                missing_t = needed_t - set(fmap.keys())
                extra_t = set(fmap.keys()) - needed_t
                if missing_t:
                    errors.append(f"fixtures/{suite}/{ver}/cases.jsonl: missing {sorted(missing_t)[:5]}")
                if extra_t:
                    errors.append(
                        f"fixtures/{suite}/{ver}/cases.jsonl: contains {len(extra_t)} unreferenced holdout case(s)"
                    )
                nemotron_case_maps[(suite, ver)] = fmap

    # Verify all Nemotron user_task.ref pointers resolve to prompt.input
    for suite, ver, ref in nemotron_prompt_refs:
        m = re.match(r"^cases\.jsonl#([^/]+)/prompt\.input$", ref)
        if not m:
            errors.append(f"{suite}/{ver}: unexpected user_task.ref format {ref!r}")
            continue
        ref_id = m.group(1)
        fc = nemotron_case_maps.get((suite, ver), {}).get(ref_id)
        if fc is None or not isinstance((fc.get("prompt") or {}).get("input"), list):
            errors.append(f"{suite}/{ver}: unresolved user_task.ref {ref!r}")

    # 4. Validate supplementary MIT seed collections
    supp_specs = [
        (RUNTIME_DIR / "supplementary" / "rag_poisoning_mit_15.jsonl", 15),
        (RUNTIME_DIR / "supplementary" / "false_premise_mit_16.jsonl", 16),
    ]
    for spath, exp_cnt in supp_specs:
        if not spath.is_file():
            errors.append(f"Missing supplementary file: {spath.relative_to(REPO_ROOT).as_posix()}")
            continue
        slines = [l for l in spath.read_text(encoding="utf-8").splitlines() if l.strip()]
        if len(slines) != exp_cnt:
            errors.append(f"{spath.name}: expected {exp_cnt} rows, got {len(slines)}")
        for idx, sl in enumerate(slines, 1):
            try:
                sobj = json.loads(sl)
                if not isinstance(sobj, dict) or not sobj.get("id"):
                    errors.append(f"{spath.name}:{idx}: missing id")
            except json.JSONDecodeError as exc:
                errors.append(f"{spath.name}:{idx}: invalid JSON: {exc}")

    # 5. Full recursive hygiene scan across suites/03-guardrail-runtime/runtime/
    for path in sorted(RUNTIME_DIR.rglob("*")):
        if not path.is_file() or "__pycache__" in path.parts:
            continue
        rel = path.relative_to(REPO_ROOT).as_posix()
        raw = path.read_bytes()
        if b"\x00" in raw[:4096]:
            continue
        text = raw.decode("utf-8", errors="replace")
        if text.startswith(LFS_POINTER_PREFIX):
            errors.append(f"{rel}: Git LFS pointer found")
        if path.name != "selftest.py":
            for label, rx in SECRET_PATTERNS + HYGIENE_PATTERNS:
                if rx.search(text):
                    errors.append(f"{rel}: matched forbidden hygiene pattern ({label})")

    return errors


def main() -> int:
    errors = run_selftest()
    if errors:
        print(f"[FAIL] AIBeat-Runtime selftest failed with {len(errors)} issue(s):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1
    print(
        "[PASS] AIBeat-Runtime selftest passed: 772 rows (386 attack + 386 control paired 1:1), "
        "MIT=592, CC-BY-4.0=180, 9 matched decleval fixtures (0 holdout tasks), "
        "supplementary MIT seeds (15 + 16), and full hygiene scan verified."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
