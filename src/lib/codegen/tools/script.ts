import { FileCode } from '@lucide/svelte';
import { defineTool, Feature, scriptField } from '../tools.svelte';
import { parse, unparse, type Module } from 'py-ast';
import exampleCode from './example.py?raw';
import { ast } from 'py-ast';
import { getBindingAST } from '../codegen.svelte';

let scriptFields = [
  scriptField({ key: 'script', label: 'Script', default: exampleCode }),
] as const;

export let scriptTool = defineTool({
  toolName: 'Script',
  icon: FileCode,

  fields: scriptFields,

  toAst(values, bindings) {
    let parsed = parse(values.script).body;

    let name = parsed.at(-1)!;
    if (name.nodeType != 'Expr') {
      throw new Error('last expression in script must be the model');
    }

    parsed.push(ast.Assign([getBindingAST(bindings[0])], name.value));

    return parsed;
  },

  fromAst(ast): Feature<typeof scriptFields> {
    // in reality we need to figure out bindings work for this
    return new Feature(scriptTool, {
      script: unparse({
        nodeType: 'Module',
        body: ast,
      } as Module),
    });
  },
});
