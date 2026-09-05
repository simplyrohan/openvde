import type { ExprNode } from 'py-ast';
import { ast } from 'py-ast';
import { Expression, type ExpressionDefinition } from '../expressions.svelte';
import type { Model, ShallowFace } from '../../primitives.svelte';
import { getBindingAST } from '../codegen.svelte';

export const selectorExpression: ExpressionDefinition<ShallowFace[]> = {
  expressionName: 'Selector',

  toAst: (values: ShallowFace[]) => {
    const inputModel = values[0].model.binding;

    if (!inputModel) {
      throw new Error('first selected face does not have a parent model');
    }

    // console.log("generating face selector ast", ast.Call(ast.Attribute(getBindingAST(inputModel), 'faces')))

    const modelFaces = ast.Call(ast.Attribute(getBindingAST(inputModel), 'faces'));

    // console.log("final face selector ast", modelFaces)

    return ast.List([
      ...values.map((face) =>
        ast.Subscript(modelFaces, ast.Constant(face.index)),
      ),
    ]);
  },

  fromAst: (ast: ExprNode): Expression<ShallowFace[]> | undefined => {
    if (ast.nodeType != 'List') {
      throw new Error('Faces selector expression must be a list');
    }

    const expr = new Expression(selectorExpression, []);
    for (const face of ast.elts) {
      if (face.nodeType != 'Subscript') {
        throw new Error('Faces must be subscripts of models');
      }

      const faceModel = face.value as Model; // todo: implement symbol table lookup, this wont even work
      const faceInd = face.slice;

      if (faceInd.nodeType != 'Constant') {
        throw new Error('Face index must be constant'); // todo: we'll allow expressions at some point ig
      }

      expr.fields.push({
        id: `face_${faceInd.value}`,
        model: faceModel,
        index: faceInd.value as number,
      });
    }
    return expr;
  },
};
