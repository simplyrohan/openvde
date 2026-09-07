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

    const modelFaces = ast.Call(
      ast.Attribute(getBindingAST(inputModel), 'faces'),
    );

    return ast.List([
      ...values.map((face) =>
        ast.Subscript(modelFaces, ast.Constant(face.index)),
      ),
    ]);
  },

  fromAst: (ast, ctx): Expression<ShallowFace[]> | undefined => {
    if (ast.nodeType != 'List') {
      throw new Error('Faces selector expression must be a list');
    }

    const expr = new Expression(selectorExpression, []);
    for (const face of ast.elts) {
      if (face.nodeType != 'Subscript' || face.value.nodeType != 'Call') {
        throw new Error('Faces must be subscripts of models');
      }

      if (
        face.value.func.nodeType != 'Attribute' ||
        face.value.func.attr != 'faces'
      ) {
        throw new Error('expected .faces call');
      }

      const faceModelName = face.value.func.value;

      if (faceModelName.nodeType != 'Name') {
        throw new Error('expected face model name');
      }

      const faceModel = ctx.symbols[faceModelName.id];

      if (!faceModel) {
        throw new Error(`unknown face model: ${faceModelName.id}`);
      }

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
