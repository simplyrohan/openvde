import { ast, type ExprNode } from 'py-ast';
import type { LoadContext } from '../codegen.svelte';
import { getBindingAST, type ShallowModel } from '$lib/primitives.svelte';
import type { Expression } from '../expressions.svelte';

export class ModelExpr implements Expression<ShallowModel[]> {
  fields: ShallowModel[];

  constructor(value: ShallowModel[]) {
    this.fields = $state(value);
  }

  toAst() {
    const validation = this.validate();
    if (validation !== true) throw new Error(validation);

    return ast.List(this.fields.map((model) => getBindingAST(model.binding!)));
  }

  static fromAst(node: ExprNode, ctx: LoadContext) {
    if (node.nodeType !== 'List') {
      throw new Error('Models selector expression must be a list');
    }

    const expr = new ModelExpr([]);
    for (const model of node.elts) {
      if (model.nodeType !== 'Name') {
        throw new Error('Expected model name');
      }

      const selectedModel = ctx.symbols[model.id];
      if (!selectedModel) {
        throw new Error(`Unknown model: ${model.id}`);
      }

      expr.fields.push(selectedModel);
    }
    return expr;
  }

  validate(): true | string {
    if (!this.fields.length) return 'No models selected';
    if (this.fields.some((model) => !model.binding)) {
      return 'Selected model does not have a binding';
    }
    return true;
  }
}
