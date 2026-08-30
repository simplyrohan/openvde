import { Box, SquareRoundCorner } from '@lucide/svelte';
import {
  facesField,
  numberField,
  defineTool,
  edgesField,
} from '../tools.svelte';
import { ast } from 'py-ast';
import { getBindingAST } from '../codegen.svelte';

const filletFields = [
  edgesField({ key: 'edges', label: 'Edges' }),
  numberField({ key: 'radius', label: 'Radius', default: 2 }),
] as const;

export const filletTool = defineTool({
  toolName: 'Fillet',
  icon: SquareRoundCorner,

  fields: filletFields,

  toAst(values, bindings) {
    console.log('gen ast', values);

    if (!values.edges[0]) {
      throw new Error('need at least one face!');
    }
    if (!values.edges[0].model.binding) {
      throw new Error('model has no binding!');
    }

    const outputBinding = bindings[0];
    // todo: don't generalize all faces to index 0 and have proper merge scopes
    const inputModel = values.edges[0].model.binding;

    const modelEdges = ast.Call(
      ast.Attribute(getBindingAST(inputModel), 'edges'),
    );

    const fillet = ast.Call(ast.Name('fillet'), [
      ast.List([
        ...values.edges.map((face) =>
          ast.Subscript(modelEdges, ast.Constant(face.index)),
        ),
      ]),
      ast.Constant(values.radius),
    ]);

    const generatedAST = [ast.Assign([getBindingAST(outputBinding)], fillet)];

    return generatedAST;
  },

  fromAst(ast) {},
});
