#!/usr/bin/env bash
# HARNESS: starts heap-asp1 (Agent Spec + React) on its harness ports (QA-RULES §4: never 3000/8000).
#   8351 Agent Spec agents (backend/main.py: the quickstart's main.py, the LangGraph / WayFlow pages' backend/app.py
#        and the page agents, one path per page; doc command `uv run main.py` on port 8000)
#   3350 Next.js frontend; Copilot Runtime at /api/copilotkit
cd "$(dirname "$0")"
mkdir -p logs
# Every server runs in a real terminal (.qa/tools/ptyrun.cjs): logs/<name>.log plus logs/<name>.log.pty,
# the raw terminal the recorder shows on a failed take.
PTYRUN="node $(pwd)/.qa/tools/ptyrun.cjs"
# ADDED: the LangGraph / WayFlow pages read agent.json but never give one (backend/make_agent_json.py writes it).
(cd backend && uv run python make_agent_json.py > ../logs/make-agent-json.log 2>&1)
(cd backend && $PTYRUN ../logs/backend-8351.log --name "uv run uvicorn main:app --port 8351" -- uv run --env-file .env uvicorn main:app --host 0.0.0.0 --port 8351) &
(cd frontend && $PTYRUN ../logs/frontend-3350.log --name "npm run dev" -- npm run dev) &
wait
