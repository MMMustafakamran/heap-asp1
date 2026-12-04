#!/usr/bin/env bash
# CI only: writes this repo's env files from the job's secrets (never logged). Called by the
# generated .github/workflows/daily.yml; this file is the repo-specific part of that workflow.
set -eu
[ -n "${OPENAI_API_KEY:-}" ] || echo "::warning::secret OPENAI_API_KEY is not set; the Agent Spec agents will fail"
printf 'OPENAI_API_KEY=%s\n' "$OPENAI_API_KEY" > backend/.env
# Quickstart: the runtime reads the Intelligence key from frontend/.env (what `copilotkit project select` writes).
if [ -n "${CPK_INTELLIGENCE_API_KEY:-}" ]; then
  printf 'CPK_INTELLIGENCE_API_KEY=%s\n' "$CPK_INTELLIGENCE_API_KEY" > frontend/.env
else
  echo "::warning::secret CPK_INTELLIGENCE_API_KEY is not set; the quickstart runtime and threads pages will fail"
  : > frontend/.env
fi
# HARNESS: Voice page transcription key (doc: OPENAI_TRANSCRIPTION_API_KEY), same OpenAI key.
printf 'OPENAI_TRANSCRIPTION_API_KEY=%s\n' "$OPENAI_API_KEY" > frontend/.env.local
# The MCP Apps page's Intelligence snippet uses the /mcp URL; the runtime reads MCP_SERVER_URL.
printf 'MCP_SERVER_URL=https://mcp.excalidraw.com/mcp\n' >> frontend/.env.local
# HARNESS: Quickstart "Start from scratch" (shape doc-terminal): pnpm, the sibling ag-ui clone, and a
# background helper for the starter's .env files, ports and the page visit (see ci/quickstart-starter.sh).
bash ci/quickstart-starter.sh
