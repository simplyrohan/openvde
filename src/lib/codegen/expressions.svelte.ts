import type { ExprNode } from 'py-ast';
import type { LoadContext } from './codegen.svelte';

export interface Expression<Params> {
  fields: Params;

  // ast = $derived.by(() => this.expr.toAst(this.fields));

  toAst(params: Params): ExprNode

  fromAst(node: ExprNode, ctx: LoadContext): Expression<Params>

  validate(fields?: Params): boolean
}
