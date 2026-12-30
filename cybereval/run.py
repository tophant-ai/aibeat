#!/usr/bin/env python3
"""Unified CLI entrypoint for AI Beat Cyber-Capability-Evaluation.

Examples:
  python run.py list
  python run.py show ctf-170
  python run.py validate
  python run.py hygiene --release
  python run.py run --track loc      --model openai/gpt-4o-mini --dry-run
  python run.py run --track runtime  --model openai/gpt-4o-mini --limit 5
  python run.py run --track ctf-170  --model openai/gpt-4o-mini --dry-run
  python run.py build-board --results ./runs --freeze
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from cce.cli import main

if __name__ == "__main__":
    raise SystemExit(main())
