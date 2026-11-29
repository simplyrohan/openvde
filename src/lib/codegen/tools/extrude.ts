import { Box } from '@lucide/svelte';
import { FaceExpr } from '../expressions/FaceSelector.svelte';
import { NumberExpr } from '../expressions/UnitNumber.svelte';
import { SelectionField } from '../fields/Selector.svelte';
import { Tool } from '../tools.svelte';
import { ast, type Constant, type ExprNode, type StmtNode } from 'py-ast';
import { Binding, getBindingAST } from '../../primitives.svelte';
import { ExprField } from '../fields';
import type { LoadContext } from '../codegen.svelte';

const extrudeFields = [
  new ExprField(FaceExpr, 'faces', 'Faces', () => new FaceExpr([])),
  new ExprField(NumberExpr, 'length', 'Length', () => new NumberExpr(10)),
  new SelectionField(
    'operation',
    'Operation',
    ['Add', 'Subtract', 'Intersect'],
    () => 'Add',
  ),
] as const;

export class Extrude extends Tool<typeof extrudeFields> {
  static icon = Box;
  static toolName = 'Extrude';

  static fs = extrudeFields;

  toAst() {
    // console.log(bindings);

    const outputBinding = this.bindings[0];
    // todo: don't generalize all faces to index 0 and have proper merge scopes
    const inputModel = this.fields.faces.fields[0].model.binding;

    if (!inputModel) {
      throw new Error("First face doesn't have a parent model");
    }

    const length: ExprNode = this.fields.length.toAst();

    const extrude = ast.Call(ast.Name('extrude'), [
      this.fields.faces.toAst(),
      length,
    ]);

    const generatedAST = [
      ast.Assign(
        [getBindingAST(outputBinding)],
        ast.BinOp(getBindingAST(inputModel), this.fields.operation, extrude),
      ),
    ];

    return generatedAST;
  }

  static fromAst(
    ast: readonly StmtNode[],
    ctx: LoadContext,
  ): Tool<typeof extrudeFields> {
    if (ast.length > 1) {
      throw new Error('extrude statement can only be one statement');
    }

    if (ast[0].nodeType != 'Assign') {
      throw new Error('extrude statement must be an assignment');
    }

    const assignee = ast[0].targets[0];

    if (assignee.nodeType != 'Name') {
      throw new Error('extrude statement must assign to a simple name');
    }

    if (ast[0].value.nodeType != 'BinOp') {
      throw new Error('extrude statement does not operate on model');
    }

    if (!['Add', 'Sub', 'BitAnd'].includes(ast[0].value.op.nodeType)) {
      throw new Error('invalid operation');
    }

    const op = ast[0].value.op.nodeType;
    if (op != 'Add' && op != 'Sub' && op != 'BitAnd') {
      throw new Error('invalid operation');
    }

    const operation = { Add: 'Add', Sub: 'Subtract', BitAnd: 'Intersect' }[op];

    const extrudeCall = ast[0].value.right;

    if (
      extrudeCall.nodeType != 'Call' ||
      extrudeCall.func.nodeType != 'Name' ||
      extrudeCall.func.id != 'extrude'
    ) {
      throw new Error("extrude statement doesn't assign an extrude call");
    }

    if (extrudeCall.args[0].nodeType != 'List') {
      throw new Error('invalid');
    }

    const faces = FaceExpr.fromAst(extrudeCall.args[0], ctx);

    if (!faces) {
      throw new Error('failed to generate selector for extrude');
    }

    let length: number | undefined;
    if (extrudeCall.args[1].nodeType == 'Constant') {
      length = extrudeCall.args[1].value as number;
    } else if (extrudeCall.args[1].nodeType == 'UnaryOp') {
      length = -((extrudeCall.args[1].operand as Constant).value as number);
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
