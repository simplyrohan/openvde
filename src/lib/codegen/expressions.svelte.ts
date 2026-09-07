import type { ExprNode } from 'py-ast';

export interface ExpressionDefinition<Fs> {
  readonly expressionName: string;

  toAst(
    _values: Fs,
    // ctx: AstContext,
  ): ExprNode;

  fromAst(
    _ast: ExprNode,
    // ctx: ParseContext,
  ): Expression<Fs> | undefined;
}

export class Expression<Fs> {
  //   expr: ExpressionDefinition<Fs>;

  fields: Fs;

  // ast = $derived.by(() => this.expr.toAst(this.fields));

  constructor(
    public expr: ExpressionDefinition<Fs>,
    fields: Fs,
  ) {
    this.fields = $state(fields);
  }

  toAst() {
    return this.expr.toAst(this.fields);
  }
}
