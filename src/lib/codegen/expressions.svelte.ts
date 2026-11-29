import type { ExprNode } from 'py-ast';
import type { LoadContext } from './codegen.svelte';

export interface Expression<Params> {
  fields: Params;

  // ast = $derived.by(() => this.expr.toAst(this.fields));

  toAst(): ExprNode

  fromAst(node: ExprNode, ctx: LoadContext): Expression<Params>

  validate(): true | string
}
