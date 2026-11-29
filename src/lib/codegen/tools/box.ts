import { Cuboid } from '@lucide/svelte';
import { Tool } from '../tools.svelte';
import { ast, type Constant, type StmtNode } from 'py-ast';
import { Binding, getBindingAST } from '../../primitives.svelte';
import { ExprField } from '../fields';
import { NumberExpr } from '../expressions/UnitNumber.svelte';
import type { LoadContext } from '../codegen.svelte';

const boxFields = [
  // numberField({ key: 'width', label: 'Width', default: 10 }),
  // numberField({ key: 'length', label: 'Length', default: 10 }),
  // numberField({ key: 'thickness', label: 'Thickness', default: 10 }),
  new ExprField(NumberExpr, 'width', 'Width', () => new NumberExpr(10)),
  new ExprField(NumberExpr, 'length', 'length', () => new NumberExpr(10)),
  new ExprField(NumberExpr, 'thickness', 'thickness', () => new NumberExpr(10)),
] as const;

export class Box extends Tool<typeof boxFields> {
  static icon = Cuboid;
  static toolName = 'Box';

  static fs = boxFields;

  toAst() {
    console.log(this.fields);
    return [
      ast.Assign(
        [getBindingAST(this.bindings[0])],
        ast.Call(ast.Name('Box'), [
          this.fields.width.toAst(),
          this.fields.length.toAst(),
          this.fields.thickness.toAst(),
        ]),
      ),
    ];
  }

  static fromAst(
    ast: readonly StmtNode[],
    ctx: LoadContext,
  ): Tool<typeof boxFields> {
    if (ast.length > 1) {
      throw new Error('box statement can only be one statement');
    }

    if (ast[0].nodeType != 'Assign') {
      throw new Error('box statement must be an assignment');
    }

    const assignee = ast[0].targets[0];

    if (assignee.nodeType != 'Name') {
      throw new Error('box statement must assign to a simple name');
    }

    const boxCall = ast[0].value;

    if (
      boxCall.nodeType != 'Call' ||
      boxCall.func.nodeType != 'Name' ||
      boxCall.func.id != 'Box'
    ) {
      throw new Error("box statement doesn't assign an box call");
    }

    if (boxCall.args.length < 3) {
      throw new Error('box statement must have at least 3 arguments');
    }

    for (const arg of boxCall.args) {
      if (arg.nodeType != 'Constant') {
        throw new Error('box statement arguments must be constants');
      }
    }

    const [width, length, thickness] = boxCall.args;

    const feature = new Box(
      {
        width: new NumberExpr((width as Constant).value as number),
        length: new NumberExpr((length as Constant).value as number),
        thickness: new NumberExpr((thickness as Constant).value as number),
      },
      [new Binding(assignee.id)],
    );

    ctx.symbols[feature.bindings[0].name] = {
      binding: feature.bindings[0],
    };

    return feature;
  }
}
