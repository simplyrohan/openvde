// import { Import } from '@lucide/svelte';
// import { defineTool, Feature } from '../tools.svelte';
// import { ast } from 'py-ast';
// import { getBindingAST } from '../../primitives.svelte';
// // import { studioField } from '../fields';
//
// const importFields = [
//   // studioField({ key: 'studio', label: 'Studio' })
// ] as const;
//
// export const importTool = defineTool({
//   toolName: 'Import',
//   icon: Import,
//
//   fields: [null] as const,
//
//   toAst(values, bindings) {
//     console.log(ast);
//     const importNode = ast.ImportFrom(
//       values.studio.replace(/^.*\//, ''),
//       [ast.Alias('model', getBindingAST(bindings[0]).id)], // todo: replace model with fields value
//       0,
//       undefined,
//     );
//
//     return [importNode];
//   },
//
//   fromAst(ast): Feature<typeof importFields> {
//     if (ast[0].nodeType !== 'ImportFrom') {
//       throw new Error('Expected ImportFrom node');
//     }
//
//     if (!ast[0].module) {
//       throw new Error('Expected module name');
//     }
//
//     const values = { studio: ast[0].module };
//     return new Feature(importTool, values);
//   },
// });
