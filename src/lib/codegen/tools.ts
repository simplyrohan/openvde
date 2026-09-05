import type { ToolDefinition } from './tools.svelte';

import { extrudeTool } from './tools/extrude';
import { filletTool } from './tools/fillet';
import { boxTool } from './tools/box';

export interface ToolGroup {
  name: string;
  tools: ToolDefinition<any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export const toolGroups: ToolGroup[] = [
  // {
  //   name: "Sketch",
  //   tools: [],
  // },
  {
    name: 'Features',
    tools: [extrudeTool, filletTool],
  },
  {
    name: 'Shapes',
    tools: [boxTool],
  },
];
