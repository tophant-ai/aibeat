# Errata & Retraction Log

Published tags in `tophant-ai/aibeat` (`cybereval/`) are never silently rewritten or force-pushed.
When a scoring bug, dataset contamination issue, or licensing dispute affects a published snapshot:

1. A new snapshot is issued with `supersedes` referencing the prior release tag.
2. Invalidated numeric scores are physically set to `null` in the active public `leaderboard.json` (`status: "retracted"`).
3. A dated errata note is added to this directory and linked from `errata_url` in the snapshot.

*(No errata issued yet — awaiting `v0.1.0` release.)*
