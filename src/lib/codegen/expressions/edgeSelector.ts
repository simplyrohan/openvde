import type { ExprNode } from 'py-ast';
import { ast } from 'py-ast';
import { Expression, type ExpressionDefinition } from '../expressions.svelte';
import type { Model, ShallowEdge, ShallowFace } from '../../primitives.svelte';
import { getBindingAST } from '../codegen.svelte';

export const edgeSelectorExpression: ExpressionDefinition<ShallowEdge[]> = {
  expressionName: 'Edge Selector',

  toAst: (values: ShallowEdge[]) => {
    const inputModel = values[0].model.binding;

    if (!inputModel) {
      throw new Error('first selected edge does not have a parent model');
    }
    const modelEdges = ast.Call(
      ast.Attribute(getBindingAST(inputModel), 'edges'),
    );

    return ast.List([
      ...values.map((edge) =>
        ast.Subscript(modelEdges, ast.Constant(edge.index)),
      ),
    ]);
  },

  fromAst: (ast: ExprNode): Expression<ShallowFace[]> | undefined => {
    if (ast.nodeType != 'List') {
      throw new Error('Faces selector expression must be a list');
    }

    const expr = new Expression(edgeSelectorExpression, []);
    for (const edge of ast.elts) {
      if (edge.nodeType != 'Subscript') {
        throw new Error('Faces must be subscripts of models');
      }

      const edgeModel = edge.value as Model; // todo: implement symbol table lookup, this wont even work
      const edgeInd = edge.slice;

      if (edgeInd.nodeType != 'Constant') {
        throw new Error('Face index must be constant'); // todo: we'll allow expressions at some point ig
      }

      expr.fields.push({
        id: `edge_${edgeInd.value}`,
        model: edgeModel,
        index: edgeInd.value as number,
      });
    }
    return expr;
  },
};
