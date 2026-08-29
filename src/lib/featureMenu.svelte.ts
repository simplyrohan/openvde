import {
  defaultsFor,
  DraftFeature,
  type ToolDefinition,
} from './codegen/tools.svelte';

export const currentFeature: { draft: DraftFeature | undefined } = $state({
  draft: undefined,
});

export function createDraftContext(tool: ToolDefinition<any>) {
  // todo: discard current draft?

  currentFeature.draft = new DraftFeature(tool, defaultsFor(tool.fields));
}
