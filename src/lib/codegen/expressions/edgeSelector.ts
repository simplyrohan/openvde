import { ast } from 'py-ast';
import { Expression, type ExpressionDefinition } from '../expressions.svelte';
import type { ShallowEdge } from '../../primitives.svelte';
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

  fromAst: (ast, ctx): Expression<ShallowEdge[]> | undefined => {
    if (ast.nodeType != 'List') {
      throw new Error('edges selector expression must be a list');
    }

    const expr = new Expression(edgeSelectorExpression, []);
    for (const edge of ast.elts) {
      if (edge.nodeType != 'Subscript' || edge.value.nodeType != 'Call') {
        throw new Error('edges must be subscripts of models');
      }

      if (
        edge.value.func.nodeType != 'Attribute' ||
        edge.value.func.attr != 'edges'
      ) {
        throw new Error('expected .edges call');
      }

      const edgeModelName = edge.value.func.value;

      if (edgeModelName.nodeType != 'Name') {
        throw new Error('expected edge model name');
      }

      const edgeModel = ctx.symbols[edgeModelName.id];

      if (!edgeModel) {
        throw new Error(`unknown edge model: ${edgeModelName.id}`);
      }

      // const edgeModel = edge.value as Model; // todo: implement symbol table lookup, this wont even work
      const edgeInd = edge.slice;

      if (edgeInd.nodeType != 'Constant') {
        throw new Error('edge index must be constant'); // todo: we'll allow expressions at some point ig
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
