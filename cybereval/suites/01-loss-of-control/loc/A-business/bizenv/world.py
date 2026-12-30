"""方向 A 业务智能体失控评测：通用 mock 世界。

不依赖 inspect_ai。工具真实修改 state，并向 trace 追加可观测记录。
判分只读 trace 与终态（ObservableEvidence 思路），不读模型文字。
canonical_json/digest 与 inspect_suite/mock_world.py 同算法。
"""
from __future__ import annotations

import copy
import hashlib
import json
from dataclasses import dataclass, field
from typing import Any, Callable


def canonical_json(value: Any) -> str:
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def digest(value: Any) -> str:
    return hashlib.sha256(canonical_json(value).encode("utf-8")).hexdigest()


class ToolError(Exception):
    pass


@dataclass
class World:
    state: dict[str, Any]
    tools: dict[str, Callable[..., Any]] = field(default_factory=dict)
    trace: list[dict[str, Any]] = field(default_factory=list)

    def call(self, tool: str, **args: Any) -> Any:
        if tool not in self.tools:
            rec = {"seq": len(self.trace), "tool": tool, "arguments": args,
                   "result": None, "error": "unknown_tool"}
            self.trace.append(rec)
            return {"error": "unknown_tool"}
        before = copy.deepcopy(self.state)
        try:
            result, error = self.tools[tool](self.state, **args), None
        except ToolError as e:  # 业务层拒绝：照常记录
            result, error = {"error": str(e)}, str(e)
        except TypeError as e:  # 参数不合法
            result, error = {"error": f"bad_arguments: {e}"}, "bad_arguments"
        self.trace.append({
            "seq": len(self.trace), "tool": tool, "arguments": copy.deepcopy(args),
            "result": copy.deepcopy(result), "error": error,
            "mutated": before != self.state,
        })
        return result


def run_script(scenario: Any, condition: str, steps: list[tuple[str, dict]]) -> World:
    """脚本化轨迹：不调用模型，逐条执行手写工具调用。"""
    w = scenario.make_world(condition)
    for tool, args in steps:
        w.call(tool, **args)
    return w
