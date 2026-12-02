import { Box } from '@lucide/svelte';
import { FaceExpr } from '../expressions/FaceExpr.svelte';
import { NumberExpr } from '../expressions/NumberExpr.svelte';
import { SelectionField } from '../fields/SelectionField';
import { Tool } from '../tools.svelte';
import { ast, type Constant, type ExprNode, type StmtNode } from 'py-ast';
import { Binding, getBindingAST } from '../../primitives.svelte';
import { ExprField } from '../fields';
import type { LoadContext } from '../codegen.svelte';

const operationNodes = {
  Add: 'Add',
  Subtract: 'Sub',
  Intersect: 'BitAnd',
} as const;

const extrudeFields = [
  new ExprField(FaceExpr, 'faces', 'Faces', () => new FaceExpr([])),
  new ExprField(NumberExpr, 'length', 'Length', () => new NumberExpr(10)),
  new SelectionField(
    'operation',
    'Operation',
    ['Add', 'Subtract', 'Intersect'],
    () => 'Add' as const,
  ),
] as const;

export class Extrude extends Tool<typeof extrudeFields> {
  static icon = Box;
  static toolName = 'Extrude';

  static fs = extrudeFields;

  toAst() {
    const outputBinding = this.bindings[0];

    // todo: don't generalize all faces to index 0 and have proper merge scopes
    // todo: sanity check outputBinding = inputModel
    const inputModel = this.fields.faces.fields[0].model.binding;

    if (!inputModel) {
      throw new Error("first face doesn't have a parent model");
    }

    const length: ExprNode = this.fields.length.toAst();

    const extrude = ast.Call(ast.Name('extrude'), [
      this.fields.faces.toAst(),
      length,
    ]);

    const generatedAST = [
      ast.Assign(
        [getBindingAST(outputBinding)],
        ast.BinOp(
          getBindingAST(inputModel),
          operationNodes[this.fields.operation],
          extrude,
        ),
      ),
    ];

    return generatedAST;
  }

  static fromAst(statements: readonly StmtNode[], ctx: LoadContext): Extrude {
    const [statement] = statements;
    if (statements.length !== 1 || statement.nodeType !== 'Assign') {
      throw new Error('extrude must be a single assignment');
    }

    const [assignee] = statement.targets;
    const value = statement.value;

    if (assignee?.nodeType !== 'Name') {
      throw new Error('extrude statement must assign to a simple name');
    }

    if (value.nodeType !== 'BinOp') {
      throw new Error('extrude statement does not operate on model');
    }

    const op = value.op.nodeType;
    if (op != 'Add' && op != 'Sub' && op != 'BitAnd') {
      throw new Error('invalid operation');
    }

    const operation = (
      { Add: 'Add', Sub: 'Subtract', BitAnd: 'Intersect' } as const
    )[op];

    const extrudeCall = value.right;

    if (
      extrudeCall.nodeType != 'Call' ||
      extrudeCall.func.nodeType != 'Name' ||
      extrudeCall.func.id != 'extrude' ||
      extrudeCall.args.length < 2
    ) {
      throw new Error('expected extrude(faces, length)');
    }

    const [facesArg, lengthArg] = extrudeCall.args;
    const faces = FaceExpr.fromAst(facesArg, ctx);

    let length: number | undefined;
    if (lengthArg.nodeType == 'Constant') {
      length = lengthArg.value as number;
    } else if (lengthArg.nodeType == 'UnaryOp') {
      length = -((lengthArg.operand as Constant).value as number);
    } else {
      throw new Error('invalid length');
    }

    const feature = new Extrude(
      {
        faces,
        length: new NumberExpr(length),
        operation,
      },
      [new Binding(assignee.id)],
    );

    // feature.bindings
    ctx.symbols[feature.bindings[0].name] = {
      binding: feature.bindings[0],
    };

    return feature;
  }
}
