import type { ToolDefinition } from './tools.svelte';

import { extrudeTool } from './tools/extrude';
import { filletTool } from './tools/fillet';
import { boxTool } from './tools/box';
import { importTool } from './tools/import';

export interface ToolGroup {
  name: string;
  tools: ToolDefinition<any>[];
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
  {
    name: 'Import',
    tools: [importTool],
  }
];
