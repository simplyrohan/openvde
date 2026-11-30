import { ast } from 'py-ast';
import { type ExprNode } from 'py-ast';
import { type LoadContext } from '../codegen.svelte';

import { getBindingAST, type ShallowEdge } from '$lib/primitives.svelte';
import type { Expression } from '../expressions.svelte';

export class EdgeExpr implements Expression<ShallowEdge[]> {
  fields: ShallowEdge[];

  constructor(value: ShallowEdge[]) {
    this.fields = $state(value);
  }

  toAst() {
    const validation = this.validate();
    if (validation !== true) throw new Error(validation);

    const inputModel = this.fields[0].model.binding!;
    const modelEdges = ast.Call(
      ast.Attribute(getBindingAST(inputModel), 'edges'),
    );

    return ast.List([
      ...this.fields.map((edge) =>
        ast.Subscript(modelEdges, ast.Constant(edge.index)),
      ),
    ]);
  }

  static fromAst(node: ExprNode, ctx: LoadContext) {
    if (node.nodeType != 'List') {
      throw new Error('edges selector expression must be a list');
    }

    const expr = new EdgeExpr([]);
    for (const edge of node.elts) {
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

      const edgeInd = edge.slice;

      if (
        edgeInd.nodeType !== 'Constant' ||
        typeof edgeInd.value !== 'number' ||
        !Number.isInteger(edgeInd.value) ||
        edgeInd.value < 0
      ) {
        throw new Error('Edge index must be a nonnegative integer');
      }

      expr.fields.push({
        id: `edge_${edgeInd.value}`,
        model: edgeModel,
        index: edgeInd.value,
      });
    }
    return expr;
  }

  validate(): true | string {
    if (!this.fields.length) return 'No edges selected';
    const modelId = this.fields[0].model.binding?.id;
    if (
      !modelId ||
      this.fields.some((edge) => edge.model.binding?.id !== modelId)
    ) {
      return 'Select edges from one model';
    }
    return true;
  }
}
