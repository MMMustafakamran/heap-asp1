/**
 * One entry per tested doc page of https://docs.copilotkit.ai/agent-spec, in the order
 * the clips are numbered. docUrl, demoUrl and the filename are derived from project.config.ts.
 *
 * Every demo route is served from the root of the app (demoSuffix is ''), because this harness
 * puts each doc page on its own route rather than a `/demo-chat` sub-page.
 *
 * Pages with nothing to run (Headless Interrupts, Sub-agents: no code for Agent Spec) and the
 * starter path of the quickstart are `docOnly`: the clip is the doc read on camera.
 *
 * Not registered: Intelligence, Backend and Deploy pages (QA-RULES §9).
 */
import { definePages } from '../core/types';
import { PAGES_A } from './pages-a';
import { PAGES_B } from './pages-b';
import { PAGES_C } from './pages-c';

/** Registered but not recorded, with the reason printed on every run. */
export const SKIP_RECORDING: Record<string, string> = {
  'headless-interrupts': 'N/A: the page prints no code for Agent Spec ("Not available for agent-spec yet"), and Agent Spec has no interrupts.',
  subagents: 'N/A: the page prints no code for Agent Spec ("Not available for agent-spec yet").',
  // AUTORECORDER §2b shape D (owner 2026-12-03): banner and no code, no clip; the row keeps ❌ with a Note.
  'state-streaming': '❌ shape D: the page only shows "Not available for agent-spec yet", no code.',
  'agent-readonly': '❌ shape D: the page only shows "Not available for agent-spec yet", no code.',
};

export const PAGES = definePages([
  {
    // Quickstart, "Use an existing agent" path (the harness base).
    id: 'quickstart', name: 'Quickstart', videoName: 'Quickstart',
    docPath: 'quickstart', route: '',
    ideFile: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38,
    extraTabs: [
      { filePath: 'frontend/app/api/copilotkit/[[...slug]]/route.ts', startLine: 1, endLine: 36 },
      { filePath: 'frontend/app/providers.tsx', startLine: 1, endLine: 11 },
      { filePath: 'frontend/app/layout.tsx', startLine: 1, endLine: 16 },
      { filePath: 'frontend/app/page.tsx', startLine: 1, endLine: 11 },
    ],
    prompt: 'Can you tell me a joke?',
  },
  {
    // Quickstart, "Start from scratch" path: the with-agent-spec starter (team ❌, level 2). It needs its own
    // ports (3000 / 8000 in the starter), so the clip is the doc read with the faulty step highlighted.
    id: 'quickstart-starter', name: 'Quickstart - Start from scratch', videoName: 'QuickstartStarter',
    docPath: 'quickstart', route: '',
    ideFile: 'backend/page_quickstart/main.py', startLine: 1, endLine: 38,
    prompt: '',
    docOnly: true, docOnlyAction: true,
  },
  ...PAGES_A,
  ...PAGES_B,
  ...PAGES_C,
]);
