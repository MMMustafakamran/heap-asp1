#!/usr/bin/env bash
# CI only (HARNESS): prepares the Quickstart "Start from scratch" clip (page quickstart-starter, shape
# doc-terminal). The clip's terminal runs the doc's own commands verbatim in qa-scratch/quickstart-starter:
#   git clone https://github.com/CopilotKit/with-agent-spec.git; cd with-agent-spec; pnpm install; pnpm dev
# Off camera, this script does what the reader does around them:
#   1. pnpm, which the doc runs but never says to install (prerequisites list Node.js and Python only).
#   2. The doc's earlier step: sparse-clone ag-ui next to the starter (its agent/pyproject.toml points at
#      ../../ag-ui/integrations/agent-spec/python). The doc's `uv sync --extra ...` there is skipped: the
#      starter's own postinstall (`uv sync` in agent/) builds that package.
#   3. In the background, once `pnpm install` has started (the clone is done): the doc's "Configure your
#      environment" step and what `npx copilotkit@latest project select` writes (interactive, skipped), as
#      .env files from the job's secrets, never printed. Ports (QA-RULES §4, never 3000/8000): the starter's
#      UI and agent both read PORT, so the agent gets the starter README's override (PORT in agent/.env) and
#      the UI the route's AGENT_URL; the UI has no override of its own, so `--port 3353` is added to dev:ui.
#   4. Then the doc's "Navigate to localhost:3000" step (on 3353): GET / and one chat run, so any page
#      error prints in the filmed terminal. Status and body heads go to ci-logs/quickstart-starter-probe.log.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
S="$ROOT/qa-scratch/quickstart-starter"
UI_PORT=3353
AGENT_PORT=8352
mkdir -p "$S" "$ROOT/ci-logs"
LOG="$ROOT/ci-logs/quickstart-starter-probe.log"

command -v pnpm >/dev/null 2>&1 || npm install -g pnpm >/dev/null 2>&1 || echo "::warning::pnpm install failed"
echo "pnpm $(pnpm --version 2>/dev/null || echo missing)" > "$LOG"

if [ ! -d "$S/ag-ui" ]; then
  (cd "$S" && git clone --depth 1 --filter=blob:none --sparse https://github.com/ag-ui-protocol/ag-ui.git \
     && cd ag-ui && git sparse-checkout set integrations/agent-spec/python) >> "$LOG" 2>&1 \
    || echo "::warning::ag-ui sparse clone failed"
fi

(
  W="$S/with-agent-spec"
  for _ in $(seq 1 3600); do [ -d "$W/node_modules" ] && break; sleep 1; done
  [ -d "$W/node_modules" ] || exit 0
  {
    printf 'CPK_INTELLIGENCE_API_KEY=%s\n' "${CPK_INTELLIGENCE_API_KEY:-}"
    printf 'AGENT_URL=http://localhost:%s/\n' "$AGENT_PORT"
  } > "$W/.env"
  {
    printf 'OPENAI_API_KEY=%s\n' "${OPENAI_API_KEY:-}"
    printf 'OPENAI_MODEL=gpt-6-luna\n'
    printf 'PORT=%s\n' "$AGENT_PORT"
  } > "$W/agent/.env"
  sed -i "s#\"dev:ui\": \"next dev --turbopack\"#\"dev:ui\": \"next dev --turbopack --port $UI_PORT\"#" "$W/package.json"
  echo "$(date -u +%T) env files written, dev:ui: $(grep -o '"dev:ui": "[^"]*"' "$W/package.json")" >> "$LOG"
  for _ in $(seq 1 900); do curl -s -o /dev/null --max-time 2 "http://localhost:$UI_PORT/" && break; sleep 1; done
  echo "$(date -u +%T) UI port answers; GET /" >> "$LOG"
  code=$(curl -s -o "$S/page.html" -w '%{http_code}' --max-time 120 "http://localhost:$UI_PORT/")
  echo "$(date -u +%T) GET / -> HTTP $code" >> "$LOG"
  grep -oE 'Module not found[^<]*|[A-Za-z]*Error[^<]{0,200}' "$S/page.html" | head -5 >> "$LOG"
  sleep 5
  body='{"threadId":"qa-thread","runId":"qa-run","messages":[{"id":"m1","role":"user","content":"Can you tell me a joke?"}],"tools":[],"context":[],"state":{},"forwardedProps":{}}'
  code=$(curl -s -o "$S/run.txt" -w '%{http_code}' --max-time 90 -H 'Content-Type: application/json' \
    -X POST -d "$body" "http://localhost:$UI_PORT/api/copilotkit/agent/my_a2ui_agent/run")
  echo "$(date -u +%T) POST /api/copilotkit/agent/my_a2ui_agent/run -> HTTP $code" >> "$LOG"
  head -c 1500 "$S/run.txt" >> "$LOG"; echo >> "$LOG"
) < /dev/null > /dev/null 2>&1 &
disown || true
exit 0
