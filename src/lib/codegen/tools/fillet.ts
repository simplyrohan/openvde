import { SquareRoundCorner } from '@lucide/svelte';
import { ast, type StmtNode } from 'py-ast';
import { Binding, getBindingAST } from '../../primitives.svelte';
import type { LoadContext } from '../codegen.svelte';
import { EdgeExpr } from '../expressions/EdgeExpr.svelte';
import { NumberExpr } from '../expressions/NumberExpr.svelte';
import { ExprField } from '../fields';
import { Tool } from '../tools.svelte';

const filletFields = [
  new ExprField(EdgeExpr, 'edges', 'Edges', () => new EdgeExpr([])),
  new ExprField(NumberExpr, 'radius', 'Radius', () => new NumberExpr(2)),
] as const;

export class Fillet extends Tool<typeof filletFields> {
  static icon = SquareRoundCorner;
  static toolName = 'Fillet';

  static fs = filletFields;

  toAst() {
    const outputBinding = this.bindings[0];

    return [
      ast.Assign(
        [getBindingAST(outputBinding)],
        ast.Call(ast.Name('fillet'), [
          this.fields.edges.toAst(),
          this.fields.radius.toAst(),
        ]),
      ),
    ];
  }

  static fromAst(statements: readonly StmtNode[], ctx: LoadContext): Fillet {
    const [statement] = statements;
    if (statements.length !== 1 || statement.nodeType !== 'Assign') {
      throw new Error('fillet must be a single assignment');
    }

    const [target] = statement.targets;
    const call = statement.value;
    if (statement.targets.length !== 1 || target?.nodeType !== 'Name') {
      throw new Error('fillet must assign to a simple name');
    }
    if (
      call.nodeType !== 'Call' ||
      call.func.nodeType !== 'Name' ||
      call.func.id !== 'fillet' ||
      call.args.length !== 2 ||
      call.keywords.length !== 0
    ) {
      throw new Error('Expected fillet(edges, radius)');
    }

    const feature = new Fillet(
      {
        edges: EdgeExpr.fromAst(call.args[0], ctx),
        radius: NumberExpr.fromAst(call.args[1], ctx),
      },
      [new Binding(target.id)],
    );
    ctx.symbols[target.id] = { binding: feature.bindings[0] };
    return feature;
  }
}
