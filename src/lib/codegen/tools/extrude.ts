import { Box } from '@lucide/svelte';
import {
  facesField,
  numberField,
  defineTool,
  Feature,
  type ToolDefinition,
} from '../tools.svelte';
import { ast, type Constant } from 'py-ast';
import { getBindingAST } from '../codegen.svelte';
import { selectorExpression } from '../expressions/expressions';

const extrudeFields = [
  facesField({ key: 'faces', label: 'Faces' }),
  numberField({ key: 'length', label: 'Length', default: 10 }),
] as const;

export const extrudeTool: ToolDefinition<typeof extrudeFields> = defineTool({
  toolName: 'Extrude',
  icon: Box,

  fields: extrudeFields,

  toAst(values, bindings) {
    console.log('gen ast', values);
    // console.log(bindings);

    // if (!values.faces[0]) {
    //   throw new Error('need at least one face!');
    // }
    // if (!values.faces[0].model.binding) {
    //   throw new Error('model has no binding!');
    // }

    const outputBinding = bindings[0];
    // todo: don't generalize all faces to index 0 and have proper merge scopes
    const inputModel = values.faces.fields[0].model.binding;

    if (!inputModel) {
      throw new Error("First face doesn't have a parent model");
    }

    const extrude = ast.Call(ast.Name('extrude'), [
      values.faces.ast,
      ast.Constant(values.length),
    ]);

    const generatedAST = [
      ast.Assign(
        [getBindingAST(outputBinding)],
        ast.BinOp(getBindingAST(inputModel), 'Add', extrude),
      ),
    ];

    return generatedAST;
  },

  fromAst(ast) {
    // todo: use context to get current inputModel

    if (ast.length > 1) {
      throw new Error('extrude statement can only be one statement');
    }

    if (ast[0].nodeType != 'Assign') {
      throw new Error('extrude statement must be an assignment');
    }

    if (ast[0].value.nodeType != "BinOp") {
      throw new Error("extrude statement does not operate on model");
    }

    if (ast[0].value.op.nodeType != "Add") {
      // let operation = "add"; // extrude doesn't support this yet but wtv
    }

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

    const faces = selectorExpression.fromAst(extrudeCall.args[0]);

    if (!faces) {
      throw new Error("failed to generate selector for extrude");
    }

    const length = (extrudeCall.args[1] as Constant).value as number;
    const feature = new Feature<typeof extrudeFields>(extrudeTool, {
      faces,
      length,
    });

    return feature;
  },
});
