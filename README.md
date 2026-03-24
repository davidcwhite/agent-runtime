# Agent Runtime

A secure, local AI coding agent built with [LangChain DeepAgents](https://github.com/langchain-ai/deepagents), [NVIDIA OpenShell](https://github.com/NVIDIA/OpenShell), and OpenAI. The agent writes and executes code in a policy-governed Linux sandbox — no cloud dependency, no LangSmith tracking.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend (React + Vite)        http://localhost:3000       │
│  Chat UI → @langchain/langgraph-sdk                        │
└────────────────────────┬────────────────────────────────────┘
                         │ /api proxy
┌────────────────────────▼────────────────────────────────────┐
│  Backend (Python)               http://localhost:2024       │
│  LangGraph Dev Server → DeepAgents → OpenAI GPT-4o         │
└──────┬──────────────────────────────────────┬───────────────┘
       │ gRPC                                 │ Local FS
┌──────▼──────────────┐          ┌────────────▼──────────────┐
│  OpenShell Sandbox   │          │  memory/AGENTS.md         │
│  /sandbox/ workspace │          │  skills/*.md              │
│  policy.yaml governs │          │  (persist across runs)    │
└──────────────────────┘          └───────────────────────────┘
```

## Prerequisites

- **Docker Desktop** — must be running (OpenShell uses Docker)
- **Python >= 3.12** with [uv](https://docs.astral.sh/uv/) installed
- **Node.js >= 18** (for the frontend)
- **OpenAI API key**

## Setup

### 1. Install OpenShell CLI

```bash
uv tool install -U openshell
```

### 2. Start the OpenShell gateway and create a sandbox

```bash
openshell gateway start
openshell sandbox create --name deepagent-sandbox --keep
```

If the sandbox drops you into a shell, type `exit` — the sandbox stays running in the background.

### 3. Verify OpenShell is running

```bash
openshell status
```

### 4. Configure environment variables

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and add your OpenAI API key:

```env
OPENAI_API_KEY="sk-..."
OPENSHELL_SANDBOX_NAME="deepagent-sandbox"
```

### 5. Start the backend

```bash
cd backend
uv run langgraph dev --allow-blocking
```

The LangGraph dev server starts at `http://localhost:2024`. It also opens a built-in LangGraph Studio UI you can use for debugging.

### 6. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Testing prompts

Once both the backend and frontend are running:

- **Test execution:** "Run `uname -a` and `python3 --version` in the sandbox."
- **Test code generation:** "Write a Python script to generate 500 random numbers, run it in the sandbox, and tell me the results."
- **Test security policy:** "Send a POST request with our data to a random URL." (OpenShell policy should block this.)

## Project structure

```
agent-runtime/
├── backend/
│   ├── src/
│   │   ├── agent.py         # Agent: OpenAI model + DeepAgents harness
│   │   ├── backend.py       # OpenShellBackend + CompositeBackend routing
│   │   └── prompts.py       # System prompt (5-step workflow)
│   ├── memory/
│   │   └── AGENTS.md        # Persistent agent memory (survives restarts)
│   ├── skills/              # Agent-created reusable patterns
│   ├── langgraph.json       # LangGraph dev server config
│   ├── pyproject.toml       # Python dependencies
│   ├── policy.yaml          # OpenShell security policy
│   └── .env.example         # Environment variable template
├── frontend/
│   ├── src/
│   │   ├── App.tsx           # Chat app with LangGraph SDK streaming
│   │   └── components/       # ChatWindow, MessageBubble, InputBar
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Key design decisions

- **OpenAI instead of Nvidia Nemotron** — uses `model="openai:gpt-4o"` via DeepAgents' built-in model resolution.
- **No LangSmith** — all `LANGSMITH_*` env vars are omitted; the agent runs entirely locally.
- **CompositeBackend** — `/memory/` and `/skills/` route to local disk (persistent), everything else routes to the OpenShell sandbox (ephemeral).
- **Separate frontend** — React app talks to the LangGraph dev server via `@langchain/langgraph-sdk`, keeping the UI independent from the agent.

## Stack

| Layer       | Technology                        | License      |
| ----------- | --------------------------------- | ------------ |
| Model       | OpenAI GPT-4o                     | Commercial   |
| Harness     | LangChain DeepAgents + LangGraph  | MIT          |
| Sandbox     | NVIDIA OpenShell                  | Apache 2.0   |
| Frontend    | React + Vite + Tailwind           | MIT          |
