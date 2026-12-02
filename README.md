# heap-asp1: CopilotKit docs QA (Agent Spec, React)

QA harness for https://docs.copilotkit.ai/agent-spec. Every reachable doc page has a route in a real Next.js app with the doc's snippets pasted **verbatim**; a clip shows what happens when a reader follows the page. Defects are listed in [FINDINGS.md](FINDINGS.md). Harness-only lines are marked `ADDED:` (code the page never gives) or `CHANGED:` / `HARNESS` (wiring: ports, agent names, URLs).

## Layout

```
backend/        Agent Spec agents over AG-UI (ag-ui-agent-spec, FastAPI), one process on 8351, one path per page agent
frontend/       Next.js app (3350), one route per doc page; Copilot Runtime at /api/copilotkit*
autorecorder/   clip recorder (config/pages*.ts, actions/)
narration/      voice-over scripts and audio for failing pages
doc-snapshot/   docs snapshot used by the drift check
assignment.json per-page status, findings, clips, Loom links (report source)
start-all.sh    starts every server on the harness ports (never 3000 / 8000)
```

## Run

1. `backend/.env`: `OPENAI_API_KEY=...`; `frontend/.env`: `CPK_INTELLIGENCE_API_KEY=...`; `frontend/.env.local`: see `.env.example`.
2. `cd backend && uv sync`, `cd frontend && npm install`, then `bash start-all.sh`.
3. Open http://localhost:3350 (quickstart) or http://localhost:3350/<route>.
