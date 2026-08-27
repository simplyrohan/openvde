import type { ExprNode } from 'py-ast';

export interface ExpressionDefinition<Fs extends any> {
  readonly expressionName: string;

  toAst(
    values: Fs,
    // ctx: AstContext,
  ): ExprNode;

  fromAst(
    ast: ExprNode,
    // ctx: ParseContext,
  ): Expression<Fs> | undefined;

  // phantom type only
  //   readonly __result?: T;
}

export class Expression<Fs extends any> {
  //   expr: ExpressionDefinition<Fs>;

  fields: Fs;

  ast = $derived.by(() => this.expr.toAst(this.fields));

  constructor(
    public expr: ExpressionDefinition<Fs>,
    fields: Fs,
  ) {
    this.fields = $state(fields);
  }
}
