// import { SquareRoundCorner } from '@lucide/svelte';
// import { defineTool, Feature, type ToolDefinition } from '../tools.svelte';
// import { ast, type Constant } from 'py-ast';
// import { Binding, getBindingAST } from '../../primitives.svelte';
// // import { edgeSelectorExpression } from '../expressions/edgeSelector';
// // import { edgesField, numberField } from '../fields';
//
// const filletFields = [
//   // edgesField({ key: 'edges', label: 'Edges' }),
//   // numberField({ key: 'radius', label: 'Radius', default: 2 }),
// ] as const;
//
// export const filletTool: ToolDefinition<typeof filletFields> = defineTool({
//   toolName: 'Fillet',
//   icon: SquareRoundCorner,
//
//   fields: [null] as const,
//
//   toAst(values, bindings) {
//     const outputBinding = bindings[0];
//     // todo: don't generalize all faces to index 0 and have proper merge scopes
//     const inputModel = values.edges.fields[0].model.binding;
//
//     if (!inputModel) {
//       throw new Error("first edge doesn't have a parent model");
//     }
//
//     const fillet = ast.Call(ast.Name('fillet'), [
//       values.edges.toAst(),
//       ast.Constant(values.radius),
//     ]);
//
//     const generatedAST = [ast.Assign([getBindingAST(outputBinding)], fillet)];
//
//     return generatedAST;
//   },
//
//   fromAst(ast, ctx) {
//     if (ast.length > 1) {
//       throw new Error('fillet statement can only be one statement');
//     }
//
//     if (ast[0].nodeType != 'Assign') {
//       throw new Error('fillet statement must be an assignment');
//     }
//
//     const assignee = ast[0].targets[0];
//
//     if (assignee.nodeType != 'Name') {
//       throw new Error('fillet statement must assign to a simple name');
//     }
//
//     const filletCall = ast[0].value;
//
//     if (
//       filletCall.nodeType != 'Call' ||
//       filletCall.func.nodeType != 'Name' ||
//       filletCall.func.id != 'fillet'
//     ) {
//       throw new Error("fillet statement doesn't assign an fillet call");
//     }
//
//     if (filletCall.args[0].nodeType != 'List') {
//       throw new Error('invalid');
//     }
//
//     const edges = edgeSelectorExpression.fromAst(filletCall.args[0], ctx);
//
//     if (!edges) {
//       throw new Error('failed to generate selector for fillet');
//     }
//
//     const radius = (filletCall.args[1] as Constant).value as number;
//     const feature = new Feature<typeof filletFields>(
//       filletTool,
//       {
//         edges,
//         radius,
//       },
//       [new Binding(assignee.id)],
//     );
//
//     ctx.symbols[feature.bindings[0].name] = {
//       binding: feature.bindings[0],
//     };
//
//     return feature;
//   },
// });
