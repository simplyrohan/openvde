import { Box } from '@lucide/svelte';
import { facesField, numberField, defineTool } from '../tools.svelte';
import { ast } from 'py-ast';
import { getBindingAST } from '../codegen.svelte';

const extrudeFields = [
  facesField({ key: 'faces', label: 'Faces' }),
  numberField({ key: 'length', label: 'Length', default: 10 }),
] as const;

export const extrudeTool = defineTool({
  toolName: 'Extrude',
  icon: Box,

  fields: extrudeFields,

  toAst(values, bindings) {
    console.log('gen ast', values);
    // console.log(bindings);

    if (!values.faces[0]) {
      throw new Error('need at least one face!');
    }
    if (!values.faces[0].model.binding) {
      throw new Error('model has no binding!');
    }

    const outputBinding = bindings[0];
    // todo: don't generalize all faces to index 0 and have proper merge scopes
    const inputModel = values.faces[0].model.binding;

    const modelFaces = ast.Call(
      ast.Attribute(getBindingAST(inputModel), 'faces'),
    );

    const extrude = ast.Call(ast.Name('extrude'), [
      ast.List([
        ...values.faces.map((face) =>
          ast.Subscript(modelFaces, ast.Constant(face.index)),
        ),
      ]),
      ast.Constant(values.length),
    ]);

    const generatedAST = [
      ast.Assign(
        [getBindingAST(outputBinding)],
        ast.BinOp(getBindingAST(inputModel), 'Add', extrude),
      ),
    ];

    return generatedAST;
  },

  fromAst(ast) {},
});
