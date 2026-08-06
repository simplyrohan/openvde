import { Box, PencilRuler } from "@lucide/svelte";
import type { Tool } from "./ToolOption.svelte";

export interface ToolGroup {
  name: string;
  tools: Tool[];
}

export let toolGroups: ToolGroup[] = [
  {
    name: "Sketch",
    tools: [
      {
        name: "Sketch",
        icon: PencilRuler,
        callback: () => {},
      },
    ],
  },
  {
    name: "Features",
    tools: [
      {
        name: "Extrude",
        icon: Box,
        callback: () => {},
      },
      {
        name: "Revolve",
        icon: Box,
        callback: () => {},
      },
      {
        name: "Loft",
        icon: Box,
        callback: () => {},
      },
    ],
  },
];
