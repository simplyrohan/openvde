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
import { Binding } from './codegen.svelte';
import type { Model } from '$lib/primitives.svelte';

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
    // console.log(bindings);

    // let binding = new Binding('_model');
    let binding = bindings[0];

    let modelFaces = ast.Call(
      ast.Attribute(ast.Name(values.faces[0].model.binding?.name!), 'faces'),
    );

    let extrude = ast.Call(
      ast.Name('extrude'),
      [
        ast.List([
          ...values.faces.map((face) =>
            ast.Subscript(modelFaces, ast.Constant(face.index)),
          ),
        ]),
        ast.Constant(values.length),
      ],
      // [
      //   {
      //     nodeType: 'Keyword',
      //     arg: 'amount',
      //     value: ast.Constant(values.length),
      //   } as Keyword,
      // ],
    );

    let generatedAST = [
      ast.Assign(
        [ast.Name(binding.name)],
        ast.BinOp(
          ast.Name(values.faces[0].model.binding?.name!),
          'Add',
          extrude,
        ),
      ),
    ];

    return generatedAST;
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
