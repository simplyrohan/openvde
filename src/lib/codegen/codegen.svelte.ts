import { ast, parse, unparse, walk } from 'py-ast';
import type { ExprNode, Module } from 'py-ast';
import type { PyProxyKey } from './python.types';
import { Feature, type Field } from './tools.svelte';
import { runSnippet } from '$lib/pyodide';
import { Model, type ShallowModel } from '$lib/primitives.svelte';
import { destroyProxy } from '$lib/exec-bd';
import { extrudeTool } from './tools/extrude';
import { filletTool } from './tools/fillet';
import { boxTool } from './tools/box';
import { untrack } from 'svelte';

// CodeUnit is any python code snippet
// This is for concrete already generated objects (eg. output of feature)
export interface CodeUnit {
  // readonly id: string;
  // readonly ast: readonly ast.StmtNode[];
  // readonly bindings: readonly Binding<any>[]; // basically just public/exported properties
}

// Static binding for AST generation
export interface ShallowBinding<T = unknown> {
  id: string;
  name: string;
  proxyKey?: PyProxyKey<T>;
  revision: number;
}

// wrapper for Python runtime object
export class Binding<T = unknown> {
  readonly id = crypto.randomUUID().replace(/-/g, ''); // python-safe uuid
  name = $state('');

  proxyKey = $state<PyProxyKey<T> | undefined>();
  value?: T; // optional rich representation (eg. primitive)

  revision = $state(0);

  constructor(name: string) {
    this.name = name;
  }

  async replaceProxy(key: PyProxyKey<T>) {
    const old = this.proxyKey;

    this.proxyKey = key;
    this.revision++;

    if (old && old !== key) {
      console.log('destroying old proxy', this.name);
      await destroyProxy(old);
    }
  }

  async clearProxy() {
    const old = this.proxyKey;

    this.proxyKey = undefined;

    if (old) {
      console.log('destroying old proxy', this.name);
      await destroyProxy(old);
    }
  }

  toJSON() {
    return {
      id: this.id,
      proxyKey: this.proxyKey,
      name: this.name,
    };
  }
}

export function getShallowBinding(binding: Binding): ShallowBinding {
  return {
    id: binding.id,
    name: binding.name,
    proxyKey: binding.proxyKey,
    revision: binding.revision,
  };
}

export function getBindingAST(binding: Binding | ShallowBinding): ExprNode {
  // will get swapped out for actual name when exporting
  // this is for dynamic execution
  // return ast.Subscript(ast.Name('_objects'), ast.Constant(binding.id));
  return ast.Name(`_objects__${binding.id}`);
}

// when reserializing a studio, this context is used to get existing UI models from variable names
export interface LoadContext {
  symbols: Record<string, ShallowModel>;
}

export interface StudioStatus {
  state: 'regening' | 'idle';
  currentFeature?: Feature<any>;
}

// represents a single script-output; fully (un)serializable to/from python
export class Studio {
  timeline: Timeline = $state({ items: [], index: 0 });
  globals: Binding[] = [];

  symbol: Record<string, Binding<any>> = $derived.by(() => {
    console.log('repopulating symbols');

    const syms: Record<string, Binding<any>> = {};

    for (const feature of this.timeline.items) {
      // should probably go into the feature itself; also i dont think this is dependanct on the actual binding state it should be
      for (const binding of feature.bindings) {
        console.log(
          `binding ${binding.id} is being populated as ${binding.name}`,
        );
        syms[binding.id] = binding.toJSON() as Binding;
      }
    }

    return syms;
  });

  model: Model = new Model();

  callback?: () => void;

  loadingStatus: StudioStatus = $state({
    state: 'idle',
  });

  constructor() {
    // $effect.root(() => {
    //   $effect(() => {
    //     let x = this.timeline.items;
    //     console.log(x);
    //     untrack(this.regenFeatures.bind(this)).catch((e) => {
    //       throw e;
    //     });
    //   });
    // });
  }

  exportStudio(): string {
    let script = `import build123d
`;
    for (const feature of this.timeline.items) {
      const s = this.exportFeature(feature);

      script += s + '\n\n';
    }

    return script;
  }

  public async regenFeatures() {
    for (const feature of this.timeline.items) {
      await this.regenFeature(feature);
    }
  }

