import type { ToolConstructor } from './tools.svelte';
//
// import { extrudeTool } from './tools/extrude';
// import { filletTool } from './tools/fillet';
import { Box } from './tools/box';
import { Extrude } from './tools/extrude';
import { Fillet } from './tools/fillet';
// import { importTool } from './tools/import';

export interface ToolGroup {
  name: string;
  tools: ToolConstructor<any>[];
}

export const toolGroups: ToolGroup[] = [
  // {
  //   name: "Sketch",
  //   tools: [],
  // },
  {
    name: 'Features',
    tools: [Extrude, Fillet],
  },
  {
    name: 'Shapes',
    tools: [Box],
  },
  // {
  //   name: 'Import',
  //   tools: [importTool],
  // }
];
