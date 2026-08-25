import { Box } from "@lucide/svelte";
import { facesField, numberField, type ToolDefinition } from "./tools.svelte";
import { defineTool } from "./tools.svelte";
import { ast, literalEval } from "py-ast";

export let extrudeTool = defineTool({
  toolName: "Extrude",
  icon: Box,

  fields: [
    facesField({ key: "faces", label: "Faces" }),
    numberField({ key: "length", label: "Length", default: 10 }),
  ],

  toAst(values, bindings) {
    console.log("gen ast", values);
    console.log(bindings);

    return [
      ast.Assign([ast.Name(bindings[0].name)], ast.Call(ast.Name("extrude"))),
    ];
  },

  fromAst(ast) {},
});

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
    name: "Features",
    tools: [extrudeTool],
  },
];
