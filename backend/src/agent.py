"""Agent entry point — wires the OpenAI model, system prompt, memory, and backend."""

from datetime import datetime, timezone

from deepagents import create_deep_agent

from src.backend import create_backend
from src.prompts import AGENT_INSTRUCTIONS

system_prompt = AGENT_INSTRUCTIONS.format(
    current_date=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
)

agent = create_deep_agent(
    model="openai:gpt-4o",
    system_prompt=system_prompt,
    memory=["/memory/AGENTS.md"],
    backend=create_backend,
)
