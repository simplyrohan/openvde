import { defaultsFor, type Field } from './codegen/fields';
import {
  DraftFeature,
  type Feature,
  type ToolDefinition,
} from './codegen/tools.svelte';

export const currentFeature: {
  draft: DraftFeature | undefined;
  boundTo: Feature | undefined;
} = $state({
  draft: undefined,
  boundTo: undefined,
});

export function createDraftContext<Fs extends readonly Field[]>(
  tool: ToolDefinition<Fs>,
  boundTo?: Feature<Fs>,
) {
  // todo: discard current draft?

  currentFeature.draft = new DraftFeature(tool, defaultsFor(tool.fields));
  currentFeature.boundTo = boundTo;

  if (boundTo) {
    currentFeature.draft.fields = boundTo.fields;
  }
}
