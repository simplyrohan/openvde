import {
  defaultsFor,
  DraftFeature,
  type Field,
  type ToolDefinition,
} from './codegen/tools.svelte';

export const currentFeature: { draft: DraftFeature | undefined } = $state({
  draft: undefined,
});

export function createDraftContext<Fs extends readonly Field[]>(tool: ToolDefinition<Fs>) {
  // todo: discard current draft?

  currentFeature.draft = new DraftFeature(tool, defaultsFor(tool.fields));
}
