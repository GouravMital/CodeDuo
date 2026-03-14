from dataclasses import dataclass
from typing import Any


@dataclass
class AgentResult:
    title: str
    findings: list[str]
    actions: list[str]
    tools: list[str]
    raw: dict[str, Any] | None = None


class Agent:
    name: str = "base-agent"

    def run(self, payload: dict[str, Any]) -> AgentResult:
        raise NotImplementedError
