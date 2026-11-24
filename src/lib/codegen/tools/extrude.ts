// import { Box } from '@lucide/svelte';
// import { defineTool, Feature, type ToolDefinition } from '../tools.svelte';
// import { ast, type Constant, type ExprNode } from 'py-ast';
// import { Binding, getBindingAST } from '../../primitives.svelte';
// // import { faceSelector } from '../expressions/faceSelector';
// // import { facesField, numberField, selectField } from '../fields';
//
// const extrudeFields = [
//   // selectField({
//   //   key: 'operation',
//   //   label: 'Operation',
//   //   options: [
//   //     { label: 'Add', value: 'Add' },
//   //     { label: 'Subtract', value: 'Sub' },
//   //     { label: 'Intersect', value: 'BitAnd' },
//   //   ],
//   //   default: 'Add',
//   // }),
//   // facesField({ key: 'faces', label: 'Faces' }),
//   // numberField({ key: 'length', label: 'Length', default: 10 }),
// ] as const;
//
// export const extrudeTool: ToolDefinition<typeof extrudeFields> = defineTool({
//   toolName: 'Extrude',
//   icon: Box,
//
//   fields: [null] as const,
//
//   toAst(values, bindings) {
//     // console.log(bindings);
//
//     const outputBinding = bindings[0];
//     // todo: don't generalize all faces to index 0 and have proper merge scopes
//     const inputModel = values.faces.fields[0].model.binding;
//
//     if (!inputModel) {
//       throw new Error("First face doesn't have a parent model");
//     }
//
//     const length: ExprNode = ast.Constant(values.length);
//
//     const extrude = ast.Call(ast.Name('extrude'), [
//       values.faces.toAst(),
//       length,
//     ]);
//
//     const generatedAST = [
//       ast.Assign(
//         [getBindingAST(outputBinding)],
//         ast.BinOp(getBindingAST(inputModel), values.operation, extrude),
//       ),
//     ];
//
//     return generatedAST;
//   },
//
//   fromAst(ast, ctx) {
//     if (ast.length > 1) {
//       throw new Error('extrude statement can only be one statement');
//     }
//
//     if (ast[0].nodeType != 'Assign') {
//       throw new Error('extrude statement must be an assignment');
//     }
//
//     const assignee = ast[0].targets[0];
//
//     if (assignee.nodeType != "Name") {
//       throw new Error('extrude statement must assign to a simple name');
//     }
//
//     if (ast[0].value.nodeType != 'BinOp') {
//       throw new Error('extrude statement does not operate on model');
//     }
//
//     if (!['Add', 'Sub', 'BitAnd'].includes(ast[0].value.op.nodeType)) {
//       throw new Error('invalid operation');
//     }
//
//     const operation = ast[0].value.op.nodeType;
//     if (operation != 'Add' && operation != 'Sub' && operation != 'BitAnd') {
//       throw new Error('invalid operation');
//     }
//
//     const extrudeCall = ast[0].value.right;
//
//     if (
//       extrudeCall.nodeType != 'Call' ||
//       extrudeCall.func.nodeType != 'Name' ||
//       extrudeCall.func.id != 'extrude'
//     ) {
//       throw new Error("extrude statement doesn't assign an extrude call");
//     }
//
//     if (extrudeCall.args[0].nodeType != 'List') {
//       throw new Error('invalid');
//     }
//
//     const faces = faceSelector.fromAst(extrudeCall.args[0], ctx);
//
//     if (!faces) {
//       throw new Error('failed to generate selector for extrude');
//     }
//
//     let length: number | undefined;
//     if (extrudeCall.args[1].nodeType == 'Constant') {
//       length = extrudeCall.args[1].value as number;
//     } else if (extrudeCall.args[1].nodeType == 'UnaryOp') {
//       length = -((extrudeCall.args[1].operand as Constant).value as number);
//     } else {
//       throw new Error('invalid length');
//     }
//
//     const feature = new Feature<typeof extrudeFields>(extrudeTool, {
//       faces,
//       length,
//       operation,
//     }, [new Binding(assignee.id)]);
//
//     // feature.bindings
//     ctx.symbols[feature.bindings[0].name] = {
//       binding: feature.bindings[0],
//     };
//
//     return feature;
//   },
// });
