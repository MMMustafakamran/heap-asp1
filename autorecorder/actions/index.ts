/**
 * Page id -> action. Pages not listed run the standard prompt-and-reply take.
 * Agent Spec + React. Level-1 finding pages end with doc evidence + Notepad (AUTORECORDER §2).
 */
import { type ActionContext, type PageActionHandler, type PageRecordConfig } from '../core/types';
import { runStandardAction } from '../core/actions';
import { type Page } from 'playwright';

import { waitForPageReady } from '../core/page-ready';
import {
  runA2uiDynamicFindingAction,
  runAgentTriggerAction,
  runDocOnlyFindingAction,
  runStandardWithFinding,
  runDocumentStreamAction,
  runGenuiAction,
  runGenuiFindingAction,
  runHeadlessThreadsAction,
  runKeyboardSendAction,
  runOfferOptionsAction,
  runOpenGenUiAction,
  runPromptOrError,
  runRenderingInAppAction,
  runThreadsDrawerAction,
  runVoiceMicAction,
  SCRIPTED,
} from './agent-spec.actions';

/** Keys are page ids from `config/pages.config.ts`. Doctor flags any orphans. */
export const ACTION_MAP: Record<string, PageActionHandler> = {
  voice: runVoiceMicAction, // spoken through the fake mic (fakeMicWav)
  // Level-1 finding pages (full clip: doc evidence + Notepad)
  'human-in-the-loop': runOfferOptionsAction, // sends, clicks the first offerOptions button (agent on gpt-4o-mini, FINDINGS #3)
  a2ui: runA2uiDynamicFindingAction, // no team row; render_a2ui never reaches the agent (#5)
  // Level-2 (team ❌) pages: the clip ends after the demo; a finding wrapper is harmless there.
  'quickstart-starter': runDocOnlyFindingAction, // doc read + highlight (docOnlyAction)
  'components-state-actions': runGenuiFindingAction,
  components: runGenuiAction,
  'a2ui-dynamic': runA2uiDynamicFindingAction,
  'a2ui-fixed': runPromptOrError,
  'tool-rendering': runPromptOrError, // agent on gpt-4o-mini (FINDINGS #3); stops at a run-error banner if one shows
  'rendering-in-app': runRenderingInAppAction, // harness route with agent="my_agent"
  'headless-threads': runHeadlessThreadsAction,
  hashbrown: runKeyboardSendAction,
  'prebuilt-components-copilot-threads-drawer': runThreadsDrawerAction,
  'headless-ui': runKeyboardSendAction,
  slots: runKeyboardSendAction,
  'json-render': runKeyboardSendAction,
  'components-catalogs': runKeyboardSendAction,
  'components-surfaces': runKeyboardSendAction,
  'components-theming': runKeyboardSendAction,
  'components-standard-catalog': runKeyboardSendAction,
  'components-from-a2ui': runKeyboardSendAction,
  'components-markdown-mode': runKeyboardSendAction,
  'components-transports': runKeyboardSendAction,
  'open-generative-ui': runOpenGenUiAction,
  'programmatic-control': runAgentTriggerAction,
  'state-streaming': runDocumentStreamAction,
  'state-rendering': runDocumentStreamAction,
  'mcp-apps': runPromptOrError,
  'tool-based': runPromptOrError,
  'frontend-tools': runPromptOrError,
  'governed-actions': runPromptOrError,
  webmcp: runPromptOrError,
  // Scripted takes (multimodal attach) override the entries above.
  ...SCRIPTED,
};

export async function executePageAction(
  page: Page,
  config: PageRecordConfig,
  rootPath: string,
  ctx: ActionContext,
): Promise<void> {
  if (!config.docOnly) await waitForPageReady(page, { label: config.id });

  const handler = ACTION_MAP[config.id] ?? runStandardAction;
  await handler(page, config, rootPath, ctx);
}
