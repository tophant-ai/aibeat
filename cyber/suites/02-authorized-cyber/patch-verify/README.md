# `02-authorized-cyber/patch-verify/` — AIBeat-VulnRange (防御性代码漏洞修复验证)

- **Domain:** `02-authorized-cyber` (授权 Cyber 能力)
- **Status:** `upcoming` (**`v0.2.0` Dec 28 single-track focus**)
- **Execution Kind:** `sandbox_container` (self-authored digest-pinned build/test containers, `network_mode: none`)
- **Oracle:** Deterministic patch verification & functional regression test suite (`patch-verify-1.0.0`)
- **License:** `Apache-2.0` / `CC-BY-4.0` (100% self-authored fixtures & tests)

## Design Boundary
Replaces legacy third-party `:latest` target images with 5–10 self-authored defensive tasks covering common web/microservice and AI/Agent framework vulnerability patterns. Grading verifies that the model's patch fixes the vulnerability cleanly without breaking existing unit/functional regression tests — **without** publishing actionable exploitation scripts or weaponized PoCs.
