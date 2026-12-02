import type { ExprNode } from 'py-ast';
import type { LoadContext } from './codegen.svelte';

export interface Expression<Params> {
  fields: Params;

  // ast = $derived.by(() => this.expr.toAst(this.fields));

  toAst(): ExprNode;

  validate(): true | string;
}

export interface ExpressionConstructor<
  T extends Expression<any> = Expression<any>,
> {
  new (...args: any[]): T;
  fromAst(node: ExprNode, ctx: LoadContext): T;
}

export function cloneExpression<T extends Expression<any>>(expr: T): T {
  const Constructor = expr.constructor as new (fields: T['fields']) => T;
  return new Constructor($state.snapshot(expr.fields));
}
