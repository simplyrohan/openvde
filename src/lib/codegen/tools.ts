import type { ToolDefinition } from './tools.svelte';

import { extrudeTool } from './tools/extrude';

export interface ToolGroup {
  name: string;
  tools: ToolDefinition<any>[];
}

export let toolGroups: ToolGroup[] = [
  // {
  //   name: "Sketch",
  //   tools: [],
  // },
  {
    name: 'Features',
    tools: [extrudeTool],
  },
];
