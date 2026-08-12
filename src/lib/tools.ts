import { PencilRuler } from "@lucide/svelte";
import { z } from "zod";
import { Tool, type ToolGroup } from "./tools.types";

const sketchParams = z.object({
  plane: z.string(),
});
class Sketch extends Tool<typeof sketchParams> {
  static toolName = "Sketch";
  static icon = PencilRuler;

  static parameterSchema = sketchParams;

  callback() {
    console.log("sketching");
  }
}

export let toolGroups: ToolGroup[] = [
  {
    name: "Sketch",
    tools: [Sketch],
  },
  // {
  //   name: "Features",
  //   tools: [
  //     defineTool({
  //       name: "Extrude",
  //       icon: Box,
  //       schema: z.object({
  //         face: z.number(),
  //         length: z.number(),
  //       }),
  //       callback: () => {},
  //     }),
  //     defineTool({
  //       name: "Revolve",
  //       icon: Box,
  //       schema: z.object({
  //         face: z.number(),
  //         axis: z.number(),
  //       }),
  //       callback: () => {},
  //     }),
  //   ],
  // },
];
