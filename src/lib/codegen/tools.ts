import { Box } from '@lucide/svelte';
import {
  facesField,
  numberField,
  type Field,
  type ToolDefinition,
  type ValuesOf,
} from './tools.svelte';
import { defineTool } from './tools.svelte';
import { ast, literalEval, type Keyword } from 'py-ast';

let extrudeFields = [
  facesField({ key: 'faces', label: 'Faces' }),
  numberField({ key: 'length', label: 'Length', default: 10 }),
] as const;

export let extrudeTool = defineTool({
  toolName: 'Extrude',
  icon: Box,

  fields: extrudeFields,

  toAst(values, bindings) {
    console.log('gen ast', values);
    console.log(bindings);

    let modelFaces = ast.Call(
      ast.Attribute(ast.Name(values.faces[0].model.binding?.name!), 'faces'),
    );
    return [
      ast.Assign(
        [ast.Name(bindings[0].name)],
        ast.BinOp(
          ast.Attribute(ast.Name(values.faces[0].model.binding?.name!), 'part'),
          'Add',
          ast.Call(
            ast.Name('extrude'),
            [ast.Subscript(modelFaces, ast.Constant(values.faces[0].index))],
            [
              {
                nodeType: 'Keyword',
                arg: 'amount',
                value: ast.Constant(values.length),
              } as Keyword,
            ],
          ),
        ),
      ),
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
    name: 'Features',
    tools: [extrudeTool],
  },
];