  private async regenFeature<T extends readonly Field[]>(feature: Feature<T>) {
    this.loadingStatus.state = 'regening';
    this.loadingStatus.currentFeature = feature;

    console.log(`checking if ${feature.tool.toolName} needs regeneration`);

    const featureAST = feature.toAst();
    const mod = {
      nodeType: 'Module',
      body: featureAST,
    } as Module;

    const deps: Binding[] = [];
    // this whole dep walking could be cached into the feature itself
    console.log('walking node', mod);
    //
    for (const node of walk(mod)) {
      if (node.nodeType == 'Name') {
        const prefix = '_objects__';
        if (!node.id.startsWith(prefix)) {
          continue; // assuming to be be an internal name
        }
        const bindingID = node.id.slice(prefix.length);

        const sym = this.symbol[bindingID];
        if (sym) {
          if (
            deps.includes(sym) ||
            feature.bindings.some((binding) => binding.id == sym.id)
          ) {
            console.log(
              `binding ${sym.name} is an export or is already in deps`,
            );
            continue;
          }

          if (
            !feature.prevRevs[bindingID] ||
            feature.prevRevs[bindingID] != sym.revision
          ) {
            console.log(
              'making as dirty due to',
              sym.name,
              !feature.prevRevs[bindingID]
                ? 'not being in previous revisions'
                : 'being stale',
            );
            feature.dirty = true;
            feature.prevRevs[bindingID] = sym.revision;
          }

          deps.push(sym);
        } else {
          console.warn(`couldnt find symbol for ${node.id}`);
        }
      }
    }

    console.log('deps:', deps);

    if (!feature.bindings[0].proxyKey) {
      console.log(`feature hasn't been generated yet`);
      feature.dirty = true;
    }

    if (!feature.dirty) {
      console.log(
        `skipping feature ${feature.tool.toolName} because it hasn't been marked dirty`,
      );
      this.loadingStatus.state = 'idle';

      return;
    }

    feature.state = 'regening';

    const unparsed = unparse(mod);
    console.log('unparsed feature code:', unparsed);

    const untracked = feature.bindings.map((b) => {
      return b.toJSON() as Binding;
    });

    const binds = await runSnippet(unparsed, deps, untracked);

    console.log('replacing proxy');
    // note to rohan: this code is triggering the above effects to regen features... but why?
    // check diff of prev commits to see what i changed
    await feature.bindings[0].replaceProxy(binds[feature.bindings[0].id]);
    this.model.binding = feature.bindings[0];

    console.log('replaced proxy');
    if (this.callback) this.callback();

    feature.dirty = false;
    this.loadingStatus.state = 'idle';
    feature.state = 'idle';
  }

  private exportFeature(feature: Feature<any>) {
    console.log('exporting feature', feature.tool.toolName);
    if (feature.tool.toolName == 'Script') {
      return ''; // skip
    }

    const featureAST = feature.toAst();
    const mod = {
      nodeType: 'Module',
      body: featureAST,
    } as Module;

    for (const node of walk(mod)) {
      if (node.nodeType == 'Name') {
        const prefix = '_objects__';
        if (!node.id.startsWith(prefix)) {
          continue; // assuming to be be an internal name
        }
        const bindingID = node.id.slice(prefix.length);

        const sym = this.symbol[bindingID];
        if (sym) {
          node.id = sym.name;
        } else {
          console.warn('no symbol for binding', bindingID);
        }
      }
    }

    console.log('unparsing node', mod);
    const unparsed = unparse(mod);

    return unparsed;
  }

  /**
   * Overwrites this studio's timeline with the parsed code.
   * @param script
   */
  async fromCode(script: string) {
    console.log(script);
    const ast = parse(script);

    this.timeline.items = [];

    console.log('ast', ast);

    const ctx: LoadContext = {
      symbols: {},
    };

    for (const node of walk(ast)) {
      if (node.nodeType == 'Assign') {
        if (node.value.nodeType == 'BinOp') {
          if (
            node.value.right.nodeType == 'Call' &&
            node.value.right.func.nodeType == 'Name'
          ) {
            if (node.value.right.func.id == 'extrude') {
              //
              const extrude = extrudeTool.fromAst([node], ctx);
              if (!extrude) {
                throw new Error('failed to generate extrude');
              }
              this.timeline.items.push(extrude);
            } else {
              throw new Error('unknown function (binop)');
            }
          }
        } else if (
          node.value.nodeType == 'Call' &&
          node.value.func.nodeType == 'Name'
        ) {
          if (node.value.func.id == 'fillet') {
            const fillet = filletTool.fromAst([node], ctx);
            if (!fillet) {
              throw new Error('failed to generate fillet');
            }
            this.timeline.items.push(fillet);
          } else if (node.value.func.id == 'Box') {
            const box = boxTool.fromAst([node], ctx);
            if (!box) {
              throw new Error('failed to generate box');
            }
            this.timeline.items.push(box);
          } else {
            console.warn('unknown function', node.value.func.id);
          }
        }
      }
    }

    // todo: some sort of sanity check here to make sure parsed ast is the same as generated ast of this Studio

  }
}

interface Timeline {
  items: Feature<any>[];
  index: number;
}

export const studio = new Studio();
