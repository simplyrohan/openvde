import {
  defaultsFor,
  valuesSchema,
  type Field,
  type Tool,
  type ValuesOf,
} from "$lib/tools.types";

export interface ToolContext<Fs extends readonly Field[] = readonly Field[]> {
  tool: Tool<Fs>;
  values: ValuesOf<Fs>;
}
export interface DraftToolContext<
  Fs extends readonly Field[] = readonly Field[],
> {
  feature: Tool<Fs>;
  fields: Partial<ValuesOf<Fs>>;
}

export let currentFeature: { context: DraftToolContext | undefined } = $state({
  context: undefined,
});

export function createDraftContext<const Fs extends readonly Field[]>(
  tool: Tool<Fs>,
) {
  console.log("creating draft tool context");
  currentFeature.context = { feature: tool, fields: defaultsFor(tool.fields) };
}

export function validateDraftContext<Fs extends readonly Field[]>(
  context: DraftToolContext<Fs>,
): ToolContext | false {
  let result = valuesSchema(context.feature.fields).safeParse(context.fields);

  if (result.success) {
    return {
      tool: context.feature,
      values: result.data as ValuesOf<Fs>,
    };
  }
  return false;
}
