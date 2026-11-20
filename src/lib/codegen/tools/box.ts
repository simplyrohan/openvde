import { Cuboid } from '@lucide/svelte';
import { defineTool, Feature } from '../tools.svelte';
import { ast, type Constant } from 'py-ast';
import { Binding, getBindingAST } from '../../primitives.svelte';
import { ExprField } from '../fields';
import UnitNumber, { NumberExpr } from '../expressions/UnitNumber.svelte';

const boxFields = [
  // numberField({ key: 'width', label: 'Width', default: 10 }),
  // numberField({ key: 'length', label: 'Length', default: 10 }),
  // numberField({ key: 'thickness', label: 'Thickness', default: 10 }),
  new ExprField(NumberExpr, 'width', 'Width'),
  new ExprField(NumberExpr, 'length', 'length'),
  new ExprField(NumberExpr, 'thickness', 'thickness'),
] as const;

export const boxTool = defineTool({
  toolName: 'Box',
  icon: Cuboid,

  fields: boxFields,

  toAst(values, bindings) {
    return [
      ast.Assign(
        [getBindingAST(bindings[0])],
        ast.Call(ast.Name('Box'), [
          values.width.toAst(),
          values.length.toAst(),
          values.thickness.toAst(),
        ]),
      ),
    ];
  },

  fromAst(ast, ctx): Feature<typeof boxFields> {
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

    const feature = new Feature<typeof boxFields>(
      boxTool,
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
  },
});
